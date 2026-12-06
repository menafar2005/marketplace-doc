---
title: Callback URL نصب
section: reference
order: 1
lead: دیدار بعد از تأیید نصب، مرورگر ادمین را همراه با کد نصب به Callback URL اپ هدایت می‌کند.
method: GET
path: https://your-app.example.com/didar/callback
anchor: callback
---

```http title="درخواستی که از دیدار می‌رسد" sample=request
GET https://your-app.example.com/didar/callback?code=INSTALLATION_CODE&state=STATE
```

## پارامترهای کوئری

<!--api-fields:query-->
| پارامتر query | توضیح |
| --- | --- |
| `code` | کد نصب. آن را به [`CompleteInstallation`](/api-complete-installation) بفرست. |
| `state` | اگر پیش از فرستادن کاربر به نصب ساخته باشی، همان مقدار برمی‌گردد؛ با session مقایسه کن. |

**کجا ثبت می‌شود:** Developer Hub ← Basic info ← Callback URL.
**چه برگردانی:** این یک redirect مرورگر است؛ پس از تکمیل نصب، یک صفحه‌ی HTML به ادمین نشان بده. [تکمیل نصب](/installation-authorization)
