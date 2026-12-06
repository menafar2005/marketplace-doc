import { test } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
execSync("node scripts/build.mjs", { cwd: root, stdio: "ignore" });
const { default: worker } = await import("../src/worker.js");
const { apiGroups, pages, spec } = await import("../src/generated/content.js");
const { didarNav, didarPages } = await import("../src/generated/didar.js");
const requestLanguages = ["cURL", "Python", "JavaScript", "TypeScript", "Go", "PHP", "Java"];

const ORIGIN = "https://docs.test";
const get = (p) => worker.fetch(new Request(ORIGIN + p));
const rpc = async (method, params, id = 1) => {
  const r = await worker.fetch(new Request(ORIGIN + "/mcp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id, method, params }) }));
  return { status: r.status, body: r.status === 202 ? null : await r.json() };
};
const call = async (name, args = {}) => {
  const { body } = await rpc("tools/call", { name, arguments: args });
  return body.result;
};

test("every page renders and has a markdown twin", async () => {
  for (const p of pages) {
    const html = await get("/" + p.slug);
    assert.equal(html.status, 200, p.slug);
    assert.match(await html.text(), /<h1>/);
    assert.equal((await get(`/${p.slug}.md`)).status, 200, p.slug);
  }
  assert.equal((await get("/")).status, 200);
  assert.equal((await get("/nope")).status, 404);
});

test("the four site tabs expose the imported docs and the Marketplace subsections", async () => {
  const home = await (await get("/")).text();
  const tabs = /<nav class="tabs-nav"[^>]*>(.*?)<\/nav>/.exec(home)[1];
  assert.deepEqual([...tabs.matchAll(/>([^<>]+)<\/a>/g)].map((match) => match[1]), ["API", "Marketplace", "Webhook", "n8n"]);
  for (const [slug, label, href] of [
    ["api/quick-start", "راهنما", "/api/quick-start"],
    ["api/Create-Deal", "مرجع فنی", "/api/Create-product"],
    ["marketplace", "راهنما", "/marketplace"],
    ["api-concepts", "مرجع فنی", "/api-concepts"],
  ]) {
    const body = await (await get(`/${slug}`)).text();
    assert.ok(body.includes(`href="${href}" aria-current="true">${label}</a>`), slug);
  }
  assert.match(await (await get("/api/Create-Deal")).text(), /<details class="api-nav-group" open><summary>معامله<\/summary>/);
  assert.match(await (await get("/api/Create-Deal")).text(), /class="ep-example ep-response"/);
  assert.match(await (await get("/n8n/getting-started")).text(), /src="\/didar-assets\/images\//);
  const { results } = await (await get("/search?q=n8n%20credentials")).json();
  assert.ok(results.some((entry) => entry.url === "/n8n/credentials"));
});

test("the imported routes serve the exact source bytes and their site links resolve", async () => {
  const nav = Object.values(didarNav).flat().flatMap(({ items }) => items);
  assert.deepEqual([...nav].sort(), didarPages.map(({ slug }) => slug).sort());
  const routes = new Set(didarPages.map(({ slug }) => `/${slug}`));
  for (const page of didarPages) {
    const path = page.slug.replace(/^(api|webhook)\//, "");
    const file = `${path}.${path === "AGENTS" ? "md" : "mdx"}`;
    const md = await get(`/${page.slug}.md`);
    assert.equal(md.status, 200, page.slug);
    assert.deepEqual(Buffer.from(await md.arrayBuffer()), readFileSync(join(root, "content/didar", file)), file);
    assert.equal((await get(`/${page.slug}`)).status, 200, page.slug);
    for (const [, local] of page.html.matchAll(/\b(?:href|src)="(\/[^"]+)"/g)) {
      const path = new URL(local, ORIGIN).pathname;
      if (path.startsWith("/didar-assets/")) assert.ok(existsSync(join(root, "public", decodeURIComponent(path))), path);
      else assert.ok(routes.has(path.replace(/\.md$/, "")), path);
    }
  }
});

test("the existing MCP and LLM catalogs only publish Marketplace content", async () => {
  const listed = JSON.parse((await call("list_pages")).content[0].text);
  assert.deepEqual(listed.map(({ slug }) => slug), pages.map(({ slug }) => slug));
  const mcpSearch = await call("search_docs", { query: "n8n credentials" });
  assert.doesNotMatch(mcpSearch.content[0].text, /\/n8n\/credentials/);
  const llms = await (await get("/llms.txt")).text();
  assert.doesNotMatch(llms, /\/(?:api\/Create-Deal|webhook\/start-webhook|n8n\/credentials)/);
});

test("internal links point at existing pages", () => {
  const slugs = new Set(pages.map((p) => p.slug));
  for (const p of pages) {
    for (const m of p.md.matchAll(/\]\(\/([\w-]+)(?:#[\w-]+)?\)/g)) assert.ok(slugs.has(m[1]), `${p.slug} -> /${m[1]}`);
  }
});

test("every endpoint has unique id, path and sample request/response JSON", () => {
  const ids = new Set();
  for (const g of spec.groups) {
    for (const e of g.endpoints) {
      assert.ok(!ids.has(e.id), e.id);
      ids.add(e.id);
      assert.ok(e.path.startsWith("/api/"), e.path);
      assert.doesNotThrow(() => JSON.parse(e.response), e.id);
      const m = /--data-raw '([\s\S]*)'$/.exec(e.request);
      if (m) assert.doesNotThrow(() => JSON.parse(m[1]), e.id);
      for (const name of (e.path.match(/\{(\w+)\}/g) || []).map((x) => x.slice(1, -1))) {
        assert.ok(e.params.some((p) => p.name === name && p.in === "path"), `${e.id} path param ${name}`);
      }
    }
  }
});

test("MCP handshake, tools and notifications", async () => {
  const init = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } });
  assert.equal(init.body.result.protocolVersion, "2025-06-18");
  assert.ok(init.body.result.capabilities.tools);
  const note = await worker.fetch(new Request(ORIGIN + "/mcp", { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) }));
  assert.equal(note.status, 202);
  const list = await rpc("tools/list");
  const names = list.body.result.tools.map((t) => t.name);
  for (const n of ["search_docs", "get_page", "list_pages", "get_plugin_anatomy", "get_api_spec", "list_scopes", "list_extensions", "list_error_codes", "scaffold_plugin", "validate_plugin"]) assert.ok(names.includes(n), n);
  assert.equal((await rpc("nope")).body.error.code, -32601);
  assert.equal((await worker.fetch(new Request(ORIGIN + "/mcp"))).status, 405);
});

test("search_docs finds launch code docs", async () => {
  const r = await call("search_docs", { query: "launch code منقضی" });
  assert.match(r.content[0].text, /runtime-token|api-auth|errors|test-environment/);
});

test("get_api_spec resolves by id, by method+path with real ids, and by query", async () => {
  const byId = JSON.parse((await call("get_api_spec", { id: "deal-update" })).content[0].text);
  assert.equal(byId.method, "PUT");
  assert.equal(byId.docs, `${ORIGIN}/api-deal-update`);
  assert.ok(byId.params.find((p) => p.name === "Deal.PipelineStageId" && p.required));
  const byPath = JSON.parse((await call("get_api_spec", { method: "PUT", path: "/api/v1/contacts/persons/abc-123" })).content[0].text);
  assert.equal(byPath.id, "person-update");
  const byQuery = JSON.parse((await call("get_api_spec", { query: "ساخت یادداشت" })).content[0].text);
  assert.equal(byQuery.id, "note-create");
});

test("validate_plugin flags known violations", async () => {
  const bad = JSON.parse((await call("validate_plugin", { config: { callbackUrl: "http://x.test/cb", scopes: ["deals", "oops"], extensions: [{ contentType: "Json", location: 2, entityType: "person", endpointUrl: "https://x.test/l", corsAllowOrigin: "*" }], secretInFrontend: true } })).content[0].text);
  assert.equal(bad.valid, false);
  const rules = bad.errors.map((e) => e.rule);
  for (const r of ["callbackUrl-https", "scope-unknown", "entityType", "cors-wildcard", "secret-frontend"]) assert.ok(rules.includes(r), r);
  const good = JSON.parse((await call("validate_plugin", { config: { callbackUrl: "https://x.test/cb", usesStateParam: true, scopes: ["deals"], extensions: [{ contentType: "Json", surfaceType: "Modal", location: 2, entityType: "deal", endpointUrl: "https://x.test/l", corsAllowOrigin: "https://app.didar.me" }] } })).content[0].text);
  assert.equal(good.valid, true, JSON.stringify(good));
});

test("scaffold_plugin returns parseable files", async () => {
  const out = JSON.parse((await call("scaffold_plugin", { name: "Meet Plugin", scopes: ["deals"], extension: "json" })).content[0].text);
  assert.equal(out.name, "meet-plugin");
  for (const f of out.files) if (f.path.endsWith(".js")) assert.doesNotThrow(() => new Function(f.content.replace(/^import .*$/gm, "").replace(/^export /gm, "")), f.path);
  JSON.parse(out.files.find((f) => f.path === "package.json").content);
});

test("multi-language samples are generated for every endpoint", async () => {
  const { samplesFor } = await import("./lib/samples.mjs");
  for (const g of spec.groups) {
    for (const e of g.endpoints) {
      const s = samplesFor(e);
      assert.deepEqual(s.map((x) => x.label), requestLanguages, e.id);
      const js = s.find((x) => x.label === "JavaScript").code;
      assert.doesNotThrow(() => new Function(`return (async () => {${js}})`), e.id);
      if (e.auth === "client") assert.ok(s.every((x) => !x.code.includes("RUNTIME_ACCESS_TOKEN") && /client_?secret/i.test(x.code)), e.id);
      else assert.ok(s.every((x) => x.code.includes("RUNTIME_ACCESS_TOKEN")), e.id);
    }
  }
});

test("request languages preserve the source method, URL, headers and body", async () => {
  const { samplesFor } = await import("./lib/samples.mjs");
  const body = '{\n  "text": "Didar دیدار",\n  "raw": true\n}';
  const url = "https://example.test/items?mode=demo";
  const request = `curl --location --request PATCH '${url}' --header 'Content-Type: application/json' --data-raw '${body}'`;
  const samples = samplesFor({ request });
  const code = samples.find(({ label }) => label === "JavaScript").code;
  let actual;
  await new Function("fetch", "console", `return (async () => { ${code} })()`)(async (url, data) => {
    actual = { url, ...data };
    return { text: async () => "" };
  }, { log() {} });
  assert.deepEqual(actual, { url, method: "PATCH", headers: { "Content-Type": "application/json" }, body });
  assert.equal(samples[0].code, request);
});

test("the shared reference renders the request address and identical language menus", async () => {
  const refs = [...pages.filter((page) => page.type === "api"), ...didarPages.filter((page) => page.type === "didar-api" && page.method)];
  for (const { slug, html } of refs) {
    assert.ok(html.includes('class="ep-url"') && html.includes('id="ep-request"'), slug);
    const pickers = [...html.matchAll(/data-group="http-request">[\s\S]*?<select[^>]*>(.*?)<\/select>/g)];
    assert.ok(pickers.length, slug);
    for (const [, picker] of pickers) {
      assert.deepEqual([...picker.matchAll(/<option value="([^"]+)"/g)].map(([, label]) => label), requestLanguages, slug);
    }
  }
  const product = (await (await get("/api/Create-product")).text());
  assert.match(product, /<b>\{baseURL\}<\/b>\/api\/product\/save\?apikey=<b>\{API_KEY\}<\/b>/);
  assert.match(product, /class="nav-method m-post"/);
  assert.match(await (await get("/api-deal-get")).text(), /marketplace\.didar\.me\/api\/v1\/deals\/<b>\{dealId\}<\/b>/);
  const upload = await (await get("/api/Attach-Files-To-Activity")).text();
  assert.match(upload, /--form[^\n]*uploads=@sample\.md/);
  assert.match(upload, /CURLFile/);
  assert.match(await (await get("/api-requests")).text(), /data-group="http-request"/);
});

test("search lives in a header-triggered modal rather than in sidebar navigation", async () => {
  const body = await (await get("/api/Create-product")).text();
  const header = /<header class="topbar">[\s\S]*?<\/header>/.exec(body)[0];
  const sidebar = /<nav class="sidebar"[\s\S]*?<\/nav>/.exec(body)[0];
  assert.match(header, /id="search-open"[^>]+aria-controls="docs-search"/);
  assert.match(body, /<dialog[^>]+id="docs-search"[\s\S]*id="results"/);
  assert.doesNotMatch(sidebar, /type="search"|id="search-open"/);
});

test("curl samples are formatted like the Didar docs (multi-line, --data-raw)", () => {
  for (const g of spec.groups) {
    for (const e of g.endpoints) {
      assert.ok(e.request.startsWith("curl --location"), e.id);
      assert.ok(!/--data-raw '\{.*\}'$/.test(e.request) || e.request.includes("\n  "), `${e.id} body should be pretty printed`);
    }
  }
});

test("parameter descriptions come verbatim from the Didar docs (no shortening)", async () => {
  const { readFileSync } = await import("node:fs");
  const dealSnap = JSON.parse(readFileSync(join(root, "spec/didar/Update-Deal.json"), "utf8"));
  const ep = spec.groups.flatMap((g) => g.endpoints).find((e) => e.id === "deal-update");
  const bodyParams = ep.params.filter((p) => p.in === "body");
  assert.equal(bodyParams.length, dealSnap.params.length);
  for (const p of dealSnap.params) {
    const mine = bodyParams.find((x) => x.name === p.name);
    assert.equal(mine.description, p.description, p.name);
    assert.deepEqual(mine.sections, p.sections, p.name);
  }
  const html = await (await get("/api-deal-update")).text();
  assert.match(html, /وابستگی‌ها/);
  assert.match(html, /<details class="children">/);
  assert.match(html, /class="ep-copy"/);
});

test("API sample language picker and MCP code tabs render", async () => {
  const api = await (await get("/api-deal-update")).text();
  assert.match(api, /class="cb-select"/);
  assert.match(api, /<option value="Python"/);
  const mcp = await (await get("/build-with-mcp")).text();
  for (const l of ["Claude Code", "Claude", "ChatGPT", "Codex", "Cursor", "VS Code"]) assert.match(mcp, new RegExp(`data-label="${l}"`), l);
  assert.match(mcp, /https:\/\/docs\.test\/mcp/);
});

test("header has no GitHub or llms.txt links", async () => {
  const home = await (await get("/")).text();
  const header = /<header class="topbar">[\s\S]*?<\/header>/.exec(home)[0];
  assert.doesNotMatch(header, /github|llms\.txt/i);
});

test("marketplace install and token endpoints are in the API reference", async () => {
  const auth = spec.groups.find((g) => g.id === "marketplace");
  assert.deepEqual(auth.endpoints.map((e) => e.id), ["complete-installation", "runtime-token"]);
  const install = await (await get("/api-complete-installation")).text();
  const token = await (await get("/api-runtime-token")).text();
  assert.match(install, /https:\/\/app\.didar\.me\/api\/MarketplaceInstall\/CompleteInstallation/);
  assert.match(token, /https:\/\/marketplace\.didar\.me\/api\/v1\/runtime\/token/);
  assert.match(token, /فیلدهای پاسخ/);
  const tok = JSON.parse((await call("get_api_spec", { method: "POST", path: "/api/v1/runtime/token" })).content[0].text);
  assert.equal(tok.id, "runtime-token");
  assert.equal(tok.url, "https://marketplace.didar.me/api/v1/runtime/token");
  assert.doesNotMatch(tok.auth, /Bearer <Runtime Token>/);
  const inst = JSON.parse((await call("get_api_spec", { id: "complete-installation" })).content[0].text);
  assert.equal(inst.url, "https://app.didar.me/api/MarketplaceInstall/CompleteInstallation");
});

test("old page slugs redirect to their new home", async () => {
  for (const [from, to] of [["/creating-an-app", "/tutorial-first-app"], ["/authentication", "/runtime-token"], ["/app-installation-flows", "/installation-authorization"], ["/go-live", "/publishing"], ["/quick-start", "/tutorial-first-app"], ["/introduction", "/getting-started"], ["/launch", "/runtime-token"], ["/security-errors.md", "/errors.md"], ["/glossary", "/about-the-marketplace#glossary"], ["/extensions", "/app-extensions"]]) {
    const r = await get(from);
    assert.equal(r.status, 301, from);
    assert.equal(r.headers.get("location"), to, from);
  }
});

test("every page in the sidebar exists and every page is in the sidebar", async () => {
  const html = await (await get("/getting-started")).text();
  for (const s of ["getting-started", "plugin-anatomy", "test-environment", "build-with-mcp", "about-the-marketplace", "publishing", "developer-hub", "registering-an-app", "client-id-and-client-secret", "app-extensions", "link-actions", "json-modals", "json-panels", "custom-ui-extensions", "custom-modals", "custom-panels", "app-settings", "installation-authorization", "runtime-token", "scopes", "state-parameter", "tutorial-first-app", "security"]) {
    assert.match(html, new RegExp(`href="/${s}"`), s);
  }
  const api = await (await get("/api-concepts")).text();
  const sidebar = /<nav class="sidebar"[\s\S]*?<\/nav>/.exec(api)[0];
  assert.equal([...sidebar.matchAll(/<details class="api-nav-group"/g)].length, apiGroups.length + 1);
  for (const s of ["api-concepts", "api-requests", "api-responses", "errors", ...apiGroups.flatMap((group) => group.items)]) {
    assert.match(sidebar, new RegExp(`href="/${s}"`), s);
  }
});

test("every page is linked from the guide or API entry pages", async () => {
  const navHtml = (await (await get("/getting-started")).text()) + (await (await get("/api-concepts")).text());
  for (const p of pages) assert.match(navHtml, new RegExp(`href="/${p.slug}"`), p.slug);
});

test("API catalogs link to standalone endpoint pages and preserve legacy anchors", async () => {
  const covered = new Set();
  for (const group of apiGroups) {
    const catalog = await (await get(`/${group.slug}`)).text();
    assert.doesNotMatch(catalog, /<article class="endpoint"/);
    for (const slug of group.items) {
      assert.ok(!covered.has(slug), slug);
      covered.add(slug);
      assert.match(catalog, new RegExp(`href="/${slug}" data-legacy-anchors="`), slug);
      const { method, html, anchors } = pages.find((p) => p.slug === slug);
      assert.deepEqual([...html.matchAll(/<article class="endpoint" id="([^"]+)"/g)].map((match) => match[1]), [anchors[0]], slug);
      assert.match(html, new RegExp(`class="m [^"]+" dir="ltr">${method}<`), slug);
      const page = await (await get(`/${slug}`)).text();
      assert.match(page, new RegExp(`<details class="api-nav-group" open><summary>${group.title}</summary>[^]*?href="/${slug}" aria-current="page"`), slug);
    }
  }
  assert.equal(covered.size, spec.groups.flatMap((g) => g.endpoints).length + 4);
  const extension = pages.find((p) => p.slug === "api-app-json-extension");
  assert.match(extension.html, /<option value="0">extension\.load/);
  assert.match(extension.html, /<option value="1">extension\.submit/);
  assert.match(extension.html, /id="json-extension-body--context"/);
  assert.doesNotMatch(extension.md, /sample=|<!--api-fields:/);
});

test("screenshots and flowcharts referenced in pages exist in public/", async () => {
  const { existsSync } = await import("node:fs");
  const seen = new Set();
  for (const p of pages) {
    for (const m of p.md.matchAll(/!\[[^\]]*\]\((\/images\/[^ )]+)/g)) {
      seen.add(m[1]);
      assert.ok(existsSync(join(root, "public", m[1])), `${p.slug}: missing ${m[1]}`);
    }
  }
  assert.ok([...seen].filter((s) => s.startsWith("/images/flows/")).length === 4, [...seen].join(", "));
  assert.ok(seen.has("/images/anatomy/plugin-anatomy.png"), "plugin anatomy image is used");
  assert.ok([...seen].filter((s) => s.startsWith("/images/extensions/")).length === 7, [...seen].join(", "));
  const html = await (await get("/installation-authorization")).text();
  assert.match(html, /<img src="\/images\/flows\/installation-flow\.png"/);
});

test("code templates are injected as four-language tabs and every template file is used", async () => {
  const { readdirSync } = await import("node:fs");
  const { TEMPLATES, LANGS } = await import("./lib/templates.mjs");
  const used = new Set();
  for (const p of pages) {
    assert.doesNotMatch(p.md, /<!--TEMPLATE:/, `${p.slug} has an unresolved template marker`);
    for (const m of p.md.matchAll(/group="tpl-([\w-]+)"/g)) used.add(m[1]);
  }
  for (const name of Object.keys(TEMPLATES)) assert.ok(used.has(name), `template ${name} is not on any page`);
  for (const { key } of LANGS) {
    const listed = new Set(Object.values(TEMPLATES).map((t) => t[key]));
    for (const f of readdirSync(join(root, "templates", key)).filter((f) => !f.startsWith("_") && !f.startsWith("."))) assert.ok(listed.has(f), `templates/${key}/${f} is not in the manifest`);
  }
  const html = await (await get("/runtime-token")).text();
  for (const l of ["Node.js", "Python", "PHP", "C#"]) assert.match(html, new RegExp(`class="cb-tab"[^>]*data-label="${l}"`), l);
});

test("node templates parse", async () => {
  const { readdirSync } = await import("node:fs");
  const dir = join(root, "templates", "node");
  for (const f of readdirSync(dir)) execSync(`node --check ${JSON.stringify(join(dir, f))}`, { stdio: "pipe" });
});

test("SDK and JSON extension schema pages render and the schema files are served", async () => {
  for (const slug of ["marketplace-sdk", "json-extension-schema"]) {
    const r = await get("/" + slug);
    assert.equal(r.status, 200, slug);
  }
  const sdk = await (await get("/marketplace-sdk")).text();
  for (const s of ["createDidarMarketplaceSdk", "confirm:show", "didar-marketplace-host", "@didar/marketplace-sdk"]) assert.ok(sdk.includes(s), s);
  const schema = await get("/schemas/didar-json-extension.schema.json");
  assert.equal(schema.status, 200);
  const body = await schema.json();
  assert.equal(body.title, "Didar Marketplace JSON Extension v1");
  const sample = await (await get("/schemas/didar-json-extension.sample.json")).json();
  assert.equal(sample.schemaVersion, 1);
});

test("JSON extension pages use the new contract (no succeeded/payload, POST CORS)", async () => {
  for (const slug of ["json-modals", "json-panels", "api-app-json-extension", "tutorial-first-app"]) {
    const md = pages.find((p) => p.slug === slug).md;
    assert.ok(!/"succeeded": (true|false),\s*\n\s*"message"/.test(md), `${slug} still uses the old {succeeded, message} form response`);
    assert.ok(!md.includes('"Access-Control-Allow-Methods": "GET, OPTIONS"') && !md.includes("Access-Control-Allow-Methods: GET, OPTIONS"), `${slug} CORS`);
  }
  const ep = pages.find((p) => p.slug === "api-app-json-extension").md;
  for (const s of ["extension.load", "extension.submit", "allSelected"]) assert.ok(ep.includes(s), s);
  assert.match(pages.find((p) => p.slug === "api-app-launch").md, /didar_runtime_id/);
});

test("extension locations follow the tech team's six locations", () => {
  assert.deepEqual(spec.platform.extensionLocations.map((l) => l.value), [1, 2, 3, 4, 5, 6]);
  const ext = pages.find((p) => p.slug === "app-extensions").md;
  assert.ok(!/Case (list|details)/.test(ext));
});

test("validate_json_extension accepts the official samples and rejects broken ones", async () => {
  const { readFileSync } = await import("node:fs");
  const sample = JSON.parse(readFileSync(join(root, "spec/json-extension/didar-json-extension.sample.json"), "utf8"));
  const ok = JSON.parse((await call("validate_json_extension", { extension: sample })).content[0].text);
  assert.equal(ok.valid, true, JSON.stringify(ok.errors));
  // every json code block on the modal/panel/schema pages that looks like a full extension must be valid
  for (const slug of ["json-modals", "json-panels", "json-extension-schema", "tutorial-first-app"]) {
    const md = pages.find((p) => p.slug === slug).md;
    for (const m of md.matchAll(/```json[^\n]*\n([\s\S]*?)```/g)) {
      let doc;
      try { doc = JSON.parse(m[1]); } catch { continue; }
      if (doc && doc.schemaVersion !== undefined && !doc.$schema) {
        const r = JSON.parse((await call("validate_json_extension", { extension: doc })).content[0].text);
        assert.equal(r.valid, true, `${slug}: ${JSON.stringify(r.errors)}`);
      }
    }
  }
  const bad = JSON.parse((await call("validate_json_extension", { extension: {
    schemaVersion: 2, layout: "grid", extra: 1,
    sections: [{ id: "a", items: [
      { type: "select", key: "x" },
      { type: "text", key: "x" },
      { type: "link", url: "javascript:alert(1)" },
      { type: "message" },
      { type: "text", key: "t", label: { de: "x" } },
    ] }, { id: "a", items: [] }],
  } })).content[0].text);
  assert.equal(bad.valid, false);
  const msgs = bad.errors.map((e) => e.path).join(" ");
  for (const p of ["$.schemaVersion", "$.layout", "$.extra", ".options", "items[1].key", ".url", ".text", "label.de", "$.sections[1].id"]) assert.ok(msgs.includes(p), p);
});

test("MCP exposes the SDK reference and the JSON extension schema", async () => {
  const sdk = JSON.parse((await call("get_sdk_reference")).content[0].text);
  assert.equal(sdk.package, "@didar/marketplace-sdk");
  assert.ok(sdk.permissions.some((p) => p.permission === "confirm:show"));
  const sch = JSON.parse((await call("get_json_extension_schema", { include: "rules" })).content[0].text);
  assert.ok(sch.rules.inputTypes.includes("radio"));
  assert.ok(sch.schemaUrl.endsWith("/schemas/didar-json-extension.schema.json"));
});
