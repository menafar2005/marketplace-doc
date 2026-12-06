---
title: ثبت پلاگین
section: start
order: 13
lead: ثبت پلاگین یعنی ساختن شناسنامه‌ی آن در Developer Hub؛ نامش، آدرس نصبش، دسترسی‌هایش و اکستنشن‌هایش. این صفحه فرم ثبت پلاگین را تب‌به‌تب و فیلدبه‌فیلد توضیح می‌دهد: هر فیلد چیست، چه مقداری می‌پذیرد و روی رفتار پلاگین چه اثری دارد.
description: ثبت پلاگین در پنل دیدار، تنظیم callback، مجوز، نوع و محل اکستنشن و صفحه‌ی تنظیمات.
---

## ثبت پلاگین چیست؟ {#what}

در پنل توسعه‌دهنده نام، callback، نوع خصوصی یا عمومی و مقصدهای پلاگین را ثبت کن. Client ID و Client secret را از تنظیمات همان اپ بردار. نام اپ حداکثر ۲۰۰ کاراکتر است.

## فرم ثبت پلاگین {#form}

فرم سه تب دارد: **Basic info**، **OAuth & access scopes** و **App extensions**. پیش از اولین Save فقط Basic info فعال است، چون Client ID و secret و اکستنشن‌ها به پلاگینی وابسته‌اند که هنوز ساخته نشده. بالای صفحه دکمه‌های **Save** و **Cancel** هستند و بعد از ساخت پلاگین، **Change to live** هم اضافه می‌شود.

> [!NOTE]
> ذخیره در این فرم یکجاست: Save داخل مودال اکستنشن‌ها فقط اکستنشن را موقتاً به فهرست اضافه می‌کند. تا Save اصلی بالای صفحه را نزنی، هیچ تغییری در هیچ تبی ذخیره نمی‌شود.

### Basic info {#basic-info}

| فیلد | توضیح |
| --- | --- |
| App name | نام غیرخالی با حداکثر ۲۰۰ کاراکتر. |
| Callback URL | مقصد ثبت‌شده‌ی نصب. HTTPS و بدون fragment یا userinfo. HTTP فقط برای loopback توسعه. |
| App type | خصوصی یا عمومی. نصب خصوصی بیرون از کسب‌وکار مالک به اشتراک‌گذاری نیاز دارد. |

### OAuth & access scopes {#scopes}

در پنل فقط مجوزهای مورد نیاز پلاگین را انتخاب کن. Client ID و Client secret را از همان پنل بردار و secret را فقط در backend نگه دار. آدرس شروع نصب نیز از تنظیمات اپ می‌آید.

### App extensions {#extensions}

جاهایی که پلاگین در دیدار ظاهر می‌شود. شش کارت می‌بینی، یکی برای هر نوع اکستنشن؛ با **Add** هرکدام، مودال همان نوع باز می‌شود. اکستنشن‌های اضافه‌شده در **My added extensions** فهرست می‌شوند و منوی ⋯ هرکدام **Edit extension** و **Delete** دارد. اگر نمی‌دانی کدام نوع را انتخاب کنی: [کدام اکستنشن؟](/app-extensions#choose)

#### Links {#links}

| فیلد | توضیح |
| --- | --- |
| Action name **(الزامی)** | نام گزینه در منوی عملیات؛ حداکثر ۳۰ کاراکتر. |
| Action description | اختیاری؛ حداکثر ۱۵۰ کاراکتر. |
| URL **(الزامی)** | صفحه‌ای روی سایت تو که با App Launch JWT باز می‌شود. |
| Secret مقصد | [کلید امضای مقصد](/runtime-token#step-2) |
| Locations **(الزامی)** | حداقل یک Location. [Locationها](/app-extensions#locations) |

[جزئیات Links](/link-actions)

#### JSON modal {#json-modal}

| فیلد | توضیح |
| --- | --- |
| Action name **(الزامی)** | حداکثر ۳۰ کاراکتر. |
| Action description | اختیاری؛ حداکثر ۱۵۰ کاراکتر. |
| API endpoint **(الزامی)** | endpoint پلاگین تو که ثبت فرم به آن می‌رسد. |
| Secret مقصد | [کلید امضای مقصد](/runtime-token#step-2) |
| JSON schema **(الزامی)** | فایل JSON معتبر که فرم را تعریف می‌کند. [ساختار schema](/json-modals#schema) |
| Locations **(الزامی)** | حداقل یک Location. |

[جزئیات JSON modal](/json-modals)

#### JSON panel {#json-panel}

| فیلد | توضیح |
| --- | --- |
| Panel name **(الزامی)** | حداکثر ۳۰ کاراکتر. |
| Panel description | اختیاری؛ حداکثر ۱۵۰ کاراکتر. |
| API endpoint **(الزامی)** | endpoint پلاگین تو. |
| Secret مقصد | [کلید امضای مقصد](/runtime-token#step-2) |
| JSON data structure **(الزامی)** | فایل JSON معتبر که ساختار پنل را تعریف می‌کند. |
| Panel locations **(الزامی)** | حداقل یکی از Deal details، Person details، Organization details. |

[جزئیات JSON panel](/json-panels)

#### Custom modal {#custom-modal}

| فیلد | توضیح |
| --- | --- |
| Modal name **(الزامی)** | حداکثر ۳۰ کاراکتر. |
| Modal description | اختیاری؛ حداکثر ۱۵۰ کاراکتر. |
| Iframe URL **(الزامی)** | فقط HTTPS. |
| Secret مقصد | [کلید امضای مقصد](/runtime-token#step-2) |
| ID | دیدار می‌سازد؛ فقط‌خواندنی و قابل کپی. |
| Entry points | اختیاری؛ Locationهای منوی عملیات. Location با جایی که کاربر پلاگین را اجرا می‌کند هماهنگ باشد. |

[جزئیات Custom modal](/custom-modals)

#### Custom panel {#custom-panel}

| فیلد | توضیح |
| --- | --- |
| Panel name **(الزامی)** | حداکثر ۳۰ کاراکتر. |
| Panel description | اختیاری؛ حداکثر ۱۵۰ کاراکتر. |
| Iframe URL **(الزامی)** | فقط HTTPS. |
| Secret مقصد | [کلید امضای مقصد](/runtime-token#step-2) |
| Panel locations **(الزامی)** | حداقل یکی از Deal details، Person details، Organization details. |

[جزئیات Custom panel](/custom-panels)

#### App settings {#app-settings}

| فیلد | توضیح |
| --- | --- |
| Type **(الزامی)** | `External link` یا `Custom UI`. |
| URL | برای External link الزامی. |
| Iframe URL | برای Custom UI الزامی؛ فقط HTTPS. |
| Secret مقصد | در Custom UI می‌تواند اختصاصی باشد. ExternalLink از Client secret اپ استفاده می‌کند. |

هر پلاگین فقط یک App settings دارد. [جزئیات App settings](/app-settings)

### پیام‌های خطای فرم {#validation}

اگر Save خطا داد، یکی از این پیام‌ها نشان داده می‌شود و تغییرات در صفحه می‌مانند تا اصلاحشان کنی:

| وقتی | پیام |
| --- | --- |
| فیلد الزامی خالی است | `[Field name] is required.` |
| URL نامعتبر است | `Enter a valid URL.` یا برای Callback URL: `Enter a valid callback URL.` |
| Iframe URL با HTTPS نیست | `Enter a valid HTTPS URL.` |
| نام بیشتر از ۳۰ کاراکتر است | `Name must be 30 characters or fewer.` |
| توضیح بیشتر از ۱۵۰ کاراکتر است | `Description must be 150 characters or fewer.` |
| secret مقصد صریحاً تنظیم شده ولی برای امضا نامعتبر است | secret معتبر با حداقل ۳۲ بایت UTF-8 بگذار. در نبود secret اختصاصی، fallback را در [قواعد امضا](/runtime-token#step-2) بررسی کن. |
| فایل JSON نامعتبر است | `This file isn’t valid JSON. Please upload a valid JSON file.` |

## پلاگین را برای نصب آزمایشی آماده کن {#test}

در محیط آزمایشی تنظیمات را ذخیره کن و برای نصب عادی وضعیت Live و فعال بودن نصب را بررسی کن. [محیط تست](/test-environment)

## بعد از این بخوان {#read-next}

- [Client ID و Client secret](/client-id-and-client-secret)
- [تکمیل نصب](/installation-authorization)
- [مرور اکستنشن‌ها](/app-extensions)
