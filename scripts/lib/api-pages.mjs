// تولید صفحه‌های مرجع API (Markdown و HTML) از spec/endpoints.mjs
import { Marked } from "marked";
import { escapeHtml } from "./markdown.mjs";
import { samplesFor, parseHttp, requestSamples } from "./samples.mjs";
import { endpointLayout } from "./reference-layout.mjs";
import { methodBadge } from "../../src/method.js";
import { groups, baseUrl } from "../../spec/endpoints.mjs";

export const endpointSlug = (ep) => `api-${ep.id}`;

export const scopeText = (scope) =>
  [scope.read && `خواندن: ${scope.read}`, scope.write && `نوشتن: ${scope.write}`].filter(Boolean).join(" · ");

const codes = (names) => names.split(" یا ").map((n) => `<code>${escapeHtml(n)}</code>`).join(" یا ");
const scopeHtml = (scope) =>
  [scope.read && `خواندن: ${codes(scope.read)}`, scope.write && `نوشتن: ${codes(scope.write)}`].filter(Boolean).join(" · ");

// ---- لینک‌های متن‌های Didar: صفحه‌ی معادل پروکسی اگر هست، وگرنه مستندات Didar ----
const proxyByDidarPage = new Map();
for (const g of groups) for (const e of g.endpoints) if (e.didarPage) proxyByDidarPage.set(e.didarPage.toLowerCase(), `/${endpointSlug(e)}`);

function linkTarget(href) {
  const m = /^https:\/\/developers\.didar\.me\/([^#?]+?)(?:\.md)?$/.exec(href);
  if (!m) return { href, external: /^https?:/.test(href) };
  const internal = proxyByDidarPage.get(m[1].toLowerCase());
  return internal ? { href: internal, external: false } : { href: `https://developers.didar.me/${m[1]}`, external: true };
}

const fragment = new Marked({ gfm: true });
fragment.use({
  renderer: {
    link({ href, tokens }) {
      const t = linkTarget(href);
      const text = this.parser.parseInline(tokens);
      return t.external
        ? `<a href="${escapeHtml(t.href)}" target="_blank" rel="noopener noreferrer" class="ext">${text}</a>`
        : `<a href="${escapeHtml(t.href)}">${text}</a>`;
    },
  },
});
const mdHtml = (md) => fragment.parse(md || "");

// ---- درخت پارامترها: Deal ← Deal.Id ...، DealItems[] ← DealItems[].ProductId ----
export function buildTree(params) {
  const roots = [];
  const byName = new Map(params.map((p) => [p.name, { ...p, children: [] }]));
  for (const node of byName.values()) {
    const i = node.name.lastIndexOf(".");
    const parent = node.in === "body" && i > 0 ? byName.get(node.name.slice(0, i)) : null;
    (parent ? parent.children : roots).push(node);
  }
  return roots;
}
const shortName = (n) => n.slice(n.lastIndexOf(".") + 1);

function paramHtml(node, depth, epId) {
  const kids = node.children.length;
  const secs = (node.sections || [])
    .map((s) => `<div class="param-sec"><p class="param-sec-title">${escapeHtml(s.title)}</p>${mdHtml(s.md)}</div>`)
    .join("");
  const children = kids
    ? `<details class="children"><summary><span class="when-closed">نمایش فیلدهای ${escapeHtml(shortName(node.name))}</span><span class="when-open">پنهان‌کردن فیلدهای ${escapeHtml(shortName(node.name))}</span></summary>` +
      `<div class="children-list">${node.children.map((c) => paramHtml(c, depth + 1, epId)).join("")}</div></details>`
    : "";
  return (
    `<div class="param" id="${epId}--${escapeHtml(node.name.replace(/[^\w.\[\]-]/g, ""))}">` +
    `<div class="param-head"><code class="param-name" dir="ltr">${escapeHtml(depth === 0 ? node.name : shortName(node.name))}</code>` +
    (node.type ? `<span class="param-type" dir="ltr">${escapeHtml(node.type)}</span>` : "") +
    `${node.required ? '<span class="req">الزامی</span>' : ""}</div>` +
    `<div class="param-body">${mdHtml(node.description)}${secs}${children}</div></div>`
  );
}

const PARAM_GROUPS = { path: "پارامترهای مسیر", query: "پارامترهای کوئری", header: "هدرهای درخواست", body: "پارامترهای بدنه" };
const paramGroups = (ep) => Object.entries(PARAM_GROUPS).map(([location, title]) => ({
  location, title, params: ep.params.filter((p) => p.in === location),
})).filter(({ params }) => params.length);

function paramsHtml(ep) {
  const groups = paramGroups(ep).map(({ location, title, params }) =>
    `<h3 id="${location}-params">${title}</h3><div class="params">${buildTree(params).map((n) => paramHtml(n, 0, ep.id)).join("")}</div>`
  ).join("");
  const note = ep.bodyNote ? `<p class="muted body-note">${escapeHtml(ep.bodyNote)}</p>` : "";
  return `<section class="ep-params" aria-labelledby="request-params"><h2 id="request-params">پارامترهای درخواست</h2>${groups}${note}</section>`;
}

const urlOf = (ep) => (ep.baseUrl || baseUrl) + ep.path;
const DEFAULT_ERRORS = [
  { status: "400", meaning: "بدنه یا پارامتر نامعتبر" },
  { status: "401", meaning: "Runtime Token نامعتبر یا منقضی" },
  { status: "403", meaning: "scope یا entity مجاز نیست", codes: ["PROXY_ACCESS_DENIED", "RUNTIME_ENTITY_TYPE_DENIED", "RUNTIME_ENTITY_ACCESS_DENIED"] },
  { status: "404", meaning: "منبع پیدا نشد" },
  { status: "502", meaning: "خطا یا timeout در دیدار", codes: ["DIDAR_PROXY_*"] },
];
const CLIENT_AUTH = "بدون Bearer token؛ اپ با ClientId و ClientSecret در بدنه هویتش را ثابت می‌کند. فقط از backend.";
const RUNTIME_AUTH = "هدر Authorization: Bearer <Runtime Token>";

function errorsHtml(ep) {
  if (ep.errors) {
    return `<div class="table-wrap"><table><thead><tr><th scope="col">کد HTTP</th><th scope="col">error.code</th><th scope="col">معنی</th></tr></thead><tbody>` +
      ep.errors.map((e) => `<tr><td><code>${escapeHtml(e.status)}</code></td><td><code>${escapeHtml(e.code)}</code></td><td>${escapeHtml(e.meaning)}</td></tr>`).join("") +
      `</tbody></table></div>`;
  }
  return `<div class="table-wrap"><table><thead><tr><th scope="col">کد HTTP</th><th scope="col">معنی</th></tr></thead><tbody>` +
    DEFAULT_ERRORS.map((e) => `<tr><td><code>${e.status}</code></td><td>${escapeHtml(e.meaning)}${e.codes ? ` (${e.codes.map((c) => `<code>${c}</code>`).join("، ")})` : ""}</td></tr>`).join("") +
    `</tbody></table></div>`;
}

function responseFieldsHtml(ep) {
  if (!ep.responseFields?.length) return "";
  return `<h2>فیلدهای پاسخ</h2><div class="params">` +
    ep.responseFields.map((f) => paramHtml({ ...f, children: [] }, 0, `${ep.id}-response`)).join("") +
    `</div>`;
}

export function endpointHtml(ep) {
  const doc = ep.didarDoc;
  const intro = doc
    ? (doc.heading !== ep.title ? `<p class="didar-heading">${escapeHtml(doc.heading)}</p>` : "") + mdHtml(doc.intro)
    : `<p>${escapeHtml(ep.summary)}</p>`;
  const rules = doc && doc.rules.length ? `<h2>قواعد و محدودیت‌ها</h2><ul>${doc.rules.map((r) => `<li>${fragment.parseInline(r)}</li>`).join("")}</ul>` : "";
  const related = doc && doc.related.length ? `<h2>لینک‌های مرتبط</h2><ul>${doc.related.map((r) => `<li>${fragment.parseInline(r)}</li>`).join("")}</ul>` : "";
  const details =
    intro +
    `<div class="ep-facts"><p><strong>احراز هویت</strong> ${ep.auth === "client" ? escapeHtml(CLIENT_AUTH) : 'هدر <code dir="ltr">Authorization: Bearer &lt;Runtime Token&gt;</code>'}</p>` +
    (ep.scope ? `<p><strong>scope لازم</strong> ${scopeHtml(ep.scope)}</p>` : "") +
    (ep.context ? `<p><strong>${ep.auth === "client" ? "کی صدا زده می‌شود" : "Runtime Context"}</strong> ${escapeHtml(ep.context)}</p>` : "") +
    (ep.summary && doc ? `<p><strong>در مارکت‌پلیس</strong> ${escapeHtml(ep.summary)}</p>` : "") +
    (ep.didar ? `<p><strong>معادل در API دیدار</strong> <code>${escapeHtml(doc.operation)}</code> (<a href="${escapeHtml(doc.source)}" target="_blank" rel="noopener noreferrer" class="ext">${escapeHtml(ep.didar.split(" — ")[0])}</a>)</p>` : "") +
    `</div>` +
    paramsHtml(ep) +
    responseFieldsHtml(ep) +
    (ep.notes?.length ? `<h2>نکته‌ها</h2><ul>${ep.notes.map((n) => `<li>${fragment.parseInline(n)}</li>`).join("")}</ul>` : "") +
    rules +
    related +
    `<h2>خطاهای ممکن</h2>` + errorsHtml(ep);
  return endpointLayout({
    id: ep.id, method: ep.method, url: urlOf(ep), details,
    requests: [{ items: samplesFor(ep) }], responses: [{ label: "200 OK", lang: "json", code: ep.response }],
  });
}

// ---------------------------------------------------------------------------
// Markdown (برای /<slug>.md، llms-full.txt و MCP)
// ---------------------------------------------------------------------------
function paramMd(node, depth) {
  const pad = "  ".repeat(depth);
  const head = `${pad}- \`${depth === 0 || node.in === "path" ? node.name : shortName(node.name)}\` (${node.type || "—"}${node.required ? "، الزامی" : ""})`;
  const indent = (t) => t.split("\n").map((l) => (l ? `${pad}  ${l}` : l)).join("\n");
  const desc = node.description ? `${head}: ${node.description.replace(/\n+/g, " ")}` : head;
  const secs = (node.sections || []).map((s) => indent(`**${s.title}**\n\n${s.md}`)).join("\n\n");
  const kids = node.children.map((c) => paramMd(c, depth + 1)).join("\n");
  return [desc, secs, kids].filter(Boolean).join("\n");
}

export function endpointMarkdown(ep) {
  const doc = ep.didarDoc;
  const lines = [`\`${ep.method} ${urlOf(ep)}\``, ""];
  lines.push(doc ? `${doc.heading}\n\n${doc.intro}` : ep.summary, "");
  lines.push(`- احراز هویت: ${ep.auth === "client" ? CLIENT_AUTH : RUNTIME_AUTH}`);
  if (ep.scope) lines.push(`- scope لازم: ${scopeText(ep.scope)}`);
  if (ep.context) lines.push(`- ${ep.auth === "client" ? "کی صدا زده می‌شود" : "Runtime Context"}: ${ep.context}`);
  if (doc && ep.summary) lines.push(`- در مارکت‌پلیس: ${ep.summary}`);
  if (ep.didar) lines.push(`- معادل در API دیدار: ${doc.operation} (${doc.source})`);
  lines.push("");
  for (const { title, params } of paramGroups(ep)) lines.push(`### ${title}`, "", buildTree(params).map((n) => paramMd(n, 0)).join("\n"), "");
  if (ep.bodyNote) lines.push(ep.bodyNote, "");
  if (ep.responseFields?.length) lines.push("### فیلدهای پاسخ", "", ...ep.responseFields.map((f) => `- \`${f.name}\` (${f.type}): ${f.description}`), "");
  if (ep.notes?.length) lines.push("### نکته‌ها", "", ...ep.notes.map((n) => `- ${n}`), "");
  if (doc && doc.rules.length) lines.push("### قواعد و محدودیت‌ها", "", ...doc.rules.map((r) => `- ${r}`), "");
  if (doc && doc.related.length) lines.push("### لینک‌های مرتبط", "", ...doc.related.map((r) => `- ${r}`), "");
  lines.push("### نمونه درخواست", "", '```bash title="cURL"', ep.request, "```", "");
  lines.push("### نمونه پاسخ موفق", "", '```json title="200 OK"', ep.response, "```", "");
  if (ep.errors) {
    lines.push("### خطاهای ممکن", "", "| کد HTTP | error.code | معنی |", "| --- | --- | --- |", ...ep.errors.map((e) => `| ${e.status} | \`${e.code}\` | ${e.meaning} |`), "");
  } else {
    lines.push("### خطاهای ممکن", "", "| کد HTTP | معنی |", "| --- | --- |",
      ...DEFAULT_ERRORS.map((e) => `| ${e.status} | ${e.meaning}${e.codes ? ` (${e.codes.map((c) => `\`${c}\``).join("، ")})` : ""} |`), "");
  }
  return lines.join("\n");
}

export function appEndpointPage(meta, md, marked) {
  const requests = [];
  const responses = [];
  // Keep the following paragraph out of the field table if the source omits an empty line.
  const tokens = marked.lexer(md.replace(/^(\|[^\n]+\|\n)(?=[^|\s])/gm, "$1\n"));
  const detailTokens = [];
  for (const [i, token] of tokens.entries()) {
    const sample = token.type === "code" && /^(\w+) title="([^"]+)" sample=(request|response)$/.exec(token.lang || "");
    if (sample) {
      const [, lang, label, kind] = sample;
      if (kind === "response") responses.push({ label, lang, code: token.text });
      else {
        const request = lang === "http" ? parseHttp(token.text) : {
          method: meta.method, url: meta.path, headers: [["Content-Type", "application/json"]], body: token.text,
        };
        requests.push({ label, items: requestSamples(request) });
      }
      continue;
    }
    const marker = token.type === "html" && /^<!--api-fields:(query|body|response)-->\s*$/.exec(token.raw);
    if (marker) continue;
    const fields = token.type === "table" && /^<!--api-fields:(query|body|response)-->\s*$/.exec(tokens[i - 1]?.raw || "");
    if (!fields) {
      detailTokens.push(token);
      continue;
    }
    const [, location] = fields;
    const params = token.rows.map((row) => {
      const name = row[0].text.replace(/^`|`$/g, "");
      const description = row.at(-1).text;
      return { name, in: location, type: row.length === 3 ? row[1].text : "",
        required: description.startsWith("الزامی."), description: description.replace(/^الزامی\.\s*/, "") };
    });
    const html = `<div class="params">${buildTree(params).map((field) => paramHtml(field, 0, `${meta.anchor}-${location}`)).join("")}</div>`;
    detailTokens.push({ type: "html", raw: html, text: html });
  }
  detailTokens.links = tokens.links;
  return {
    md: `\`${meta.method} ${meta.path}\`\n\n` + md.replace(/^(```\w+ title="[^"]+") sample=(?:request|response)$/gm, "$1")
      .replace(/^<!--api-fields:\w+-->\n(?:\n)?/gm, ""),
    html: endpointLayout({ id: meta.anchor, method: meta.method, url: meta.path,
      details: `<p>${escapeHtml(meta.lead)}</p>` + marked.parser(detailTokens), requests, responses }),
  };
}

export function catalogPage(group, entries) {
  const md = entries.map(({ title, slug, method, path }) => `- [${title}](/${slug}) — \`${method} ${path}\``).join("\n");
  const html = `<ul class="api-catalog">` + entries.map(({ title, slug, method, path, anchors }) =>
    `<li id="${anchors[0]}"><a href="/${slug}" data-legacy-anchors="${anchors.join(" ")}">` + methodBadge(method) +
    `<span><strong>${escapeHtml(title)}</strong><code dir="ltr">${escapeHtml(path)}</code></span></a></li>`
  ).join("") + `</ul>`;
  return { slug: group.page, type: "api-index", title: group.title, section: "reference", order: group.order, lead: group.intro, description: group.intro, md, html, toc: [] };
}
