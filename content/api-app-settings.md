---
title: URL صفحه‌ی تنظیمات
section: reference
order: 4
lead: دیدار برای باز کردن صفحهٔ تنظیمات، launchCode را به آدرس ثبت‌شدهٔ آن می‌فرستد.
method: GET
path: https://your-app.example.com/didar/settings
anchor: settings
---

```http title="درخواستی که از دیدار می‌رسد" sample=request
GET https://your-app.example.com/didar/settings?launchCode=ONE_TIME_CODE
```

مثل [URL اکستنشن](/api-app-launch) است؛ فقط `context.target` برابر `settings_page` است و رکوردی ندارد. **کجا ثبت می‌شود:** App settings ← URL (External link) یا Iframe URL (Custom UI). [App settings](/app-settings)
