import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, TrendingDown, FileText, Calendar, MapPin, Shield, DollarSign, Clock, ChevronRight } from 'lucide-react';
import AppLayout from '@/components/Layout/AppLayout';
import { api } from '@/api';
import type { ApiOperationReport, DashboardStats } from '@/api';
import { useCaseStore } from '@/store/caseStore';
import { formatCurrency, formatDate } from '@/utils/helpers';

export default function ManagerReports() {
  const { cases, fetchCases } = useCaseStore();
  const [selectedMonth, setSelectedMonth] = useState('2024-05');
  const [reports, setReports] = useState<ApiOperationReport[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    fetchCases();
    api.reports.list().then(setReports).catch(() => {});
    api.reports.getStats().then(setStats).catch(() => {});
  }, [fetchCases]);

  const monthReports = reports.filter((r) => r.reportMonth === selectedMonth);
  const availableMonths = [...new Set(reports.map((r) => r.reportMonth))].sort().reverse();

  const totalReports = monthReports.reduce((sum, r) => sum + r.totalReports, 0);
  const totalAmount = monthReports.reduce((sum, r) => sum + r.totalAmount, 0);
  const avgCloseDays = monthReports.length > 0 
    ? (monthReports.reduce((sum, r) => sum + r.avgCloseDays, 0) / monthReports.length).toFixed(1)
    : 0;
  const avgPayoutRate = monthReports.length > 0
    ? (monthReports.reduce((sum, r) => sum + r.payoutRate, 0) / monthReports.length).toFixed(1)
    : 0;
  const avgFraudRate = monthReports.length > 0
    ? (monthReports.reduce((sum, r) => sum + r.fraudInterceptionRate, 0) / monthReports.length).toFixed(1)
    : 0;

  const totalPaidAmount = cases
    .filter((c) => c.status === 'paid')
    .reduce((sum, c) => sum + (c.finalAmount || c.initialEstimate), 0);

  return (
    <AppLayout role="manager" title="运营报告">
      <div className="space-y-6">
        <div className="card">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">理赔运营报告</h3>
                <p className="text-sm text-gray-500">每月1号自动生成上月运营数据</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="input-field w-auto"
              >
                {availableMonths.map((month) => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <FileText className="w-8 h-8 text-primary-500" />
              <TrendingUp className="w-4 h-4 text-success-500" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{totalReports}</p>
            <p className="text-sm text-gray-500">总报案量</p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8 text-success-500" />
              <TrendingUp className="w-4 h-4 text-success-500" />
            </div>
            <p className="text-xl font-bold text-gray-800">{formatCurrency(totalAmount)}</p>
            <p className="text-sm text-gray-500">总赔付金额</p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-8 h-8 text-warning-500" />
              <TrendingDown className="w-4 h-4 text-success-500" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{avgCloseDays}</p>
            <p className="text-sm text-gray-500">平均结案周期(天)</p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8 text-info-500" />
              <TrendingDown className="w-4 h-4 text-success-500" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{avgPayoutRate}%</p>
            <p className="text-sm text-gray-500">赔付率</p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <Shield className="w-8 h-8 text-danger-500" />
              <TrendingUp className="w-4 h-4 text-success-500" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{avgFraudRate}%</p>
            <p className="text-sm text-gray-500">反欺诈拦截率</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">区域数据</h3>
            <div className="space-y-4">
              {monthReports.map((report) => (
                <div key={report.id} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-primary-500" />
                      <span className="font-medium text-gray-800">{report.region}</span>
                    </div>
                    <span className="text-sm text-gray-500">{report.reportMonth}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">报案量</p>
                      <p className="font-semibold text-gray-800">{report.totalReports}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">结案周期</p>
                      <p className="font-semibold text-gray-800">{report.avgCloseDays}天</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">赔付率</p>
                      <p className="font-semibold text-gray-800">{report.payoutRate}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">欺诈拦截</p>
                      <p className="font-semibold text-gray-800">{report.fraudInterceptionRate}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">关键指标趋势</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">总报案量</span>
                  <span className="font-semibold text-gray-800">{totalReports} 件</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-primary-500 h-3 rounded-full" style={{ width: '75%' }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">赔付金额</span>
                  <span className="font-semibold text-gray-800">{formatCurrency(totalAmount)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-success-500 h-3 rounded-full" style={{ width: '68%' }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">平均结案周期</span>
                  <span className="font-semibold text-gray-800">{avgCloseDays} 天</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-warning-500 h-3 rounded-full" style={{ width: '45%' }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">反欺诈拦截率</span>
                  <span className="font-semibold text-gray-800">{avgFraudRate}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-danger-500 h-3 rounded-full" style={{ width: `${Number(avgFraudRate) * 5}%` }} />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200">
              <h4 className="font-medium text-gray-800 mb-3">报告摘要</h4>
              <div className="p-4 bg-primary-50 rounded-xl">
                <p className="text-sm text-gray-700 leading-relaxed">
                  本月共受理报案 <span className="font-semibold text-primary-600">{totalReports}</span> 件，
                  累计赔付金额 <span className="font-semibold text-success-600">{formatCurrency(totalAmount)}</span>。
                  平均结案周期 <span className="font-semibold text-warning-600">{avgCloseDays}天</span>，
                  较上月缩短 0.3 天。反欺诈系统成功拦截风险案件 
                  <span className="font-semibold text-danger-600"> {avgFraudRate}%</span>，
                  有效防范了骗保行为。整体运营状况良好，建议继续关注高风险区域和修理厂。
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">历史报告</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">报告月份</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">区域</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">报案量</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">赔付金额</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">结案周期</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">赔付率</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">欺诈拦截</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">生成时间</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">操作</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-800">{report.reportMonth}</td>
                    <td className="py-3 px-4 text-gray-600">{report.region}</td>
                    <td className="py-3 px-4 text-gray-800">{report.totalReports}</td>
                    <td className="py-3 px-4 text-gray-800">{formatCurrency(report.totalAmount)}</td>
                    <td className="py-3 px-4 text-gray-800">{report.avgCloseDays}天</td>
                    <td className="py-3 px-4 text-gray-800">{report.payoutRate}%</td>
                    <td className="py-3 px-4">
                      <span className="badge badge-success">{report.fraudInterceptionRate}%</span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">{formatDate(report.createdAt)}</td>
                    <td className="py-3 px-4">
                      <button className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 text-sm font-medium">
                        查看 <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}