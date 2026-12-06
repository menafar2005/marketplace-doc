import { escapeHtml } from "./codeblock.js";

const classes = { GET: "m-get", POST: "m-post", PUT: "m-put", PATCH: "m-patch", DELETE: "m-delete" };

export function methodBadge(method, sidebar = false) {
  return `<span class="${sidebar ? "nav-method" : "m"} ${classes[method] || "m-other"}" dir="ltr">${escapeHtml(method)}</span>`;
}
