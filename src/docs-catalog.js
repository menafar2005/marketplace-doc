import { pages } from "./generated/content.js";
import { didarPages } from "./generated/didar.js";

export const bySlug = new Map([...pages, ...didarPages].map((page) => [page.slug, page]));

export const docSections = [
  { id: "api", title: "API", entry: "api/getting-started",
    guides: ["api/start-API", "api/Create-product"], summary: "احراز هویت، اندپوینت‌ها و نمونه‌های درخواست و پاسخ API دیدار." },
  { id: "marketplace", title: "Marketplace", entry: "tutorial-first-app",
    guides: ["installation-authorization", "runtime-token", "marketplace-data"], summary: "ساخت، نصب و اجرای پلاگین دیدار." },
  { id: "webhook", title: "Webhook", entry: "webhook/start-webhook",
    guides: [], summary: "ثبت وب‌هوک، رویدادهای دیدار و نمونه‌های payload." },
  { id: "n8n", title: "n8n", entry: "n8n/getting-started",
    guides: ["n8n/credentials", "n8n/nodes"], summary: "اتصال اعتبارنامه، انتخاب نود و ساخت Workflow." },
];

export const documentSection = (page) => page.raw === undefined ? "marketplace"
  : page.section === "webhook" || page.section === "n8n" ? page.section : "api";

export const documentation = [...bySlug.values()].filter((page) => page.slug !== "api/AGENTS");
const documentsBySlug = new Map(documentation.map((page) => [page.slug, page]));
const importedAliases = new Map(didarPages
  .filter(({ slug }) => /^(?:api|webhook)\//.test(slug))
  .map(({ slug }) => [slug.split("/")[1], slug]));
const entryAliases = new Map([
  ["api", "api/getting-started"], ["api/quick-start", "api/getting-started"],
  ["marketplace", "tutorial-first-app"], ["webhook", "webhook/start-webhook"], ["n8n", "n8n/getting-started"],
]);

export function getDocument(slug) {
  return documentsBySlug.get(slug) ?? documentsBySlug.get(entryAliases.get(slug) ?? importedAliases.get(slug));
}

export function documentMarkdown(page, origin) {
  if (page.raw !== undefined) return page.raw;
  return `# ${page.title}\n\n${page.lead}\n\nمنبع: ${origin}/${page.slug}\n\n${page.md}`;
}
