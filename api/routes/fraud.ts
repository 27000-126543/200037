import { Router, type Request, type Response } from 'express';
import { getDb } from '../db.js';

const router = Router();

function mapFraudRuleRow(row: any) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    score: row.score,
    enabled: !!row.enabled,
  };
}

router.get('/rules', (_req: Request, res: Response): void => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM fraud_rules ORDER BY score DESC').all();
  res.json({ success: true, data: rows.map(mapFraudRuleRow) });
});

router.put('/rules/:id', (req: Request, res: Response): void => {
  const db = getDb();
  const { id } = req.params;
  const { enabled, name, description, score } = req.body;

  const rule = db.prepare('SELECT * FROM fraud_rules WHERE id = ?').get(id) as any;
  if (!rule) {
    res.status(404).json({ success: false, error: '规则不存在' });
    return;
  }

  if (enabled !== undefined) {
    db.prepare('UPDATE fraud_rules SET enabled = ? WHERE id = ?').run(enabled ? 1 : 0, id);
  }
  if (name !== undefined) {
    db.prepare('UPDATE fraud_rules SET name = ? WHERE id = ?').run(name, id);
  }
  if (description !== undefined) {
    db.prepare('UPDATE fraud_rules SET description = ? WHERE id = ?').run(description, id);
  }
  if (score !== undefined) {
    db.prepare('UPDATE fraud_rules SET score = ? WHERE id = ?').run(score, id);
  }

  const updatedRow = db.prepare('SELECT * FROM fraud_rules WHERE id = ?').get(id);
  res.json({ success: true, data: mapFraudRuleRow(updatedRow) });
});

export default router;
