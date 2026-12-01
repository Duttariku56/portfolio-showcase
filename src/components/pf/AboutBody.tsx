import { CertificatesList, Portrait, ResumeLink } from "@/components/pf/shared";

/** About page body: bio, background, toolkit and certificates. */
export function AboutBody() {
  return (
    <>
      <section className="pagehero">
        <div className="wrap">
          <p className="eyebrow">About</p>
          <h1>
            Curious by nature. <span className="mc">Designer by profession.</span>
          </h1>
        </div>
      </section>

      <section className="aboutbody">
        <div className="wrap about-cols">
          <Portrait />
          <div className="reveal">
            <p className="lead">
              I hold a master's degree in Anthropology, which shapes how I research users and read
              context. At Livwell Asia I design B2B platforms and B2C mobile apps.
            </p>
            <p>
              I work closely with product managers and engineers. They set priorities and releases;
              I make sure the design holds up through delivery.
            </p>
            <div className="facts">
              <span>Product Designer, LivWell Asia</span>

              <span>3+ years</span>
              <span>Healthcare · Insurance · B2B</span>
            </div>
            <ResumeLink />
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <h2 className="reveal">Experience.</h2>
          <ol className="steps2 reveal">
            <li>
              <span className="when">Jan 2025 – Present</span>
              <b>Livwell Asia</b>
              <span className="role">Product Designer · Noida</span>
            </li>
            <li>
              <span className="when">Jan 2024 – Jan 2025</span>
              <b>Spark Eighteen</b>
              <span className="role">UI/UX Designer · New Delhi</span>
            </li>
            <li>
              <span className="when">Feb 2023 – Sep 2023</span>
              <b>Escale Solutions</b>
              <span className="role">UI/UX Designer · Noida</span>
            </li>
            <li>
              <span className="when">2015 – 2023</span>
              <b>Education</b>
              <span className="role">Anthropology</span>
              <span>
                Master of Science (MS), Pondicherry University, 2020–2023. Bachelor of Science (BS),
                Dibrugarh University, 2015–2018.
              </span>
            </li>
          </ol>
        </div>
      </section>

      <section className="block soft">
        <div className="wrap two">
          <div className="reveal">
            <h2>Toolkit.</h2>
            <p className="toolkit-note">
              The tools I use today. The list keeps growing, because I keep learning and trying new
              ones.
            </p>
            <ul className="chips">
              <li>Figma</li>
              <li>FigJam</li>
              <li>Figma Make</li>
              <li>Miro</li>
              <li>Notion</li>
              <li>Loom</li>
              <li>Adobe Creative Suite</li>
              <li>Claude</li>
              <li>ChatGPT</li>
              <li>Cursor</li>
              <li>Lovable</li>
              <li>Rotato</li>
              <li className="chip-more">
                <span aria-hidden="true">+</span> Always exploring
              </li>
            </ul>
          </div>
          <div className="reveal">
            <h2>Certificates.</h2>
            <CertificatesList />
          </div>
        </div>
      </section>
    </>
  );
}
