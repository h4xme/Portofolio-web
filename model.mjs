import { readFileSync, readdirSync } from "node:fs";
import { parse } from "yaml";
import MarkdownIt from "markdown-it";
import site from "./site.json" with { type: "json" };
export { site };
export const kinds = ["writeups", "projects", "achievements"];
const markdown = new MarkdownIt({ html: false });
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
    html: markdown.render(src.slice(match[0].length)),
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
