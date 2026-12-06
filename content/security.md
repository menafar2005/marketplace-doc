---
title: چک‌لیست امنیت
section: start
order: 41
lead: پلاگین تو به داده‌ی کسب‌وکارهای دیگر دسترسی دارد؛ معامله‌ها، مشتری‌ها و یادداشت‌هایشان. یک اشتباه امنیتی در پلاگین یعنی داده‌ی مشتری‌های واقعی در خطر است. این صفحه قواعدی را که همیشه باید رعایت شوند، دلیل هرکدام و چک‌لیست پیش از انتشار را یک‌جا آورده است.
description: نگهداری secretها، مرز اعتماد Runtime Context، CORS، session داخل iframe، retry و idempotency و چک‌لیست امنیتی پیش از انتشار پلاگین مارکت‌پلیس دیدار.
---

## چرا امنیت پلاگین مهم است؟ {#why}

اگر Client secret یا اعتبارنامه از backend تو نشت کند، اتصال کسب‌وکار در خطر است. اگر داده‌ی انتخاب‌شده را از query خام بخوانی، برنامه ممکن است کاری را روی رکورد اشتباه انجام دهد. JWT کوتاه‌عمر زمینه را امضا می‌کند. بررسی و حفاظت از داده به عهده‌ی backend توست.

## چه چیزی کجا نگه‌داری شود؟ {#secrets}

| مقدار | کجا | هرگز |
| --- | --- | --- |
| Client secret و secret مقصد | secret store سرور | frontend، git، URL، log |
| API Key و توکن OAuth | backend، رمزگذاری‌شده و جدا برای هر نصب | مرورگر، log، analytics |
| code و state | فقط جریان کوتاه نصب تا مصرف | log، analytics |
| App Launch JWT و URL اجرا | در backend برای اعتبارسنجی همان درخواست | log، analytics یا ذخیره‌ی مرورگر |

## به چه چیزی اعتماد کنی؟ {#trust}

- امضا و فیلدهای JWT را بررسی کن و بعد query را با claims تطبیق بده.
- JWT امضاشده قابل خواندن است. API Key، secret و داده‌ی حساس را داخل آن قرار نده.
- هش بدنه‌ی خام را قبل از parse بررسی کن. required، type و قواعد business را دوباره بررسی کن.
- برای صفحه‌ی خصوصی، پس از ساخت نشست امن، URL بدون توکن را باز کن.

## خطاها را درست مدیریت کن {#errors}

اعتبارنامه و code را در access log و لاگ برنامه redact کن. از کد خطا و شناسه‌ی پیگیریِ بدون داده‌ی حساس استفاده کن. اجرای منقضی یا نامعتبر به اقدام تازه‌ی کاربر نیاز دارد.

## Retry و idempotency {#retry}

عملیات تغییر داده را خودکار retry نکن. `jti` را تا انقضا اتمیک مصرف کن یا سیاست idempotency مناسب اعمال کن. code نصب مصرف‌شده یا منقضی را دوباره نفرست.

## چک‌لیست انتشار {#checklist}

- [ ] HTTPS برای callback و مقصد، و state تصادفی و متصل به نشست.
- [ ] نگه‌داری اعتبارنامه در backend و تفکیک اتصال‌های مشتریان.
- [ ] حذف code، کلید، توکن و URL اجرا از log و analytics.
- [ ] هدرهای `Cache-Control: no-store` و `Referrer-Policy: no-referrer` در پاسخ حساس.
- [ ] تطبیق JWT، raw body hash و replay protection پیش از side effect.
- [ ] CORS برای origin دقیق دیدار و نشست امن مطابق محیط.

## بعد از این بخوان {#read-next}

- [App Launch JWT](/runtime-token)
- [Client ID و Client secret](/client-id-and-client-secret)
- [خطاها](/errors)
