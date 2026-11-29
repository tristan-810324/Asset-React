import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import AdminDashboard from './admin/admindashboard'
import UserManagement from './admin/usermanagement'
import AdminNotifications from './admin/notifications'
import AdminProfile from './admin/profile'
import AuditLogs from './admin/auditlogs'
import AdminHistory from './admin/history'
import ReturnsReview from './admin/returnsreview'
import RequesterDashboard from './requesters/requesterdashboard'
import RequestCenter from './requesters/requestcenter'
import RequestItem from './requesters/requestitem'
import MyRequests from './requesters/myrequests'
import RequestDetail from './requesters/requestdetail'
import RequesterProfile from './requesters/requesterprofile'
import RequesterNotifications from './requesters/notifications'
import MyActivities from './requesters/myactivities'
import RequesterReturnItems from './requesters/requesterreturnitems'
import RequesterIssuedItems from './requesters/requesterissueditems'
import ITStaffDashboard from './itstaff/itstaffdashboard'



import GsoDashboard from './gso/gsodashboard'
import GsoHeadDashboard from './gsohead/gsoheaddashboard'
import HeadApproval from './gso/headapproval'
import EmployeeMasterData from './gso/employemasterdata'
import MainIssuance from './gso/mainissuance'
import AssetLabels from './gso/assetlabels'
import GsoPurchaseRequisitions from './gso/purchaserequisitions'
import GsoProcurement from './gso/procurement'
import GsoHeadIssuanceRecord from './gsohead/issuancerecord'
import ReturnItems from './gso/returnitems'
import RecentReturns from './gso/recentreturns'

import ToRepaired from './gso/torepaired'
import LossDamageCases from './gso/lossdamagecases'
import GsoPayments from './gso/payments'
import GsoHistory from './gso/history'
import ItemsMasterData from './gso/itemsmasterdata'
import IssuanceApproval from './gso/issuanceapproval'
import Notifications from './gso/notifications'
import GsoHeadNotifications from './gsohead/gsoheadnotifications'
import GsoHeadProfile from './gsohead/gsoheadprofile'
import GsoHeadESignature from './gsohead/esignature'
import RequesterVerification from './gso/requesterverification'
import GsoAuditLogs from './gso/auditlogs'
import GsoProfile from './gso/profilesettings'
import ServiceWorkboard from './gso/serviceworkboard'
import ITSSSupportQueue from './itstaff/itsssupportqueue'
import AdminSupportQueue from './admin/supportqueue'
import AdminRepairMaintenance from './admin/repairmaintenance'



import Login from './auth/login'
import Register from './auth/register'
import ForgotPassword from './auth/forgotpassword'
import ResetOtp from './auth/resetotp'
import ResetPassword from './auth/resetpassword'
import VerifyEmailOtp from './auth/verifyemailotp'


import LandingHome from './landing/home'
import { ApiError, clearAuthSession, dashboardPathForRoles, getCurrentUser, hasAuthToken } from './auth/authApi'
import USBScannerMonitor from './components/scanner/USBScannerMonitor'
import BrandLoader from './components/BrandLoader'
// Sign-in hand-off: one logo loader lives above the routes, so it never unmounts between the login page and the dashboard.
type LoaderState = { label: string; leaving: boolean } | null
const LoaderContext = createContext({ release: () => {} })
// Page arrival effect: content fades in softly.
const handoffCss = '@keyframes asset-enter{from{opacity:0.6}to{opacity:1}}@keyframes asset-fade{from{opacity:0.6}to{opacity:1}}'

function ProtectedDashboard({ requiredRole, children }: { requiredRole: string | string[]; children: ReactNode }) {
  const [status, setStatus] = useState<'checking' | 'ready' | 'error'>('checking')
  // A string key keeps the check stable when a route passes a list of roles on every render.
  const roleKey = Array.isArray(requiredRole) ? requiredRole.join(',') : requiredRole
  const { release } = useContext(LoaderContext)

  useEffect(() => {
    let active = true
    const allowedRoles = roleKey.split(',')

    if (!hasAuthToken()) {
      window.location.replace('/login')
      return () => { active = false }
    }

    getCurrentUser()  
      .then((user) => {
        if (!active) return
        if (user.roles.some((role) => allowedRoles.includes(role))) {
          setStatus('ready')
          return
        }

        const destination = dashboardPathForRoles(user.roles)
        if (destination) window.location.replace(destination)
        else {
          clearAuthSession()
          window.location.replace('/login')
        }
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof ApiError && error.status === 401) {
          clearAuthSession()
          window.location.replace('/login')
          return
        }
        setStatus('error')
      })

    return () => { active = false }
  }, [roleKey])


  // Account ready or failed: let the sign-in loader fade out (no-op on a normal page load).
  useEffect(() => {
    if (status !== 'checking') release()
  }, [status, release])

  if (status === 'error') {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-6 font-['Plus_Jakarta_Sans'] text-slate-900">
        <div className="max-w-md text-center">
          <p className="text-sm font-semibold text-slate-600">Unable to connect to the backend to verify your account.</p>
          <a href="/login" className="mt-3 inline-block text-sm font-bold text-blue-600 hover:underline">Return to sign in</a>
        </div>
      </main>
    )
  }

  // No loading screen on normal page loads: the page stays empty while the account is checked, then fades in.
  if (status !== 'ready') return null

  return (
    <>
      {/* Every page fades in softly once it is ready. */}
      <div style={{ animation: 'asset-enter 0.2s ease-out both' }}>{children}</div>
      <USBScannerMonitor />
    </>
  )
}

function AppRoutes({ onSubmitting, onSignedIn }: { onSubmitting: (busy: boolean) => void; onSignedIn: (destination: string) => void }) {
  const path = window.location.pathname

  if (path === '/about' || path === '/faq' || path === '/contact') {
    return <LandingHome />
  }
  if (path === '/' || path === '/dashboard') return <LandingHome />

  if (path === '/issuance-approval') return <IssuanceApproval />

  if (path === '/admin' || path === '/admin/dashboard') {
    return <ProtectedDashboard requiredRole="IT_ADMIN"><AdminDashboard /></ProtectedDashboard>
  }
  if (path === '/admin/support-queue') {
    return <ProtectedDashboard requiredRole="IT_ADMIN"><AdminSupportQueue /></ProtectedDashboard>
  }
  if (path === '/admin/repair') {
    return <ProtectedDashboard requiredRole="IT_ADMIN"><AdminRepairMaintenance /></ProtectedDashboard>
  }
  if (path === '/admin/history') {
    return <ProtectedDashboard requiredRole="IT_ADMIN"><AdminHistory /></ProtectedDashboard>
  }
  if (path === '/admin/audit-logs') {
    return <ProtectedDashboard requiredRole="IT_ADMIN"><AuditLogs /></ProtectedDashboard>
  }
  if (path === '/admin/returns') {
    return <ProtectedDashboard requiredRole="IT_ADMIN"><ReturnsReview /></ProtectedDashboard>
  }
  if (path === '/admin/users') {
    return <ProtectedDashboard requiredRole="IT_ADMIN"><UserManagement /></ProtectedDashboard>
  }
  if (path === '/admin/notifications') {
    return <ProtectedDashboard requiredRole="IT_ADMIN"><AdminNotifications /></ProtectedDashboard>
  }
  if (path === '/admin/profile') {
    return <ProtectedDashboard requiredRole="IT_ADMIN"><AdminProfile /></ProtectedDashboard>
  }
  if (path === '/itss' || path === '/itss/dashboard') {
    return <ProtectedDashboard requiredRole="IT_STAFF"><ITStaffDashboard /></ProtectedDashboard>
  }
  if (path === '/itss/service-workboard') {
    // Computer lab notifications link here for both IT Staff and IT Admin accounts.
    return <ProtectedDashboard requiredRole={['IT_STAFF', 'IT_ADMIN']}><ITSSSupportQueue /></ProtectedDashboard>
  }
  if (path === '/gso-head' || path === '/gso-head/dashboard') {
    return <ProtectedDashboard requiredRole="GSO_HEAD"><GsoHeadDashboard /></ProtectedDashboard>
  }
  if (path === '/gso-head/items') {
    return <ProtectedDashboard requiredRole="GSO_HEAD"><ItemsMasterData readOnly /></ProtectedDashboard>
  }
  if (path === '/gso-head/issuance-history') {
    return <ProtectedDashboard requiredRole="GSO_HEAD"><GsoHeadIssuanceRecord /></ProtectedDashboard>
  }
  if (path === '/gso-head/notifications') {
    return <ProtectedDashboard requiredRole="GSO_HEAD"><GsoHeadNotifications /></ProtectedDashboard>
  }
  if (path === '/gso-head/profile') {
    return <ProtectedDashboard requiredRole="GSO_HEAD"><GsoHeadProfile /></ProtectedDashboard>
  }
  if (path === '/gso-head/esignature') {
    return <ProtectedDashboard requiredRole="GSO_HEAD"><GsoHeadESignature /></ProtectedDashboard>
  }
  if (path === '/gso-head/audit-logs') {
    return <ProtectedDashboard requiredRole="GSO_HEAD"><GsoAuditLogs /></ProtectedDashboard>
  }
  if (path === '/gso-head/requests') {
    return <ProtectedDashboard requiredRole="GSO_HEAD"><HeadApproval /></ProtectedDashboard>
  }
  if (path === '/gso/items') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><ItemsMasterData /></ProtectedDashboard>
  }
  if (path === '/gso/notifications') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><Notifications /></ProtectedDashboard>
  }
  if (path === '/gso/profile') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><GsoProfile /></ProtectedDashboard>
  }
  if (path === '/gso/audit-logs') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><GsoAuditLogs /></ProtectedDashboard>
  }
  if (path === '/admin/requester-verification') {
    return <ProtectedDashboard requiredRole="IT_ADMIN"><RequesterVerification admin /></ProtectedDashboard>
  }
  if (path === '/gso/employees') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><EmployeeMasterData /></ProtectedDashboard>
  }
  if (path === '/gso/main-issuance') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><MainIssuance /></ProtectedDashboard>
  }
  if (path === '/gso/asset-labels') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><AssetLabels /></ProtectedDashboard>
  }
  if (path === '/gso/purchase-requisitions') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><GsoPurchaseRequisitions /></ProtectedDashboard>
  }
  // Saved notifications still link to the old paths, so they keep opening this page.
  if (path === '/gso/procurement' || path === '/gso/finance-handoff' || path === '/gso/items-to-buy') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><GsoProcurement /></ProtectedDashboard>
  }
  if (path === '/gso/return-items') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><ReturnItems /></ProtectedDashboard>
  }
  if (path === '/gso/return-many') {
    // Old link: the many-unit mode now lives on Return Items.
    return <ProtectedDashboard requiredRole="GSO_STAFF"><ReturnItems /></ProtectedDashboard>
  }
  if (path === '/gso/recent-returns') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><RecentReturns /></ProtectedDashboard>
  }
  if (path === '/gso/to-be-repaired') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><ToRepaired /></ProtectedDashboard>
  }
  if (path === '/gso/payments') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><GsoPayments /></ProtectedDashboard>
  }
  if (path === '/gso/loss-damage-cases') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><LossDamageCases /></ProtectedDashboard>
  }
  if (path === '/gso/history') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><GsoHistory /></ProtectedDashboard>
  }
  if (path === '/gso/service-workboard') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><ServiceWorkboard /></ProtectedDashboard>
  }
  if (path === '/gso/facility-reservations' || path === '/gso/facility-use-permits') {
    window.location.replace('/gso')
    return null
  }
  if (path === '/gso' || path === '/gso/dashboard') {
    return <ProtectedDashboard requiredRole="GSO_STAFF"><GsoDashboard /></ProtectedDashboard>
  }
  if (path === '/requester/request-center' || path === '/borrower/request-center') {
    return <ProtectedDashboard requiredRole="BORROWER"><RequestCenter /></ProtectedDashboard>
  }
  if (path === '/requester/requests/new' || path === '/borrower/requests/new') {
    return <ProtectedDashboard requiredRole="BORROWER"><RequestItem /></ProtectedDashboard>
  }
  if (path === '/requester/my-requests' || path === '/borrower/my-requests') {
    return <ProtectedDashboard requiredRole="BORROWER"><MyRequests /></ProtectedDashboard>
  }
  if (path === '/requester/issued-items' || path === '/borrower/issued-items') {
    return <ProtectedDashboard requiredRole="BORROWER"><RequesterIssuedItems /></ProtectedDashboard>
  }
  if (path === '/requester/profile' || path === '/borrower/profile') {
    return <ProtectedDashboard requiredRole="BORROWER"><RequesterProfile /></ProtectedDashboard>
  }
  if (path === '/requester/my-activities' || path === '/borrower/my-activities') {
    return <ProtectedDashboard requiredRole="BORROWER"><MyActivities /></ProtectedDashboard>
  }
  if (path === '/requester/notifications' || path === '/borrower/notifications') {
    return <ProtectedDashboard requiredRole="BORROWER"><RequesterNotifications /></ProtectedDashboard>
  }
  if (path === '/requester/return-items' || path === '/borrower/return-items') {
    return <ProtectedDashboard requiredRole="BORROWER"><RequesterReturnItems /></ProtectedDashboard>
  }
  if (/^\/(?:requester|borrower)\/requests\/\d+$/.test(path)) {
    return <ProtectedDashboard requiredRole="BORROWER"><RequestDetail /></ProtectedDashboard>
  }
  if (path === '/requester' || path === '/requester/dashboard' || path === '/borrower' || path === '/borrower/dashboard') {
    return <ProtectedDashboard requiredRole="BORROWER"><RequesterDashboard /></ProtectedDashboard>
  }
  if (path === '/login' && window.location.hash === '#forgot-password') return <ForgotPassword />
  if (path === '/login') return <Login onSubmitting={onSubmitting} onSignedIn={onSignedIn} />
  if (path === '/register') return <Register />
  if (path === '/forgot-password') return <ForgotPassword />
  if (path === '/reset-otp') return <ResetOtp />
  if (path === '/reset-password') return <ResetPassword />
  if (path === '/verify-email') return <VerifyEmailOtp />

  return <LandingHome />
}

export default function App() {
  const [overlay, setOverlay] = useState<LoaderState>(null)

  const release = useCallback(() => {
    setOverlay((current) => (current ? { ...current, leaving: true } : current))
    window.setTimeout(() => setOverlay((current) => (current?.leaving ? null : current)), 500)
  }, [])

  const handleSubmitting = useCallback((busy: boolean) => {
    if (busy) setOverlay({ label: 'Signing you in', leaving: false })
    else release()
  }, [release])

  const handleSignedIn = useCallback((destination: string) => {
    // Opens the dashboard inside the app, with no reload. The same loader stays up; only its label changes.
    window.history.replaceState(null, '', destination)
    setOverlay({ label: 'Checking your account', leaving: false })
  }, [])

  return (
    <LoaderContext.Provider value={{ release }}>
      <style>{handoffCss}</style>
      {/* Every page fades in when it opens. Keyed by path, so each page change plays it. */}
      <div key={window.location.pathname} style={{ animation: 'asset-fade 0.2s ease-out both' }}>
        <AppRoutes onSubmitting={handleSubmitting} onSignedIn={handleSignedIn} />
      </div>
      {overlay && <BrandLoader label={overlay.label} leaving={overlay.leaving} />}
    </LoaderContext.Provider>
  )
}
