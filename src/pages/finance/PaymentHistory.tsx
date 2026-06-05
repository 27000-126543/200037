import { useState, useEffect } from 'react';
import { Search, FileText, Download, CheckCircle, Clock, XCircle } from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { usePaymentStore } from '@/store/paymentStore';
import { formatCurrency, formatDateTime } from '@/utils/helpers';

export default function PaymentHistory() {
  const { payments, fetchPayments } = usePaymentStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const filteredPayments = payments.filter((p) => {
    const matchesSearch = p.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.payeeName.includes(searchTerm) ||
      p.transactionId?.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="w-4 h-4 text-success-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-warning-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-danger-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid':
        return '已付款';
      case 'pending':
        return '待付款';
      case 'processing':
        return '处理中';
      case 'failed':
        return '付款失败';
      default:
        return status;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-success-100 text-success-700';
      case 'pending':
        return 'bg-warning-100 text-warning-700';
      case 'processing':
        return 'bg-info-100 text-info-700';
      case 'failed':
        return 'bg-danger-100 text-danger-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <AppLayout role="finance" title="付款历史">
      <div className="space-y-6">
        <div className="card">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索案件号、收款人、交易号..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <div className="flex items-center gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field w-auto"
              >
                <option value="all">全部状态</option>
                <option value="paid">已付款</option>
                <option value="pending">待付款</option>
                <option value="processing">处理中</option>
                <option value="failed">付款失败</option>
              </select>
              <button className="btn-secondary flex items-center gap-2">
                <Download className="w-4 h-4" />
                导出报表
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card">
            <p className="text-sm text-gray-500">总笔数</p>
            <p className="text-2xl font-bold text-gray-800 mt-1">{filteredPayments.length}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500">总金额</p>
            <p className="text-xl font-bold text-primary-600 mt-1">
              {formatCurrency(filteredPayments.reduce((sum, p) => sum + p.amount, 0))}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500">已付款</p>
            <p className="text-2xl font-bold text-success-600 mt-1">
              {filteredPayments.filter((p) => p.status === 'paid').length}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500">付款失败</p>
            <p className="text-2xl font-bold text-danger-600 mt-1">
              {filteredPayments.filter((p) => p.status === 'failed').length}
            </p>
          </div>
        </div>

        <div className="card">
          {filteredPayments.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>暂无付款记录</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">案件编号</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">收款人</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">银行信息</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">金额</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">交易号</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">状态</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">付款时间</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((payment) => (
                    <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-800">{payment.caseNumber}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-medium text-gray-800">{payment.payeeName}</p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-gray-800">{payment.bankName}</p>
                        <p className="text-sm text-gray-500">{payment.bankAccount}</p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-semibold text-primary-600">
                          {formatCurrency(payment.amount)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-sm text-gray-600 font-mono">
                          {payment.transactionId || '-'}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(payment.status)}`}>
                          {getStatusIcon(payment.status)}
                          {getStatusLabel(payment.status)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-sm text-gray-600">
                          {payment.paidAt ? formatDateTime(payment.paidAt) : '-'}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        {payment.status === 'paid' && (
                          <button className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 text-sm font-medium">
                            <Download className="w-4 h-4" />
                            凭证
                          </button>
                        )}
                        {payment.status === 'failed' && (
                          <button className="inline-flex items-center gap-1 text-danger-600 hover:text-danger-700 text-sm font-medium">
                            重试
                          </button>
                        )}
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