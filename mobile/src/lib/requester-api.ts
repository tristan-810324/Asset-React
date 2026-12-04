import { apiRequest } from '@/lib/api';

export type RequestType =
  | 'BORROWING'
  | 'FACILITY_USE'
  | 'JOB_REQUEST'
  | 'PURCHASE_REQUISITION'
  | 'LOSS_DAMAGE_REPORT'
  | 'ISSUANCE_REQUEST';

export type RequestAsset = {
  id: string;
  itemId: string;
  itemName: string;
  itemCode: string;
  quantity: number;
  unitOfMeasure: string;
  conditionOut: string | null;
  conditionIn: string | null;
  dueDate: string | null;
  issuedAt: string | null;
  returnedAt: string | null;
};

export type ServiceRequest = {
  id: string;
  referenceNo: string;
  requestType: RequestType;
  title: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  assets: RequestAsset[];
  history: Array<{
    id: string;
    previousStatus: string | null;
    status: string;
    note: string;
    changedBy: string | null;
    changedAt: string;
  }>;
  formData: Record<string, unknown> & {
    responseMessages?: Array<{ message: string; createdAt: string }>;
  };
};

export type CatalogAsset = {
  id: string;
  itemCode: string;
  name: string;
  category: string;
  description: string;
  condition: string;
  unitOfMeasure: string;
  availableQuantity: number;
  trackingMode: 'individual' | 'quantity';
  issueBehavior: 'consumable' | 'returnable';
};

export type IssuanceBatch = {
  id: string;
  status: string;
  requestedAt: string;
  decidedAt?: string | null;
  decisionNote?: string | null;
  borrowUseDate: string | null;
  expectedReturnDate: string | null;
  useLocation: string | null;
  usePurpose: string | null;
  employeeCode: string;
  employeeName: string;
  items: Array<{
    issuanceId: string;
    itemCode: string;
    itemName: string;
    recipientEmployeeCode: string;
    recipientEmployeeName: string;
    recipientLocation: string;
    recipientPurpose: string;
    trackingMode: 'individual' | 'quantity';
    issueBehavior: 'consumable' | 'returnable';
    status?: string;
    condition: string;
    quantity: number;
    returnedQuantity?: number;
    unitOfMeasure: string;
    notes: string;
  }>;
};

export type RequesterIdentity = {
  userId: string | number;
  accountName: string;
  accountEmail: string;
  employeeCode: string;
  firstName: string;
  middleName: string;
  lastName: string;
  suffix: string;
  department: string;
  position: string;
  contactNumber: string;
  pictureData: string | null;
  status: 'Incomplete' | 'Pending' | 'Verified' | 'Needs Correction' | 'Rejected';
  reviewNote: string;
  submittedAt: string | null;
};

export type RequesterIdentityInput = Pick<
  RequesterIdentity,
  'employeeCode' | 'firstName' | 'middleName' | 'lastName' | 'suffix' | 'department' | 'position' | 'contactNumber'
> & { pictureData?: string | null };

export type RequesterActivity = {
  id: string;
  entityType: string;
  entityName: string;
  entityKey: string;
  action: string;
  reason: string;
  flag: string | null;
  changedAt: string;
};

export type RequesterNotification = {
  id: string | number;
  type: string;
  title: string;
  message: string;
  href: string;
  dedupeKey: string;
  createdAt: string;
  readAt: string | null;
  resolvedAt: string | null;
};

export const requestTypeLabels: Record<RequestType, string> = {
  BORROWING: 'Borrow an Asset',
  FACILITY_USE: 'Facilities and Equipment',
  JOB_REQUEST: 'Job / Service Request',
  PURCHASE_REQUISITION: 'Purchase Requisition',
  LOSS_DAMAGE_REPORT: 'Loss an Item Report',
  ISSUANCE_REQUEST: 'Item Issuance Request',
};

export function listMyRequests() {
  return apiRequest<{ requests: ServiceRequest[] }>('/requests/mine').then((result) => result.requests);
}

export function listCatalogAssets() {
  return apiRequest<{ items: CatalogAsset[] }>('/requests/assets').then((result) => result.items);
}

export function submitRequest(requestType: RequestType, formData: Record<string, unknown>) {
  return apiRequest<{ request: ServiceRequest }>('/requests', {
    method: 'POST',
    body: JSON.stringify({ requestType, formData }),
  }).then((result) => result.request);
}

export function cancelMyRequest(id: string) {
  return apiRequest<{ request: ServiceRequest }>(`/requests/mine/${encodeURIComponent(id)}/cancel`, {
    method: 'POST',
  }).then((result) => result.request);
}

export function respondToRequest(id: string, message: string) {
  return apiRequest<{ request: ServiceRequest }>(`/requests/mine/${encodeURIComponent(id)}/respond`, {
    method: 'POST',
    body: JSON.stringify({ message }),
  }).then((result) => result.request);
}

export function requestAssetReturn(id: string) {
  return apiRequest<{ request: ServiceRequest }>(`/requests/mine/${encodeURIComponent(id)}/return`, {
    method: 'POST',
  }).then((result) => result.request);
}

export function listMyIssuanceActivity() {
  return apiRequest<{ batches: IssuanceBatch[] }>('/issuances/mine/activity').then((result) => result.batches);
}

export function listMyPendingIssuanceBatches() {
  return apiRequest<{ batches: IssuanceBatch[] }>('/issuances/mine/pending').then((result) => result.batches);
}

export function decideMyIssuanceBatch(batchId: string) {
  return apiRequest<{ decision: unknown }>(`/issuances/mine/${encodeURIComponent(batchId)}/decision`, {
    method: 'POST',
    body: JSON.stringify({ action: 'acknowledge' }),
  }).then((result) => result.decision);
}

export function getMyDepartmentIssuanceSummary() {
  return apiRequest<{ summary: { totalIssuedUnits: number; remainingUnits?: number } }>(
    '/issuances/mine/department-issuance-summary',
  ).then((result) => result.summary);
}

export function getMyRequesterIdentity() {
  return apiRequest<{ identity: RequesterIdentity }>('/requester-identity/me').then((result) => result.identity);
}

export function submitRequesterIdentity(identity: RequesterIdentityInput) {
  return apiRequest<{ identity: RequesterIdentity }>('/requester-identity/me', {
    method: 'PUT',
    body: JSON.stringify(identity),
  }).then((result) => result.identity);
}

export function listMyActivity() {
  return apiRequest<{ activities: RequesterActivity[] }>('/requests/mine/activity').then((result) => result.activities);
}

export function listNotifications() {
  return apiRequest<{ notifications: RequesterNotification[] }>('/notifications/mine')
    .then((result) => result.notifications);
}

export function markNotificationRead(id: string | number) {
  return apiRequest<{ markedRead: true }>(`/notifications/mine/${encodeURIComponent(String(id))}/read`, {
    method: 'POST',
  });
}

export function markAllNotificationsRead() {
  return apiRequest<{ markedRead: true }>('/notifications/mine/read-all', { method: 'POST' });
}
