---
title: درخواست‌ها
section: reference
order: 2
lead: قواعد درخواست نصب، OAuth اختیاری و دریافت اجرای پلاگین را در این صفحه ببین.
description: قواعد درخواست نصب، OAuth اختیاری و دریافت اجرای پلاگین را در این صفحه ببین.
---

## دامنه‌ها {#domains}

برای تبادل نصب از آدرس Marketplace همان محیط استفاده کن. آدرس callback و مقصدهای اجرا متعلق به پلاگین تو هستند. آدرس API داده را در [مستندات API دیدار](/api/start-API) یا در api_domain پاسخ OAuthِ محیط آماده بررسی کن.

## احراز هویت {#auth}

در [نصب سازگار](/installation-authorization#step-4) credential را در فرم بفرست. در [OAuth اختیاری](/installation-authorization#oauth) credential داخل Basic است. در URL ورودی اجرا، JWT را در backend پلاگین با کلید مقصد بررسی کن.

## هدرها {#headers}

نصب و token/revoke OAuth با application/x-www-form-urlencoded هستند. درخواست JSON به مقصد پلاگین Content-Type: application/json دارد. پاسخ حساس پلاگین باید no-store و Referrer-Policy: no-referrer داشته باشد.

## بدنه‌ی درخواست {#body}

در JSON، بدنه دقیقاً payload خام است. قبل از parse یا بازسازی، هش بدنه را بررسی کن. قواعد API داده مستقل است. [قرارداد JSON](/api-app-json-extension#json-submit)

## Retry {#retry}

کد نصب مصرف‌شده یا منقضی را دوباره نفرست. عمل تغییردهنده‌ی JSON را هم خودکار retry نکن. اقدام دوباره‌ی کاربر به اجرای تازه نیاز دارد.
