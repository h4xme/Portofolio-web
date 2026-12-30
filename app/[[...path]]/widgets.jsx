"use client";
import { memo, useId, useState, useEffect, useRef } from "react";
import s from "../../site.json";
import { maze, explore } from "../../maze.mjs";

const monogram = <path d="M0 22 6 2h5L5 22zm8 0 6-20h5l-6 20zm8 0 6-20h5l3 20h-5l-1.6-10L21 22z" />;

export function Header({ current }) {
  const [light, setLight] = useState(false);
  const [menu, setMenu] = useState(false);
  const trigger = useRef(null);
  useEffect(() => {
    if (!menu) return;
    function outside(e) {
      if (!e.target.closest("#nav, .menu")) setMenu(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [menu]);
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    setLight(document.documentElement.dataset.theme === "light");
    const update = () => setOffset(Math.round(scrollY));
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      id="top"
      onKeyDown={(e) => {
        if (menu && e.key === "Escape") {
          setMenu(false);
          trigger.current.focus();
        }
      }}
    >
      <a className="brand" href="/">
        {s.logo ? (
          <img width="32" src={s.logo} alt="" />
        ) : (
          <svg aria-hidden="true" width="30" height="24" viewBox="0 0 30 24" fill="currentColor">
            {monogram}
          </svg>
        )}
        {s.brand}
      </a>
      <button
        className="menu" ref={trigger}
        aria-expanded={menu}
        aria-controls="nav"
        onClick={() => setMenu(!menu)}
      >
        {menu ? s.close : s.menu}
      </button>
      <nav id="nav" aria-label="Navigasi utama" className={menu ? "open" : ""}>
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
        <code aria-hidden="true">0x{offset.toString(16).padStart(4, "0")}</code>
      </nav>
      <button
        className="theme"
        aria-label={light ? s.dark : s.light}
        onClick={() => {
          const theme = light ? "dark" : "light";
          document.documentElement.dataset.theme = theme;
          setLight(!light);
          try {
            localStorage.setItem("theme", theme);
          } catch {}
        }}
      >
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          {light ? (
            <path d="M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z" />
          ) : (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19" />
            </>
          )}
        </svg>
        <span>{light ? s.dark : s.light}</span>
      </button>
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

// One loop fits 136 bits, the UTF-8 length of “Mori Binary Lover”.
const knotLanes = [
  [25, 285, "M-30 33 C22 44 81 24 109 -6 133 -32 134 -59 124 -74 116 -87 95 -97 67 -92"],
  [31, 356, "M-33 51 C25 61 89 41 121 5 149 -24 154 -60 138 -83 124 -105 91 -117 53 -107"],
  [37, 427, "M-33 68 C29 79 97 57 134 17 166 -16 173 -61 153 -92 132 -125 84 -137 38 -120"],
  [43, 496, "M-31 86 C35 96 106 73 146 29 182 -8 193 -62 167 -102 139 -146 75 -156 21 -132"],
];

const BinaryKnot = memo(function BinaryKnot({ title }) {
  const id = useId();
  const gradient = `url(#${id})`;
  const bits = Array.from(new TextEncoder().encode(title), (byte) =>
    byte.toString(2).padStart(8, "0"),
  ).join("");
  let offset = 0;
  return (
    <svg className="binary-knot" viewBox="-210 -210 420 420" fill="none" aria-hidden="true">
      <defs>
        <radialGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          r="123"
          cx="0"
          cy="0"
          gradientTransform="translate(76 60) rotate(25) scale(1 1.52)"
        >
          <stop stopColor="var(--ink)" />
          <stop offset=".21" stopColor="var(--accent)" />
          <stop offset=".43" stopColor="var(--accent)" />
          <stop offset=".71" stopColor="var(--mint)" />
          <stop offset="1" stopColor="var(--mint)" stopOpacity=".47" />
        </radialGradient>
        <g id={id + "-loop"}>
          {knotLanes.map(([count, length, d], i) => {
            const digits = Array.from({ length: count }, () => bits[offset++ % bits.length]).join("");
            return (
              <g key={i}>
                <path id={id + i} d={d} />
                <text fill={gradient} dy="5.8" textLength={length} lengthAdjust="spacingAndGlyphs">
                  <textPath href={"#" + id + i} startOffset="50%" textAnchor="middle">
                    {digits}
                  </textPath>
                </text>
              </g>
            );
          })}
          <g stroke={gradient}>
            <path d="M-31 24 C19 35 77 16 102 -13 124 -37 123 -58 116 -69 110 -78 95 -87 69 -83 M-32 95 C37 105 111 81 153 35 191 -4 204 -63 175 -107 142 -159 67 -167 8 -137" />
            <path opacity=".75" d="M-30 20 C19 31 75 13 99 -15 120 -38 119 -58 113 -67 108 -74 95 -83 72 -80 M-30 99 C39 108 113 84 156 38 194 -2 208 -63 178 -109 143 -164 65 -171 4 -139" />
            <path opacity=".5" strokeDasharray="2.5 4" d="M-29 17 C19 27 74 9 97 -18 117 -40 115 -58 110 -65 106 -71 96 -78 75 -77 M-29 102 C41 111 115 87 158 40 198 0 212 -64 181 -111 144 -168 62 -174 1 -141" />
          </g>
          <circle cx="172" cy="17" r="3.4" fill="var(--ink)" stroke="var(--background)" />
          <circle cx="28" cy="21" r="2.5" fill="var(--accent)" stroke="var(--background)" />
        </g>
      </defs>
      <path stroke="var(--muted)" d="M-205-200h10m-5-5v10M195-200h10m-5-5v10M-205 200h10m-5-5v10M195 200h10m-5-5v10" />
      <path fill="var(--ink)" d="M0-14Q1-1 14 0Q1 1 0 14Q-1 1-14 0Q-1-1 0-14" />
      <g className="loops">
        <g transform="rotate(-18) scale(.955)">
          {[0, 120, 240].map((angle) => (
            <use key={angle} href={"#" + id + "-loop"} transform={`rotate(${angle})`} />
          ))}
        </g>
      </g>
    </svg>
  );
});

function Terminal() {
  const [replay, setReplay] = useState(0);
  return (
    <div className="terminal">
      <div key={replay} style={replay ? { "--delay": "0s" } : undefined}>
        <span><b>$</b> whoami</span>
        <span><b>&gt;</b> Haekal</span>
        <span><b>$</b> cat interests.txt</span>
        <span><b>&gt;</b> PWN · Reverse Engineering · Crypto</span>
      </div>
      <button type="button" aria-label="Putar ulang animasi terminal" onClick={() => setReplay(replay + 1)}>↻</button>
    </div>
  );
}

export function Hero({ block: b, next, hasContact }) {
  const title = [b.title, b.subtitle].join(" ");
  const greetings = b.greetings ?? [];
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (greetings.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rotate = setInterval(() => setIndex((n) => n + 1), 2600);
    return () => clearInterval(rotate);
  }, [greetings.length]);
  return (
    <>
      <div className="intro">
        <div>
          <div className="hello">
            {greetings.length > 0 && (
              <i key={index} data-before={index ? greetings[(index - 1) % greetings.length] : undefined}>
                {greetings[index % greetings.length]}
              </i>
            )}
          </div>
          <small>{b.label}</small>
        </div>
        <Terminal />
      </div>
      <div className="hero-art">
        <h1 aria-label={title}>
          <strong aria-hidden="true">
            <Letters text={b.title} />
          </strong>
          <span aria-hidden="true">
            <Letters text={b.subtitle} />
          </span>
        </h1>
        <BinaryKnot title={title} />
      </div>
      <div className="baseline">
        <span>{b.description}</span>
        <a href="/projects">Projects ↗</a>
        {hasContact && <a href="#contact">Contact ↓</a>}
        {next && <a href={next}>{s.scroll} ↓</a>}
      </div>
    </>
  );
}

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

export function Archive({ rows, block }) {
  const [filter, set] = useState("");
  const [query, search] = useState("");
  useEffect(() => {
    if (block.limit || block.layout === "grid") return;
    const params = new URLSearchParams(location.search);
    const selected = params.get("category");
    if (selected && rows.some((r) => r.category === selected)) set(selected);
    search(params.get("q") || "");
  }, [rows, block]);
  function update(category, q) {
    set(category);
    search(q);
    const url = new URL(location.href);
    for (const [key, value] of Object.entries({ category, q })) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(history.state, "", url);
  }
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
              <span>Lihat proyek　↗</span>
            </div>
            {e.cover && <img loading="lazy" src={e.cover} alt={e.alt || ""} />}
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
                <time dateTime={e.date}>{dateFormat.format(new Date(e.date))}</time>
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
                onClick={() => update(c, query)}
              >
                {c || s.all}
              </button>
            ))}
            <input
              type="search"
              placeholder={s.search}
              aria-label={s.search}
              value={query}
              onChange={(e) => update(filter, e.target.value)}
            />
          </div>
          {(query || filter) && <button className="reset" onClick={() => update("", "")}>Hapus filter ×</button>}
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
              <time dateTime={e.date}>{dateFormat.format(new Date(e.date))}</time>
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

const planet = (
  <svg aria-hidden="true" viewBox="-220 -220 440 440" fill="none" stroke="var(--mint)">
    <g stroke="var(--border)">
      <path d="M-210 0H210M0-210V210" strokeDasharray="3 6" />
      <circle r="168" />
      <circle r="121" strokeDasharray="2 6" />
    </g>
    <circle className="dial" r="187" strokeDasharray="1 5" strokeWidth="6" opacity=".5" />
    <path d="M-208-202h12m-6-6v12M196-202h12m-6-6v12M-208 202h12m-6-6v12" />
    <g fill="var(--ink)" stroke="none">
      {["-106 -79", "94 -111", "115 74", "-128 39"].map(point => (
        <path key={point} transform={`translate(${point})`} d="M0-9Q1-1 9 0Q1 1 0 9Q-1 1-9 0Q-1-1 0-9" />
      ))}
    </g>
    <g transform="rotate(32)">
      <ellipse rx="136" ry="43" strokeDasharray="4 5" opacity=".65" />
      <ellipse className="satellite" rx="136" ry="43" pathLength="1000" />
    </g>
    <g transform="rotate(-26)">
      <ellipse rx="144" ry="58" stroke="var(--accent)" strokeWidth="1.7" />
      <ellipse className="satellite amber" rx="144" ry="58" pathLength="1000" />
      <circle r="83" fill="var(--cool)" />
      {Array.from({ length: 11 }, (_, i) => (
        <ellipse key={i} rx={(83 * Math.sin((i + 1) * Math.PI / 24)).toFixed(2)} ry="83" opacity=".8" />
      ))}
      {Array.from({ length: 15 }, (_, i) => {
        const y = (i - 7) * 11;
        const x = Math.sqrt(83 ** 2 - y ** 2);
        return <path key={y} d={`M-${x} ${y} Q0 ${y + x / 3} ${x} ${y}`} opacity=".8" />;
      })}
      <path d="M-144 0a144 58 0 0 0 288 0" stroke="var(--background)" strokeWidth="6" />
      <path d="M-144 0a144 58 0 0 0 288 0" stroke="var(--accent)" strokeWidth="2" />
      <path className="satellite amber" d="M144 0a144 58 0 0 1-288 0" pathLength="500" />
    </g>
    <circle r="44" fill="var(--background)" strokeWidth="2" />
    <g fill="var(--mint)" stroke="none" transform="scale(1.7) translate(-15 -12)">{monogram}</g>
  </svg>
);

export function Orbit({ skills = s.skills }) {
  const [paused, pause] = useState(false);
  const label = paused ? "Jalankan orbit" : "Jeda orbit";
  return (
    <div className="orbit" data-paused={paused}>
      {planet}
      {skills.map((skill, i) => (
        <small key={skill} style={{ "--angle": (360 * i / skills.length - 90) + "deg" }}>
          {skill}
        </small>
      ))}
      <button aria-label={label} title={label} onClick={() => pause(!paused)}>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d={paused ? "M4 2 14 8 4 14Z" : "M4 2h3v12H4zm5 0h3v12H9z"} />
        </svg>
      </button>
    </div>
  );
}

export function Focus({ items }) {
  const [active, set] = useState(0);
  return (
    <div className="focus">
      {items.map(([title, detail], i) => (
        <button
          key={title}
          onClick={() => set(active === i ? -1 : i)}
          aria-expanded={active === i}
        >
          <small>
            0{i + 1} {active === i ? " −" : " +"}
          </small>
          <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
            <path d={[
              "M2 4h20v16H2zM6 9l3 3-3 3m6 0h6",
              "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
              "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3",
            ][i]} />
          </svg>
          <strong>{title}</strong>
          {active === i && <small>{detail}</small>}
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
        <a href={"/" + kind}>Lihat semua {kind} ↗</a>
      </div>
    </section>
  );
}
export function CopyEmail({ email }) {
  const [copied, set] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => set(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <button
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          set(true);
        } catch {
          window.prompt("Email", email);
        }
      }}
    >
      {copied ? "Tersalin ✓" : "Salin alamat email"}
    </button>
  );
}

export function Reader({ headings, minutes, children }) {
  const [focus, setFocus] = useState(false);
  const [current, select] = useState("");
  const showIndex = minutes && headings.length > 0;
  useEffect(() => {
    if (!showIndex) return;
    const sections = headings.map(h => document.getElementById(h.id));
    let threshold;
    function track() {
      select(sections.findLast(el => el.getBoundingClientRect().top <= threshold)?.id || "");
    }
    function measure() {
      threshold = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 2;
      track();
    }
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", track);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", track);
    };
  }, [headings, showIndex, focus]);

  async function copy(e) {
    const button = e.target.closest(".codebar button");
    if (!button) return;
    const code = button.closest(".snippet").querySelector("code").textContent;
    try {
      await navigator.clipboard.writeText(code);
      button.textContent = "Tersalin ✓";
      setTimeout(() => { button.textContent = "Salin kode"; }, 1800);
    } catch {
      window.prompt("Salin kode", code);
    }
  }
  return (
    <div className="reader" data-focus={focus} onClick={copy}>
      {minutes && (
        <div className="read-tools">
          <small>{minutes} menit baca</small>
          <button aria-pressed={focus} onClick={() => setFocus(!focus)}>
            {focus ? "Keluar fokus" : "Mode fokus"}
          </button>
          <a href="#section-0" aria-label="Ke awal tulisan">↑</a>
        </div>
      )}
      <div className="read-body">
        {showIndex && (
          <details className="contents" open>
            <summary>Daftar isi</summary>
            {headings.map(h => (
              <a key={h.id} href={"#" + h.id} data-level={h.level}
                aria-current={h.id === current ? "location" : undefined}>
                {h.title}
              </a>
            ))}
          </details>
        )}
        {children}
      </div>
    </div>
  );
}
