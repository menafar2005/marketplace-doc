---
title: endpoint اکستنشن JSON
section: reference
order: 3
lead: دیدار پس از ثبت فرم مقادیر را به‌عنوان بدنه‌ی خام POST به آدرس اکستنشن می‌فرستد.
method: POST
path: {APP_BASE_URL}/complete-activities
anchor: json-extension
---

```http title="ثبت فرم" sample=request
POST https://app.example/complete-activities?token=APP_LAUNCH_JWT&userId=USER_ID&companyId=BUSINESS_ID&id=RUNTIME_ID&target=extension&location=9&resource=activity&view=list&selectedIds=%5B%22activity-1%22%5D
Content-Type: application/json

{"ResultNote":"متن نتیجه"}
```

## باز شدن فرم {#json-load}

دیدار فرم تعریف‌شده را نمایش می‌دهد. `loadOnOpen` به‌تنهایی قرارداد یک فراخوانی خودکار را تعریف نمی‌کند.

## ثبت فرم {#json-submit}

مقادیر فرم در خود بدنه‌ی JSON هستند. بایت‌های دقیق UTF-8 را با `body_sha256` داخل JWT معتبر تطبیق بده. سپس JSON را parse و ورودی را بررسی کن. [کد نمونه](/tutorial-first-app#full-code)

## فیلدهای درخواست {#json-request-fields}

[پارامترهای اجرا](/api-app-launch#url-params) کنار توکن در query هستند. بدنه حداکثر ۱۰۰ field دارد. key غیرسفید و حداکثر ۱۰۰ کاراکتر و JSON serializeشده حداکثر ۶۵۵۳۶ بایت UTF-8 است.

## قرارداد پاسخ {#json-response}

```json title="موفق" sample=response
{"succeeded":true,"message":"عملیات انجام شد.","data":{}}
```

```json title="ناموفق" sample=response
{"succeeded":false,"message":"ورودی یا context معتبر نیست.","data":null}
```

دیدار `succeeded` را برای نتیجه و `message` را برای پیام می‌خواند. در موفقیت، پیام اختیاری فرم fallback است. فرم فقط در موفقیت و با `closeOnSuccess=true` بسته می‌شود. در شکست یا JSON نامعتبر خطا نمایش داده می‌شود. عملیات تغییردهنده را خودکار retry نکن.

## CORS {#json-cors}

Endpoint پلاگین باید preflight، POST و Content-Type را برای origin دقیق دیدار در همان محیط بپذیرد. دیدار باید پاسخ POST را بخواند. پاسخ redirect یا navigation این قرارداد را کامل نمی‌کند.
