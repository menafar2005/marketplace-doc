---
title: Callback URL نصب
section: reference
order: 1
lead: دیدار بعد از تأیید نصب ادمین را با کد نصب و state به Callback URL اپ هدایت می‌کند.
method: GET
path: {APP_BASE_URL}/callback
anchor: callback
---

```http title="Callback نصب" sample=request
GET https://app.example/callback?code=ONE_TIME_CODE&state=STATE_FROM_APP_SESSION
```

## پارامترهای کوئری

<!--api-fields:query-->

| پارامتر | نوع | توضیح |
| --- | --- | --- |
| `code` | string | الزامی. کد opaque نصب، حداکثر ۲۰۰ کاراکتر، پیش‌فرض پنج دقیقه اعتبار و پس از موفقیت یک‌بارمصرف. |
| `state` | string | اگر مقدار غیرخالی فرستاده شود، همان مقدار برمی‌گردد. حداکثر ۲۰۰۰ کاراکتر. پیش از مصرف code با نشست امن آغازکننده تطبیق بده. |

مقدار callback باید دقیقاً با درخواست اولیه و مقدار ثبت‌شده یکی باشد. HTTPS لازم است و فقط loopback توسعه می‌تواند HTTP باشد. fragment و userinfo مجاز نیستند.

[مراحل نصب و تبادل code](/installation-authorization#step-4) · [پارامتر state](/state-parameter)
