import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock,
  MapPin,
  Building,
  User,
  FileText,
  Image,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  History,
  Users,
  Calendar,
  Upload,
  Send,
} from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { useCaseStore } from '@/store/caseStore';
import { useAuthStore } from '@/store/authStore';
import { mockFraudRules } from '@/data/mockData';
import {
  formatCurrency,
  formatDateTime,
  getStatusLabel,
  getStatusClass,
  getRiskLevelLabel,
  getRiskLevelClass,
} from '@/utils/helpers';
import type { RiskLevel } from '@/types';

export default function CaseInvestigation() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { getCaseById, getCaseMaterials, getCaseReports, addInvestigationReport, updateCaseRisk, updateCaseStatus, fetchCases, fetchMaterials, fetchReports } = useCaseStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'timeline' | 'report'>('overview');
  const [processing, setProcessing] = useState(false);
  const [reportContent, setReportContent] = useState('');
  const [riskLevelUpdate, setRiskLevelUpdate] = useState<RiskLevel>('low');

  useEffect(() => {
    fetchCases();
    if (id) {
      fetchMaterials(id);
      fetchReports(id);
    }
  }, [fetchCases, fetchMaterials, fetchReports, id]);

  const caseItem = getCaseById(id || '');
  const materials = getCaseMaterials(id || '');
  const reports = getCaseReports(id || '');

  if (!caseItem) {
    return (
      <AppLayout role="analyst" title="案件调查">
        <div className="text-center py-12">
          <p className="text-gray-500">案件不存在</p>
        </div>
      </AppLayout>
    );
  }

  const relatedCases = useCaseStore
    .getState()
    .cases.filter(
      (c) =>
        c.id !== caseItem.id &&
        (c.policyholderId === caseItem.policyholderId || c.repairShop === caseItem.repairShop)
    );

  const handleSubmitReport = async () => {
    if (!reportContent.trim()) return;

    setProcessing(true);

    await addInvestigationReport({
      caseId: caseItem.id,
      analystId: user?.id || '',
      analystName: user?.name || '',
      content: reportContent,
      attachments: [],
      riskLevelUpdate,
    });

    const riskScores = { low: 10, medium: 50, high: 80 };
    await updateCaseRisk(caseItem.id, riskScores[riskLevelUpdate], riskLevelUpdate);
    await updateCaseStatus(caseItem.id, 'pending_approval');

    setProcessing(false);
    navigate('/analyst/cases');
  };

  const canInvestigate = caseItem.status === 'under_investigation';

  return (
    <AppLayout role="analyst" title={`案件调查 - ${caseItem.caseNumber}`}>
      <div className="space-y-6">
        <div className="card">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-xl font-bold text-gray-800">{caseItem.caseNumber}</h2>
                <span className={`badge ${getStatusClass(caseItem.status)}`}>
                  {getStatusLabel(caseItem.status)}
                </span>
              </div>
              <p className="text-gray-500">{formatDateTime(caseItem.createdAt)} 提交</p>
            </div>
          </div>

          <div className="flex gap-2 border-b border-gray-200 mb-6">
            {[
              { key: 'overview', label: '案件概览' },
              { key: 'history', label: '关联历史' },
              { key: 'timeline', label: '时间轴' },
              { key: 'report', label: '调查报告' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`px-4 py-2 font-medium transition-colors ${
                  activeTab === tab.key
                    ? 'text-primary-600 border-b-2 border-primary-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="card bg-gray-50 -mx-6 -mt-6 mb-0 rounded-b-none border-b border-gray-200">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-5 h-5 text-warning-600" />
                    <h3 className="font-semibold text-gray-800">风险评估报告</h3>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-500">风险评分</p>
                      <p className={`text-3xl font-bold ${
                        caseItem.riskLevel === 'high' ? 'text-danger-600' :
                        caseItem.riskLevel === 'medium' ? 'text-warning-600' : 'text-success-600'
                      }`}>
                        {caseItem.riskScore}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-500">风险等级</p>
                      <span className={`badge ${getRiskLevelClass(caseItem.riskLevel)} text-base px-4 py-1 mt-1`}>
                        {getRiskLevelLabel(caseItem.riskLevel)}
                      </span>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-500">触发规则</p>
                      <p className="text-3xl font-bold text-gray-800">{caseItem.fraudFlags.length}</p>
                    </div>
                  </div>
                  {caseItem.fraudFlags.length > 0 && (
                    <div className="space-y-2">
                      {caseItem.fraudFlags.map((flag, idx) => (
                        <div key={idx} className="flex items-center gap-2 p-2 bg-white rounded-lg">
                          <XCircle className="w-4 h-4 text-danger-500" />
                          <span className="text-sm text-gray-700">{flag}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="card">
                  <h3 className="font-semibold text-gray-800 mb-4">事故信息</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">出险时间</p>
                        <p className="font-medium text-gray-800">{formatDateTime(caseItem.accidentTime)}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">出险地点</p>
                        <p className="font-medium text-gray-800">{caseItem.accidentLocation}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 col-span-2">
                      <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">事故描述</p>
                        <p className="font-medium text-gray-800">{caseItem.accidentDescription}</p>
                      </div>
                    </div>
                    {caseItem.repairShop && (
                      <div className="flex items-start gap-3">
                        <Building className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-500">意向修理厂</p>
                          <p className="font-medium text-gray-800">{caseItem.repairShop}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="card">
                  <h3 className="font-semibold text-gray-800 mb-4">上传材料</h3>
                  {materials.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Image className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>暂无上传材料</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {materials.map((material) => (
                        <div key={material.id} className="group relative">
                          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                            <img
                              src={material.url}
                              alt={material.fileName}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://picsum.photos/200';
                              }}
                            />
                          </div>
                          <p className="text-sm text-gray-600 mt-2 truncate">{material.fileName}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="card">
                  <h3 className="font-semibold text-gray-800 mb-4">定损金额</h3>
                  <div className="text-center py-4">
                    <p className="text-4xl font-bold text-primary-600">
                      {formatCurrency(caseItem.finalAmount || caseItem.initialEstimate)}
                    </p>
                  </div>
                </div>

                <div className="card">
                  <h3 className="font-semibold text-gray-800 mb-4">投保人信息</h3>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{caseItem.policyholderName}</p>
                      <p className="text-sm text-gray-500">{caseItem.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                    <History className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      历史报案 {relatedCases.filter((c) => c.policyholderId === caseItem.policyholderId).length + 1} 次
                    </span>
                  </div>
                </div>

                <div className="card">
                  <h3 className="font-semibold text-gray-800 mb-4">反欺诈规则</h3>
                  <div className="space-y-3">
                    {mockFraudRules.map((rule) => (
                      <div
                        key={rule.id}
                        className={`p-3 rounded-lg ${
                          caseItem.fraudFlags.some((f) => f.includes(rule.name.split('（')[0]))
                            ? 'bg-danger-50 border border-danger-200'
                            : 'bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-sm font-medium ${
                            caseItem.fraudFlags.some((f) => f.includes(rule.name.split('（')[0]))
                              ? 'text-danger-700'
                              : 'text-gray-700'
                          }`}>
                            {rule.name}
                          </span>
                          <span className={`text-xs ${
                            caseItem.fraudFlags.some((f) => f.includes(rule.name.split('（')[0]))
                              ? 'text-danger-600'
                              : 'text-gray-500'
                          }`}>
                            +{rule.score}分
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{rule.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="card">
                <h3 className="font-semibold text-gray-800 mb-4">投保人历史报案</h3>
                {relatedCases.filter((c) => c.policyholderId === caseItem.policyholderId).length === 0 ? (
                  <p className="text-gray-500 text-sm">暂无历史报案</p>
                ) : (
                  <div className="space-y-3">
                    {relatedCases
                      .filter((c) => c.policyholderId === caseItem.policyholderId)
                      .map((c) => (
                        <div key={c.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                              <FileText className="w-5 h-5 text-primary-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{c.caseNumber}</p>
                              <p className="text-xs text-gray-500">{formatDateTime(c.createdAt)}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`badge ${getStatusClass(c.status)}`}>
                              {getStatusLabel(c.status)}
                            </span>
                            <p className="text-sm text-gray-600 mt-1">{formatCurrency(c.initialEstimate)}</p>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              <div className="card">
                <h3 className="font-semibold text-gray-800 mb-4">修理厂关联案件</h3>
                {!caseItem.repairShop || relatedCases.filter((c) => c.repairShop === caseItem.repairShop).length === 0 ? (
                  <p className="text-gray-500 text-sm">暂无修理厂关联案件</p>
                ) : (
                  <div className="space-y-3">
                    {relatedCases
                      .filter((c) => c.repairShop === caseItem.repairShop)
                      .map((c) => (
                        <div key={c.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-warning-100 rounded-lg flex items-center justify-center">
                              <Building className="w-5 h-5 text-warning-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{c.caseNumber}</p>
                              <p className="text-xs text-gray-500">{c.policyholderName}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`badge ${getStatusClass(c.status)}`}>
                              {getStatusLabel(c.status)}
                            </span>
                            <p className="text-xs text-gray-500 mt-1">{formatDateTime(c.createdAt)}</p>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4">报案时间轴</h3>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 bg-success-500 rounded-full" />
                    <div className="w-0.5 h-full bg-gray-200 mt-2" />
                  </div>
                  <div className="pb-6">
                    <p className="font-medium text-gray-800">报案提交</p>
                    <p className="text-sm text-gray-500">{formatDateTime(caseItem.createdAt)}</p>
                    <p className="text-sm text-gray-600 mt-1">投保人在线提交报案材料</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 bg-primary-500 rounded-full" />
                    <div className="w-0.5 h-full bg-gray-200 mt-2" />
                  </div>
                  <div className="pb-6">
                    <p className="font-medium text-gray-800">自动定损</p>
                    <p className="text-sm text-gray-500">{formatDateTime(caseItem.createdAt)}</p>
                    <p className="text-sm text-gray-600 mt-1">系统自动生成初步定损金额 {formatCurrency(caseItem.initialEstimate)}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 bg-warning-500 rounded-full" />
                    <div className="w-0.5 h-full bg-gray-200 mt-2" />
                  </div>
                  <div className="pb-6">
                    <p className="font-medium text-gray-800">风险评估</p>
                    <p className="text-sm text-gray-500">{formatDateTime(caseItem.updatedAt)}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      风险评分 {caseItem.riskScore} 分，标记为 {getRiskLevelLabel(caseItem.riskLevel)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 bg-info-500 rounded-full" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">进入调查程序</p>
                    <p className="text-sm text-gray-500">案件分配给风控分析师进行调查</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'report' && (
            <div className="space-y-6">
              {reports.length > 0 && (
                <div className="card">
                  <h3 className="font-semibold text-gray-800 mb-4">历史调查报告</h3>
                  <div className="space-y-4">
                    {reports.map((report) => (
                      <div key={report.id} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="font-medium text-gray-800">{report.analystName}</span>
                          </div>
                          <span className={`badge ${getRiskLevelClass(report.riskLevelUpdate)}`}>
                            更新为: {getRiskLevelLabel(report.riskLevelUpdate)}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-2">{report.content}</p>
                        <p className="text-xs text-gray-500">{formatDateTime(report.createdAt)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {canInvestigate && (
                <div className="card">
                  <h3 className="font-semibold text-gray-800 mb-4">提交调查报告</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        调查结论
                      </label>
                      <textarea
                        value={reportContent}
                        onChange={(e) => setReportContent(e.target.value)}
                        placeholder="请详细描述调查结果，包括投保人历史分析、修理厂关联分析、事故真实性核实等..."
                        rows={6}
                        className="input-field resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        更新风险等级
                      </label>
                      <div className="flex gap-3">
                        {(['low', 'medium', 'high'] as RiskLevel[]).map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => setRiskLevelUpdate(level)}
                            className={`flex-1 py-3 px-4 rounded-lg border-2 transition-colors ${
                              riskLevelUpdate === level
                                ? 'border-primary-600 bg-primary-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <span className={`badge ${getRiskLevelClass(level)}`}>
                              {getRiskLevelLabel(level)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                      <button
                        onClick={handleSubmitReport}
                        disabled={processing || !reportContent.trim()}
                        className="btn-primary flex items-center gap-2 disabled:opacity-50"
                      >
                        <Send className="w-5 h-5" />
                        {processing ? '提交中...' : '提交调查报告'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}