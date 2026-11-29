import { useState, type FormEvent } from 'react'
import { dashboardPathForRoles, saveAuthToken, savePendingEmailVerification, signIn } from './authApi'
import PasswordInput from './PasswordInput'
import { pageTransitionCss } from '../landing/pageTransition'
export default function Login({ onSubmitting, onSignedIn }: { onSubmitting: (busy: boolean) => void; onSignedIn: (destination: string) => void }) {
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const emailVerified = window.location.hash === '#verified'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)
    onSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') || '').trim()
    const password = String(formData.get('password') || '')

    // Keep the loader up for at least 1.5s, so a fast response does not make it flash away.
    const minWait = new Promise<void>((resolve) => window.setTimeout(resolve, 1500))

    try {
      const result = await signIn(email, password)
      if ('requiresEmailVerification' in result) {
        savePendingEmailVerification(result)
        await minWait
        window.location.replace('/verify-email')
        return
      }

      const destination = dashboardPathForRoles(result.user.roles)

      if (!destination) {
        throw new Error('This account has no dashboard yet. Please contact the IT Admin.')
      }

      saveAuthToken(result.token)
      await minWait
      onSignedIn(destination)
    } catch (error) {
      await minWait
      setErrorMessage(error instanceof Error ? error.message : 'Unable to sign in. Please try again.')
      setIsSubmitting(false)
      onSubmitting(false)
    }
  }

  return (
    <main className="relative min-h-screen font-['Plus_Jakarta_Sans'] text-slate-900 selection:bg-blue-500 selection:text-white">
      <style>{pageTransitionCss}</style>
      {/* Mobile/iPad Full Background Image with Soft Light Overlay */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center lg:hidden"
        style={{ backgroundImage: "url('/dyci_img/homepage1.jpg')" }}
      >
        <div className="absolute inset-0 bg-linear-to-b from-white/40 via-white/20 to-slate-900/30 backdrop-blur-[3px]" />
      </div>

      <div className="relative z-10 grid min-h-screen lg:grid-cols-2">
        {/* Hero Image Section (Desktop Only) */}
        <section
          className="relative hidden min-h-107.5 overflow-hidden bg-cover bg-center lg:flex lg:min-h-screen"
          style={{ backgroundImage: "url('/dyci_img/homepage1.jpg')" }}
          aria-label="Dr. Yanga's Colleges campus"
        >
          <div className="absolute inset-0 bg-[#1e3a8a]/35" />
          <div className="absolute inset-0 bg-linear-to-t from-[#182f74]/85 via-[#1e3a8a]/20 to-[#1e3a8a]/5" />

          <a href="/" aria-label="Back to Home" title="Back to Home" className="absolute left-7 top-7 z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f9cc50] px-4 py-2.5 text-xs font-extrabold text-[#1e3a8a] shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-[#f0bb35] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"><svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg><span>Back to Home</span></a>

          <div className="relative z-10 mt-auto max-w-xl px-8 pb-12 xl:px-12 xl:pb-14">
            <p className="mb-4 inline-flex items-center gap-2 rounded-sm border-l-4 border-[#f9cc50] bg-white/10 px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm sm:mb-6 sm:text-xs">DR. YANGA&apos;S COLLEGES, INC.</p>

            {/* Headline at Gradient Colors */}
            <h1 className="text-[2.1rem] font-black leading-[1.05] tracking-tight text-white sm:text-5xl xl:text-6xl">
              Good to see you
              <span className="block text-[#f9cc50]">back at ASSET.</span>
            </h1>

            {/* Subtitle Text */}
            <p className="mt-5 max-w-md text-sm font-medium leading-relaxed text-slate-200">
              Keep track of school equipment, requests, and returns in one place, <strong className="font-extrabold text-white">so every room stays ready for class.</strong>
            </p>
          </div>
        </section>

        {/* Login Form Section */}
        <section className="relative flex min-h-screen items-center justify-center px-4 py-6 sm:px-6 lg:bg-white lg:px-16 xl:px-20">
          <a href="/" aria-label="Back to Home" title="Back to Home" className="absolute left-4 top-4 z-20 sm:left-8 sm:top-6 inline-flex h-10 items-center gap-1.5 rounded-full border border-white/60 bg-white/80 px-3.5 text-[0.7rem] font-extrabold text-slate-800 shadow-sm backdrop-blur-md transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f9cc50] lg:hidden"><svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg><span>Back to Home</span></a>

          {/* Ultra-Responsive Frosted Glass Wrapper */}
          <div className="relative z-10 w-full max-w-85 rounded-3xl p-px bg-linear-to-b from-white/90 via-white/50 to-blue-400/30 shadow-2xl shadow-slate-950/15 sm:max-w-105 lg:max-w-100 lg:bg-none lg:p-0 lg:shadow-none">
            
            <div className="w-full rounded-3xl bg-white/85 p-5 backdrop-blur-xl transition-all sm:p-7 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">

              {/* Header Badge (Mobile/Tablet Only) */}
              <div className="mb-3 text-center lg:hidden">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1e3a8a]/15 bg-[#eef0fd]/70 px-2.5 py-0.5 text-[0.6rem] font-black uppercase tracking-widest text-[#1e3a8a] shadow-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1e3a8a] animate-pulse" />
                  ASSET Campus System
                </span>
              </div>

              {/* Logos */}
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

              <div className="mb-3.5 text-center sm:text-left sm:mb-5">
                <h2 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl lg:text-2xl">
                  Sign in
                </h2>
                <p className="mt-0.5 text-[0.7rem] font-medium text-slate-600 sm:text-xs">
                  Sign in with your DYCI email and password.
                </p>
              </div>

              {emailVerified && (
                <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                  Your email is verified. You can sign in now.
                </p>
              )}

              <form className="space-y-3 sm:space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1 block text-[0.65rem] font-extrabold uppercase tracking-wide text-slate-700 sm:text-[0.68rem] lg:text-[0.7rem]"
                  >
                    DYCI email address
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
                  <label
                    htmlFor="password"
                    className="mb-1 block text-[0.65rem] font-extrabold uppercase tracking-wide text-slate-700 sm:text-[0.68rem] lg:text-[0.7rem]"
                  >
                    Password
                  </label>
                  <PasswordInput
                    id="password"
                    name="password"
                   
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-900 shadow-sm shadow-slate-900/5 outline-none transition duration-200 placeholder:text-slate-500 hover:border-[#c3c8f0] focus:border-[#1e3a8a]/60 focus:bg-white focus:ring-4 focus:ring-[#1e3a8a]/10 sm:h-11 sm:px-4 sm:text-sm lg:h-12"
                  />
                </div>

                <div className="flex justify-end pt-0.5">
                  <a
                    href="/forgot-password"
                    className="text-[0.7rem] font-bold text-[#1e3a8a] transition hover:text-[#1e3a8a] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f9cc50] sm:text-xs"
                  >
                    Forgot password?
                  </a>
                </div>

                {errorMessage && (
                  <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#f9cc50] text-[0.7rem] font-black uppercase tracking-[0.14em] text-[#1e3a8a] shadow-md shadow-[#f9cc50]/30 transition duration-200 hover:bg-[#f0bb35] hover:shadow-[#f9cc50]/45 active:scale-[0.98] focus:outline-none focus-visible:ring-3 focus-visible:ring-[#1e3a8a]/25 sm:h-11 sm:text-xs lg:h-12"
                >
                  {isSubmitting ? 'Signing in…' : 'Sign in'}
                  <span aria-hidden="true" className="text-sm leading-none sm:text-base">→</span>
                </button>
              </form>

              <p className="mt-4 text-center text-[0.7rem] font-medium text-slate-600 sm:text-xs">
                New here?{' '}
                <a href="/register" className="font-extrabold text-[#1e3a8a] transition hover:text-[#1e3a8a] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f9cc50]">
                  Create an account
                </a>
              </p>

            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
