---
title: URL صفحه‌ی تنظیمات
section: reference
order: 4
lead: دیدار برای باز کردن تنظیمات، App Launch JWT را به آدرس ثبت‌شده‌ی آن می‌فرستد.
method: GET
path: {APP_BASE_URL}/settings
anchor: settings
---

```http title="باز کردن صفحه‌ی تنظیمات" sample=request
GET https://app.example/settings?token=APP_LAUNCH_JWT&userId=USER_ID&companyId=BUSINESS_ID&id=APP_PUBLIC_ID&target=settings_page
```

<!--api-fields:query-->

| پارامتر | نوع | توضیح |
| --- | --- | --- |
| `token` | string | الزامی. App Launch JWT تازه. |
| `userId` | string | الزامی. با user_id و sub تطبیق بده. |
| `companyId` | string | الزامی. با biz_domain_id تطبیق بده. |
| `id` | string | الزامی. شناسه‌ی عمومی اپ. |
| `target` | string | الزامی. برابر settings_page. |

`runtime_id` باید شناسه‌ی عمومی اپ باشد. Location، entity claims و `selectedIds` برای این مقصد وجود ندارند. برای ExternalLink از Client Secret اپ و برای CustomUI از secret مقصد یا fallback معتبر استفاده کن. [صفحه‌ی تنظیمات](/app-settings) · [اعتبارسنجی JWT](/runtime-token#step-2)
