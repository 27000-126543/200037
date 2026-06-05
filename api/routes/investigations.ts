import { Router, type Request, type Response } from 'express';
import { getDb } from '../db.js';

const router = Router();

function generateId(prefix: string): string {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

function mapReportRow(row: any) {
  return {
    id: row.id,
    caseId: row.case_id,
    analystId: row.analyst_id,
    analystName: row.analyst_name,
    content: row.content,
    attachments: JSON.parse(row.attachments || '[]'),
    riskLevelUpdate: row.risk_level_update,
    createdAt: row.created_at,
  };
}

router.get('/case/:caseId', (req: Request, res: Response): void => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM investigation_reports WHERE case_id = ? ORDER BY created_at DESC').all(req.params.caseId);
  res.json({ success: true, data: rows.map(mapReportRow) });
});

router.post('/', (req: Request, res: Response): void => {
  const db = getDb();
  const { case_id, analyst_id, analyst_name, content, attachments, risk_level_update } = req.body;

  if (!case_id || !analyst_id || !analyst_name || !content || !risk_level_update) {
    res.status(400).json({ success: false, error: '缺少必填字段' });
    return;
  }

  const currentCase = db.prepare('SELECT * FROM cases WHERE id = ?').get(case_id) as any;
  if (!currentCase) {
    res.status(404).json({ success: false, error: '案件不存在' });
    return;
  }

  const id = generateId('ir');
  const nowISO = new Date().toISOString();

  db.prepare(
    `INSERT INTO investigation_reports (id, case_id, analyst_id, analyst_name, content, attachments, risk_level_update, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id, case_id, analyst_id, analyst_name, content,
    JSON.stringify(attachments || []), risk_level_update, nowISO,
  );

  const riskScoreMap: Record<string, number> = { low: 15, medium: 45, high: 80 };
  const newRiskScore = riskScoreMap[risk_level_update] ?? currentCase.risk_score;

  db.prepare('UPDATE cases SET risk_level = ?, risk_score = ?, status = ?, updated_at = ? WHERE id = ?')
    .run(risk_level_update, newRiskScore, 'pending_approval', nowISO, case_id);

  db.prepare(
    `INSERT INTO notifications (id, user_id, type, title, content, related_id, read, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
  ).run(
    generateId('n'), currentCase.policyholder_id, 'case_update', '案件调查完成',
    `您的案件 ${currentCase.case_number} 调查已完成，风险等级更新为：${risk_level_update === 'low' ? '低风险' : risk_level_update === 'medium' ? '中风险' : '高风险'}。`, case_id, nowISO,
  );

  const managers = db.prepare("SELECT id FROM users WHERE role = 'manager'").all() as any[];
  for (const m of managers) {
    db.prepare(
      `INSERT INTO notifications (id, user_id, type, title, content, related_id, read, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
    ).run(
      generateId('n'), m.id, 'case_update', '调查报告已提交',
      `案件 ${currentCase.case_number} 的调查报告已提交，风险等级更新为${risk_level_update === 'low' ? '低风险' : risk_level_update === 'medium' ? '中风险' : '高风险'}，请审核。`, case_id, nowISO,
    );
  }

  if (risk_level_update === 'high') {
    for (const m of managers) {
      db.prepare(
        `INSERT INTO notifications (id, user_id, type, title, content, related_id, read, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
      ).run(
        generateId('n'), m.id, 'risk_alert', '高风险案件预警',
        `案件 ${currentCase.case_number} 调查后确认为高风险，请重点关注。`, case_id, nowISO,
      );
    }
  }

  const row = db.prepare('SELECT * FROM investigation_reports WHERE id = ?').get(id);
  res.status(201).json({ success: true, data: mapReportRow(row) });
});

export default router;
