---
title: endpoint اکستنشن JSON
section: reference
order: 3
lead: دیدار رویدادهای بارگذاری و ثبت فرم JSON را به آدرس اکستنشن در Developer Hub می‌فرستد.
method: POST
path: {extensionUrl}
anchor: json-extension
---

برای [JSON modal](/json-modals) و [JSON panel](/json-panels)، دیدار ساختار JSON تو را رندر می‌کند و API endpoint تو را با `POST` و بدنه‌ی JSON صدا می‌زند. فیلد `event` نوع درخواست را مشخص می‌کند.

## بارگذاری (`extension.load`) {#json-load}

اگر `loadOnOpen` در ساختار JSON روشن باشد، دیدار هنگام باز شدن فرم یا نمایش پنل این درخواست را می‌فرستد:

```json title="extension.load" sample=request
{
  "event": "extension.load",
  "runtimeId": "9de20339-d819-481a-a90c-79f66692413d",
  "context": {
    "location": 4,
    "locale": "fa",
    "entityId": "person-id"
  }
}
```

```json title="پاسخ بارگذاری" sample=response
{
  "ok": true,
  "data": {
    "values": {
      "plan": "حرفه‌ای",
      "status": "فعال",
      "subject": "پیگیری قرارداد"
    }
  }
}
```

هر کلید `data.values` همان `key` یک آیتم است: برای فیلدهای ورودی مقدار اولیه و برای آیتم `value` مقداری که نمایش داده می‌شود.

## ثبت فرم (`extension.submit`) {#json-submit}

هنگام ثبت، دیدار مقادیر فرم را با همان `key` هر فیلد در `values` می‌فرستد:

```json title="extension.submit" sample=request
{
  "event": "extension.submit",
  "runtimeId": "9de20339-d819-481a-a90c-79f66692413d",
  "context": {
    "location": 4,
    "locale": "fa",
    "entityId": "person-id"
  },
  "values": {
    "subject": "پیگیری قرارداد",
    "priority": "normal",
    "description": "لطفاً امروز بررسی شود.",
    "confirmed": true
  }
}
```

## فیلدهای درخواست {#json-request-fields}

<!--api-fields:body-->
| فیلد | توضیح |
| --- | --- |
| `event` | `extension.load` یا `extension.submit`. |
| `runtimeId` | شناسه‌ی نمونه‌ی اکستنشن (RuntimeId). |
| `context` | محل و زمینهٔ اجرای اکستنشن در دیدار. |
| `context.location` | محل اجرا؛ همان مقدار [Locationها](/app-extensions#locations). |
| `context.locale` | زبان فعال دیدار: `fa`، `en` یا `ar`. |
| `context.entityId` | در صفحه‌ی جزئیات: شناسه‌ی شخص، شرکت یا معامله. |
| `context.entityIds` | در عملیات گروهی روی فهرست‌ها: شناسه‌ی رکوردهای انتخاب‌شده. |
| `context.allSelected` | در عملیات گروهی: `true` اگر کاربر همه‌ی نتایج را انتخاب کرده باشد. |
| `values` | فقط در `extension.submit`: مقادیر فرم با `key` هر فیلد. |
به وجود همه‌ی فیلدهای `context` تکیه نکن؛ فقط مقدارهای مرتبط با محل جاری را بررسی کن. این بدنه از مرورگر می‌آید؛ `values` را دوباره validate کن و برای کار با داده‌ی دیدار، شناسه‌ی رکوردها را از Runtime Context بخوان.

## قرارداد پاسخ {#json-response}

```json title="ثبت موفق" sample=response
{
  "ok": true,
  "message": "اطلاعات ثبت شد.",
  "close": true
}
```

```json title="خطای اعتبارسنجی" sample=response
{
  "ok": false,
  "message": "بعضی از مقادیر معتبر نیستند.",
  "errors": {
    "subject": "عنوان الزامی است."
  }
}
```

<!--api-fields:response-->
| فیلد | نوع | توضیح |
| --- | --- | --- |
| `ok` | boolean | الزامی. نتیجه‌ی عملیات. |
| `message` | string | پیامی که به کاربر نشان داده می‌شود. |
| `errors` | object | خطای فیلدها: کلید همان `key` فیلد و مقدار پیام خطا؛ دیدار آن را روی کنترل مرتبط نمایش می‌دهد. |
| `close` | boolean | modal پس از پاسخ بسته شود. |
| `data` | object | در `extension.load`: مقدارها در `data.values`. |

دیدار برای سازگاری، پاسخی را هم که داخل envelope با نام `Response` و فیلدهای `Succeeded`، `Data`، `Message`، `Errors` و `Close` باشد می‌پذیرد، ولی قالب ترجیحی همین فیلدهای کوچک انگلیسی بالاست.

## CORS {#json-cors}

درخواست‌های اکستنشن JSON با fetch مرورگر از داخل دیدار فرستاده می‌شوند. endpoint باید HTTPS باشد، `POST` با بدنه‌ی JSON بپذیرد و مبدأهای رسمی دیدار را در سیاست CORS مجاز کند:

```http title="Response headers"
Access-Control-Allow-Origin: https://app.didar.me
Vary: Origin
Access-Control-Allow-Methods: POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
```
