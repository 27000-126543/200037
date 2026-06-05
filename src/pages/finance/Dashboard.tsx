import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, Clock, CheckCircle, FileText, ChevronRight, TrendingUp, CreditCard, AlertCircle } from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { usePaymentStore } from '@/store/paymentStore';
import { formatCurrency } from '@/utils/helpers';

export default function FinanceDashboard() {
  const { payments, fetchPayments } = usePaymentStore();

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const pendingPayments = payments.filter((p) => p.status === 'pending');
  const paidPayments = payments.filter((p) => p.status === 'paid');
  const totalPendingAmount = pendingPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalPaidAmount = paidPayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <AppLayout role="finance" title="工作台">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">待付款</p>
                <p className="text-3xl font-bold text-warning-600 mt-1">{pendingPayments.length}</p>
              </div>
              <div className="w-12 h-12 bg-warning-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">待付款金额</p>
                <p className="text-xl font-bold text-primary-600 mt-1">{formatCurrency(totalPendingAmount)}</p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-primary-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">已付款</p>
                <p className="text-3xl font-bold text-success-600 mt-1">{paidPayments.length}</p>
              </div>
              <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-success-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">已付款金额</p>
                <p className="text-xl font-bold text-info-600 mt-1">{formatCurrency(totalPaidAmount)}</p>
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
                <h3 className="font-semibold text-gray-800">待付款案件</h3>
                <Link
                  to="/finance/pending"
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  查看全部 <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {pendingPayments.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <CheckCircle className="w-12 h-12 mx-auto mb-3 text-success-300" />
                  <p>暂无待付款案件</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingPayments.slice(0, 5).map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{payment.caseNumber}</p>
                          <p className="text-sm text-gray-500">{payment.payeeName}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-semibold text-primary-600">
                          {formatCurrency(payment.amount)}
                        </span>
                        <p className="text-xs text-gray-500">{payment.bankName}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4">快捷操作</h3>
              <Link
                to="/finance/pending"
                className="flex items-center gap-4 p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors mb-3"
              >
                <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">批量付款</p>
                  <p className="text-sm text-gray-500">{pendingPayments.length} 笔待处理</p>
                </div>
                <ChevronRight className="w-5 h-5 text-primary-600" />
              </Link>
              <Link
                to="/finance/history"
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="w-12 h-12 bg-gray-600 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">付款历史</p>
                  <p className="text-sm text-gray-500">查看所有付款记录</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </Link>
            </div>

            {pendingPayments.length > 0 && (
              <div className="card bg-gradient-to-br from-warning-600 to-warning-700 text-white">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-5 h-5" />
                  <h3 className="font-semibold">付款提醒</h3>
                </div>
                <p className="text-sm text-warning-100 mb-4">
                  当前有 {pendingPayments.length} 笔付款待处理，总计 {formatCurrency(totalPendingAmount)}。
                  请及时处理以保证理赔时效。
                </p>
                <Link
                  to="/finance/pending"
                  className="inline-block px-4 py-2 bg-white/20 rounded-lg text-sm hover:bg-white/30 transition-colors"
                >
                  立即处理
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">今日付款统计</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl text-center">
              <p className="text-2xl font-bold text-primary-600">{pendingPayments.length}</p>
              <p className="text-sm text-gray-500 mt-1">待付款笔数</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl text-center">
              <p className="text-xl font-bold text-warning-600">{formatCurrency(totalPendingAmount)}</p>
              <p className="text-sm text-gray-500 mt-1">待付款金额</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl text-center">
              <p className="text-2xl font-bold text-success-600">
                {paidPayments.filter((p) => {
                  const today = new Date().toDateString();
                  return p.paidAt && new Date(p.paidAt).toDateString() === today;
                }).length}
              </p>
              <p className="text-sm text-gray-500 mt-1">今日已付款</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl text-center">
              <p className="text-xl font-bold text-info-600">
                {formatCurrency(
                  paidPayments
                    .filter((p) => {
                      const today = new Date().toDateString();
                      return p.paidAt && new Date(p.paidAt).toDateString() === today;
                    })
                    .reduce((sum, p) => sum + p.amount, 0)
                )}
              </p>
              <p className="text-sm text-gray-500 mt-1">今日付款金额</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}