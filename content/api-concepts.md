---
title: درباره‌ی API
section: reference
order: 1
lead: APIهای مارکت‌پلیس دیدار سه دسته‌اند؛ نصب و توکن، داده‌ی دیدار، و endpointهایی که اپ تو پیاده می‌کند. این صفحه هر سه را معرفی می‌کند و همه‌ی endpointها را یک‌جا فهرست کرده است.
description: دامنه‌ها، دو نوع احراز هویت (credentials اپ و Runtime Token)، scopeها، Runtime Context، envelope پاسخ و فهرست همه‌ی endpointهای مارکت‌پلیس دیدار.
---

## سه دسته endpoint {#groups}

| دسته | چه کسی صدا می‌زند | احراز هویت | مرجع |
| --- | --- | --- | --- |
| **نصب و توکن** | سرور تو ← دیدار / مارکت‌پلیس | Client ID و Client secret در بدنه | [نصب و توکن](/api-auth) |
| **داده‌ی دیدار** (API پروکسی) | سرور تو ← مارکت‌پلیس | `Authorization: Bearer <Runtime Token>` | [اطلاعات پایه](/api-basic)، [معامله](/api-deals)، [پرونده](/api-cases)، [شخص و شرکت](/api-contacts)، [فعالیت و یادداشت](/api-activities) |
| **endpointهای اپ تو** | دیدار ← سرور تو | `code` یا `launchCode` در query | [endpointهای اپ تو](/api-app-endpoints) |

## همه‌ی endpointها {#all}

| Method | URL | کار |
| --- | --- | --- |
| `POST` | `https://app.didar.me/api/MarketplaceInstall/CompleteInstallation` | [تکمیل نصب](/api-complete-installation) |
| `POST` | `https://marketplace.didar.me/api/v1/runtime/token` | [دریافت Runtime Token](/api-runtime-token) |
| `GET` | `/api/v1/proxy/biz-domain/info` | [اطلاعات BizDomain](/api-biz-domain-info) |
| `GET` | `/api/v1/proxy/activity-types` | [انواع فعالیت](/api-activity-types) |
| `GET` | `/api/v1/proxy/lost-reasons` | [دلایل شکست معامله](/api-lost-reasons) |
| `GET` | `/api/v1/proxy/pipelines/deals` | [کاریزهای معامله](/api-pipelines-deals) |
| `GET` | `/api/v1/proxy/pipelines/cases` | [کاریزهای پرونده](/api-pipelines-cases) |
| `GET` | `/api/v1/proxy/pipeline-stages/deals` | [مراحل کاریز معامله](/api-pipeline-stages-deals) |
| `GET` | `/api/v1/proxy/pipeline-stages/cases` | [مراحل کاریز پرونده](/api-pipeline-stages-cases) |
| `GET` | `/api/v1/proxy/labels/deals` | [برچسب‌های معامله](/api-labels-deals) |
| `GET` | `/api/v1/proxy/labels/cases` | [برچسب‌های پرونده](/api-labels-cases) |
| `GET` | `/api/v1/proxy/users` | [کاربران](/api-users) |
| `GET` / `PUT` | `/api/v1/deals/{dealId}` | [دریافت](/api-deal-get) و [ویرایش](/api-deal-update) معامله |
| `GET` / `PUT` | `/api/v1/cases/{caseId}` | [دریافت](/api-case-get) و [ویرایش](/api-case-update) پرونده |
| `GET` / `PUT` | `/api/v1/contacts/persons/{personId}` | [دریافت](/api-person-get) و [ویرایش](/api-person-update) شخص |
| `GET` / `PUT` | `/api/v1/contacts/companies/{companyId}` | [دریافت](/api-company-get) و [ویرایش](/api-company-update) شرکت |
| `POST` | `/api/v1/activities/search` | [جستجوی فعالیت](/api-activity-search) |
| `GET` / `PUT` | `/api/v1/activities/{activityId}` | [دریافت](/api-activity-get) و [ویرایش](/api-activity-update) فعالیت |
| `POST` | `/api/v1/activities` | [ساخت فعالیت](/api-activity-create) |
| `POST` / `PUT` | `/api/v1/notes` و `/api/v1/notes/{noteId}` | [ساخت](/api-note-create) و [ویرایش](/api-note-update) یادداشت |

مسیرهای بدون دامنه روی `https://marketplace.didar.me` هستند.

## قبل از شروع {#basics}

| موضوع | صفحه |
| --- | --- |
| دامنه‌ها، هدرها، احراز هویت و قاعده‌ی بدنه‌ها | [درخواست‌ها](/api-requests) |
| قالب پاسخ موفق و فیلدهای `meta` | [پاسخ‌ها](/api-responses) |
| HTTP statusها و کدهای خطا | [کدهای وضعیت HTTP](/errors) |
| scope لازم برای هر endpoint | [Scopeها و دسترسی‌ها](/scopes) |

> [!NOTE]
> **MCP وصل است؟** ابزار `get_api_spec` مشخصات دقیق هر endpoint را برمی‌گرداند. [اتصال به MCP](/build-with-mcp)
