"use client"

import Link from 'next/link'
import { useTeEffects } from './lib/use-te-effects'
import { useHomeGsap } from './lib/use-home-gsap'
import { useSmoothScroll } from './lib/use-smooth-scroll'
import LightHeader from './components/light-header'
import HomeHero from './components/hero/home-hero'
import HomeAbout from './components/home-about'
import HomeTelemetry from './components/home-telemetry'
import ScrollProgress from './components/scroll-progress'

/* Section marks carried a number, a name and a slash comment. The numbers
   asserted a sequence that does not exist, since nobody reads a portfolio in
   order and section four is not a consequence of section three, and five
   labelled eyebrows on a five-section page is four more than the page can
   carry. Name and rule only. */
const SecHead = ({ name }: { name: string }) => (
  <div className="sh mono" data-rise>
    <span className="sh-name">{name}</span>
    <i className="sh-rule" />
  </div>
)

export default function HomePage() {
  useTeEffects()
  useHomeGsap()
  /* Last, and deliberately: this runs in a passive effect, so every
     ScrollTrigger on the page already exists by the time Lenis starts driving
     the scroll position they read. */
  useSmoothScroll()

  return (
    <div className="te-home">
      {/* The hero carries its own nav, so the shared header waits until you
          have scrolled past it. */}
      <LightHeader overlay />
      <ScrollProgress />

      <main>
        {/* HERO */}
        <HomeHero />

        {/* 01 — ABOUT */}
        <HomeAbout />

        {/* 02 — WORK: horizontal shelf */}
        <section className="hz" id="work">
          <div className="hz-fade" aria-hidden="true" />
          <div className="hz-pin">
            <div className="wrap">
              <SecHead name="work" />
            </div>
            <div className="hz-track" data-cursor="read →">
              <article className="hz-panel hz-intro">
                <p className="hz-kick">[ the spread ]</p>
                <h3 className="hz-state">Two desks,<br /><em>one brain.</em></h3>
                <p className="hz-note">One desk asks the questions, the other ships the answers. The shelf reads sideways.</p>
              </article>
              <Link className="hz-panel wk-card" href="/projects/data" data-cursor="open ↗">
                <div className="wk-top mono">
                  <span className="acid-text">[ /data ]</span>
                  <span>4 case studies</span>
                </div>
                <h3>Data<br />Projects</h3>
                <p>Dashboards, pricing wars, trending-video forensics and a revenue pipeline, each written as a data story, not a README.</p>
                <span className="cardlink mono">enter the data desk <span className="arrow">↗</span></span>
              </Link>
              <Link className="hz-panel wk-card" href="/projects/software" data-cursor="open ↗">
                <div className="wk-top mono">
                  <span className="acid-text">[ /software ]</span>
                  <span>4 builds</span>
                </div>
                <h3>Software<br />Projects</h3>
                <p>Networking platforms, an award-winning hackathon app, an AI Q&amp;A helper and a student-housing review site. Stacks &amp; source included.</p>
                <span className="cardlink mono">see what i&apos;ve built <span className="arrow">↗</span></span>
              </Link>
              <Link className="hz-panel hz-end" href="/blog" data-cursor="read ↗">
                <p className="hz-kick">[ field notes ]</p>
                <h3 className="hz-state">I also <em>write</em><br />about it.</h3>
                <p className="hz-note">Build logs, data stories and the occasional hackathon post-mortem.</p>
                <span className="cardlink mono">read the blog <span className="arrow">↗</span></span>
              </Link>
            </div>
          </div>
        </section>

        {/* 03 — RECOGNITION */}
        <section id="awards" className="sec">
          <div className="wrap">
            <SecHead name="recognition" />
          </div>
          <div className="marquee" aria-hidden="true">
            <div className="marquee-track">
              <span>FIRST PLACE, CSESOC HACKATHON 2025</span><span className="m-dot">✶</span>
              <span>UNIHACK 2026, MOST FUN IDEA</span><span className="m-dot">✶</span>
              <span>UNIHACK 2026, BEST DESIGN</span><span className="m-dot">✶</span>
              <span>UNSW INTERNATIONAL STUDENT AWARD</span><span className="m-dot">✶</span>
              <span>GOLDEN RUBBISH BIN AWARD</span><span className="m-dot">✶</span>
              <span>FIRST PLACE, CSESOC HACKATHON 2025</span><span className="m-dot">✶</span>
              <span>UNIHACK 2026, MOST FUN IDEA</span><span className="m-dot">✶</span>
              <span>UNIHACK 2026, BEST DESIGN</span><span className="m-dot">✶</span>
              <span>UNSW INTERNATIONAL STUDENT AWARD</span><span className="m-dot">✶</span>
              <span>GOLDEN RUBBISH BIN AWARD</span><span className="m-dot">✶</span>
            </div>
          </div>
          <div className="wrap">
            <ul className="aw-list" data-rise-group>
              <li className="aw-row">
                <span className="aw-yr2 mono">[ 2025 ]</span>
                <div className="aw-t"><h4>First Place</h4><p>CSESoc Flagship Hackathon · gamified peer-to-peer coding platform</p></div>
                <span className="aw-tag2 mono">🏆 winner</span>
              </li>
              <li className="aw-row">
                <span className="aw-yr2 mono">[ 2026 ]</span>
                <div className="aw-t"><h4>Most Fun Idea &amp; Best Design</h4><p>UNIHACK 2026 · Peersuade, two category wins</p></div>
                <span className="aw-tag2 mono">✶ double</span>
              </li>
              <li className="aw-row">
                <span className="aw-yr2 mono">[ 2025 ]</span>
                <div className="aw-t"><h4>UNSW International Student Award</h4><p>Recognition for academic &amp; community contribution</p></div>
                <span className="aw-tag2 mono">★ honour</span>
              </li>
              <li className="aw-row">
                <span className="aw-yr2 mono">[ 2025 ]</span>
                <div className="aw-t"><h4>Golden Rubbish Bin Award, Most Absurd Idea with Best Execution</h4><p>Terrible Ideas Hackathon · Stall Wars · the prize nobody plans for</p></div>
                <span className="aw-tag2 mono">🗑 legend</span>
              </li>
            </ul>
          </div>
        </section>

        {/* 04 — TELEMETRY */}
        <section id="telemetry" className="sec">
          <div className="wrap">
            <SecHead name="telemetry" />
            <HomeTelemetry />
          </div>
        </section>

        {/* 05 — CONTACT */}
        <section id="contact" className="sec">
          <div className="wrap">
            <SecHead name="contact" />
            <h2 className="ct-head" data-lines aria-label="Let's make the data talk.">
              <span className="lr" aria-hidden="true"><span className="lr-in">Let&apos;s make</span></span>
              <span className="lr" aria-hidden="true"><span className="lr-in">the data <em className="ct-talk">talk.</em></span></span>
            </h2>
            <p className="lead ct-lead" data-rise>
              Always up for a good problem, in data or in software. Pick a channel.
            </p>
            <div className="ct-grid" data-rise-group>
              <a className="ct-card" href="mailto:melvindarialyogiana@gmail.com" data-copy="melvindarialyogiana@gmail.com" data-cursor="copy">
                <span className="ct-lab">[ email ]</span>
                <span className="ct-val" data-copy-label>melvindarialyogiana@gmail.com</span>
                <span className="ct-note mono">click to copy</span>
              </a>
              <a className="ct-card" href="https://github.com/MelvinDY" target="_blank" rel="noopener noreferrer" data-cursor="open ↗">
                <span className="ct-lab">[ github ]</span>
                <span className="ct-val">@MelvinDY</span>
                <span className="ct-note mono">repositories ↗</span>
              </a>
              <a className="ct-card" href="https://www.linkedin.com/in/melvin-yogiana/" target="_blank" rel="noopener noreferrer" data-cursor="open ↗">
                <span className="ct-lab">[ linkedin ]</span>
                <span className="ct-val">in/melvin-yogiana</span>
                <span className="ct-note mono">let&apos;s connect ↗</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-foot">
        <div className="wrap">
          <div className="foot-grid">
            <div>
              <div className="foot-cta">Melvin<br /><span className="dim">Yogiana</span></div>
              <p className="mono faint" style={{ marginTop: '18px', fontSize: '12px', letterSpacing: '0.05em' }}>
                Data Analyst &amp; Full-Stack Developer<br />UNSW Computer Science · Sydney, AU
              </p>
            </div>
            <div className="foot-col">
              <h4>Navigate</h4>
              <Link href="/projects/data">Data Projects</Link>
              <Link href="/projects/software">Software Projects</Link>
              <Link href="/blog">Blog</Link>
              <Link href="/about">About</Link>
              <Link href="/stats">Site Analytics ↗</Link>
            </div>
            <div className="foot-col">
              <h4>Elsewhere</h4>
              <a href="https://github.com/MelvinDY" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              <a href="https://www.linkedin.com/in/melvin-yogiana/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
              <a href="mailto:melvindarialyogiana@gmail.com">Email ↗</a>
            </div>
          </div>
          <div className="foot-bottom">
            <span>© 2026 Melvin Darial Yogiana</span>
            <span>Built in Sydney</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
