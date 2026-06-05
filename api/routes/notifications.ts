import { Router, type Request, type Response } from 'express';
import { getDb } from '../db.js';

const router = Router();

function mapNotificationRow(row: any) {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    title: row.title,
    content: row.content,
    relatedId: row.related_id,
    read: !!row.read,
    createdAt: row.created_at,
  };
}

router.get('/user/:userId', (req: Request, res: Response): void => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC').all(req.params.userId);
  res.json({ success: true, data: rows.map(mapNotificationRow) });
});

router.get('/user/:userId/unread-count', (req: Request, res: Response): void => {
  const db = getDb();
  const result = db.prepare('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND read = 0').get(req.params.userId) as { count: number };
  res.json({ success: true, data: { count: result.count } });
});

router.put('/:id/read', (req: Request, res: Response): void => {
  const db = getDb();
  const { id } = req.params;

  const notification = db.prepare('SELECT * FROM notifications WHERE id = ?').get(id) as any;
  if (!notification) {
    res.status(404).json({ success: false, error: '通知不存在' });
    return;
  }

  db.prepare('UPDATE notifications SET read = 1 WHERE id = ?').run(id);
  const updatedRow = db.prepare('SELECT * FROM notifications WHERE id = ?').get(id);
  res.json({ success: true, data: mapNotificationRow(updatedRow) });
});

router.put('/user/:userId/read-all', (req: Request, res: Response): void => {
  const db = getDb();
  db.prepare('UPDATE notifications SET read = 1 WHERE user_id = ?').run(req.params.userId);
  res.json({ success: true, data: { updated: true } });
});

router.post('/', (req: Request, res: Response): void => {
  const db = getDb();
  const { user_id, type, title, content, related_id } = req.body;

  if (!user_id || !type || !title || !content) {
    res.status(400).json({ success: false, error: '缺少必填字段' });
    return;
  }

  const id = `n${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const nowISO = new Date().toISOString();

  db.prepare(
    `INSERT INTO notifications (id, user_id, type, title, content, related_id, read, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
  ).run(id, user_id, type, title, content, related_id || null, nowISO);

  const row = db.prepare('SELECT * FROM notifications WHERE id = ?').get(id);
  res.status(201).json({ success: true, data: mapNotificationRow(row) });
});

export default router;
