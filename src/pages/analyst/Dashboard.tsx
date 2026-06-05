import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, AlertTriangle, FileText, ChevronRight, BarChart3, Shield, TrendingUp, CheckCircle } from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { useCaseStore } from '@/store/caseStore';
import { formatCurrency, getRiskLevelLabel, getRiskLevelClass } from '@/utils/helpers';

export default function AnalystDashboard() {
  const { cases, investigationReports, fetchCases } = useCaseStore();

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const underInvestigationCases = cases.filter((c) => c.status === 'under_investigation');
  const highRiskCases = cases.filter((c) => c.riskLevel === 'high');
  const completedInvestigations = investigationReports.length;
  const avgRiskScore = highRiskCases.length > 0
    ? Math.round(highRiskCases.reduce((sum, c) => sum + c.riskScore, 0) / highRiskCases.length)
    : 0;

  return (
    <AppLayout role="analyst" title="工作台">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">待调查</p>
                <p className="text-3xl font-bold text-warning-600 mt-1">{underInvestigationCases.length}</p>
              </div>
              <div className="w-12 h-12 bg-warning-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning-600" />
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
                <p className="text-gray-500 text-sm">已完成调查</p>
                <p className="text-3xl font-bold text-success-600 mt-1">{completedInvestigations}</p>
              </div>
              <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-success-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">平均风险分</p>
                <p className="text-3xl font-bold text-info-600 mt-1">{avgRiskScore}</p>
              </div>
              <div className="w-12 h-12 bg-info-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-info-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">待调查案件</h3>
                <Link
                  to="/analyst/cases"
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  查看全部 <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {underInvestigationCases.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <CheckCircle className="w-12 h-12 mx-auto mb-3 text-success-300" />
                  <p>暂无待调查案件</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {underInvestigationCases.slice(0, 5).map((caseItem) => (
                    <Link
                      key={caseItem.id}
                      to={`/analyst/cases/${caseItem.id}`}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          caseItem.riskLevel === 'high' ? 'bg-danger-100' : 
                          caseItem.riskLevel === 'medium' ? 'bg-warning-100' : 'bg-success-100'
                        }`}>
                          <Search className={`w-5 h-5 ${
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
                to="/analyst/cases"
                className="flex items-center gap-4 p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors mb-3"
              >
                <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center">
                  <Search className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">案件调查</p>
                  <p className="text-sm text-gray-500">{underInvestigationCases.length} 个案件待调查</p>
                </div>
                <ChevronRight className="w-5 h-5 text-primary-600" />
              </Link>
            </div>

            <div className="card bg-gradient-to-br from-danger-600 to-danger-700 text-white">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5" />
                <h3 className="font-semibold">反欺诈监控</h3>
              </div>
              <p className="text-sm text-danger-100 mb-4">
                当前有 {highRiskCases.length} 个高风险案件需要调查，请及时处理以防范欺诈风险。
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{highRiskCases.length}</p>
                  <p className="text-xs text-danger-200">待处理高风险案件</p>
                </div>
                <Link
                  to="/analyst/cases?risk=high"
                  className="px-4 py-2 bg-white/20 rounded-lg text-sm hover:bg-white/30 transition-colors"
                >
                  立即处理
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">风险分布</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 flex items-center gap-2">
                    <span className="w-3 h-3 bg-danger-500 rounded-full"></span>
                    高风险
                  </span>
                  <span className="font-semibold text-gray-800">{highRiskCases.length} 件</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-danger-500 h-3 rounded-full" style={{ width: `${(highRiskCases.length / cases.length) * 100}%` }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 flex items-center gap-2">
                    <span className="w-3 h-3 bg-warning-500 rounded-full"></span>
                    中风险
                  </span>
                  <span className="font-semibold text-gray-800">{cases.filter((c) => c.riskLevel === 'medium').length} 件</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-warning-500 h-3 rounded-full" style={{ width: `${(cases.filter((c) => c.riskLevel === 'medium').length / cases.length) * 100}%` }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 flex items-center gap-2">
                    <span className="w-3 h-3 bg-success-500 rounded-full"></span>
                    低风险
                  </span>
                  <span className="font-semibold text-gray-800">{cases.filter((c) => c.riskLevel === 'low').length} 件</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-success-500 h-3 rounded-full" style={{ width: `${(cases.filter((c) => c.riskLevel === 'low').length / cases.length) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">调查统计</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-xl text-center">
                <p className="text-3xl font-bold text-primary-600">{investigationReports.length}</p>
                <p className="text-sm text-gray-500 mt-1">调查报告</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl text-center">
                <p className="text-3xl font-bold text-success-600">{completedInvestigations}</p>
                <p className="text-sm text-gray-500 mt-1">已完成</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl text-center">
                <p className="text-3xl font-bold text-warning-600">{underInvestigationCases.length}</p>
                <p className="text-sm text-gray-500 mt-1">进行中</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl text-center">
                <p className="text-3xl font-bold text-danger-600">
                  {cases.filter((c) => c.status === 'rejected').length}
                </p>
                <p className="text-sm text-gray-500 mt-1">已拒赔</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}