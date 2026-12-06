---
title: تکمیل نصب
section: reference
group: installation
order: 2
lead: بک‌اند پلاگین کد یک‌بارمصرف نصب را به API Key همان نصب تبدیل می‌کند.
method: POST
path: {MARKETPLACE_BASE_URL}/install/auth/token
anchor: complete-installation
---

پس از بازگشت ادمین به [Callback URL](/api-app-callback)، ابتدا [پارامتر `state`](/state-parameter) را با نشست شروع نصب تطبیق بده. بعد این درخواست را از بک‌اند پلاگین به Marketplace همان محیط بفرست. اعتبار پیش‌فرض کد پنج دقیقه است و بعد از نصب موفق دوباره قابل استفاده نیست.

## هدرهای درخواست {#request-headers}

<!--api-fields:header-->
| نام | نوع | توضیحات |
| --- | --- | --- |
| `Content-Type` | string | الزامی. مقدار `application/x-www-form-urlencoded` را بفرست. |

## پارامترهای بدنه {#request-body}

فیلدهای فرم را URL-encode کن. `client_id` و `client_secret` در همین بدنه ارسال می‌شوند.

<!--api-fields:body-->
| نام | نوع | توضیحات |
| --- | --- | --- |
| `grant_type` | string | الزامی. مقدار ثابت `authorization_code` است. |
| `code` | string | الزامی. کد یک‌بارمصرف دریافتی در Callback URL. حداکثر ۲۰۰ کاراکتر. |
| `redirect_uri` | string | الزامی. همان Callback URL ثبت‌شده در Developer Hub و استفاده‌شده در شروع نصب. حداکثر ۲۰۰۰ کاراکتر. HTTPS لازم است. در توسعه، HTTP روی loopback مجاز است. |
| `client_id` | string | الزامی. Client ID پلاگین از Developer Hub. حداکثر ۲۰۰ کاراکتر. |
| `client_secret` | string | الزامی. Client Secret همان پلاگین از Developer Hub. حداکثر ۲۰۰۰ کاراکتر. |

```http title="تبادل کد نصب" sample=request
POST https://marketplace.example/install/auth/token
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code=INSTALLATION_CODE&redirect_uri=https%3A%2F%2Fapp.example%2Fcallback&client_id=CLIENT_ID&client_secret=CLIENT_SECRET
```

## پاسخ موفق {#response-fields}

فیلدهای پاسخ در ریشهٔ JSON می‌آیند. API Key را به‌صورت امن برای اتصال همان مشتری ذخیره کن و مقدار آن را در لاگ ثبت نکن. [استفاده از API Key نصب](/marketplace-data)

<!--api-fields:response-->
| نام | نوع | توضیحات |
| --- | --- | --- |
| `api_key` | string | کلید API دیدار برای این نصب. |
| `scope` | string | مقدار سازگاری این مسیر، `full api access`. |

```json title="پاسخ موفق" sample=response
{
  "api_key": "<didar-api-key>",
  "scope": "full api access"
}
```

## خطاهای پاسخ {#response-errors}

| وضعیت HTTP | کد خطا | اقدام |
| --- | --- | --- |
| `400` | `INVALID_REDIRECT_URI` | مقدار Callback URL را با تنظیمات و درخواست شروع نصب تطبیق بده. |
| `400` | `UNSUPPORTED_GRANT_TYPE` | مقدار `authorization_code` را بفرست. |
| `400` | `INVALID_TOKEN_REQUEST` | نوع محتوا، فیلدهای فرم و طول آن‌ها را بررسی کن. |
| `401` | `INVALID_CLIENT_CREDENTIALS` | Client ID و Client Secret بک‌اند را با Developer Hub تطبیق بده. |
| `401` | `INSTALLATION_CODE_INVALID` | کد دریافتی و محیط Marketplace را بررسی کن. |
| `409` | `INSTALLATION_CODE_ALREADY_USED` | برای نصب دوباره، کد تازه بگیر. |
| `410` | `INSTALLATION_CODE_EXPIRED` | نصب را دوباره از ابتدا شروع کن. |
| `502` | `DIDAR_INSTALLATION_FAILED` یا `DIDAR_INSTALLATION_TIMEOUT` | وضعیت اتصال را بررسی کن و در صورت نیاز با کد تازه شروع کن. |

پاسخ خطا ممکن است به این شکل باشد.

```json title="خطا · ۴۱۰" sample=response
{
  "succeeded": false,
  "data": null,
  "error": { "code": "INSTALLATION_CODE_EXPIRED", "message": "<message>" },
  "meta": { "traceId": "<trace-id>", "correlationId": null, "timestampUtc": "<UTC>" }
}
```
