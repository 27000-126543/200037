export type UserRole = 'policyholder' | 'adjuster' | 'manager' | 'analyst' | 'finance';

export type CaseStatus = 
  | 'pending_review'
  | 'material_missing'
  | 'pending_approval'
  | 'under_investigation'
  | 'approved'
  | 'pending_confirmation'
  | 'signed'
  | 'pending_payment'
  | 'paid'
  | 'rejected'
  | 'closed';

export type RiskLevel = 'low' | 'medium' | 'high';

export type NotificationType = 
  | 'case_update'
  | 'material_request'
  | 'risk_alert'
  | 'signature'
  | 'payment'
  | 'system'
  | 'report';

export interface User {
  id: string;
  role: UserRole;
  username: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  createdAt: string;
}

export interface Case {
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
  repairShop?: string;
  initialEstimate: number;
  finalAmount?: number;
  status: CaseStatus;
  riskScore: number;
  riskLevel: RiskLevel;
  fraudFlags: string[];
  adjusterId?: string;
  managerId?: string;
  analystId?: string;
  signedByPolicyholder: boolean;
  signedByCompany: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CaseMaterial {
  id: string;
  caseId: string;
  type: 'accident_photo' | 'driving_license' | 'insurance_policy' | 'other';
  url: string;
  fileName: string;
  uploadedAt: string;
}

export interface MaterialRequest {
  id: string;
  caseId: string;
  requestedBy: string;
  requestedByName: string;
  materials: string[];
  message: string;
  sentAt: string;
}

export interface InvestigationReport {
  id: string;
  caseId: string;
  analystId: string;
  analystName: string;
  content: string;
  attachments: string[];
  riskLevelUpdate: RiskLevel;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  caseId: string;
  caseNumber: string;
  amount: number;
  payeeName: string;
  bankAccount: string;
  bankName: string;
  status: 'pending' | 'processing' | 'paid' | 'failed';
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  content: string;
  relatedId?: string;
  read: boolean;
  createdAt: string;
}

export interface OperationReport {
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

export interface DashboardStats {
  totalCases: number;
  pendingCases: number;
  completedCases: number;
  totalAmount: number;
  highRiskCases: number;
  avgProcessingDays: number;
}

export interface FraudRule {
  id: string;
  name: string;
  description: string;
  score: number;
  enabled: boolean;
}
