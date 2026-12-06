# Didar Developers · مستندات فنی و MCP دیدار

سایت مستندات فنی دیدار با چهار تب API، Marketplace، Webhook و n8n، به همراه سرور MCP مشترک هر چهار بخش، روی **یک Cloudflare Worker** (`didar-developers-docs`).
این ریپو **تنها منبع** داک است: هر push روی `main` داک را دوباره می‌سازد، یک Worker Version جدید می‌گیرد و deploy می‌شود.

| آدرس | چیست |
| --- | --- |
| `/` و `/<slug>` | سایت داک (HTML، راست‌چین، تم روشن/تیره) |
| `/<slug>.md` | همان صفحه به Markdown |
| `/llms.txt`، `/llms-full.txt` | فهرست و نسخه‌ی کامل برای ابزارهای AI |
| `/mcp` | سرور MCP (Streamable HTTP، بدون احراز هویت) |
| `/version` | commit و زمان build نسخه‌ی در حال اجرا |

## ساختار ریپو

```
content/*.md          صفحه‌های راهنما و مرجع (frontmatter: title, section, order, lead)
content/didar/        نسخهٔ اصلی MDX و ناوبری سایت Mintlify
public/didar-assets/  فایل‌های اصلی تصاویر و مجموعهٔ Postman دیدار
public/images/        تصویر ساختار پلاگین، اسکرین‌شات‌های اکستنشن‌ها و فلوچارت‌ها (Static Assets در Cloudflare)
spec/platform.json    نوع و محل نمایش و قواعد شناخته‌شده‌ی فرم
spec/marketplace-redirects.json  هدایت آدرس‌های قدیمی Marketplace
scripts/build.mjs     content + spec  →  src/generated/content.js
src/                  Worker: سایت، MCP، جستجو، scaffold و validate
```

### منبع محتوا

- محتوای API، Webhook و n8n از [ریپوی متصل به Mintlify](https://github.com/menafar2005/docs/tree/e3c5506366647f247d9c7ebf7764f81d383fa863) وارد شده است. فایل‌های منبع عیناً ذخیره شده‌اند و تبدیل MDX و تطبیق مسیر لینک‌ها در زمان ساخت انجام می‌شود. خروجی سایت برای این صفحات در `src/generated/didar.js` جدا از دادهٔ Marketplace ساخته می‌شود.
- محتوای فنی از بسته‌ی مستندات رسمی Marketplace (zip) گرفته شده و منبع حقیقت است.
- رفتار Developer Hub (ساخت و ویرایش اپ، scopeها، انواع اکستنشن، ظرفیت Locationها، Refresh کردن Client secret، Change to live و حذف) از یوزراستوری‌های پروژه و دیزاین Figma آن گرفته شده است.

### ساختار داک

ساختار و شیوه‌ی توضیح بخش راهنما از داک توسعه‌دهنده‌ی Pipedrive الگو گرفته شده؛ محتوا فقط رفتار واقعی مارکت‌پلیس دیدار است.

- **راهنما:** معرفی (معرفی، ساختار پلاگین، مارکت‌پلیس چطور کار می‌کند) ← شروع ساخت (ساخت اولین پلاگین، MCP، محیط تست) ← Developer Hub (Developer Hub، ثبت پلاگین، Client ID و secret) ← نصب و احراز هویت (تکمیل نصب، state، دریافت App Launch JWT، Scopeها) ← اکستنشن‌ها (مرور، Links، JSON modal، JSON panel، Custom UI، Custom modal، Custom panel، App settings) ← انتشار و امنیت.
- **مدل ذهنی:** سه صفحه‌ی معرفی تصویر کلی را می‌دهند و هر بخش به صفحه‌ی جزئیاتش لینک دارد. «ساخت اولین پلاگین» قدم‌به‌قدم است و شماره‌ی قدم‌هایش مسیر ثبت در پنل، نصب و نمایش را دنبال می‌کند. نمونه‌ی Node.js داخل همان صفحه است.
- **لحن:** هر صفحه اول توضیح می‌دهد موضوع چیست، چرا وجود دارد و کی لازمش داری، بعد سراغ فیلدها و درخواست‌ها می‌رود. اصطلاح «پلاگین» همان App در Developer Hub است.
- **الگوی صفحه‌ی هر قابلیت:** چیست؟ ← کجای دیدار دیده می‌شود ← چطور کار می‌کند ← افزودن در Developer Hub (جدول فیلد) ← نمونه‌ی کد ← بعد از این بخوان.
- **مرجع فنی Marketplace** شامل «نصب و توکن» و «مسیرهای اپ شما» است. «جریان داده بین پلاگین و دیدار» به مستندات API مستقل پیوند دارد.
- **تصویرها:** اسکرین‌شات‌های `public/images/extensions` از صفحه‌ی extensions فایل Figma «avangard» ساخته شده‌اند؛ فقط اکستنشن واقعی است و بقیه‌ی صفحه skeleton شده. برای ساخت دوباره: `python3 scripts/extension-skeleton.py SRC.png OUT.png "x0,y0,x1,y1" [--crop …] [--dim]` (`--dim` برای صفحه‌هایی که اکستنشن modal است) و سپس تبدیل به WebP.
- slugهای قدیمی با 301 به صفحه‌ی جدید می‌روند (`MOVED` در `src/worker.js`).

## ویرایش داک

1. فایل `content/*.md` را تغییر بده.
2. `npm test` (build + تست صفحه‌ها، لینک‌ها، نمونه JSONها و پروتکل MCP).
3. push روی `main`. حدود یک دقیقه بعد نسخه‌ی جدید زنده است؛ `/version` همان commit را نشان می‌دهد.

اجرای محلی: `npm install && npm run dev`.

## Deploy و نسخه‌بندی

**production فقط از شاخه‌ی `main` deploy می‌شود.** `.github/workflows/deploy.yml` روی هر push به `main` اجرا می‌شود (روی PRها فقط تست اجرا می‌شود و شاخه‌های دیگر هرگز deploy نمی‌کنند): `npm ci` ← `npm test` ← `wrangler deploy --tag <sha>`.
هر deploy یک **Version** جدید در Cloudflare است (Workers › didar-developers-docs › Deployments)؛ برای rollback همان‌جا یا `npx wrangler rollback`.

**یک‌بار** در GitHub › Settings › Secrets and variables › Actions این دو secret را بساز:

| Secret | مقدار |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | توکن با دسترسی *Workers Scripts: Edit* |
| `CLOUDFLARE_ACCOUNT_ID` | شناسه‌ی حساب Cloudflare |

## اتصال MCP

```bash
claude mcp add --transport http didar https://<worker-url>/mcp
```

با `list_sections`، `search_docs`، `list_pages` و `get_page` به مستندات چهار بخش دسترسی داری. سرور منابع `didar-docs://<slug>`، پرامپت‌های چهار سناریو و ابزارهای بررسی ساختار پلاگین و فرم JSON را هم ارائه می‌کند. [راهنمای کامل اتصال](content/build-with-mcp.md)
