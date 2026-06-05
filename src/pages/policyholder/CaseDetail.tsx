import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Clock,
  MapPin,
  Car,
  User,
  FileText,
  Image,
  AlertTriangle,
  CheckCircle2,
  PenLine,
  ChevronRight,
} from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { useCaseStore } from '@/store/caseStore';
import { useAuthStore } from '@/store/authStore';
import {
  formatCurrency,
  formatDateTime,
  getStatusLabel,
  getStatusClass,
  getRiskLevelLabel,
  getRiskLevelClass,
} from '@/utils/helpers';

const statusSteps = [
  { key: 'pending_review', label: '提交报案', icon: FileText },
  { key: 'material_missing', label: '材料审核', icon: FileText },
  { key: 'pending_approval', label: '风险评估', icon: AlertTriangle },
  { key: 'under_investigation', label: '人工调查', icon: AlertTriangle },
  { key: 'approved', label: '审核通过', icon: CheckCircle2 },
  { key: 'pending_confirmation', label: '确认定损', icon: PenLine },
  { key: 'signed', label: '签署确认', icon: PenLine },
  { key: 'pending_payment', label: '等待赔付', icon: Clock },
  { key: 'paid', label: '赔付完成', icon: CheckCircle2 },
];

export default function PolicyholderCaseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { getCaseById, getCaseMaterials, getCaseMaterialRequests, signCase, fetchCases, fetchMaterials, fetchMaterialRequests } = useCaseStore();
  const [activeTab, setActiveTab] = useState<'info' | 'materials' | 'timeline'>('info');
  const [signing, setSigning] = useState(false);

  useEffect(() => {
    fetchCases();
    if (id) {
      fetchMaterials(id);
      fetchMaterialRequests(id);
    }
  }, [fetchCases, fetchMaterials, fetchMaterialRequests, id]);

  const caseItem = getCaseById(id || '');
  const materials = getCaseMaterials(id || '');
  const materialRequests = getCaseMaterialRequests(id || '');

  if (!caseItem) {
    return (
      <AppLayout role="policyholder" title="案件详情">
        <div className="text-center py-12">
          <p className="text-gray-500">案件不存在</p>
        </div>
      </AppLayout>
    );
  }

  const getCurrentStepIndex = () => {
    const order = [
      'pending_review',
      'material_missing',
      'pending_approval',
      'under_investigation',
      'approved',
      'pending_confirmation',
      'signed',
      'pending_payment',
      'paid',
    ];
    return order.indexOf(caseItem.status);
  };

  const handleSign = async () => {
    setSigning(true);
    await signCase(caseItem.id, 'policyholder');
    setSigning(false);
  };

  const canSign = caseItem.status === 'pending_confirmation' && !caseItem.signedByPolicyholder;

  return (
    <AppLayout role="policyholder" title={`案件详情 - ${caseItem.caseNumber}`}>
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
            {canSign && (
              <button
                onClick={handleSign}
                disabled={signing}
                className="btn-success flex items-center gap-2 disabled:opacity-50"
              >
                <PenLine className="w-5 h-5" />
                {signing ? '签署中...' : '签署确认书'}
              </button>
            )}
            {caseItem.status === 'pending_payment' && (
              <Link to={`/policyholder/cases/${caseItem.id}/confirm`} className="btn-primary flex items-center gap-2">
                <PenLine className="w-5 h-5" />
                查看并签署
              </Link>
            )}
          </div>

          <div className="overflow-x-auto pb-4">
            <div className="flex items-center gap-2 min-w-max">
              {statusSteps.map((step, index) => {
                const StepIcon = step.icon;
                const isCompleted = index <= getCurrentStepIndex();
                const isCurrent = index === getCurrentStepIndex();
                return (
                  <div key={step.key} className="flex items-center">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          isCompleted
                            ? 'bg-success-500 text-white'
                            : 'bg-gray-200 text-gray-400'
                        } ${isCurrent ? 'ring-4 ring-success-100' : ''}`}
                      >
                        <StepIcon className="w-5 h-5" />
                      </div>
                      <span className={`text-xs mt-2 ${isCompleted ? 'text-gray-700' : 'text-gray-400'}`}>
                        {step.label}
                      </span>
                    </div>
                    {index < statusSteps.length - 1 && (
                      <div
                        className={`w-8 md:w-16 h-1 mx-2 ${
                          isCompleted && index < getCurrentStepIndex() ? 'bg-success-500' : 'bg-gray-200'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex gap-2 border-b border-gray-200 mb-6">
          {[
            { key: 'info', label: '基本信息' },
            { key: 'materials', label: '上传材料' },
            { key: 'timeline', label: '处理进度' },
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

        {activeTab === 'info' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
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
                      <Car className="w-5 h-5 text-gray-400 mt-0.5" />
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

              {materialRequests.length > 0 && (
                <div className="card border-danger-200 bg-danger-50">
                  <h3 className="font-semibold text-danger-700 mb-4">补件通知</h3>
                  {materialRequests.map((request) => (
                    <div key={request.id} className="mb-4 last:mb-0">
                      <p className="text-sm text-gray-600 mb-2">{request.message}</p>
                      <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                        {request.materials.map((mat, idx) => (
                          <li key={idx}>{mat}</li>
                        ))}
                      </ul>
                      <p className="text-xs text-gray-500 mt-2">
                        {request.requestedByName} · {formatDateTime(request.sentAt)}
                      </p>
                    </div>
                  ))}
                  <Link
                    to="/policyholder/report"
                    className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 mt-4"
                  >
                    补充材料 <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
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
                <h3 className="font-semibold text-gray-800 mb-4">风险评估</h3>
                <div className="flex items-center justify-between mb-4">
                  <span className={`badge ${getRiskLevelClass(caseItem.riskLevel)}`}>
                    {getRiskLevelLabel(caseItem.riskLevel)}
                  </span>
                  <span className="text-2xl font-bold text-gray-800">{caseItem.riskScore}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      caseItem.riskLevel === 'low'
                        ? 'bg-success-500'
                        : caseItem.riskLevel === 'medium'
                        ? 'bg-warning-500'
                        : 'bg-danger-500'
                    }`}
                    style={{ width: `${Math.min(caseItem.riskScore, 100)}%` }}
                  />
                </div>
                {caseItem.fraudFlags.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-500 mb-2">风险标记:</p>
                    <div className="flex flex-wrap gap-2">
                      {caseItem.fraudFlags.map((flag, idx) => (
                        <span key={idx} className="text-xs bg-danger-100 text-danger-700 px-2 py-1 rounded">
                          {flag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="card">
                <h3 className="font-semibold text-gray-800 mb-4">投保人信息</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{caseItem.policyholderName}</p>
                    <p className="text-sm text-gray-500">{caseItem.phone}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'materials' && (
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">上传材料</h3>
            {materials.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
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
                    <p className="text-xs text-gray-400">{formatDateTime(material.uploadedAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">处理进度</h3>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 bg-success-500 rounded-full" />
                  <div className="w-0.5 h-full bg-gray-200 mt-2" />
                </div>
                <div className="pb-6">
                  <p className="font-medium text-gray-800">报案提交成功</p>
                  <p className="text-sm text-gray-500">{formatDateTime(caseItem.createdAt)}</p>
                  <p className="text-sm text-gray-600 mt-1">您的报案已成功提交，等待理赔专员审核</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 bg-gray-300 rounded-full" />
                </div>
                <div>
                  <p className="font-medium text-gray-500">待处理</p>
                  <p className="text-sm text-gray-400">后续处理中...</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
