import { Router, type Request, type Response } from 'express';
import { getDb } from '../db.js';

const router = Router();

function generateId(prefix: string): string {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

function mapPaymentRow(row: any) {
  return {
    id: row.id,
    caseId: row.case_id,
    caseNumber: row.case_number,
    amount: row.amount,
    payeeName: row.payee_name,
    bankAccount: row.bank_account,
    bankName: row.bank_name,
    status: row.status,
    transactionId: row.transaction_id,
    paidAt: row.paid_at,
    createdAt: row.created_at,
  };
}

router.get('/', (req: Request, res: Response): void => {
  const db = getDb();
  const { status } = req.query;
  let sql = 'SELECT * FROM payment_records';
  const params: any[] = [];

  if (status) {
    sql += ' WHERE status = ?';
    params.push(status);
  }
  sql += ' ORDER BY created_at DESC';

  const rows = db.prepare(sql).all(...params);
  res.json({ success: true, data: rows.map(mapPaymentRow) });
});

router.get('/pending', (_req: Request, res: Response): void => {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM payment_records WHERE status = 'pending' ORDER BY created_at DESC").all();
  res.json({ success: true, data: rows.map(mapPaymentRow) });
});

router.post('/process', (req: Request, res: Response): void => {
  const db = getDb();
  const { ids } = req.body;

  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    res.status(400).json({ success: false, error: '缺少付款记录ID' });
    return;
  }

  const nowISO = new Date().toISOString();
  const processed: any[] = [];
  const errors: string[] = [];

  const getPayment = db.prepare('SELECT * FROM payment_records WHERE id = ?');
  const updatePayment = db.prepare(
    `UPDATE payment_records SET status = 'paid', transaction_id = ?, paid_at = ? WHERE id = ?`,
  );
  const updateCase = db.prepare("UPDATE cases SET status = 'paid', updated_at = ? WHERE id = ?");

  const txn = db.transaction(() => {
    for (const paymentId of ids) {
      const payment = getPayment.get(paymentId) as any;
      if (!payment) {
        errors.push(`付款记录 ${paymentId} 不存在`);
        continue;
      }
      if (payment.status === 'paid') {
        errors.push(`付款记录 ${paymentId} 已支付`);
        continue;
      }

      const transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
      updatePayment.run(transactionId, nowISO, paymentId);
      updateCase.run(nowISO, payment.case_id);

      const caseRow = db.prepare('SELECT policyholder_id FROM cases WHERE id = ?').get(payment.case_id) as any;
      if (caseRow) {
        db.prepare(
          `INSERT INTO notifications (id, user_id, type, title, content, related_id, read, created_at)
           VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
        ).run(
          generateId('n'), caseRow.policyholder_id, 'payment', '理赔款已到账',
          `案件 ${payment.case_number} 的理赔款 ${payment.amount.toLocaleString()} 元已到账。`, paymentId, nowISO,
        );
      }

      const updatedPayment = getPayment.get(paymentId);
      processed.push(mapPaymentRow(updatedPayment));
    }
  });

  txn();

  res.json({
    success: errors.length === 0,
    data: { processed, errors: errors.length > 0 ? errors : undefined },
  });
});

router.put('/:id/status', (req: Request, res: Response): void => {
  const db = getDb();
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    res.status(400).json({ success: false, error: '缺少状态参数' });
    return;
  }

  const payment = db.prepare('SELECT * FROM payment_records WHERE id = ?').get(id) as any;
  if (!payment) {
    res.status(404).json({ success: false, error: '付款记录不存在' });
    return;
  }

  const nowISO = new Date().toISOString();

  if (status === 'paid') {
    const transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
    db.prepare(
      `UPDATE payment_records SET status = ?, transaction_id = ?, paid_at = ? WHERE id = ?`,
    ).run(status, transactionId, nowISO, id);
    db.prepare("UPDATE cases SET status = 'paid', updated_at = ? WHERE id = ?").run(nowISO, payment.case_id);

    const caseRow = db.prepare('SELECT policyholder_id FROM cases WHERE id = ?').get(payment.case_id) as any;
    if (caseRow) {
      db.prepare(
        `INSERT INTO notifications (id, user_id, type, title, content, related_id, read, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
      ).run(
        generateId('n'), caseRow.policyholder_id, 'payment', '理赔款已到账',
        `案件 ${payment.case_number} 的理赔款 ${payment.amount.toLocaleString()} 元已到账。`, id, nowISO,
      );
    }
  } else {
    db.prepare('UPDATE payment_records SET status = ? WHERE id = ?').run(status, id);
  }

  const updatedRow = db.prepare('SELECT * FROM payment_records WHERE id = ?').get(id);
  res.json({ success: true, data: mapPaymentRow(updatedRow) });
});

export default router;
