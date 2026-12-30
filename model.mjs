import { readFileSync, readdirSync } from "node:fs";
import { parse } from "yaml";
import hljs from "highlight.js";
import MarkdownIt from "markdown-it";
import config from "./site.json" with { type: "json" };
export const site = {
  ...config,
  pages: config.pages.map(page => page.slug === "about"
    ? { ...page, sections: page.sections.map(section => ({ ...section, ...config.about })) }
    : page),
};
export const kinds = ["writeups", "projects", "achievements"];
const markdown = new MarkdownIt({
  html: false,
  highlight(code, lang) {
    if (!lang || !hljs.getLanguage(lang)) return "";
    return hljs.highlight(code, { language: lang }).value;
  },
});
const fence = markdown.renderer.rules.fence;
markdown.renderer.rules.fence = (tokens, i, ...args) => {
  const lang = tokens[i].info.trim().split(/\s+/)[0] || "text";
  return `<div class="snippet"><div class="codebar"><small>${markdown.utils.escapeHtml(lang)}</small><button type="button" aria-live="polite">Salin kode</button></div>${fence(tokens, i, ...args)}</div>`;
};
const image = markdown.renderer.rules.image;
markdown.renderer.rules.image = (tokens, i, options, env, renderer) => {
  const token = tokens[i];
  const src = token.attrGet("src");
  if (src && !/^(?:[a-z]+:|[/#])/i.test(src)) {
    token.attrSet("src", "/notes/" + env.kind + "/" + src);
  }
  return image(tokens, i, options, env, renderer);
};

export function renderNote(source, kind) {
  const env = { kind };
  const tokens = markdown.parse(source, env);
  const headings = [];
  let words = 0;
  for (const [i, token] of tokens.entries()) {
    if (token.type === "inline") words += token.content.match(/\S+/g)?.length ?? 0;
    if (token.type !== "heading_open" || !["h2", "h3"].includes(token.tag)) continue;
    const title = tokens[i + 1].content;
    const id = "bagian-" + (headings.length + 1);
    token.attrSet("id", id);
    headings.push({ id, title, level: token.tag });
  }
  return {
    headings,
    minutes: Math.max(1, Math.ceil(words / 200)),
    html: markdown.renderer.render(tokens, markdown.options, env),
  };
}
export function readEntry(kind, file) {
  const path = "/notes/" + kind + "/" + file;
  const src = readFileSync("public" + path, "utf8").replaceAll("\r\n", "\n");
  const match = src.match(/^---\n([\s\S]+?)\n---\n/);
  if (!match || !/^([a-z0-9-]+)\.md$/.test(file))
    throw Error("Periksa nama atau frontmatter " + path);
  const meta = parse(match[1]);
  if (
    typeof meta.title !== "string" ||
    !meta.title.trim() ||
    !/^\d{4}-\d\d-\d\d$/.test(meta.date) ||
    !Number.isFinite(Date.parse(meta.date))
  )
    throw Error("Periksa title atau date " + path);
  return {
    ...meta,
    kind,
    slug: file.slice(0, -3),
    markdown: path,
    ...renderNote(src.slice(match[0].length), kind),
  };
}
export function entries() {
  return kinds
    .flatMap((kind) =>
      readdirSync("public/notes/" + kind)
        .filter((f) => f.endsWith(".md"))
        .map((f) => readEntry(kind, f)),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}
export function resolve(site, entries, path = []) {
  const [slug = "home", id] = path;
  if (path.length > 2) return;
  if (id) return entries.find((e) => e.kind === slug && e.slug === id);
  return site.pages.find((p) => p.slug === slug && !p.hidden);
}
export const safeLink = (s) =>
  typeof s === "string" &&
  /^(https?:\/\/|mailto:|\/(?![\/\\])|#)/i.test(s) &&
  !/[\s\\]/.test(s);

export function contactLinks(links = []) {
  return links.flatMap(({ title, href }) => {
    if (!title?.trim() || !safeLink(href)) return [];
    if (!/^mailto:/i.test(href)) return [{ title, href }];
    const email = href.slice(7).split(/[?#]/, 1)[0];
    return email ? [{ title, href, email }] : [];
  });
}
