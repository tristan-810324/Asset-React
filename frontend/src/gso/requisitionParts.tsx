import { useState, type ReactNode } from 'react'
import type { ServiceRequest, PurchaseRequisitionLine, PurchaseRequisitionReceipt, StaffRoute } from '../requesters/requesterApi'
import { formatDate, formatDateTime } from '../requesters/requesterrequestutils'
import { LINE_STATUS, ROUTES, formText, linesOf } from './requisitionFlow'

export const fieldLabel = 'mb-1.5 block text-[0.62rem] font-extrabold uppercase tracking-wide text-slate-600'
export const fieldInput = 'h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900 outline-none transition focus:border-[#24409a] focus:ring-4 focus:ring-[#e4e8fb]'

const routeOrder: StaffRoute[] = ['ISSUE', 'HEAD_ISSUE', 'PURCHASE']

export function RoutePill({ route }: { route: StaffRoute }) {
  const info = ROUTES[route]
  return <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.6rem] font-extrabold ${info.tone}`}>
    <span className={`grid h-4 w-4 place-items-center rounded-full text-[0.5rem] font-black ${info.solid}`}>{info.step}</span>{info.label}
  </span>
}

export function LineStatusBadge({ status }: { status: string }) {
  const info = LINE_STATUS[status] || { label: status, tone: 'bg-slate-100 text-slate-600' }
  return <span className={`shrink-0 rounded-lg px-2 py-1 text-[0.6rem] font-extrabold ${info.tone}`}>{info.label}</span>
}

// The three routes and their rules, so both GSO Staff and the GSO Head read the same conditions.
export function RouteLegend({ onDark = false }: { onDark?: boolean }) {
  return <div className="grid gap-2 sm:grid-cols-3">
    {routeOrder.map((route) => {
      const info = ROUTES[route]
      return <div key={route} className={onDark ? 'rounded-2xl border border-white/10 bg-white/8 px-4 py-3' : `rounded-xl border p-3 ${info.tone}`}>
        <div className="flex items-center gap-2">
          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[0.62rem] font-black ${onDark ? 'bg-white/10 text-[#e0e4fa]' : info.solid}`}>{info.step}</span>
          <p className={`text-xs font-black ${onDark ? 'text-white' : ''}`}>{info.label}</p>
        </div>
        <p className={`mt-1.5 text-[0.65rem] font-semibold leading-relaxed ${onDark ? 'text-[#e0e4fa]' : 'opacity-90'}`}>{info.rule}</p>
        <p className={`mt-1 text-[0.56rem] font-extrabold uppercase tracking-[0.12em] ${onDark ? 'text-[#c3c8f0]/80' : 'opacity-70'}`}>{info.who}</p>
      </div>
    })}
  </div>
}

export type TabOption<T extends string> = { key: T; label: string; count: number; needsAction?: boolean }

export function TabBar<T extends string>({ tabs, active, onChange, label, accent = 'blue' }: {
  tabs: TabOption<T>[]
  active: T
  onChange: (tab: T) => void
  label: string
  accent?: 'blue' | 'indigo'
}) {
  const on = accent === 'blue' ? 'border-[#1e3a8a] bg-[#1e3a8a] shadow-[#1e3a8a]/20' : 'border-[#1e3a8a] bg-[#1e3a8a] shadow-[#1e3a8a]/20'
  const badge = accent === 'blue' ? 'bg-[#eef0fd] text-[#182f74]' : 'bg-[#eef0fd] text-[#152866]'
  return <div role="tablist" aria-label={label} className="flex gap-2 overflow-x-auto pb-1">
    {tabs.map((tab) => {
      const selected = tab.key === active
      return <button key={tab.key} type="button" role="tab" aria-selected={selected} onClick={() => onChange(tab.key)} className={`flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#e0e4fa] ${selected ? `${on} text-white shadow-sm` : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'}`}>
        {tab.label}
        <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[0.58rem] ${selected ? 'bg-white/20 text-white' : tab.needsAction && tab.count ? badge : 'bg-slate-100 text-slate-500'}`}>{tab.count}</span>
      </button>
    })}
  </div>
}

function Fact({ label, value, tone = 'text-slate-800' }: { label: string; value: ReactNode; tone?: string }) {
  return <div className="min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm shadow-slate-200/60">
    <dt className="text-[0.6rem] font-extrabold uppercase tracking-wide text-slate-500">{label}</dt>
    <dd className={`mt-1 truncate text-sm font-black ${tone}`}>{value}</dd>
  </div>
}

export function RequestSummary({ request, statusLabel, statusTone }: { request: ServiceRequest; statusLabel: string; statusTone: string }) {
  const form = request.formData
  const urgent = form.urgency === 'Urgent'
  const purpose = formText(form.purpose)
  const remarks = formText(form.remarks)
  return <div>
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
      <div className="min-w-0">
        <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-[#182f74]">{request.referenceNo}</p>
        <h3 className="mt-1 text-lg font-black text-slate-900">{formText(form.requesterName) || request.requesterName}</h3>
        <p className="mt-1 text-xs font-semibold text-slate-600">{[formText(form.requesterEmployeeCode), formText(form.departmentOrganization) || 'Department not set'].filter(Boolean).join(' · ')}</p>
        {formText(form.requesterPosition) && <p className="mt-0.5 text-[0.65rem] text-slate-500">{formText(form.requesterPosition)}</p>}
      </div>
      <span className={`rounded-full px-2.5 py-1.5 text-[0.62rem] font-extrabold ${statusTone}`}>{statusLabel}</span>
    </div>
    <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
      <Fact label="Date needed" value={formText(form.requiredDate) ? formatDate(String(form.requiredDate)) : 'Not set'} tone={urgent ? 'text-rose-700' : undefined} />
      <Fact label="Submitted" value={formatDate(request.createdAt)} />
      <Fact label="Items" value={`${linesOf(request).length} item${linesOf(request).length === 1 ? '' : 's'}`} />
    </dl>
    {urgent && <p className="mt-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[0.68rem] font-semibold text-rose-800"><span className="font-extrabold">Urgent:</span> {formText(form.urgentReason) || 'No reason given.'}</p>}
    {(purpose || remarks) && <div className="mt-2 rounded-xl border border-slate-200 bg-white px-3.5 py-3 shadow-sm shadow-slate-200/60">
      {purpose && <p className="text-[0.68rem] leading-relaxed text-slate-700"><span className="font-extrabold text-slate-500">Purpose: </span>{purpose}</p>}
      {remarks && <p className="mt-1 text-[0.68rem] leading-relaxed text-slate-600"><span className="font-extrabold text-slate-500">Remarks: </span>{remarks}</p>}
    </div>}
  </div>
}

function QuantityTile({ label, value, tone }: { label: string; value: number; tone: string }) {
  return <div className={`rounded-xl border px-3 py-2 ${tone}`}>
    <p className="text-[0.58rem] font-extrabold uppercase tracking-wide opacity-75">{label}</p>
    <p className="mt-0.5 text-lg font-black leading-none">{value}</p>
  </div>
}

export function QuantityChips({ line }: { line: PurchaseRequisitionLine }) {
  return <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
    <QuantityTile label="Requested" value={line.requestedQuantity} tone="border-slate-200 bg-slate-50 text-slate-800" />
    {line.reservedQuantity > 0 && <QuantityTile label="Reserved" value={line.reservedQuantity} tone="border-emerald-100 bg-emerald-50 text-emerald-800" />}
    {line.financeQuantity > 0 && <QuantityTile label="To buy" value={line.financeQuantity} tone="border-[#e4e8fb] bg-[#eef0fd] text-[#182f74]" />}
    {line.issuedQuantity > 0 && <QuantityTile label="Issued" value={line.issuedQuantity} tone="border-[#e0e4fa] bg-[#eef0fd] text-[#182f74]" />}
  </div>
}

// Takes one linked delivery back. A short inline question comes first, so a stray click cannot undo it.
function UndoDelivery({ receipt, onUndo }: { receipt: PurchaseRequisitionReceipt; onUndo: (receiptId: string) => Promise<void> }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function undo() {
    setBusy(true)
    setError('')
    try {
      await onUndo(receipt.id)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to undo this delivery.')
    } finally {
      setBusy(false)
    }
  }

  if (!confirming) return <button type="button" onClick={() => setConfirming(true)} className="rounded-md px-1.5 py-0.5 text-[0.62rem] font-extrabold text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100">Undo</button>
  return <div className="basis-full rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5">
    <p className="text-[0.68rem] font-semibold leading-relaxed text-amber-900">Undo this delivery? The {receipt.quantity} {receipt.unitOfMeasure} go back to “waiting for purchase” and the stock is released. You can link it again later.</p>
    {error && <p role="alert" className="mt-1.5 text-[0.65rem] font-semibold text-rose-700">{error}</p>}
    <div className="mt-2 flex justify-end gap-2">
      <button type="button" disabled={busy} onClick={() => { setConfirming(false); setError('') }} className="rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-[0.65rem] font-extrabold text-amber-900 transition hover:bg-amber-100 disabled:opacity-50">Keep it</button>
      <button type="button" disabled={busy} onClick={() => void undo()} className="rounded-lg bg-rose-600 px-3 py-1.5 text-[0.65rem] font-extrabold text-white transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60">{busy ? 'Undoing…' : 'Yes, undo'}</button>
    </div>
  </div>
}

// The purchased deliveries linked to one requisition item: what arrived, how many, the receipt, who, and when.
// With `onUndo`, GSO Staff can take a delivery back until its units are issued; an undone record stays listed.
// Units logged together (same receipt, recorder, minute and unit) show as one row with a code range.
// Open the row to see each unit and undo one. Undone deliveries stay listed on their own.
export function DeliveryRecords({ line, onUndo }: { line: PurchaseRequisitionLine; onUndo?: (receiptId: string) => Promise<void> }) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})
  const receipts = line.receipts || []
  if (!receipts.length) return null
  const received = receipts.filter((receipt) => !receipt.voidedAt).reduce((total, receipt) => total + Number(receipt.quantity), 0)
  const canUndo = Boolean(onUndo) && !['HANDOVER_PENDING', 'ISSUED', 'REJECTED', 'CANCELLED'].includes(line.routeStatus)

  const renderReceipt = (receipt: PurchaseRequisitionReceipt) => receipt.voidedAt
    ? <li key={receipt.id} className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-slate-500">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span className="text-xs font-bold line-through">{receipt.quantity} {receipt.unitOfMeasure} · {receipt.itemCode}</span>
        <span className="text-[0.62rem] font-semibold">{formatDateTime(receipt.receivedAt)}</span>
      </div>
      <p className="mt-0.5 text-[0.62rem] font-semibold">Undone by {receipt.voidedBy || 'GSO Staff'} · {formatDateTime(receipt.voidedAt)}</p>
    </li>
    : <li key={receipt.id} className="rounded-lg border border-slate-200 bg-white px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span className="text-xs font-extrabold text-slate-800">{receipt.quantity} {receipt.unitOfMeasure} · {receipt.itemCode}</span>
        <span className="text-[0.62rem] font-semibold text-slate-500">{formatDateTime(receipt.receivedAt)}</span>
      </div>
      <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="text-[0.65rem] text-slate-600">
          Receipt/invoice: <span className="font-bold text-slate-800">{receipt.receiptReference || 'Not recorded'}</span>
          <span className="text-slate-400"> · </span>Recorded by {receipt.receivedBy || 'GSO Staff'}
        </p>
        {canUndo && onUndo && <UndoDelivery receipt={receipt} onUndo={onUndo} />}
      </div>
    </li>

  // Build the rows in order: a group of same-time units becomes one entry at its first position.
  const groups = new Map<string, PurchaseRequisitionReceipt[]>()
  const entries: Array<{ key: string; receipt?: PurchaseRequisitionReceipt; group?: PurchaseRequisitionReceipt[] }> = []
  for (const receipt of receipts) {
    if (receipt.voidedAt) { entries.push({ key: receipt.id, receipt }); continue }
    const key = [receipt.receiptReference || '', receipt.receivedBy || '', String(receipt.receivedAt || '').slice(0, 16), receipt.unitOfMeasure].join('|')
    const existing = groups.get(key)
    if (existing) { existing.push(receipt); continue }
    const group = [receipt]
    groups.set(key, group)
    entries.push({ key, group })
  }

  return <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
    <p className="text-[0.62rem] font-extrabold uppercase tracking-wide text-slate-500">Delivery records · {received} received</p>
    <ul className="mt-2 space-y-1.5">
      {entries.map((entry) => {
        if (entry.receipt) return renderReceipt(entry.receipt)
        const group = entry.group || []
        if (group.length === 1) return renderReceipt(group[0])
        const sorted = [...group].sort((a, b) => a.itemCode.localeCompare(b.itemCode, undefined, { numeric: true }))
        const first = sorted[0]
        const last = sorted[sorted.length - 1]
        const total = group.reduce((sum, receipt) => sum + Number(receipt.quantity), 0)
        const isOpen = Boolean(openGroups[entry.key])
        return <li key={entry.key} className="rounded-lg border border-slate-200 bg-white px-3 py-2">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <span className="text-xs font-extrabold text-slate-800">{total} {first.unitOfMeasure} · {first.itemCode} – {last.itemCode}</span>
            <span className="text-[0.62rem] font-semibold text-slate-500">{formatDateTime(first.receivedAt)}</span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <p className="text-[0.65rem] text-slate-600">
              Receipt/invoice: <span className="font-bold text-slate-800">{first.receiptReference || 'Not recorded'}</span>
              <span className="text-slate-400"> · </span>Recorded by {first.receivedBy || 'GSO Staff'}
            </p>
            <button type="button" aria-expanded={isOpen} onClick={() => setOpenGroups((current) => ({ ...current, [entry.key]: !isOpen }))} className="rounded-md px-1.5 py-0.5 text-[0.62rem] font-extrabold text-[#182f74] transition hover:bg-[#eef0fd] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#e0e4fa]">
              {isOpen ? 'Hide units' : `Show all ${group.length} units`}
            </button>
          </div>
          {isOpen && <ul className="mt-2 space-y-1.5">{sorted.map(renderReceipt)}</ul>}
        </li>
      })}
    </ul>
  </div>
}

export function Banner({ tone, children }: { tone: 'error' | 'success' | 'info' | 'warning'; children: ReactNode }) {
  const tones = {
    error: 'border-rose-200 bg-rose-50 text-rose-700',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    info: 'border-[#c3c8f0] bg-[#eef0fd] text-[#182f74]',
    warning: 'border-amber-200 bg-amber-50 text-amber-900',
  }
  return <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-3 py-2.5 text-xs font-semibold leading-relaxed ${tones[tone]}`}>{children}</p>
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="grid min-h-56 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
    <div><p className="text-sm font-extrabold text-slate-700">{title}</p><p className="mt-1 text-xs leading-relaxed text-slate-500">{detail}</p></div>
  </div>
}
