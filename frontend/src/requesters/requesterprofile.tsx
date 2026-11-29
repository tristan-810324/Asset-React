import RequesterLayout from './requesterlayout'
import { useRequesterIdentity } from './requesteridentitycontext'
import { IdentityProfileCard } from './identityprofilecard'

function RequesterProfileContent() {
  const { user, identity, identityLoading, identityError, refreshIdentity, openIdentityPrompt } = useRequesterIdentity()

  return <div className="mx-auto max-w-3xl">
    <section className="relative overflow-hidden rounded-3xl bg-[#152866] px-5 py-6 text-white shadow-xl shadow-[#152866]/15 sm:px-7 sm:py-7"><div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full border-18 border-white/4" /><div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-[40%] h-64 w-64 rounded-full border-22 border-white/3" />
      
      <div className="relative"><span className="inline-flex items-center gap-2 rounded-full border border-[#c3c8f0]/20 bg-white/10 px-3 py-1 text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-[#dbe2ff]"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Staff identity</span><h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">Your requester profile</h1><p className="mt-2 text-sm font-medium leading-relaxed text-[#dbe2ff]">GSO must verify your staff details before you can send a service request.</p></div>
    </section>

    <IdentityProfileCard user={user} identity={identity} identityLoading={identityLoading} identityError={identityError} refreshIdentity={refreshIdentity} openVerificationStatus={openIdentityPrompt} />
  </div>
}

export default function RequesterProfile() {
  return <RequesterLayout title="Profile" subtitle="Update your staff identity and check GSO validation status."><RequesterProfileContent /></RequesterLayout>
}
