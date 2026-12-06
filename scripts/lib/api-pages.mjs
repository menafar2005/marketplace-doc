// Render the Marketplace technical reference with the shared endpoint layout.
import { Marked } from "marked";
import { escapeHtml } from "./markdown.mjs";
import { parseHttp, requestSamples } from "./samples.mjs";
import { endpointLayout } from "./reference-layout.mjs";
import { methodBadge } from "../../src/method.js";

const fragment = new Marked({ gfm: true });
const mdHtml = (md) => fragment.parse(md || "");
const fieldMarker = /^<!--api-fields:(header|query|body|response)-->\s*$/;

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

export function endpointPage(meta, md, marked) {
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
    const marker = token.type === "html" && fieldMarker.test(token.raw);
    if (marker) continue;
    const fields = token.type === "table" && fieldMarker.exec(tokens[i - 1]?.raw || "");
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
