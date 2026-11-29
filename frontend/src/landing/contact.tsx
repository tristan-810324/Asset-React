const supportTeams = [
  {
    initials: 'GS',
    label: 'GSO Staff',
    title: 'Equipment and records',
    description: 'Inventory details, equipment assignments, returns, repair follow-up, and other equipment workflow questions.',
    tone: 'bg-[#1e3a8a] text-white shadow-blue-900/15',
    phone: '0956 935 9229',
    phoneHref: 'tel:+639569359229',
    email: 'gso@dyci.edu.ph',
  },
  {
    initials: 'IT',
    label: 'IT Admin',
    title: 'Account and portal access',
    description: 'Sign-in issues, account access, and questions about the workspace available to your account.',
    tone: 'bg-[#f9cc50] text-[#1e3a8a]',
    phone: '0912 345 6789',
    phoneHref: 'tel:+639123456789',
    email: 'itss@dyci.edu.ph',
  },
]

const usefulDetails = [
  {
    label: 'Item name or inventory code',
    icon: <><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" /><circle cx="7.5" cy="7.5" r="1.5" /></>,
  },
  {
    label: 'Issuance or record reference',
    icon: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M8 13h8M8 17h5" /></>,
  },
  {
    label: 'Your department or office',
    icon: <><path d="M4 21V5l8-3 8 3v16M9 21v-4h6v4M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01" /></>,
  },
  {
    label: 'A short description of the issue',
    icon: <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></>,
  },
]

export function ContactSection() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="relative isolate overflow-hidden bg-[#f4f5fc] px-4 py-8 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-10 h-128 w-lg rounded-full bg-[#e4e6fb] blur-3xl" />
        <div className="absolute -right-40 bottom-0 h-136 w-136 rounded-full bg-[#c7cbf5]/40 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        <div className="relative isolate overflow-hidden rounded-3xl bg-[#1e3a8a] px-4 py-5 text-white shadow-[0_28px_85px_-40px_rgba(5,27,64,0.55)] sm:rounded-[1.75rem] sm:px-7 sm:py-9 lg:px-9 lg:py-10">
          <img src="/dyci_img/homepage3.jpg" alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-25" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-[#152866]/95 via-[#1e3a8a]/90 to-[#2b4cb8]/75" />
          <div aria-hidden="true" className="absolute -right-16 -top-24 -z-10 h-80 w-80 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -right-2 -top-10 -z-10 h-52 w-52 rounded-full border border-white/10" />

          <div className="relative grid gap-5 sm:gap-7 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-[0.62rem] font-extrabold uppercase tracking-[0.15em] text-white/85 backdrop-blur-sm">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#f9cc50]" />Contact and support
              </p>
              <h2 id="contact-heading" className="mt-3 text-2xl font-black leading-[1.1] tracking-[-0.045em] sm:mt-4 sm:text-4xl lg:text-4xl">
                Need help with <span className="text-[#f9cc50]">ASSET?</span>
              </h2>
              <p className="mt-2.5 max-w-2xl text-xs leading-5 text-white/85 sm:mt-3 sm:text-[0.95rem] sm:leading-7">
                Contact GSO for equipment records and workflows. For account access, contact your school&apos;s IT Admin through the official support channel.
              </p>
            </div>
            <a href="#faq" className="inline-flex min-h-10 w-fit items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-[0.68rem] font-extrabold text-white backdrop-blur transition hover:border-white/40 hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#182f74] sm:min-h-11 sm:px-4 sm:text-xs">
              Browse quick answers <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 max-[360px]:grid-cols-1 sm:mt-4 sm:gap-4 md:grid-cols-2">
          {supportTeams.map((team) => (
            <article key={team.label} className="group relative isolate overflow-hidden rounded-[1.25rem] border border-[#d9dcf7] bg-white p-3.5 shadow-[0_16px_50px_-38px_rgba(15,37,79,0.32)] transition duration-300 hover:-translate-y-1 hover:border-[#c3c8f0] hover:shadow-[0_24px_65px_-38px_rgba(15,37,79,0.35)] sm:rounded-3xl sm:p-6">
              <div aria-hidden="true" className="absolute -right-12 -top-16 -z-10 h-48 w-48 rounded-full bg-[#eef0fd] blur-3xl transition group-hover:bg-[#e4e6fb]" />
              <div className="flex items-start gap-4">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[0.65rem] font-black ${team.tone} sm:h-11 sm:w-11 sm:rounded-xl sm:text-xs`}>{team.initials}</span>
                <div className="min-w-0 pt-0.5">
                  <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.15em] text-[#1e3a8a]">{team.label}</p>
                  <h3 className="mt-1 text-sm font-extrabold leading-tight tracking-tight text-slate-950 sm:text-lg">{team.title}</h3>
                </div>
              </div>
              <p className="mt-3 max-w-xl text-xs leading-5 text-slate-600 sm:mt-5 sm:text-sm sm:leading-7">{team.description}</p>
              <ul className="mt-3 space-y-2 sm:mt-4 sm:space-y-2.5">
                <li>
                  <a href={team.phoneHref} className="flex items-center gap-2 rounded-xl border border-[#d9dcf7] bg-[#f6f9ff] px-2.5 py-2 text-[0.7rem] font-bold text-[#1e3a8a] transition hover:border-[#1e3a8a]/40 hover:bg-[#eef0fd] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3a8a] sm:px-3.5 sm:py-2.5 sm:text-sm">
                    <span aria-hidden="true" className="text-[#1e3a8a]">☎</span>{team.phone}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${team.email}`} className="flex items-center gap-2 rounded-xl border border-[#d9dcf7] bg-[#f6f9ff] px-2.5 py-2 text-[0.7rem] font-bold text-[#1e3a8a] transition hover:border-[#1e3a8a]/40 hover:bg-[#eef0fd] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3a8a] sm:px-3.5 sm:py-2.5 sm:text-sm">
                    <span aria-hidden="true" className="text-[#1e3a8a]">✉</span>
                    <span className="min-w-0 break-all">{team.email}</span>
                  </a>
                </li>
              </ul>
              <a
                href={`mailto:${team.email}?subject=${encodeURIComponent(`ASSET ${team.label} request`)}`}
                className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#1e3a8a] px-4 py-2.5 text-[0.7rem] font-extrabold uppercase tracking-widest text-white transition hover:-translate-y-0.5 hover:bg-[#182f74] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3a8a] focus-visible:ring-offset-2 sm:mt-4 sm:text-xs"
              >
                Send an email <span aria-hidden="true">→</span>
              </a>
            </article>
          ))}
        </div>

        <div className="mt-3 grid gap-3 sm:mt-4 sm:gap-4">
          <section aria-labelledby="contact-details-heading" className="relative overflow-hidden rounded-[1.25rem] bg-[#1e3a8a] p-4 text-white shadow-[0_20px_60px_-32px_rgba(30,58,138,0.5)] sm:rounded-3xl sm:p-6">
            <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.15em] text-[#f9cc50]">Help us help you</p>
            <h3 id="contact-details-heading" className="mt-2 text-lg font-black tracking-tight text-white sm:text-xl">Share a few useful details.</h3>
            <p className="mt-2.5 text-xs leading-5 text-white/80 sm:mt-3 sm:text-sm sm:leading-7">When contacting the team, include the details that fit your concern:</p>
            <ul className="mt-4 grid grid-cols-2 gap-2 max-[360px]:grid-cols-1 sm:mt-5 sm:grid-cols-2 sm:gap-2.5">
              {usefulDetails.map((detail) => (
                <li key={detail.label} className="group flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 text-xs font-bold leading-5 text-white transition duration-300 hover:-translate-y-0.5 hover:border-[#f9cc50]/60 hover:bg-white/15 sm:gap-4 sm:p-4 sm:text-sm">
                  <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f9cc50] text-[#1e3a8a] shadow-lg shadow-black/20 transition group-hover:scale-105 sm:h-11 sm:w-11">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 sm:h-5 sm:w-5">{detail.icon}</svg>
                  </span>
                  {detail.label}
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-white/15 pt-3 text-[0.65rem] leading-4 text-white/70 sm:mt-5 sm:pt-4 sm:text-xs sm:leading-5">For your security, never share your password or one-time verification code.</p>
          </section>
        </div>
      </div>
    </section>
  )
}
