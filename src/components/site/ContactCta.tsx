import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useReveal } from "@/components/home/Reveal";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export function ContactCta() {
  const r = useReveal();
  const { data: s } = useSiteSettings();
  const links = [
    { label: "LinkedIn", href: s?.linkedin_url },
    { label: "Behance", href: s?.behance_url },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href));
  return (
    <section className="home-section home-section--cream home-contact" id="contact">
      <p className="home-eyebrow">(05)&ensp;Contact</p>
      <div ref={r.ref} className={`home-contact-grid ${r.className}`}>
        <h2 className="home-contact-title">
          <span>Have a good</span>
          <span className="home-indent-title">problem?</span>
        </h2>
        <div className="home-contact-side">
          <p>
            Whether you're looking for a Product Designer to join your team or someone to help shape
            your next project, let's talk.
          </p>
          <Link to="/contact" className="home-pill-btn">
            Send a message <ArrowRight size={14} />
          </Link>
          {links.length > 0 && (
            <ul className="home-contact-links">
              {links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noreferrer">
                    {l.label} <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <p className="home-contact-foot">Let's make something that works.</p>
    </section>
  );
}
