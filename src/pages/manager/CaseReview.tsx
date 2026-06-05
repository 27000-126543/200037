import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock,
  MapPin,
  Car,
  User,
  FileText,
  Image,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Search,
  Building,
  History,
  Users,
  ArrowRight,
} from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { useCaseStore } from '@/store/caseStore';
import { useAuthStore } from '@/store/authStore';
import { mockFraudRules, mockUsers } from '@/data/mockData';
import {
  formatCurrency,
  formatDateTime,
  getStatusLabel,
  getStatusClass,
  getRiskLevelLabel,
  getRiskLevelClass,
} from '@/utils/helpers';

export default function ManagerCaseReview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { getCaseById, getCaseMaterials, updateCaseStatus, signCase, fetchCases, fetchMaterials, fetchReports } = useCaseStore();
  const [processing, setProcessing] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);

  useEffect(() => {
    fetchCases();
    if (id) {
      fetchMaterials(id);
      fetchReports(id);
    }
  }, [fetchCases, fetchMaterials, fetchReports, id]);

  const caseItem = getCaseById(id || '');
  const materials = getCaseMaterials(id || '');

  if (!caseItem) {
    return (
      <AppLayout role="manager" title="案件核赔">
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

  const handleApprove = async () => {
    setProcessing(true);
    await updateCaseStatus(caseItem.id, 'approved');
    await signCase(caseItem.id, 'company');
    setProcessing(false);
    navigate('/manager/cases');
  };

  const handleTransferInvestigation = async () => {
    setProcessing(true);
    await updateCaseStatus(caseItem.id, 'under_investigation');
    setProcessing(false);
    setShowTransferModal(false);
    navigate('/manager/cases');
  };

  const canReview = caseItem.status === 'pending_approval';
  const canTransfer = caseItem.status === 'pending_approval' || caseItem.status === 'approved';

  return (
    <AppLayout role="manager" title={`案件核赔 - ${caseItem.caseNumber}`}>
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
            {canReview && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowTransferModal(true)}
                  disabled={processing}
                  className="btn-warning flex items-center gap-2 disabled:opacity-50"
                >
                  <Search className="w-5 h-5" />
                  转人工调查
                </button>
                <button
                  onClick={handleApprove}
                  disabled={processing}
                  className="btn-success flex items-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  {processing ? '处理中...' : '审核通过'}
                </button>
              </div>
            )}
          </div>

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
                <h3 className="font-semibold text-gray-800 mb-4">车辆信息</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">车牌号码</p>
                    <p className="font-medium text-gray-800">{caseItem.licensePlate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">车辆型号</p>
                    <p className="font-medium text-gray-800">{caseItem.vehicleModel}</p>
                  </div>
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

              <div className="card">
                <h3 className="font-semibold text-gray-800 mb-4">关联案件分析</h3>
                {relatedCases.length === 0 ? (
                  <p className="text-gray-500 text-sm">暂无关联案件</p>
                ) : (
                  <div className="space-y-3">
                    {relatedCases.map((c) => (
                      <div key={c.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-800">{c.caseNumber}</p>
                            <p className="text-xs text-gray-500">
                              {c.policyholderId === caseItem.policyholderId ? '同一投保人' : '同一修理厂'}
                            </p>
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

            <div className="space-y-6">
              <div className="card">
                <h3 className="font-semibold text-gray-800 mb-4">定损金额</h3>
                <div className="text-center py-4">
                  <p className="text-4xl font-bold text-primary-600">
                    {formatCurrency(caseItem.finalAmount || caseItem.initialEstimate)}
                  </p>
                  {caseItem.finalAmount && caseItem.finalAmount !== caseItem.initialEstimate && (
                    <p className="text-sm text-gray-500 mt-2">
                      初步定损: {formatCurrency(caseItem.initialEstimate)}
                    </p>
                  )}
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
        </div>
      </div>

      {showTransferModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-warning-100 rounded-full flex items-center justify-center">
                <Search className="w-6 h-6 text-warning-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">转人工调查</h3>
                <p className="text-sm text-gray-500">将案件分配给风控分析师进行调查</p>
              </div>
            </div>
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                确定要将案件 <span className="font-semibold text-primary-600">{caseItem.caseNumber}</span> 转人工调查吗？
              </p>
              <p className="text-sm text-gray-500 mt-2">
                系统将自动分配给风控分析师，并通知投保人案件进入调查程序。
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowTransferModal(false)}
                className="btn-secondary flex-1"
              >
                取消
              </button>
              <button
                onClick={handleTransferInvestigation}
                disabled={processing}
                className="btn-warning flex-1 disabled:opacity-50"
              >
                {processing ? '处理中...' : '确认转调查'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}