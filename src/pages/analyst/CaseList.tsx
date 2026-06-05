import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, ChevronRight, AlertTriangle, FileText } from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { useCaseStore } from '@/store/caseStore';
import { formatCurrency, formatDateTime, getStatusLabel, getStatusClass, getRiskLevelLabel, getRiskLevelClass } from '@/utils/helpers';
import type { CaseStatus, RiskLevel } from '@/types';

export default function AnalystCaseList() {
  const [searchParams] = useSearchParams();
  const { cases, fetchCases } = useCaseStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'all'>(searchParams.get('status') as CaseStatus | 'all' || 'all');
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>(searchParams.get('risk') as RiskLevel | 'all' || 'all');

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const filteredCases = cases.filter((c) => {
    const matchesSearch = c.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.policyholderName.includes(searchTerm) ||
      c.licensePlate.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesRisk = riskFilter === 'all' || c.riskLevel === riskFilter;
    const isInvestigationCase = c.status === 'under_investigation' || c.riskLevel !== 'low';
    return matchesSearch && matchesStatus && matchesRisk && isInvestigationCase;
  });

  return (
    <AppLayout role="analyst" title="可疑案件">
      <div className="space-y-6">
        <div className="card">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索案件号、投保人、车牌号..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <div className="flex items-center gap-3">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as CaseStatus | 'all')}
                className="input-field w-auto"
              >
                <option value="all">全部状态</option>
                <option value="under_investigation">调查中</option>
                <option value="pending_approval">待核赔</option>
                <option value="approved">已通过</option>
                <option value="rejected">已拒绝</option>
              </select>
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value as RiskLevel | 'all')}
                className="input-field w-auto"
              >
                <option value="all">全部风险</option>
                <option value="high">高风险</option>
                <option value="medium">中风险</option>
                <option value="low">低风险</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">
              可疑案件列表 <span className="text-gray-500 font-normal">({filteredCases.length})</span>
            </h3>
          </div>

          {filteredCases.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>暂无符合条件的案件</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">案件信息</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">车辆信息</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">定损金额</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">风险等级</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">触发规则</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">状态</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCases.map((caseItem) => (
                    <tr key={caseItem.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium text-gray-800">{caseItem.caseNumber}</p>
                          <p className="text-sm text-gray-500">{caseItem.policyholderName}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium text-gray-800">{caseItem.licensePlate}</p>
                          <p className="text-sm text-gray-500">{caseItem.vehicleModel}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-semibold text-primary-600">
                          {formatCurrency(caseItem.finalAmount || caseItem.initialEstimate)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          {caseItem.riskLevel === 'high' && (
                            <AlertTriangle className="w-4 h-4 text-danger-500" />
                          )}
                          <span className={`badge ${getRiskLevelClass(caseItem.riskLevel)}`}>
                            {getRiskLevelLabel(caseItem.riskLevel)}
                          </span>
                          <span className="text-xs text-gray-500">{caseItem.riskScore}分</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-1">
                          {caseItem.fraudFlags.slice(0, 2).map((flag, idx) => (
                            <span key={idx} className="text-xs bg-danger-100 text-danger-700 px-2 py-0.5 rounded">
                              {flag.slice(0, 8)}...
                            </span>
                          ))}
                          {caseItem.fraudFlags.length > 2 && (
                            <span className="text-xs text-gray-500">+{caseItem.fraudFlags.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`badge ${getStatusClass(caseItem.status)}`}>
                          {getStatusLabel(caseItem.status)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <Link
                          to={`/analyst/cases/${caseItem.id}`}
                          className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 text-sm font-medium"
                        >
                          调查 <ChevronRight className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}