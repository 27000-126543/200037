import type { CaseStatus, RiskLevel, NotificationType, UserRole } from '@/types';

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const getStatusLabel = (status: CaseStatus): string => {
  const labels: Record<CaseStatus, string> = {
    pending_review: '待审核',
    material_missing: '材料待补充',
    pending_approval: '待核赔',
    under_investigation: '调查中',
    approved: '已通过',
    pending_confirmation: '待确认',
    signed: '已签署',
    pending_payment: '待付款',
    paid: '已赔付',
    rejected: '已拒绝',
    closed: '已结案',
  };
  return labels[status];
};

export const getStatusClass = (status: CaseStatus): string => {
  const classes: Record<CaseStatus, string> = {
    pending_review: 'status-pending',
    material_missing: 'status-danger',
    pending_approval: 'status-pending',
    under_investigation: 'status-info',
    approved: 'status-success',
    pending_confirmation: 'status-pending',
    signed: 'status-success',
    pending_payment: 'status-pending',
    paid: 'status-success',
    rejected: 'status-danger',
    closed: 'status-success',
  };
  return classes[status];
};

export const getRiskLevelLabel = (level: RiskLevel): string => {
  const labels: Record<RiskLevel, string> = {
    low: '低风险',
    medium: '中风险',
    high: '高风险',
  };
  return labels[level];
};

export const getRiskLevelClass = (level: RiskLevel): string => {
  const classes: Record<RiskLevel, string> = {
    low: 'bg-success-100 text-success-700',
    medium: 'bg-warning-100 text-warning-700',
    high: 'bg-danger-100 text-danger-700',
  };
  return classes[level];
};

export const getNotificationTypeIcon = (type: NotificationType): string => {
  const icons: Record<NotificationType, string> = {
    case_update: '📋',
    material_request: '📎',
    risk_alert: '⚠️',
    signature: '✍️',
    payment: '💰',
    system: '🔔',
    report: '📊',
  };
  return icons[type];
};

export const getRoleLabel = (role: UserRole): string => {
  const labels: Record<UserRole, string> = {
    policyholder: '投保人',
    adjuster: '理赔专员',
    manager: '核赔经理',
    analyst: '风控分析师',
    finance: '财务人员',
  };
  return labels[role];
};

export const getRoleDashboardRoute = (role: UserRole): string => {
  const routes: Record<UserRole, string> = {
    policyholder: '/policyholder/dashboard',
    adjuster: '/adjuster/dashboard',
    manager: '/manager/dashboard',
    analyst: '/analyst/dashboard',
    finance: '/finance/dashboard',
  };
  return routes[role];
};

export const generateCaseNumber = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
  return `CL${year}${month}${day}${random}`;
};

export const calculateEstimate = (vehicleModel: string, description: string): number => {
  const baseAmount = 2000;
  const modelMultiplier = vehicleModel.includes('豪华') || vehicleModel.includes('奔驰') || vehicleModel.includes('宝马') || vehicleModel.includes('奥迪') ? 1.5 : 1;
  const damageKeywords = ['严重', '报废', '发动机', '变速箱'];
  const minorKeywords = ['刮擦', '划痕', '后视镜', '轻微'];
  
  let damageMultiplier = 1;
  if (damageKeywords.some((k) => description.includes(k))) {
    damageMultiplier = 2.5;
  } else if (minorKeywords.some((k) => description.includes(k))) {
    damageMultiplier = 0.5;
  }
  
  return Math.round(baseAmount * modelMultiplier * damageMultiplier + Math.random() * 1000);
};

export const getFileIcon = (fileName: string): string => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) return '🖼️';
  if (['pdf'].includes(ext || '')) return '📄';
  if (['doc', 'docx'].includes(ext || '')) return '📝';
  if (['xls', 'xlsx'].includes(ext || '')) return '📊';
  return '📎';
};
