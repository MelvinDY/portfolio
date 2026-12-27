"use client"

import { useTeEffects } from './lib/use-te-effects'
import { useHomeGsap } from './lib/use-home-gsap'
import { useSmoothScroll } from './lib/use-smooth-scroll'
import HomeBar from './components/home-bar'
import HomeHero from './components/hero/home-hero'
import HomeAbout from './components/home-about'
import HomeWork from './components/home-work'
import HomeAwards from './components/home-awards'
import HomeTicket from './components/home-ticket'
import HomeContact from './components/home-contact'
import HomeFoot from './components/home-foot'
import ScrollProgress from './components/scroll-progress'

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
      <HomeBar />
      <ScrollProgress />

      <main>
        {/* HERO */}
        <HomeHero />

        {/* 01 — ABOUT */}
        <HomeAbout />

        {/* 02: WORK */}
        <HomeWork />

        {/* 03: AWARDS */}
        <HomeAwards />

        {/* 04: TELEMETRY */}
        <HomeTicket />

        {/* 05: CONTACT */}
        <HomeContact />
      </main>

      <HomeFoot />
    </div>
  )
}
