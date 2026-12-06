import { didarPages } from "./generated/didar.js";
import { normalize, searchDocs } from "./search.js";

const importedPages = didarPages.map(({ slug, title, sidebarTitle, searchText }) => ({
  slug, title, searchText, name: normalize(`${title} ${sidebarTitle} ${slug}`), body: normalize(searchText),
}));

// The site adds Mintlify results here. MCP continues to use its original index.
export function searchSite(query, limit) {
  const words = normalize(query).split(/[\s,.;:!?()[\]{}"'«»،؛؟/\\]+/).filter((word) => word.length > 1);
  const imported = [];
  for (const page of importedPages) {
    const matches = words.map((word) => ({ name: page.name.includes(word), index: page.body.indexOf(word) }));
    const matched = matches.filter(({ name, index }) => name || index >= 0);
    if (!matched.length) continue;
    const score = matched.reduce((sum, hit) => sum + (hit.name ? 9 : 0) + (hit.index >= 0 ? 2 : 0), 0);
    const first = Math.max(0, matched.find(({ index }) => index >= 0)?.index ?? 0);
    const start = Math.max(0, first - 60);
    const snippet = (start ? "…" : "") + page.searchText.slice(start, start + 240) +
      (start + 240 < page.searchText.length ? "…" : "");
    imported.push({ slug: page.slug, page: page.title, heading: page.title, url: `/${page.slug}`, snippet,
      score: matched.length === words.length ? score * 2 : score });
  }
  return [...searchDocs(query, { limit }), ...imported].sort((a, b) => b.score - a.score).slice(0, limit);
}
