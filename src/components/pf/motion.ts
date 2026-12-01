/**
 * Scroll and media behaviour for the portfolio pages. Plain DOM code ported from the static design:
 * header hide/solid, hero parallax, the pinned "How I think" story, scroll reveals, the accordion,
 * and muted looping videos with a visible pause button. Everything respects prefers-reduced-motion.
 * Call from a useEffect and run the returned cleanup.
 */
export function initPortfolioMotion(root: HTMLElement): () => void {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cleanups: Array<() => void> = [];
  const $ = <T extends HTMLElement>(s: string, c: ParentNode = root) => c.querySelector<T>(s);
  const $$ = <T extends HTMLElement>(s: string, c: ParentNode = root) =>
    Array.from(c.querySelectorAll<T>(s));
  const listen = <K extends keyof WindowEventMap>(
    ev: K,
    fn: (e: WindowEventMap[K]) => void,
    opts?: AddEventListenerOptions,
  ) => {
    window.addEventListener(ev, fn, opts);
    cleanups.push(() => window.removeEventListener(ev, fn));
  };
  const play = (v: HTMLVideoElement) => {
    v.muted = true;
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };

  /* header and pinned story */
  const hdr = $("#hdr");
  const story = $("#how");
  const steps = $$(".step");
  const vis = $$(".vis");
  const bar = $("#bar");
  const stabs = $$<HTMLButtonElement>(".stab");
  const howVideo = $<HTMLVideoElement>("#how-video");
  let cur = -1;
  let lastY = 0;
  let ticking = false;

  const setStep = (i: number) => {
    if (i === cur) return;
    cur = i;
    steps.forEach((s, k) => s.classList.toggle("on", k === i));
    vis.forEach((s, k) => s.classList.toggle("on", k === i));
    stabs.forEach((t, k) => {
      t.classList.toggle("on", k === i);
      if (k === i) t.setAttribute("aria-current", "step");
      else t.removeAttribute("aria-current");
    });
    if (howVideo && !reduce) {
      if (i === 3) play(howVideo);
      else howVideo.pause();
    }
  };
  const frame = () => {
    ticking = false;
    const y = window.scrollY || 0;
    if (hdr) {
      hdr.classList.toggle("solid", y > 60 || hdr.dataset.solid === "1");
      hdr.classList.toggle("hide", y > lastY && y > 300 && !hdr.querySelector(".nav.open"));
    }
    lastY = y;
    if (story && window.innerWidth > 860) {
      const r = story.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      setStep(Math.min(3, Math.floor(p * 4 - 0.001 > 0 ? p * 4 : 0)));
      if (bar) bar.style.width = `${(p * 100).toFixed(1)}%`;
    }
  };
  /* step tabs jump to the matching point in the pinned story */
  stabs.forEach((t, k) => {
    const go = () => {
      if (!story) return;
      const top = story.getBoundingClientRect().top + window.scrollY;
      const target = top + (story.offsetHeight - window.innerHeight) * ((k + 0.5) / 4);
      window.scrollTo({ top: target, behavior: reduce ? "auto" : "smooth" });
    };
    t.addEventListener("click", go);
    cleanups.push(() => t.removeEventListener("click", go));
  });
  listen(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(frame);
      }
    },
    { passive: true },
  );
  listen("resize", frame);
  frame();

  /* scroll reveals: only items below the fold are hidden; a timer shows everything if the observer never fires */
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    $$(".reveal").forEach((el, i) => {
      if (el.classList.contains("in")) return;
      if (el.getBoundingClientRect().top > window.innerHeight * 0.95) {
        el.classList.add("pre");
        el.style.transitionDelay = `${(i % 3) * 70}ms`;
        io.observe(el);
      }
    });
    const t = window.setTimeout(() => $$(".pre").forEach((el) => el.classList.add("in")), 4000);
    cleanups.push(() => {
      io.disconnect();
      window.clearTimeout(t);
    });
  }

  /* accordion */
  const rows = $$(".row");
  rows.forEach((row) => {
    const b = $<HTMLButtonElement>("button", row);
    if (!b) return;
    const h = () => {
      const open = row.classList.toggle("open");
      b.setAttribute("aria-expanded", open ? "true" : "false");
    };
    b.addEventListener("click", h);
    cleanups.push(() => b.removeEventListener("click", h));
  });
  const first = rows[0];
  if (first && !rows.some((r) => r.classList.contains("open"))) {
    first.classList.add("open");
    $("button", first)?.setAttribute("aria-expanded", "true");
  }

  /* videos with a pause button: the hero loop (#hero-video) and case-study videos (.cs-video) */
  const pairs: Array<{ v: HTMLVideoElement; b: HTMLButtonElement; threshold: number }> = [];
  const hv = $<HTMLVideoElement>("#hero-video");
  const hb = $<HTMLButtonElement>("#hero-vbtn");
  if (hv && hb) pairs.push({ v: hv, b: hb, threshold: 0.25 });
  $$(".cs-video").forEach((f) => {
    const v = $<HTMLVideoElement>("video", f);
    const b = $<HTMLButtonElement>(".cs-vbtn", f);
    if (v && b) pairs.push({ v, b, threshold: 0.4 });
  });
  pairs.forEach(({ v, b, threshold }) => {
    let userPaused = reduce;
    v.muted = true;
    const label = () => {
      b.textContent = v.paused ? "Play" : "Pause";
      b.setAttribute("aria-pressed", v.paused ? "true" : "false");
    };
    v.addEventListener("play", label);
    v.addEventListener("pause", label);
    if (reduce) {
      v.removeAttribute("autoplay");
      v.pause();
    }
    label();
    const click = () => {
      if (v.paused) {
        userPaused = false;
        play(v);
      } else {
        userPaused = true;
        v.pause();
      }
    };
    b.addEventListener("click", click);
    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) {
              if (!userPaused) play(v);
            } else v.pause();
          }),
        { threshold },
      );
      io.observe(v);
    }
    cleanups.push(() => {
      v.removeEventListener("play", label);
      v.removeEventListener("pause", label);
      b.removeEventListener("click", click);
      io?.disconnect();
    });
  });

  return () => cleanups.forEach((c) => c());
}
