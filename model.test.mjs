import test from "node:test";
import assert from "node:assert/strict";
import { site as defaults, entries, resolve, safeLink } from "./model.mjs";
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
test("Markdown entries have unique routes, valid local covers and rendered content", async () => {
  const { existsSync } = await import("node:fs");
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
