---
title: Client ID و Client secret
section: start
order: 14
lead: Client ID و Client secret هویت پلاگین تو را به دیدار ثابت می‌کنند. سرور تو از آن‌ها در نصب یا OAuth استفاده می‌کند و Client secret در شرایط مشخص کلید امضای اجراست.
description: Client ID و Client secret پلاگین دیدار؛ چیست، کجا پیدا کنی، در کدام درخواست‌ها به کار می‌روند، نگه‌داری امن و Refresh کردن Client secret.
---

## Client ID و Client secret چیست؟ {#what}

دیدار باید مطمئن باشد درخواستی که می‌گوید «من پلاگین Meet هستم» واقعاً از سرور سازنده‌ی Meet می‌آید. **Client ID** شناسه‌ی عمومی پلاگین است و گفتنش رازی را فاش نمی‌کند. **Client secret** رمز پلاگین است و فقط سرور تو آن را می‌داند. وقتی سرور تو هر دو را می‌فرستد، دیدار مطمئن می‌شود طرف مقابل واقعاً همان پلاگین است.

این دو را دیدار هنگام ساخت پلاگین در Developer Hub می‌سازد. Client ID هیچ‌وقت عوض نمی‌شود؛ Client secret را هر وقت لازم بود می‌توانی عوض کنی.

## کجا استفاده می‌شوند؟ {#usage}

- در [نصب سازگار](/installation-authorization#step-4)، Client ID و Client secret در فرم درخواست backend هستند.
- در [OAuth اختیاری](/installation-authorization#oauth)، هر دو در HTTP Basic فرستاده می‌شوند.
- در اجرا، Client ID همان audience است. وقتی مقصد secret اختصاصی ندارد، Client secret اپ می‌تواند کلید امضا باشد. [قواعد کلید](/runtime-token#step-2)

## Client ID و Client secret را کجا پیدا کنم؟ {#find}

### پلاگین جدید {#new-apps}

بعد از ثبت اپ، شناسه و secret را از تنظیمات پنل بردار و به secret store سرور منتقل کن.

### پلاگین موجود {#existing-apps}

مقادیر فعلی را در پنل همان اپ و تنظیمات backend بررسی کن. secret را از روی حدس یا به کمک ورودی مرورگر جایگزین نکن.

## نگه‌داری امن {#storing}

Client secret را مثل رمز پایگاه داده نگه دار: در متغیر محیطی یا secret manager سرورت، و فقط جایی که backend به آن نیاز دارد. همه‌ی تمپلیت‌های این داک آن را از متغیر محیطی `DIDAR_CLIENT_SECRET` می‌خوانند.

> [!WARNING]
> Client secret را در کد frontend، مخزن git، URL، log یا analytics قرار نده. هر کسی secret را داشته باشد می‌تواند خودش را جای پلاگین تو جا بزند.

## Client secret را چطور عوض کنم؟ {#refresh}

اگر secret عوض شد، مقدار معتبر تازه را در secret store backend قرار بده و نصب و اجرا را در محیط تست بررسی کن. مقصدهایی که از Client secret به‌عنوان fallback استفاده می‌کنند هم باید با تغییر آن هماهنگ شوند.

## بعد از این بخوان {#read-next}

- [تکمیل نصب](/installation-authorization)
- [App Launch JWT](/runtime-token)
