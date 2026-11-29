import { useEffect, useState, type ReactNode } from 'react'

type FeatureKind = 'inventory' | 'transfer' | 'repair' | 'roles'

type Feature = {
  number: string
  title: string
  description: string
  kind: FeatureKind
}

const features: Feature[] = [
  {
    number: '01',
    title: 'Organized inventory records',
    description: 'Keep school equipment details together so GSO staff can review, maintain, and follow each item.',
    kind: 'inventory',
  },
  {
    number: '02',
    title: 'Issuance and returns',
    description: 'Follow equipment assignments and keep return activity connected to each item.',
    kind: 'transfer',
  },
  {
    number: '03',
    title: 'Repair follow-up',
    description: 'Keep equipment that needs attention easy for GSO to find and follow up.',
    kind: 'repair',
  },
  {
    number: '04',
    title: 'Role-based workspaces',
    description: 'Give GSO Staff and IT Admin focused tools for the work they manage.',
    kind: 'roles',
  },
]

function FeatureIcon({ kind, className = 'h-6 w-6' }: { kind: FeatureKind; className?: string }) {
  const paths: Record<FeatureKind, ReactNode> = {
    inventory: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4.5 7.8 7.5 4.4 7.5-4.4M12 12.2V21" /></>,
    transfer: <><path d="M8 7h12m0 0-4-4m4 4-4 4M16 17H4m0 0 4 4m-4-4 4-4" /></>,
    repair: <><path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4l-3 3-3.4-3.4 3.4-3Z" /></>,
    roles: <><path d="M16 20v-1.5a4.5 4.5 0 0 0-4.5-4.5h-4A4.5 4.5 0 0 0 3 18.5V20m16 0v-1.5a4.5 4.5 0 0 0-3-4.24M9.5 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8-6.8a4 4 0 0 1 0 7.6" /></>,
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[kind]}
    </svg>
  )
}

const pillTones = {
  ok: 'bg-emerald-100 text-emerald-700',
  gold: 'bg-[#f9cc50]/30 text-[#1e3a8a]',
  alert: 'bg-rose-100 text-rose-700',
} as const

function Pill({ tone, children }: { tone: keyof typeof pillTones; children: ReactNode }) {
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-[0.6rem] font-extrabold ${pillTones[tone]}`}>{children}</span>
}

// Shows progress through a small process, e.g. Submitted -> Approved -> Ready for pickup.
function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="mt-4 flex items-start">
      {steps.map((label, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={label} className="flex min-w-0 flex-1 flex-col items-center text-center">
            <div className="flex w-full items-center">
              <span className={`h-0.5 flex-1 ${i > 0 && i <= current ? 'bg-[#f9cc50]' : 'bg-[#d9dcf7]'} ${i === 0 ? 'invisible' : ''}`} />
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[0.65rem] font-black ${
                  done
                    ? 'bg-[#f9cc50] text-[#1e3a8a]'
                    : active
                      ? 'bg-[#1e3a8a] text-[#f9cc50] ring-4 ring-[#f9cc50]/30'
                      : 'bg-[#eef0fd] text-[#1e3a8a]/40'
                }`}
              >
                {done ? '✓' : i + 1}
              </span>
              <span className={`h-0.5 flex-1 ${i < current ? 'bg-[#f9cc50]' : 'bg-[#d9dcf7]'} ${i === steps.length - 1 ? 'invisible' : ''}`} />
            </div>
            <span className={`mt-2 px-1 text-[0.6rem] font-bold leading-tight ${active ? 'text-[#1e3a8a]' : done ? 'text-slate-600' : 'text-slate-400'}`}>{label}</span>
          </li>
        )
      })}
    </ol>
  )
}

const panels: { title: string; content: ReactNode }[] = [
  {
    title: 'Your items',
    content: (
      <>
        <div className="flex items-center justify-between">
          <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.15em] text-[#1e3a8a]/70">Assigned to you</p>
          <span className="rounded-full bg-[#eef0fd] px-2.5 py-1 text-[0.6rem] font-bold text-[#1e3a8a]">2 items</span>
        </div>
        <ul className="mt-4 divide-y divide-[#d9dcf7] overflow-hidden rounded-2xl border border-[#d9dcf7]">
          <li className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-[#1e3a8a]">Projector</p>
              <p className="mt-0.5 text-[0.65rem] text-slate-500">EQ-0412 · Room 304</p>
            </div>
            <Pill tone="gold">Borrowed</Pill>
          </li>
          <li className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-[#1e3a8a]">Laptop</p>
              <p className="mt-0.5 text-[0.65rem] text-slate-500">EQ-0457 · GSO Office</p>
            </div>
            <Pill tone="alert">Return pending</Pill>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Your requests',
    content: (
      <>
        <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.15em] text-[#1e3a8a]/70">Request status</p>
        <div className="mt-4 rounded-2xl border border-[#d9dcf7] bg-linear-to-br from-white to-[#fdf8e6] p-4 shadow-[0_10px_30px_-18px_rgba(30,58,138,0.35)]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#1e3a8a]">Projector</p>
              <p className="mt-0.5 text-[0.65rem] text-slate-500">For Room 304 · Submitted by you</p>
            </div>
            <Pill tone="ok">Approved</Pill>
          </div>
          <Stepper steps={['Submitted', 'Approved', 'Ready for pickup']} current={1} />
        </div>
        <div className="mt-3 rounded-2xl border border-[#d9dcf7] bg-linear-to-br from-white to-[#fdf8e6] p-4 shadow-[0_10px_30px_-18px_rgba(30,58,138,0.35)]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#1e3a8a]">Monobloc chairs (10)</p>
              <p className="mt-0.5 text-[0.65rem] text-slate-500">For the Gym · Submitted by you</p>
            </div>
            <Pill tone="gold">Pending</Pill>
          </div>
          <Stepper steps={['Submitted', 'Approved', 'Ready for pickup']} current={0} />
        </div>
      </>
    ),
  },
  {
    title: 'Track a repair',
    content: (
      <>
        <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.15em] text-[#1e3a8a]/70">Problems you reported</p>
        <div className="mt-4 rounded-2xl border border-[#d9dcf7] bg-linear-to-br from-white to-[#fdf8e6] p-4 shadow-[0_10px_30px_-18px_rgba(30,58,138,0.35)]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#1e3a8a]">Projector lamp</p>
              <p className="mt-0.5 text-[0.65rem] text-slate-500">EQ-0412 · Room 304</p>
            </div>
            <Pill tone="alert">Reported</Pill>
          </div>
          <Stepper steps={['Reported', 'Sent for repair', 'Back in service']} current={0} />
        </div>
        <div className="mt-3 rounded-2xl border border-[#d9dcf7] bg-linear-to-br from-white to-[#fdf8e6] p-4 shadow-[0_10px_30px_-18px_rgba(30,58,138,0.35)]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#1e3a8a]">Laptop keyboard</p>
              <p className="mt-0.5 text-[0.65rem] text-slate-500">EQ-0457 · GSO Office</p>
            </div>
            <Pill tone="ok">Back in service</Pill>
          </div>
          <Stepper steps={['Reported', 'Sent for repair', 'Back in service']} current={2} />
        </div>
      </>
    ),
  },
]

// Rotates through three preview panels of the ASSET system. Pauses for reduced-motion users.
function SystemSlideshow() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % panels.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <figure aria-label="Preview of the ASSET system" className="relative mx-5 my-8 rounded-3xl bg-white p-5 shadow-[0_28px_70px_-28px_rgba(30,58,138,0.4)] sm:mx-8 sm:p-7 lg:mx-12 lg:my-0 lg:self-center">
      <div className="relative h-80 sm:h-[26rem]">
        {panels.map((panel, i) => (
          <div
            key={panel.title}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-700 ${i === index ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
          >
            {panel.content}
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#d9dcf7] pt-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <p className="truncate text-xs font-extrabold text-[#1e3a8a]">{panels[index].title}</p>
          <span className="shrink-0 rounded-full border border-[#1e3a8a]/20 px-2 py-0.5 text-[0.55rem] font-extrabold uppercase tracking-[0.12em] text-[#1e3a8a]/70">Sample preview</span>
        </div>
        <div className="flex gap-2">
          {panels.map((panel, i) => (
            <button
              key={panel.title}
              type="button"
              aria-label={`Show ${panel.title}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3a8a] ${i === index ? 'w-6 bg-[#f9cc50]' : 'w-2 bg-[#1e3a8a]/30 hover:bg-[#1e3a8a]/60'}`}
            />
          ))}
        </div>
      </div>
    </figure>
  )
}

export function FeaturesSection() {
  return (
    <section id="features" aria-labelledby="capabilities-heading" className="relative isolate overflow-hidden bg-white">
      <div className="grid lg:grid-cols-2">
        <div className="relative isolate grid items-center overflow-hidden bg-linear-to-br from-[#f4f5fc] via-white to-[#fdf6dc]">
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full bg-[#f9cc50]/25 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 -z-10 h-96 w-96 rounded-full bg-[#1e3a8a]/10 blur-3xl" />
          <SystemSlideshow />
        </div>

        <div className="relative bg-[#1e3a8a] px-5 py-10 text-white sm:px-10 sm:py-14 lg:px-14 lg:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_100%_0%,rgba(252,203,79,0.14),transparent_40%)]" />
          <img src="/dyci_img/school-seal.png" alt="" aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 -z-10 h-96 w-96 select-none opacity-[0.07] sm:-right-20" />

          <h2 id="capabilities-heading" className="mt-3 text-2xl font-black leading-[1.1] tracking-tight sm:mt-4 sm:text-4xl">
            The records teams need, <span className="text-[#f9cc50]">all in one place.</span>
          </h2>
          <p className="mt-3 max-w-xl text-xs leading-6 text-white/80 sm:mt-4 sm:text-base sm:leading-7">
            ASSET supports the day-to-day work of keeping school equipment documented, assigned, and accounted for.
          </p>

          <ul className="mt-7 grid gap-3 sm:mt-9">
            {features.map((feature) => (
              <li key={feature.number} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition duration-300 hover:-translate-y-0.5 hover:border-[#f9cc50]/40 hover:bg-white/10 sm:gap-5 sm:p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[#f9cc50] text-[#1e3a8a] sm:h-12 sm:w-12">
                  <FeatureIcon kind={feature.kind} className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold leading-tight sm:text-lg">
                    <span className="mr-2 font-mono text-[#f9cc50]">{feature.number}</span>
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-white/75 sm:mt-2 sm:text-sm sm:leading-6">{feature.description}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9">
            <a
              href="#workflow"
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-white/50 px-5 py-3 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              See how it works
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
