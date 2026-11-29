export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-heading" className="relative isolate overflow-hidden bg-[#1e3a8a] text-white">
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat opacity-30"
        style={{ backgroundImage: "url('/dyci_img/homepage1.jpg')" }}
        role="img"
        aria-label="Students and staff gathered around a campus robot exhibit at Dr. Yanga's Colleges"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-[#182f74] via-[#1e3a8a]/92 to-[#1e3a8a]/80" />
      <img src="/dyci_img/school-seal.png" alt="" aria-hidden="true" className="pointer-events-none absolute -right-24 top-1/2 -z-10 h-120 w-120 -translate-y-1/2 select-none opacity-[0.08] sm:-right-16" />

      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:px-12 lg:py-20">
        <div>
          <div className="flex items-center gap-4">
            <img src="/dyci_img/dyci-logo.webp" alt="" className="h-14 w-14 object-contain sm:h-20 sm:w-20" loading="lazy" />
            <img src="/dyci_img/asset-icon.png" alt="" aria-hidden="true" className="h-12 w-auto brightness-0 invert sm:h-16" loading="lazy" />
          </div>
          <p className="mt-4 text-[0.65rem] font-extrabold uppercase tracking-[0.18em] text-white/80">Dr. Yanga&apos;s Colleges, Inc.</p>
          <h2 id="about-heading" className="mt-2 text-3xl font-black leading-[1.05] tracking-tight text-[#f9cc50] sm:text-5xl">
            About ASSET
          </h2>
          <span aria-hidden="true" className="mt-5 block h-1 w-20 rounded-full bg-[#f9cc50]" />
        </div>

        <div className="flex flex-col justify-center">
          <p className="border-l-4 border-[#f9cc50] pl-5 text-xl font-semibold leading-relaxed text-white sm:pl-7 sm:text-2xl sm:leading-relaxed lg:text-[1.7rem] lg:leading-snug">
            ASSET is the equipment tracking system of Dr. Yanga&apos;s Colleges, Inc. It keeps item records, assignments, returns, and repairs in one place.
          </p>
        </div>
      </div>
    </section>
  )
}
