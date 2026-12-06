import { escapeHtml, codeTabs } from "../../src/codeblock.js";
import { methodBadge } from "../../src/method.js";

const copyIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/></svg>';
const checkIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

function addressBar(method, url) {
  const display = escapeHtml(url.replace(/\{\{([^{}]+)\}\}/g, "{$1}"))
    .replace(/(\{[^{}]+\})/g, "<b>$1</b>");
  return `<div class="ep-url" dir="ltr">${methodBadge(method)}<code class="ep-path">${display}</code>` +
    `<button class="ep-copy" type="button" data-copy="${escapeHtml(url)}" aria-label="کپی آدرس درخواست" title="کپی آدرس درخواست"><span class="i-copy">${copyIcon}</span><span class="i-done">${checkIcon}</span></button></div>`;
}

export const requestCode = (items) => codeTabs(items, { compact: true, group: "http-request" });

function requestPanel(variants) {
  if (!variants.length) return "";
  const picker = variants.length > 1 ? `<label class="request-variant-label"><span class="sr">انتخاب رویداد</span><select class="request-variants">` +
    variants.map(({ label }, i) => `<option value="${i}">${escapeHtml(label)}</option>`).join("") + `</select></label>` : "";
  const examples = variants.map(({ items, payloads }, i) => `<div data-request-variant="${i}"${i ? " hidden" : ""}>${requestCode(items)}` +
    (payloads?.length ? `<details class="mint-disclosure ep-payload"><summary>بدنهٔ درخواست (JSON)</summary><div class="mint-disclosure-body">${codeTabs(payloads, { compact: true })}</div></details>` : "") +
    `</div>`).join("");
  return `<section class="ep-example ep-request" id="ep-request"><h2>نمونه درخواست</h2>${picker}${examples}</section>`;
}

export function endpointLayout({ id, method, url, details, requests = [], responses = [], payloads = [], payloadAnchor = "ep-payload", payloadTitle = "نمونه دادهٔ ارسالی" }) {
  const blocks = [];
  const addExample = (anchor, title, content) => blocks.push({ anchor, title, content });
  if (requests.length) addExample("ep-request", "نمونه درخواست", requestPanel(requests));
  if (responses.length) addExample("ep-response", "نمونه پاسخ", `<section class="ep-example ep-response" id="ep-response"><h2>نمونه پاسخ</h2>${codeTabs(responses, { compact: true })}</section>`);
  if (payloads.length) {
    addExample(payloadAnchor, payloadTitle, `<section class="ep-example ep-response" id="${escapeHtml(payloadAnchor)}"><h2>${escapeHtml(payloadTitle)}</h2>${codeTabs(payloads, { compact: true })}</section>`);
  }
  const links = blocks.length ? `<nav class="ep-example-links" aria-label="رفتن به نمونه‌ها">` +
    blocks.map(({ anchor, title }) => `<a href="#${encodeURIComponent(anchor)}">${escapeHtml(title)}</a>`).join("") + `</nav>` : "";
  const aside = blocks.length ? `<aside class="endpoint-code" aria-label="نمونه‌ها">${blocks.map(({ content }) => content).join("")}</aside>` : "";
  return `<article class="endpoint${aside ? "" : " endpoint-single"}" id="${escapeHtml(id)}"><div class="endpoint-main">` +
    (method && url ? addressBar(method, url) : "") + links + details + `</div>${aside}</article>`;
}
