import { landingNavigationItems } from '../landing/navigation'

/* Layout adapted from Flowbite's free MIT-licensed marketing footer block: https://flowbite.com/blocks/marketing/footer/ */
export default function LandingPageFooter() {
  return (
    <footer className="relative isolate overflow-hidden bg-[#1e3a8a] px-4 pb-4 pt-6 text-white sm:px-8 sm:pb-5 sm:pt-8 lg:px-12 lg:pt-10">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-[#f9cc50] via-[#fff1c2] to-[#f9cc50]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_12%_0%,rgba(252,203,79,0.14),transparent_38%),radial-gradient(ellipse_at_90%_78%,rgba(255,255,255,0.08),transparent_34%)]" />

      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 border-b border-white/15 pb-5 sm:pb-6 lg:flex-row lg:items-center lg:justify-between">
          <a
            href="/#home"
            className="inline-flex items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f9cc50] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1e3a8a]"
            aria-label="ASSET home"
          >
            <span className="grid h-12 w-12 place-items-center rounded-full bg-white p-1 shadow-lg shadow-black/20 ring-2 ring-[#f9cc50]/70">
              <img src="/dyci_img/school-seal.png" alt="" className="h-full w-full object-contain" loading="lazy" />
            </span>
            <span>
              <span className="block text-base font-black tracking-[0.16em] text-white">ASSET</span>
              <span className="mt-0.5 block text-[0.6rem] font-bold uppercase tracking-[0.13em] text-white/70">Equipment tracking portal</span>
            </span>
          </a>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold sm:text-sm">
            {landingNavigationItems.map((item) => (
              <a
                key={item.section}
                href={`/#${item.section}`}
                className="rounded-sm text-white/80 transition hover:text-[#f9cc50] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f9cc50]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-2 pt-4 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Dr. Yanga&apos;s Colleges, Inc. · ASSET equipment tracking</p>
          <a href="/#home" className="inline-flex w-fit items-center gap-2 rounded-sm font-bold text-white/80 transition hover:text-[#f9cc50] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f9cc50]">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
