// قالب HTML صفحه‌ها: ساختار و رفتار Claude Platform Docs (هدر با تب، سایدبار ثابت با جستجو، TOC سمت مقابل)
// با تم رنگی دیدار و جهت راست‌چین.
import { apiGroups, meta } from "./generated/content.js";
import { didarNav } from "./generated/didar.js";
import { bySlug } from "./docs-catalog.js";
import { codeTabs } from "./codeblock.js";
import { methodBadge } from "./method.js";

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const LOGO =
  '<svg width="28" height="28" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="24" fill="#13B39B"/><path d="M28 34 H58 A20 20 0 0 1 58 74 H28" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/><path d="M28 54 H54" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/></svg>';
export const FAVICON = LOGO.replace('width="28" height="28" ', 'xmlns="http://www.w3.org/2000/svg" ');

const svg = (inner, size = 16, sw = 1.8) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const I = {
  plug: svg('<path d="M9 7V3M15 7V3M7 7h10v4a5 5 0 0 1-10 0V7zM12 16v5"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  theme: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', 18),
  braces: svg('<path d="M8 4c-2 0-3 1-3 3v2c0 1.5-1 3-2 3 1 0 2 1.5 2 3v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1.5 1 3 2 3-1 0-2 1.5-2 3v2c0 2-1 3-3 3"/>', 16),
  github: svg('<path d="M9 19c-4 1.5-4-2-6-2.5m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.500 2.800 5.400 3.100 5.400 3.100a4.200 4.200 0 0 0-.1 3.200A4.600 4.600 0 0 0 4 9.500c0 4.600 2.700 5.700 5.500 6-.6.600-.6 1.200-.5 2V21"/>', 16),
  copy: svg('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/>', 16),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>', 20),
  grid: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', 20),
  layers: svg('<path d="M4 7l8-4 8 4-8 4-8-4zM4 12l8 4 8-4M4 17l8 4 8-4"/>', 20),
  doc: svg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>', 20),
  lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 20),
  code: svg('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>', 20),
  window: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M14 9v11"/>', 20),
};

// ---- ناوبری: تب‌های بالا تعیین می‌کنند سایدبار چه گروه‌هایی نشان بدهد (مثل Claude Platform Docs) ----
const TABS = [
  { label: "API", sections: [
    { key: "didar-guide", label: "راهنما", href: "/api/getting-started" },
    { key: "didar-reference", label: "مرجع فنی", href: `/${didarNav["didar-reference"][0].items[0]}` },
  ] },
  { label: "Marketplace", sections: [
    { key: "marketplace-guide", label: "راهنما", href: "/marketplace" },
    { key: "marketplace-reference", label: "مرجع فنی", href: "/api-concepts" },
  ] },
  { label: "Webhook", sections: [{ key: "webhook", href: "/webhook/start-webhook" }] },
  { label: "n8n", sections: [{ key: "n8n", href: "/n8n/getting-started" }] },
];
const NAV = {
  "marketplace-guide": [
    { title: "معرفی", items: ["getting-started", "plugin-anatomy", "about-the-marketplace"] },
    { title: "شروع ساخت", items: ["tutorial-first-app", "build-with-mcp", "test-environment"] },
    { title: "Developer Hub", items: ["developer-hub", "registering-an-app", "client-id-and-client-secret"] },
    { title: "نصب و احراز هویت", items: ["installation-authorization", "state-parameter", "runtime-token", "scopes"] },
    { title: "اکستنشن‌ها", items: ["app-extensions", "link-actions", "json-modals", "json-panels", "json-extension-schema", "custom-modals", "custom-panels", "marketplace-sdk", "app-settings"] },
    { title: "انتشار و امنیت", items: ["publishing", "security"] },
  ],
  "marketplace-reference": apiGroups,
  ...didarNav,
};
const inGroup = (group, slug) => group.slug === slug || group.items.includes(slug);
const sectionOf = (page) => page.raw !== undefined ? page.section
  : page.section === "reference" ? "marketplace-reference" : "marketplace-guide";
const tabOf = (section) => TABS.find((tab) => tab.sections.some(({ key }) => key === section));
export const mcpUrl = (origin) => `${origin}/mcp`;

const FONTS =
  '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
  '<link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700&amp;family=JetBrains+Mono:wght@400;500;700&amp;display=swap" rel="stylesheet">';

function head({ title, description, origin, path }) {
  return (
    `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">` +
    `<title>${esc(title)}</title><meta name="description" content="${esc(description)}">` +
    `<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">` +
    `<meta property="og:type" content="website"><link rel="canonical" href="${origin}${path}">` +
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml">` +
    `<link rel="alternate" type="text/markdown" href="${path === "/" ? "/index.md" : path === "/marketplace" ? "/llms.txt" : path + ".md"}">` +
    `<script>(function(){var t="dark";try{t=localStorage.getItem("theme")||"dark"}catch(e){}document.documentElement.setAttribute("data-theme",t);document.documentElement.className+=" js"})()</script>` +
    FONTS +
    `<link rel="stylesheet" href="/assets/site.css?v=${meta.shortCommit}">`
  );
}

function header(section) {
  const activeTab = tabOf(section);
  const tabs = TABS.map((tab) => `<a class="tab-link" href="${tab.sections[0].href}"${activeTab === tab ? ' aria-current="true"' : ""}>${tab.label}</a>`).join("");
  return (
    `<a class="skip" href="#main">رفتن به محتوا</a>` +
    `<header class="topbar"><div class="topbar-start"><a class="brand" href="/">${LOGO}<span class="wordmark">Didar Developers Docs</span></a></div>` +
    `<nav class="tabs-nav" aria-label="بخش‌های اصلی">${tabs}</nav>` +
    `<div class="topbar-end">` +
    `<button class="icon-btn" id="search-open" type="button" aria-label="جستجو در مستندات" aria-haspopup="dialog" aria-controls="docs-search" title="جستجو (Ctrl K)">${I.search}</button>` +
    `<button class="icon-btn" id="theme" type="button" aria-label="تغییر تم">${I.theme}</button>` +
    `<a class="solid-btn mcp-connect" href="/build-with-mcp">اتصال MCP</a>` +
    `</div></header>`
  );
}

function searchDialog() {
  return `<dialog class="search-dialog" id="docs-search" aria-labelledby="search-title">` +
    `<div class="search-dialog-head"><h2 id="search-title">جستجو در مستندات</h2>` +
    `<button class="icon-btn" type="button" id="search-close" aria-label="بستن جستجو">${svg('<path d="m6 6 12 12M18 6 6 18"/>')}</button></div>` +
    `<div class="search-field" role="search"><label for="q">${I.search}<span class="sr">عبارت جستجو</span></label>` +
    `<input id="q" type="search" placeholder="نام صفحه، اندپوینت یا عبارت" autocomplete="off" autofocus aria-controls="results">` +
    `<kbd dir="ltr">Esc</kbd></div><p id="search-status" class="search-status" role="status" hidden></p>` +
    `<div id="results" class="search-results"></div></dialog>`;
}

function footer() {
  return (
    `<footer class="site-footer"><span>© دیدار · Didar Developers · مستندات توسعه‌دهنده</span>` +
    `<span><a href="/build-with-mcp">اتصال مستندات به ابزارهای AI</a> · <a href="/llms.txt" dir="ltr">llms.txt</a> · نسخه <code>${esc(meta.shortCommit)}</code></span></footer>`
  );
}

function sidebar(currentSlug, section) {
  const tab = tabOf(section);
  const subnav = tab.sections.length > 1 ? `<div class="subnav" role="navigation" aria-label="بخش‌های ${tab.label}">` +
    tab.sections.map(({ key, href, label }) => `<a href="${href}"${key === section ? ' aria-current="true"' : ""}>${label}</a>`).join("") + `</div>` : "";
  const groups = NAV[section].map((group) => {
    const links = group.items.map((slug) => {
      const p = bySlug.get(slug);
      if (!p) return "";
      const method = p.method ? methodBadge(p.method, true) : "";
      return `<li><a href="/${slug}"${slug === currentSlug ? ' aria-current="page"' : ""}><span>${esc(p.sidebarTitle || p.title)}</span>${method}</a></li>`;
    }).join("");
    const list = `<ul class="nav-list">${links}</ul>`;
    return `<details class="api-nav-group"${inGroup(group, currentSlug) ? " open" : ""}><summary>${esc(group.title)}</summary>${list}</details>`;
  }).join("");
  return (
    `<nav class="sidebar" aria-label="فهرست داک"><details class="sidebar-menu" open><summary>فهرست داک</summary>` +
    subnav + groups +
    `</details></nav>`
  );
}

const mcpItems = (origin) => {
  const url = mcpUrl(origin);
  return [
    { label: "Claude Code", lang: "bash", code: `claude mcp add --transport http didar ${url}`, hint: "فرمان را در ترمینال پروژه اجرا کن." },
    { label: "Claude", lang: "text", code: url, hint: "در <bdi>Settings › Connectors</bdi> یک connector سفارشی اضافه کن و این آدرس را وارد کن." },
    { label: "ChatGPT", lang: "text", code: url, hint: "در ChatGPT تحت وب، از <bdi>Plugins › + › Add custom MCP server</bdi> شروع کن. در <bdi>Connection</bdi> آدرس HTTPS را وارد کن و <bdi>Create as a plugin</bdi> را بزن." },
    { label: "Codex", lang: "bash", code: `codex mcp add didar --url ${url}\ncodex mcp list`, hint: "فرمان‌ها را در Codex CLI اجرا کن تا سرور اضافه شود و بتوانی آن را در فهرست سرورها ببینی." },
    { label: "Cursor", lang: "json", code: `{\n  "mcpServers": {\n    "didar": { "url": "${url}" }\n  }\n}`, hint: "پیکربندی را در فایل <code dir=\"ltr\">.cursor/mcp.json</code> پروژه اضافه کن." },
    { label: "VS Code", lang: "json", code: `{\n  "mcpServers": {\n    "didar": { "type": "http", "url": "${url}" }\n  }\n}`, hint: "برای GitHub Copilot از فرمان <bdi>MCP: Add Server</bdi> استفاده کن، آدرس سرور را بده و <bdi>Copilot Global</bdi> را انتخاب کن. برای پیکربندی پروژه، این نمونه را در <code dir=\"ltr\">.mcp.json</code> ریشهٔ پروژه قرار بده." },
  ];
};

function mcpConnectionCard(origin, description) {
  const examples = mcpItems(origin).map(({ label, code, lang }) => ({ label, code, lang }));
  return `<h2 id="mcp">MCP دیدار را به ابزار AI خودت وصل کن</h2>` +
    `<div class="mcp-card"><span class="pill">مسیر پیش‌فرض</span><p>${description}</p>` +
    codeTabs(examples, { defaultLabel: "ChatGPT" }) + `<a class="solid-btn lg" href="/build-with-mcp">اتصال در ۵ دقیقه ←</a></div>`;
}

function pager(slug, section) {
  const order = [...new Set(tabOf(section).sections.flatMap(({ key }) => NAV[key]).flatMap((group) => group.items))];
  const i = order.indexOf(slug);
  if (i < 0) return "";
  const prev = bySlug.get(order[i - 1]);
  const next = bySlug.get(order[i + 1]);
  if (!prev && !next) return "";
  return (
    `<nav class="pager" aria-label="صفحه قبل و بعد">` +
    (prev ? `<a href="/${prev.slug}"><small>قبلی</small><strong>${esc(prev.title)}</strong></a>` : "<span></span>") +
    (next ? `<a class="next" href="/${next.slug}"><small>بعدی</small><strong>${esc(next.title)}</strong></a>` : "<span></span>") +
    `</nav>`
  );
}

function tocHtml(page) {
  if (!page.toc || page.toc.length < 2) return `<aside class="toc" aria-hidden="true"></aside>`;
  return (
    `<aside class="toc" aria-label="در این صفحه"><ul>` +
    page.toc.map((t) => `<li class="l${t.level || 2}"><a href="#${encodeURIComponent(t.id)}">${esc(t.text)}</a></li>`).join("") +
    `</ul></aside>`
  );
}

function shell({ title, description, origin, path, section, slug, main, wide, toc }) {
  return (
    `<!doctype html><html lang="fa" dir="rtl"><head>${head({ title, description, origin, path })}</head>` +
    `<body>${header(section)}${searchDialog()}<div class="layout${wide ? " no-toc" : ""}">${sidebar(slug, section)}` +
    `<main id="main" class="main"><div class="doc${wide ? " wide" : ""}">${main}</div>${footer()}</main>${wide ? "" : toc}</div>` +
    `<script src="/assets/site.js?v=${meta.shortCommit}" defer></script></body></html>`
  );
}

export function renderPage(page, origin) {
  const isApi = page.type === "api" || page.type === "didar-api";
  const section = sectionOf(page);
  let body = page.html;
  if (page.slug === "build-with-mcp") {
    const items = mcpItems(origin);
    const hints = items.map((it) => `<p class="hint" data-for="${esc(it.label)}">${it.hint}</p>`).join("");
    body = body.replace("<!--MCP_TABS-->", `<div class="mcp-hints">${hints}</div>` + codeTabs(items.map(({ hint, ...r }) => r)));
  }
  if (page.slug === "api/ai-mcp-guide") {
    body = body.replace("<!--MCP_CONNECTION-->", mcpConnectionCard(origin,
      "<strong>اینتگریشن API دیدار را با ابزار AI خودت بساز.</strong> MCP راهنما، اندپوینت‌ها و نمونه‌های درخواست را از همین مستندات در اختیار ابزار می‌گذارد."));
  }
  const actions = `<button class="pill-btn" id="copy-md" type="button" data-src="/${page.slug || "index"}.md">${I.copy}<span>کپی صفحه</span></button>`;
  const group = NAV[section].find((item) => inGroup(item, page.slug));
  const crumb = isApi && group?.slug ? `<a href="/${group.slug}">${esc(group.title)}</a>` : esc(group?.title || "داک");
  const main =
    `<div class="${isApi ? "ep-header" : "page-header"}"><p class="crumb">${crumb}</p>` +
    `<div class="title-row"><h1>${esc(page.title)}</h1>${actions}</div></div>` +
    (!isApi && page.lead ? `<p class="lead">${esc(page.lead)}</p>` : "") +
    `<div class="prose${page.raw !== undefined ? " mint-doc" : ""}">${body}</div>${pager(page.slug, section)}`;
  return shell({
    title: `${page.title} — Didar Developers`, description: page.description, origin, path: "/" + page.slug,
    section, slug: page.slug, main, wide: page.wide ?? isApi, toc: tocHtml(page),
  });
}

const card = (href, icon, title, desc, featured) =>
  `<a class="card${featured ? " featured" : ""}" href="${href}">${I[icon]}<strong>${title}</strong><span>${desc}</span></a>`;

export function renderMarketplace(origin) {
  const toc = [
    { id: "mcp", text: "MCP دیدار", level: 2 },
    { id: "steps", text: "از صفر شروع می‌کنی؟", level: 2 },
    { id: "all", text: "همه بخش‌ها", level: 2 },
  ];
  const main =
    `<p class="crumb">شروع</p><h1>برای دیدار پلاگین بساز، بدون اینکه از قبل چیزی بدانی</h1>` +
    `<p class="lead">این داک از صفر شروع می‌کند: چطور اولین پلاگینت را بسازی و نصب کنی تا کاربر آن را به‌شکل لینک روی معامله، فرم روی فعالیت‌ها یا پنل کنار جزئیات ببیند.</p>` +
    `<div class="prose">` + mcpConnectionCard(origin,
      "<strong>راهنمای ساخت پلاگینت را در ابزار AI بخوان.</strong> MCP قرارداد نصب، اعتبارسنجی اجرا و نمایش پلاگین را از همین داک در اختیار ابزار می‌گذارد.") +
    `<h2 id="steps">از صفر شروع می‌کنی؟ این سه قدم</h2><p>به همین ترتیب جلو برو؛ هر قدم پیش‌نیاز قدم بعدی است.</p><ol class="steps">` +
    `<li class="step"><span class="n">۱</span><h3>تصویر کلی را بگیر</h3><p>پلاگین دیدار چیست، با آن چه می‌شود ساخت و این داک چطور چیده شده.</p><a href="/getting-started">معرفی ←</a></li>` +
    `<li class="step"><span class="n">۲</span><h3>ساختار را بشناس</h3><p>پلاگین از چه بخش‌هایی ساخته می‌شود و هر بخش کی و کجا اجرا می‌شود.</p><a href="/plugin-anatomy">ساختار پلاگین ←</a></li>` +
    `<li class="step"><span class="n">۳</span><h3>بساز</h3><p>با MCP دیدار، یا قدم‌به‌قدم با کد کامل از ثبت تا نصب و اجرا.</p><a href="/tutorial-first-app">ساخت اولین پلاگین ←</a></li></ol>` +
    `<h2 id="all">همه بخش‌ها</h2><div class="cards">` +
    card("/getting-started", "info", "معرفی", "دیدار، مارکت‌پلیس و پلاگین") +
    card("/plugin-anatomy", "grid", "ساختار پلاگین", "بخش‌های یک پلاگین در یک تصویر") +
    card("/build-with-mcp", "plug", "ساخت با MCP دیدار", "مسیر پیشنهادی ساخت", true) +
    card("/tutorial-first-app", "layers", "ساخت اولین پلاگین", "راهنمای قدم‌به‌قدم با کد کامل") +
    card("/developer-hub", "doc", "Developer Hub", "ثبت، وضعیت‌ها، به‌روزرسانی و حذف") +
    card("/installation-authorization", "lock", "نصب و احراز هویت", "نصب، API Key و OAuth اختیاری") +
    card("/app-extensions", "window", "اکستنشن‌ها", "Links، JSON و Custom UI") +
    card("/marketplace-sdk", "code", "Marketplace SDK", "وضعیت SDK و نمایش iframe") +
    card("/api-concepts", "code", "مرجع API", "درخواست‌ها و پاسخ‌های مورد نیاز پلاگین") +
    `</div></div>`;
  return shell({
    title: "Didar Developers — مستندات توسعه‌دهنده مارکت‌پلیس دیدار",
    description: "مستندات فنی مارکت‌پلیس دیدار: ساخت، نصب و اجرای پلاگین و MCP مستندات.",
    origin, path: "/marketplace", section: "marketplace-guide", slug: "marketplace", main, wide: false,
    toc: tocHtml({ type: "guide", toc }),
  });
}

export function renderNotFound(origin) {
  const page = {
    slug: "404", type: "guide", title: "صفحه پیدا نشد", lead: "این آدرس در داک وجود ندارد.", description: "صفحه پیدا نشد", toc: [],
    html: `<p>از <a href="/">صفحه اصلی</a> یا فهرست سمت راست ادامه بده. اگر این لینک از داخل داک آمده، آن را در ریپوی <code>marketplace-doc</code> گزارش کن.</p>`,
  };
  return renderPage(page, origin).replace(/<link rel="alternate"[^>]*>/, "");
}
