const BASE_URL = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || '请求失败');
  }
  return data.data as T;
}

export interface ApiCase {
  id: string;
  caseNumber: string;
  policyholderId: string;
  policyholderName: string;
  phone: string;
  licensePlate: string;
  vehicleModel: string;
  accidentTime: string;
  accidentLocation: string;
  accidentDescription: string;
  repairShop: string | null;
  initialEstimate: number;
  finalAmount: number | null;
  status: string;
  riskScore: number;
  riskLevel: string;
  fraudFlags: string[];
  adjusterId: string | null;
  managerId: string | null;
  analystId: string | null;
  signedByPolicyholder: boolean;
  signedByCompany: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApiMaterial {
  id: string;
  caseId: string;
  type: string;
  url: string;
  fileName: string;
  uploadedAt: string;
}

export interface ApiMaterialRequest {
  id: string;
  caseId: string;
  requestedBy: string;
  requestedByName: string;
  materials: string[];
  message: string;
  sentAt: string;
}

export interface ApiInvestigationReport {
  id: string;
  caseId: string;
  analystId: string;
  analystName: string;
  content: string;
  attachments: string[];
  riskLevelUpdate: string;
  createdAt: string;
}

export interface ApiPayment {
  id: string;
  caseId: string;
  caseNumber: string;
  amount: number;
  payeeName: string;
  bankAccount: string;
  bankName: string;
  status: string;
  transactionId: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface ApiNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  content: string;
  relatedId: string | null;
  read: boolean;
  createdAt: string;
}

export interface ApiOperationReport {
  id: string;
  reportMonth: string;
  region: string;
  totalReports: number;
  avgCloseDays: number;
  payoutRate: number;
  fraudInterceptionRate: number;
  totalAmount: number;
  createdAt: string;
}

export interface ApiFraudRule {
  id: string;
  name: string;
  description: string;
  score: number;
  enabled: boolean;
}

export interface ApiUser {
  id: string;
  role: string;
  username: string;
  name: string;
  phone: string;
  email: string | null;
  created_at: string;
}

export interface DashboardStats {
  totalCases: number;
  pendingCases: number;
  completedCases: number;
  totalAmount: number;
  highRiskCases: number;
  avgProcessingDays: number;
  fraudInterceptionRate: number;
  payoutRate: number;
}

export const api = {
  auth: {
    login: (username: string, password: string) =>
      request<ApiUser>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
    getUsers: () => request<ApiUser[]>('/auth/users'),
  },

  cases: {
    list: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<ApiCase[]>(`/cases${qs}`);
    },
    get: (id: string) => request<ApiCase>(`/cases/${id}`),
    create: (data: Partial<ApiCase>) =>
      request<ApiCase>('/cases', { method: 'POST', body: JSON.stringify(data) }),
    updateStatus: (id: string, status: string) =>
      request<ApiCase>(`/cases/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
    updateRisk: (id: string, riskScore: number, riskLevel: string) =>
      request<ApiCase>(`/cases/${id}/risk`, { method: 'PUT', body: JSON.stringify({ risk_score: riskScore, risk_level: riskLevel }) }),
    sign: (id: string, signer: 'policyholder' | 'company') =>
      request<ApiCase>(`/cases/${id}/sign`, { method: 'PUT', body: JSON.stringify({ signer }) }),
  },

  materials: {
    listByCase: (caseId: string) => request<ApiMaterial[]>(`/materials/case/${caseId}`),
    add: (data: { case_id: string; type: string; url: string; file_name: string }) =>
      request<ApiMaterial>('/materials', { method: 'POST', body: JSON.stringify(data) }),
    requestMaterials: (data: { case_id: string; requested_by: string; requested_by_name: string; materials: string[]; message: string }) =>
      request<ApiMaterialRequest>('/materials/request', { method: 'POST', body: JSON.stringify(data) }),
    getRequests: (caseId: string) => request<ApiMaterialRequest[]>(`/materials/requests/${caseId}`),
  },

  investigations: {
    listByCase: (caseId: string) => request<ApiInvestigationReport[]>(`/investigations/case/${caseId}`),
    create: (data: { case_id: string; analyst_id: string; analyst_name: string; content: string; risk_level_update: string }) =>
      request<ApiInvestigationReport>('/investigations', { method: 'POST', body: JSON.stringify(data) }),
  },

  payments: {
    list: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<ApiPayment[]>(`/payments${qs}`);
    },
    getPending: () => request<ApiPayment[]>('/payments/pending'),
    process: (ids: string[]) =>
      request<ApiPayment[]>('/payments/process', { method: 'POST', body: JSON.stringify({ ids }) }),
  },

  notifications: {
    listByUser: (userId: string) => request<ApiNotification[]>(`/notifications/user/${userId}`),
    getUnreadCount: (userId: string) => request<{ count: number }>(`/notifications/user/${userId}/unread-count`),
    markAsRead: (id: string) => request<void>(`/notifications/${id}/read`, { method: 'PUT' }),
    markAllAsRead: (userId: string) => request<void>(`/notifications/user/${userId}/read-all`, { method: 'PUT' }),
    create: (data: { user_id: string; type: string; title: string; content: string; related_id?: string }) =>
      request<ApiNotification>('/notifications', { method: 'POST', body: JSON.stringify(data) }),
  },

  reports: {
    list: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<ApiOperationReport[]>(`/reports${qs}`);
    },
    getStats: () => request<DashboardStats>('/reports/stats'),
    generate: (month: string) =>
      request<ApiOperationReport[]>('/reports/generate', { method: 'POST', body: JSON.stringify({ month }) }),
  },

  fraud: {
    getRules: () => request<ApiFraudRule[]>('/fraud/rules'),
    updateRule: (id: string, data: Partial<ApiFraudRule>) =>
      request<ApiFraudRule>(`/fraud/rules/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  },
};