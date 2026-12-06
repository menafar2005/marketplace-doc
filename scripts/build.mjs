// Build: content/*.md + spec/* → src/generated/content.js
// ریپو منبع حقیقت است؛ هر deploy دوباره از همین فایل‌ها ساخته می‌شود.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createMarked, extractToc, plainText, renderMarkdown } from "./lib/markdown.mjs";
import { appEndpointPage, catalogPage, endpointHtml, endpointMarkdown, endpointSlug } from "./lib/api-pages.mjs";
import { groups, baseUrl } from "../spec/endpoints.mjs";
import { templateMarkdown } from "./lib/templates.mjs";
import { buildDidarPages } from "./lib/didar-pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const platform = JSON.parse(readFileSync(join(root, "spec/platform.json"), "utf8"));
// قرارداد ماشین‌خوان اکستنشن JSON (نسخه‌ی ۱) و نمونه‌ی کامل آن، همان‌طور که تیم فنی دیدار منتشر کرده
const jsonExtSchemaRaw = readFileSync(join(root, "spec/json-extension/didar-json-extension.schema.json"), "utf8").trim();
const jsonExtSampleRaw = readFileSync(join(root, "spec/json-extension/didar-json-extension.sample.json"), "utf8").trim();
const jsonExtension = { schema: JSON.parse(jsonExtSchemaRaw), sample: JSON.parse(jsonExtSampleRaw) };
const marked = createMarked();

function parseFrontmatter(raw, file) {
  raw = raw.replace(/\r\n/g, "\n");
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw);
  if (!m) throw new Error(`${file}: frontmatter missing`);
  const meta = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const k of ["title", "section", "order", "lead"]) {
    if (!meta[k]) throw new Error(`${file}: frontmatter "${k}" missing`);
  }
  return { meta: { ...meta, order: Number(meta.order) }, body: m[2].replace(/^\n+/, "") };
}

const mdTable = (head, rows) =>
  [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");

const injections = {
  "<!--JSON_EXT_SCHEMA-->": "```json title=\"didar-json-extension.schema.json\"\n" + jsonExtSchemaRaw + "\n```",
  "<!--JSON_EXT_SAMPLE-->": "```json title=\"didar-json-extension.sample.json\"\n" + jsonExtSampleRaw + "\n```",
  "<!--STATUS_TABLE-->": mdTable(
    ["Status", "معنی", "رفتار پیشنهادی"],
    platform.httpStatuses.map((s) => [`\`${s.status}\``, s.meaning, s.action])
  ),
  "<!--ERROR_TABLE-->": mdTable(
    ["کد", "توضیح"],
    platform.errorCodes.map((e) => [`\`${e.code}\``, e.meaning])
  ),
};

const pages = [];
const appEndpoints = [];

// ---- صفحه‌های دستی ----
const contentDir = join(root, "content");
for (const file of readdirSync(contentDir).filter((f) => f.endsWith(".md")).sort()) {
  const slug = file.replace(/\.md$/, "");
  const { meta, body } = parseFrontmatter(readFileSync(join(contentDir, file), "utf8"), file);
  let md = body;
  for (const [marker, value] of Object.entries(injections)) md = md.replace(marker, value);
  md = md.replace(/<!--TEMPLATE:([\w-]+)-->/g, (_, name) => templateMarkdown(root, name));
  if (meta.method) {
    appEndpoints.push({
      slug, type: "api", title: meta.title, section: meta.section, order: meta.order,
      lead: meta.lead, description: meta.lead, method: meta.method, path: meta.path,
      anchors: [meta.anchor, ...extractToc(md, marked).map(({ id }) => id)],
      ...appEndpointPage(meta, md, marked),
    });
    continue;
  }
  pages.push({
    slug,
    type: slug === "build-with-mcp" ? "mcp" : "guide",
    title: meta.title,
    section: meta.section,
    order: meta.order,
    lead: meta.lead,
    description: meta.description || meta.lead,
    md,
    html: renderMarkdown(md, marked),
    toc: extractToc(md, marked),
  });
}

// ---- صفحه‌ها و منوی مرجع API ----
const appGroup = { page: "api-app-endpoints", title: "مسیرهای اپ شما",
  intro: "دیدار این مسیرهای HTTPS را روی سرور اپ شما فراخوانی می‌کند. آدرس‌ها را در Developer Hub ثبت کنید." };
const apiGroups = [...groups, appGroup].map((group, i) => {
  const order = 100 * (i + 1);
  const entries = group === appGroup ? appEndpoints.map((page) => ({ ...page, order: order + page.order })).sort((a, b) => a.order - b.order) : group.endpoints.map((ep, j) => ({
    slug: endpointSlug(ep), type: "api", title: ep.title, section: "reference", order: order + j + 1,
    lead: ep.summary, description: ep.summary, method: ep.method, path: ep.path, anchors: [ep.id],
    md: endpointMarkdown(ep), html: endpointHtml(ep),
  }));
  pages.push(catalogPage({ ...group, order }, entries), ...entries);
  return { slug: group.page, title: group.title, items: entries.map(({ slug }) => slug) };
});

pages.sort((a, b) => (a.section === b.section ? a.order - b.order : a.section === "start" ? -1 : 1));

// ---- ایندکس جستجو: یک chunk به‌ازای هر h2 ----
const search = [];
for (const p of pages) {
  const parts = p.md.split(/\n(?=## )/);
  parts.forEach((part, i) => {
    const hm = /^## (.+?)(?:\s*\{#([\w-]+)\})?\s*$/m.exec(part);
    const heading = i === 0 && !part.startsWith("## ") ? p.title : hm ? hm[1] : p.title;
    const id = i === 0 && !part.startsWith("## ") ? "" : hm?.[2] || "";
    const text = plainText(part);
    if (text) search.push({ slug: p.slug, page: p.title, heading, id, text });
  });
}

// ---- نسخه: commit همان push که deploy را ساخته ----
function git(cmd) {
  try {
    return execSync(cmd, { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
}
const commit = process.env.GITHUB_SHA || git("git rev-parse HEAD") || "dev";
const meta = {
  commit,
  shortCommit: commit.slice(0, 7),
  message: process.env.DOCS_COMMIT_MESSAGE || git("git log -1 --pretty=%s") || "",
  builtAt: new Date().toISOString(),
  pageCount: pages.length,
};

const out = `// GENERATED by scripts/build.mjs — do not edit.\n` +
  `export const pages = ${JSON.stringify(pages)};\n` +
  `export const apiGroups = ${JSON.stringify(apiGroups)};\n` +
  `export const search = ${JSON.stringify(search)};\n` +
  `export const spec = ${JSON.stringify({ baseUrl, groups, platform, jsonExtension })};\n` +
  `export const meta = ${JSON.stringify(meta)};\n`;

mkdirSync(join(root, "src/generated"), { recursive: true });
const { didarPages, didarNav } = buildDidarPages(root);
writeFileSync(join(root, "src/generated/didar.js"), `// GENERATED by scripts/build.mjs — do not edit.\n` +
  `export const didarPages = ${JSON.stringify(didarPages)};\nexport const didarNav = ${JSON.stringify(didarNav)};\n`);
writeFileSync(join(root, "src/generated/content.js"), out);
console.log(`built ${pages.length} Marketplace pages and ${didarPages.length} Mintlify pages @ ${meta.shortCommit}`);
