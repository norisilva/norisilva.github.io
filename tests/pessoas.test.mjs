import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { clock } from "../assets/js/clock.js";
import en from "../content/en.mjs";
import pt from "../content/pt.mjs";
import { PAGES, ROOT, attributeValues, customProperties, read, visibleText } from "./helpers.mjs";

const MB = 1024 * 1024;
const TALK_SECONDS = 45;
const LONGEST_CAPTION = 62;
const SHORTEST_CAPTION_SECONDS = 0.8;
const LANGUAGES = [["pt", pt], ["en", en]];
const [home] = PAGES;
const peopleCss = read("assets/css/people.css");

const sectionOf = (language, { id }) => home[language].match(new RegExp(`<section\\b[^>]*\\sid="${id}"[\\s\\S]*?</section>`))[0];
const tagOf = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`))[0];
const valueOf = (tag, name) => attributeValues(tag, name)[0];

const toSeconds = (stamp) => stamp.split(":").reduce((total, part) => total * 60 + Number(part), 0);

function captionsOf(language, content) {
  const [header, ...blocks] = read(valueOf(tagOf(sectionOf(language, content.people), "track"), "src").slice(1)).trim().split(/\r?\n\r?\n/);
  const cues = blocks.map((block) => {
    const [times, ...lines] = block.split(/\r?\n/);
    const [start, end] = times.split(" --> ").map(toSeconds);
    return { start, end, text: lines.join(" ") };
  });
  return { header, cues };
}

for (const [language, content] of LANGUAGES) {
  const section = sectionOf(language, content.people);

  test(`o vídeo nunca toca sozinho e só baixa quando a pessoa pede em ${language}`, () => {
    const video = tagOf(section, "video");
    assert.doesNotMatch(video, /\s(?:autoplay|loop|muted)\b/);
    assert.equal(valueOf(video, "preload"), "none");
    assert.match(video, /\splaysinline\b/);
  });

  test(`sem JavaScript o vídeo usa os controles do navegador em ${language}`, () => {
    const video = tagOf(section, "video");
    assert.match(video, /\scontrols\b/);
    assert.match(valueOf(video, "poster"), /^data:image\/gif;base64,/);
    assert.match(section, /class="[^"]*\bneeds-js\b[^"]*"[^>]*data-action="toggle-talk"/);
  });

  test(`o vídeo tem nome e tamanho declarados em ${language}`, () => {
    const video = tagOf(section, "video");
    for (const name of ["aria-label", "width", "height"]) assert.ok(valueOf(video, name), name);
  });

  test(`a legenda está na língua da página e cobre a fala inteira em ${language}`, () => {
    const track = tagOf(section, "track");
    const { header, cues } = captionsOf(language, content);
    assert.equal(valueOf(track, "srclang"), content.lang);
    assert.equal(valueOf(track, "kind"), "captions");
    assert.equal(header, "WEBVTT");
    assert.ok(cues[0].start < 1);
    assert.ok(cues.at(-1).end > TALK_SECONDS - 1 && cues.at(-1).end <= TALK_SECONDS);
  });

  test(`cada legenda dá tempo de ler e cabe em duas linhas em ${language}`, () => {
    const { cues } = captionsOf(language, content);
    assert.deepEqual(cues.filter(({ start, end }) => end - start < SHORTEST_CAPTION_SECONDS), []);
    assert.deepEqual(cues.filter(({ text }) => text.length === 0 || text.length > LONGEST_CAPTION), []);
    assert.deepEqual(cues.slice(1).filter(({ start }, index) => start < cues[index].end), []);
  });

  test(`os controles do vídeo têm nome em ${language}`, () => {
    const button = section.match(/<button\b[^>]*data-action="toggle-talk"[^>]*>/)[0];
    for (const name of ["aria-label", "data-play", "data-pause", "data-failed"]) assert.ok(valueOf(button, name), name);
    assert.equal(valueOf(button, "aria-label"), valueOf(button, "data-play"));
    const line = tagOf(section, "input");
    assert.ok(valueOf(line, "aria-label"));
    assert.ok(Number(valueOf(line, "step")) >= 1);
  });

  test(`a cena mostra três valores e três traços da pessoa em ${language}`, () => {
    assert.equal(content.people.values.length, 3);
    assert.equal(content.people.person.facts.length, 3);
    assert.ok(attributeValues(section, "href").includes(`#${content.accessibility.id}`));
  });

  test(`o menu do topo leva ao lado humano, logo depois da trajetória, em ${language}`, () => {
    const menu = home[language].match(/<nav class="site-nav"[\s\S]*?<\/nav>/)[0];
    const targets = attributeValues(menu, "href").map((href) => href.split("#")[1]);
    assert.deepEqual(targets.slice(0, 2), [content.career.id, content.people.id]);
    assert.ok(menu.includes(`>${content.people.nav}</a>`));
  });

  test(`os botões do topo têm nome mesmo quando só o ícone aparece em ${language}`, () => {
    const button = home[language].match(/<button\b[^>]*popovertarget[^>]*>/)[0];
    assert.equal(valueOf(button, "aria-label"), content.ui.ergonomicsLabel);
    assert.ok(home[language].includes(`<span class="visually-hidden">${content.ui.search}</span>`));
  });

  test(`a condição motora é dita com respeito em ${language}`, () => {
    assert.doesNotMatch(visibleText(section), /\bdeficientes?\b|\bhandicapped\b|\bdisabled\b|sofro|suffer/i);
  });
}

test("as duas legendas trocam de frase nos mesmos instantes", () => {
  const timesOf = ([language, content]) => captionsOf(language, content).cues.map(({ start, end }) => [start, end]);
  assert.deepEqual(timesOf(LANGUAGES[1]), timesOf(LANGUAGES[0]));
});

for (const [theme, attribute] of [["escuro", "src"], ["claro", "data-light"]]) {
  test(`o vídeo do tema ${theme} é leve e começa a tocar antes de baixar inteiro`, () => {
    const path = `${ROOT}${valueOf(tagOf(sectionOf("pt", pt.people), "source"), attribute)}`;
    const bytes = readFileSync(path);
    assert.ok(bytes.length < 4 * MB, `${bytes.length} bytes`);
    assert.ok(bytes.indexOf("moov") < bytes.indexOf("mdat"));
  });
}

test("cada tema tem o próprio vídeo", () => {
  const source = tagOf(sectionOf("pt", pt.people), "source");
  assert.equal(valueOf(source, "src"), valueOf(source, "data-dark"));
  assert.notEqual(valueOf(source, "src"), valueOf(source, "data-light"));
});

test("a capa muda com as cores do tema, sem esperar o JavaScript", () => {
  const blocks = customProperties(read("assets/css/tokens.css"));
  const coverOf = (selector) => [blocks.get(selector)["--scene"], blocks.get(selector)["--scene-cover"]];
  const [dark, light, system] = [":root", ':root[data-theme="light"]', ':root[data-theme="system"]'].map(coverOf);
  assert.deepEqual([dark[0], light[0]], ["dark", "light"]);
  assert.notEqual(dark[1], light[1]);
  assert.deepEqual(system, light);
  assert.deepEqual([":root", ':root[data-theme="light"]', ':root[data-theme="system"]'].map((selector) => blocks.get(selector)["--scene-blend"]), ["lighten", "darken", "darken"]);
  assert.match(peopleCss, /background: var\(--scene-cover\)/);
});

test("a cena já nasce no lugar final, antes de o JavaScript terminar", () => {
  const head = home.pt.slice(0, home.pt.indexOf('rel="stylesheet"'));
  assert.match(head, /setAttribute\("data-scripted"/);
  assert.doesNotMatch(peopleCss, /\[controls\]|\[data-js\]/);
});

test("se o script principal não carrega, a cena volta aos controles do navegador", () => {
  const main = home.pt.match(/<script type="module"[^>]*>/)[0];
  assert.match(main, /onerror="[^"]*removeAttribute\('data-scripted'\)"/);
  assert.match(peopleCss, /:root:not\(\[data-scripted\]\) \.talk-scene \{[^}]*mask-image: none/);
});

test("nada cobre os controles do navegador quando não há JavaScript", () => {
  const covers = peopleCss.match(/[^{}]*\.talk::after \{/g);
  assert.deepEqual(covers.filter((rule) => !rule.includes("[data-scripted]")), []);
});

test("a gravação original fica fora do repositório", () => {
  assert.equal(execFileSync("git", ["ls-files", "content/videos"], { cwd: ROOT, encoding: "utf8" }), "");
  assert.match(read(".gitignore"), /^content\/videos\/$/m);
});

test("o tempo do vídeo aparece em minutos e segundos", () => {
  assert.deepEqual([0, 9.9, 28.4, 60, 125].map(clock), ["0:00", "0:09", "0:28", "1:00", "2:05"]);
});
