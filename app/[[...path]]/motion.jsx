"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import site from "../../site.json";

const reduced = "(prefers-reduced-motion: reduce)";

export function Motion({ intro }) {
  const [ready, setReady] = useState(false);
  const [show, setShow] = useState(Boolean(intro));

  useLayoutEffect(() => {
    if (!show) return;
    const navigation = performance.getEntriesByType("navigation")[0];
    if (
      matchMedia(reduced).matches ||
      location.hash ||
      scrollY > 0 ||
      navigation?.type === "back_forward" ||
      (navigation?.type !== "reload" &&
        document.referrer.startsWith(location.origin + "/"))
    ) {
      setShow(false);
      return;
    }
    const images = Array.from(document.images).filter(
      (img) => img.loading !== "lazy",
    );
    Promise.allSettled([
      document.fonts.ready,
      ...images.map((img) => img.decode()),
    ]).then(() => setReady(true));
    const skip = () => setShow(false);
    const timer = setTimeout(skip, 5200);
    const events = ["wheel", "touchstart", "keydown", "pointerdown"];
    events.forEach((type) =>
      window.addEventListener(type, skip, { passive: true }),
    );
    return () => {
      clearTimeout(timer);
      events.forEach((type) => window.removeEventListener(type, skip));
    };
  }, [show]);
  useEffect(() => {
    const media = matchMedia(reduced);
    const credits = document.querySelector(".credits");
    const observer = new IntersectionObserver(([entry]) => {
      credits.classList.toggle("visible", entry.isIntersecting);
    });
    if (credits) {
      credits.classList.add("reveal");
      observer.observe(credits);
    }
    let lenis;
    function sync() {
      lenis?.destroy();
      if (!media.matches)
        lenis = new Lenis({ autoRaf: true, lerp: 0.101, anchors: true });
    }
    sync();
    media.addEventListener("change", sync);
    return () => {
      lenis?.destroy();
      observer.disconnect();
      credits?.classList.remove("reveal", "visible");
      media.removeEventListener("change", sync);
    };
  }, []);
  if (!show) return null;
  const words = intro.greetings?.length
    ? [...intro.greetings, intro.greetings[0]]
    : [site.brand];
  return (
    <div className="splash" aria-hidden="true">
      <div className="salute">
        {words.map((word, i) => (
          <span
            key={i}
            style={{
              "--start":
                (i === 0
                  ? 0
                  : 1.1 + ((i - 1) * 1.35) / Math.max(1, words.length - 2)) +
                "s",
              "--end":
                (i === words.length - 1
                  ? 3.08
                  : 1.1 + (i * 1.35) / Math.max(1, words.length - 2)) + "s",
            }}
          >
            {word}
          </span>
        ))}
      </div>
      <div className="dots" />
      <small className="status">
        {ready
          ? "1 / 1 Fonts + eager images settled"
          : "0 / 1 Loading fonts + images"}
      </small>
      <small>
        {site.brand} / {intro.introLabel}
      </small>
      <output>
        {[100, 10, 1].map((place) => (
          <span key={place} style={{ "--place": place }}>
            <i>
              {Array.from({ length: 100 / place + 1 }, (_, i) => (
                <span key={i}>{i % 10}</span>
              ))}
            </i>
          </span>
        ))}
      </output>
    </div>
  );
}

export function Reading({ text }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    function update() {
      const { top, height } = el.getBoundingClientRect();
      const ratio = (innerHeight * 0.72 - top) / (height + innerHeight * 0.22);
      el.style.setProperty(
        "--read",
        Math.min(1, Math.max(0, ratio)) * el.childElementCount,
      );
    }
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <p className="reading" ref={ref}>
      {text.split(/\s+/).map((word, i) => (
        <span key={i} style={{ "--i": i }}>
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
