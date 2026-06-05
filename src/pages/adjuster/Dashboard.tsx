import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, CheckCircle, AlertCircle, ChevronRight, Users } from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { useCaseStore } from '@/store/caseStore';
import { formatCurrency, formatDate, getStatusLabel, getStatusClass } from '@/utils/helpers';

export default function AdjusterDashboard() {
  const { cases, fetchCases } = useCaseStore();

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const pendingReviewCases = cases.filter((c) => c.status === 'pending_review');
  const todayCases = cases.filter((c) => {
    const today = new Date().toDateString();
    return new Date(c.createdAt).toDateString() === today;
  });
  const completedToday = cases.filter((c) => {
    const today = new Date().toDateString();
    return new Date(c.updatedAt).toDateString() === today && 
      ['pending_approval', 'material_missing'].includes(c.status);
  });

  return (
    <AppLayout role="adjuster" title="工作台">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">待审核</p>
                <p className="text-3xl font-bold text-warning-600 mt-1">{pendingReviewCases.length}</p>
              </div>
              <div className="w-12 h-12 bg-warning-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">今日新增</p>
                <p className="text-3xl font-bold text-primary-600 mt-1">{todayCases.length}</p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">今日处理</p>
                <p className="text-3xl font-bold text-success-600 mt-1">{completedToday.length}</p>
              </div>
              <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-success-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">在办案件</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{cases.length}</p>
              </div>
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-gray-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">待审核案件</h3>
                <Link
                  to="/adjuster/cases"
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  查看全部 <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {pendingReviewCases.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <CheckCircle className="w-12 h-12 mx-auto mb-3 text-success-300" />
                  <p>暂无待审核案件</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingReviewCases.slice(0, 5).map((caseItem) => (
                    <Link
                      key={caseItem.id}
                      to={`/adjuster/cases/${caseItem.id}`}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{caseItem.caseNumber}</p>
                          <p className="text-sm text-gray-500">
                            {caseItem.policyholderName} · {caseItem.vehicleModel}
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
                to="/adjuster/cases"
                className="flex items-center gap-4 p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors mb-3"
              >
                <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">案件审核</p>
                  <p className="text-sm text-gray-500">{pendingReviewCases.length} 个案件待审核</p>
                </div>
                <ChevronRight className="w-5 h-5 text-primary-600" />
              </Link>
            </div>

            <div className="card bg-gradient-to-br from-primary-600 to-primary-700 text-white">
              <h3 className="font-semibold mb-2">今日提醒</h3>
              <p className="text-sm text-primary-100 mb-4">
                请及时处理待审核案件，确保理赔时效。超期案件将自动标记并上报。
              </p>
              <div className="flex items-center gap-2 text-sm text-primary-200">
                <AlertCircle className="w-4 h-4" />
                <span>平均处理时效: 2.5 小时</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
