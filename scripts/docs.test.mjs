import { test } from "node:test";
import assert from "node:assert/strict";
import { execSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
execSync("node scripts/build.mjs", { cwd: root, stdio: "ignore" });
const { default: worker } = await import("../src/worker.js");
const { apiGroups, pages, redirects } = await import("../src/generated/content.js");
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
    ["api/getting-started", "راهنما", "/api/getting-started"],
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

test("the distinct home page links all four topics and the MCP connection guide", async () => {
  const home = await (await get("/")).text();
  const cards = [...home.matchAll(/<a class="card" href="([^"]+)">([\s\S]*?)<\/a>/g)];
  assert.deepEqual(cards.map(([, href]) => href), ["/api/start-API", "/build-with-mcp", "/webhook/start-webhook", "/n8n/getting-started", "/marketplace"]);
  assert.match(cards[1][2], /<\/strong><span class="card-badge">جدید<\/span>/);
  const guide = await (await get("/api")).text();
  assert.match(guide, /<h1>شروع کنید<\/h1>/);
  assert.doesNotMatch(guide, /href="\/api\/quick-start"/);
  assert.equal((await get("/api/quick-start")).headers.get("location"), "/");
  assert.deepEqual(Buffer.from(await (await get("/index.md")).arrayBuffer()), readFileSync(join(root, "content/didar/quick-start.mdx")));
});

test("the imported routes serve the exact source bytes and their site links resolve", async () => {
  const nav = Object.values(didarNav).flat().flatMap(({ items }) => items);
  assert.deepEqual([...nav].sort(), didarPages.map(({ slug }) => slug).sort());
  const routes = new Set(["/marketplace", ...[...pages, ...didarPages].map(({ slug }) => `/${slug}`)]);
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

test("one MCP and LLM catalog serves the four documentation sections", async () => {
  const examples = [
    ["api", "api/Create-product", "product", "build_api_integration", "api/getting-started"],
    ["marketplace", "runtime-token", "App Launch JWT", "build_plugin", "tutorial-first-app"],
    ["webhook", "webhook/start-webhook", "webhook", "handle_webhook", "webhook/start-webhook"],
    ["n8n", "n8n/credentials", "credentials", "build_n8n_workflow", "n8n/getting-started"],
  ];
  const sections = JSON.parse((await call("list_sections")).content[0].text);
  assert.deepEqual(sections.map(({ id }) => id), examples.map(([id]) => id));
  const listed = JSON.parse((await call("list_pages")).content[0].text);
  assert.deepEqual(listed.map(({ slug }) => slug), [...pages, ...didarPages].map(({ slug }) => slug).filter((slug) => slug !== "api/AGENTS"));
  const { resources } = (await rpc("resources/list")).body.result;
  const { prompts } = (await rpc("prompts/list")).body.result;
  assert.deepEqual(prompts.map(({ name }) => name), examples.map(([, , , name]) => name));
  const llms = await (await get("/llms.txt")).text();
  const full = await (await get("/llms-full.txt")).text();
  for (const [section, slug, query, name, start] of examples) {
    assert.equal(sections.find(({ id }) => id === section).start, `${ORIGIN}/${start}`);
    const scoped = JSON.parse((await call("list_pages", { section })).content[0].text);
    assert.deepEqual(scoped, listed.filter((page) => page.section === section));
    const { results } = JSON.parse((await call("search_docs", { query, section, limit: 20 })).content[0].text);
    assert.ok(results.some(({ url }) => url.split("#")[0] === `${ORIGIN}/${slug}`), slug);
    assert.ok(results.every((result) => result.section === section), slug);
    const uri = `didar-docs://${slug}`;
    assert.ok(resources.some((entry) => entry.uri === uri), slug);
    const md = await (await get(`/${slug}.md`)).text();
    assert.equal((await rpc("resources/read", { uri })).body.result.contents[0].text, md);
    assert.ok((await call("get_page", { slug: `${ORIGIN}/${slug}` })).content[0].text.endsWith(md), slug);
    assert.ok((await rpc("prompts/get", { name, arguments: { idea: "example" } })).body.result.messages[0].content.text.includes(`${ORIGIN}/${start}`));
    assert.ok(llms.includes(`${ORIGIN}/${slug}.md`), slug);
    assert.ok(full.includes(md), slug);
  }
  assert.doesNotMatch(llms, /\/api\/(?:AGENTS|quick-start)\.md/);
});

test("MCP handshake, tools and notifications", async () => {
  const init = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } });
  assert.equal(init.body.result.protocolVersion, "2025-06-18");
  assert.ok(init.body.result.capabilities.tools);
  assert.equal((await rpc("initialize", { protocolVersion: "2025-11-25" })).body.result.protocolVersion, "2025-11-25");
  const note = await worker.fetch(new Request(ORIGIN + "/mcp", { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) }));
  assert.equal(note.status, 202);
  const list = await rpc("tools/list");
  const names = list.body.result.tools.map((t) => t.name);
  for (const n of ["search_docs", "get_page", "list_pages", "get_plugin_anatomy", "list_scopes", "list_extensions", "list_error_codes", "scaffold_plugin", "validate_plugin"]) assert.ok(names.includes(n), n);
  assert.equal((await rpc("nope")).body.error.code, -32601);
  assert.equal((await worker.fetch(new Request(ORIGIN + "/mcp"))).status, 405);
  const post = (headers) => worker.fetch(new Request(`${ORIGIN}/mcp`, { method: "POST", headers, body: JSON.stringify({ jsonrpc: "2.0", method: "ping", id: 2 }) }));
  assert.equal((await post({ origin: ORIGIN, "mcp-protocol-version": "2025-11-25" })).status, 200);
  assert.equal((await post({ origin: "https://unrelated.test" })).status, 403);
  assert.equal((await post({ "mcp-protocol-version": "1999-01-01" })).status, 400);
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
  const upload = await (await get("/api/Attach-Files-To-Activity")).text();
  assert.match(upload, /--form[^\n]*uploads=@sample\.md/);
  assert.match(upload, /CURLFile/);
});

test("search lives in a header-triggered modal rather than in sidebar navigation", async () => {
  const body = await (await get("/api/Create-product")).text();
  const header = /<header class="topbar">[\s\S]*?<\/header>/.exec(body)[0];
  const sidebar = /<nav class="sidebar"[\s\S]*?<\/nav>/.exec(body)[0];
  assert.match(header, /id="search-open"[^>]+aria-controls="docs-search"/);
  assert.match(body, /<dialog[^>]+id="docs-search"[\s\S]*id="results"/);
  assert.doesNotMatch(sidebar, /type="search"|id="search-open"/);
});

test("API sample language picker and MCP code tabs render", async () => {
  const api = await (await get("/api/Update-Deal")).text();
  assert.match(api, /class="cb-select"/);
  assert.match(api, /<option value="Python"/);
  const mcp = await (await get("/build-with-mcp")).text();
  const apiMcp = await (await get("/api/ai-mcp-guide")).text();
  assert.match(apiMcp, /class="mcp-card"[\s\S]*href="\/build-with-mcp">اتصال در ۵ دقیقه/);
  assert.match(apiMcp, /aria-selected="true" data-label="ChatGPT"/);
  for (const l of ["Claude Code", "Claude", "ChatGPT", "Codex", "Cursor", "VS Code"]) {
    for (const html of [mcp, apiMcp]) assert.match(html, new RegExp(`data-label="${l}"`), l);
  }
  assert.match(mcp, /https:\/\/docs\.test\/mcp/);
});

test("the header links the MCP connection guide beside the theme control", async () => {
  const home = await (await get("/")).text();
  const header = /<header class="topbar">[\s\S]*?<\/header>/.exec(home)[0];
  assert.match(header, /id="theme"[\s\S]*<a class="solid-btn mcp-connect" href="\/build-with-mcp">اتصال MCP<\/a>/);
  assert.doesNotMatch(header, /github|llms\.txt|href="\/mcp"/i);
});

test("old page slugs redirect to their new home", async () => {
  for (const [from, to] of [["/creating-an-app", "/tutorial-first-app"], ["/authentication", "/runtime-token"], ["/app-installation-flows", "/installation-authorization"], ["/go-live", "/publishing"], ["/quick-start", "/tutorial-first-app"], ["/introduction", "/getting-started"], ["/launch", "/runtime-token"], ["/security-errors.md", "/errors.md"], ["/glossary", "/about-the-marketplace#glossary"], ["/extensions", "/app-extensions"]]) {
    const r = await get(from);
    assert.equal(r.status, 301, from);
    assert.equal(r.headers.get("location"), to, from);
  }
});

test("Marketplace keeps the guide and reference menu groups with current link targets", async () => {
  const guide = await (await get("/getting-started")).text();
  const reference = await (await get("/api-concepts")).text();
  assert.match(guide, /href="\/marketplace" aria-current="true">راهنما/);
  const expandedGroups = [...reference.matchAll(/<details class="api-nav-group"[^>]*><summary>(.*?)<\/summary>/g)].map(([, title]) => title);
  assert.deepEqual(expandedGroups, ["نصب و توکن", "مسیرهای اپ شما"]);
  const sidebar = /<nav class="sidebar"[\s\S]*?<\/nav>/.exec(reference)[0];
  assert.match(sidebar, /href="\/api-complete-installation"><span>تکمیل نصب<\/span><span class="nav-method m-post"[^>]*>POST<\/span>/);
  assert.match(sidebar, /href="\/marketplace-data"/);
  assert.doesNotMatch(sidebar, /href="\/api\//);
  const dataGuide = await (await get("/marketplace-data")).text();
  assert.match(dataGuide, /<code>apikey<\/code>[\s\S]*href="\/api\/start-API"/);
  const slugs = new Set([...pages, ...didarPages].map(({ slug }) => slug));
  for (const { items } of apiGroups) for (const slug of items) assert.ok(slugs.has(slug), slug);
});

test("every section uses expandable groups and opens the active page's group", async () => {
  for (const slug of ["api/getting-started", "api/Create-product", "getting-started", "api-complete-installation", "webhook/start-webhook", "n8n/getting-started"]) {
    const body = await (await get(`/${slug}`)).text();
    const sidebar = /<nav class="sidebar"[\s\S]*?<\/nav>/.exec(body)[0];
    const groups = [...sidebar.matchAll(/<details class="api-nav-group"( open)?><summary>[^<]+<\/summary>([\s\S]*?)<\/details>/g)];
    assert.ok(groups.length > 0);
    assert.equal(groups.filter(([, open]) => open).length, 1, slug);
    assert.ok(groups.find(([, open]) => open)[2].includes(`href="/${slug}" aria-current="page"`), slug);
    assert.doesNotMatch(sidebar, /class="nav-group"/);
  }
});

test("the installation exchange has a standalone reference for the form and responses", async () => {
  const { html, md } = pages.find(({ slug }) => slug === "api-complete-installation");
  assert.match(html, /<b>\{MARKETPLACE_BASE_URL\}<\/b>\/install\/auth\/token/);
  const fields = [...html.matchAll(/class="param-name" dir="ltr">([^<]+)/g)].map(([, name]) => name);
  assert.deepEqual(fields, ["Content-Type", "grant_type", "code", "redirect_uri", "client_id", "client_secret", "api_key", "scope"]);
  assert.match(html, /id="ep-response"/);
  const { parseHttp } = await import("./lib/samples.mjs");
  const request = parseHttp(/```http[^\n]*\n([\s\S]+?)\n```/.exec(md)[1]);
  assert.deepEqual(request.headers, [["Content-Type", "application/x-www-form-urlencoded"]]);
  assert.deepEqual(Object.fromEntries(new URLSearchParams(request.body)), {
    grant_type: "authorization_code", code: "INSTALLATION_CODE", redirect_uri: "https://app.example/callback",
    client_id: "CLIENT_ID", client_secret: "CLIENT_SECRET",
  });
  assert.doesNotMatch(await (await get("/api-app-endpoints")).text(), /<ul class="api-catalog">[\s\S]*?href="\/api-complete-installation"[\s\S]*?<\/ul>/);
});

test("Marketplace Markdown links, diagrams, and redirects resolve", async () => {
  const bySlug = new Map([...pages, ...didarPages].map((page) => [page.slug, page]));
  for (const page of pages) {
    for (const [, local] of page.html.matchAll(/\b(?:href|src)="(\/[^"]+)"/g)) {
      const [path, anchor] = local.split("#");
      if (path.startsWith("/images/")) {
        assert.ok(existsSync(join(root, "public", path.slice(1))), local);
        continue;
      }
      if (path === "/marketplace" || path.startsWith("/schemas/")) {
        assert.equal((await get(path)).status, 200, local);
        continue;
      }
      const target = bySlug.get(path.slice(1));
      assert.ok(target, page.slug + " -> " + local);
      if (anchor) assert.ok(target.html.includes(`id="${anchor}"`), page.slug + " -> " + local);
    }
  }
  for (const [slug, destination] of Object.entries(redirects)) {
    const [page, anchor] = destination.split("#");
    const target = bySlug.get(page);
    assert.ok(target, slug + " -> " + destination);
    if (anchor) assert.ok(target.html.includes(`id="${anchor}"`), slug + " -> " + destination);
    const html = await get("/" + slug);
    const md = await get("/" + slug + ".md");
    assert.equal(html.status, 301, slug);
    assert.equal(html.headers.get("location"), "/" + destination, slug);
    assert.equal(md.headers.get("location"), "/" + page + ".md", slug);
  }
  assert.equal((await get("/custom-ui-extensions")).headers.get("location"), "/app-extensions#custom-ui");
  assert.equal((await get("/schemas/didar-json-extension.schema.json")).status, 200);
});

test("Marketplace pages, search, and AI outputs omit retired and internal API contracts", async () => {
  const removedContracts = /\/api\/v1\/|\/internal\/oauth|CompleteInstallation|resource.server.credentials|introspect|@didar\/marketplace-sdk|[Pp]ostMessage/;
  assert.doesNotMatch(pages.map(({ md, lead }) => md + lead).join("\n"), removedContracts);
  const marketplaceDocs = JSON.parse((await call("list_pages", { section: "marketplace" })).content[0].text);
  assert.doesNotMatch(JSON.stringify(marketplaceDocs), removedContracts);
  const { results } = await (await get("/search?q=App%20Launch%20JWT&limit=20")).json();
  assert.ok(results.some((item) => item.url.startsWith("/runtime-token")));
  const catalog = (await rpc("tools/list")).body.result.tools;
  assert.ok(catalog.every(({ name }) => name !== "get_api_spec"));
  const form = JSON.parse((await call("get_json_extension_schema")).content[0].text);
  assert.equal(form.sample.layout, "form");
  assert.equal(form.schema.properties.schemaVersion.const, 1);
  assert.equal(form.completeSchema, false);
  assert.equal(form.transport.maxBodyBytes, 65_536);
  assert.deepEqual(form.transport.responseFields, ["succeeded", "message", "data"]);
});

const tutorial = pages.find(({ slug }) => slug === "tutorial-first-app").md;
const samples = [...tutorial.matchAll(/```javascript\n([\s\S]*?)\n```/g)].map(([, code]) => code);
const codeUrl = (code) => "data:text/javascript;base64," + Buffer.from(code).toString("base64");
const { createMarketplaceApp, createMemoryStore } = await import(codeUrl(samples[0].replace('"jose"', JSON.stringify(import.meta.resolve("jose")))));
const { SignJWT } = await import("jose");
const { createHash, createHmac, randomBytes } = await import("node:crypto");

test("the documented JWT illustration matches the compact token and decoded example", () => {
  const guide = pages.find(({ slug }) => slug === "runtime-token");
  const capture = (label) => new RegExp(`title="${label}"\\n([\\s\\S]+?)\\n\x60\x60\x60`).exec(guide.md)[1];
  const [header, payload, signature] = capture("JWT نمونه برای Decode").split(".");
  const decode = (segment) => JSON.parse(Buffer.from(segment, "base64url").toString("utf8"));
  assert.deepEqual(decode(header), JSON.parse(capture("Header دیکدشده")));
  assert.deepEqual(decode(payload), JSON.parse(capture("Payload دیکدشده")));
  assert.equal(Buffer.from(signature, "base64url").toString("hex"), capture("Signature دیکدشده به hex"));
  assert.equal(createHmac("sha256", "didar-documentation-example-test-only").update(`${header}.${payload}`).digest("base64url"), signature);
  assert.match(guide.html, /src="\/images\/flows\/app-launch-jwt.svg"/);
  assert.doesNotMatch(guide.md, /launchCode|Runtime Token|Marketplace Proxy/);
});

const appOrigin = "https://app.example";
const key = randomBytes(32).toString("hex");
const config = {
  marketplaceBaseUrl: "https://marketplace.example", didarFrontendOrigin: "https://didar.example",
  redirectUri: appOrigin + "/callback", installationUrlTemplate: "https://install.example/fixture?state={state}",
  clientId: "example-client", clientSecret: key, appId: "11111111-1111-1111-1111-111111111111",
  storageKey: randomBytes(32), link: { target: "extension", runtimeId: "example-link", location: 2 },
  json: { target: "extension", runtimeId: "example-json", location: 9 },
};
const makeRequest = (path, opts) => new Request(appOrigin + path, opts);
const sessionCookie = (response) => response.headers.get("set-cookie").split(";")[0];

test("the documented backend verifies state before the only outbound install exchange", async () => {
  const { status, stderr } = spawnSync(process.execPath, ["--check", "--input-type=module"], { input: samples[1] });
  assert.equal(status, 0, String(stderr));
  const store = createMemoryStore();
  let requests = 0;
  const handler = createMarketplaceApp(config, store, async (url, opts) => {
    requests++;
    assert.equal(url.href, "https://marketplace.example/install/auth/token");
    assert.equal(opts.headers.Authorization, undefined);
    assert.deepEqual(Object.fromEntries(opts.body), {
      grant_type: "authorization_code", code: "opaque", redirect_uri: config.redirectUri,
      client_id: config.clientId, client_secret: config.clientSecret,
    });
    return Response.json({ api_key: "example-api-key", scope: "full api access" });
  });
  const start = await handler(makeRequest("/install"));
  const state = new URL(start.headers.get("location")).searchParams.get("state");
  const opts = { headers: { Cookie: sessionCookie(start) } };
  assert.equal((await handler(makeRequest("/callback?code=opaque&state=wrong", opts))).status, 400);
  assert.equal((await handler(makeRequest("/installed", opts))).status, 400);
  assert.equal(requests, 0);
  const callback = "/callback?code=opaque&state=" + state;
  assert.equal((await handler(makeRequest(callback, opts))).status, 303);
  assert.equal((await handler(makeRequest(callback, opts))).status, 400);
  assert.equal(requests, 1);
  assert.notEqual([...store.installations.values()][0].protectedKey, "example-api-key");
});

async function signedRequest(path, route, { body, jti = "demo" } = {}) {
  const now = Math.floor(Date.now() / 1000);
  const user = "22222222-2222-2222-2222-222222222222", tenant = "33333333-3333-3333-3333-333333333333";
  const list = route.location === 9;
  const ids = list ? ["activity,1", "activity/2"] : ["deal-1"];
  const entity = list ? "activity" : "deal";
  const context = {
    user_id: user, biz_domain_id: tenant, app_id: config.appId, installation_id: "example",
    runtime_id: route.runtimeId, runtime_target: route.target, location: String(route.location),
    entity_type: entity, entity_id: list ? ids : ids[0],
    token_use: "app_launch",
    ...(body && { body_sha256: createHash("sha256").update(body).digest("hex") }),
  };
  const token = await new SignJWT(context).setProtectedHeader({ alg: "HS256", typ: "app-launch+jwt" })
    .setIssuer("Didar.Marketplace.AppLaunch").setAudience(config.clientId).setSubject(user).setJti(jti)
    .setIssuedAt(now).setNotBefore(now).setExpirationTime(now + 60).sign(Buffer.from(key));
  const query = new URLSearchParams({
    token, userId: user, companyId: tenant, id: route.runtimeId, target: route.target,
    location: String(route.location), resource: entity, view: list ? "list" : "details", selectedIds: JSON.stringify(ids),
  });
  return path + "?" + query;
}

test("the documented Link opens through a valid session and leaves a URL without the JWT", async () => {
  const handler = createMarketplaceApp(config);
  const path = await signedRequest("/link", config.link);
  assert.equal((await handler(makeRequest(path + "&id=unexpected"))).status, 400);
  assert.equal((await handler(makeRequest("/welcome"))).status, 401);
  const launch = await handler(makeRequest(path));
  assert.equal(launch.status, 303);
  assert.equal(launch.headers.get("location"), "/welcome");
  const welcome = await handler(makeRequest("/welcome", { headers: { Cookie: sessionCookie(launch) } }));
  assert.equal(welcome.status, 200);
});

test("the documented JSON example verifies raw bytes before applying an operation once", async () => {
  const store = createMemoryStore();
  const handler = createMarketplaceApp(config, store);
  const body = '{"ResultNote":"متن نتیجه"}';
  const launch = await signedRequest("/complete-activities", config.json, { body });
  const post = (body) => makeRequest(launch, { method: "POST",
    headers: { "Content-Type": "application/json", Origin: config.didarFrontendOrigin },
    body });
  assert.equal((await handler(post(body + " "))).status, 400);
  assert.equal(store.uses.size, 0);
  const pair = await Promise.all([handler(post(body)), handler(post(body))]);
  const success = pair.find(({ status }) => status === 200);
  assert.ok(success);
  assert.deepEqual(await success.json(), { succeeded: true, message: "عملیات نمونه انجام شد.", data: { count: 2 } });
  assert.deepEqual(pair.map(({ status }) => status).sort(), [200, 409]);
  assert.equal(store.uses.size, 1);
});
