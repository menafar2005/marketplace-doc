import { platform } from "./generated/content.js";

const { capacity, extensionContentTypes, extensionSurfaceTypes, launch } = platform;
const activeLocations = new Set(platform.extensionLocations.map(({ value }) => value));
const enumNumber = (values, input) => values.find(({ name, value }) => input === value || typeof input === "string" && input.toLowerCase() === name.toLowerCase())?.value;

function safeUrl(input) {
  try { const url = new URL(input); return ["http:", "https:"].includes(url.protocol) ? url : null; }
  catch { return null; }
}

export function validatePlugin(cfg, origin) {
  const errors = [], warnings = [];
  const add = (target, rule, message, slug) => target.push({ rule, message, docs: `${origin}/${slug}` });
  const error = (rule, message, slug = "app-extensions") => add(errors, rule, message, slug);
  const warn = (rule, message, slug = "app-extensions") => add(warnings, rule, message, slug);
  if (cfg.callbackUrl != null) {
    const url = safeUrl(cfg.callbackUrl);
    const localHttp = cfg.environment === "development" && ["localhost", "127.0.0.1", "[::1]"].includes(url?.hostname);
    if (!url || url.username || url.password || url.hash || url.protocol !== "https:" && !localHttp) error("callback-url", "Callback باید HTTPS و بدون fragment و userinfo باشد. HTTP loopback فقط برای Development است.", "installation-authorization");
  }
  if (cfg.usesStateParam === false) warn("state", "برای امنیت state را به نشست متصل و یک‌بار مصرف کن.", "state-parameter");
  if (typeof cfg.name === "string" && cfg.name.length > 200) error("app-name", "نام اپ حداکثر ۲۰۰ کاراکتر است.", "registering-an-app");
  const count = new Map(), sidebarLocations = new Set();
  for (const [index, item] of (Array.isArray(cfg.extensions) ? cfg.extensions : []).entries()) {
    const extension = item || {};
    const at = `extensions[${index}]`;
    const content = enumNumber(extensionContentTypes, extension.contentType);
    const surface = enumNumber(extensionSurfaceTypes, extension.surfaceType);
    if (!content || !surface || (content === 2) !== (surface === 3)) error("combination", `${at}: ترکیب ContentType و SurfaceType پشتیبانی نمی‌شود.`);
    const list = extension.locations ?? (extension.location == null ? [] : [extension.location]);
    if (!Array.isArray(list)) { error("locations", `${at}.locations باید آرایه‌ای از Locationها باشد.`); continue; }
    if ((surface === 2 || surface === 3) && list.length === 0) error("locations", `${at}: Sidebar و ActionLink حداقل یک location لازم دارند.`);
    for (const location of new Set(list)) {
      if (!activeLocations.has(location)) error("location", `${at}: location باید یکی از مقادیر ۱ تا ۹ باشد.`);
      if (surface === 2 && !capacity.detailLocations.includes(location)) error("sidebar-location", `${at}: Sidebar فقط برای detail مجاز است.`);
      if (extension.isActive === false) continue;
      count.set(location, (count.get(location) || 0) + 1);
      if (surface === 2 && sidebarLocations.has(location)) error("sidebar-limit", `${at}: بیش از یک Sidebar در یک detail location.`);
      if (surface === 2) sidebarLocations.add(location);
    }
    const url = safeUrl(extension.endpointUrl);
    if (!url) error("endpoint-url", `${at}: endpointUrl باید URL مطلق HTTP یا HTTPS باشد.`);
    else if (url.protocol !== "https:") warn("endpoint-https", `${at}: در محیط واقعی HTTPS استفاده کن.`);
    if (content === 3 && extension.corsAllowOrigin === "*") error("cors-origin", `${at}: فقط origin دقیق دیدار را برای JSON مجاز کن.`, "json-extension-schema");
    const secret = extension.jwtSecret;
    if (secret != null && typeof secret !== "string") error("launch-secret", `${at}: کلید امضا باید رشته باشد.`, "runtime-token");
    if (typeof secret === "string" && secret.trim() && new TextEncoder().encode(secret).length < launch.minKeyBytes) error("launch-secret", `${at}: کلید صریح کمتر از ۳۲ بایت در زمان launch رد می‌شود.`, "runtime-token");
  }
  for (const [location, total] of count) if (total > capacity.activePerAppLocation) error("location-limit", `در location ${location} بیش از ۳ اکستنشن فعال تنظیم شده است.`);
  if (cfg.secretInFrontend || cfg.logsSecrets || cfg.tokenInLocalStorage) error("credentials", "اعتبارنامه را از frontend، لاگ و localStorage خارج کن.", "security");
  if (cfg.trustsClientEntityIds) error("entity-trust", "query و شناسه‌ها را با claims تأییدشده تطبیق بده.", "runtime-token");
  return { valid: errors.length === 0, errors, warnings, note: "بررسی محلی قواعد شناخته‌شده است. وضعیت نصب و قابلیت‌های محیط را از سرویس مربوط تأیید کن." };
}
