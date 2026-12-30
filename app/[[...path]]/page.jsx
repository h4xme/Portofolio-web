import { cache, Fragment } from "react";
import { notFound } from "next/navigation";
import { site as s, entries, resolve, kinds, safeLink, contactLinks } from "../../model.mjs";
import {
  Reader,
  Header,
  Hero,
  Orbit,
  Archive,
  Maze,
  Focus,
  Activity,
  CopyEmail,
} from "./widgets";
import { Motion, Reading } from "./motion";

const getEntries = cache(entries);
const contacts = contactLinks(s.links);

export async function generateMetadata({ params }) {
  const { path } = await params;
  const page = resolve(s, getEntries(), path);
  if (!page) notFound();
  return {
    title: page.title + " — " + s.brand,
    description: page.summary || page.sections?.[0]?.description,
  };
}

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

const channelIcons = {
  Email: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="3" />
      <path d="m3 6 9 7 9-7" />
    </>
  ),
  Instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".5" />
    </>
  ),
  LinkedIn: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M7.5 10.5v6.75m0-10.5v.25m4 3.5v6.75m0-3.75a2.8 2.8 0 0 1 5.6 0v3.75" strokeWidth="2.2" />
    </>
  ),
};

function Channels({ detailed = false }) {
  return contacts.map(({ title, href, email }) => {
    const external = /^https?:/i.test(href);
    const showAddress = detailed && email;
    return (
      <Fragment key={href}>
        {showAddress && <strong>{email}</strong>}
        <a
          href={href}
          className={email ? "email" : undefined}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
        >
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          >
            {channelIcons[email ? "Email" : title] ?? <path d="M6 18 18 6M7 6h11v11" />}
          </svg>
          {showAddress ? "Kirim email ↗" : title}
        </a>
        {showAddress && <CopyEmail email={email} />}
      </Fragment>
    );
  });
}

function Illustration({ kind }) {
  return (
    <svg
      className="illustration"
      aria-hidden="true"
      viewBox="-150 -90 300 180"
      fill="none"
    >
      <path
        stroke="var(--muted)"
        d="M-148-83h10m-5-5v10M138-83h10m-5-5v10M-148 83h10m-5-5v10M138 83h10m-5-5v10"
      />
      {kind === "writeups" &&
        Array.from({ length: 33 }, (_, i) => (
          <path
            key={i}
            stroke={`color-mix(in srgb, var(--mint) ${i * 3}%, var(--accent))`}
            d={`M-139 ${i - 16} C-87 ${100 - 6 * i} -69 ${-199 + 9 * i} 0 0 S87 ${6 * i - 100} 139 ${16 - i}`}
          />
        ))}
      {kind === "projects" &&
        Array.from({ length: 21 }, (_, i) => (
          <rect
            key={i}
            x="-76"
            y="-76"
            width="152"
            height="152"
            rx="5"
            stroke={`color-mix(in srgb, var(--mint) ${i * 5}%, var(--accent))`}
            transform={`translate(0 ${38 - i * 3.8}) scale(1 .42) rotate(${i * 4.5 - 45})`}
          />
        ))}
      {kind === "achievements" && (
        <>
          {Array.from({ length: 30 }, (_, i) => (
            <ellipse
              key={i}
              rx="83"
              ry="32"
              transform={`rotate(${i * 6})`}
              stroke={i % 3 ? "var(--accent)" : "var(--mint)"}
            />
          ))}
          <path fill="var(--mint)" d="M0-22Q2-2 22 0Q2 2 0 22Q-2 2-22 0Q-2-2 0-22" />
        </>
      )}
    </svg>
  );
}

export default async function Page({ params }) {
  const { path = [] } = await params;
  const data = getEntries();
  const page = resolve(s, data, path);
  if (!page) notFound();
  const posts = data.filter(e => e.kind === "writeups");
  const index = posts.indexOf(page);
  const adjacent = [posts[index + 1], posts[index - 1]];
  const related = posts.filter(e => e !== page && !adjacent.includes(e) &&
    (e.category === page.category || e.tags?.some(tag => page.tags?.includes(tag)))).slice(0, 3);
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
    <div className="portfolio">
      <a className="skip" href="#main">Langsung ke konten</a>
      <Motion intro={!path.length && sections.find((b) => b.kind === "hero")} />
      <Header current={path[0]} />
      <main id="main" tabIndex={-1}>
        {sections.map((b, i) => {
          const Heading = i ? "h2" : "h1";
          const collection = kinds.includes(b.kind);
          const rows = collection
            ? data
                .filter((e) => e.kind === b.kind)
                .map(({ html, headings, ...meta }) => meta)
            : [];
          const heading = (
            <>
              {b.title && <Heading>{b.title}</Heading>}
              {b.subtitle && <small>{b.subtitle}</small>}
              {b.cover && <img className="cover" src={b.cover} alt={b.alt || ""} />}
              {b.description && (b.kind === "text" && !b.title
                ? <Reading text={b.description} />
                : <p>{b.description}</p>)}
              {b.items?.length > 0 && (
                <div className="tags">
                  {b.items.map((x) => index >= 0 ? (
                    <a key={x} className="tag" href={"/writeups?q=" + encodeURIComponent(x)}>{x}</a>
                  ) : <span className="tag" key={x}>{x}</span>)}
                </div>
              )}
            </>
          );
          return (
            <section
              key={i}
              id={"section-" + i}
              className={b.kind}
              aria-label={!b.title ? b.label?.split(" / ").at(-1) : undefined}
              style={b.accent ? { "--accent": b.accent } : undefined}
            >
              {b.kind === "hero" ? (
                <Hero
                  block={b}
                  hasContact={!path.length && contacts.length > 0}
                  next={i + 1 < sections.length ? "#section-" + (i + 1) : null}
                />
              ) : (
                <>
                  <div className="caption">
                    <Label text={b.label} />
                    {i === 0 && b.title && collection && !b.href && (
                      <Illustration kind={b.kind} />
                    )}
                    {(!path.length || page.kind || b.orbit) && (
                      <span className="rule" aria-hidden="true" />
                    )}
                    {!b.orbit && safeLink(b.href) && (
                      <a href={b.href}>
                        {collection ? s.more + " (" + rows.length + ")" : b.linkLabel || "Buka"} ↗
                      </a>
                    )}
                  </div>
                  {b.orbit ? (
                    <div className="profile">
                      <div>
                        {heading}
                        {safeLink(b.href) && (
                          <a className="profile-link" href={b.href}>{b.linkLabel || s.more} ↗</a>
                        )}
                      </div>
                      <Orbit skills={b.skills} />
                    </div>
                  ) : heading}
                  {b.focus && <Focus items={b.focus} />}
                  {b.demo === "maze" && <Maze />}
                  {b.html && (
                    <Reader headings={b.headings} minutes={index >= 0 && b.minutes}>
                      <article dangerouslySetInnerHTML={{ __html: b.html }} />
                    </Reader>
                  )}
                  {index >= 0 && (
                    <nav className="post-links" aria-label="Tulisan lainnya">
                      {adjacent.map((post, n) => post && (
                        <a key={post.slug} href={"/writeups/" + post.slug}>
                          <small>{n ? "Berikutnya →" : "← Sebelumnya"}</small>
                          {post.title}
                        </a>
                      ))}
                      {related.map(post => (
                        <a key={post.slug} href={"/writeups/" + post.slug}>
                          <small>Terkait</small>{post.title}
                        </a>
                      ))}
                    </nav>
                  )}
                  {page.kind && (
                    <div className="caption">
                      {b.html && (
                        <span className="endmark" aria-hidden="true">✦</span>
                      )}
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
            {contacts.length > 0 && (
              <section className="contact" id="contact">
                <div>
                  <Label text="0x06 / Contact" />
                  <h2>{s.contact}</h2>
                </div>
                <div className="message">
                  <Channels detailed />
                </div>
              </section>
            )}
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
            <Channels />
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
