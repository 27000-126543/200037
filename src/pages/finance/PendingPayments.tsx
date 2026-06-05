import { useState, useEffect } from 'react';
import { Search, CheckCircle2, CreditCard, FileText, AlertCircle } from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { usePaymentStore } from '@/store/paymentStore';
import { formatCurrency, formatDateTime } from '@/utils/helpers';

export default function PendingPayments() {
  const { payments, processPayment, fetchPendingPayments, batchProcessPayments } = usePaymentStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchPendingPayments();
  }, [fetchPendingPayments]);

  const pendingPayments = payments.filter((p) => {
    const matchesSearch = p.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.payeeName.includes(searchTerm);
    return p.status === 'pending' && matchesSearch;
  });

  const totalAmount = pendingPayments.reduce((sum, p) => sum + p.amount, 0);
  const selectedAmount = pendingPayments
    .filter((p) => selectedPayments.includes(p.id))
    .reduce((sum, p) => sum + p.amount, 0);

  const handleSelectAll = () => {
    if (selectedPayments.length === pendingPayments.length) {
      setSelectedPayments([]);
    } else {
      setSelectedPayments(pendingPayments.map((p) => p.id));
    }
  };

  const handleSelect = (id: string) => {
    setSelectedPayments((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleBatchPayment = async () => {
    if (selectedPayments.length === 0) return;

    setProcessing(true);
    await batchProcessPayments(selectedPayments);

    setSelectedPayments([]);
    setProcessing(false);
  };

  return (
    <AppLayout role="finance" title="待付款">
      <div className="space-y-6">
        <div className="card">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索案件号、收款人..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">待付款总计</p>
                <p className="text-2xl font-bold text-primary-600">{formatCurrency(totalAmount)}</p>
              </div>
              <button
                onClick={handleBatchPayment}
                disabled={selectedPayments.length === 0 || processing}
                className="btn-success flex items-center gap-2 disabled:opacity-50"
              >
                <CreditCard className="w-5 h-5" />
                {processing ? '处理中...' : `批量付款 (${selectedPayments.length})`}
              </button>
            </div>
          </div>
        </div>

        {selectedPayments.length > 0 && (
          <div className="card bg-primary-50 border-primary-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-primary-600" />
                <div>
                  <p className="font-medium text-gray-800">已选择 {selectedPayments.length} 笔付款</p>
                  <p className="text-sm text-gray-600">合计金额: {formatCurrency(selectedAmount)}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedPayments([])}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                取消选择
              </button>
            </div>
          </div>
        )}

        <div className="card">
          {pendingPayments.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-success-300" />
              <p>暂无待付款案件</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedPayments.length === pendingPayments.length}
                        onChange={handleSelectAll}
                        className="w-4 h-4 text-primary-600 rounded"
                      />
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">案件编号</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">收款人</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">银行信息</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">金额</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">创建时间</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingPayments.map((payment) => (
                    <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <input
                          type="checkbox"
                          checked={selectedPayments.includes(payment.id)}
                          onChange={() => handleSelect(payment.id)}
                          className="w-4 h-4 text-primary-600 rounded"
                        />
                      </td>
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
                        <p className="text-sm text-gray-600">{formatDateTime(payment.createdAt)}</p>
                      </td>
                      <td className="py-4 px-4">
                        <button
                          onClick={() => {
                            setSelectedPayments([payment.id]);
                            handleBatchPayment();
                          }}
                          disabled={processing}
                          className="text-primary-600 hover:text-primary-700 text-sm font-medium disabled:opacity-50"
                        >
                          确认付款
                        </button>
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