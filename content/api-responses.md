---
title: پاسخ‌ها
section: reference
order: 3
lead: قالب پاسخ موفق نصب، OAuth و JSON پلاگین جداست.
description: قالب پاسخ موفق نصب، OAuth و JSON پلاگین جداست.
---

## envelope استاندارد {#envelope}

پاسخ خطای مسیر نصب ممکن است envelope با succeeded، data، error و meta داشته باشد. پاسخ موفق نصب و خطای OAuth قالب جدا دارند. [جزئیات خطا](/errors#envelope)

## data در APIهای داده {#data}

قرارداد پاسخ عملیات CRM را در [مرجع API دیدار](/api/start-API) بخوان. در پاسخ فرم JSON خود پلاگین، succeeded تعیین می‌کند عملیات موفق بوده و message در دیدار نمایش داده می‌شود. [پاسخ فرم](/api-app-json-extension#json-response)

## پاسخ OAuth اختیاری {#token}

در [OAuth اختیاری](/installation-authorization#oauth)، پاسخ token مستقل است و access token opaque است. App Launch JWT برای اجرای مقصد است و به credential داده تبدیل نمی‌شود.

## پاسخ تکمیل نصب {#complete-installation}

پاسخ موفق نصب بدون envelope و شامل api_key و scope است. scope سازگاری full api access است و این مسیر refresh token ندارد. [نمونه پاسخ](/installation-authorization#step-4)
