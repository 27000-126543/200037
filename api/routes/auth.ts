import { Router, type Request, type Response } from 'express';
import { getDb } from '../db.js';

const router = Router();

router.post('/login', (req: Request, res: Response): void => {
  const { username, password } = req.body;
  if (!username || !password) {
    res.status(400).json({ success: false, error: '用户名和密码不能为空' });
    return;
  }
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE (username = ? OR phone = ?) AND password = ?').get(username, username, password) as any;
  if (!user) {
    res.status(401).json({ success: false, error: '用户名或密码错误' });
    return;
  }
  const { password: _, ...safeUser } = user;
  res.json({ success: true, data: safeUser });
});

router.get('/users', (_req: Request, res: Response): void => {
  const db = getDb();
  const users = db.prepare('SELECT id, role, username, name, phone, email, created_at FROM users').all();
  res.json({ success: true, data: users });
});

export default router;
