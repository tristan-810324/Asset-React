import { useEffect, useState } from 'react'
import LandingPageFooter from '../components/footer'
import Navbar from '../components/navbars/navbar'
import { AboutSection } from './about'
import { ContactSection } from './contact'
import { FAQSection } from './faq'
import { FeaturesSection } from './features'
import Hero from './hero'
import { WorkflowSection } from './workflow'
import { pageTransitionCss } from './pageTransition'
import BrandLoader from '../components/BrandLoader'

// Fade-up on scroll. Elements with data-reveal start hidden and gain .reveal-in once visible.
// Reduced-motion users get the content immediately (see the CSS below).
const revealCss = `
[data-reveal] { opacity: 0; transform: translateY(28px); transition: opacity 0.8s cubic-bezier(0.22, 1, 0.36, 1), transform 0.8s cubic-bezier(0.22, 1, 0.36, 1); }
[data-reveal].reveal-in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) {
  [data-reveal] { opacity: 1; transform: none; transition: none; }
}
@keyframes splash-in { from { opacity: 0; transform: translateY(12px) scale(0.96); } to { opacity: 1; transform: none; } }
@keyframes splash-bar { from { transform: translateX(-100%); } to { transform: translateX(200%); } }
`

// Intro timing: the bar fills for INTRO_FILL_MS, then the screen fades, and it is removed at INTRO_HIDE_MS.
const INTRO_FILL_MS = 2000
const INTRO_HIDE_MS = 2500

// Shows the ASSET logo briefly the first time the site opens in a session. A click skips it.
function IntroSplash() {
  // Decided once at mount. Doing the sessionStorage check inside the effect breaks under StrictMode:
  // the first run marks it seen and clears its timers, so the second run skips and the splash never hides.
  const [visible, setVisible] = useState(() => {
    try {
      if (sessionStorage.getItem('asset-intro-seen') === '1') return false
    } catch {
      // Storage blocked: show the intro.
    }
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!visible) return
    try {
      sessionStorage.setItem('asset-intro-seen', '1')
    } catch {
      // Storage can be blocked; the intro simply shows again next time.
    }

    const fadeTimer = window.setTimeout(() => setLeaving(true), INTRO_FILL_MS)
    const hideTimer = window.setTimeout(() => setVisible(false), INTRO_HIDE_MS)
    return () => {
      window.clearTimeout(fadeTimer)
      window.clearTimeout(hideTimer)
    }
  }, [visible])

  if (!visible) return null

  const dismiss = () => {
    setLeaving(true)
    window.setTimeout(() => setVisible(false), 500)
  }

  return <BrandLoader label="Welcome" leaving={leaving} fillMs={INTRO_FILL_MS} onClick={dismiss} />
}

export default function LandingHome() {
  useEffect(() => {
    // Stop the browser from restoring an old scroll position on refresh.
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'

    const pathSection = window.location.pathname.slice(1)
    const directSection = ['about', 'faq', 'contact'].includes(pathSection) ? pathSection : ''
    const sectionId = decodeURIComponent(window.location.hash.slice(1)) || directSection
    if (!sectionId) return

    if (!window.location.hash && directSection) {
      window.history.replaceState(null, '', `/#${directSection}`)
    }

    const frameId = window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ block: 'start', behavior: 'auto' })
      // Clear the anchor after scrolling, so a refresh starts at the top instead of the last-visited section.
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search)
      }
    })

    return () => window.cancelAnimationFrame(frameId)
  }, [])

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('[data-reveal]')

    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('reveal-in'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-in')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )

    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="min-h-screen bg-white font-['Plus_Jakarta_Sans'] text-slate-900">
      <style>{revealCss}{pageTransitionCss}</style>
      <IntroSplash />
      <Navbar />
      <a href="#main-content" className="sr-only fixed left-4 top-4 z-60 rounded-lg bg-white px-4 py-3 text-sm font-bold text-blue-900 shadow-lg focus:not-sr-only focus:outline-none focus:ring-2 focus:ring-blue-600">
        Skip to content
      </a>
      <Hero />

      <main id="main-content">
        <div data-reveal><FeaturesSection /></div>
        <div data-reveal><WorkflowSection /></div>
        <div data-reveal><AboutSection /></div>
        <div data-reveal><FAQSection /></div>
        <div data-reveal><ContactSection /></div>
      </main>

      <LandingPageFooter />
    </div>
  )
}
