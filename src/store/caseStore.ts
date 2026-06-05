import { create } from 'zustand';
import type { Case, CaseMaterial, MaterialRequest, InvestigationReport, CaseStatus, RiskLevel } from '@/types';
import { api, type ApiCase, type ApiMaterial, type ApiMaterialRequest, type ApiInvestigationReport } from '@/api';

function mapApiCase(c: ApiCase): Case {
  return {
    id: c.id,
    caseNumber: c.caseNumber,
    policyholderId: c.policyholderId,
    policyholderName: c.policyholderName,
    phone: c.phone,
    licensePlate: c.licensePlate,
    vehicleModel: c.vehicleModel,
    accidentTime: c.accidentTime,
    accidentLocation: c.accidentLocation,
    accidentDescription: c.accidentDescription,
    repairShop: c.repairShop || undefined,
    initialEstimate: c.initialEstimate,
    finalAmount: c.finalAmount || undefined,
    status: c.status as CaseStatus,
    riskScore: c.riskScore,
    riskLevel: c.riskLevel as RiskLevel,
    fraudFlags: c.fraudFlags,
    adjusterId: c.adjusterId || undefined,
    managerId: c.managerId || undefined,
    analystId: c.analystId || undefined,
    signedByPolicyholder: c.signedByPolicyholder,
    signedByCompany: c.signedByCompany,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}

function mapApiMaterial(m: ApiMaterial): CaseMaterial {
  return {
    id: m.id,
    caseId: m.caseId,
    type: m.type as CaseMaterial['type'],
    url: m.url,
    fileName: m.fileName,
    uploadedAt: m.uploadedAt,
  };
}

function mapApiMaterialRequest(mr: ApiMaterialRequest): MaterialRequest {
  return {
    id: mr.id,
    caseId: mr.caseId,
    requestedBy: mr.requestedBy,
    requestedByName: mr.requestedByName,
    materials: mr.materials,
    message: mr.message,
    sentAt: mr.sentAt,
  };
}

function mapApiReport(r: ApiInvestigationReport): InvestigationReport {
  return {
    id: r.id,
    caseId: r.caseId,
    analystId: r.analystId,
    analystName: r.analystName,
    content: r.content,
    attachments: r.attachments,
    riskLevelUpdate: r.riskLevelUpdate as RiskLevel,
    createdAt: r.createdAt,
  };
}

interface CaseState {
  cases: Case[];
  materials: CaseMaterial[];
  materialRequests: MaterialRequest[];
  investigationReports: InvestigationReport[];
  loading: boolean;
  fetchCases: (params?: Record<string, string>) => Promise<void>;
  getCaseById: (id: string) => Case | undefined;
  getCaseMaterials: (caseId: string) => CaseMaterial[];
  getCaseMaterialRequests: (caseId: string) => MaterialRequest[];
  getCaseReports: (caseId: string) => InvestigationReport[];
  updateCaseStatus: (caseId: string, status: CaseStatus) => Promise<void>;
  addCase: (caseData: Partial<Case>) => Promise<Case>;
  addMaterial: (material: Omit<CaseMaterial, 'id' | 'uploadedAt'>) => Promise<void>;
  addInvestigationReport: (report: Omit<InvestigationReport, 'id' | 'createdAt'>) => Promise<void>;
  requestMaterials: (request: Omit<MaterialRequest, 'id' | 'sentAt'>) => Promise<void>;
  updateCaseRisk: (caseId: string, riskScore: number, riskLevel: RiskLevel) => Promise<void>;
  signCase: (caseId: string, signer: 'policyholder' | 'company') => Promise<void>;
  fetchMaterials: (caseId: string) => Promise<void>;
  fetchMaterialRequests: (caseId: string) => Promise<void>;
  fetchReports: (caseId: string) => Promise<void>;
}

export const useCaseStore = create<CaseState>((set, get) => ({
  cases: [],
  materials: [],
  materialRequests: [],
  investigationReports: [],
  loading: false,

  fetchCases: async (params) => {
    set({ loading: true });
    try {
      const data = await api.cases.list(params);
      set({ cases: data.map(mapApiCase), loading: false });
    } catch {
      set({ loading: false });
    }
  },

  getCaseById: (id) => get().cases.find((c) => c.id === id),

  getCaseMaterials: (caseId) => get().materials.filter((m) => m.caseId === caseId),

  getCaseMaterialRequests: (caseId) =>
    get().materialRequests.filter((r) => r.caseId === caseId),

  getCaseReports: (caseId) =>
    get().investigationReports.filter((r) => r.caseId === caseId),

  updateCaseStatus: async (caseId, status) => {
    const updated = await api.cases.updateStatus(caseId, status);
    set((state) => ({
      cases: state.cases.map((c) => (c.id === caseId ? mapApiCase(updated) : c)),
    }));
  },

  addCase: async (caseData) => {
    const payload: any = {
      policyholder_id: caseData.policyholderId,
      policyholder_name: caseData.policyholderName,
      phone: caseData.phone,
      license_plate: caseData.licensePlate,
      vehicle_model: caseData.vehicleModel,
      accident_time: caseData.accidentTime,
      accident_location: caseData.accidentLocation,
      accident_description: caseData.accidentDescription,
      repair_shop: caseData.repairShop || null,
      adjuster_id: caseData.adjusterId || null,
    };
    const created = await api.cases.create(payload);
    const mapped = mapApiCase(created);
    set((state) => ({ cases: [mapped, ...state.cases] }));
    return mapped;
  },

  addMaterial: async (material) => {
    const created = await api.materials.add({
      case_id: material.caseId,
      type: material.type,
      url: material.url,
      file_name: material.fileName,
    });
    set((state) => ({ materials: [...state.materials, mapApiMaterial(created)] }));
  },

  addInvestigationReport: async (report) => {
    const created = await api.investigations.create({
      case_id: report.caseId,
      analyst_id: report.analystId,
      analyst_name: report.analystName,
      content: report.content,
      risk_level_update: report.riskLevelUpdate,
    });
    const mapped = mapApiReport(created);
    set((state) => ({
      investigationReports: [...state.investigationReports, mapped],
    }));

    await get().fetchCases();
  },

  requestMaterials: async (request) => {
    const created = await api.materials.requestMaterials({
      case_id: request.caseId,
      requested_by: request.requestedBy,
      requested_by_name: request.requestedByName,
      materials: request.materials,
      message: request.message,
    });
    set((state) => ({
      materialRequests: [...state.materialRequests, mapApiMaterialRequest(created)],
    }));

    await get().fetchCases();
  },

  updateCaseRisk: async (caseId, riskScore, riskLevel) => {
    const updated = await api.cases.updateRisk(caseId, riskScore, riskLevel);
    set((state) => ({
      cases: state.cases.map((c) => (c.id === caseId ? mapApiCase(updated) : c)),
    }));
  },

  signCase: async (caseId, signer) => {
    const updated = await api.cases.sign(caseId, signer);
    set((state) => ({
      cases: state.cases.map((c) => (c.id === caseId ? mapApiCase(updated) : c)),
    }));
  },

  fetchMaterials: async (caseId) => {
    try {
      const data = await api.materials.listByCase(caseId);
      set((state) => {
        const others = state.materials.filter((m) => m.caseId !== caseId);
        return { materials: [...others, ...data.map(mapApiMaterial)] };
      });
    } catch { /* ignore */ }
  },

  fetchMaterialRequests: async (caseId) => {
    try {
      const data = await api.materials.getRequests(caseId);
      set((state) => {
        const others = state.materialRequests.filter((mr) => mr.caseId !== caseId);
        return { materialRequests: [...others, ...data.map(mapApiMaterialRequest)] };
      });
    } catch { /* ignore */ }
  },

  fetchReports: async (caseId) => {
    try {
      const data = await api.investigations.listByCase(caseId);
      set((state) => {
        const others = state.investigationReports.filter((r) => r.caseId !== caseId);
        return { investigationReports: [...others, ...data.map(mapApiReport)] };
      });
    } catch { /* ignore */ }
  },
}));