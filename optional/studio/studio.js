import { defineConfig, defineField as field, defineType } from "sanity";
import { structureTool } from "sanity/structure";
import { codeInput } from "@sanity/code-input";
import { defaults, kinds, safeLink } from "./model.mjs";
import { projectId, dataset } from "./config";

const required = (r) => r.required();
const f = (name, type = "string", options = {}) =>
  field({ name, type, ...options });
const title = f("title", "string", { validation: required });
const array = (name, type) => f(name, "array", { of: [{ type }] });
const choice = (name, list) =>
  f(name, "string", { options: { list }, validation: required });
const color = (name) =>
  f(name, "string", {
    description: "#RRGGBB",
    validation: (r) => r.regex(/^#[0-9a-f]{6}$/i),
  });
const href = f("href", "string", {
  validation: (r) =>
    r.custom(
      (s) => !s || safeLink(s) || "Gunakan /path, https:// atau mailto:",
    ),
});
const image = {
  type: "image",
  fields: [f("alt", "string", { validation: required })],
};
const body = f("body", "array", {
  of: [{ type: "block" }, image, { type: "code" }],
});
const object = (name, fields) => defineType({ name, type: "object", fields });
const site = defineType({
  name: "site",
  title: "Pengaturan website",
  type: "document",
  initialValue: defaults,
  fields: [
    f("brand", "string", { validation: required }),
    f("logo", "image"),
    ...["accent", "background", "ink"].map(color),
    ...["light", "dark", "all", "empty", "download"].map((n) => f(n)),
    {
      ...array("pages", "sitePage"),
      validation: (r) =>
        r.required().custom((p) => {
          if (!p?.some((x) => x.slug === "home" && !x.hidden))
            return "Halaman home harus aktif";
          return (
            new Set(p.map((x) => x.slug)).size === p.length ||
            "Slug halaman harus unik"
          );
        }),
    },
    array("ticker", "string"),
    f("footer"),
    array("links", "siteLink"),
  ],
});
const entry = defineType({
  name: "entry",
  title: "Writeups, Projects & Record",
  type: "document",
  fields: [
    choice("kind", kinds),
    title,
    f("slug", "slug", { options: { source: "title" }, validation: required }),
    f("date", "date", { validation: required }),
    f("category"),
    f("event"),
    f("difficulty"),
    array("tags", "string"),
    f("summary", "text"),
    field({ ...image, name: "cover" }),
    body,
    href,
    f("markdown", "file", { options: { accept: ".md" } }),
  ],
  preview: { select: { title: "title", subtitle: "kind", media: "cover" } },
});
export default defineConfig({
  projectId: projectId || "placeholder",
  dataset,
  basePath: "/studio",
  plugins: [
    codeInput(),
    structureTool({
      structure: (S) =>
        S.list()
          .title("Portfolio")
          .items([
            S.listItem()
              .title("Website")
              .child(S.document().schemaType("site").documentId("site")),
            S.documentTypeListItem("entry"),
          ]),
    }),
  ],
  document: {
    newDocumentOptions: (_, ctx) => _.filter((x) => x.templateId !== "site"),
    actions: (a, c) =>
      c.schemaType === "site"
        ? a.filter((x) =>
            ["publish", "discardChanges", "restore"].includes(x.action),
          )
        : a,
  },
  schema: {
    types: [
      site,
      entry,
      object("siteLink", [title, href]),
      object("sitePage", [
        title,
        f("slug", "string", {
          description: "home = /",
          validation: (r) => r.required().regex(/^(?!studio$)[a-z0-9-]+$/),
        }),
        f("menu", "boolean"),
        f("hidden", "boolean"),
        array("sections", "section"),
      ]),
      object("section", [
        choice("kind", ["hero", "text", ...kinds]),
        title,
        f("label"),
        f("hidden", "boolean"),
        color("accent"),
        f("description", "text"),
        field({ ...image, name: "cover" }),
        href,
        array("greetings", "string"),
        array("items", "string"),
        body,
        f("limit", "number", {
          description: "Kosongkan untuk semua entri dan filter",
          validation: (r) => r.integer().positive(),
        }),
        f("layout", "string", { options: { list: ["rows", "grid"] } }),
      ]),
    ],
  },
});
