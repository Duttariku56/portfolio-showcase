import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { initPortfolioMotion } from "@/components/pf/motion";
import "@/styles/portfolio.css";

/** Top bar: brand, main navigation, Contact. `solid` keeps the white bar on sub pages; Home turns solid after the hero. */
export function PfHeader({ solid }: { solid: boolean }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const current = (p: string) =>
    pathname === p || pathname.startsWith(`${p}/`) ? "page" : undefined;

  return (
    <header className={`hdr${solid ? " solid" : ""}`} id="hdr" data-solid={solid ? "1" : undefined}>
      <Link className="brand" to="/">
        Riku Moni Dutta
      </Link>
      <button
        className="menu"
        type="button"
        aria-expanded={open}
        aria-controls="nav"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav className={`nav${open ? " open" : ""}`} id="nav" aria-label="Main">
        <Link to="/" hash="how">
          How I think
        </Link>
        <Link to="/work" aria-current={current("/work")}>
          Work
        </Link>
        <Link to="/about" aria-current={current("/about")}>
          About
        </Link>
        <Link to="/skills" aria-current={current("/skills")}>
          Skills
        </Link>
        <Link to="/achievements" aria-current={current("/achievements")}>
          Achievements
        </Link>
      </nav>
      <Link className="pill" to="/contact">
        {" "}
        Contact
      </Link>
    </header>
  );
}

/** Closing band used on every page except Home (Home has its own About + contact close). */
export function PfFooter() {
  return (
    <footer className="subfoot">
      <div className="wrap">
        <p className="big">Have a good problem?</p>
        <div className="links">
          <Link className="pill" to="/contact">
            Send a message
          </Link>
          <Link className="u" to="/skills">
            Skills
          </Link>
          <Link className="u" to="/achievements">
            Achievements
          </Link>
        </div>
        <div className="foot">
          <span>© {new Date().getFullYear()} Riku Moni Dutta</span>
          <span>Think it through. Design it well. Make it work.</span>
        </div>
      </div>
    </footer>
  );
}

/**
 * Page frame for the portfolio design: skip link, header, <main>, footer, and the scroll/video behaviour.
 * variant "home" has a hero-style header and no footer (HomeBody ends with its own); "sub" is a solid header + footer.
 */
export function PfPage({
  children,
  variant = "sub",
}: {
  children: ReactNode;
  variant?: "home" | "sub";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!ref.current) return;
    return initPortfolioMotion(ref.current);
  }, [pathname]);

  return (
    <div className="pf" ref={ref}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <PfHeader solid={variant === "sub"} />
      <main id="main">{children}</main>
      {variant === "sub" && <PfFooter />}
    </div>
  );
}

/** Header + footer around an older page (Skills, Achievements, Photos) so the whole site shares one frame. */
export function PfLegacyFrame({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="pf pf-frame-top">
        <PfHeader solid />
      </div>
      <main style={{ paddingTop: "64px" }}>{children}</main>
      <div className="pf">
        <PfFooter />
      </div>
    </>
  );
}
