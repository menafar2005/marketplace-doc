---
title: کدهای وضعیت HTTP
section: reference
order: 4
lead: خطای نصب، OAuth و اجرای پلاگین را بر اساس قرارداد همان مسیر بررسی کن.
description: خطای نصب، OAuth و اجرای پلاگین را بر اساس قرارداد همان مسیر بررسی کن.
---

## Envelope خطا {#envelope}

در [درخواست نصب](/installation-authorization#step-4)، پاسخ موفق مستقل است. در شکست ممکن است error.code و traceId در envelope بیایند. code و token را وارد لاگ نکن. خطای OAuth قالب مستقل error و error_description دارد.

## HTTP statusها {#status}

برای نصب، ۴۰۰ یعنی grant، callback یا ورودی نیاز به بررسی دارد. ۴۰۱ یعنی credential یا code معتبر نیست. ۴۰۹ و ۴۱۰ برای code مصرف‌شده یا منقضی‌اند. ۵۰۲ یعنی تکمیل نصب موفق نشده یا timeout شده است.

## کدهای خطا {#codes}

[کدها و رفتار پیشنهادی نصب](/installation-authorization#step-4) و [خطاهای OAuth اختیاری](/installation-authorization#oauth) را بخوان. در خطای JWT یا بدنه‌ی JSON، قبل از هر اثر عملیات را متوقف کن.
