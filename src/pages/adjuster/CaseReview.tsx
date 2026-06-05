import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock,
  MapPin,
  Car,
  User,
  FileText,
  Image,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Send,
} from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { useCaseStore } from '@/store/caseStore';
import { useAuthStore } from '@/store/authStore';
import {
  formatCurrency,
  formatDateTime,
  getStatusLabel,
  getStatusClass,
} from '@/utils/helpers';

export default function AdjusterCaseReview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { getCaseById, getCaseMaterials, updateCaseStatus, requestMaterials, fetchCases, fetchMaterials } = useCaseStore();
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [requestMessage, setRequestMessage] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchCases();
    if (id) {
      fetchMaterials(id);
    }
  }, [fetchCases, fetchMaterials, id]);

  const caseItem = getCaseById(id || '');
  const materials = getCaseMaterials(id || '');

  if (!caseItem) {
    return (
      <AppLayout role="adjuster" title="案件审核">
        <div className="text-center py-12">
          <p className="text-gray-500">案件不存在</p>
        </div>
      </AppLayout>
    );
  }

  const materialOptions = [
    '事故现场照片',
    '车辆损坏照片',
    '驾驶证照片',
    '行驶证照片',
    '保单信息',
    '交警事故认定书',
    '对方车辆保险信息',
    '维修报价单',
  ];

  const handleApprove = async () => {
    setProcessing(true);
    await updateCaseStatus(caseItem.id, 'pending_approval');
    setProcessing(false);
    navigate('/adjuster/cases');
  };

  const handleRequestMaterials = async () => {
    if (selectedMaterials.length === 0) return;

    setProcessing(true);
    await requestMaterials({
      caseId: caseItem.id,
      requestedBy: user?.id || '',
      requestedByName: user?.name || '',
      materials: selectedMaterials,
      message: requestMessage || '请补充以下材料以便继续审核：',
    });

    setProcessing(false);
    setShowRequestModal(false);
    navigate('/adjuster/cases');
  };

  return (
    <AppLayout role="adjuster" title={`案件审核 - ${caseItem.caseNumber}`}>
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
            <div className="flex gap-3">
              <button
                onClick={() => setShowRequestModal(true)}
                className="btn-secondary flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4" />
                要求补件
              </button>
              <button
                onClick={handleApprove}
                disabled={processing}
                className="btn-success flex items-center gap-2 disabled:opacity-50"
              >
                <CheckCircle className="w-4 h-4" />
                {processing ? '处理中...' : '审核通过'}
              </button>
            </div>
          </div>
        </div>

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
                  {formatCurrency(caseItem.initialEstimate)}
                </p>
                <p className="text-sm text-gray-500 mt-2">系统初步定损</p>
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
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">车牌号码</span>
                  <span className="text-gray-800">{caseItem.licensePlate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">车辆型号</span>
                  <span className="text-gray-800">{caseItem.vehicleModel}</span>
                </div>
              </div>
            </div>

            <div className="card bg-warning-50 border-warning-200">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-warning-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-warning-800">审核提示</h4>
                  <p className="text-sm text-warning-700 mt-1">
                    请仔细核对事故照片与描述是否一致，确认材料完整后再通过审核。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {showRequestModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-lg animate-scale-in">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-warning-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-warning-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">要求补充材料</h3>
                    <p className="text-sm text-gray-500">选择需要投保人补充的材料</p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="label">选择需要补充的材料</label>
                  <div className="grid grid-cols-2 gap-2">
                    {materialOptions.map((material) => (
                      <label
                        key={material}
                        className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedMaterials.includes(material)
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedMaterials.includes(material)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedMaterials([...selectedMaterials, material]);
                            } else {
                              setSelectedMaterials(selectedMaterials.filter((m) => m !== material));
                            }
                          }}
                          className="w-4 h-4 text-primary-600"
                        />
                        <span className="text-sm text-gray-700">{material}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label">补充说明（选填）</label>
                  <textarea
                    value={requestMessage}
                    onChange={(e) => setRequestMessage(e.target.value)}
                    className="input-field h-24 resize-none"
                    placeholder="请输入补充说明..."
                  />
                </div>
              </div>

              <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
                <button
                  onClick={() => setShowRequestModal(false)}
                  className="btn-secondary"
                >
                  取消
                </button>
                <button
                  onClick={handleRequestMaterials}
                  disabled={selectedMaterials.length === 0 || processing}
                  className="btn-primary flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {processing ? '发送中...' : '发送补件通知'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
