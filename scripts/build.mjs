// Build: content/*.md + spec/* → src/generated/content.js
// ریپو منبع حقیقت است؛ هر deploy دوباره از همین فایل‌ها ساخته می‌شود.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createMarked, extractToc, plainText, renderMarkdown } from "./lib/markdown.mjs";
import { endpointPage, catalogPage } from "./lib/api-pages.mjs";
import { buildDidarPages } from "./lib/didar-pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const platform = JSON.parse(readFileSync(join(root, "spec/platform.json"), "utf8"));
const redirects = JSON.parse(readFileSync(join(root, "spec/marketplace-redirects.json"), "utf8"));
const jsonExtensionFiles = {
  schema: "didar-json-extension.schema.json",
  sample: "didar-json-extension.sample.json",
};
const jsonExtensionSources = Object.fromEntries(Object.entries(jsonExtensionFiles).map(([kind, file]) => [
  kind, readFileSync(join(root, "spec/json-extension", file), "utf8").trim(),
]));
const jsonExtension = Object.fromEntries(Object.entries(jsonExtensionSources).map(([kind, raw]) => [kind, JSON.parse(raw)]));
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

const pages = [];
const appEndpoints = [];

// ---- صفحه‌های دستی ----
const contentDir = join(root, "content");
for (const file of readdirSync(contentDir).filter((f) => f.endsWith(".md")).sort()) {
  const slug = file.replace(/\.md$/, "");
  const { meta, body } = parseFrontmatter(readFileSync(join(contentDir, file), "utf8"), file);
  const md = slug === "json-extension-schema" ? body.replace(
    /<!--JSON_EXT_(SCHEMA|SAMPLE)-->/g,
    (_, marker) => {
      const kind = marker.toLowerCase();
      return `\`\`\`json title="${jsonExtensionFiles[kind]}"\n${jsonExtensionSources[kind]}\n\`\`\``;
    },
  ) : body;
  if (meta.method) {
    const endpoint = {
      slug, type: "api", title: meta.title, section: meta.section, order: meta.order,
      lead: meta.lead, description: meta.lead, method: meta.method, path: meta.path,
      anchors: [meta.anchor, ...extractToc(md, marked).map(({ id }) => id)],
      ...endpointPage(meta, md, marked),
    };
    if (meta.group === "installation") pages.push(endpoint);
    else appEndpoints.push(endpoint);
    continue;
  }
  pages.push({
    slug,
    type: slug === "build-with-mcp" ? "mcp" : "guide",
    title: meta.title,
    sidebarTitle: meta.sidebarTitle,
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
const appGroup = { page: "api-app-endpoints", title: "مسیرهای اپ شما", order: 700,
  intro: "دیدار به همین مقصدها روی سرور پلاگین تو درخواست می‌فرستد." };
const appEntries = appEndpoints.sort((a, b) => a.order - b.order).map((page) => ({ ...page, order: 700 + page.order }));
pages.push(catalogPage(appGroup, appEntries), ...appEntries);

const apiGroups = [
  { title: "نصب و توکن", items: ["api-complete-installation", "runtime-token", "marketplace-data"] },
  { slug: appGroup.page, title: appGroup.title, items: appEntries.map(({ slug }) => slug) },
];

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
  `export const platform = ${JSON.stringify(platform)};\n` +
  `export const jsonExtension = ${JSON.stringify(jsonExtension)};\n` +
  `export const redirects = ${JSON.stringify(redirects)};\n` +
  `export const meta = ${JSON.stringify(meta)};\n`;

mkdirSync(join(root, "src/generated"), { recursive: true });
const { didarHome, didarPages, didarNav } = buildDidarPages(root);
writeFileSync(join(root, "src/generated/didar.js"), `// GENERATED by scripts/build.mjs — do not edit.\n` +
  `export const didarHome = ${JSON.stringify(didarHome)};\nexport const didarPages = ${JSON.stringify(didarPages)};\nexport const didarNav = ${JSON.stringify(didarNav)};\n`);
writeFileSync(join(root, "src/generated/content.js"), out);
console.log(`built ${pages.length} Marketplace pages and ${didarPages.length} Mintlify pages @ ${meta.shortCommit}`);
