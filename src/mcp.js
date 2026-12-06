import { jsonExtension, platform, redirects, meta } from "./generated/content.js";
import { documentation, docSections, documentMarkdown, documentSection, getDocument } from "./docs-catalog.js";
import { searchSite } from "./site-search.js";
import { validatePlugin } from "./validate.js";
import { validateJsonExtension } from "./json-extension.js";

const SUPPORTED = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const text = (value, isError = false) => ({ content: [{ type: "text", text: value }], ...(isError && { isError: true }) });
const json = (value) => text(JSON.stringify(value, null, 2));
const schema = (properties = {}, required) => ({ type: "object", properties, ...(required && { required }) });
const string = { type: "string" };
const sectionFilter = { type: "string", enum: docSections.map(({ id }) => id) };
const href = (origin, slug) => origin + "/" + slug;
const slugOf = (value) => String(value || "").trim().replace(/^https?:\/\/[^/]+/, "")
  .split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, "").replace(/\.mdx?$/, "");

const TOOLS = [
  { name: "list_sections", description: "موضوع و مسیر شروع هر چهار بخش API، Marketplace، Webhook و n8n.",
    inputSchema: schema(),
    run: (_, origin) => json(docSections.map(({ id, title, summary, entry, guides }) => ({
      id, title, summary, start: href(origin, entry), guides: guides.map((slug) => href(origin, slug)),
    }))) },
  { name: "search_docs", description: "جستجو در هر چهار بخش مستندات دیدار یا در یک بخش انتخاب‌شده.",
    inputSchema: schema({ query: string, section: sectionFilter, limit: { type: "integer", minimum: 1, maximum: 20 } }, ["query"]),
    run: ({ query, limit, section }, origin) => {
      if (typeof query !== "string" || !query.trim()) return text("عبارت جستجو را وارد کن.", true);
      const count = Number.isInteger(limit) ? Math.min(20, Math.max(1, limit)) : 5;
      return json({ results: searchSite(query, count, section).map((result) => ({ ...result, url: origin + result.url })) });
    } },
  { name: "list_pages", description: "فهرست صفحات مستندات دیدار، با امکان انتخاب بخش.",
    inputSchema: schema({ section: sectionFilter }),
    run: ({ section }, origin) => json(documentation.filter((page) => !section || documentSection(page) === section)
      .map((page) => ({ slug: page.slug, title: page.title, section: documentSection(page), summary: page.lead ?? page.description, url: href(origin, page.slug) }))) },
  { name: "get_page", description: "متن کامل یک صفحه با slug یا URL از هر چهار بخش. برای دیدن فیلدها و مثال‌های مرجع از آن استفاده کن.",
    inputSchema: schema({ slug: string }, ["slug"]),
    run: (args, origin) => {
      const slug = slugOf(args.slug);
      const page = getDocument(slug);
      if (page) {
        const markdown = documentMarkdown(page, origin);
        return text(page.raw === undefined ? markdown : `منبع: ${href(origin, page.slug)}\n\n${markdown}`);
      }
      if (Object.hasOwn(redirects, slug)) return text(`راهنمای مرتبط: ${href(origin, redirects[slug])}`);
      return text("صفحه یافت نشد. list_pages را بخوان.", true);
    } },
  { name: "get_plugin_anatomy", description: "بخش‌های پلاگین از ثبت در پنل تا نصب و نمایش.", inputSchema: schema(),
    run: (_, origin) => json({
      parts: [
        ["ثبت در پنل", "registering-an-app"], ["نصب و اتصال API Key", "installation-authorization"],
        ["دریافت GET یا POST امضاشده", "runtime-token"], ["نوع نمایش", "app-extensions"],
        ["فرم JSON و پاسخ", "json-extension-schema"], ["صفحهٔ تنظیمات", "app-settings"],
      ].map(([title, slug]) => ({ title, docs: href(origin, slug) })),
      example: href(origin, "tutorial-first-app"),
    }) },
  { name: "list_scopes", description: "راهنمای انتخاب حداقل مجوزهای لازم در پنل.", inputSchema: schema(),
    run: (_, origin) => json({ docs: href(origin, "scopes"), note: "scopeهای مورد نیاز را از فهرست پنل همان محیط انتخاب کن." }) },
  { name: "list_extensions", description: "انواع نمایش، Locationها و ظرفیت اکستنشن.", inputSchema: schema(),
    run: (_, origin) => json({ developerHubTypes: platform.developerHubExtensionTypes, contentTypes: platform.extensionContentTypes,
      surfaceTypes: platform.extensionSurfaceTypes, locations: platform.extensionLocations, settingsPageTypes: platform.settingsPageTypes,
      capacity: platform.capacity, docs: href(origin, "app-extensions"), settingsDocs: href(origin, "app-settings") }) },
  { name: "get_json_extension_schema", description: "نمونهٔ ساختاری فرم و قواعد شناخته‌شدهٔ POST پلاگین.",
    inputSchema: schema({ include: { type: "string", enum: ["all", "schema", "sample", "rules"] } }),
    run: ({ include = "all" }, origin) => json({
      completeSchema: false, docs: href(origin, "json-extension-schema"),
      ...(include === "all" || include === "schema" ? { schema: jsonExtension.schema } : {}),
      ...(include === "all" || include === "sample" ? { sample: jsonExtension.sample } : {}),
      ...(include === "all" || include === "rules" ? { transport: platform.jsonOperation } : {}),
      transportDocs: href(origin, "api-app-json-extension"),
    }) },
  { name: "validate_json_extension", description: "بررسی اولیهٔ ساختار شناخته‌شدهٔ فرم، بدون تأیید renderer.",
    inputSchema: schema({ extension: { type: "object" } }, ["extension"]),
    run: ({ extension }, origin) => json(validateJsonExtension(extension, origin)) },
  { name: "get_sdk_reference", description: "وضعیت تأیید SDK و راهنمای IFrame.",
    inputSchema: schema(),
    run: (_, origin) => json({ verified: false, docs: href(origin, "marketplace-sdk"), iframe: href(origin, "custom-modals#flow") }) },
  { name: "list_error_codes", description: "راهنمای عیب‌یابی خطاهای قابل مشاهدهٔ پلاگین.", inputSchema: schema(),
    run: (_, origin) => json({ install: href(origin, "installation-authorization#step-4"),
      oauth: href(origin, "installation-authorization#oauth-errors"), launch: href(origin, "runtime-token#errors") }) },
  { name: "scaffold_plugin", description: "کد آموزشی Node.js برای state، نصب API Key، App Launch JWT و JSON آزمایشی.",
    inputSchema: schema(),
    run: (_, origin) => json({ example: href(origin, "tutorial-first-app#full-code"), markdown: href(origin, "tutorial-first-app.md") }) },
  { name: "validate_plugin", description: "بررسی بخشی از قواعد تنظیمات پلاگین پیش از نصب.",
    inputSchema: schema({ config: { type: "object" } }, ["config"]),
    run: ({ config }, origin) => json(validatePlugin(config || {}, origin)) },
];

const PROMPTS = [
  { name: "build_api_integration", section: "api", description: "ساخت یکپارچه‌سازی با API دیدار.",
    workflow: "احراز هویت، اندپوینت دقیق، فیلدهای درخواست و پاسخ و نمونه‌کد را از صفحات مرجع بیاور. API Key را به شکل placeholder نشان بده." },
  { name: "build_plugin", section: "marketplace", description: "ساخت و نصب پلاگین Marketplace.",
    workflow: "نوع نمایش، نصب با state، اعتبارسنجی App Launch JWT و API Key نصب را از صفحات راهنما بیاور." },
  { name: "handle_webhook", section: "webhook", description: "دریافت یک رویداد Webhook دیدار.",
    workflow: "نوع رویداد، تنظیم وب‌هوک و نمونهٔ payload همان رویداد را از مستندات بیاور." },
  { name: "build_n8n_workflow", section: "n8n", description: "ساخت گردش‌کار دیدار در n8n.",
    workflow: "تنظیم اعتبارنامه، نود و عملیات مناسب را از صفحات n8n پیدا کن و اتصال گردش‌کار را توضیح بده." },
].map(({ name, section, description, workflow }) => ({
  name, description,
  arguments: [{ name: "idea", description: "سناریویی که می‌خواهی بسازی.", required: true }],
  render: ({ idea }, origin) => {
    const { entry } = docSections.find(({ id }) => id === section);
    return `سناریو: ${idea || "[سناریو]"}. در search_docs بخش ${section} را انتخاب کن و متن صفحه‌های مرتبط را با get_page بخوان. ${workflow} برای شروع: ${href(origin, entry)}`;
  },
}));

const INSTRUCTIONS = "مرجع فنی دیدار برای API، Marketplace، Webhook و n8n. با list_sections نقطهٔ شروع را پیدا کن، با search_docs جستجو کن و با get_page جزئیات را بخوان. در پاسخ، منبع هر قرارداد را لینک کن و اندپوینت یا فیلد حدسی ننویس. ابزارها فقط مستندات عمومی را می‌خوانند.";

const err = (id, code, message) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });
const ok = (id, result) => ({ jsonrpc: "2.0", id, result });

function handle(msg, origin) {
  const { id, method } = msg;
  const params = msg.params ?? {};
  const isNotification = id === undefined || id === null;
  if (typeof params !== "object" || Array.isArray(params)) return isNotification ? null : err(id, -32602, "Invalid params");
  switch (method) {
    case "initialize": {
      const v = SUPPORTED.includes(params.protocolVersion) ? params.protocolVersion : SUPPORTED[0];
      return ok(id, {
        protocolVersion: v,
        capabilities: { tools: { listChanged: false }, resources: { listChanged: false, subscribe: false }, prompts: { listChanged: false } },
        serverInfo: { name: "didar-developers-docs", title: "Didar Developers Docs", version: meta.shortCommit },
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return ok(id, {});
    case "tools/list":
      return ok(id, { tools: TOOLS.map(({ name, description, inputSchema }) => ({
        name, description, inputSchema, annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      })) });
    case "tools/call": {
      const tool = TOOLS.find((t) => t.name === params.name);
      if (!tool) return err(id, -32602, `Unknown tool: ${params.name}`);
      try {
        return ok(id, tool.run(params.arguments || {}, origin));
      } catch (e) {
        return ok(id, text(`خطا در اجرای ابزار: ${e.message}`, true));
      }
    }
    case "resources/list":
      return ok(id, {
        resources: [
          ...documentation.map((p) => ({ uri: `didar-docs://${p.slug}`, name: p.slug, title: p.title, description: p.lead ?? p.description, mimeType: "text/markdown" })),
          { uri: "didar-docs://llms.txt", name: "llms.txt", title: "llms.txt", description: "فهرست داک برای ایجنت‌ها", mimeType: "text/plain" },
        ],
      });
    case "resources/read": {
      const slug = String(params.uri || "").replace(/^didar-docs:\/\//, "");
      if (slug === "llms.txt") return ok(id, { contents: [{ uri: params.uri, mimeType: "text/plain", text: llmsTxt(origin) }] });
      const p = getDocument(slug);
      if (!p) return err(id, -32002, `Resource not found: ${params.uri}`);
      return ok(id, { contents: [{ uri: params.uri, mimeType: "text/markdown", text: documentMarkdown(p, origin) }] });
    }
    case "prompts/list":
      return ok(id, { prompts: PROMPTS.map(({ name, description, arguments: args }) => ({ name, description, arguments: args })) });
    case "prompts/get": {
      const pr = PROMPTS.find((x) => x.name === params.name);
      if (!pr) return err(id, -32602, `Unknown prompt: ${params.name}`);
      return ok(id, { description: pr.description, messages: [{ role: "user", content: { type: "text", text: pr.render(params.arguments || {}, origin) } }] });
    }
    default:
      if (isNotification) return null;
      return err(id, -32601, `Method not found: ${method}`);
  }
}

export function llmsTxt(origin) {
  const line = (p) => `- [${p.title}](${origin}/${p.slug}.md)${p.lead ? `: ${p.lead}` : ""}`;
  const sections = docSections.map(({ id, title }) =>
    `## ${title}\n\n${documentation.filter((page) => documentSection(page) === id).map(line).join("\n")}`);
  return `# Didar Developers\n\n> مستندات API، Marketplace، Webhook و n8n دیدار.\n\nMCP: ${origin}/mcp\nراهنمای اتصال: ${origin}/build-with-mcp\nنسخهٔ کامل: ${origin}/llms-full.txt\n\n${sections.join("\n\n")}\n`;
}

export function llmsFull(origin) {
  return documentation.map((page) => {
    const markdown = documentMarkdown(page, origin);
    return page.raw !== undefined ? `# ${page.title}\n\nمنبع: ${href(origin, page.slug)}\n\n${markdown}` : markdown;
  }).join("\n\n---\n\n");
}

/** درخواست HTTP به /mcp را پردازش می‌کند. */
export async function handleMcpRequest(request, origin) {
  const clientOrigin = request.headers.get("origin");
  if (clientOrigin !== null && clientOrigin !== origin) return new Response("Forbidden Origin", { status: 403 });
  const cors = {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type, accept, mcp-protocol-version",
    vary: "Origin",
    "cache-control": "no-store",
  };
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  // stateless: بدون SSE و بدون session
  if (request.method === "GET" || request.method === "DELETE") {
    return new Response(JSON.stringify({ name: "didar-developers-docs", transport: "streamable-http", usage: "POST JSON-RPC 2.0 to this URL", docs: `${origin}/build-with-mcp` }), {
      status: 405,
      headers: { ...cors, allow: "POST, OPTIONS", "content-type": "application/json; charset=utf-8" },
    });
  }
  if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405, headers: { ...cors, allow: "POST, OPTIONS" } });
  const version = request.headers.get("mcp-protocol-version");
  if (version && !SUPPORTED.includes(version)) {
    return new Response(JSON.stringify(err(null, -32600, "Unsupported protocol version")), {
      status: 400, headers: { ...cors, "content-type": "application/json" },
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify(err(null, -32700, "Parse error")), { status: 400, headers: { ...cors, "content-type": "application/json" } });
  }
  const batch = Array.isArray(body);
  const msgs = batch ? body : [body];
  const out = [];
  for (const m of msgs) {
    if (!m || m.jsonrpc !== "2.0" || typeof m.method !== "string") {
      if (m && (m.result !== undefined || m.error !== undefined)) continue; // پاسخ کلاینت، نادیده
      out.push(err(m?.id, -32600, "Invalid Request"));
      continue;
    }
    const r = handle(m, origin);
    if (r) out.push(r);
  }
  if (!out.length) return new Response(null, { status: 202, headers: cors });
  return new Response(JSON.stringify(batch ? out : out[0]), { status: 200, headers: { ...cors, "content-type": "application/json; charset=utf-8" } });
}

export { TOOLS, handle };
