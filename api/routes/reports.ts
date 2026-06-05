import { Router, type Request, type Response } from 'express';
import { getDb } from '../db.js';

const router = Router();

function mapReportRow(row: any) {
  return {
    id: row.id,
    reportMonth: row.report_month,
    region: row.region,
    totalReports: row.total_reports,
    avgCloseDays: row.avg_close_days,
    payoutRate: row.payout_rate,
    fraudInterceptionRate: row.fraud_interception_rate,
    totalAmount: row.total_amount,
    createdAt: row.created_at,
  };
}

router.get('/', (req: Request, res: Response): void => {
  const db = getDb();
  const { month } = req.query;
  let sql = 'SELECT * FROM operation_reports';
  const params: any[] = [];

  if (month) {
    sql += ' WHERE report_month = ?';
    params.push(month);
  }
  sql += ' ORDER BY report_month DESC, region';

  const rows = db.prepare(sql).all(...params);
  res.json({ success: true, data: rows.map(mapReportRow) });
});

router.get('/stats', (_req: Request, res: Response): void => {
  const db = getDb();

  const totalCases = (db.prepare('SELECT COUNT(*) as count FROM cases').get() as { count: number }).count;
  const pendingCases = (db.prepare("SELECT COUNT(*) as count FROM cases WHERE status NOT IN ('paid', 'rejected', 'closed')").get() as { count: number }).count;
  const completedCases = (db.prepare("SELECT COUNT(*) as count FROM cases WHERE status IN ('paid', 'closed')").get() as { count: number }).count;
  const totalAmount = (db.prepare('SELECT COALESCE(SUM(final_amount), 0) as total FROM cases WHERE final_amount IS NOT NULL').get() as { total: number }).total;
  const highRiskCases = (db.prepare("SELECT COUNT(*) as count FROM cases WHERE risk_level = 'high'").get() as { count: number }).count;

  const fraudCases = (db.prepare("SELECT COUNT(*) as count FROM cases WHERE risk_level IN ('high', 'medium')").get() as { count: number }).count;
  const fraudInterceptionRate = totalCases > 0 ? Math.round((fraudCases / totalCases) * 100 * 10) / 10 : 0;

  const paidCases = (db.prepare("SELECT COUNT(*) as count FROM cases WHERE status = 'paid'").get() as { count: number }).count;
  const payoutRate = totalCases > 0 ? Math.round((paidCases / totalCases) * 100 * 10) / 10 : 0;

  const avgDaysResult = db.prepare(
    `SELECT AVG(julianday(updated_at) - julianday(created_at)) as avg_days
     FROM cases WHERE status IN ('paid', 'closed')`,
  ).get() as { avg_days: number | null };
  const avgProcessingDays = avgDaysResult.avg_days ? Math.round(avgDaysResult.avg_days * 10) / 10 : 0;

  res.json({
    success: true,
    data: {
      totalCases,
      pendingCases,
      completedCases,
      totalAmount,
      highRiskCases,
      fraudInterceptionRate,
      payoutRate,
      avgProcessingDays,
    },
  });
});

router.post('/generate', (req: Request, res: Response): void => {
  const db = getDb();
  const { month, region } = req.body;

  if (!month) {
    res.status(400).json({ success: false, error: '缺少月份参数' });
    return;
  }

  const monthStart = `${month}-01T00:00:00Z`;
  const [year, mon] = month.split('-').map(Number);
  const nextMonth = mon === 12 ? `${year + 1}-01` : `${year}-${String(mon + 1).padStart(2, '0')}`;
  const monthEnd = `${nextMonth}-01T00:00:00Z`;

  const targetRegion = region || '全国';

  const totalReports = (db.prepare(
    'SELECT COUNT(*) as count FROM cases WHERE created_at >= ? AND created_at < ?',
  ).get(monthStart, monthEnd) as { count: number }).count;

  const closedCases = db.prepare(
    `SELECT AVG(julianday(updated_at) - julianday(created_at)) as avg_days
     FROM cases WHERE status IN ('paid', 'closed') AND created_at >= ? AND created_at < ?`,
  ).get(monthStart, monthEnd) as { avg_days: number | null };
  const avgCloseDays = closedCases.avg_days ? Math.round(closedCases.avg_days * 10) / 10 : 0;

  const paidCases = (db.prepare(
    "SELECT COUNT(*) as count FROM cases WHERE status = 'paid' AND created_at >= ? AND created_at < ?",
  ).get(monthStart, monthEnd) as { count: number }).count;
  const payoutRate = totalReports > 0 ? Math.round((paidCases / totalReports) * 100 * 10) / 10 : 0;

  const fraudIntercepted = (db.prepare(
    "SELECT COUNT(*) as count FROM cases WHERE risk_level = 'high' AND created_at >= ? AND created_at < ?",
  ).get(monthStart, monthEnd) as { count: number }).count;
  const fraudInterceptionRate = totalReports > 0 ? Math.round((fraudIntercepted / totalReports) * 100 * 10) / 10 : 0;

  const totalAmount = (db.prepare(
    'SELECT COALESCE(SUM(final_amount), 0) as total FROM cases WHERE final_amount IS NOT NULL AND created_at >= ? AND created_at < ?',
  ).get(monthStart, monthEnd) as { total: number }).total;

  const id = `r${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const nowISO = new Date().toISOString();

  const existing = db.prepare('SELECT id FROM operation_reports WHERE report_month = ? AND region = ?').get(month, targetRegion) as any;
  if (existing) {
    db.prepare(
      `UPDATE operation_reports SET total_reports = ?, avg_close_days = ?, payout_rate = ?, fraud_interception_rate = ?, total_amount = ?, created_at = ?
       WHERE id = ?`,
    ).run(totalReports, avgCloseDays, payoutRate, fraudInterceptionRate, totalAmount, nowISO, existing.id);

    const row = db.prepare('SELECT * FROM operation_reports WHERE id = ?').get(existing.id);
    res.json({ success: true, data: mapReportRow(row) });
  } else {
    db.prepare(
      `INSERT INTO operation_reports (id, report_month, region, total_reports, avg_close_days, payout_rate, fraud_interception_rate, total_amount, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(id, month, targetRegion, totalReports, avgCloseDays, payoutRate, fraudInterceptionRate, totalAmount, nowISO);

    const managers = db.prepare("SELECT id FROM users WHERE role = 'manager'").all() as any[];
    for (const m of managers) {
      db.prepare(
        `INSERT INTO notifications (id, user_id, type, title, content, related_id, read, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
      ).run(
        `n${Date.now()}${Math.floor(Math.random() * 1000)}`, m.id, 'report', '运营报告已生成',
        `${month} ${targetRegion} 理赔运营报告已生成，请查收。`, null, nowISO,
      );
    }

    const row = db.prepare('SELECT * FROM operation_reports WHERE id = ?').get(id);
    res.status(201).json({ success: true, data: mapReportRow(row) });
  }
});

export default router;
