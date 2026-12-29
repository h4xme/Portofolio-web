"use client";
import { useState, useEffect } from "react";
import s from "../../site.json";
import { maze, explore } from "../../maze.mjs";

export function Header({ current }) {
  const [light, setLight] = useState(false);
  const [menu, setMenu] = useState(false);
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    try {
      setLight(localStorage.getItem("theme") === "light");
    } catch {}
    const update = () => setOffset(Math.round(scrollY));
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      id="top"
      onKeyDown={(e) => {
        if (e.key === "Escape") setMenu(false);
      }}
    >
      <a className="brand" href="/">
        {s.logo && <img width="32" src={s.logo} alt="" />}
        {s.brand}
      </a>
      <button
        className="menu"
        aria-expanded={menu}
        aria-controls="nav"
        onClick={() => setMenu(!menu)}
      >
        {menu ? s.close : s.menu}
      </button>
      <nav id="nav" className={menu ? "open" : ""}>
        {s.pages
          .filter((p) => p.slug !== "home" && !p.hidden && p.menu !== false)
          .map((p) => (
            <a
              key={p.slug}
              href={"/" + p.slug}
              aria-current={current === p.slug ? "page" : undefined}
            >
              {p.title}
            </a>
          ))}
        <code>0x{offset.toString(16).padStart(4, "0")}</code>
        <button
          className="theme"
          aria-pressed={light}
          onClick={() => {
            setLight(!light);
            try {
              localStorage.setItem("theme", light ? "dark" : "light");
            } catch {}
          }}
        >
          {light ? s.dark : s.light}
        </button>
      </nav>
    </header>
  );
}

function Letters({ text = "" }) {
  let offset = 0;
  return text.split(" ").map((word, i) => {
    const first = offset;
    offset += [...word].length;
    return (
      <span className="word" key={i}>
        {[...word].map((c, j) => (
          <i key={j} style={{ "--char": j + first }}>
            {c}
          </i>
        ))}
      </span>
    );
  });
}

// Keep the outgoing value visible while the next one rolls up.
function Roll({ value, previous }) {
  return (
    <i key={value} data-before={previous}>
      {value}
    </i>
  );
}

export function Hero({ block: b, next }) {
  const [index, setIndex] = useState(0);
  const [[last, clock], setClock] = useState(["--:--:--", "--:--:--"]);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: b.timezone,
      timeStyle: "medium",
    });
    const tick = () => {
      const now = fmt.format(new Date());
      setClock(([, current]) => [current, now]);
    };
    tick();
    const timer = setInterval(tick, 1000);
    const rotate =
      b.greetings?.length > 1 &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
        ? setInterval(() => setIndex((n) => n + 1), 2600)
        : null;
    return () => {
      clearInterval(timer);
      clearInterval(rotate);
    };
  }, [b]);
  return (
    <>
      <div className="intro">
        <div>
          <div className="hello">
            {b.greetings?.length > 0 && (
              <Roll
                value={b.greetings[index % b.greetings.length]}
                previous={
                  index
                    ? b.greetings[(index - 1) % b.greetings.length]
                    : undefined
                }
              />
            )}
          </div>
          <small>{b.label}</small>
        </div>
        <dl>
          {Object.entries(b.facts || {}).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>
                {v.includes("{time}") ? (
                  <time aria-label={v.replace("{time}", clock)}>
                    {[...v.replace("{time}", clock)].map((c, i) => (
                      <span key={i} aria-hidden="true">
                        <Roll
                          value={c}
                          previous={v.replace("{time}", last)[i]}
                        />
                      </span>
                    ))}
                  </time>
                ) : (
                  v
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <h1 aria-label={[b.title, b.subtitle].join(" ")}>
        <strong aria-hidden="true">
          <Letters text={b.title} />
        </strong>
        <span aria-hidden="true">
          <Letters text={b.subtitle} />
        </span>
      </h1>
      <div className="baseline">
        <span>{b.description}</span>
        {next && <a href={next}>{s.scroll} ↓</a>}
      </div>
    </>
  );
}

export function Archive({ rows, block }) {
  const [filter, set] = useState("");
  const [query, search] = useState("");
  useEffect(() => {
    if (block.limit || block.layout === "grid") return;
    const selected = new URLSearchParams(location.search).get("category");
    if (selected && rows.some((r) => r.category === selected)) set(selected);
  }, [rows, block]);
  const visible = rows
    .filter(
      (e) =>
        (!filter || e.category === filter) &&
        [e.title, e.category, e.event, ...(e.tags || [])]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .slice(0, block.limit);
  const grid = block.layout === "grid";
  const record = block.kind === "achievements";
  const categories = [...new Set(rows.map((r) => r.category).filter(Boolean))];
  if (block.layout === "stack" && visible.length)
    return (
      <div className="stack">
        {visible.map((e, i) => (
          <a className="project" key={e.slug} href={"/projects/" + e.slug}>
            <div>
              <small>
                {String(i + 1).padStart(2, "0")} /{" "}
                {String(visible.length).padStart(2, "0")}　 {e.category}
              </small>
              <h3>{e.title}</h3>
              <p>{e.summary}</p>
              <small>{e.tags?.join(" · ")}</small>
              <span>View details　↗</span>
            </div>
            {e.cover && <img src={e.cover} alt={e.alt || ""} />}
          </a>
        ))}
      </div>
    );
  if (block.layout === "categories" && categories.length)
    return (
      <>
        <div className="categories">
          {categories.map((c) => (
            <a
              key={c}
              href={"/" + block.kind + "?category=" + encodeURIComponent(c)}
            >
              {c}
              <strong>
                {String(rows.filter((r) => r.category === c).length).padStart(
                  2,
                  "0",
                )}
              </strong>
            </a>
          ))}
        </div>
        {block.latest > 0 && (
          <div className="rows">
            {rows.slice(0, block.latest).map((e, i) => (
              <a
                key={e.slug}
                className="row"
                href={"/" + e.kind + "/" + e.slug}
              >
                <small>0{i + 1}</small>
                <strong>{e.title}</strong>
                <small>{e.category}</small>
                <small>{e.event}</small>
                <time>{e.date}</time>
              </a>
            ))}
          </div>
        )}
      </>
    );
  return (
    <>
      {!block.limit && !grid && (
        <>
          <div className="filters">
            {["", ...categories].map((c) => (
              <button
                key={c}
                aria-pressed={filter === c}
                onClick={() => set(c)}
              >
                {c || s.all}
              </button>
            ))}
            <input
              type="search"
              placeholder={s.search}
              aria-label={s.search}
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          <small role="status">
            {visible.length} {s.results}
          </small>
        </>
      )}
      <div className={grid ? "grid" : "rows"}>
        {visible.map((e, i) => (
          <div className="entry" key={e.slug}>
            {record &&
              visible[i - 1]?.date.slice(0, 4) !== e.date.slice(0, 4) && (
                <h3>{e.date.slice(0, 4)}</h3>
              )}
            <a className="row" href={"/" + e.kind + "/" + e.slug}>
              {grid && e.cover && <img src={e.cover} alt={e.alt || ""} />}
              {!grid && <small>{String(i + 1).padStart(2, "0")}</small>}
              <strong>{e.title}</strong>
              <small>
                {[e.category, e.difficulty].filter(Boolean).join(" · ")}
              </small>
              <small>{e.event}</small>
              <time dateTime={e.date}>
                {new Date(e.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "2-digit",
                  year: "numeric",
                  timeZone: "UTC",
                })}
              </time>
            </a>
          </div>
        ))}
      </div>
      {!visible.length && <p>{s.empty}</p>}
    </>
  );
}

const { order, path } = explore(maze);
export function Maze() {
  const [step, setStep] = useState(1);
  const [playing, play] = useState(false);
  const done = step === order.length;
  useEffect(() => {
    if (!playing || done) return;
    const id = setTimeout(() => setStep(step + 1), 150);
    return () => clearTimeout(id);
  }, [step, playing, done]);
  return (
    <figure className="maze">
      <figcaption>
        Simulasi BFS ·{" "}
        {done
          ? path.length - 1 + " langkah"
          : step + " / " + order.length + " kotak ditemukan"}
      </figcaption>
      <div
        aria-hidden="true"
        style={{ gridTemplateColumns: "repeat(" + maze[0].length + ",1fr)" }}
      >
        {[...maze.join("")].map((c, i) => {
          const visited = order.slice(0, step).includes(i);
          return (
            <span
              key={i}
              className={
                c === "#"
                  ? "wall"
                  : done && path.includes(i)
                    ? "route"
                    : visited
                      ? "visited"
                      : ""
              }
            >
              {c === "." ? (visited ? "·" : "") : c === "#" ? "" : c}
            </span>
          );
        })}
      </div>
      <button
        onClick={() => {
          if (done) setStep(1);
          play(done || !playing);
        }}
      >
        {done ? "Ulangi" : playing ? "Jeda" : "Putar"}
      </button>
      <input
        aria-label="Urutan pencarian"
        type="range"
        min="1"
        max={order.length}
        value={step}
        onChange={(e) => {
          play(false);
          setStep(Number(e.target.value));
        }}
      />
    </figure>
  );
}

export function Focus({ items }) {
  const [active, set] = useState(0);
  return (
    <div className="focus" onMouseLeave={() => set(0)}>
      {items.map(([title, detail], i) => (
        <button
          key={title}
          onMouseEnter={() => set(i)}
          onFocus={() => set(i)}
          onClick={() => set(i)}
          aria-pressed={active === i}
        >
          <small>
            0{i + 1} {active === i && " Main focus"}
          </small>
          <b aria-hidden="true">{["⌨", "▤", "◫"][i]}</b>
          <strong>{title}</strong>
          <small>{detail}</small>
        </button>
      ))}
    </div>
  );
}

export function Activity({ entries }) {
  const [kind, set] = useState("writeups");
  const end = Date.parse(entries[0]?.date || "2026-01-01");
  const counts = new Map();
  for (const e of entries)
    if (e.kind === kind) counts.set(e.date, (counts.get(e.date) || 0) + 1);
  const days = Array.from({ length: 364 }, (_, i) =>
    new Date(end - (363 - i) * 86400000).toISOString().slice(0, 10),
  );
  const total = days.reduce((n, d) => n + (counts.get(d) || 0), 0);
  return (
    <section className="activity">
      <small>
        <b>0x05</b> / Activity
      </small>
      <div className="caption">
        <h2>{s.activity}</h2>
        <div className="filters">
          {["writeups", "projects"].map((k) => (
            <button key={k} aria-pressed={k === kind} onClick={() => set(k)}>
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="chart">
        <strong>{total}</strong>
        <small>
          {kind} · {days[0]} — {days.at(-1)}
        </small>
        <div className="heatmap" aria-hidden="true">
          {days.map((day) => (
            <span
              key={day}
              title={day + " · " + (counts.get(day) || 0)}
              className={counts.has(day) ? "marked" : ""}
            />
          ))}
        </div>
        <a href={"/" + kind}>All {kind} ↗</a>
      </div>
    </section>
  );
}
export function Contact() {
  const email = s.links
    .find((l) => l.href.startsWith("mailto:"))
    ?.href.slice(7);
  const [copied, set] = useState(false);
  if (!email) return null;
  return (
    <section className="contact">
      <div>
        <small>
          <b>0x06</b> / Contact
        </small>
        <h2>{s.contact}</h2>
      </div>
      <div className="message">
        <strong>{s.brand}</strong>
        <p>Halo! 👋</p>
        <a href={"mailto:" + email}>Open email ↗</a>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(email);
              set(true);
            } catch {
              window.prompt("Email", email);
            }
          }}
        >
          {copied ? "Copied" : "Copy email address"}
        </button>
        <small>{email}</small>
      </div>
    </section>
  );
}
