---
title: URL اکستنشن (launch)
section: reference
order: 2
lead: دیدار برای باز کردن Link یا IFrame، GET را با App Launch JWT و زمینه‌ی امضاشده به مقصد پلاگین می‌فرستد.
method: GET
path: {APP_BASE_URL}/launch
anchor: launch
---

```http title="اجرای Link یا IFrame" sample=request
GET https://app.example/launch?token=APP_LAUNCH_JWT&userId=USER_ID&companyId=BUSINESS_ID&id=RUNTIME_ID&target=extension&location=2&resource=deal&view=details&selectedIds=%5B%22deal-1%22%5D
```

## پارامترهای کوئری

<!--api-fields:query-->

| پارامتر | نوع | توضیح |
| --- | --- | --- |
| `token` | string | الزامی. App Launch JWT تازه. |
| `userId` | string | الزامی. کاربر جاری، برابر user_id و sub. |
| `companyId` | string | الزامی. کسب‌وکار، برابر biz_domain_id. |
| `id` | string | الزامی. RuntimeId اکستنشن. |
| `target` | string | الزامی. مقدار extension. |

## پارامترهای رکورد {#url-params}

| پارامتر | مقدار |
| --- | --- |
| `location` | عدد محل اجرا مطابق claim هم‌نام |
| `resource` | deal، person، company، case یا activity مطابق entity_type |
| `view` | details برای ۲، ۴، ۶، ۸. برای بقیه list |
| `selectedIds` | آرایه‌ی JSON از رشته‌ها پس از URL decoding. با entity_id تطبیق بده. |

مقدارهای URL و شناسه‌ی route را با [claims تأییدشده](/runtime-token#step-2) مقایسه کن. HTML پاسخ متعلق به اپ است. دیدار آن را برای toast عملیات نمی‌خواند.
