import { notFound } from "next/navigation";
import { site as s, entries, resolve, kinds, safeLink } from "../../model.mjs";
import {
  Header,
  Hero,
  Archive,
  Maze,
  Focus,
  Activity,
  Contact,
} from "./widgets";
import "@fontsource-variable/archivo/standard.css";
import "@fontsource-variable/inter-tight";
import "@fontsource/noto-sans-kr/700.css";
import { Motion, Reading } from "./motion";
import "./style.css";

export function generateStaticParams() {
  return [
    ...s.pages
      .filter((p) => !p.hidden)
      .map((p) => ({ path: p.slug === "home" ? [] : [p.slug] })),
    ...entries().map((e) => ({ path: [e.kind, e.slug] })),
  ];
}
function Label({ text = "" }) {
  const [code, ...rest] = text.split(" / ");
  return (
    <small>
      <b>{code}</b>
      {rest.length ? " / " + rest.join(" / ") : ""}
    </small>
  );
}
export default async function Page({ params }) {
  const { path = [] } = await params;
  const data = entries();
  const page = resolve(s, data, path);
  if (!page) notFound();
  const sections = page.sections?.filter((b) => !b.hidden) ?? [
    {
      ...page,
      kind: "article",
      label: [page.date, page.event, page.category, page.difficulty]
        .filter(Boolean)
        .join(" / "),
      items: page.tags,
    },
  ];
  return (
    <div
      className="portfolio"
      style={Object.fromEntries(
        Object.entries(s.colors).map(([k, v]) => ["--" + k, v]),
      )}
    >
      <title>{page.title + " — " + s.brand}</title>
      <Motion intro={!path.length && sections.find((b) => b.kind === "hero")} />
      <Header current={path[0]} />
      <main>
        {sections.map((b, i) => {
          const Heading = i ? "h2" : "h1";
          const collection = kinds.includes(b.kind);
          const rows = collection
            ? data
                .filter((e) => e.kind === b.kind)
                .map(({ html, ...meta }) => meta)
            : [];
          return (
            <section
              key={i}
              id={"section-" + i}
              className={b.kind}
              style={b.accent ? { "--accent": b.accent } : undefined}
            >
              {b.kind === "hero" ? (
                <Hero
                  block={b}
                  next={i + 1 < sections.length ? "#section-" + (i + 1) : null}
                />
              ) : (
                <>
                  <div className="caption">
                    <Label text={b.label} />
                    {!b.focus && safeLink(b.href) && (
                      <a href={b.href}>
                        {s.more} {collection && rows.length} ↗
                      </a>
                    )}
                  </div>
                  {b.title && <Heading>{b.title}</Heading>}
                  {b.subtitle && <small>{b.subtitle}</small>}
                  {b.cover && (
                    <img className="cover" src={b.cover} alt={b.alt || ""} />
                  )}
                  {b.description &&
                    (b.kind === "text" ? (
                      b.focus ? (
                        <>
                          <div className="profile">
                            <Reading text={b.description} />
                            <div className="orbit">
                              <strong>{s.brand[0]}</strong>
                              {b.skills.map((skill, i) => (
                                <small
                                  key={skill}
                                  style={{
                                    "--angle":
                                      (360 * (i < 6 ? i : i - 6)) /
                                        (i < 6
                                          ? Math.min(6, b.skills.length)
                                          : b.skills.length - 6) +
                                      "deg",
                                  }}
                                >
                                  {skill}
                                </small>
                              ))}
                              {safeLink(b.href) && (
                                <a href={b.href}>More about me ↗</a>
                              )}
                            </div>
                          </div>
                          <Focus items={b.focus} />
                        </>
                      ) : (
                        <Reading text={b.description} />
                      )
                    ) : (
                      <p>{b.description}</p>
                    ))}
                  {b.items?.map((x) => (
                    <span className="tag" key={x}>
                      {x}
                    </span>
                  ))}
                  {b.demo === "maze" && <Maze />}
                  {b.html && (
                    <article dangerouslySetInnerHTML={{ __html: b.html }} />
                  )}
                  {page.kind && (
                    <div className="caption">
                      <a href={"/" + page.kind}>
                        ←{" "}
                        {s.pages.find((p) => p.slug === page.kind)?.title ||
                          page.kind}
                      </a>
                      <a download href={b.markdown}>
                        {s.download} ↓
                      </a>
                    </div>
                  )}
                  {collection && <Archive rows={rows} block={b} />}
                </>
              )}
            </section>
          );
        })}
        {!path.length && (
          <>
            <Activity
              entries={data.map(({ date, kind }) => ({ date, kind }))}
            />
            <blockquote>
              {s.quote && <Reading text={"“" + s.quote + "”"} />}
            </blockquote>
            <Contact />
          </>
        )}
      </main>
      <footer>
        {s.ticker?.length > 0 && (
          <aside>
            {[0, 1].map((i) => (
              <span aria-hidden={i === 1} key={i}>
                {s.ticker.map((x) => (
                  <span key={x}>
                    {x}
                    <b>✦</b>
                  </span>
                ))}
              </span>
            ))}
          </aside>
        )}
        <div className="signature" aria-hidden="true">
          {s.brand}
        </div>
        <div className="closing">
          <h2>{s.footer}</h2>
          <div className="channels">
            {s.links
              .filter((l) => safeLink(l.href))
              .map((l) => (
                <a key={l.href} href={l.href}>
                  {l.href.startsWith("mailto:") && (
                    <svg
                      aria-hidden="true"
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    >
                      <rect x="2" y="4" width="20" height="16" rx="3" />
                      <path d="m3 6 9 7 9-7" />
                    </svg>
                  )}
                  {l.title}
                </a>
              ))}
          </div>
          <div className="shortcuts">
            <a href="/writeups">Writeups</a>
            <a href="/projects">Projects</a>
          </div>
        </div>
        <div className="credits">
          <small>
            © {new Date().getFullYear()} {s.brand}
          </small>
          <span>
            Made with{" "}
            <b aria-label="love">
              ♥
              <svg aria-hidden="true" viewBox="0 0 120 160">
                <path pathLength="1" d="M105 1 68 51 83 46 48 99 67 90 53 121 62 117 60 159 M71 64 47 59 29 71 10 68 M55 116 82 104 95 109" />
              </svg>
            </b>{" "}
            by <strong>{s.brand}</strong>
          </span>
          <a href="#" aria-label="Kembali ke atas">
            ↑
          </a>
        </div>
      </footer>
    </div>
  );
}
