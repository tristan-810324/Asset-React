import { useCallback, useEffect, useMemo, useState } from 'react'
import { listGsoRequests, REQUEST_TYPE_LABELS, updateGsoRequestStatus, type ServiceRequest } from '../requesters/requesterApi'

const typeOptions = [
  ['BORROWING', 'Borrowing'],
  ['FACILITY_USE', 'Facility use'],
  ['JOB_REQUEST', 'Job / service'],
  ['ISSUANCE_REQUEST', 'Item issuance'],
  ['LOSS_DAMAGE_REPORT', 'Loss / damage'],
]

const actionsFor = (request: ServiceRequest) => {
  const common = ['Submitted', 'Under Review', 'Needs Information'].includes(request.status)
    ? ['Under Review', 'Needs Information', 'Approved', 'Rejected']
    : []

  if (request.requestType === 'BORROWING') {
    if (request.status === 'Approved') return ['Ready for Pickup']
    if (request.status === 'Ready for Pickup') return ['Issued']
    if (request.status === 'Return Requested') return ['Returned', 'For Repair']
    if (request.status === 'For Repair') return ['Returned']
    if (request.status === 'Returned') return ['Closed']
  } else if (request.requestType === 'JOB_REQUEST') {
    // Jobs are claimed, worked, and closed in the Service Operations, so this inbox does not change them.
    return []
  } else if (request.status === 'Approved') {
    return request.requestType === 'LOSS_DAMAGE_REPORT' ? ['In Progress', 'Completed', 'Closed'] : ['Completed', 'Closed']
  } else if (request.status === 'In Progress' || request.status === 'Completed') {
    return request.status === 'In Progress' ? ['Completed'] : ['Closed']
  }

  return common
}

const statusTone = (status: string) => ['Approved', 'Ready for Pickup', 'Returned', 'Completed', 'Closed'].includes(status)
  ? 'bg-emerald-50 text-emerald-700'
  : ['Rejected', 'Cancelled', 'For Repair'].includes(status)
    ? 'bg-rose-50 text-rose-700'
    : status === 'Needs Information'
      ? 'bg-amber-50 text-amber-800'
      : 'bg-[#eef0fd] text-[#182f74]'

const dateInputToday = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function formatFormValue(value: unknown) {
  if (Array.isArray(value)) {
    return value.map((entry) => typeof entry === 'object' && entry !== null
      ? Object.values(entry).map(String).join(' · ')
      : String(entry)).join('; ')
  }
  if (typeof value === 'object' && value !== null) return JSON.stringify(value)
  return String(value ?? '—')
}

export default function RequesterRequestInbox({ initialType = '' }: { initialType?: string }) {
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [type, setType] = useState(initialType)
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [reviewNote, setReviewNote] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [conditionOut, setConditionOut] = useState('Good')
  const [conditionIn, setConditionIn] = useState('Good')
  // Condition of each returned item, by asset id; empty until GSO inspects it.
  const [assetConditions, setAssetConditions] = useState<Record<string, string>>({})
  const [busyStatus, setBusyStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadRequests = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await listGsoRequests({ type, status, search })
      setRequests(data)
      setSelectedId((current) => data.some((request) => request.id === current) ? current : data[0]?.id || '')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load the GSO request inbox.')
    } finally {
      setLoading(false)
    }
  }, [search, status, type])

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadRequests() }, search ? 250 : 0)
    return () => window.clearTimeout(timer)
  }, [loadRequests, search])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReviewNote('')
    setDueDate('')
    setConditionOut('Good')
    setConditionIn('Good')
  }, [selectedId])

  const selected = useMemo(() => requests.find((request) => request.id === selectedId) || null, [requests, selectedId])
  const selectedReturnDate = selected?.formData.returnDate ?? ''
  const selectedActions = useMemo(() => selected ? actionsFor(selected) : [], [selected])
  const selectedFormEntries = useMemo(() => selected
    ? Object.entries(selected.formData).filter(([key]) => key !== 'responseMessages')
    : [], [selected])

  async function updateStatus(nextStatus: string) {
    if (!selected) return
    const issueDueDate = dueDate || selected.formData.returnDate || ''
    if (nextStatus === 'Issued' && issueDueDate < dateInputToday()) {
      setDueDate('')
      setError('Choose a due date on or after today before recording the issuance.')
      return
    }

    // A return from the requester is inspected item by item; nothing is assumed to be Good.
    const isInspectingReturn = selected.status === 'Return Requested' && (nextStatus === 'Returned' || nextStatus === 'For Repair')
    let conditionsIn: Record<string, string> | undefined
    if (isInspectingReturn) {
      const openAssets = selected.assets.filter((asset) => !asset.returnedAt)
      if (openAssets.some((asset) => !assetConditions[asset.id])) {
        setError('Choose the condition of each returned item first.')
        return
      }
      conditionsIn = Object.fromEntries(openAssets.map((asset) => [asset.id, assetConditions[asset.id]]))
      const damaged = Object.values(conditionsIn).some((condition) => ['Needs Repair', 'Under Maintenance', 'Unserviceable'].includes(condition))
      if (damaged && nextStatus === 'Returned') {
        setError('An item came back damaged, so choose For Repair.')
        return
      }
      if (!damaged && nextStatus === 'For Repair') {
        setError('Nothing came back damaged, so choose Returned.')
        return
      }
      if (damaged && !reviewNote.trim()) {
        setError('Describe the damage in the review note.')
        return
      }
    }

    setBusyStatus(nextStatus)
    setError('')
    setMessage('')
    try {
      const updated = await updateGsoRequestStatus(selected.id, {
        status: nextStatus,
        note: reviewNote,
        ...(nextStatus === 'Issued' ? { dueDate: issueDueDate, conditionOut } : {}),
        ...(isInspectingReturn
          ? { conditionsIn }
          : nextStatus === 'Returned' || nextStatus === 'For Repair'
            ? { conditionIn: nextStatus === 'For Repair' && conditionIn === 'Good' ? 'Needs Repair' : conditionIn }
            : {}),
      })
      setRequests((current) => current.map((request) => request.id === updated.id ? updated : request))
      setReviewNote('')
      setMessage(`${updated.referenceNo} updated to ${updated.status}.`)
      if (nextStatus === 'Issued') setDueDate('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to update the request.')
    } finally {
      setBusyStatus('')
    }
  }

  const summary = [
    { label: 'New / in review', count: requests.filter((request) => ['Submitted', 'Under Review'].includes(request.status)).length, tone: 'bg-[#eef0fd] text-[#182f74]' },
    { label: 'Needs requester info', count: requests.filter((request) => request.status === 'Needs Information').length, tone: 'bg-amber-50 text-amber-800' },
    { label: 'Approved / active', count: requests.filter((request) => ['Approved', 'Ready for Pickup', 'Issued', 'Return Requested', 'In Progress'].includes(request.status)).length, tone: 'bg-emerald-50 text-emerald-700' },
  ]

  return (
    <section className="overflow-hidden rounded-2xl border-2 border-slate-300/80 bg-white shadow-md shadow-slate-300/35 ring-1 ring-slate-900/5" aria-label="Requester submissions">
      <div className="border-b border-slate-100 bg-slate-50/60 px-5 py-5 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#c3c8f0] bg-white px-2.5 py-1 text-[0.58rem] font-extrabold uppercase tracking-[0.14em] text-[#182f74]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live database queue
            </span>
            <h2 className="mt-2 text-lg font-black tracking-tight text-slate-900">Requester Submissions</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">Review school service requests and track borrowing activity. Item requisitions are handled in <a href="/gso/purchase-requisitions" className="font-extrabold text-[#182f74] underline-offset-2 hover:underline">Purchase Requisitions</a>.</p>
          </div>
          <button type="button" onClick={() => void loadRequests()} disabled={loading} className="self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-extrabold text-slate-600 shadow-sm transition hover:border-[#c3c8f0] hover:text-[#182f74] disabled:cursor-wait disabled:opacity-60 lg:self-auto">
            {loading ? 'Refreshing…' : 'Refresh queue'}
          </button>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {summary.map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
              <span className="text-[0.66rem] font-bold text-slate-500">{item.label}</span>
              <span className={`grid h-7 min-w-7 place-items-center rounded-lg px-1 text-xs font-black ${item.tone}`}>{item.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid min-w-0 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="min-w-0 border-b border-slate-100 p-4 sm:p-5 xl:border-b-0 xl:border-r">
          <div className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-[1fr_1fr_1.3fr]">
            <select aria-label="Filter by request type" value={type} onChange={(event) => setType(event.target.value)} className="h-10 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none focus:border-[#8b98de] focus:ring-4 focus:ring-[#e0e4fa]">
              <option value="">All request types</option>
              {typeOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none focus:border-[#8b98de] focus:ring-4 focus:ring-[#e0e4fa]">
              <option value="">All statuses</option>
              {['Submitted', 'Under Review', 'Needs Information', 'Approved', 'Rejected', 'Ready for Pickup', 'Issued', 'Return Requested', 'Returned', 'For Repair', 'In Progress', 'Completed', 'Closed', 'Cancelled'].map((item) => <option key={item}>{item}</option>)}
            </select>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search reference or requester" aria-label="Search requests" className="h-10 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none placeholder:font-medium placeholder:text-slate-400 focus:border-[#8b98de] focus:ring-4 focus:ring-[#e0e4fa] sm:col-span-2 2xl:col-span-1" />
          </div>

          {error && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700">{error}</p>}
          {message && <p role="status" className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-700">{message}</p>}

          <div className="inventory-list-scrollbar mt-3 max-h-144 overflow-y-auto rounded-xl border border-slate-100">
            {loading ? (
              <div className="grid min-h-40 place-items-center text-xs font-semibold text-slate-400">Loading requester submissions…</div>
            ) : requests.length === 0 ? (
              <div className="grid min-h-40 place-items-center px-5 text-center text-xs font-semibold text-slate-500">No requester submissions match these filters.</div>
            ) : requests.map((request) => (
              <button key={request.id} type="button" onClick={() => { setSelectedId(request.id); setReviewNote('') }} className={`block w-full border-b border-slate-100 p-3.5 text-left transition last:border-0 hover:bg-[#eef0fd]/50 ${selectedId === request.id ? 'bg-[#eef0fd]/70' : 'bg-white'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-black text-slate-800">{request.referenceNo}</p>
                    <p className="mt-1 truncate text-[0.68rem] font-bold text-slate-600">{request.title}</p>
                    <p className="mt-1 truncate text-[0.62rem] text-slate-400">{request.requesterName} · {request.requesterEmail}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[0.58rem] font-extrabold ${statusTone(request.status)}`}>{request.status}</span>
                </div>
                <p className="mt-2 text-[0.6rem] font-semibold text-slate-400">{REQUEST_TYPE_LABELS[request.requestType]} · {new Date(request.createdAt).toLocaleDateString('en-PH')}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0 p-4 sm:p-5">
          {!selected ? (
            <div className="grid min-h-80 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 text-center">
              <div>
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-[#eef0fd] text-[#1e3a8a]">
                  <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h16v14H4z" /><path d="M8 9h8M8 13h5" /></svg>
                </span>
                <p className="mt-3 text-sm font-extrabold text-slate-700">Select a request to review</p>
                <p className="mt-1 text-xs text-slate-500">Requester details, submitted information, and available actions will appear here.</p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-[#182f74]">{REQUEST_TYPE_LABELS[selected.requestType]}</p>
                  <h3 className="mt-1 text-base font-black text-slate-900">{selected.referenceNo}</h3>
                  <p className="mt-1 break-all text-xs font-semibold text-slate-600">{selected.requesterName} · {selected.requesterEmail}</p>
                  <p className="mt-1 text-[0.62rem] text-slate-400">Submitted {new Date(selected.createdAt).toLocaleString('en-PH')}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1.5 text-[0.62rem] font-extrabold ${statusTone(selected.status)}`}>{selected.status}</span>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="text-xs font-extrabold text-slate-800">Submitted information</h4>
                  <span className="text-[0.62rem] font-semibold text-slate-400">{selectedFormEntries.length} field{selectedFormEntries.length === 1 ? '' : 's'}</span>
                </div>
                {selectedFormEntries.length > 0 ? (
                  <dl className="mt-3 grid max-h-52 grid-cols-1 gap-2 overflow-y-auto rounded-xl bg-slate-50 p-3 sm:grid-cols-2">
                    {selectedFormEntries.map(([key, value]) => (
                      <div key={key} className="min-w-0 rounded-lg border border-slate-100 bg-white p-2.5">
                        <dt className="text-[0.56rem] font-extrabold uppercase tracking-wide text-slate-400">{key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}</dt>
                        <dd className="mt-1 wrap-break-word text-[0.68rem] font-semibold leading-relaxed text-slate-700">{formatFormValue(value)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">No additional form details were submitted.</p>
                )}
              </div>

              {selected.assets.length > 0 && (
                <div className="mt-3 rounded-xl border border-[#e0e4fa] bg-[#eef0fd]/50 p-3">
                  <p className="text-[0.6rem] font-extrabold uppercase tracking-wide text-[#182f74]">Linked inventory</p>
                  {selected.assets.map((asset) => <p key={asset.id} className="mt-1 text-[0.68rem] font-bold text-slate-700">{asset.itemName} ({asset.itemCode}) · {asset.quantity} {asset.unitOfMeasure}{asset.dueDate ? ` · Due ${asset.dueDate}` : ''}</p>)}
                </div>
              )}

              <div className="mt-4 border-t border-slate-100 pt-4">
                <label className="block">
                  <span className="mb-1.5 block text-[0.62rem] font-extrabold uppercase tracking-wide text-slate-500">Review note / decision reason</span>
                  <textarea value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} maxLength={2000} className="min-h-20 w-full resize-y rounded-xl border border-slate-200 bg-white p-3 text-xs font-medium outline-none focus:border-[#8b98de] focus:ring-4 focus:ring-[#e0e4fa]" placeholder="Required for Needs Information and Rejected; otherwise optional." />
                </label>

                {selectedActions.includes('Issued') && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label>
                      <span className="mb-1.5 block text-[0.6rem] font-extrabold uppercase tracking-wide text-slate-500">Due date</span>
                      <input type="date" min={dateInputToday()} value={dueDate || (selectedReturnDate >= dateInputToday() ? selectedReturnDate : '')} onChange={(event) => setDueDate(event.target.value)} required className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-bold outline-none focus:border-[#8b98de]" />
                    </label>
                    <label>
                      <span className="mb-1.5 block text-[0.6rem] font-extrabold uppercase tracking-wide text-slate-500">Condition on issue</span>
                      <select value={conditionOut} onChange={(event) => setConditionOut(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold outline-none focus:border-[#8b98de]">{['New', 'Good', 'Fair'].map((item) => <option key={item}>{item}</option>)}</select>
                    </label>
                  </div>
                )}

                {selected.status === 'Return Requested' && (
                  <fieldset className="mt-3">
                    <legend className="mb-1.5 text-[0.6rem] font-extrabold uppercase tracking-wide text-slate-500">Condition of each returned item</legend>
                    <div className="space-y-2">
                      {selected.assets.filter((asset) => !asset.returnedAt).map((asset) => (
                        <label key={asset.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2">
                          <span className="text-xs font-bold text-slate-700">{asset.quantity} {asset.unitOfMeasure} {asset.itemName}{asset.conditionOut ? ` (issued ${asset.conditionOut})` : ''}</span>
                          <select
                            value={assetConditions[asset.id] || ''}
                            onChange={(event) => setAssetConditions((current) => ({ ...current, [asset.id]: event.target.value }))}
                            aria-label={`Condition of ${asset.itemName} on return`}
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold outline-none focus:border-[#8b98de]"
                          >
                            <option value="" disabled>Choose condition</option>
                            {['New', 'Good', 'Fair', 'Needs Repair', 'Under Maintenance', 'Unserviceable'].map((item) => <option key={item}>{item}</option>)}
                          </select>
                        </label>
                      ))}
                    </div>
                    <p className="mt-1.5 text-[0.62rem] font-semibold text-slate-500">Damaged items go to For Repair and are not lent out again until repaired.</p>
                  </fieldset>
                )}

                {selected.status !== 'Return Requested' && selectedActions.some((action) => ['Returned', 'For Repair'].includes(action)) && (
                  <label className="mt-3 block">
                    <span className="mb-1.5 block text-[0.6rem] font-extrabold uppercase tracking-wide text-slate-500">Condition on return</span>
                    <select value={conditionIn} onChange={(event) => setConditionIn(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold outline-none focus:border-[#8b98de]">{['New', 'Good', 'Fair', 'Needs Repair', 'Under Maintenance', 'Unserviceable'].map((item) => <option key={item}>{item}</option>)}</select>
                  </label>
                )}

                {selected?.requestType === 'JOB_REQUEST' && (
                  <a href={`/gso/service-workboard?request=${encodeURIComponent(selected.id)}`} className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-[#1e3a8a] px-3.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#182f74]">Open in Service Operations</a>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedActions.map((action) => (
                    <button key={action} type="button" disabled={Boolean(busyStatus)} onClick={() => void updateStatus(action)} className={`rounded-xl px-3 py-2.5 text-[0.65rem] font-extrabold transition disabled:cursor-wait disabled:opacity-50 ${action === 'Rejected' ? 'border border-rose-100 bg-rose-50 text-rose-700 hover:bg-rose-100' : action === 'Needs Information' ? 'border border-amber-100 bg-amber-50 text-amber-800 hover:bg-amber-100' : 'bg-[#1e3a8a] text-white hover:bg-[#182f74]'}`}>
                      {busyStatus === action ? 'Saving…' : action}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wide text-slate-500">History</p>
                <div className="mt-2 max-h-28 space-y-2 overflow-y-auto">
                  {selected.history.length > 0 ? selected.history.map((event) => (
                    <div key={event.id} className="flex flex-wrap items-center gap-2 text-[0.6rem]">
                      <span className={`rounded-full px-2 py-1 font-extrabold ${statusTone(event.status)}`}>{event.status}</span>
                      <span className="text-slate-500">{event.note}</span>
                      <span className="ml-auto text-slate-400">{new Date(event.changedAt).toLocaleDateString('en-PH')}</span>
                    </div>
                  )) : <p className="text-xs text-slate-400">No status history yet.</p>}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
