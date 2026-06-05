import { Router, type Request, type Response } from 'express';
import { getDb } from '../db.js';

const router = Router();

function generateId(prefix: string): string {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

function createNotification(
  db: any,
  userId: string,
  type: string,
  title: string,
  content: string,
  relatedId: string | null,
): void {
  db.prepare(
    `INSERT INTO notifications (id, user_id, type, title, content, related_id, read, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
  ).run(generateId('n'), userId, type, title, content, relatedId, new Date().toISOString());
}

function mapMaterialRow(row: any) {
  return {
    id: row.id,
    caseId: row.case_id,
    type: row.type,
    url: row.url,
    fileName: row.file_name,
    uploadedAt: row.uploaded_at,
  };
}

function mapMaterialRequestRow(row: any) {
  return {
    id: row.id,
    caseId: row.case_id,
    requestedBy: row.requested_by,
    requestedByName: row.requested_by_name,
    materials: JSON.parse(row.materials || '[]'),
    message: row.message,
    sentAt: row.sent_at,
  };
}

router.get('/case/:caseId', (req: Request, res: Response): void => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM case_materials WHERE case_id = ? ORDER BY uploaded_at DESC').all(req.params.caseId);
  res.json({ success: true, data: rows.map(mapMaterialRow) });
});

router.post('/', (req: Request, res: Response): void => {
  const db = getDb();
  const { case_id, type, url, file_name } = req.body;

  if (!case_id || !type || !url || !file_name) {
    res.status(400).json({ success: false, error: '缺少必填字段' });
    return;
  }

  const id = generateId('m');
  const nowISO = new Date().toISOString();

  db.prepare(
    `INSERT INTO case_materials (id, case_id, type, url, file_name, uploaded_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(id, case_id, type, url, file_name, nowISO);

  const row = db.prepare('SELECT * FROM case_materials WHERE id = ?').get(id);
  res.status(201).json({ success: true, data: mapMaterialRow(row) });
});

router.post('/request', (req: Request, res: Response): void => {
  const db = getDb();
  const { case_id, requested_by, requested_by_name, materials, message } = req.body;

  if (!case_id || !requested_by || !requested_by_name || !materials || !message) {
    res.status(400).json({ success: false, error: '缺少必填字段' });
    return;
  }

  const currentCase = db.prepare('SELECT * FROM cases WHERE id = ?').get(case_id) as any;
  if (!currentCase) {
    res.status(404).json({ success: false, error: '案件不存在' });
    return;
  }

  const id = generateId('mr');
  const nowISO = new Date().toISOString();

  db.prepare(
    `INSERT INTO material_requests (id, case_id, requested_by, requested_by_name, materials, message, sent_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, case_id, requested_by, requested_by_name, JSON.stringify(materials), message, nowISO);

  if (currentCase.status !== 'material_missing') {
    db.prepare('UPDATE cases SET status = ?, updated_at = ? WHERE id = ?').run('material_missing', nowISO, case_id);
  }

  createNotification(
    db, currentCase.policyholder_id, 'material_request', '请补充报案材料',
    `您的案件 ${currentCase.case_number} 材料不完整，请登录系统补充。`, case_id,
  );

  const row = db.prepare('SELECT * FROM material_requests WHERE id = ?').get(id);
  res.status(201).json({ success: true, data: mapMaterialRequestRow(row) });
});

router.get('/requests/:caseId', (req: Request, res: Response): void => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM material_requests WHERE case_id = ? ORDER BY sent_at DESC').all(req.params.caseId);
  res.json({ success: true, data: rows.map(mapMaterialRequestRow) });
});

export default router;
