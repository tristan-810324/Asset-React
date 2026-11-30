import { useEffect, useRef, useState, type ReactNode } from 'react'
import { clearAuthSession, getCurrentUser, type AuthUser } from '../../auth/authApi'
import GsoNotif from '../notifbell/gsonotif'

export type GsoNavigationItem =
  | 'Overview'
  | 'Item Master Data'
  | 'Employees & Requesters'
  | 'Requisition and Issuances'
  | 'Main Issuance'
  | 'Purchase Requisitions'
  | 'Asset Labels'
  | 'Procurement'
  | 'Facilities and equipment'
  | 'Service Operations'
  | 'Issuance History'
  | 'History'
  | 'Audit Logs'
  | 'Return Issuance'
  | 'Return Items'
  | 'Loss & Damage Cases'
  | 'Proof of Settlements'
  | 'Repair & Maintenance'
  | 'Notifications'
  | 'Profile'

type VisibleNavigationItem = Exclude<GsoNavigationItem, 'Return Issuance'>
type NavigationIconName = 'alert' | 'archive' | 'bell' | 'building' | 'cart' | 'chevron-down' | 'clipboard' | 'clipboard-check' | 'clipboard-plus' | 'close' | 'grid' | 'history' | 'logout' | 'menu' | 'package' | 'return' | 'search' | 'settings' | 'user' | 'truck' | 'users' | 'wrench'

type NavigationLink = { kind: 'link'; name: VisibleNavigationItem; icon: NavigationIconName; href: string; activePages?: GsoNavigationItem[] }
type NavigationGroup = {
  kind: 'group'
  name: 'Return Items'
  icon: NavigationIconName
  href: string
  activePages: GsoNavigationItem[]
}
type NavigationEntry = NavigationLink | NavigationGroup

const iconPaths: Record<NavigationIconName, ReactNode> = {
  alert: (
    <>
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9v4M12 17h.01" />
    </>
  ),
  archive: (
    <>
      <path d="M3 7.5h18" />
      <path d="M5.25 7.5 6.6 3.75h10.8l1.35 3.75" />
      <path d="M5.25 7.5v11.25A1.5 1.5 0 0 0 6.75 20.25h10.5a1.5 1.5 0 0 0 1.5-1.5V7.5" />
      <path d="M9.25 11.25h5.5" />
    </>
  ),
  bell: (
    <>
      <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),
  building: (
    <>
      <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 10h.01M15 10h.01" />
    </>
  ),
  'chevron-down': <path d="m7 10 5 5 5-5" />,
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4.25V3.5A1.5 1.5 0 0 1 10.5 2h3A1.5 1.5 0 0 1 15 3.5v.75" />
      <path d="M8.5 10h7M8.5 14h7M8.5 18h4" />
    </>
  ),
  'clipboard-check': (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4.25V3.5A1.5 1.5 0 0 1 10.5 2h3A1.5 1.5 0 0 1 15 3.5v.75" />
      <path d="m8.5 14 2.25 2.25L15.5 11.5" />
    </>
  ),
  'clipboard-plus': (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4.25V3.5A1.5 1.5 0 0 1 10.5 2h3A1.5 1.5 0 0 1 15 3.5v.75" />
      <path d="M12 11v6M9 14h6" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 1.9-1.4L20.5 8H6" />
      <circle cx="9.5" cy="19" r="1.25" />
      <circle cx="17" cy="19" r="1.25" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  grid: (
    <>
      <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="14" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" />
      <rect x="14" y="14" width="6.5" height="6.5" rx="1" />
    </>
  ),
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8" />
      <path d="M3 3v5h5M12 7v5l3 2" />
    </>
  ),
  logout: <><path d="M10 17l5-5-5-5m5 5H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  package: (
    <>
      <path d="m12 3 8.25 4.5v9L12 21l-8.25-4.5v-9L12 3z" />
      <path d="m3.75 7.5 8.25 4.5 8.25-4.5M12 21v-9" />
      <path d="m7.75 5.25 8.5 4.75" />
    </>
  ),
  return: (
    <>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10a6 6 0 1 1 0 12h-2" />
    </>
  ),
  search: (
    <>
      <circle cx="10.75" cy="10.75" r="5.75" />
      <path d="m15.1 15.1 4.15 4.15" />
    </>
  ),
  settings: (
    <>
      <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
      <path d="m19.4 15 .1.1a1.8 1.8 0 0 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 0 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 0 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3h-.2a1.8 1.8 0 0 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 0 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 0 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 0 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 0 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z" />
    </>
  ),
  truck: (
    <>
      <path d="M3 5h11v11H3zM14 9h3l3 3v4h-6z" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  wrench: <path d="M14.7 6.3a5.3 5.3 0 0 0-7.4 7.4l-5.1 5.1a2.1 2.1 0 0 0 3 3l5.1-5.1a5.3 5.3 0 0 0 7.4-7.4l-3.1 3.1-3-3z" />,
}

function NavigationIcon({ name, className = 'h-5 w-5' }: { name: NavigationIconName; className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[name]}
    </svg>
  )
}

const navigation: NavigationEntry[] = [
  { kind: 'link', name: 'Overview', icon: 'grid', href: '/gso' },
  { kind: 'link', name: 'Item Master Data', icon: 'package', href: '/gso/items' },
  { kind: 'link', name: 'Employees & Requesters', icon: 'users', href: '/gso/employees' },
  { kind: 'link', name: 'Procurement', icon: 'cart', href: '/gso/procurement' },
  { kind: 'link', name: 'Requisition and Issuances', icon: 'clipboard-check', href: '/gso/purchase-requisitions', activePages: ['Purchase Requisitions', 'Main Issuance', 'Asset Labels'] },
  {
    kind: 'group',
    name: 'Return Items',
    icon: 'return',
    href: '/gso/return-items',
    activePages: ['Return Items'],
  },
  { kind: 'link', name: 'Service Operations', icon: 'wrench', href: '/gso/service-workboard' },
  { kind: 'link', name: 'Loss & Damage Cases', icon: 'alert', href: '/gso/loss-damage-cases' },
  { kind: 'link', name: 'Proof of Settlements', icon: 'clipboard-check', href: '/gso/payments' },
  { kind: 'link', name: 'Repair & Maintenance', icon: 'settings', href: '/gso/to-be-repaired' },
  { kind: 'link', name: 'History', icon: 'history', href: '/gso/history' },
  { kind: 'link', name: 'Notifications', icon: 'bell', href: '/gso/notifications' },
]

type GsoNavbarProps = {
  currentPage: GsoNavigationItem
  mobileMenuOpen: boolean
  notificationsOpen: boolean
  onClose: () => void
  onAction: (label: string) => void
  onOpenNotifications: () => void
}

export default function GsoNavbar({ currentPage, mobileMenuOpen, onClose }: GsoNavbarProps) {
  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col overflow-y-auto bg-[#152866] px-5 py-6 text-slate-300 shadow-2xl shadow-slate-900/20 transition-transform duration-300 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="GSO navigation"
      >
        <div className="flex items-center justify-between px-2">
          <a href="/" className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2.5 transition hover:bg-white/10" aria-label="ASSET home">
  <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-1 shadow-md shadow-black/20">
    <img src="/dyci_img/dyci-logo.webp" alt="Dr. Yanga's Colleges logo" className="h-full w-full object-contain" />
  </span>
  <span>
    <span className="block text-sm font-black tracking-tight text-white">ASSET</span>
    <span className="block text-[0.62rem] font-bold uppercase tracking-[0.17em] text-[#c3c8f0]">GSO Staff Portal</span>
  </span>
</a>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <NavigationIcon name="close" />
          </button>
        </div>

        <div className="mt-3.5 px-3 text-[0.62rem] font-extrabold uppercase tracking-[0.17em] text-[#f9cc50]">GSO Staff</div>
        <nav className="mt-3 space-y-1" aria-label="Primary navigation">
          {navigation.map((item) => {
            const isActive = item.kind === 'group'
              ? item.activePages.includes(currentPage)
              : item.activePages?.includes(currentPage) ?? currentPage === item.name
            return (
              <a
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[0.85rem] font-bold transition ${
                  isActive
                    ? 'bg-[#f9cc50] text-[#1e3a8a] shadow-lg shadow-[#f9cc50]/30'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <NavigationIcon name={item.icon} className={`h-[1.05rem] w-[1.05rem] ${isActive ? 'text-[#1e3a8a]' : 'text-[#c3c8f0] group-hover:text-white'}`} />
                <span className="flex-1">{item.name}</span>
              </a>
            )
          })}
        </nav>
        <div className="mt-auto border-t border-white/10 pt-4">
          <button type="button" onClick={() => { clearAuthSession(); window.location.replace('/login') }} className="group flex w-full items-center gap-3 rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2.5 text-left text-xs font-extrabold text-rose-200 shadow-sm transition hover:border-rose-400/40 hover:bg-rose-500/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50">
            <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-rose-500/15 transition group-hover:bg-rose-500/25"><svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 17l5-5-5-5m5 5H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></svg></span>
            Logout
          </button>
        </div>
            </aside>

      {mobileMenuOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-950/55 backdrop-blur-[2px] lg:hidden"
          aria-label="Close navigation menu"
          onClick={onClose}
        />
      )}
    </>
  )
}

export function GsoMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 lg:hidden"
      aria-label="Open navigation menu"
    >
      <NavigationIcon name="menu" />
    </button>
  )
}

export function GsoPageHeader({
  pageName,
  today,
  notificationsOpen,
  onNotificationsOpenChange,
  onOpenMenu,
}: {
  pageName: string
  today: string
  notificationsOpen: boolean
  onNotificationsOpenChange: (open: boolean) => void
  onOpenMenu: () => void
  onAction: (label: string) => void
}) {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const accountMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!accountMenuOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!accountMenuRef.current?.contains(event.target as Node)) setAccountMenuOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountMenuOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [accountMenuOpen])

  const [user, setUser] = useState<AuthUser | null>(null)
  useEffect(() => {
    let active = true
    getCurrentUser().then((currentUser) => { if (active) setUser(currentUser) }).catch(() => undefined)
    return () => { active = false }
  }, [])
  const accountName = user?.name || 'GSO Staff'
  const accountEmail = user?.email || 'GSO workspace account'
  const initials = accountName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'GS'
  const onProfilePage = window.location.pathname === '/gso/profile'

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-[#f4f7fb]/90 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-9">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <GsoMenuButton onClick={onOpenMenu} />
          <div className="flex shrink-0 items-center gap-3"><span className="grid h-11 w-11 place-items-center overflow-hidden rounded-xl bg-white p-1.5 shadow-lg shadow-slate-300/50 ring-1 ring-slate-200"><img src="/dyci_img/final_assetlogo.webp" alt="ASSET" className="h-full w-full object-contain" /></span></div>
          <div className="min-w-0">
            <p className="truncate text-[0.65rem] font-bold text-slate-500 sm:text-xs">General Services Office / <span className="text-slate-700">{pageName}</span></p>
            <p className="mt-0.5 hidden text-[0.68rem] font-bold text-slate-400 sm:block">{today}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <GsoNotif
            open={notificationsOpen}
            onOpenChange={(open) => {
              setAccountMenuOpen(false)
              onNotificationsOpenChange(open)
            }}
          />
          <div ref={accountMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen((isOpen) => !isOpen)
                onNotificationsOpenChange(false)
              }}
              className="flex h-10 items-center gap-2.5 rounded-xl border border-slate-300 bg-white py-1 pl-1 pr-2.5 shadow-[0_2px_8px_-2px_rgba(30,58,138,0.2)] transition hover:border-[#a9b3e8] hover:bg-[#eef0fd]/50 focus:outline-none focus:ring-4 focus:ring-[#e0e4fa]"
              aria-label="Open account menu"
              aria-haspopup="menu"
              aria-expanded={accountMenuOpen}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f9cc50] text-[0.7rem] font-black text-[#1e3a8a] shadow-sm shadow-[#f9cc50]/30">{initials}</span>
              <span className="hidden text-left sm:block">
                <span className="block text-[0.72rem] font-extrabold leading-none text-slate-900">{accountName}</span>
                <span className="mt-1 block text-[0.62rem] font-bold leading-none text-[#1e3a8a]">GSO Staff</span>
              </span>
              <NavigationIcon name="chevron-down" className={`h-3.5 w-3.5 text-slate-400 transition ${accountMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {accountMenuOpen && (
              <div role="menu" aria-label="Account options" className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-sky-200/80 bg-white p-2 shadow-[0_18px_50px_-12px_rgba(30,58,138,0.28)] ring-1 ring-[#1e3a8a]/5">
                <div className="flex items-center gap-3 border-b border-slate-100 px-3 py-3">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f9cc50] text-[0.62rem] font-black text-[#1e3a8a]">{initials}</span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-slate-800">{accountName}</p>
                    <p className="mt-1 truncate text-[0.65rem] font-semibold text-slate-500">{accountEmail}</p>
                  </div>
                </div>
                <div className="px-1 py-2">
                  <button
                    type="button"
                    aria-expanded={settingsOpen}
                    onClick={() => setSettingsOpen((open) => !open)}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-[#eef0fd] hover:text-[#182f74]"
                  >
                    <NavigationIcon name="user" className="h-4 w-4 text-slate-400" />
                    Settings
                    <NavigationIcon name="chevron-down" className={`ml-auto h-3.5 w-3.5 text-slate-400 transition ${settingsOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {settingsOpen && (
                    <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-[#e0e4fa] pl-2">
                      <a
                        href="/gso/profile"
                        role="menuitem"
                        aria-current={onProfilePage ? 'page' : undefined}
                        onClick={() => setAccountMenuOpen(false)}
                        className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-xs font-bold transition ${onProfilePage ? 'bg-[#eef0fd] text-[#182f74]' : 'text-slate-600 hover:bg-[#eef0fd] hover:text-[#182f74]'}`}
                      >
                        Profile
                      </a>
                      <a
                        href="/gso/audit-logs"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-[#eef0fd] hover:text-[#182f74]"
                      >
                        Recent activity
                      </a>
                    </div>
                  )}
                </div>
                <div className="border-t border-slate-100 px-1 pb-1 pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false)
                      clearAuthSession()
                      window.location.replace('/login')
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-xs font-bold text-rose-600 transition hover:bg-rose-50 hover:text-rose-700"
                  >
                    <NavigationIcon name="logout" className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export function GsoPageFrame({
  activePage,
  children,
}: {
  activePage: VisibleNavigationItem
  searchPlaceholder: string
  children: ReactNode
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const today = new Intl.DateTimeFormat('en-PH', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date())

  const handleAction = (label: string) => {
    setNotice(`${label} action selected.`)
  }

  return (
    <main className="min-h-screen bg-[#f4f7fb] font-['Plus_Jakarta_Sans'] text-slate-900 selection:bg-[#c3c8f0]">
      <GsoNavbar
        currentPage={activePage}
        mobileMenuOpen={mobileMenuOpen}
        notificationsOpen={notificationsOpen}
        onClose={() => setMobileMenuOpen(false)}
        onAction={handleAction}
        onOpenNotifications={() => setNotificationsOpen(true)}
      />
      <section className="min-h-screen lg:pl-72">
        <GsoPageHeader
          pageName={activePage}
          today={today}
          notificationsOpen={notificationsOpen}
          onNotificationsOpenChange={setNotificationsOpen}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onAction={handleAction}
        />
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-9">{children}</div>
      </section>
      {notice && (
        <div role="status" className="fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-xl border border-[#e0e4fa] bg-white px-4 py-3 text-xs font-bold text-slate-700 shadow-xl shadow-slate-900/15">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#1e3a8a] text-white"><NavigationIcon name="clipboard" className="h-3.5 w-3.5" /></span>
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="ml-1 grid h-6 w-6 shrink-0 place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Dismiss message"><NavigationIcon name="close" className="h-3.5 w-3.5" /></button>
        </div>
      )}
    </main>
  )
}
