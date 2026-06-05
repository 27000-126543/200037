import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import Notifications from '@/pages/common/Notifications';

import PolicyholderDashboard from '@/pages/policyholder/Dashboard';
import PolicyholderCaseList from '@/pages/policyholder/CaseList';
import PolicyholderCaseDetail from '@/pages/policyholder/CaseDetail';
import ReportCase from '@/pages/policyholder/ReportCase';

import AdjusterDashboard from '@/pages/adjuster/Dashboard';
import AdjusterCaseList from '@/pages/adjuster/CaseList';
import AdjusterCaseReview from '@/pages/adjuster/CaseReview';

import ManagerDashboard from '@/pages/manager/Dashboard';
import ManagerCaseList from '@/pages/manager/CaseList';
import ManagerCaseReview from '@/pages/manager/CaseReview';
import ManagerReports from '@/pages/manager/Reports';

import AnalystDashboard from '@/pages/analyst/Dashboard';
import AnalystCaseList from '@/pages/analyst/CaseList';
import CaseInvestigation from '@/pages/analyst/CaseInvestigation';

import FinanceDashboard from '@/pages/finance/Dashboard';
import PendingPayments from '@/pages/finance/PendingPayments';
import PaymentHistory from '@/pages/finance/PaymentHistory';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/notifications" element={<Notifications />} />

        <Route path="/policyholder/dashboard" element={<PolicyholderDashboard />} />
        <Route path="/policyholder/cases" element={<PolicyholderCaseList />} />
        <Route path="/policyholder/cases/:id" element={<PolicyholderCaseDetail />} />
        <Route path="/policyholder/report" element={<ReportCase />} />

        <Route path="/adjuster/dashboard" element={<AdjusterDashboard />} />
        <Route path="/adjuster/cases" element={<AdjusterCaseList />} />
        <Route path="/adjuster/cases/:id" element={<AdjusterCaseReview />} />

        <Route path="/manager/dashboard" element={<ManagerDashboard />} />
        <Route path="/manager/cases" element={<ManagerCaseList />} />
        <Route path="/manager/cases/:id" element={<ManagerCaseReview />} />
        <Route path="/manager/reports" element={<ManagerReports />} />

        <Route path="/analyst/dashboard" element={<AnalystDashboard />} />
        <Route path="/analyst/cases" element={<AnalystCaseList />} />
        <Route path="/analyst/cases/:id" element={<CaseInvestigation />} />

        <Route path="/finance/dashboard" element={<FinanceDashboard />} />
        <Route path="/finance/pending" element={<PendingPayments />} />
        <Route path="/finance/history" element={<PaymentHistory />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}