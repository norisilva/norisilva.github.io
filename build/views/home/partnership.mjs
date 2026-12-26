import { EXTERNAL } from "../../../content/links.mjs";
import { WHATSAPP } from "../../../content/partnership.mjs";
import { html, raw } from "../../html.mjs";
import { core, outline, way } from "../components.mjs";

const shield = raw('<svg class="shield" viewBox="0 0 46 46" aria-hidden="true"><path d="M23 4l15 6v11c0 10-6.5 17-15 21C14.5 38 8 31 8 21V10z"/><path d="M16 22l5 5 9-10"/></svg>');

const whatsappCard = ({ whatsapp }, { email }) => html`<div class="card invitation" data-whatsapp data-site-key="${WHATSAPP.siteKey}" data-endpoint="${WHATSAPP.endpoint}">
  ${shield}
  <div class="invitation-copy">
    <h3>${whatsapp.title}</h3>
    <p>${whatsapp.summary}</p>
    <p role="status" data-status data-checking="${whatsapp.checking}" data-failed="${whatsapp.failed}"></p>
  </div>
  <button class="button needs-js" type="button" data-action="show-whatsapp">${whatsapp.reveal}</button>
  <a class="button button--primary" data-conversation rel="nofollow noopener" href="${EXTERNAL.email}" hidden>${whatsapp.open}</a>
  <noscript>${outline(EXTERNAL.email, email)}</noscript>
  <div class="challenge" data-challenge></div>
</div>`;

const channelsCard = ({ channels }, { email }) => html`<div class="card invitation">
  ${shield}
  <div class="invitation-copy">
    <h3>${channels.title}</h3>
    <p>${channels.summary}</p>
  </div>
  <div class="actions">
    ${outline(EXTERNAL.linkedin, "LinkedIn")}
    ${outline(EXTERNAL.email, email)}
  </div>
</div>`;

export const partnership = ({ t, other }) => html`<section class="section partnership" id="${t.partnership.id}" data-alt="${other.partnership.id}" aria-labelledby="${t.partnership.id}-titulo">
  <canvas class="burst" data-burst="closing" aria-hidden="true"></canvas>
  ${way("rail")}
  ${core()}
  <div class="wrap">
    <h2 id="${t.partnership.id}-titulo">${t.partnership.title}</h2>
    <p class="lede">${t.partnership.lede}</p>
    ${WHATSAPP.siteKey ? whatsappCard(t.partnership, t.ui) : channelsCard(t.partnership, t.ui)}
  </div>
</section>`;
