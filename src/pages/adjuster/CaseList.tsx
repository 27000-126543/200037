import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, FileText, ChevronRight, Eye } from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { useCaseStore } from '@/store/caseStore';
import { formatCurrency, formatDate, getStatusLabel, getStatusClass } from '@/utils/helpers';
import type { CaseStatus } from '@/types';

export default function AdjusterCaseList() {
  const { cases, fetchCases } = useCaseStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'all'>('all');

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const reviewCases = cases.filter((c) =>
    ['pending_review', 'material_missing'].includes(c.status)
  );

  const filteredCases = reviewCases.filter((c) => {
    const matchesSearch =
      c.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.policyholderName.includes(searchTerm) ||
      c.vehicleModel.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusOptions: { value: CaseStatus | 'all'; label: string }[] = [
    { value: 'all', label: '全部状态' },
    { value: 'pending_review', label: '待审核' },
    { value: 'material_missing', label: '材料待补充' },
  ];

  return (
    <AppLayout role="adjuster" title="案件审核">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
              placeholder="搜索案件号、投保人、车辆型号"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as CaseStatus | 'all')}
              className="input-field w-40"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="card">
          {filteredCases.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>暂无待审核案件</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">案件号</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">投保人</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">车辆信息</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">定损金额</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">状态</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">提交时间</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCases.map((caseItem) => (
                    <tr key={caseItem.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <span className="font-medium text-gray-800">{caseItem.caseNumber}</span>
                      </td>
                      <td className="py-4 px-4">
                        <div>
                          <p className="text-gray-800">{caseItem.policyholderName}</p>
                          <p className="text-sm text-gray-500">{caseItem.phone}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div>
                          <p className="text-gray-800">{caseItem.vehicleModel}</p>
                          <p className="text-sm text-gray-500">{caseItem.licensePlate}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-semibold text-primary-600">
                          {formatCurrency(caseItem.initialEstimate)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`badge ${getStatusClass(caseItem.status)}`}>
                          {getStatusLabel(caseItem.status)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-500 text-sm">
                        {formatDate(caseItem.createdAt)}
                      </td>
                      <td className="py-4 px-4">
                        <Link
                          to={`/adjuster/cases/${caseItem.id}`}
                          className="text-primary-600 hover:text-primary-700 flex items-center gap-1 text-sm"
                        >
                          <Eye className="w-4 h-4" />
                          审核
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
