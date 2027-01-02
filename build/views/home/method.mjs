import { digest } from "../../../assets/js/random.js";
import { DEMO_SEED, architectureDrawing, hypothesisDrawing, peopleDrawing, signalDrawing } from "../../drawings/method.mjs";
import { html } from "../../html.mjs";
import { rail } from "../explore.mjs";
import { legend, marks, section, sectionHead, way } from "../components.mjs";
import { insightCards } from "./insight.mjs";

const card = ({ content, figure }) => html`<li class="card figure-card">
  <div class="figure">${figure}</div>
  <h3>${content.title}</h3>
  <p>${content.summary}</p>
</li>`;

const run = (label, tone) => html`<p class="run"><span>${label}</span> <code>${digest(DEMO_SEED)}</code></p>
${signalDrawing(tone)}`;

const determinismFigure = ({ labels, diagram }) => html`<div class="runs" role="group" aria-label="${diagram}">
  ${run(labels[0], "blue")}
  ${run(labels[1], "gold")}
</div>`;

export function method({ t, other }) {
  const { hypothesis, architecture, determinism, people } = t.method;
  const cards = [
    card({
      content: hypothesis,
      figure: html`${hypothesisDrawing(hypothesis.diagram)} ${marks(hypothesis.labels, [32, 48.6, 66])}`,
    }),
    card({
      content: architecture,
      figure: html`${architectureDrawing(architecture.diagram)} ${legend([
        { tone: "blue", label: architecture.labels[0] },
        { tone: "bad", label: architecture.labels[1] },
      ])}`,
    }),
    card({ content: determinism, figure: determinismFigure(determinism) }),
    card({
      content: people,
      figure: html`${peopleDrawing(people.diagram)} ${marks(people.labels, [12.5, 37.5, 62.5, 88.9])} ${legend([
        { tone: "gold", label: people.legend[0] },
        { tone: "blue", label: people.legend[1] },
      ])}`,
    }),
    ...insightCards({ t, other }),
  ];
  return section({
    content: t.method,
    alternate: other.method,
    name: "method",
    body: html`${sectionHead(t.method)}
<div class="method-rail">
  ${way("card-top")}
  ${rail({ name: "practices", label: t.method.title, note: t.method.note, items: cards, t })}
  ${way("card-bottom", "start")}
</div>`,
  });
}
