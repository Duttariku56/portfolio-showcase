import { Link } from "@tanstack/react-router";
import { BrandsSection, Portrait } from "@/components/pf/shared";
import { PrivateNotice } from "@/components/pf/shared";
import { HOME_VIDEOS } from "@/data/tilePreviews";

/** Home page body (header and footer come from PfPage). Ported from the approved static design. */
export function HomeBody() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>
            <span className="l1">A good-looking screen is</span>
            <span className="l2">
              a start. <span className="mc">Not the whole job</span>
              <i className="dot"></i>
            </span>
          </h1>
          <div className="hero-grid">
            <div className="hero-copy">
              <p>
                I'm Riku Moni Dutta, a Product Designer with 3+ years of experience in healthcare,
                insurance and B2B products. I turn complex requirements into clear journeys,
                interfaces and design systems, and work with engineers through delivery.
              </p>
              <p>The pixels matter. But so does everything behind them.</p>
              <a className="cta-btn" href="#work">
                <span className="cta-label">
                  <span data-text="View selected work">View selected work</span>
                </span>
                <span className="cta-arrow" aria-hidden="true">
                  <svg className="a1" viewBox="0 0 24 24" width="20" height="20">
                    <path
                      d="M12 5v14m0 0l-6-6m6 6l6-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <svg className="a2" viewBox="0 0 24 24" width="20" height="20">
                    <path
                      d="M12 5v14m0 0l-6-6m6 6l6-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </a>
            </div>

            {HOME_VIDEOS.hero ? (
              <div className="stage-card hero-video">
                <div className="device">
                  <video
                    id="hero-video"
                    muted
                    loop
                    playsInline
                    autoPlay
                    preload="auto"
                    poster={HOME_VIDEOS.hero.poster}
                    aria-label="Looping screen recording"
                    width="480"
                    height="1040"
                  >
                    <source src={HOME_VIDEOS.hero.src} type="video/mp4" />
                  </video>
                </div>
                <button
                  type="button"
                  className="cs-vbtn hero-vbtn"
                  id="hero-vbtn"
                  aria-pressed="false"
                >
                  Pause
                </button>
              </div>
            ) : (
              <div className="stage-card hero-video">
                <PrivateNotice />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="intro">
        <div className="wrap intro-grid">
          <p className="lead reveal">
            I design healthcare, insurance and B2B products where the rules are complex. I define
            the problem, learn who it is for, then design what ships.
          </p>
          <ul className="caps reveal">
            <li>
              Scope <small>Define requirements and scope</small>
            </li>
            <li>
              Understand <small>Map users and journeys</small>
            </li>
            <li>
              Design <small>Design interfaces and systems</small>
            </li>
            <li>
              Ship <small>Support delivery through QA</small>
            </li>
          </ul>
        </div>
      </section>

      <section className="story" id="how" aria-label="How I think">
        <div className="sticky">
          <div className="wrap story-grid">
            <div>
              <p className="eyebrow">How I think</p>
              <h2>
                From a messy brief <span className="mc">to a screen that makes sense.</span>
              </h2>
              <div className="steps" id="steps">
                <div className="step on" data-i="0">
                  <b>01 / 04</b>
                  <h3>Start with the brief</h3>
                  <p>
                    Requests arrive half-formed, with conflicting goals and no clear user. I collect
                    everything and list what is still unknown.
                  </p>
                </div>
                <div className="step" data-i="1">
                  <b>02 / 04</b>
                  <h3>Ask the right questions</h3>
                  <p>
                    Who is this for? What do they do today? What happens when it fails? What is out
                    of scope? Scope is a design decision.
                  </p>
                </div>
                <div className="step" data-i="2">
                  <b>03 / 04</b>
                  <h3>Frame the problem</h3>
                  <p>
                    Write one problem statement and one how-might-we question the whole team can use
                    when trade-offs get hard.
                  </p>
                </div>
                <div className="step" data-i="3">
                  <b>04 / 04</b>
                  <h3>Design it, then make it work</h3>
                  <p>
                    Design journeys, edge cases and components, then hand off in a way that holds up
                    through development and QA.
                  </p>
                </div>
              </div>
              <div className="progress">
                <i id="bar"></i>
              </div>
              <div className="stabs">
                <button type="button" className="stab on" aria-current="step">
                  <span>01</span>Brief
                </button>
                <button type="button" className="stab">
                  <span>02</span>Questions
                </button>
                <button type="button" className="stab">
                  <span>03</span>Frame
                </button>
                <button type="button" className="stab">
                  <span>04</span>Design
                </button>
              </div>
            </div>

            <div className="visual" id="visual" aria-hidden="true">
              <div className="vis on">
                <div className="vis-head">
                  <span>Step 01 · The brief</span>
                  <span>As received</span>
                </div>
                <div className="vis-body">
                  <ul className="brief">
                    <li>
                      <p>"Make it simple"</p>
                      <em>Simple for whom?</em>
                    </li>
                    <li>
                      <p>"Like the competitor, but better"</p>
                      <em>Better how?</em>
                    </li>
                    <li>
                      <p>"Needed by next quarter"</p>
                      <em>What is in scope?</em>
                    </li>
                    <li>
                      <p>"Users? Everyone."</p>
                      <em>No one in particular</em>
                    </li>
                  </ul>
                  <p className="vis-foot">4 asks · 4 unknowns</p>
                </div>
              </div>

              <div className="vis">
                <div className="vis-head">
                  <span>Step 02 · Questions</span>
                  <span>To ask</span>
                </div>
                <div className="vis-body">
                  <ol className="asks">
                    <li>
                      <span className="tag">Users</span>
                      <p>Who uses this on a Monday morning?</p>
                    </li>
                    <li>
                      <span className="tag">Today</span>
                      <p>What do they do today instead?</p>
                    </li>
                    <li>
                      <span className="tag">Failure</span>
                      <p>What happens when it fails?</p>
                    </li>
                    <li>
                      <span className="tag">Scope</span>
                      <p>What is not in the first release?</p>
                    </li>
                  </ol>
                  <p className="vis-foot">Scope is a design decision.</p>
                </div>
              </div>

              <div className="vis">
                <div className="vis-head">
                  <span>Step 03 · Framing</span>
                  <span>Problem and question</span>
                </div>
                <div className="vis-body">
                  <div className="frame-card">
                    <small>Problem</small>
                    <p>Case study details are private.</p>
                  </div>
                  <div className="frame-arrow" aria-hidden="true">
                    ↓
                  </div>
                  <div className="frame-card frame-card--hmw">
                    <small>How might we</small>
                    <p>Case study details are private.</p>
                  </div>
                </div>
              </div>

              <div className="vis">
                <div className="vis-head">
                  <span>Step 04 · The design</span>
                  <span>Final design</span>
                </div>
                <div className="vis-body vis-body--phone">
                  <div className="mini">
                    {HOME_VIDEOS.story ? (
                      <div className="device">
                        <video
                          className="how-video"
                          id="how-video"
                          muted
                          loop
                          playsInline
                          preload="none"
                          poster={HOME_VIDEOS.story.poster}
                          aria-label="Looping screen recording"
                          width="540"
                          height="1170"
                        >
                          <source src={HOME_VIDEOS.story.src} type="video/mp4" />
                        </video>
                      </div>
                    ) : (
                      <PrivateNotice />
                    )}
                    <ul className="checks">
                      <li>Empty state</li>
                      <li>Error and recovery</li>
                      <li>Components and tokens</li>
                      <li>Handoff notes</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="flow">
        <div className="wrap">
          <h2 className="reveal">The way I work.</h2>
          <div className="acc reveal" id="acc">
            <div className="row">
              <button aria-expanded="false">
                <span className="n">01</span>
                <span className="t">Clarify what to build</span>
                <span className="s">Requirements and open questions</span>
                <span className="pm">+</span>
              </button>
              <div className="panel">
                <div>
                  <p>
                    I review requirements, ask what is unclear and define what each feature must
                    deliver, and what it should not do yet.
                  </p>
                </div>
              </div>
            </div>
            <div className="row">
              <button aria-expanded="false">
                <span className="n">02</span>
                <span className="t">Map the journey</span>
                <span className="s">Journeys, structure and dependencies</span>
                <span className="pm">+</span>
              </button>
              <div className="panel">
                <div>
                  <p>
                    I map user journeys, information architecture and dependencies so the experience
                    feels connected from start to finish.
                  </p>
                </div>
              </div>
            </div>
            <div className="row">
              <button aria-expanded="false">
                <span className="n">03</span>
                <span className="t">Cover edge cases early</span>
                <span className="s">Rules, states and errors</span>
                <span className="pm">+</span>
              </button>
              <div className="panel">
                <div>
                  <p>
                    I define interaction rules, business logic, empty states and errors up front,
                    when they are cheapest to fix.
                  </p>
                </div>
              </div>
            </div>
            <div className="row">
              <button aria-expanded="false">
                <span className="n">04</span>
                <span className="t">Design clear interfaces</span>
                <span className="s">From requirements to screens</span>
                <span className="pm">+</span>
              </button>
              <div className="panel">
                <div>
                  <p>
                    I turn functional requirements into clear, usable and visually consistent
                    interfaces.
                  </p>
                </div>
              </div>
            </div>
            <div className="row">
              <button aria-expanded="false">
                <span className="n">05</span>
                <span className="t">Build for consistency</span>
                <span className="s">Systems, components and handoff</span>
                <span className="pm">+</span>
              </button>
              <div className="panel">
                <div>
                  <p>
                    I build components, tokens and patterns that make a product easier to maintain
                    and scale, and work with developers through QA.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="work" id="work">
        <div className="wrap">
          <h2 className="reveal">Selected work.</h2>
          <div className="grid">
            <Link className="tile reveal" data-cursor="See all work" to="/work">
              <div className="art art-wide">
                <PrivateNotice />
              </div>
              <h3>All work</h3>
              <p>Case study details are private</p>
              <span className="go">View all work →</span>
            </Link>
          </div>
        </div>
      </section>

      <BrandsSection />

      <section className="why">
        <div className="wrap">
          <h2 className="reveal">How I stand out.</h2>
          <div className="claims">
            <div className="reveal">
              <b>Scope before screens</b>
              <p>I start from an unclear brief and define the scope before designing anything.</p>
            </div>
            <div className="reveal">
              <b>One shared problem statement</b>
              <p>A clear problem statement keeps the team aligned when trade-offs get hard.</p>
            </div>
            <div className="reveal">
              <b>Research-led decisions</b>
              <p>
                A master's degree in Anthropology shapes how I research users, behaviour and
                context.
              </p>
            </div>
            <div className="reveal">
              <b>Delivery through QA</b>
              <p>
                I cover edge cases, design systems and developer handoff, not just the hero screens.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="about" id="about">
        <div className="wrap">
          <div className="about-grid">
            <Portrait />
            <div>
              <p className="eyebrow" style={{ color: "#8a90a6", marginBottom: "12px" }}>
                About
              </p>
              <p
                style={{
                  fontSize: "clamp(22px,2.6vw,34px)",
                  color: "#fff",
                  letterSpacing: "-.03em",
                  lineHeight: "1.2",
                  fontWeight: "700",
                }}
              >
                Curious by nature. Designer by profession.
              </p>
              <p style={{ marginTop: "18px" }}>
                I hold a master's degree in Anthropology, which shapes how I research users and read
                context. At Livwell Asia I design B2B platforms and B2C mobile apps.
              </p>
              <p>
                I work closely with product managers and engineers. They set priorities and
                releases; I make sure the design holds up through delivery.
              </p>
              <div className="facts">
                <span>Product Designer, LivWell Asia</span>

                <span>3+ years</span>
                <span>Healthcare · Insurance · B2B</span>
              </div>
            </div>
          </div>
          <div className="cta" id="contact">
            <h2>Have a good problem?</h2>
            <div className="links">
              <Link className="pill" to="/contact">
                Send a message
              </Link>
            </div>
          </div>
          <div className="foot">
            <span>© 2026 Riku Moni Dutta</span>
            <span>Think it through. Design it well. Make it work.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
