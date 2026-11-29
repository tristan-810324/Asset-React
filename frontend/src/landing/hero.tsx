import type { ReactNode } from 'react'

const quickLinks: { title: string; description: string; href: string; icon: ReactNode }[] = [
  {
    title: 'Equipment records',
    description: 'Organized item details',
    href: '#features',
    icon: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4.5 7.8 7.5 4.4 7.5-4.4M12 12.2V21" /></>,
  },
  {
    title: 'Issuance & returns',
    description: 'Assign and track equipment',
    href: '#workflow',
    icon: <><path d="M8 7h12m0 0-4-4m4 4-4 4M16 17H4m0 0 4 4m-4-4 4-4" /></>,
  },
  {
    title: 'Repair follow-up',
    description: 'Items needing attention',
    href: '#workflow',
    icon: <><path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4l-3 3-3.4-3.4 3.4-3Z" /></>,
  },
  {
    title: 'Help center',
    description: 'Quick answers',
    href: '#faq',
    icon: <><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3m.1 4h.01" /><circle cx="12" cy="12" r="9" /></>,
  },
]

export default function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="home-heading"
      className="relative isolate z-20 font-['Plus_Jakarta_Sans']"
    >
      <div className="absolute inset-0 -z-20 overflow-hidden bg-[#1e3a8a]">
        <div
          className="absolute inset-0 bg-cover bg-position-[center_40%] bg-no-repeat"
          style={{ backgroundImage: "url('/dyci_img/mainhome.jpg')" }}
          role="img"
          aria-label="Dr. Yanga's Colleges campus building"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-[#1e3a8a] via-[#1e3a8a]/75 to-[#1e3a8a]/10" />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-[#182f74]/40 via-transparent to-transparent" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pb-32 pt-36 sm:px-8 sm:pb-40 sm:pt-44 lg:px-12 lg:pt-48">
        <div className="max-w-2xl" data-reveal>
          <p className="mb-4 inline-flex items-center gap-2 rounded-sm border-l-4 border-[#f9cc50] bg-white/10 px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm sm:mb-6 sm:text-xs">
            Dr. Yanga&apos;s Colleges, Inc.
          </p>

          <h1 id="home-heading" className="text-[2.1rem] font-black leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Keep school equipment{' '}
            <span className="text-[#f9cc50]">easier to manage.</span>
          </h1>

          <div className="mt-6 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-4">
            <a
              href="/login"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#f9cc50] px-6 py-3 text-xs font-extrabold uppercase tracking-widest text-[#1e3a8a] shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-[#f0bb35] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1e3a8a]"
            >
              Login portal <span aria-hidden="true" className="text-base leading-none">→</span>
            </a>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-20 w-full max-w-6xl translate-y-1/2 px-4 sm:-mt-24 sm:px-8 lg:px-12">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-slate-200 shadow-[0_24px_60px_-24px_rgba(30,58,138,0.45)] lg:grid-cols-4" data-reveal>
          {quickLinks.map((item) => (
            <a
              key={item.title}
              href={item.href}
              className="group flex items-center gap-3 bg-white p-4 transition hover:bg-[#1e3a8a] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#f9cc50] sm:gap-4 sm:p-6"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#f9cc50] text-[#1e3a8a] transition group-hover:bg-white sm:h-12 sm:w-12">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden="true">
                  {item.icon}
                </svg>
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-extrabold leading-tight text-[#1e3a8a] transition group-hover:text-white sm:text-sm">{item.title}</span>
                <span className="mt-1 block text-[0.65rem] leading-4 text-slate-500 transition group-hover:text-white/75 sm:text-xs">{item.description}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
