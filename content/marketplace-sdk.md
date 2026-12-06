---
title: Marketplace SDK
section: start
order: 28
lead: دیدار رابط پلاگین را در IFrame نشان می‌دهد و پلاگین، صفحه و منطق آن را مدیریت می‌کند.
description: نمایش IFrame و بررسی App Launch JWT
---

## SDK چیست و کی لازمش داری؟ {#what}

برای نمایش رابط پلاگین، [روند اجرای Custom modal](/custom-modals#flow) یا [Custom panel](/custom-panels#flow) را دنبال کن.

## تصویر کلی {#how}

دیدار iframe را با GET امضاشده باز می‌کند و HTML پلاگین را نمایش می‌دهد. منطق frontend صفحه را خودت پیاده کن.

## نصب {#install}

برای اجرای IFrame لازم است مقصد HTTPS و backend اعتبارسنجی را آماده کنی.

### تنظیمات client {#config}

origin معتبر دیدار را از همان محیط بررسی کن و هدرهای embedding و نشست را مطابق آن تنظیم کن.

## اولین مثال {#first-example}

[کد GET امضاشده](/tutorial-first-app#full-code) را ببین و قواعد iframe را برای صفحه‌ی خودت اعمال کن.

## نکات امنیتی {#security}

secret را فقط در backend نگه دار و URL کامل اجرا را log نکن. JWT را قبل از ساخت نشست امن بررسی کن.

## چک‌لیست شروع سریع {#checklist}

- [ ] تنظیم iframe برای origin محیط دیدار.
- [ ] اعتبارسنجی امضا و context در backend.
- [ ] URL بدون توکن بعد از ساخت نشست.


## بعد از این بخوان {#read-next}

- [بررسی App Launch JWT](/runtime-token#step-2)
