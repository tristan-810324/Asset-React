import { useState, type FormEvent } from 'react'
import { registerRequester, savePendingEmailVerification } from './authApi'
import PasswordInput from './PasswordInput'
import { pageTransitionCss } from '../landing/pageTransition'

export default function Register() {
  const [feedback, setFeedback] = useState<{ type: 'error' | 'info'; message: string } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFeedback(null)
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') || '').trim()
    const name = (email.split('@')[0].split('+')[0].replace(/[._-]+/g, ' ').trim() || 'Requester').slice(0, 120)
    const password = String(formData.get('password') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')

    if (password !== confirmPassword) {
      setFeedback({ type: 'error', message: 'The passwords do not match. Please check and try again.' })
      setIsSubmitting(false)
      return
    }

    try {
      const pending = await registerRequester(name, email, password)
      savePendingEmailVerification({ ...pending, flow: 'registration' })
      window.location.replace('/verify-email')
    } catch (error) {
      setFeedback({ type: 'error', message: error instanceof Error ? error.message : 'Unable to create your account. Please try again.' })
      setIsSubmitting(false)
    }
  }

  return (
    <main className="relative min-h-screen font-['Plus_Jakarta_Sans'] text-slate-900 selection:bg-blue-500 selection:text-white">
      <style>{pageTransitionCss}</style>
      <div
        className="fixed inset-0 z-0 bg-cover bg-center lg:hidden"
        style={{ backgroundImage: "url('/dyci_img/homepage4.jpg')" }}
      >
        <div className="absolute inset-0 bg-linear-to-b from-white/40 via-white/20 to-slate-900/30 backdrop-blur-[3px]" />
      </div>

      <div className="relative z-10 grid min-h-screen lg:grid-cols-2">
        <section
          className="relative hidden min-h-107.5 overflow-hidden bg-cover bg-center lg:flex lg:min-h-screen"
          style={{ backgroundImage: "url('/dyci_img/homepage4.jpg')" }}
          aria-label="Dr. Yanga's Colleges campus"
        >
          <div className="absolute inset-0 bg-[#1e3a8a]/35" />
          <div className="absolute inset-0 bg-linear-to-t from-[#182f74]/85 via-[#1e3a8a]/20 to-[#1e3a8a]/5" />

          <a href="/" aria-label="Back to Home" title="Back to Home" className="absolute left-7 top-7 z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f9cc50] px-4 py-2.5 text-xs font-extrabold text-[#1e3a8a] shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-[#f0bb35] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"><svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg><span>Back to Home</span></a>

          <div className="relative z-10 mt-auto max-w-xl px-8 pb-12 xl:px-12 xl:pb-14">
            <p className="mb-4 inline-flex items-center gap-2 rounded-sm border-l-4 border-[#f9cc50] bg-white/10 px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm sm:mb-6 sm:text-xs">DR. YANGA&apos;S COLLEGES, INC.</p>

            <h1 className="text-[2.1rem] font-black leading-[1.05] tracking-tight text-white sm:text-5xl xl:text-6xl">
              Create your
              <span className="block text-[#f9cc50]">ASSET account.</span>
            </h1>

            <p className="mt-5 max-w-md text-sm font-medium leading-relaxed text-slate-200">
              Sign up once, then request equipment and follow every request in one place.
            </p>
          </div>
        </section>

        <section className="relative flex min-h-screen items-center justify-center px-4 py-6 sm:px-6 lg:bg-white lg:px-16 xl:px-20">
          <a href="/" aria-label="Back to Home" title="Back to Home" className="absolute left-4 top-4 z-20 sm:left-8 sm:top-6 inline-flex h-10 items-center gap-1.5 rounded-full border border-white/60 bg-white/80 px-3.5 text-[0.7rem] font-extrabold text-slate-800 shadow-sm backdrop-blur-md transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f9cc50] lg:hidden"><svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg><span>Back to Home</span></a>

          <div className="relative z-10 w-full max-w-85 rounded-3xl bg-linear-to-b from-white/90 via-white/50 to-blue-400/30 p-px shadow-2xl shadow-slate-950/15 sm:max-w-105 lg:max-w-100 lg:bg-none lg:p-0 lg:shadow-none">
            <div className="w-full rounded-3xl bg-white/85 p-5 backdrop-blur-xl transition-all sm:p-7 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <div className="mb-3 text-center lg:hidden">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1e3a8a]/15 bg-[#eef0fd]/70 px-2.5 py-0.5 text-[0.6rem] font-black uppercase tracking-widest text-[#1e3a8a] shadow-xs">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#1e3a8a]" />
                  ASSET Campus System
                </span>
              </div>

              <div className="mb-3.5 flex items-center justify-center gap-2.5 sm:mb-5 sm:gap-3.5">
                <img
                  src="/dyci_img/school-seal.png"
                  alt="ASSET logo"
                  className="h-11 w-11 object-contain transition-transform hover:scale-105 sm:h-14 sm:w-14 lg:h-18 lg:w-18"
                />
                <div className="h-6 w-px bg-slate-300/80 sm:h-8" />
                <img
                  src="/dyci_img/asset-icon.png"
                  alt="ASSET icon"
                  className="h-11 w-auto max-w-none object-contain transition-transform hover:scale-105 sm:h-14 lg:h-18"
                />
              </div>

              <div className="mb-3.5 text-center sm:mb-5 sm:text-left">
                <h2 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl lg:text-2xl">
                  Create your account
                </h2>
                <p className="mt-0.5 text-[0.7rem] font-medium text-slate-600 sm:text-xs">
                  Use your DYCI email. We will send a code to confirm it is yours.
                </p>
              </div>

              <form className="space-y-3 sm:space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="email" className="mb-1 block text-[0.65rem] font-extrabold uppercase tracking-wide text-slate-700 sm:text-[0.68rem] lg:text-[0.7rem]">
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="yourname@dyci.edu.ph"
                    required
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-900 shadow-sm shadow-slate-900/5 outline-none transition duration-200 placeholder:text-slate-500 hover:border-[#c3c8f0] focus:border-[#1e3a8a]/60 focus:bg-white focus:ring-4 focus:ring-[#1e3a8a]/10 sm:h-11 sm:px-4 sm:text-sm lg:h-12"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="mb-1 block text-[0.65rem] font-extrabold uppercase tracking-wide text-slate-700 sm:text-[0.68rem] lg:text-[0.7rem]">
                    Password
                  </label>
                  <PasswordInput
                    id="password"
                    name="password"
                   
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    minLength={8}
                    maxLength={72}
                    required
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-900 shadow-sm shadow-slate-900/5 outline-none transition duration-200 placeholder:text-slate-500 hover:border-[#c3c8f0] focus:border-[#1e3a8a]/60 focus:bg-white focus:ring-4 focus:ring-[#1e3a8a]/10 sm:h-11 sm:px-4 sm:text-sm lg:h-12"
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="mb-1 block text-[0.65rem] font-extrabold uppercase tracking-wide text-slate-700 sm:text-[0.68rem] lg:text-[0.7rem]">
                    Confirm password
                  </label>
                  <PasswordInput
                    id="confirmPassword"
                    name="confirmPassword"
                   
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    minLength={8}
                    maxLength={72}
                    required
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-900 shadow-sm shadow-slate-900/5 outline-none transition duration-200 placeholder:text-slate-500 hover:border-[#c3c8f0] focus:border-[#1e3a8a]/60 focus:bg-white focus:ring-4 focus:ring-[#1e3a8a]/10 sm:h-11 sm:px-4 sm:text-sm lg:h-12"
                  />
                </div>

                {feedback && (
                  <p
                    role={feedback.type === 'error' ? 'alert' : 'status'}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold ${feedback.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-blue-200 bg-blue-50 text-[#1e3a8a]'}`}
                  >
                    {feedback.message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#f9cc50] text-[0.7rem] font-black uppercase tracking-[0.14em] text-[#1e3a8a] shadow-md shadow-[#f9cc50]/30 transition duration-200 hover:bg-[#f0bb35] hover:shadow-[#f9cc50]/45 active:scale-[0.98] focus:outline-none focus-visible:ring-3 focus-visible:ring-[#1e3a8a]/25 sm:h-11 sm:text-xs lg:h-12"
                >
                  {isSubmitting ? 'Creating your account…' : 'Create account'}
                  <span aria-hidden="true" className="text-sm leading-none sm:text-base">→</span>
                </button>
              </form>

              <p className="mt-4 text-center text-[0.7rem] font-medium text-slate-600 sm:text-xs">
                Already have an account?{' '}
                <a href="/login" className="font-extrabold text-[#1e3a8a] transition hover:text-[#1e3a8a] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f9cc50]">
                  Sign in
                </a>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
