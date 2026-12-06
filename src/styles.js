// CSS سایت: ساختار و جزئیات بصری Claude Platform Docs، با تم رنگی دیدار (سبزآبی) و راست‌چین.
export const css = `
:root{
  --brand:#13b39b;--brand-strong:#0a7a6a;--brand-strong-hover:#075e52;--on-brand:#fff;
  --brand-tint:#f0eee6;--brand-line:#d8d5c8;
  --ink:#141413;--text:#3d3d3a;--muted:#73726c;
  --surface:#faf9f5;--surface-2:#f0eee6;--line:#e8e6dc;--line-strong:#d8d5c8;
  --code-bg:#f0eee6;--code-border:#dedbcf;--code-text:#1f1e1d;--code-tab:#e3e0d3;--code-inline:#0a7a6a;
  --tk-c:#3f7d3a;--tk-s:#a9500f;--tk-k:#1d5fb4;--tk-n:#a9500f;--tk-v:#1d5fb4;
  --warning-bg:#fff7e6;--warning-line:#f1d9a6;--warning-text:#4a3500;
  --danger:#b42318;--method-get:#245ab0;--method-post:#12764b;--method-delete:#be4230;--method-patch:#826000;--method-put:#6c4ca0;
  --font-sans:Vazirmatn,Tahoma,sans-serif;--font-mono:"JetBrains Mono",Vazirmatn,ui-monospace,monospace;
  --font-serif:Vazirmatn,Tahoma,sans-serif;
  --header-h:52px;--sidebar-w:272px;--toc-w:248px;
  color-scheme:light;
}
:root[data-theme="dark"]{
  --brand-strong:#3fd0b6;--brand-strong-hover:#6bddc8;--on-brand:#062b25;
  --brand-tint:#262624;--brand-line:#43423e;
  --ink:#faf9f5;--text:#c2c0b6;--muted:#9c9a92;
  --surface:#1f1e1d;--surface-2:#262624;--line:#33322f;--line-strong:#43423e;
  --code-bg:#262624;--code-border:#3b3a37;--code-text:#e8e6dc;--code-tab:#3a3936;--code-inline:#5fd3be;
  --tk-c:#7fb069;--tk-s:#e8a56c;--tk-k:#79b8ff;--tk-n:#e8a56c;--tk-v:#7cb7ff;
  --warning-bg:#2e2410;--warning-line:#5c4515;--warning-text:#f3d9a0;
  --danger:#f97066;--method-get:#85b8ff;--method-post:#69d39c;--method-delete:#ff816c;--method-patch:#f2ca65;--method-put:#c2a8fa;
  color-scheme:dark;
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-padding-top:calc(var(--header-h) + 16px)}
body{margin:0;background:var(--surface);color:var(--text);font-family:var(--font-sans);font-size:16px;line-height:1.8}
a{color:var(--brand-strong);text-decoration:none}
a:hover{color:var(--brand-strong-hover)}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible,pre:focus-visible{outline:2px solid var(--brand-strong);outline-offset:2px}
h1,h2,h3{color:var(--ink);font-family:var(--font-sans);font-weight:700;margin:0}
code{font-family:var(--font-mono);font-size:.86em;direction:ltr;unicode-bidi:isolate;padding:2px 6px;border-radius:6px;background:var(--code-bg);border:1px solid var(--code-border);color:var(--code-inline)}
.skip{position:absolute;inset-inline-start:-9999px}
.skip:focus{inset-inline-start:16px;top:8px;z-index:50;background:var(--surface);padding:8px 12px;border-radius:10px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}

/* ---------- topbar ---------- */
.topbar{position:sticky;top:0;z-index:30;height:var(--header-h);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;padding:0 20px;background:var(--surface);border-bottom:1px solid var(--line)}
.topbar-start{display:flex;align-items:center}
.brand{display:flex;align-items:center;gap:10px;color:var(--ink)}
.brand:hover{color:var(--ink)}
.wordmark{font-family:var(--font-sans);font-weight:700;font-size:18px;direction:ltr}
.tabs-nav{display:flex;gap:4px}
.tab-link{padding:6px 16px;border-radius:10px;color:var(--muted);font-size:14px;font-weight:500;line-height:1.6}
.tab-link:hover{color:var(--ink)}
.tab-link[aria-current]{background:var(--surface-2);color:var(--ink);font-weight:600}
.topbar-end{display:flex;align-items:center;justify-content:flex-end;gap:8px}
.top-link{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;color:var(--ink);font-size:14px;font-weight:500}
.top-link:hover{color:var(--brand-strong)}
.icon-btn{width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:10px;background:transparent;color:var(--muted);cursor:pointer}
.icon-btn:hover{background:var(--surface-2);color:var(--ink)}
.pill-btn{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border-radius:10px;border:1px solid var(--line-strong);background:var(--surface-2);color:var(--ink);font:inherit;font-size:14px;font-weight:500;cursor:pointer}
.pill-btn:hover{border-color:var(--muted);color:var(--ink)}
.solid-btn{display:inline-flex;align-items:center;justify-content:center;height:36px;padding:0 16px;border-radius:10px;background:var(--ink);color:var(--surface);font-size:14px;font-weight:600}
.solid-btn:hover{background:var(--brand-strong);color:var(--on-brand)}
.solid-btn.lg{height:44px;padding:0 22px;font-size:15px;align-self:flex-start;margin-top:4px}
.mcp-connect{white-space:nowrap}
.mcp-connect:hover{background:color-mix(in srgb,var(--ink) 92%,var(--surface));color:var(--surface)}

/* ---------- layout ---------- */
.layout{display:grid;grid-template-columns:var(--sidebar-w) minmax(0,1fr) var(--toc-w);align-items:start;min-height:calc(100vh - var(--header-h))}
.layout.no-toc{grid-template-columns:var(--sidebar-w) minmax(0,1fr)}
.sidebar{position:sticky;top:var(--header-h);height:calc(100vh - var(--header-h));overflow-y:auto;padding:16px 12px 40px;border-inline-end:1px solid var(--line);font-size:14px;line-height:1.6;scrollbar-width:thin;scrollbar-color:var(--line-strong) transparent}
.sidebar-menu>summary{display:none}
.search-dialog{width:min(640px,calc(100vw - 28px));max-height:80dvh;max-width:none;margin:clamp(16px,12vh,112px) auto auto;padding:18px;border:1px solid var(--line-strong);border-radius:16px;background:var(--surface);color:var(--text);box-shadow:0 22px 72px #0005;overflow:auto;scrollbar-width:thin}
.search-dialog::backdrop{background:#121617a6}
.search-dialog[open]{animation:disclosure-in 150ms ease-out}
.search-dialog-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
.search-dialog-head h2{font-size:18px}
.search-field{display:flex;align-items:center;gap:10px;padding:0 12px;border:1px solid var(--line-strong);border-radius:9px;background:var(--surface-2);color:var(--muted)}
.search-field:focus-within{border-color:var(--brand-strong);box-shadow:0 0 0 1px var(--brand-strong)}
.search-field label{display:flex;align-items:center}
.search-field input{flex:1;min-width:0;padding:10px 0;border:0;background:transparent;color:var(--ink);font:inherit;outline:none}
.search-field input::placeholder{color:var(--muted)}
.search-field kbd{font:12px var(--font-mono);padding:3px 6px;border:1px solid var(--line-strong);border-radius:5px;color:var(--muted)}
.search-results:not(:empty){margin-top:8px}
.search-results a{display:block;padding:9px 10px;border-radius:7px;color:var(--text);font-size:14px;line-height:1.7}
.search-results a:hover,.search-results a:focus-visible{background:var(--surface-2)}
.search-results strong{display:block;color:var(--ink)}
.search-results span{overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.search-status{margin:12px 0 0;font-size:14px;color:var(--muted)}
.nav-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.nav-list a{display:flex;align-items:center;min-height:36px;padding:4px 12px;border-radius:10px;color:var(--text)}
.nav-list a:hover{background:var(--surface-2);color:var(--ink)}
.nav-list a[aria-current]{background:var(--surface-2);color:var(--ink);font-weight:600}
.api-nav-group{margin:4px 0}
.api-nav-group>summary{display:flex;align-items:center;justify-content:space-between;gap:8px;list-style:none;padding:8px 12px;border-radius:8px;color:var(--ink);font-weight:600;cursor:pointer}
.api-nav-group>summary::-webkit-details-marker{display:none}
.api-nav-group>summary:hover{background:var(--surface-2)}
.api-nav-group>summary::after{content:"";flex:none;width:6px;height:6px;border-bottom:1.5px solid var(--muted);border-inline-end:1.5px solid var(--muted);transform:rotate(45deg);margin:0 2px 3px;transition:transform 150ms ease-out}
.api-nav-group[open]>summary::after{transform:rotate(-45deg)}
.api-nav-group .nav-list{margin:2px 10px 6px 0;padding-inline-start:5px;border-inline-start:1px solid var(--line-strong)}
.api-nav-group .nav-list a{justify-content:space-between;gap:6px;padding:5px 8px;font-size:13px}
.api-nav-group .nav-list a[aria-current]{color:var(--brand-strong);background:var(--brand-tint);box-shadow:inset -2px 0 var(--brand)}
.nav-method{flex:none;padding:2px 5px;border-radius:4px;background:color-mix(in srgb,currentColor 10%,transparent);font:700 10px/1.35 var(--font-mono)}
.subnav{display:flex;gap:4px;padding:3px;margin:0 0 12px;border:1px solid var(--line-strong);border-radius:9px}
.subnav a{flex:1;padding:6px 8px;text-align:center;border-radius:6px;color:var(--text);font-size:13px;font-weight:700}
.subnav a:hover{background:var(--surface-2);color:var(--ink)}
.subnav a[aria-current]{background:var(--brand);color:#082923}
.main{min-width:0;padding:40px 48px 0;display:flex;flex-direction:column;min-height:calc(100vh - var(--header-h))}
.doc{width:100%;max-width:832px;margin:0 auto;flex:1}
.doc.wide{max-width:1340px}
.toc{position:sticky;top:var(--header-h);padding:40px 24px;font-size:14px;line-height:1.6;max-height:calc(100vh - var(--header-h));overflow-y:auto}
.toc ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;border-inline-start:1px solid var(--line)}
.toc a{display:block;padding:6px 16px;margin-inline-start:-1px;color:var(--muted);border-inline-start:2px solid transparent}
.toc a:hover{color:var(--ink)}
.toc li.l3 a{padding-inline-start:32px}
.toc a.on{color:var(--ink);font-weight:600;border-inline-start-color:var(--ink)}
.site-footer{display:flex;flex-wrap:wrap;gap:12px 24px;justify-content:space-between;margin-top:72px;padding:24px 0 32px;border-top:1px solid var(--line);color:var(--muted);font-size:13px}

/* ---------- page header ---------- */
.crumb{margin:0 0 8px;font-size:14px;color:var(--muted)}
.title-row{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:12px}
.title-row h1{font-size:40px;line-height:1.5}
.title-row .pill-btn{flex:none;margin-top:6px;height:34px;font-size:13px}
.lead{margin:0 0 28px;font-size:18px;line-height:1.85;color:var(--text)}

/* ---------- prose ---------- */
.prose h2{font-size:28px;line-height:1.6;margin:48px 0 12px}
.prose h3{font-size:21px;line-height:1.6;margin:32px 0 8px}
.prose p{margin:0 0 16px}
.prose a{text-decoration:underline;text-decoration-color:color-mix(in srgb,var(--brand-strong) 45%,transparent);text-underline-offset:3px}
.prose a:hover{text-decoration-color:currentColor}
.prose ul,.prose ol{margin:0 0 16px;padding-inline-start:26px}
.prose li{margin-bottom:6px}
.prose li input[type=checkbox]{margin-inline-end:8px;accent-color:var(--brand-strong)}
.prose strong{color:var(--ink);font-weight:600}
.table-wrap{overflow-x:auto;margin:0 0 24px;border:1px solid var(--line-strong);border-radius:12px}
table{width:100%;border-collapse:collapse;font-size:15px;min-width:480px;line-height:1.7}
th{background:var(--surface-2);text-align:start;color:var(--ink);font-weight:700;white-space:nowrap}
th,td{padding:12px 16px;border-bottom:1px solid var(--line);vertical-align:top}
tr:last-child td{border-bottom:0}
.callout{display:flex;gap:14px;padding:16px 18px;margin:0 0 24px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line-strong);color:var(--text)}
.callout svg{flex:none;margin-top:5px;color:var(--brand-strong)}
.callout>div{min-width:0}
.callout>div>p:last-child{margin-bottom:0}
.callout-warning{background:var(--warning-bg);border-color:var(--warning-line);color:var(--warning-text)}
.callout-warning svg,.callout-warning strong,.callout-warning a{color:var(--warning-text)}
blockquote.prompt{margin:0 0 24px;padding:16px 18px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line-strong);color:var(--ink)}
blockquote.prompt p:last-child{margin:0}
.pager{display:flex;flex-wrap:wrap;gap:16px;margin-top:56px}
.pager a,.pager span{flex:1 1 220px}
.pager a{padding:16px 18px;border:1px solid var(--line-strong);border-radius:12px;color:var(--text)}
.pager a:hover{background:var(--surface-2)}
.pager small{display:block;font-size:13px;color:var(--muted)}
.pager strong{color:var(--ink);font-weight:600}
.pager .next{text-align:end}

/* ---------- code blocks (مثل Claude Platform Docs) ---------- */
.cb{margin:20px 0;border:1px solid var(--code-border);border-radius:12px;background:var(--code-bg);overflow:hidden;direction:ltr;text-align:left}
.cb-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 8px 8px 12px;border-bottom:1px solid var(--code-border)}
.cb-tabs{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;min-width:0}
.cb-tabs::-webkit-scrollbar{display:none}
.cb-tab{flex:none;height:30px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--muted);font-family:var(--font-sans);font-size:14px;font-weight:500;cursor:pointer;white-space:nowrap}
.cb-tab:hover{color:var(--ink)}
.cb-tab[aria-selected=true]{background:var(--code-tab);color:var(--ink);font-weight:700}
.cb-copy{flex:none;width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}
.cb-copy:hover{background:var(--code-tab);color:var(--ink)}
.cb-copy .i-done{display:none}
.cb-copy.copied .i-copy{display:none}
.cb-copy.copied .i-done{display:inline-flex;color:var(--brand-strong)}
.cb-body pre{margin:0;padding:16px 20px;overflow-x:auto;font-family:var(--font-mono);font-size:13.5px;line-height:1.6;color:var(--code-text);tab-size:2}
.cb-body pre[hidden]{display:none}
.cb-body code{background:none;border:0;padding:0;color:inherit;font-size:inherit;direction:ltr;unicode-bidi:normal;white-space:pre}
.tk-c{color:var(--tk-c)}
.tk-s{color:var(--tk-s)}
.tk-k{color:var(--tk-k)}
.tk-kw{color:var(--tk-k)}
.tk-n{color:var(--tk-n)}
.tk-v{color:var(--tk-v);font-weight:700}
.tk-cmd{color:var(--ink);font-weight:700}
.mcp-hints{margin-bottom:4px}
.js .mcp-hints .hint:not(.on){display:none}
.mcp-hints .hint{margin:0;font-size:15px}

/* ---------- api reference ---------- */
.ep-header{margin-bottom:20px}
.ep-header .title-row{margin:0}
.ep-header h1{font-size:clamp(28px,3vw,36px)}
.ep-header .crumb a{color:inherit;text-decoration:underline;text-underline-offset:3px}
.endpoint{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:32px clamp(24px,3vw,48px);align-items:start}
.endpoint-single{grid-template-columns:minmax(0,1fr)}
.endpoint-main{min-width:0}
.endpoint-code{min-width:0;position:sticky;top:calc(var(--header-h) + 16px);max-height:calc(100vh - var(--header-h) - 32px);overflow-y:auto;scrollbar-width:thin;padding:2px 3px}
.ep-example{margin:0 0 14px}
.ep-example:last-child{margin-bottom:0}
.ep-example .cb{margin:0;border-radius:9px}
.ep-example .cb-body pre{max-height:clamp(170px,32vh,400px);overflow:auto;font-size:12.5px;padding:12px 15px;scrollbar-width:thin}
.endpoint .ep-example h2{font-size:14px;line-height:1.5;margin:0 0 8px}
.ep-request{--code-bg:#202831;--code-border:#3b4a57;--code-text:#e3edf3;--code-tab:#374653;--tk-c:#a1bbab;--tk-s:#9ad5b4;--tk-k:#a4caff;--tk-n:#f7c58d;--tk-v:#a4caff}
.ep-request .cb-bar{background:#2b3844}
.ep-request .cb-copy,.ep-request .tk-cmd,.ep-request .cb-caption{color:var(--code-text)}
.ep-request .cb-copy.copied .i-done{color:var(--tk-s)}
.cb-select{color:var(--code-text);background:var(--code-bg);border:1px solid var(--code-border);border-radius:6px;font:inherit;font-size:13px;max-width:calc(100% - 44px);min-height:32px;padding:2px 8px;cursor:pointer}
.ep-request .cb-select{color-scheme:dark}
.request-variant-label{display:block;margin-bottom:8px}
.request-variants{width:100%;padding:5px 10px;border:1px solid var(--line-strong);border-radius:7px;background:var(--surface-2);color:var(--ink);font:inherit;font-size:13px}
.ep-payload .cb{border-color:var(--code-border)}
.cb-caption{padding-inline:7px;color:var(--code-text);font-size:13px;font-weight:600}
.ep-example-links{display:none}
.endpoint h2{font-size:23px;margin:28px 0 10px}
.endpoint h3{font-size:17px;margin:20px 0 8px}
.ep-url{display:flex;align-items:center;gap:10px;min-width:0;min-height:50px;margin-bottom:17px;padding:6px 8px 6px 10px;border-radius:8px;background:var(--surface-2);border:1px solid var(--line-strong);font-family:var(--font-mono)}
.ep-path{flex:1;min-width:0;overflow-wrap:anywhere;background:none;border:0;padding:0;color:var(--ink);font-size:13px;font-weight:600;line-height:1.55}
.ep-path b{color:var(--brand-strong);font-weight:700}
.ep-copy{flex:none;width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}
.ep-copy:hover{background:var(--code-tab);color:var(--ink)}
.ep-copy .i-done{display:none}
.ep-copy.copied .i-copy{display:none}
.ep-copy.copied .i-done{display:inline-flex;color:var(--brand-strong)}
.m{flex:none;padding:3px 8px;border-radius:6px;background:var(--surface);font:700 12px/1.8 var(--font-mono)}
.m-get{color:var(--method-get)}
.m-post{color:var(--method-post)}
.m-put{color:var(--method-put)}
.m-patch{color:var(--method-patch)}
.m-delete{color:var(--method-delete)}
.m-other{color:var(--muted)}
.didar-heading{margin:0 0 4px;font-weight:700;color:var(--ink)}
.ep-facts{margin:16px 0 8px;padding:8px 14px;border-inline-start:2px solid var(--brand);background:var(--surface-2);border-radius:5px;font-size:14px}
.ep-facts p{margin:4px 0;overflow-wrap:anywhere}
.ep-facts strong{margin-inline-end:5px}
.muted{color:var(--muted);font-size:15px}
.params{border-top:1px solid var(--line-strong)}
.param{padding:13px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
.param-head{display:flex;flex-wrap:wrap;align-items:center;gap:5px 10px}
.param-name{background:none;border:0;padding:0;font-size:14px;font-weight:700;color:var(--ink)}
.param-type{font:400 12px var(--font-mono);color:var(--muted)}
.req{padding:0 6px;border-radius:4px;background:var(--surface-2);font-size:11px;font-weight:700;color:var(--danger)}
.param-status{font-size:11px;color:var(--muted)}
.param-body{margin-top:4px;font-size:14px;line-height:1.8}
.param-body p{margin:0 0 8px}
.param-body > :last-child{margin-bottom:0}
.param-body ul{margin:0 0 8px;padding-inline-start:22px}
.param-body li{margin-bottom:2px}
.param-sec{margin:10px 0;padding:10px 14px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2)}
.param-sec-title{margin:0 0 4px;font-weight:700;font-size:13px;color:var(--ink)}
.param-sec p:last-child,.param-sec ul:last-child{margin-bottom:0}
.children{margin-top:9px}
:is(.children,.mint-disclosure)>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:9px;padding:6px 10px;border:1px solid var(--line-strong);border-radius:7px;color:var(--ink);font-size:13px;font-weight:600;transition:background 150ms ease-out,border-color 150ms ease-out}
.children>summary,.param .mint-disclosure>summary{display:inline-flex}
:is(.children,.mint-disclosure)>summary:hover,:is(.children,.mint-disclosure)[open]>summary{background:var(--surface-2)}
:is(.children,.mint-disclosure)>summary::-webkit-details-marker{display:none}
:is(.children,.mint-disclosure)>summary::before{content:"";flex:none;width:6px;height:6px;border-bottom:1.5px solid var(--muted);border-inline-end:1.5px solid var(--muted);transform:rotate(45deg);margin-block-end:3px;transition:transform 150ms ease-out}
:is(.children,.mint-disclosure)[open]>summary::before{transform:rotate(-45deg)}
:is(.children,.mint-disclosure,.api-nav-group)[open]>summary + *{animation:disclosure-in 150ms ease-out}
@keyframes disclosure-in{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.search-dialog[open],:is(.children,.mint-disclosure,.api-nav-group)[open]>summary + *{animation:none}:is(.children,.mint-disclosure)>summary,:is(.children,.mint-disclosure,.api-nav-group)>summary::before,.api-nav-group>summary::after{transition:none}}
.children .when-open{display:none}
.children[open]>summary .when-open{display:inline}
.children[open]>summary .when-closed{display:none}
.children-list{margin-top:9px;padding-inline-start:clamp(8px,2vw,16px);border-inline-start:1px solid var(--line-strong)}
.children-list>.param:last-child{border-bottom:0}
.body-note{padding:9px 0 0}
.prose .api-catalog{list-style:none;padding:0;border-top:1px solid var(--line-strong)}
.api-catalog li{margin:0;border-bottom:1px solid var(--line)}
.api-catalog a{display:flex;align-items:center;gap:12px;padding:13px 6px;text-decoration:none}
.api-catalog a:hover{background:var(--surface-2)}
.api-catalog a > span:last-child{display:grid;gap:4px;min-width:0}
.api-catalog code{width:fit-content;overflow-wrap:anywhere}
a.ext::after{content:"↗";font-size:.8em;margin-inline-start:2px}

/* ---------- home ---------- */
.mcp-card{display:flex;flex-direction:column;gap:12px;padding:24px;margin:0 0 8px;border-radius:16px;background:var(--brand-tint);border:2px solid var(--brand)}
.mcp-card p{margin:0;color:var(--ink)}
.mcp-card .cb{margin:4px 0}
.pill{align-self:flex-start;padding:2px 10px;border-radius:6px;background:var(--brand-strong);color:var(--on-brand);font-size:13px;font-weight:700}
.steps{list-style:none;margin:20px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
.step{padding:22px;border:1px solid var(--line-strong);border-radius:14px;display:flex;flex-direction:column;gap:8px;margin:0}
.step .n{width:34px;height:34px;border-radius:10px;background:var(--brand-tint);color:var(--brand-strong);display:flex;align-items:center;justify-content:center;font-weight:800}
.step h3{font-size:19px;margin:0}
.step p{margin:0;font-size:15px}
.prose .step a{text-decoration:none;font-weight:600;font-size:15px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-top:20px}
.card{display:flex;flex-direction:column;gap:6px;padding:20px;border:1px solid var(--line-strong);border-radius:12px;color:var(--text)}
.card:hover{background:var(--surface-2);color:var(--text)}
.card strong{color:var(--ink);font-size:16px}
.card span{font-size:14px;color:var(--muted)}
.card .card-badge{order:-1;align-self:flex-start;border-radius:6px;padding:2px 9px;background:var(--brand-strong);color:var(--on-brand);font-size:13px;font-weight:700}
.card svg{color:var(--brand-strong)}
.card.featured{border:2px solid var(--brand);background:var(--brand-tint)}
.prose a.card,.prose a.solid-btn{text-decoration:none}
.prose a.solid-btn{color:var(--surface)}
.prose a.solid-btn:hover{color:var(--on-brand)}

/* ---------- responsive ---------- */
@media (max-width:1150px){
  .endpoint{grid-template-columns:minmax(0,1fr)}
  .endpoint-code{position:static;max-height:none;overflow:visible}
  .ep-example-links{display:flex;flex-wrap:wrap;gap:8px 16px;margin:0 0 14px;font-size:13px}
  .endpoint [id]{scroll-margin-top:16px}
}
@media (max-width:1200px){
  .layout{grid-template-columns:var(--sidebar-w) minmax(0,1fr)}
  .toc{display:none}
}
@media (max-width:900px){
  .topbar{grid-template-columns:1fr auto;height:auto;min-height:var(--header-h);padding:8px 16px;row-gap:8px}
  .tabs-nav{grid-column:1 / -1;order:3;overflow-x:auto}
  .top-link,.pill-btn[href]{display:none}
  .layout,.layout.no-toc{display:block}
  .sidebar{position:static;height:auto;border-inline-end:0;border-bottom:1px solid var(--line);padding:12px 16px}
  .sidebar-menu>summary{display:list-item;cursor:pointer;padding:8px 12px;border:1px solid var(--line-strong);border-radius:10px;font-weight:700;color:var(--ink)}
  .sidebar-menu[open]>summary{margin-bottom:12px}
  .main{padding:24px 16px 0;min-height:0}
  .title-row h1{font-size:30px}
  html{scroll-padding-top:100px}
}
@media (max-width:520px){.topbar{padding-inline:12px;column-gap:8px}.brand,.topbar-start{min-width:0}.brand svg{flex:none}.topbar-end{gap:4px}.topbar .icon-btn{width:32px}.wordmark{font-size:15px}.mcp-connect{padding-inline:10px}.tab-link{padding-inline:10px}}
@media print{.topbar,.sidebar,.toc,.cb-copy,#copy-md,.search-dialog{display:none}.layout{display:block}}

/* اسکرین‌شات‌ها و نمودارها */
.prose .shot{display:block;margin:20px 0 24px}
.prose .shot img{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:12px;background:var(--surface-2)}
.prose .shot-cap{display:block;margin-top:8px;font-size:13px;color:var(--muted);text-align:center}
.prose .shot img[src*="/images/flows/"]{max-width:640px;margin:0 auto;background:#fff}
.prose .shot img[src$="/lifecycle.png"]{max-width:100%}

/* Mintlify content uses the project's existing code and parameter styles. */
.mint-doc img{display:block;max-width:100%;height:auto;margin:12px auto;border-radius:8px}
.mint-doc .card p:last-child{margin:0}
.mint-disclosure{margin:8px 0}
.mint-disclosure-body{margin:8px 0 0;padding:0 12px;border-inline-start:1px solid var(--line-strong)}
.mint-disclosure-body > :last-child{margin-bottom:0}
.mint-disclosure-body .param:last-child{border-bottom:0}
.mint-accordions,.mint-tabs{margin:16px 0}
.mint-doc .endpoint-main > h2:first-of-type{margin-top:0}
.mint-doc .endpoint [id]{scroll-margin-top:16px}
`;
