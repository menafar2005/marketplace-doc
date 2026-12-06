---
title: URL اکستنشن (launch)
section: reference
order: 2
lead: در شروع اجرای اکستنشن، دیدار یک launchCode یک‌بارمصرف به URL اپ می‌فرستد.
method: GET
path: https://your-app.example.com/didar/launch
anchor: launch
---

```http title="درخواستی که از دیدار می‌رسد" sample=request
GET https://your-app.example.com/didar/launch?launchCode=ONE_TIME_CODE
```

## پارامترهای کوئری

<!--api-fields:query-->
| پارامتر query | توضیح |
| --- | --- |
| `launchCode` | کد یک‌بارمصرف و کوتاه‌عمر این اجرا. آن را با [`/api/v1/runtime/token`](/api-runtime-token) به Runtime Token تبدیل کن. |

**کجا ثبت می‌شود:** فیلد URL در Links، API endpoint در JSON modal و JSON panel، Iframe URL در Custom modal و Custom panel.

## پارامترهای `didar_*` {#url-params}

برای iframe و لینک، دیدار این پارامترها را هم به آدرس اضافه می‌کند:

<!--api-fields:query-->
| پارامتر | توضیح |
| --- | --- |
| `didar_runtime_id` | شناسه‌ی نمونه‌ی اکستنشن (RuntimeId). |
| `didar_location` | محل اجرا؛ همان مقدار [Locationها](/app-extensions#locations). |
| `didar_locale` | زبان فعال دیدار: `fa`، `en` یا `ar`. |
| `didar_entity_id` | در صفحه‌ی جزئیات: شناسه‌ی رکورد. |
| `didar_entity_ids` | در اجرای گروهی روی لیست: شناسه‌ی رکوردهای انتخاب‌شده. |
| `didar_all_selected` | در اجرای گروهی: کاربر همه‌ی نتایج را انتخاب کرده است. |

از `didar_locale` برای نمایش UI به زبان کاربر استفاده کن. بقیه‌ی این مقادیر از query می‌آیند و کاربر می‌تواند عوضشان کند؛ برای هر کاری که روی داده‌ی دیدار انجام می‌شود، شناسه‌ی رکوردها را فقط از Runtime Context بخوان. صفحه‌ی iframe برای ارتباط با خود دیدار (toast، confirm، بستن popup) از [Marketplace SDK](/marketplace-sdk) استفاده می‌کند.

**چه برگردانی:** بسته به نوع اکستنشن:

| نوع | پاسخ |
| --- | --- |
| Links | صفحه‌ی HTML اپ تو |
| Custom modal / Custom panel | صفحه‌ی HTML که داخل iframe دیدار نمایش داده می‌شود |
| JSON modal / JSON panel | پاسخ JSON ([قرارداد اکستنشن JSON](/api-app-json-extension)) |
