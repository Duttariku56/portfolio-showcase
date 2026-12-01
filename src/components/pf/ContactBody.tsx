import { PfContactForm } from "@/components/pf/PfContactForm";
import { useSiteSettings } from "@/hooks/useSiteSettings";

/** Contact page: the form (saved to Supabase) and direct links. */
export function ContactBody() {
  const { data: s } = useSiteSettings();
  const email = s?.email ?? "";
  const linkedin = s?.linkedin_url ?? "";
  const behance = s?.behance_url ?? "";
  const strip = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  return (
    <>
      <section className="pagehero">
        <div className="wrap">
          <p className="eyebrow">Contact</p>
          <h1>Have a good problem?</h1>
          <p className="lede">
            Hiring a Product Designer or starting a project? Tell me a little about it. I'm open to
            full-time roles and select freelance projects in health, insurance and related fields.
          </p>
        </div>
      </section>

      <section className="contactbody">
        <div className="wrap two">
          <PfContactForm email={email} />
          <div className="direct">
            <h2>Or reach me directly.</h2>
            <ul>
              {email && (
                <li>
                  <span>Email</span>
                  <a className="u" href={`mailto:${email}`}>
                    {email}
                  </a>
                </li>
              )}
              {linkedin && (
                <li>
                  <span>LinkedIn</span>
                  <a className="u" href={linkedin} target="_blank" rel="noreferrer">
                    {strip(linkedin)}
                  </a>
                </li>
              )}
              {behance && (
                <li>
                  <span>Behance</span>
                  <a className="u" href={behance} target="_blank" rel="noreferrer">
                    {strip(behance)}
                  </a>
                </li>
              )}
              {s?.location && (
                <li>
                  <span>Based in</span>
                  {s.location}
                </li>
              )}
              {!email && !linkedin && !behance && (
                <li>Direct contact details are not included in this copy.</li>
              )}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
