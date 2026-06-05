import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Camera, FileText, Car, MapPin, Clock, CheckCircle, X } from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { useAuthStore } from '@/store/authStore';
import { useCaseStore } from '@/store/caseStore';
import { calculateEstimate } from '@/utils/helpers';

const steps = [
  { id: 1, title: '基本信息' },
  { id: 2, title: '事故描述' },
  { id: 3, title: '资料上传' },
  { id: 4, title: '确认提交' },
];

export default function ReportCase() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    licensePlate: '',
    vehicleModel: '',
    accidentTime: '',
    accidentLocation: '',
    accidentDescription: '',
    repairShop: '',
  });
  const [files, setFiles] = useState<{ type: string; name: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [estimate, setEstimate] = useState<number | null>(null);

  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { addCase } = useCaseStore();

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (type: string) => {
    const fileName = `已上传_${Date.now()}.jpg`;
    setFiles((prev) => [...prev, { type, name: fileName }]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.licensePlate && formData.vehicleModel;
      case 2:
        return formData.accidentTime && formData.accidentLocation && formData.accidentDescription;
      case 3:
        return files.length >= 2;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (currentStep === 2) {
      const estimatedAmount = calculateEstimate(formData.vehicleModel, formData.accidentDescription);
      setEstimate(estimatedAmount);
    }
    if (currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);

    await addCase({
      policyholderId: user?.id,
      policyholderName: user?.name,
      phone: user?.phone,
      ...formData,
      initialEstimate: estimate || 3000,
      status: 'pending_review',
      riskScore: 0,
      riskLevel: 'low',
      fraudFlags: [],
      signedByPolicyholder: false,
      signedByCompany: false,
    });

    setSubmitting(false);
    navigate('/policyholder/cases');
  };

  return (
    <AppLayout role="policyholder" title="在线报案">
      <div className="max-w-3xl mx-auto">
        <div className="card mb-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className="flex items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                      currentStep > step.id
                        ? 'bg-success-500 text-white'
                        : currentStep === step.id
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {currentStep > step.id ? <CheckCircle className="w-5 h-5" /> : step.id}
                  </div>
                  <span
                    className={`ml-3 text-sm font-medium ${
                      currentStep >= step.id ? 'text-gray-800' : 'text-gray-400'
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-16 md:w-24 h-1 mx-4 ${
                      currentStep > step.id ? 'bg-success-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          {currentStep === 1 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">填写车辆基本信息</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="label">车牌号码</label>
                  <div className="relative">
                    <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={formData.licensePlate}
                      onChange={(e) => handleInputChange('licensePlate', e.target.value.toUpperCase())}
                      className="input-field pl-10"
                      placeholder="例：京A12345"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">车辆型号</label>
                  <input
                    type="text"
                    value={formData.vehicleModel}
                    onChange={(e) => handleInputChange('vehicleModel', e.target.value)}
                    className="input-field"
                    placeholder="例：大众帕萨特 2023款"
                  />
                </div>
              </div>

              <div>
                <label className="label">意向修理厂（选填）</label>
                <input
                  type="text"
                  value={formData.repairShop}
                  onChange={(e) => handleInputChange('repairShop', e.target.value)}
                  className="input-field"
                  placeholder="请输入修理厂名称"
                />
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">描述事故情况</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="label">出险时间</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="datetime-local"
                      value={formData.accidentTime}
                      onChange={(e) => handleInputChange('accidentTime', e.target.value)}
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">出险地点</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={formData.accidentLocation}
                      onChange={(e) => handleInputChange('accidentLocation', e.target.value)}
                      className="input-field pl-10"
                      placeholder="请输入详细地址"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="label">事故描述</label>
                <textarea
                  value={formData.accidentDescription}
                  onChange={(e) => handleInputChange('accidentDescription', e.target.value)}
                  className="input-field h-32 resize-none"
                  placeholder="请详细描述事故发生的经过、损失情况等..."
                />
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">上传相关资料</h3>
              <p className="text-sm text-gray-500 mb-6">
                请上传事故现场照片、驾驶证照片、保单信息等材料，以便我们快速审核。
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => handleFileUpload('accident_photo')}
                  className="p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-colors text-center"
                >
                  <Camera className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm font-medium text-gray-600">事故照片</p>
                  <p className="text-xs text-gray-400 mt-1">点击上传</p>
                </button>

                <button
                  onClick={() => handleFileUpload('driving_license')}
                  className="p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-colors text-center"
                >
                  <FileText className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm font-medium text-gray-600">驾驶证</p>
                  <p className="text-xs text-gray-400 mt-1">点击上传</p>
                </button>

                <button
                  onClick={() => handleFileUpload('insurance_policy')}
                  className="p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-colors text-center"
                >
                  <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm font-medium text-gray-600">保单信息</p>
                  <p className="text-xs text-gray-400 mt-1">点击上传</p>
                </button>
              </div>

              {files.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-medium text-gray-700 mb-3">已上传文件</h4>
                  <div className="space-y-2">
                    {files.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-primary-500" />
                          <span className="text-sm text-gray-700">{file.name}</span>
                        </div>
                        <button
                          onClick={() => removeFile(index)}
                          className="text-gray-400 hover:text-danger-500"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-4 bg-info-50 rounded-lg">
                <p className="text-sm text-info-700">
                  <strong>提示：</strong>至少上传 2 份材料（事故照片 + 驾驶证）
                </p>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">确认报案信息</h3>
                <p className="text-gray-500">请核对以下信息，确认无误后提交</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">车牌号码</p>
                    <p className="font-medium text-gray-800">{formData.licensePlate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">车辆型号</p>
                    <p className="font-medium text-gray-800">{formData.vehicleModel}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">出险时间</p>
                    <p className="font-medium text-gray-800">{formData.accidentTime}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">出险地点</p>
                    <p className="font-medium text-gray-800">{formData.accidentLocation}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">事故描述</p>
                  <p className="font-medium text-gray-800">{formData.accidentDescription}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">上传材料</p>
                  <p className="font-medium text-gray-800">{files.length} 份文件</p>
                </div>
              </div>

              {estimate && (
                <div className="bg-primary-50 rounded-xl p-6 text-center">
                  <p className="text-sm text-gray-600 mb-2">系统初步定损金额</p>
                  <p className="text-3xl font-bold text-primary-600">¥{estimate.toLocaleString()}</p>
                  <p className="text-xs text-gray-500 mt-2">* 最终赔付金额以实际审核为准</p>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
            {currentStep > 1 ? (
              <button
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className="btn-secondary"
              >
                上一步
              </button>
            ) : (
              <div />
            )}
            
            {currentStep < 4 ? (
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                下一步
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn-success disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? '提交中...' : '提交报案'}
              </button>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
