import { documentation, documentSection } from "./docs-catalog.js";
import { normalize, searchDocs } from "./search.js";

const importedPages = documentation.filter((page) => page.raw !== undefined).map((page) => ({
  slug: page.slug, title: page.title, searchText: page.searchText, section: documentSection(page),
  name: normalize(`${page.title} ${page.sidebarTitle} ${page.slug}`), body: normalize(page.searchText),
}));

export function searchSite(query, limit, section) {
  const words = normalize(query).split(/[\s,.;:!?()[\]{}"'«»،؛؟/\\]+/).filter((word) => word.length > 1);
  if (!words.length) return [];
  const imported = [];
  for (const page of importedPages) {
    if (section && section !== page.section) continue;
    const matches = words.map((word) => ({ name: page.name.includes(word), index: page.body.indexOf(word) }));
    const matched = matches.filter(({ name, index }) => name || index >= 0);
    if (!matched.length) continue;
    const score = matched.reduce((sum, hit) => sum + (hit.name ? 9 : 0) + (hit.index >= 0 ? 2 : 0), 0);
    const first = Math.max(0, matched.find(({ index }) => index >= 0)?.index ?? 0);
    const start = Math.max(0, first - 60);
    const snippet = (start ? "…" : "") + page.searchText.slice(start, start + 240) +
      (start + 240 < page.searchText.length ? "…" : "");
    imported.push({ slug: page.slug, page: page.title, heading: page.title, section: page.section, url: `/${page.slug}`, snippet,
      score: matched.length === words.length ? score * 2 : score });
  }
  const marketplace = !section || section === "marketplace"
    ? searchDocs(query, { limit }).map((result) => ({ ...result, section: "marketplace" })) : [];
  return [...marketplace, ...imported].sort((a, b) => b.score - a.score).slice(0, limit);
}
