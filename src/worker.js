import { jsonExtension, meta, redirects } from "./generated/content.js";
import { didarHome } from "./generated/didar.js";
import { renderPage, renderMarketplace, renderNotFound, FAVICON } from "./layout.js";
import { bySlug, documentMarkdown } from "./docs-catalog.js";
import { css } from "./styles.js";
import { clientJs } from "./client.js";
import { handleMcpRequest, llmsTxt, llmsFull } from "./mcp.js";
import { searchSite } from "./site-search.js";

const HTML = "text/html; charset=utf-8";
const baseHeaders = (extra = {}) => ({
  "x-docs-version": meta.shortCommit,
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  ...extra,
});

// slugهای قدیمی ← صفحه‌ی جدید (لینک‌های بیرونی نشکنند)
const MOVED = {
  ...redirects,
  introduction: "getting-started", concepts: "about-the-marketplace", "how-it-works": "about-the-marketplace#how-it-works",
  anatomy: "plugin-anatomy", glossary: "about-the-marketplace#glossary",
  "create-app": "registering-an-app", "creating-an-app": "tutorial-first-app", authentication: "runtime-token", "app-installation-flows": "installation-authorization", "app-registration": "registering-an-app", "go-live": "publishing",
  installation: "installation-authorization", launch: "runtime-token", runtime: "runtime-token",
  "quick-start": "tutorial-first-app", "crm-data": "tutorial-first-app",
  extensions: "app-extensions", "settings-page": "app-settings", "manage-app": "developer-hub", "security-errors": "errors",
};
const MOVED_ASSETS = {
  "/images/anatomy/plugin-anatomy.png": "/images/flows/marketplace-lifecycle.svg",
  "/images/flows/lifecycle.png": "/images/flows/marketplace-lifecycle.svg",
  "/images/flows/installation-flow.png": "/installation-authorization#step-3",
  "/images/flows/runtime-flow.png": "/runtime-token#step-1",
  "/images/flows/request-checks.png": "/runtime-token#step-2",
};

const page = (body, type, cache = "public, max-age=60, must-revalidate") =>
  new Response(body, { headers: baseHeaders({ "content-type": type, "cache-control": cache, etag: `"${meta.shortCommit}"` }) });

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const origin = url.origin;
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (path === "/mcp") return handleMcpRequest(request, origin);

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405, headers: baseHeaders({ allow: "GET, HEAD" }) });
    }

    if (path === "/") return page(renderPage(didarHome, origin), HTML);
    if (path === "/index.md") return page(didarHome.raw, "text/markdown; charset=utf-8");
    if (path === "/api") return page(renderPage(bySlug.get("api/getting-started"), origin), HTML);
    if (/^\/api\/quick-start(?:\.mdx?)?$/.test(path)) {
      return new Response(null, { status: 301, headers: baseHeaders({ location: path.includes(".") ? "/index.md" : "/" }) });
    }
    if (path === "/marketplace") return page(renderMarketplace(origin), HTML);
    if (path === "/webhook") return page(renderPage(bySlug.get("webhook/start-webhook"), origin), HTML);
    if (path === "/n8n") return page(renderPage(bySlug.get("n8n/getting-started"), origin), HTML);
    if (path === "/assets/site.css") return page(css, "text/css; charset=utf-8", "public, max-age=31536000, immutable");
    if (path === "/assets/site.js") return page(clientJs, "text/javascript; charset=utf-8", "public, max-age=31536000, immutable");
    if (path === "/favicon.svg") return page(FAVICON, "image/svg+xml", "public, max-age=86400");
    if (path === "/robots.txt") return page(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`, "text/plain; charset=utf-8");
    if (path === "/sitemap.xml") {
      const urls = ["/", "/marketplace", ...[...bySlug.keys()].map((slug) => "/" + slug)].map((p) => `<url><loc>${origin}${p}</loc></url>`).join("");
      return page(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, "application/xml; charset=utf-8");
    }
    if (path === "/llms.txt") return page(llmsTxt(origin), "text/plain; charset=utf-8");
    if (path === "/llms-full.txt") return page(llmsFull(origin), "text/plain; charset=utf-8");
    if (path === "/version" || path === "/healthz") {
      return page(JSON.stringify({ ok: true, ...meta }), "application/json; charset=utf-8", "no-store");
    }
    const schemaFile = /^\/schemas\/didar-json-extension\.(schema|sample)\.json$/.exec(path);
    if (schemaFile) {
      const kind = schemaFile[1];
      const mediaType = kind === "schema" ? "application/schema+json" : "application/json";
      return page(JSON.stringify(jsonExtension[kind], null, 2), `${mediaType}; charset=utf-8`);
    }
    if (Object.hasOwn(MOVED_ASSETS, path)) {
      return new Response(null, { status: 301, headers: baseHeaders({ location: MOVED_ASSETS[path] }) });
    }
    if (path === "/search") {
      const limit = Math.min(20, Number(url.searchParams.get("limit")) || 8);
      const results = searchSite(url.searchParams.get("q") || "", limit);
      return page(JSON.stringify({ results }), "application/json; charset=utf-8", "public, max-age=60");
    }

    const old = /^\/([\w-]+)(\.md)?$/.exec(path);
    if (old && Object.hasOwn(MOVED, old[1])) {
      const [slug, hash] = MOVED[old[1]].split("#");
      const to = old[2] ? `/${slug}.md` : `/${slug}${hash ? "#" + hash : ""}`;
      return new Response(null, { status: 301, headers: baseHeaders({ location: to }) });
    }

    const md = /^\/(.+)\.mdx?$/.exec(path);
    if (md && bySlug.has(md[1])) {
      const p = bySlug.get(md[1]);
      return page(documentMarkdown(p, origin), "text/markdown; charset=utf-8");
    }

    const slug = path.slice(1);
    if (bySlug.has(slug)) return page(renderPage(bySlug.get(slug), origin), HTML);

    return new Response(renderNotFound(origin), { status: 404, headers: baseHeaders({ "content-type": HTML }) });
  },
};
