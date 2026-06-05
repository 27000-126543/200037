import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, FileText, ChevronRight } from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { useAuthStore } from '@/store/authStore';
import { useCaseStore } from '@/store/caseStore';
import { formatCurrency, formatDate, getStatusLabel, getStatusClass } from '@/utils/helpers';
import type { CaseStatus } from '@/types';

export default function PolicyholderCaseList() {
  const { user } = useAuthStore();
  const { cases, fetchCases } = useCaseStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'all'>('all');

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const myCases = cases.filter((c) => c.policyholderId === user?.id);
  
  const filteredCases = myCases.filter((c) => {
    const matchesSearch =
      c.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.vehicleModel.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusOptions: { value: CaseStatus | 'all'; label: string }[] = [
    { value: 'all', label: '全部状态' },
    { value: 'pending_review', label: '待审核' },
    { value: 'material_missing', label: '材料待补充' },
    { value: 'pending_approval', label: '待核赔' },
    { value: 'under_investigation', label: '调查中' },
    { value: 'signed', label: '已签署' },
    { value: 'pending_payment', label: '待付款' },
    { value: 'paid', label: '已赔付' },
  ];

  return (
    <AppLayout role="policyholder" title="我的案件">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
              placeholder="搜索案件号或车辆型号"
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
              <p>暂无案件记录</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredCases.map((caseItem) => (
                <Link
                  key={caseItem.id}
                  to={`/policyholder/cases/${caseItem.id}`}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                      <FileText className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-800">{caseItem.caseNumber}</p>
                        <span className={`badge ${getStatusClass(caseItem.status)}`}>
                          {getStatusLabel(caseItem.status)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">
                        {caseItem.vehicleModel} · {caseItem.licensePlate}
                      </p>
                      <p className="text-xs text-gray-400">{formatDate(caseItem.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-semibold text-primary-600">
                        {formatCurrency(caseItem.finalAmount || caseItem.initialEstimate)}
                      </p>
                      <p className="text-xs text-gray-400">定损金额</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
