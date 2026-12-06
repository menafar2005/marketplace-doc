import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import { parse as parseYaml } from "yaml";
import { toHast } from "mdast-util-to-hast";
import { toHtml } from "hast-util-to-html";
import GithubSlugger from "github-slugger";
import { codeTabs } from "../../src/codeblock.js";
import { endpointLayout, requestCode } from "./reference-layout.mjs";
import { parseHttp, requestSamples, samplesFor } from "./samples.mjs";

const sourceOrigin = "https://developers.didar.me";
// Published draft pages still refer to the old Mintlify names for these operations.
const sourceAliases = {
  "untitled-page-12": "Get-Custom-Fields",
  "untitled-page-13": "User-List",
  "untitled-page-14": "Create-Person",
  "untitled-page-17": "Get-Person-By-Mobile",
  "untitled-page-18": "Search-Person",
  "untitled-page-19": "Create-Company",
  "untitled-page-22": "Search-Company",
  "untitled-page-23": "Create-Deal",
  "untitled-page-27": "Search-Deal",
};
const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMdx);
const html = (tagName, properties = {}, children = []) => ({ type: "element", tagName, properties, children });
const text = (value) => ({ type: "text", value });
const nodeText = (node) => node.value ?? node.alt ?? node.children?.map(nodeText).join("") ?? "";
const isJsx = (node) => node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement";
const isExample = (node) => isJsx(node) && (node.name === "RequestExample" || node.name === "ResponseExample");
const columnNames = (node) => node.children[0].children.map((cell) => nodeText(cell).toLowerCase()).join(":");
const blockTypes = new Set(["root", "list", "listItem", "blockquote", "table", "tableRow", "mdxJsxFlowElement"]);

function searchContent(node) {
  if (node.type === "code") return node.lang === "http" ? node.value : "";
  if (node.type.endsWith("Expression")) return "";
  if (node.children) return node.children.map(searchContent).join(blockTypes.has(node.type) ? " " : "");
  return nodeText(node);
}

function field(name, type, status, description) {
  const info = [html("code", { className: ["param-name"], dir: "ltr" }, [text(name)])];
  if (type) info.push(html("span", { className: ["param-type"], dir: "ltr" }, [text(type)]));
  if (status) info.push(html("span", { className: [status === "الزامی" ? "req" : "param-status"] }, [text(status)]));
  return html("div", { className: ["param"] }, [html("div", { className: ["param-head"] }, info),
    html("div", { className: ["param-body"] }, description)]);
}

function codeSample(node) {
  const lang = node.lang || "text";
  const label = node.meta?.replace(/\s+highlight=\{[^}]+\}$/, "") || lang;
  return { label, lang: { shellscript: "bash", postman_json: "json" }[lang] || lang, code: node.value };
}

function renderDocument(body, slug, resolveLink, kind) {
  const ast = parser.parse(body);
  const searchText = searchContent(ast).replace(/\s+/g, " ").trim();
  const toc = [];
  const headings = new GithubSlugger();
  let tabs = 0;

  const disclosure = (label, children, props) => html("details", { className: ["mint-disclosure"], ...props }, [
    html("summary", {}, [text(label)]), html("div", { className: ["mint-disclosure-body"] }, children),
  ]);
  const codeGroup = (children, compact = false) => {
    if (!children.length || children.some((node) => node.type !== "code")) throw new Error("Expected code samples");
    return { type: "raw", value: codeTabs(children.map(codeSample), { compact }) };
  };
  const jsx = (state, node) => {
    const props = Object.fromEntries(node.attributes.map(({ name, value }) => [name, value]));
    if (node.name === "CodeGroup" || isExample(node)) return codeGroup(node.children);
    if (node.name === "Tabs") {
      const name = `mint-tab-${++tabs}`;
      return html("div", { className: ["mint-tabs"] }, node.children.map((tab, i) => {
        const label = tab.attributes.find((attr) => attr.name === "title").value;
        return disclosure(label, state.all(tab), { name, open: i === 0 });
      }));
    }
    const children = state.all(node);
    switch (node.name) {
      case "ParamField":
        return field(props.path, props.type, Object.hasOwn(props, "required") ? "الزامی" : "", children);
      case "Expandable":
      case "Accordion":
        return disclosure(props.title, children);
      case "AccordionGroup":
        return html("div", { className: ["mint-accordions"] }, children);
      case "CardGroup":
        return html("div", { className: ["cards"] }, children);
      case "Card": {
        const content = children.map((child) => {
          const badge = child.children?.[0];
          return child.tagName === "p" && child.children.length === 1 && badge?.properties?.className?.includes("card-badge")
            ? badge : child;
        });
        return html(props.href ? "a" : "div", { className: ["card"], ...(props.href && { href: props.href }) }, [
          html("strong", {}, [text(props.title)]), ...content,
        ]);
      }
      case "Badge":
        return html("span", { className: ["card-badge"] }, children);
      case "McpConnection":
        return { type: "raw", value: "<!--MCP_CONNECTION-->" };
      case "Callout":
      case "Note":
      case "Warning":
        return html("aside", { className: ["callout", node.name === "Note" ? "callout-note" : "callout-warning"] }, [html("div", {}, children)]);
      case "img": {
        const width = /^\{\s*width:\s*"(\d+%)"\s*\}$/.exec(props.style?.value)?.[1];
        return html("img", { src: props.src, alt: props.alt, title: props.title, loading: "lazy",
          ...(width && { style: `width:${width}` }) });
      }
      case "br":
      case "u":
      case "kbd":
        return html(node.name, {}, children);
      default:
        throw new Error(`Unsupported Mintlify component <${node.name}>`);
    }
  };
  const expression = (_state, node) => /^\/\*[\s\S]*\*\/$/.test(node.value.trim()) ? [] : text(`{${node.value}}`);
  const handlers = {
    mdxJsxFlowElement: jsx,
    mdxJsxTextElement: jsx,
    mdxFlowExpression: expression,
    mdxTextExpression: expression,
    mdxjsEsm() { throw new Error("Mintlify JavaScript modules are not rendered"); },
    referenceFields: (state, node) => html("div", { className: ["params"] }, node.children.slice(1).map((row) => {
      const [name, type, status, description] = row.children;
      return field(nodeText(name), nodeText(type), nodeText(status), [html("p", {}, state.all(description))]);
    })),
    code: (_state, node) => /^\s*curl\s/.test(node.value) && ["bash", "shellscript", "sh"].includes(node.lang)
      ? { type: "raw", value: requestCode(samplesFor({ request: node.value })) } : codeGroup([node], true),
    heading(state, node) {
      const label = nodeText(node);
      const id = headings.slug(label);
      if (node.depth <= 3) toc.push({ id, text: label, level: Math.max(2, node.depth) });
      return html(`h${Math.min(6, Math.max(2, node.depth))}`, { id }, state.all(node));
    },
  };
  const reference = { id: slug.split("/").at(-1) };
  if (kind === "api") {
    const route = ast.children.find((node) => node.type === "code" && node.lang === "http" && parseHttp(node.value));
    if (!route) throw new Error("Missing HTTP request line");
    Object.assign(reference, parseHttp(route.value));
    const examples = ast.children.filter(isExample);
    const requests = examples.filter((node) => node.name === "RequestExample").flatMap((node) => node.children);
    const curl = requests.find((node) => /^\s*curl\s/.test(node.value));
    const payloads = requests.filter((node) => node.lang === "json").map(codeSample);
    if (curl) reference.requests = [{ items: samplesFor({ request: curl.value }), payloads }];
    else {
      const formTable = ast.children.find((node) => node.type === "table" && columnNames(node) === "key:type:value");
      const documentedHeaders = ast.children.filter((node) => node.type === "code" && node.lang === "text")
        .map((node) => /^content-type:\s*(\S[^\n]*)/i.exec(node.value)?.[1]).filter(Boolean);
      const headers = documentedHeaders.filter((type) => type !== "multipart/form-data").map((type) => ["Content-Type", type]);
      const form = formTable?.children.slice(1).map((row) => {
        const [name, type, value] = row.children.map(nodeText);
        return { name, value, file: type.toLowerCase() === "file" };
      });
      reference.requests = [{ items: requestSamples({ ...reference, headers, form, body: payloads[0]?.code }), payloads }];
    }
    reference.responses = examples.filter((node) => node.name === "ResponseExample").flatMap((node) => node.children.map(codeSample));
    ast.children = ast.children.filter((node) => node !== route && !isExample(node)).map((node) =>
      node.type === "table" && columnNames(node) === "پارامتر:نوع:وضعیت:توضیح" ? { ...node, type: "referenceFields" } : node);
  } else if (kind === "webhook") {
    const payload = ast.children.find((node) => isJsx(node) && node.name === "CodeGroup" && node.children.every(({ lang }) => lang === "json"));
    if (payload) {
      reference.payloads = payload.children.map(codeSample);
      const previous = ast.children[ast.children.indexOf(payload) - 1];
      if (previous?.type === "heading" && nodeText(previous).includes("نمونه")) {
        reference.payloadAnchor = new GithubSlugger().slug(nodeText(previous));
        reference.payloadTitle = nodeText(previous);
        ast.children = ast.children.filter((node) => node !== previous);
      }
      ast.children = ast.children.filter((node) => node !== payload);
    }
  }
  const tree = toHast(ast, { handlers });
  function localize(node) {
    if (node.properties?.href) node.properties.href = resolveLink(node.properties.href);
    if (node.properties?.src) node.properties.src = resolveLink(node.properties.src);
    if (node.tagName === "table") {
      node.children = node.children.map(localize);
      return html("div", { className: ["table-wrap"] }, [node]);
    }
    if (node.children) node.children = node.children.map(localize);
    return node;
  }
  const details = toHtml(localize(tree), { allowDangerousHtml: true });
  const wide = kind === "api" || !!reference.payloads?.length;
  return { toc, searchText, wide, method: reference.method, html: kind ? endpointLayout({ ...reference, details }) : details };
}

export function buildDidarPages(root) {
  const directory = join(root, "content/didar");
  const assets = join(root, "public/didar-assets");
  const sourceTabs = JSON.parse(readFileSync(join(directory, "docs.json"), "utf8")).navigation.tabs;
  const tab = (name) => sourceTabs.find((item) => item.tab === name);
  const [apiIntro, ...apiReference] = tab("API Reference").groups;
  const sourcePages = readdirSync(directory, { recursive: true }).filter((file) => /\.mdx?$/.test(file)).sort();
  const sections = new Map([["quick-start", { section: "didar-guide", slug: "" }]]);
  const sourceNav = {};
  function group(section, title, pages) {
    const items = pages.map((path) => {
      const slug = section === "n8n" ? path : `${section === "webhook" ? "webhook" : "api"}/${path}`;
      if (sections.has(path)) throw new Error(`Duplicate Mintlify route: ${path}`);
      sections.set(path, { section, slug });
      return slug;
    });
    (sourceNav[section] ??= []).push({ title, items });
  }
  group("didar-guide", "Getting Started", tab("Getting Started").pages);
  group("didar-guide", apiIntro.group, apiIntro.pages);
  for (const { group: title, pages } of apiReference) group("didar-reference", title, pages);
  group("webhook", "Webhook", tab("Webhook").pages);
  group("n8n", "n8n", tab("n8n").pages);
  const sourcePath = (file) => file.replace(/\\/g, "/").replace(/\.mdx?$/, "");
  const unlisted = sourcePages.map(sourcePath).filter((path) => !sections.has(path));
  if (unlisted.length) group("didar-reference", "صفحه‌های خارج از منوی Mintlify", unlisted);
  const assetPaths = new Set(readdirSync(assets, { recursive: true }).map((file) => file.replace(/\\/g, "/")));
  const imported = sourcePages.map((file) => {
    const path = sourcePath(file);
    const { section, slug } = sections.get(path);
    const raw = readFileSync(join(directory, file), "utf8");
    const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(raw);
    const meta = frontmatter ? parseYaml(frontmatter[1]) : {};
    const title = meta.title || path.split("/").at(-1);
    const body = raw.slice(frontmatter?.[0].length ?? 0);
    function resolveLink(value) {
      if (!value || value.startsWith("#")) return value;
      const url = new URL(value, `${sourceOrigin}/${path}`);
      if (url.protocol !== "http:" && url.protocol !== "https:" && url.protocol !== "mailto:") return "";
      if (url.origin !== sourceOrigin) return value;
      const asset = decodeURIComponent(url.pathname.slice(1));
      const sourceSlug = asset.replace(/\.mdx?$/, "").replace(/\/$/, "") || "quick-start";
      const local = sections.get(sourceSlug) ?? sections.get(sourceAliases[sourceSlug]);
      if (assetPaths.has(asset)) return `/didar-assets${url.pathname}${url.search}${url.hash}`;
      if (["marketplace", "build-with-mcp"].includes(sourceSlug)) return value;
      if (local?.slug === "") return `${/\.mdx?$/.test(asset) ? "/index.md" : "/"}${url.search}${url.hash}`;
      if (local) return `/${local.slug}${/\.mdx?$/.test(asset) ? ".md" : ""}${url.search}${url.hash}`;
      return url.href;
    }
    try {
      const kind = section === "didar-reference" && /^[A-Z]+$/.test(meta.tag || "") ? "api"
        : section === "webhook" && path !== "start-webhook" ? "webhook" : slug === "n8n/nodes" ? "nodes" : "";
      const rendered = renderDocument(body, slug, resolveLink, kind);
      return { slug, section, type: kind ? "didar-api" : "didar", title, sidebarTitle: meta.sidebarTitle || title,
        description: meta.description || "", raw, ...rendered };
    } catch (error) {
      throw new Error(`${file}: ${error.message}`, { cause: error });
    }
  });
  return { didarHome: imported.find(({ slug }) => slug === ""), didarPages: imported.filter(({ slug }) => slug), didarNav: sourceNav };
}
