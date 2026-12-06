---
title: App Launch JWT
section: start
order: 32
lead: وقتی کاربر اکستنشن یا تنظیمات پلاگین را در دیدار باز می‌کند، دیدار یک JWT کوتاه‌عمر برای همان اجرا می‌سازد. سرور پلاگین با بررسی امضا و اطلاعات توکن تشخیص می‌دهد درخواست برای کدام کاربر، کسب‌وکار و مقصد صادر شده است.
description: نحوه‌ی صدور App Launch JWT در دیدار، ساختار سه‌بخشی توکن و اعتبارسنجی مرحله‌به‌مرحله در پلاگین.
---

## App Launch JWT چیست؟ {#what}

App Launch JWT یک رشته‌ی امضاشده در پارامتر `token` آدرس مقصد پلاگین است. داخل آن اطلاعاتی مثل کاربر فعلی، کسب‌وکار، پلاگین مقصد و زمان انقضا قرار دارد. برای اکستنشنِ متصل به رکورد، محل اجرا و شناسه‌ی رکوردهای انتخاب‌شده هم داخل توکن هستند.

Header و Payload با Base64URL کد می‌شوند و قابل خواندن‌اند. اعتبار اطلاعات فقط پس از بررسی امضا مشخص می‌شود. کلید امضا داخل JWT نیست. این توکن مخصوص اجرای پلاگین است. برای دسترسی به داده‌های CRM از [اعتبارنامه‌ی نصب](/installation-authorization#after) استفاده کن.

## قدم ۱: دیدار برای اجرای پلاگین توکن می‌سازد {#step-1}

1. کاربر وارد دیدار است و یک Link، پنجره، پنل یا صفحه‌ی تنظیمات را باز می‌کند. در عملیات فرم JSON، دیدار هنگام ثبت فرم برای همان درخواست POST توکن تازه می‌سازد.
2. **بک‌اند دیدار** از نشست کاربر، نصبِ فعال و تنظیمات مقصد، اطلاعات اجرا را برمی‌دارد. دیدار بررسی می‌کند کاربر مجاز به اجرای همان پلاگین باشد. برای اکستنشن، Location و رکوردهای انتخاب‌شده هم بخشی از زمینه‌ی اجرا هستند.
3. دیدار Header و Payload را می‌سازد و آن‌ها را با `HS256` و secret مشترک مقصد امضا می‌کند. اگر secret اختصاصی برای مقصد تنظیم نشده باشد، Client Secret اپ کلید امضاست. برای `ExternalLink` صفحه‌ی تنظیمات همیشه Client Secret اپ استفاده می‌شود.
4. دیدار URL ثبت‌شده‌ی پلاگین را با `token` و پارامترهای اجرای همان درخواست آماده می‌کند. مرورگر کاربر برای Link، IFrame و تنظیمات **GET** می‌فرستد. برای ثبت فرم JSON **POST** می‌فرستد. درخواست می‌تواند از مرورگر آمده باشد. اعتماد پلاگین بر پایه‌ی امضا و claims تأییدشده است، نه IP مبدأ یا هدر `Origin`.

```http title="نمونه‌ی درخواست ورودی به پلاگین"
GET https://app.example/launch?token=<APP_LAUNCH_JWT>&userId=11111111-1111-4111-8111-111111111111&companyId=22222222-2222-4222-8222-222222222222&id=44444444-4444-4444-8444-444444444444&target=extension&location=2&resource=deal&view=details&selectedIds=%5B%22deal-42%22%5D
```

`selectedIds` در مثال بالا پس از URL decoding به `["deal-42"]` می‌رسد. این مقدار یک آرایه‌ی JSON است و نباید با جداکردن comma خوانده شود. URL کامل اجرا و توکن را log یا cache نکن.

## JWT از چه بخش‌هایی ساخته شده؟ {#structure}

![سه بخش App Launch JWT به ترتیب Header، Payload و Signature](/images/flows/app-launch-jwt.svg)

در قالب **JWS Compact**، JWT سه بخش دارد که با نقطه از هم جدا می‌شوند. بخش اول JSON مربوط به الگوریتم، بخش دوم JSON مربوط به اجرا و بخش سوم بایت‌های امضای HMAC است. هر سه بخش به صورت Base64URL منتقل می‌شوند. [JWT، RFC 7519](https://www.rfc-editor.org/rfc/rfc7519) · [JWS Compact، RFC 7515](https://www.rfc-editor.org/rfc/rfc7515#section-3.1)

### ۱. Header یا سرآیند {#header}

بخش اول را Base64URL decode و به صورت JSON بخوان. Header الگوریتم و نوع توکن را نشان می‌دهد. سرور پلاگین باید از تنظیمات خودش بداند که فقط `HS256` و `app-launch+jwt` را می‌پذیرد.

```json title="Header دیکدشده"
{
  "alg": "HS256",
  "typ": "app-launch+jwt"
}
```

### ۲. Payload یا اطلاعات اجرا {#payload}

بخش دوم را Base64URL decode و به صورت JSON بخوان. فیلدهای داخل Payload را **claim** می‌نامیم. داده‌های نمونه متعلق به بازکردن Link روی جزئیات یک معامله‌اند.

```json title="Payload دیکدشده"
{
  "iss": "Didar.Marketplace.AppLaunch",
  "aud": "example-plugin",
  "token_use": "app_launch",
  "jti": "launch-example-001",
  "iat": 1735689600,
  "nbf": 1735689600,
  "exp": 1735689900,
  "sub": "11111111-1111-4111-8111-111111111111",
  "user_id": "11111111-1111-4111-8111-111111111111",
  "biz_domain_id": "22222222-2222-4222-8222-222222222222",
  "installation_id": "install-example-01",
  "app_id": "33333333-3333-4333-8333-333333333333",
  "runtime_id": "44444444-4444-4444-8444-444444444444",
  "runtime_target": "extension",
  "location": "2",
  "entity_type": "deal",
  "entity_id": "deal-42"
}
```

| فیلد | به چه دردی می‌خورد؟ |
| --- | --- |
| `iss`، `aud`، `token_use` | صادرکننده‌ی مورد انتظار `Didar.Marketplace.AppLaunch`، Client ID خود پلاگین و کاربرد `app_launch`. |
| `iat`، `nbf`، `exp` | به‌ترتیب زمان صدور، اولین زمان اعتبار و زمان انقضا. هر سه Unix timestamp برحسب ثانیه‌اند. |
| `jti` | شناسه‌ی یکتای اجرا. برای جلوگیری از اجرای دوباره، ثبت و کنترل مصرف آن با پلاگین است. |
| `sub` و `user_id` | شناسه‌ی کاربر که باید برابر باشند. |
| `biz_domain_id` و `installation_id` | کسب‌وکار و نصب مربوط به درخواست. |
| `app_id`، `runtime_id` و `runtime_target` | شناسه‌ی عمومی اپ، شناسه‌ی مقصد و نوع آن. مقصد `extension` یا `settings_page` است. برای تنظیمات، `runtime_id` همان `app_id` است. |
| `location`، `entity_type` و `entity_id` | محل اجرا، نوع رکورد و شناسه‌ی آن. `entity_id` می‌تواند یک رشته یا آرایه‌ی رشته‌ها باشد. این فیلدها برای صفحه‌ی تنظیمات وجود ندارند. |
| `body_sha256` | فقط برای ثبت فرم JSON. هش SHA-256 بایت‌های دقیق بدنه‌ی UTF-8 به‌صورت hex با حروف کوچک. |

### ۳. Signature یا امضا {#signature}

بخش سوم JSON ندارد. Base64URL decode آن، ۳۲ بایت خروجی HMAC را می‌دهد. برای نمایش می‌توان آن بایت‌ها را به hex تبدیل کرد. نتیجه‌ی نمونه:

```text title="Signature دیکدشده به hex"
ae8a0ce0076196ff445f507161742323b3c870f3d890faab1a5a7548ab5254c3
```

دیدار HMAC-SHA-256 را روی **دو بخش کدشده‌ی اصلی**، همراه نقطه‌ی بینشان، با secret مقصد حساب می‌کند و خروجی را Base64URL می‌کند. کتابخانه‌ی اعتبارسنجی سمت پلاگین همان محاسبه را با secret مورد اعتماد تو انجام می‌دهد. برای مقایسه، از رشته‌ی اصلی دریافتی استفاده کن. JSON دیکدشده را برای بررسی امضا دوباره serialize نکن.

```text title="فرمول امضا"
Base64URL(HMAC-SHA-256(secret_UTF8, encodedHeader + "." + encodedPayload))
```

چون HS256 کلید مشترک دارد، امضای معتبر یعنی صادرکننده secret همان مقصد را داشته و محتوای امضاشده دستکاری نشده است. اعتبار این روش به محرمانه‌ماندن کلید در دیدار و بک‌اند پلاگین وابسته است. [HS256، RFC 7518](https://www.rfc-editor.org/rfc/rfc7518#section-3.2)

### چطور هر بخش را برای یادگیری ببینی؟ {#decode}

توکن زیر با داده‌ها و کلید آزمایشی ساخته شده و زمان اعتبارش گذشته است. برای اجرای نمونه، کد را در `inspect-jwt.mjs` ذخیره کن و رشته‌ی نمونه را به‌عنوان آرگومان `node inspect-jwt.mjs` بده.

```text title="JWT نمونه برای Decode"
eyJhbGciOiJIUzI1NiIsInR5cCI6ImFwcC1sYXVuY2grand0In0.eyJpc3MiOiJEaWRhci5NYXJrZXRwbGFjZS5BcHBMYXVuY2giLCJhdWQiOiJleGFtcGxlLXBsdWdpbiIsInRva2VuX3VzZSI6ImFwcF9sYXVuY2giLCJqdGkiOiJsYXVuY2gtZXhhbXBsZS0wMDEiLCJpYXQiOjE3MzU2ODk2MDAsIm5iZiI6MTczNTY4OTYwMCwiZXhwIjoxNzM1Njg5OTAwLCJzdWIiOiIxMTExMTExMS0xMTExLTQxMTEtODExMS0xMTExMTExMTExMTEiLCJ1c2VyX2lkIjoiMTExMTExMTEtMTExMS00MTExLTgxMTEtMTExMTExMTExMTExIiwiYml6X2RvbWFpbl9pZCI6IjIyMjIyMjIyLTIyMjItNDIyMi04MjIyLTIyMjIyMjIyMjIyMiIsImluc3RhbGxhdGlvbl9pZCI6Imluc3RhbGwtZXhhbXBsZS0wMSIsImFwcF9pZCI6IjMzMzMzMzMzLTMzMzMtNDMzMy04MzMzLTMzMzMzMzMzMzMzMyIsInJ1bnRpbWVfaWQiOiI0NDQ0NDQ0NC00NDQ0LTQ0NDQtODQ0NC00NDQ0NDQ0NDQ0NDQiLCJydW50aW1lX3RhcmdldCI6ImV4dGVuc2lvbiIsImxvY2F0aW9uIjoiMiIsImVudGl0eV90eXBlIjoiZGVhbCIsImVudGl0eV9pZCI6ImRlYWwtNDIifQ.rooM4Adhlv9EX1BxYXQjI7PIcPPYkPqrGlp1SKtSVMM
```

```javascript title="فقط مشاهده‌ی سه بخش در Node.js"
import { decodeJwt, decodeProtectedHeader } from "jose";

const jwt = process.argv[2] ?? "";
const parts = jwt.split(".");
if (parts.length !== 3 || parts.some((part) => !part)) {
  throw new Error("Expected a compact JWS");
}
const header = decodeProtectedHeader(jwt);
const payload = decodeJwt(jwt);
const signatureHex = Buffer.from(parts[2], "base64url").toString("hex");

console.log({ header, payload, signatureHex });
```

Decode اطلاعات را قابل خواندن می‌کند. برای درخواست واقعی، پیش از هر تصمیم درباره‌ی هویت یا دسترسی، مراحل بعد را انجام بده. توکن واقعی را برای Decode در وب‌سایت ثالث وارد نکن.

## قدم ۲: درخواست ورودی را در پلاگین اعتبارسنجی کن {#step-2}

### بررسی امضا الزامی است {#verify-signature}

1. در بک‌اند از query آدرس HTTPS، دقیقاً یک مقدار غیرخالی `token` بگیر و آن را از روی دو نقطه به سه قطعهٔ `encodedHeader.encodedPayload.encodedSignature` جدا کن. قالب نامعتبر را رد کن.
2. برای همان route، **همان secret مشترک** را از تنظیمات بک‌اند بخوان که برای اکستنشن در Developer Hub وارد کرده‌ای. اگر مقصد طبق قرارداد secret اختصاصی ندارد، از Client Secret اپ استفاده کن. کلید را از خود توکن انتخاب نکن. بایت‌های دقیق UTF-8 کلید را استفاده کن و مقدار آن را trim، hash یا Base64-decode نکن. کلید اختصاصیِ تنظیم‌شده باید حداقل ۳۲ بایت باشد.
3. **قطعهٔ کدشدهٔ Header، یک نقطه و قطعهٔ کدشدهٔ Payload** را عیناً به هم بچسبان و با همان secret، روی این رشته HMAC-SHA-256 حساب کن. این همان الگوریتم `HS256` است. JSON دیکدشده را برای این محاسبه دوباره serialize نکن.
4. خروجی HMAC را با امضای دریافتی مقایسه کن. برای مقایسهٔ بایتی، قطعهٔ سوم JWT را از Base64URL به بایت تبدیل کن و از مقایسهٔ زمان‌ثابت استفاده کن. **اگر دو امضا برابر باشند، امضای JWT معتبر است. اگر فرق داشته باشند، درخواست را رد کن.** در کد واقعی، با ثابت‌کردن الگوریتم روی `HS256` این کار را به کتابخانه‌ای مثل `jose.jwtVerify` بسپار. [HS256 در RFC 7518](https://www.rfc-editor.org/rfc/rfc7518#section-3.2) · [مستندات jwtVerify](https://github.com/panva/jose/blob/main/docs/jwt/verify/functions/jwtVerify.md)

برای پذیرش توکن در بک‌اند، علاوه بر امضای معتبر، `typ`، `iss`، `aud` و `token_use` را با مقادیر مورد انتظار این راهنما تطبیق بده و اعتبار زمانی را بررسی کن. `iat`، `nbf` و `exp` بر حسب ثانیه‌اند. اعتبار پیش‌فرض و بیشترین عمر قابل تنظیم ۳۰۰ ثانیه است.

### تطبیق مقصد و زمینه بر اساس نیاز پلاگین {#verify-context}

تطبیق تک‌تک پارامترهای زمینه مثل `target` و `selectedIds` با URL، بخش اختیاریِ بررسی زمینه است و برای اثبات صحت امضا لازم نیست. اگر پلاگین از مقدار خاصی برای انتخاب مسیر، مشتری، رکورد یا مجوز استفاده می‌کند، مقدار را از claims تأییدشده بردار و با مقصد یا نوع عملیات مورد انتظار تطبیق بده. اگر همان مقدار را از URL می‌خوانی، باید دقیقاً یک‌بار در URL آمده باشد و با claim بخواند.

| پارامتر در URL | تطبیق با claims تأییدشده |
| --- | --- |
| `userId` | برابر `user_id` و `sub`. |
| `companyId` | برابر `biz_domain_id`. |
| `id` | برابر `runtime_id`. در صفحه‌ی تنظیمات برابر شناسه‌ی عمومی اپ. |
| `target` | برابر `runtime_target`. |
| `location` | برابر `location` امضاشده و Location مجاز مقصد. |
| `resource` | برابر `entity_type`. |
| `view` | `details` برای Locationهای ۲، ۴، ۶ و ۸. `list` برای بقیه. |
| `selectedIds` | خروجی `JSON.parse` بعد از URL decoding. `entity_id` تکی را به آرایه تبدیل کن و سپس شناسه‌ها و ترتیب را دقیق تطبیق بده. |

در جدول، چهار مورد اول مشترک‌اند و چهار مورد آخر مخصوص اکستنشن‌اند. برای عملیات داده، اتصال کسب‌وکار را با نصب تأییدشده تطبیق بده. پیش از اجرای عملیات تغییردهنده، `jti` را تا `exp` اتمیک مصرف کن یا از کلید idempotency استفاده کن. برای ارسال فرم نیز [بدنه‌ی امضاشده](#json-body) را بررسی کن. [Locationهای اکستنشن](/app-extensions#locations) · [راهنمای اعتبارسنجی JWT، RFC 8725](https://www.rfc-editor.org/rfc/rfc8725#section-3)

### بررسی بدنه‌ی امضاشده‌ی JSON {#json-body}

قبل از اینکه middleware بدنه را به JSON تبدیل کند، بایت‌های خام POST را بگیر. بعد از تأیید JWT، SHA-256 همان بایت‌ها را به hex کوچک تبدیل و با `body_sha256` مقایسه کن. اگر claim وجود ندارد یا هش فرق دارد، درخواست را رد کن. وقتی هش درست بود، بدنه را parse کن و نوع فیلدها، مقدارهای الزامی و قواعد عملیات را بسنج. [نمونه‌ی کامل بررسی JWT و هش در Node.js](/tutorial-first-app#full-code)

## قدم ۳: از زمینه‌ی تأییدشده استفاده کن {#step-3}

برای صفحه‌ی خصوصی، بعد از بررسی درخواست یک نشست امن بساز و URL بدون توکن را باز کن. برای عملیات فرم، از رکوردهای تأییدشده و payload اعتبارسنجی‌شده استفاده کن. در عملیات داده، اعتبارنامه را از اتصال تأییدشده‌ی همان کسب‌وکار بردار.

## قدم ۴: انقضا و اجرای بعدی {#step-4}

JWT هر اجرا کوتاه‌عمر است. برای اجرای بعدی، کاربر دوباره از داخل دیدار اقدام می‌کند و توکن تازه می‌گیرد. لغو دسترسی جلوی صدور توکن بعدی را می‌گیرد. توکن صادرشده می‌تواند تا `exp` اعتبار داشته باشد.

## خطاهای اعتبارسنجی {#errors}

در خطای امضا، توکن نامعتبر یا منقضی و context ناسازگار، عملیات انجام نده. اگر اجرا منقضی شده، کاربر می‌تواند دوباره از دیدار اکستنشن را باز کند. دلیل کلی خطا را بدون توکن، secret یا URL کامل اجرا در گزارش ثبت کن.

## تمپلیت کد {#template}

[نمونه‌ی کامل در ساخت اولین پلاگین](/tutorial-first-app#full-code) از `jose` برای اعتبارسنجی امضا استفاده می‌کند و تطبیق URL، بدنه‌ی خام و جلوگیری از اجرای تکراری را کنار هم نشان می‌دهد.

## بعد از این بخوان {#read-next}

- [URL اجرای اکستنشن](/api-app-launch)
- [endpoint اکستنشن JSON](/api-app-json-extension)
- [چک‌لیست امنیت](/security)
