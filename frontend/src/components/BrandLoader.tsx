// Full-screen ASSET loading screen. Used for the first-visit intro and while signing in.
// Pass `leaving` to fade it out before it is removed.
const letters = ['A', 'S', 'S', 'E', 'T']

// fillMs: the bar fills over that many ms (first-visit intro). Without it the bar shimmers (signing in).
// onClick: optional; the intro uses it so a click dismisses the screen.
export default function BrandLoader({
  label = 'Loading',
  leaving = false,
  fillMs,
  onClick,
}: {
  label?: string
  leaving?: boolean
  fillMs?: number
  onClick?: () => void
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      onClick={onClick}
      className={`bl-root fixed inset-0 z-200 grid place-items-center overflow-hidden transition-opacity duration-500 ${leaving ? 'opacity-0' : 'opacity-100'} ${onClick ? 'cursor-pointer' : ''}`}
    >
      <span className="sr-only">{label}</span>

      {/* Soft light blooming behind the logo */}
      <div aria-hidden="true" className="bl-glow pointer-events-none absolute left-1/2 top-1/2 h-112 w-md -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f9cc50]/20 blur-3xl" />

      <div className="relative flex flex-col items-center">
        <div className="flex items-center gap-5 sm:gap-7">
          {/* Seal with a spinning gold ring */}
          <div className="bl-pop relative grid h-24 w-24 place-items-center sm:h-28 sm:w-28">
            <span aria-hidden="true" className="bl-spin absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#f9cc50] border-r-[#f9cc50]/50" />
            <span className="grid h-20 w-20 place-items-center rounded-full bg-white p-2 shadow-[0_0_50px_rgba(249,204,80,0.45)] sm:h-22 sm:w-22">
              <img src="/dyci_img/school-seal.png" alt="" className="h-full w-full object-contain" />
            </span>
          </div>

          <img
            src="/dyci_img/asset-icon.png"
            alt=""
            className="bl-rise h-16 w-auto brightness-0 invert sm:h-20"
          />
        </div>

        {/* Wordmark letters reveal one by one */}
        <p className="mt-7 flex text-lg font-black tracking-[0.35em] text-[#f9cc50] sm:text-xl" aria-hidden="true">
          {letters.map((letter, i) => (
            <span key={`${letter}-${i}`} className="bl-letter" style={{ animationDelay: `${0.35 + i * 0.09}s` }}>
              {letter}
            </span>
          ))}
        </p>
        <p className="bl-rise mt-2 text-[0.6rem] font-bold uppercase tracking-[0.25em] text-white/70 sm:text-xs" style={{ animationDelay: '0.8s' }}>
          Equipment tracking portal
        </p>

        {/* Progress bar: fills during the intro, shimmers while signing in */}
        <div className="bl-rise mt-7 h-1 w-48 overflow-hidden rounded-full bg-white/15" style={{ animationDelay: fillMs ? '0.3s' : '0.9s' }}>
          {fillMs ? (
            <div
              className="bl-fill h-full w-full origin-left rounded-full bg-linear-to-r from-[#f9cc50] to-[#fff1c2]"
              style={{ animation: `bl-fill ${fillMs}ms linear both` }}
            />
          ) : (
            <div className="bl-shimmer h-full w-2/5 rounded-full bg-linear-to-r from-transparent via-[#f9cc50] to-[#fff1c2]" />
          )}
        </div>

        {/* Label with pulsing dots */}
        <p className="bl-rise mt-4 flex items-center gap-1.5 text-xs font-semibold text-white/80" style={{ animationDelay: '1s' }}>
          {label}
          <span className="flex gap-1" aria-hidden="true">
            <span className="bl-dot h-1 w-1 rounded-full bg-[#f9cc50]" style={{ animationDelay: '0s' }} />
            <span className="bl-dot h-1 w-1 rounded-full bg-[#f9cc50]" style={{ animationDelay: '0.2s' }} />
            <span className="bl-dot h-1 w-1 rounded-full bg-[#f9cc50]" style={{ animationDelay: '0.4s' }} />
          </span>
        </p>
      </div>

      <style>{`
        @keyframes bl-pop { from { opacity: 0; transform: scale(0.7); } to { opacity: 1; transform: scale(1); } }
        @keyframes bl-rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        @keyframes bl-letter { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes bl-spin { to { transform: rotate(360deg); } }
        @keyframes bl-shimmer { 0% { transform: translateX(-120%); } 100% { transform: translateX(320%); } }
        @keyframes bl-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes bl-dot { 0%, 80%, 100% { opacity: 0.25; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }
        @keyframes bl-glow { 0%, 100% { opacity: 0.6; transform: translate(-50%, -50%) scale(1); } 50% { opacity: 1; transform: translate(-50%, -50%) scale(1.08); } }
        .bl-root { background: radial-gradient(circle at 50% 40%, #2b4cb8 0%, #1e3a8a 55%, #152866 100%); }
        .bl-pop { animation: bl-pop 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .bl-rise { animation: bl-rise 0.7s ease-out both; }
        .bl-letter { display: inline-block; opacity: 0; animation: bl-letter 0.5s ease-out forwards; }
        .bl-spin { animation: bl-spin 1.4s linear infinite; }
        .bl-shimmer { animation: bl-shimmer 1.3s ease-in-out infinite; }
        .bl-dot { animation: bl-dot 1.2s ease-in-out infinite; }
        .bl-glow { animation: bl-glow 3s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .bl-pop, .bl-rise, .bl-letter, .bl-spin, .bl-shimmer, .bl-fill, .bl-dot, .bl-glow { animation: none !important; opacity: 1 !important; }
        }
      `}</style>
    </div>
  )
}
