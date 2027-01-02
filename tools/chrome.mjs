import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const SCREEN = { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false };
const KEYS = {
  enter: { key: "Enter", code: "Enter", text: "\r", windowsVirtualKeyCode: 13 },
  left: { key: "ArrowLeft", code: "ArrowLeft", windowsVirtualKeyCode: 37 },
};
const PLACES = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];

export const chromePath = PLACES.find((path) => path && existsSync(path));

function waitForAddress(chrome) {
  return new Promise((resolve, reject) => {
    let output = "";
    chrome.on("exit", () => reject(new Error("chrome closed")));
    chrome.stderr.on("data", (chunk) => {
      output += chunk;
      const [address] = output.match(/ws:\/\/\S+/) ?? [];
      if (address) resolve(address);
    });
  });
}

async function connect(address) {
  const socket = new WebSocket(address);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve);
    socket.addEventListener("error", reject);
  });
  const waiting = new Map();
  socket.addEventListener("message", ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    const caller = waiting.get(id);
    waiting.delete(id);
    if (error) caller?.reject(new Error(error.message));
    else caller?.resolve(result);
  });
  let lastId = 0;
  return (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      lastId += 1;
      waiting.set(lastId, { resolve, reject });
      socket.send(JSON.stringify({ id: lastId, method, params, sessionId }));
    });
}

async function openPage(send, address, screen) {
  const { targetId } = await send("Target.createTarget", { url: address, newWindow: true });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Emulation.setDeviceMetricsOverride", { ...SCREEN, ...screen }, sessionId);
  const tell = (method, params) => send(method, params, sessionId);
  const run = async (action, ...values) => {
    const expression = `(${action})(...${JSON.stringify(values)})`;
    const { result, exceptionDetails } = await tell("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  while (await run(() => location.href === "about:blank")) await wait(20);
  return {
    run,
    async click(selector) {
      const place = await run(async (name) => {
        const target = document.querySelector(name);
        const pause = () => new Promise((resolve) => setTimeout(resolve, 60));
        for (let [calm, before] = [0, scrollY]; calm < 4; before = scrollY) {
          await pause();
          calm = before === scrollY ? calm + 1 : 0;
        }
        target.scrollIntoView({ block: "center", behavior: "instant" });
        const { left, top, width, height } = target.getBoundingClientRect();
        return { x: left + width / 2, y: top + height / 2 };
      }, selector);
      for (const type of ["mousePressed", "mouseReleased"]) await tell("Input.dispatchMouseEvent", { type, ...place, button: "left", clickCount: 1 });
    },
    async press(key) {
      for (const type of ["keyDown", "keyUp"]) await tell("Input.dispatchKeyEvent", { type, ...KEYS[key] });
    },
    async reloadWithoutScripts() {
      await run(() => { window.beforeReload = true; });
      await tell("Emulation.setScriptExecutionDisabled", { value: true });
      await tell("Page.reload");
      while (await run(() => window.beforeReload || document.readyState !== "complete")) await wait(20);
    },
    print: () => tell("Emulation.setEmulatedMedia", { media: "print" }),
    close: () => send("Target.closeTarget", { targetId }),
    type: (text) => tell("Input.insertText", { text }),
  };
}

export async function startChrome() {
  const profile = mkdtempSync(join(tmpdir(), "norisilva-"));
  const chrome = spawn(chromePath, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--window-size=1440,900", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const send = await connect(await waitForAddress(chrome));
  return {
    open: (address, screen) => openPage(send, address, screen),
    close: async () => {
      const closed = new Promise((resolve) => chrome.once("close", resolve));
      await send("Browser.close");
      await closed;
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    },
  };
}
