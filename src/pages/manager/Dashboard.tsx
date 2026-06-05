import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, CheckCircle, AlertTriangle, ChevronRight, TrendingUp, BarChart3, Shield } from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { useCaseStore } from '@/store/caseStore';
import { formatCurrency, getRiskLevelLabel, getRiskLevelClass } from '@/utils/helpers';

export default function ManagerDashboard() {
  const { cases, fetchCases } = useCaseStore();

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const pendingApprovalCases = cases.filter((c) => c.status === 'pending_approval');
  const underInvestigationCases = cases.filter((c) => c.status === 'under_investigation');
  const highRiskCases = cases.filter((c) => c.riskLevel === 'high');
  const approvedThisMonth = cases.filter((c) => {
    const now = new Date();
    const caseDate = new Date(c.updatedAt);
    return c.status === 'approved' && 
      caseDate.getMonth() === now.getMonth() && 
      caseDate.getFullYear() === now.getFullYear();
  });

  const totalAmountThisMonth = approvedThisMonth.reduce((sum, c) => sum + (c.finalAmount || c.initialEstimate), 0);

  return (
    <AppLayout role="manager" title="工作台">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">待核赔</p>
                <p className="text-3xl font-bold text-warning-600 mt-1">{pendingApprovalCases.length}</p>
              </div>
              <div className="w-12 h-12 bg-warning-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">调查中</p>
                <p className="text-3xl font-bold text-info-600 mt-1">{underInvestigationCases.length}</p>
              </div>
              <div className="w-12 h-12 bg-info-100 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-info-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">高风险案件</p>
                <p className="text-3xl font-bold text-danger-600 mt-1">{highRiskCases.length}</p>
              </div>
              <div className="w-12 h-12 bg-danger-100 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-danger-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">本月赔付</p>
                <p className="text-2xl font-bold text-success-600 mt-1">{formatCurrency(totalAmountThisMonth)}</p>
              </div>
              <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-success-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">待核赔案件</h3>
                <Link
                  to="/manager/cases"
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  查看全部 <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {pendingApprovalCases.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <CheckCircle className="w-12 h-12 mx-auto mb-3 text-success-300" />
                  <p>暂无待核赔案件</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingApprovalCases.slice(0, 5).map((caseItem) => (
                    <Link
                      key={caseItem.id}
                      to={`/manager/cases/${caseItem.id}`}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          caseItem.riskLevel === 'high' ? 'bg-danger-100' : 
                          caseItem.riskLevel === 'medium' ? 'bg-warning-100' : 'bg-success-100'
                        }`}>
                          <AlertTriangle className={`w-5 h-5 ${
                            caseItem.riskLevel === 'high' ? 'text-danger-600' : 
                            caseItem.riskLevel === 'medium' ? 'text-warning-600' : 'text-success-600'
                          }`} />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{caseItem.caseNumber}</p>
                          <p className="text-sm text-gray-500">
                            {caseItem.policyholderName} · {caseItem.vehicleModel}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-lg font-semibold text-primary-600">
                            {formatCurrency(caseItem.initialEstimate)}
                          </span>
                          <div className="flex items-center justify-end gap-2 mt-1">
                            <span className={`badge ${getRiskLevelClass(caseItem.riskLevel)}`}>
                              {getRiskLevelLabel(caseItem.riskLevel)}
                            </span>
                            <span className="text-xs text-gray-500">{caseItem.riskScore}分</span>
                          </div>
                        </div>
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
                to="/manager/cases"
                className="flex items-center gap-4 p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors mb-3"
              >
                <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">案件核赔</p>
                  <p className="text-sm text-gray-500">{pendingApprovalCases.length} 个案件待核赔</p>
                </div>
                <ChevronRight className="w-5 h-5 text-primary-600" />
              </Link>
              <Link
                to="/manager/reports"
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="w-12 h-12 bg-gray-600 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">运营报告</p>
                  <p className="text-sm text-gray-500">查看理赔运营数据</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </Link>
            </div>

            <div className="card bg-gradient-to-br from-danger-600 to-danger-700 text-white">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5" />
                <h3 className="font-semibold">反欺诈监控</h3>
              </div>
              <p className="text-sm text-danger-100 mb-4">
                当前有 {highRiskCases.length} 个高风险案件需要重点关注，请及时审核处理。
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{highRiskCases.length}</p>
                  <p className="text-xs text-danger-200">待处理高风险案件</p>
                </div>
                <Link
                  to="/manager/cases?risk=high"
                  className="px-4 py-2 bg-white/20 rounded-lg text-sm hover:bg-white/30 transition-colors"
                >
                  立即处理
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}