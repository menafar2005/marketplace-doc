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

function codeSample(node) {
  const lang = node.lang || "text";
  const label = node.meta?.replace(/\s+highlight=\{[^}]+\}$/, "") || lang;
  return { label, lang: { shellscript: "bash", postman_json: "json" }[lang] || lang, code: node.value };
}

function renderDocument(body, slug, resolveLink, reference) {
  const ast = parser.parse(body);
  const searchText = ast.children.map(nodeText).join(" ").replace(/\s+/g, " ");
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
      case "ParamField": {
        const info = [html("code", { className: ["param-name"], dir: "ltr" }, [text(props.path)])];
        if (props.type) info.push(html("span", { className: ["param-type"], dir: "ltr" }, [text(props.type)]));
        if (Object.hasOwn(props, "required")) info.push(html("span", { className: ["req"] }, [text("الزامی")]));
        return html("div", { className: ["param"] }, [html("div", { className: ["param-head"] }, info),
          html("div", { className: ["param-body"] }, children)]);
      }
      case "Expandable":
      case "Accordion":
        return disclosure(props.title, children);
      case "AccordionGroup":
        return html("div", { className: ["mint-accordions"] }, children);
      case "CardGroup":
        return html("div", { className: ["cards"] }, children);
      case "Card":
        return html(props.href ? "a" : "div", { className: ["card"], ...(props.href && { href: props.href }) }, [
          html("strong", {}, [text(props.title)]), ...children,
        ]);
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
    code: (_state, node) => codeGroup([node], true),
    heading(state, node) {
      const label = nodeText(node);
      const id = headings.slug(label);
      if (node.depth <= 3) toc.push({ id, text: label, level: Math.max(2, node.depth) });
      return html(`h${Math.min(6, Math.max(2, node.depth))}`, { id }, state.all(node));
    },
  };
  const examples = reference ? ast.children.filter(isExample) : [];
  if (examples.length) ast.children = ast.children.filter((node) => !isExample(node));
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
  if (!examples.length) return { html: details, toc, searchText };

  const side = examples.map((node) => {
    const request = node.name === "RequestExample";
    const title = request ? "نمونه درخواست" : "نمونه پاسخ";
    return html("div", { className: ["ep-example", request ? "ep-request" : "ep-response"] }, [
      html("h2", {}, [text(title)]), codeGroup(node.children, true),
    ]);
  });
  const aside = html("aside", { className: ["endpoint-code"], ariaLabel: "نمونه‌های درخواست و پاسخ", id: "examples" }, side);
  return { toc, searchText, html: `<article class="endpoint" data-didar="${slug}"><div class="endpoint-main">` +
    `<nav class="ep-example-links"><a href="#examples">نمونه‌های درخواست و پاسخ</a></nav>${details}</div>` +
    toHtml(aside, { allowDangerousHtml: true }) + "</article>" };
}

export function buildDidarPages(root) {
  const directory = join(root, "content/didar");
  const assets = join(root, "public/didar-assets");
  const sourceTabs = JSON.parse(readFileSync(join(directory, "docs.json"), "utf8")).navigation.tabs;
  const tab = (name) => sourceTabs.find((item) => item.tab === name);
  const [apiIntro, ...apiReference] = tab("API Reference").groups;
  const sourcePages = readdirSync(directory, { recursive: true }).filter((file) => /\.mdx?$/.test(file)).sort();
  const sections = new Map();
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
      if (local) return `/${local.slug}${/\.mdx?$/.test(asset) ? ".md" : ""}${url.search}${url.hash}`;
      return url.href;
    }
    try {
      const reference = section === "didar-reference" && /^[A-Z]+$/.test(meta.tag || "");
      const rendered = renderDocument(body, slug, resolveLink, reference);
      return { slug, section, type: reference ? "didar-api" : "didar", title, sidebarTitle: meta.sidebarTitle || title,
        description: meta.description || "", method: reference ? meta.tag : undefined, raw, ...rendered };
    } catch (error) {
      throw new Error(`${file}: ${error.message}`, { cause: error });
    }
  });
  return { didarPages: imported, didarNav: sourceNav };
}
