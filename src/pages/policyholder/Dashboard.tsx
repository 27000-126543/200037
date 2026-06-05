import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus, Clock, CheckCircle, AlertCircle, ChevronRight } from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { useAuthStore } from '@/store/authStore';
import { useCaseStore } from '@/store/caseStore';
import { formatCurrency, formatDate, getStatusLabel, getStatusClass } from '@/utils/helpers';

export default function PolicyholderDashboard() {
  const { user } = useAuthStore();
  const { cases, fetchCases } = useCaseStore();

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const myCases = cases.filter((c) => c.policyholderId === user?.id);
  const pendingCases = myCases.filter((c) =>
    ['pending_review', 'material_missing', 'pending_approval', 'under_investigation'].includes(c.status)
  );
  const completedCases = myCases.filter((c) =>
    ['paid', 'closed'].includes(c.status)
  );

  const totalAmount = myCases
    .filter((c) => c.status === 'paid')
    .reduce((sum, c) => sum + (c.finalAmount || c.initialEstimate), 0);

  return (
    <AppLayout role="policyholder" title="工作台">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">报案总数</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{myCases.length}</p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                <FilePlus className="w-6 h-6 text-primary-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">处理中</p>
                <p className="text-3xl font-bold text-warning-600 mt-1">{pendingCases.length}</p>
              </div>
              <div className="w-12 h-12 bg-warning-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">已完成</p>
                <p className="text-3xl font-bold text-success-600 mt-1">{completedCases.length}</p>
              </div>
              <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-success-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">累计赔付</p>
                <p className="text-2xl font-bold text-primary-600 mt-1">{formatCurrency(totalAmount)}</p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-primary-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">我的案件</h3>
                <Link
                  to="/policyholder/cases"
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  查看全部 <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {myCases.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <FilePlus className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>暂无报案记录</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myCases.slice(0, 5).map((caseItem) => (
                    <Link
                      key={caseItem.id}
                      to={`/policyholder/cases/${caseItem.id}`}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                          <FilePlus className="w-5 h-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{caseItem.caseNumber}</p>
                          <p className="text-sm text-gray-500">
                            {caseItem.vehicleModel} · {formatDate(caseItem.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-lg font-semibold text-primary-600">
                          {formatCurrency(caseItem.initialEstimate)}
                        </span>
                        <span className={`badge ${getStatusClass(caseItem.status)}`}>
                          {getStatusLabel(caseItem.status)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4">快捷操作</h3>
              <Link
                to="/policyholder/report"
                className="flex items-center gap-4 p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
              >
                <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center">
                  <FilePlus className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">在线报案</p>
                  <p className="text-sm text-gray-500">快速提交理赔申请</p>
                </div>
                <ChevronRight className="w-5 h-5 text-primary-600" />
              </Link>
            </div>

            <div className="card bg-gradient-to-br from-primary-600 to-primary-700 text-white">
              <h3 className="font-semibold mb-2">温馨提示</h3>
              <p className="text-sm text-primary-100 mb-4">
                出险后请及时报案，并确保上传的照片清晰完整，这将有助于加快理赔审核进度。
              </p>
              <div className="flex items-center gap-2 text-sm text-primary-200">
                <span>📞</span>
                <span>客服热线：400-888-8888</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
