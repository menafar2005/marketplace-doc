---
title: تکمیل نصب
section: start
order: 31
lead: نصب وقتی تمام می‌شود که سرور تو کد نصب را برای API Key مبادله کند. این صفحه از تأیید ادمین تا دریافت و نگه‌داری کلید را قدم‌به‌قدم نشان می‌دهد.
description: لینک نصب، رضایت ادمین، callback و state، تبادل کد برای API Key و OAuth اختیاری.
---

## تکمیل نصب چیست؟ {#what}

نصب یعنی ادمین یک BizDomain اجازه می‌دهد پلاگین تو به کسب‌وکارش وصل شود. این اجازه در backend تو با مبادله‌ی یک `code` یک‌بارمصرف به اعتبارنامه‌ی اتصال تبدیل می‌شود.

## قدم ۱: ادمین لینک نصب را باز می‌کند {#step-1}

آدرس شروع نصب را از پنل اپ بردار. پیش از نصب عادی، پلاگین باید Live و امکان نصب آن فعال باشد. نصب اپ خصوصی بیرون از کسب‌وکار مالک به اشتراک‌گذاری هم نیاز دارد. [انتشار](/publishing)

## قدم ۲: ادمین پلاگین را تأیید می‌کند {#step-2}

ادمین وارد دیدار می‌شود، مجوزها و کاربران مجاز را می‌بیند و نصب را تأیید می‌کند. در حالت SelectedUsers فقط کاربرهای انتخاب‌شده از UI و اجرای پلاگین استفاده می‌کنند، حتی اگر کاربر دیگری ادمین باشد.

## قدم ۳: دیدار به Callback URL برمی‌گردد {#step-3}

```http
GET https://app.example/callback?code=<one-time-code>&state=<state>
```

code opaque و اعتبار پیش‌فرض آن پنج دقیقه است. پس از نصب موفق دوباره قابل استفاده نیست. اگر state غیرخالی را همراه شروع نصب فرستاده‌ای، همان مقدار برمی‌گردد. پیش از مبادلهٔ code، [state را با نشست امن آغازکننده](/state-parameter) تطبیق بده. code و state را log نکن.

مقدار callback باید دقیقاً با مقدار ثبت‌شده و درخواست اولیه یکسان باشد. fragment و userinfo مجاز نیستند. HTTPS لازم است و HTTP فقط روی loopback توسعه مجاز است. حداکثر طول state و redirect_uri برابر ۲۰۰۰، code و client_id برابر ۲۰۰، و client_secret برابر ۲۰۰۰ کاراکتر است.

## قدم ۴: سرور تو نصب را کامل می‌کند {#step-4}

```http
POST <MARKETPLACE_BASE_URL>/install/auth/token
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code=<code>&redirect_uri=<encoded-callback>&client_id=<client-id>&client_secret=<client-secret>
```

در مسیر سازگار API Key، Client ID و Client Secret در فرم هستند. فقط بک‌اند پلاگین این درخواست را می‌فرستد. HTTP Basic مربوط به [OAuth اختیاری](#oauth-token) است.

پاسخ موفق بدون envelope است. `full api access` مقدار سازگاری scope همین مسیر است و refresh token صادر نمی‌شود.

```json
{
  "api_key": "<didar-api-key>",
  "scope": "full api access"
}
```

| وضعیت | کد | اقدام |
| --- | --- | --- |
| 401 | `INVALID_CLIENT_CREDENTIALS` | Client ID و Secret بک‌اند را با پنل تطبیق بده. |
| 401 | `INSTALLATION_CODE_INVALID` | مسیر نصب درست و کد دریافتی را بررسی کن. |
| 409 | `INSTALLATION_CODE_ALREADY_USED` | برای نصب دوباره code تازه بگیر. |
| 410 | `INSTALLATION_CODE_EXPIRED` | نصب را دوباره شروع کن. |
| 400 | `INVALID_REDIRECT_URI` | مقدار callback را دقیقاً یکسان کن. |
| 400 | `UNSUPPORTED_GRANT_TYPE` | مقدار `authorization_code` را بفرست. |
| 400 | `INVALID_TOKEN_REQUEST` | فرمت URL-encoded، فیلدهای فرم و حدود آن‌ها را بررسی کن. |
| 502 | `DIDAR_INSTALLATION_FAILED` یا `DIDAR_INSTALLATION_TIMEOUT` | نصب را موفق ثبت نکن. وضعیت اتصال را بررسی کن و در صورت نیاز با code تازه شروع کن. |

خطای این مسیر ممکن است برخلاف پاسخ موفق envelope داشته باشد.

```json
{
  "succeeded": false,
  "data": null,
  "error": {"code":"<code>","message":"<message>"},
  "meta": {"traceId":"<trace-id>","correlationId":null,"timestampUtc":"<UTC>"}
}
```

[جزئیات اندپوینت تکمیل نصب](/api-complete-installation) · [آموزش کامل نصب و نمایش](/tutorial-first-app#step-2)

## قدم ۵: نتیجه را ذخیره کن {#step-5}

سرور تو `api_key` را رمزگذاری و با تفکیک اتصال مشتریان نگه می‌دارد. پاسخ موفق شناسه‌ی کسب‌وکار ندارد. اعتبارنامه را پیش از استفاده به اتصال و حساب تأییدشده‌ی پلاگین وصل کن. از ساختار code یا ورودی خام مرورگر برای تشخیص tenant استفاده نکن. موفقیت را فقط پس از پاسخ معتبر و ثبت امن اعتبارنامه به کاربر نشان بده.

## بعد از نصب {#after}

برای احراز هویت و عملیات داده از API Key نصب یا OAuth محیط استفاده کن. [مستندات API دیدار](/api/start-API) قرارداد درخواست‌ها را توضیح می‌دهد. در نمونهٔ آموزشی عملیات تجاری با داده‌ی آزمایشی نشان داده می‌شود.

### OAuth اختیاری {#oauth}

اختیاری و نیازمند آماده‌بودن integration سمت دیدار در همان محیط است. [مسیر سازگار API Key](#step-4) مستقل است. OAuth برای backend محرمانه است. public client و PKCE جزو این قرارداد نیستند و SPA یا اپ موبایل نباید Client Secret داشته باشد.

#### شروع مرورگری {#authorize}

```http
GET <MARKETPLACE_BASE_URL>/oauth/authorize?response_type=code&client_id=<id>&redirect_uri=<encoded-callback>&state=<state>
```

این درخواست صفحهٔ رضایت را باز می‌کند. پس از تأیید ادمین و دریافت callback، بک‌اند پلاگین [state را بررسی می‌کند](/state-parameter) و code را مبادله می‌کند.

#### تبادل کد {#oauth-token}

```http
POST <MARKETPLACE_BASE_URL>/oauth/token
Authorization: Basic <base64(formEncode(client_id):formEncode(client_secret))>
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code=<code>&redirect_uri=<encoded-callback>
```

اعتبارنامهٔ اپ فقط در HTTP Basic است. هر جزء credential را جداگانه با فرم URL-encoded کد کن، سپس با `:` وصل و به Base64 تبدیل کن.

```javascript
const formEncode = (value) => new URLSearchParams({ v: value }).toString().slice(2);
const pair = [clientId, clientSecret].map(formEncode).join(":");
const authorization = "Basic " + Buffer.from(pair, "utf8").toString("base64");
```

```json
{
  "access_token": "<opaque-access-token>",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "<opaque-refresh-token>",
  "scope": "contacts deals.fullaccess",
  "api_domain": "https://<didar-api-host>"
}
```

scope بالا مثال است. access token را opaque نگه دار. `api_domain` مقصد [API دادهٔ دیدار](/api/start-API) است. مجوز به نصب و سازمان وابسته است و اجازهٔ impersonation ادمین را نمی‌دهد.

#### تمدید {#refresh}

```http
POST <MARKETPLACE_BASE_URL>/oauth/token
Authorization: Basic <app-credentials>
Content-Type: application/x-www-form-urlencoded

grant_type=refresh_token&refresh_token=<latest-refresh-token>
```

access token به‌طور پیش‌فرض ۶۰ دقیقه و refresh token با پنجرهٔ لغزان ۶۰ روز اعتبار دارد. تمدید موفق هر دو توکن را عوض و access قبلی همان نشست را بلافاصله نامعتبر می‌کند. تمدید را برای هر اتصال سری و ذخیرهٔ جفت جدید را اتمیک انجام بده. refresh قبلی قابل استفاده نیست. افزایش scope به رضایت جدید نیاز دارد و گردش فعلی آن حذف و نصب مجدد است.

#### قطع اتصال {#revoke}

```http
POST <MARKETPLACE_BASE_URL>/oauth/revoke
Authorization: Basic <app-credentials>
Content-Type: application/x-www-form-urlencoded

token=<token>&token_type_hint=refresh_token
```

ابطال access فقط همان access را باطل می‌کند. ابطال refresh نصب OAuth را لغو می‌کند. پاسخ موفق `{}` است. توکن ناشناخته یا متعلق به اپ دیگر `200` می‌گیرد و اتصال دیگری را تغییر نمی‌دهد.

#### اعلان حذف نصب OAuth {#uninstall-callback}

```http
DELETE https://app.example/callback
Authorization: Basic <app-credentials>
X-Marketplace-Event-Id: <stable-event-id>
Content-Type: application/json
```

```json
{
  "client_id":"<client-id>",
  "biz_domain_id":"<business-guid>",
  "user_id":"<uninstall-actor-guid>",
  "timestamp":"<UTC>"
}
```

Basic را با اعتبارنامهٔ اپ بررسی کن و event ID ثابت را به‌صورت idempotent پردازش کن. تحویل ممکن است تکرار شود. فقط `2xx` موفق است، مهلت تحویل ده ثانیه است و redirect دنبال نمی‌شود. قطع دسترسی OAuth به نتیجهٔ callback وابسته نیست. این اعلان مختص نصب OAuth است.

#### خطاها {#oauth-errors}

پاسخ‌های OAuth دارای `Cache-Control: no-store` و `Pragma: no-cache` هستند. شکل خطا مستقل است.

```json
{"error":"invalid_grant","error_description":"<description>"}
```

| کد | اقدام |
| --- | --- |
| `invalid_client` | Basic و encoding اعتبارنامهٔ اپ را بررسی کن. |
| `invalid_grant` | از آخرین refresh استفاده کن. برای code یا refresh منقضی/مصرف‌شده جریان رضایت را دوباره شروع کن. |
| `invalid_request` | پارامترها و فرمت درخواست را اصلاح کن. |
| `unsupported_grant_type` | grant را متناسب با تبادل کد یا تمدید بفرست. |
| `temporarily_unavailable` | با `503` آماده‌بودن یکپارچه‌سازی را بررسی کن. با `429` به `Retry-After: 60` احترام بگذار. |

سقف پایهٔ authorize، token و revoke برابر ۶۰ درخواست در دقیقه برای هر IP است.

## تمپلیت کد {#template}

کد callback، state و تبادل فرم را در [کد کامل ساخت اولین پلاگین](/tutorial-first-app#full-code) ببین.


## بعد از این بخوان {#read-next}

- [پارامتر state](/state-parameter)
- [ساخت اولین پلاگین](/tutorial-first-app)
- [مرجع Callback URL](/api-app-callback)
- [دریافت App Launch JWT](/runtime-token)
