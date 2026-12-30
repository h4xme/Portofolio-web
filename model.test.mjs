import test from "node:test";
import assert from "node:assert/strict";
import { parse } from "yaml";
import { existsSync, readFileSync } from "node:fs";
import { site as defaults, entries, resolve, safeLink, contactLinks } from "./model.mjs";
const samples = entries();
test("navigation, details and unpublished routes", () => {
  const find = (...path) => resolve(defaults, samples, path);
  assert.equal(find().slug, "home");
  for (const entry of samples) {
    assert.equal(find(entry.kind).sections[0].kind, entry.kind);
    assert.equal(find(entry.kind, entry.slug), entry);
    assert.equal(find(entry.kind, entry.slug, "extra"), undefined);
  }
  assert.equal(find("projects", "linux"), undefined);
  assert.equal(
    resolve({ pages: [{ slug: "home", hidden: true }] }, []),
    undefined,
  );
});
test("link protocols", () => {
  for (const s of ["javascript:alert(1)", "//external", "/\\external"])
    assert.ok(!safeLink(s));
  for (const s of ["https://example.org", "/about", "mailto:hello@example.org"])
    assert.ok(safeLink(s));
});
test("contact links work without email and skip empty or unsafe destinations", () => {
  const profiles = [
    { title: "Instagram", href: "https://www.instagram.com/example/" },
    { title: "LinkedIn", href: "https://www.linkedin.com/in/example/" },
  ];
  assert.deepEqual(contactLinks([
    { title: "Email", href: "mailto:" },
    ...profiles,
    { title: "Empty", href: "" },
    { title: "Unsafe", href: "javascript:alert(1)" },
  ]), profiles);
  const mail = { title: "Email", href: "mailto:hello@example.org?subject=Halo" };
  assert.deepEqual(contactLinks([mail, ...profiles]), [
    { ...mail, email: "hello@example.org" }, ...profiles,
  ]);
});
test("local project and portfolio links lead to published pages or files", () => {
  const sections = defaults.pages.flatMap(p => p.sections);
  for (const { href } of [...sections, ...samples]) {
    if (!href?.startsWith("/")) continue;
    const { pathname } = new URL(href, "https://example.org");
    const path = pathname.split("/").filter(Boolean);
    assert.ok(resolve(defaults, samples, path) || existsSync("public" + pathname), href);
  }
});
test("Markdown entries have unique routes, valid local covers and rendered content", () => {
  const routes = new Set();
  for (const e of samples) {
    assert.ok(!routes.has(e.markdown));
    routes.add(e.markdown);
    assert.ok(e.html.trim(), e.markdown);
    if (e.cover?.startsWith("/"))
      assert.ok(existsSync("public" + e.cover), e.cover);
  }
});
import { maze, explore } from "./maze.mjs";
test("maze path stays on open cells and never wraps rows", () => {
  const { path } = explore(maze);
  assert.equal(path.length, 18);
  assert.equal(path[0], 0);
  assert.equal(path.at(-1), 39);
  for (const [i, n] of path.entries()) {
    assert.notEqual(maze.join("")[n], "#");
    if (i) assert.ok([1, 8].includes(Math.abs(n - path[i - 1])));
  }
  assert.deepEqual(explore(["#S", "E#"]).path, []);
});

import { renderNote } from "./model.mjs";
test("reading links, local images and escaped code", () => {
  const note = renderNote("## A\n## A\n![x](img.png)\n```js\nconst x = '<b>';\n```\n```unknown\n<script>\n```", "writeups");
  assert.deepEqual(note.headings.map(h => h.id), ["bagian-1", "bagian-2"]);
  assert.match(note.html, /id="bagian-2"/);
  assert.match(note.html, /src="\/notes\/writeups\/img.png"/);
  assert.match(note.html, /hljs-keyword/);
  assert.match(note.html, /&lt;script&gt;/);
  assert.equal(note.minutes, 1);
});

test("Pages CMS preserves site settings and matches published collections", () => {
  const cms = parse(readFileSync(".pages.yml", "utf8"));
  assert.equal(cms.settings.content.merge, true);
  assert.equal(cms.media.input, "public/uploads");
  assert.equal(cms.media.output, "/uploads");
  for (const entry of samples) {
    const collection = cms.content.find(c => c.name === entry.kind);
    assert.equal(collection.path, "public/notes/" + entry.kind);
    for (const name of ["title", "date", "body"])
      assert.ok(collection.fields.find(f => f.name === name)?.required);
  }
  const section = resolve(defaults, samples, ["about"]).sections[0];
  assert.equal(section.description, defaults.about.description);
});
