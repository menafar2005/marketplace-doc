---
title: ساخت اولین پلاگین
section: start
order: 10
lead: در این راهنما یک پلاگین کامل می‌سازی؛ در صفحه‌ی جزئیات معامله گزینه‌ی «ایجاد جلسه» اضافه می‌شود و کاربر صفحه‌ی پلاگین را باز می‌کند. عملیات جلسه و CRM در نمونه آزمایشی‌اند. هر قدم یکی از بخش‌های ساختار پلاگین را می‌سازد و توضیح می‌دهد چرا لازم است.
description: ساخت اولین پلاگین دیدار از ثبت و نصب تا نمایش Link، بررسی App Launch JWT و نمونه انتقال فرم JSON.
---

## چه چیزی می‌سازیم؟ {#what-we-build}

کاربر در جزئیات معامله گزینه‌ی «ایجاد جلسه» را می‌زند. Link صفحه‌ی نمونه‌ی پلاگین را باز می‌کند. سرور تو هویت و معامله‌ی همان اجرا را بررسی می‌کند و کاربر را به صفحه‌ی بدون توکن می‌برد. عملیات مرتبط با جلسه و CRM در این مثال mock هستند. نمونه‌ی JSON جداگانه، ثبت نتیجه‌ی فعالیت را در حد انتقال و اعتبارسنجی نشان می‌دهد.

## قبل از شروع {#prerequisites}

یک کسب‌وکار آزمایشی، دسترسی به Developer Hub، آدرس عمومی HTTPS برای backend و Node.js 22+ لازم داری. این نمونه از ESM و بسته‌ی jose استفاده می‌کند.

## قدم ۱: پلاگین را در Developer Hub ثبت کن {#step-1}

بک‌اند نمونه روی یک آدرس HTTPS متعلق به تو قرار می‌گیرد. در پنل برای اپ نام، نوع خصوصی/عمومی، callback `https://app.example/callback` و scopeهای مورد نیاز را تعیین کن. یک Link با Location برابر `DealDetail = 2` و مقصد `https://app.example/link` اضافه کن. secret امضای اختصاصی قوی برای مقصد تعیین کن یا از Client Secret معتبر اپ استفاده کن. تنظیمات را ذخیره کن، اپ را Live کن و امکان نصب آن را فعال کن.

## قدم ۲: مسیر نصب را بساز {#step-2}

1. آدرس شروع نصب را از پنل بگیر. اگر اتصال شروع نصب از اپ پشتیبانی می‌شود، از `/install` نمونه برای شروع نشست امن و تولید state استفاده کن. نحوهٔ رساندن state را مطابق آدرس و روش تأییدشدهٔ محیط خود پیکربندی کن.
2. ادمین وارد دیدار می‌شود، مجوزها و کاربران مجاز را انتخاب می‌کند و نصب را تأیید می‌کند.
3. مرورگر به `/callback?code=…&state=…` می‌رسد. بک‌اند code و state را چک می‌کند و بعد از مصرف اتمیک state، فرم [نصب سازگار](/installation-authorization#step-4) را می‌فرستد.
4. بک‌اند API Key را رمزگذاری می‌کند و به مرورگر پاسخ بدون اعتبارنامه می‌دهد. برای مصرف واقعی، نگاشت اتصال به کسب‌وکار تأییدشده و حساب اپ لازم است. نمونه عملیات واقعی CRM انجام نمی‌دهد.
5. شروع نصب مستقیم از Marketplace بدون state از قبل متصل به حساب اپ را موفق فرض نکن. نمونه چنین callbackی را رد می‌کند. برای اتصال امن از نشست احراز هویت‌شدهٔ اپ و مسیر نصب قابل استفاده در همان محیط استفاده کن.

## قدم ۳: مسیر اجرا را بساز {#step-3}

با کاربر مجاز یک معامله را باز کن و اکشن پلاگین را انتخاب کن. دیدار برای این اجرا یک GET امضاشده به `/link` می‌زند. کد زیر identity، app/runtime و رکورد را تطبیق می‌دهد، یک نشست کوتاه می‌سازد و با `303` به `/welcome` می‌رود. صفحهٔ نمونه محتوای آزمایشی نشان می‌دهد. اگر همین الگو را در IFrame استفاده می‌کنی، تنظیمات [نمایش و نشست IFrame](/custom-modals#flow) را در محیط مقصد بررسی کن.

[جزئیات امضا و context](/runtime-token#step-2)

## قدم ۴: کار اصلی پلاگین را انجام بده {#step-4}

`/complete-activities` نمونهٔ انتقال و verification برای Json Modal روی `ActivitiesList = 9` و `activity` است. ورودی آزمایشی دقیق آن `{"ResultNote":"متن نتیجه"}` است. نمونه هش بایت‌های خام را پیش از parse بررسی و اثر آزمایشی را یک بار ثبت می‌کند. برای نمایش واقعی فرم باید layout در محیط تأیید شود. نتیجهٔ دیدار از `succeeded` و `message` می‌آید. [قواعد فرم، CORS و پاسخ](/json-extension-schema)

برای عملیات واقعی، قرارداد [API داده‌ی دیدار](/api/start-API) و اعتبارنامه‌ی تأییدشده‌ی همان اتصال را جدا بررسی کن.

## قدم ۵: اکستنشن را اضافه کن {#step-5}

برای نمایش واقعی، در پنل نوع `Links` و Location `DealDetail = 2` را برای آدرس `https://app.example/link` ذخیره کن. در نمونه‌ی transport فرم، `ActivitiesList = 9` با `activity` محل یک Modal است. تا layout تأیید نشده، فرم را نمونه‌ی اجرایی renderer در نظر نگیر.

## قدم ۶: نصب کن و تست کن {#step-6}

ادمین کسب‌وکار آزمایشی لینک نصب را باز کند و رضایت بدهد. در backend بررسی کن state یک‌بار مصرف و API Key رمزگذاری شده است. سپس از داخل دیدار روی معامله‌ی آزمایشی Link را باز کن. JWT منقضی، query تکراری، بدنه‌ی دست‌کاری‌شده و ارسال تکراری را هم در محیط آزمایشی بررسی کن.

## قدم ۷: به BizDomain اصلی ببر {#step-7}

پس از [چک‌لیست انتشار](/publishing#before)، مقادیر معتبر محیط اصلی را در تنظیمات backend قرار بده و نصب عادی را از مسیر پنل انجام بده. [OAuth اختیاری](/installation-authorization#oauth) گردش جداگانه‌ای دارد.

## کد کامل {#full-code}

دو قطعهٔ زیر را در پروژهٔ پلاگین خودت به صورت `marketplace-app.js` و `server.js` ذخیره کن. در محیط Node.js 22+، ESM را فعال و بستهٔ `jose` را نصب کن. مقادیر پیکربندی از محیط اجرا خوانده می‌شوند. `MARKETPLACE_START_URL_TEMPLATE` اختیاری و فقط برای قالب HTTPS تأییدشدهٔ شروع نصب است. در صورت تنظیم، یک نشانگر `{state}` را دقیقاً جایی بگذار که قرارداد تأییدشدهٔ محیط آن را به callback برمی‌گرداند. این نشانگر فقط قرارداد محلی نمونه است. مقادیر شناسه و secret را از تنظیمات معتبر اپ و مقصد بردار. کد نمونه روی loopback اجرا می‌شود و برای ارتباط واقعی مرورگر به HTTPS نیاز دارد.

### اعتبارسنجی، callback و مقصد اجرا

```javascript
import { createCipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { jwtVerify } from "jose";

const issuer = "Didar.Marketplace.AppLaunch";
const tokenType = "app-launch+jwt";
const entities = ["", "deal", "deal", "person", "person", "company", "company", "case", "case", "activity"];
const recordParams = ["location", "resource", "view", "selectedIds"];
const privateHeaders = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };
const guid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const nowSeconds = () => Math.floor(Date.now() / 1000);
const nonce = () => randomBytes(32).toString("base64url");

class Rejected extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function unique(params, key, status = 400) {
  const values = params.getAll(key);
  if (values.length !== 1 || !values[0].trim()) throw new Rejected(status, `Invalid ${key}`);
  return values[0];
}

function matches(left, right) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function verifyLaunch(url, config, route) {
  const params = url.searchParams;
  const token = unique(params, "token", 401);
  const key = Buffer.from(route.secret?.trim() ? route.secret : config.clientSecret, "utf8");
  if (key.length < 32) throw new Rejected(503, "Signing secret is invalid");
  let claims;
  try {
    const verified = await jwtVerify(token, key, {
      algorithms: ["HS256"], typ: tokenType, issuer, audience: config.clientId,
      requiredClaims: ["sub", "iat", "nbf", "exp", "jti"],
    });
    if (verified.protectedHeader.typ !== tokenType) throw new Error("Invalid token type");
    claims = verified.payload;
  } catch {
    throw new Rejected(401, "Invalid or expired launch");
  }
  const { iat, nbf, exp } = claims;
  if (claims.aud !== config.clientId || claims.token_use !== "app_launch" ||
      ![iat, nbf, exp].every(Number.isSafeInteger) || iat > nowSeconds() || iat >= exp || nbf >= exp || exp - iat > 300 ||
      typeof claims.jti !== "string" || !claims.jti.trim() ||
      ![claims.user_id, claims.biz_domain_id, claims.app_id].every((id) => typeof id === "string" && guid.test(id)) ||
      claims.sub !== claims.user_id || typeof claims.installation_id !== "string" || !claims.installation_id.trim() ||
      claims.app_id !== config.appId || claims.runtime_id !== route.runtimeId || claims.runtime_target !== route.target) {
    throw new Rejected(401, "Launch claims do not match this route");
  }
  const expected = { userId: claims.user_id, companyId: claims.biz_domain_id, id: claims.runtime_id, target: claims.runtime_target };
  for (const [name, value] of Object.entries(expected)) {
    if (unique(params, name) !== value) throw new Rejected(400, "Launch query differs from signed context");
  }
  if (route.target === "settings_page") {
    if (claims.runtime_id !== claims.app_id || recordParams.some((name) => params.has(name)) ||
        ["location", "entity_type", "entity_id"].some((name) => Object.hasOwn(claims, name))) {
      throw new Rejected(400, "Settings has no record context");
    }
    return { claims, ids: [] };
  }
  const location = Number(claims.location);
  const detail = [2, 4, 6, 8].includes(location);
  const ids = typeof claims.entity_id === "string" ? [claims.entity_id] : claims.entity_id;
  let selected;
  try { selected = JSON.parse(unique(params, "selectedIds")); } catch { throw new Rejected(400, "Invalid selectedIds"); }
  if (typeof claims.location !== "string" || !/^[1-9]$/.test(claims.location) || location !== route.location ||
      unique(params, "location") !== claims.location || entities[location] !== claims.entity_type ||
      unique(params, "resource") !== claims.entity_type || unique(params, "view") !== (detail ? "details" : "list") ||
      !Array.isArray(ids) || ids.length < 1 || ids.length > (detail ? 1 : 100) || new Set(ids).size !== ids.length ||
      ids.some((id) => typeof id !== "string" || !id.trim() || id.length > 200) ||
      !Array.isArray(selected) || selected.length !== ids.length || selected.some((id, i) => id !== ids[i])) {
    throw new Rejected(400, "Invalid or inconsistent record context");
  }
  return { claims, ids };
}

async function readRaw(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Rejected(400, "Missing body");
  const chunks = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return Buffer.concat(chunks, length);
      length += value.length;
      if (length > 65_536) {
        await reader.cancel();
        throw new Rejected(413, "Body exceeds 64 KiB");
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
}

export function createMemoryStore() {
  const pending = new Map(), installations = new Map(), uses = new Map(), linkSessions = new Map();
  return {
    pending, installations, uses, linkSessions,
    consumeState(session, state) {
      const item = pending.get(session);
      if (!item || item.expires <= nowSeconds() || !matches(item.state, state)) return false;
      pending.delete(session);
      return true;
    },
    applyOnce(jti, expiry, item) {
      const now = nowSeconds();
      for (const [key, record] of uses) if (record.expiry <= now) uses.delete(key);
      const key = sha256(jti);
      if (expiry <= now) throw new Rejected(401, "Expired launch");
      if (uses.has(key)) throw new Rejected(409, "Already processed");
      // One synchronous write. Replace with a transaction in a shared production datastore.
      uses.set(key, { expiry, ...item });
    },
  };
}

function protect(apiKey, storageKey) {
  if (storageKey.length !== 32) throw new Error("Storage key must be 32 bytes");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", storageKey, iv);
  return Buffer.concat([iv, cipher.update(apiKey, "utf8"), cipher.final(), cipher.getAuthTag()]).toString("base64url");
}

function cookie(name, value, maxAge) {
  return `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}

function readCookie(request, name) {
  const entries = (request.headers.get("cookie") || "").split(";").map((value) => value.trim()).filter((value) => value.startsWith(`${name}=`));
  return entries.length === 1 ? entries[0].slice(name.length + 1) : "";
}

export function createMarketplaceApp(config, store = createMemoryStore(), fetchImpl = fetch) {
  const callback = new URL(config.redirectUri);
  const installCookie = "__Host-install-session";
  const launchCookie = "__Host-launch-session";
  return async function handle(request) {
    const url = new URL(request.url);
    const cors = { Vary: "Origin" };
    if (request.headers.get("Origin") === config.didarFrontendOrigin) cors["Access-Control-Allow-Origin"] = config.didarFrontendOrigin;
    const headers = { ...privateHeaders, ...cors };
    const reply = (status, succeeded, message, data = null) => Response.json({ succeeded, message, data }, { status, headers });
    try {
      if (url.pathname === "/install" && request.method === "GET") {
        const template = config.installationUrlTemplate ?? "";
        if (template.split("{state}").length !== 2) throw new Rejected(503, "Configure the verified installation entry with state");
        const session = nonce(), state = nonce();
        const destination = template.replace("{state}", encodeURIComponent(state));
        const startUrl = new URL(destination);
        if (startUrl.protocol !== "https:" || startUrl.username || startUrl.password) throw new Rejected(503, "Invalid installation entry");
        store.pending.set(session, { state, expires: nowSeconds() + 300 });
        return new Response(null, { status: 303, headers: { ...headers,
          Location: destination, "Set-Cookie": cookie(installCookie, session, 300) } });
      }
      if (url.origin === callback.origin && url.pathname === callback.pathname && request.method === "GET") {
        const code = unique(url.searchParams, "code"), state = unique(url.searchParams, "state");
        const session = readCookie(request, installCookie);
        if (code.length > 200 || state.length > 2000 || !store.consumeState(session, state)) throw new Rejected(400, "Invalid or consumed installation state");
        const result = await fetchImpl(new URL("/install/auth/token", config.marketplaceBaseUrl), {
          method: "POST", redirect: "error", signal: AbortSignal.timeout(10_000),
          headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: config.redirectUri, client_id: config.clientId, client_secret: config.clientSecret }),
        });
        if (!result.ok) throw new Rejected(502, "Installation was not completed");
        const { api_key, scope } = await result.json();
        if (typeof api_key !== "string" || !api_key.trim() || typeof scope !== "string") throw new Rejected(502, "Invalid installation response");
        // The compatible response does not return a tenant ID. Bind a stored key to a verified
        // installation in your backend before using it. In this example the action is a mock.
        store.installations.set(session, { protectedKey: protect(api_key, config.storageKey), scope });
        return new Response(null, { status: 303, headers: { ...headers, Location: "/installed", "Set-Cookie": cookie(installCookie, session, 60) } });
      }
      if (url.pathname === "/installed" && request.method === "GET") {
        const session = readCookie(request, installCookie);
        if (!store.installations.has(session)) throw new Rejected(400, "No completed installation in this session");
        return new Response("Installation complete", { headers: { ...headers, "Set-Cookie": cookie(installCookie, "", 0) } });
      }
      if (url.pathname === "/link" && request.method === "GET") {
        const { claims } = await verifyLaunch(url, config, config.link);
        store.applyOnce(claims.jti, claims.exp, { view: "link" });
        const session = nonce();
        store.linkSessions.set(session, { user: claims.user_id, business: claims.biz_domain_id, expires: claims.exp });
        return new Response(null, { status: 303, headers: {
          ...headers, Location: "/welcome", "Set-Cookie": cookie(launchCookie, session, claims.exp - nowSeconds()),
        } });
      }
      if (url.pathname === "/welcome" && request.method === "GET") {
        const session = readCookie(request, launchCookie);
        const record = store.linkSessions.get(session);
        if (!record || record.expires <= nowSeconds()) {
          store.linkSessions.delete(session);
          throw new Rejected(401, "Open the Link again from Didar");
        }
        return new Response("<!doctype html><meta charset=utf-8><title>Example Link</title><h1>Example Link opened</h1><p>This page displays no private data.</p>", {
          headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
        });
      }
      if (url.pathname !== "/complete-activities") return reply(404, false, "Not found");
      if (request.headers.has("Origin") && !cors["Access-Control-Allow-Origin"]) throw new Rejected(403, "Origin is not allowed");
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: {
        ...headers, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type",
      } });
      if (request.method !== "POST") throw new Rejected(405, "Use POST");
      if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") throw new Rejected(415, "Use application/json");
      if (!config.json?.runtimeId) throw new Rejected(404, "JSON example is not enabled");
      const { claims, ids } = await verifyLaunch(url, config, config.json);
      const raw = await readRaw(request);
      if (typeof claims.body_sha256 !== "string" || !/^[0-9a-f]{64}$/.test(claims.body_sha256) || !matches(sha256(raw), claims.body_sha256)) {
        throw new Rejected(400, "Request body differs from signed payload");
      }
      let payload;
      try { payload = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(raw)); }
      catch { throw new Rejected(400, "Invalid JSON body"); }
      if (!payload || Object.keys(payload).length !== 1 || typeof payload.ResultNote !== "string" || !payload.ResultNote.trim()) {
        throw new Rejected(400, "ResultNote is required for this example");
      }
      store.applyOnce(claims.jti, claims.exp, { ids, tenant: claims.biz_domain_id, text: payload.ResultNote });
      return reply(200, true, "عملیات نمونه انجام شد.", { count: ids.length });
    } catch (error) {
      return error instanceof Rejected ? reply(error.status, false, error.message) : reply(502, false, "The operation could not be completed");
    }
  };
}
```

### ورودی HTTP نمونه

```javascript
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { createMarketplaceApp } from "./marketplace-app.js";

function value(name) {
  if (!process.env[name]?.trim()) throw new Error(`Missing ${name}`);
  return process.env[name];
}

const origin = new URL(value("APP_BASE_URL")).origin;
const handle = createMarketplaceApp({
  marketplaceBaseUrl: value("MARKETPLACE_BASE_URL"),
  didarFrontendOrigin: value("DIDAR_FRONTEND_ORIGIN"),
  redirectUri: new URL("/callback", origin).href,
  installationUrlTemplate: process.env.MARKETPLACE_START_URL_TEMPLATE,
  clientId: value("MARKETPLACE_CLIENT_ID"),
  clientSecret: value("MARKETPLACE_CLIENT_SECRET"),
  appId: value("MARKETPLACE_APP_PUBLIC_ID"),
  storageKey: Buffer.from(value("APP_STORAGE_KEY"), "base64"),
  link: { target: "extension", runtimeId: value("LINK_RUNTIME_ID"), location: 2, secret: process.env.LINK_JWT_SECRET },
  json: { target: "extension", runtimeId: process.env.JSON_RUNTIME_ID, location: 9, secret: process.env.JSON_JWT_SECRET },
});

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, origin);
    if (url.origin !== origin) { res.writeHead(400).end(); return; }
    const hasBody = req.method !== "GET" && req.method !== "HEAD";
    const response = await handle(new Request(url, {
      method: req.method,
      headers: req.headers,
      ...(hasBody && { body: Readable.toWeb(req), duplex: "half" }),
    }));
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res);
    else res.end();
  } catch {
    if (!res.headersSent) res.writeHead(500, { "Cache-Control": "no-store" });
    res.end();
  }
}).listen(Number(process.env.PORT || 6060), "127.0.0.1");
```

این نمونه حافظه‌ی یک فرایند دارد. برای چند نمونه‌ی backend یا ماندگاری بعد از restart، state، نشست و مصرف jti را در storage مشترک و اتمیک مدیریت کن. در عملیات واقعی، اثر و idempotency را هماهنگ کن.

## بعد از این بخوان {#read-next}

- [تکمیل نصب](/installation-authorization)
- [چک‌لیست امنیت](/security)
- [ساختار JSON اکستنشن](/json-extension-schema)
