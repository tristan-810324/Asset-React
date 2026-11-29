import { useRef, useState, type KeyboardEvent } from 'react'

type FaqItem = {
  id: string
  question: string
  answer: string
}

const faqItems: FaqItem[] = [
  {
    id: 'what-is-asset',
    question: 'What is ASSET?',
    answer: "ASSET is DYCI's equipment tracking portal for inventory, employee assignments, returns, and repair follow-up.",
  },
  {
    id: 'who-can-use',
    question: 'Who can use ASSET?',
    answer: 'GSO Staff, IT Admin, and authorized requesters can sign in. Your account determines which workspace and tools are available.',
  },
  {
    id: 'borrow-equipment',
    question: 'How can I borrow equipment?',
    answer: 'Follow the borrowing process set by GSO. Check with the team for current availability and instructions before submitting a request.',
  },
  {
    id: 'get-help',
    question: 'Who should I contact for help?',
    answer: 'Contact GSO about equipment, requests, returns, or repairs. Contact IT Admin for sign-in and account access through official DYCI support channels.',
  },
]

// Slow up-and-down drift for the ASSET icon. No rotation, so the logo stays straight.
const faqBobCss = `
@keyframes faq-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
.faq-bob { animation: faq-bob 7s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .faq-bob { animation: none; } }
`

export function FAQSection() {
  const [openId, setOpenId] = useState<string | null>(null)
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([])

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>, itemIndex: number) => {
    let focusIndex: number | null = null

    if (event.key === 'ArrowDown') focusIndex = (itemIndex + 1) % faqItems.length
    if (event.key === 'ArrowUp') focusIndex = (itemIndex + faqItems.length - 1) % faqItems.length
    if (event.key === 'Home') focusIndex = 0
    if (event.key === 'End') focusIndex = faqItems.length - 1

    if (focusIndex !== null) {
      event.preventDefault()
      triggerRefs.current[focusIndex]?.focus()
    }
  }

  return (
    <section id="faq" aria-labelledby="faq-heading" className="relative isolate overflow-hidden bg-[#f4f5fc] px-4 py-8 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-36 -top-40 h-120 w-120 rounded-full bg-[#c7cbf5]/40 blur-3xl" />
        <div className="absolute -bottom-48 -left-28 h-120 w-120 rounded-full bg-[#e4e6fb] blur-3xl" />
        <div className="absolute -left-20 top-10 h-80 w-80 rounded-full bg-[#f9cc50]/20 blur-3xl" />
        <div className="absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-[#1e3a8a]/10 blur-3xl" />

      </div>

      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-6 sm:gap-7 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#d9dcf7] bg-white px-3.5 py-2 text-[0.65rem] font-extrabold uppercase tracking-[0.15em] text-[#1e3a8a] shadow-sm shadow-blue-900/5">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#1e3a8a]" />Help center
            </p>
            <h2 id="faq-heading" className="mt-3 max-w-xl text-2xl font-black leading-[1.1] tracking-[-0.045em] text-slate-950 sm:mt-4 sm:text-4xl lg:text-4xl">
              Quick answers about <span className="text-[#1e3a8a] underline decoration-[#f9cc50] decoration-4 underline-offset-8">ASSET.</span>
            </h2>
          <div className="relative mt-8 hidden h-80 place-items-center lg:grid">
            <style>{faqBobCss}</style>
            <img src="/dyci_img/asset-icon.png" alt="" aria-hidden="true" className="faq-bob h-auto w-64 select-none sm:w-80 lg:w-96" loading="lazy" />
          </div>
          </div>
          <div className="overflow-hidden rounded-[1.25rem] border border-[#d9dcf7] bg-white shadow-[0_18px_55px_-38px_rgba(15,37,79,0.35)] sm:rounded-[1.75rem]">
            <div className="flex items-center justify-between border-b border-[#d9dcf7] bg-white px-3.5 py-3 sm:px-6 sm:py-3.5">
              <div>
                <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.15em] text-[#1e3a8a]">Frequently asked</p>
                <p className="mt-1 text-xs text-slate-500">Four quick essentials</p>
              </div>
              <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-[#eef0fd] text-[#1e3a8a] sm:h-10 sm:w-10 sm:rounded-xl">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 sm:h-5 sm:w-5">
                  <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3m.1 4h.01" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
              </span>
            </div>

            {faqItems.map((item, index) => {
              const isOpen = openId === item.id
              const panelId = `${item.id}-panel`
              const triggerId = `${item.id}-trigger`

              return (
                <article key={item.id} className="border-b border-slate-100 last:border-b-0">
                  <h3>
                    <button
                      ref={(node) => { triggerRefs.current[index] = node }}
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId((current) => current === item.id ? null : item.id)}
                      onKeyDown={(event) => handleTriggerKeyDown(event, index)}
                      className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-[#eef0fd]/70 focus:outline-none focus-visible:bg-[#eef0fd] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1e3a8a] sm:gap-4 sm:px-6 sm:py-4"
                    >
                      <span aria-hidden="true" className={`hidden h-8 w-8 shrink-0 place-items-center rounded-lg text-[0.62rem] font-extrabold sm:grid ${isOpen ? 'bg-[#1e3a8a] text-white' : 'bg-[#f9cc50]/35 text-[#1e3a8a]'}`}>
                        0{index + 1}
                      </span>
                      <span className="min-w-0 flex-1 text-[0.82rem] font-extrabold leading-5 text-slate-900 sm:text-sm sm:leading-6">{item.question}</span>
                      <span aria-hidden="true" className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f9cc50] text-base font-medium text-[#1e3a8a] transition-transform sm:h-9 sm:w-9 sm:text-lg ${isOpen ? 'rotate-45 bg-[#e4e6fb]' : ''}`}>
                        +
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-out ${isOpen ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'}`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-4 pb-4 sm:pl-19 sm:pr-7 sm:pb-6">
                        <p className="max-w-3xl border-l-4 border-[#f9cc50] pl-3 text-xs leading-5 text-slate-600 sm:pl-4 sm:text-sm sm:leading-7">{item.answer}</p>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
