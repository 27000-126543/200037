import { Router, type Request, type Response } from 'express';
import { getDb } from '../db.js';
import type Database from 'better-sqlite3';

const router = Router();

interface CaseRow {
  id: string;
  case_number: string;
  policyholder_id: string;
  policyholder_name: string;
  phone: string;
  license_plate: string;
  vehicle_model: string;
  accident_time: string;
  accident_location: string;
  accident_description: string;
  repair_shop: string | null;
  initial_estimate: number;
  final_amount: number | null;
  status: string;
  risk_score: number;
  risk_level: string;
  fraud_flags: string;
  adjuster_id: string | null;
  manager_id: string | null;
  analyst_id: string | null;
  signed_by_policyholder: number;
  signed_by_company: number;
  created_at: string;
  updated_at: string;
}

function mapCaseRow(row: CaseRow) {
  return {
    id: row.id,
    caseNumber: row.case_number,
    policyholderId: row.policyholder_id,
    policyholderName: row.policyholder_name,
    phone: row.phone,
    licensePlate: row.license_plate,
    vehicleModel: row.vehicle_model,
    accidentTime: row.accident_time,
    accidentLocation: row.accident_location,
    accidentDescription: row.accident_description,
    repairShop: row.repair_shop,
    initialEstimate: row.initial_estimate,
    finalAmount: row.final_amount,
    status: row.status,
    riskScore: row.risk_score,
    riskLevel: row.risk_level,
    fraudFlags: JSON.parse(row.fraud_flags || '[]'),
    adjusterId: row.adjuster_id,
    managerId: row.manager_id,
    analystId: row.analyst_id,
    signedByPolicyholder: !!row.signed_by_policyholder,
    signedByCompany: !!row.signed_by_company,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function generateId(prefix: string): string {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

function createNotification(
  db: Database.Database,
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

function runFraudEngine(
  db: Database.Database,
  policyholderId: string,
  repairShop: string | null,
  accidentTime: string,
): { flags: string[]; score: number } {
  const flags: string[] = [];
  let score = 0;

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const cutoff = thirtyDaysAgo.toISOString();

  const recentCases = db
    .prepare('SELECT COUNT(*) as count FROM cases WHERE policyholder_id = ? AND created_at > ?')
    .get(policyholderId, cutoff) as { count: number };
  if (recentCases.count >= 2) {
    flags.push('30天内3次报案');
    score += 30;
  }

  if (repairShop) {
    const shopCount = db
      .prepare('SELECT COUNT(*) as count FROM cases WHERE repair_shop = ? AND created_at > ?')
      .get(repairShop, cutoff) as { count: number };
    if (shopCount.count >= 10) {
      flags.push(`同一修理厂近30天出现${shopCount.count + 1}次`);
      score += 25;
    }
  }

  const hour = new Date(accidentTime).getUTCHours();
  if (hour >= 0 && hour < 6) {
    flags.push('报案时间异常');
    score += 15;
  }

  return { flags, score };
}

function calculateEstimate(vehicleModel: string, description: string): number {
  const base = 2000;
  const isLuxury = /豪华|奔驰|宝马|奥迪/.test(vehicleModel);
  const multiplier = isLuxury ? 1.5 : 1;

  let damageMultiplier = 1;
  if (/严重|报废|发动机|变速箱/.test(description)) {
    damageMultiplier = 2.5;
  } else if (/刮擦|划痕|后视镜|轻微/.test(description)) {
    damageMultiplier = 0.5;
  }

  return Math.round(base * multiplier * damageMultiplier + Math.random() * 1000);
}

function getRiskLevel(score: number): string {
  if (score <= 30) return 'low';
  if (score <= 60) return 'medium';
  return 'high';
}

function generateCaseNumber(db: Database.Database): string {
  const now = new Date();
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const count = (db.prepare('SELECT COUNT(*) as count FROM cases').get() as { count: number }).count + 1;
  return `CL${dateStr}${String(count).padStart(4, '0')}`;
}

function ensureNoPaymentRecord(db: Database.Database, caseId: string): boolean {
  const existing = db.prepare('SELECT id FROM payment_records WHERE case_id = ?').get(caseId);
  return !existing;
}

router.get('/', (req: Request, res: Response): void => {
  const db = getDb();
  const { status, risk_level } = req.query;
  const conditions: string[] = [];
  const params: any[] = [];

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }
  if (risk_level) {
    conditions.push('risk_level = ?');
    params.push(risk_level);
  }

  const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM cases${where} ORDER BY created_at DESC`).all(...params) as CaseRow[];
  res.json({ success: true, data: rows.map(mapCaseRow) });
});

router.get('/:id', (req: Request, res: Response): void => {
  const db = getDb();
  const row = db.prepare('SELECT * FROM cases WHERE id = ?').get(req.params.id) as CaseRow | undefined;
  if (!row) {
    res.status(404).json({ success: false, error: '案件不存在' });
    return;
  }
  res.json({ success: true, data: mapCaseRow(row) });
});

router.post('/', (req: Request, res: Response): void => {
  const db = getDb();
  const {
    policyholder_id,
    policyholder_name,
    phone,
    license_plate,
    vehicle_model,
    accident_time,
    accident_location,
    accident_description,
    repair_shop,
    adjuster_id,
  } = req.body;

  if (!policyholder_id || !policyholder_name || !phone || !license_plate ||
      !vehicle_model || !accident_time || !accident_location || !accident_description) {
    res.status(400).json({ success: false, error: '缺少必填字段' });
    return;
  }

  const id = generateId('c');
  const case_number = generateCaseNumber(db);
  const { flags, score } = runFraudEngine(db, policyholder_id, repair_shop || null, accident_time);
  const risk_level = getRiskLevel(score);
  const initial_estimate = calculateEstimate(vehicle_model, accident_description);
  const nowISO = new Date().toISOString();

  db.prepare(
    `INSERT INTO cases (id, case_number, policyholder_id, policyholder_name, phone, license_plate,
      vehicle_model, accident_time, accident_location, accident_description, repair_shop,
      initial_estimate, status, risk_score, risk_level, fraud_flags, adjuster_id,
      signed_by_policyholder, signed_by_company, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)`,
  ).run(
    id, case_number, policyholder_id, policyholder_name, phone, license_plate,
    vehicle_model, accident_time, accident_location, accident_description, repair_shop || null,
    initial_estimate, 'pending_review', score, risk_level, JSON.stringify(flags),
    adjuster_id || null, nowISO, nowISO,
  );

  createNotification(
    db, policyholder_id, 'case_update', '报案提交成功',
    `您的案件 ${case_number} 已成功提交，正在等待理赔专员审核。`, id,
  );

  if (adjuster_id) {
    createNotification(
      db, adjuster_id, 'case_update', '新案件待审核',
      `案件 ${case_number} 已提交，请及时审核。`, id,
    );
  }

  if (risk_level === 'high') {
    const managers = db.prepare("SELECT id FROM users WHERE role = 'manager'").all() as any[];
    for (const m of managers) {
      createNotification(
        db, m.id, 'risk_alert', '高风险案件预警',
        `案件 ${case_number} 风险评分 ${score} 分，标记为高风险，请重点关注。`, id,
      );
    }
  }

  const row = db.prepare('SELECT * FROM cases WHERE id = ?').get(id) as CaseRow;
  res.status(201).json({ success: true, data: mapCaseRow(row) });
});

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  pending_review: ['material_missing', 'pending_approval'],
  material_missing: ['pending_review'],
  pending_approval: ['approved', 'under_investigation'],
  under_investigation: ['pending_approval'],
  approved: ['pending_confirmation'],
  pending_confirmation: ['signed'],
  signed: ['pending_payment'],
  pending_payment: ['paid'],
};

const STATUS_LABELS: Record<string, string> = {
  material_missing: '材料待补充',
  pending_review: '待审核',
  pending_approval: '待核赔',
  under_investigation: '调查中',
  approved: '已通过',
  pending_confirmation: '待确认签署',
  signed: '已签署',
  pending_payment: '待付款',
  paid: '已赔付',
};

router.put('/:id/status', (req: Request, res: Response): void => {
  const db = getDb();
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    res.status(400).json({ success: false, error: '缺少状态参数' });
    return;
  }

  const currentCase = db.prepare('SELECT * FROM cases WHERE id = ?').get(id) as CaseRow | undefined;
  if (!currentCase) {
    res.status(404).json({ success: false, error: '案件不存在' });
    return;
  }

  const allowed = ALLOWED_TRANSITIONS[currentCase.status] || [];
  if (!allowed.includes(status)) {
    res.status(400).json({ success: false, error: `不允许从 ${currentCase.status} 转换到 ${status}` });
    return;
  }

  const nowISO = new Date().toISOString();
  db.prepare('UPDATE cases SET status = ?, updated_at = ? WHERE id = ?').run(status, nowISO, id);

  if (status === 'pending_payment' && ensureNoPaymentRecord(db, id)) {
    const paymentId = generateId('p');
    db.prepare(
      `INSERT INTO payment_records (id, case_id, case_number, amount, payee_name, bank_account, bank_name, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
    ).run(
      paymentId, id, currentCase.case_number,
      currentCase.final_amount || currentCase.initial_estimate,
      currentCase.policyholder_name, '待确认', '待确认', nowISO,
    );

    const financeUsers = db.prepare("SELECT id FROM users WHERE role = 'finance'").all() as any[];
    for (const f of financeUsers) {
      createNotification(
        db, f.id, 'payment', '新付款任务',
        `有 1 笔新的付款待处理，案件号 ${currentCase.case_number}。`, paymentId,
      );
    }
  }

  if (status === 'pending_approval') {
    const managers = db.prepare("SELECT id FROM users WHERE role = 'manager'").all() as any[];
    for (const m of managers) {
      createNotification(
        db, m.id, 'case_update', '案件待核赔',
        `案件 ${currentCase.case_number} 已提交核赔审批，请及时处理。`, id,
      );
    }
  }

  if (status === 'under_investigation') {
    const analysts = db.prepare("SELECT id FROM users WHERE role = 'analyst'").all() as any[];
    for (const a of analysts) {
      createNotification(
        db, a.id, 'case_update', '新案件分配',
        `案件 ${currentCase.case_number} 已分配给您进行调查分析。`, id,
      );
    }
  }

  createNotification(
    db, currentCase.policyholder_id, 'case_update', '案件状态更新',
    `您的案件 ${currentCase.case_number} 状态已更新为：${STATUS_LABELS[status] || status}。`, id,
  );

  const updatedRow = db.prepare('SELECT * FROM cases WHERE id = ?').get(id) as CaseRow;
  res.json({ success: true, data: mapCaseRow(updatedRow) });
});

router.put('/:id/risk', (req: Request, res: Response): void => {
  const db = getDb();
  const { id } = req.params;
  const { risk_score, risk_level } = req.body;

  if (risk_score === undefined || !risk_level) {
    res.status(400).json({ success: false, error: '缺少风险参数' });
    return;
  }

  const currentCase = db.prepare('SELECT * FROM cases WHERE id = ?').get(id) as CaseRow | undefined;
  if (!currentCase) {
    res.status(404).json({ success: false, error: '案件不存在' });
    return;
  }

  const nowISO = new Date().toISOString();
  db.prepare('UPDATE cases SET risk_score = ?, risk_level = ?, updated_at = ? WHERE id = ?')
    .run(risk_score, risk_level, nowISO, id);

  if (risk_level === 'high') {
    const managers = db.prepare("SELECT id FROM users WHERE role = 'manager'").all() as any[];
    for (const m of managers) {
      createNotification(
        db, m.id, 'risk_alert', '高风险案件预警',
        `案件 ${currentCase.case_number} 风险评分更新为 ${risk_score} 分，标记为高风险。`, id,
      );
    }
  }

  const updatedRow = db.prepare('SELECT * FROM cases WHERE id = ?').get(id) as CaseRow;
  res.json({ success: true, data: mapCaseRow(updatedRow) });
});

router.put('/:id/sign', (req: Request, res: Response): void => {
  const db = getDb();
  const { id } = req.params;
  const { signer } = req.body;

  if (!signer || !['policyholder', 'company'].includes(signer)) {
    res.status(400).json({ success: false, error: '无效的签署方' });
    return;
  }

  const currentCase = db.prepare('SELECT * FROM cases WHERE id = ?').get(id) as CaseRow | undefined;
  if (!currentCase) {
    res.status(404).json({ success: false, error: '案件不存在' });
    return;
  }

  if (currentCase.status !== 'pending_confirmation' && currentCase.status !== 'signed') {
    res.status(400).json({ success: false, error: '当前案件状态不允许签署' });
    return;
  }

  if (signer === 'policyholder' && currentCase.signed_by_policyholder) {
    res.status(400).json({ success: false, error: '投保人已签署' });
    return;
  }
  if (signer === 'company' && currentCase.signed_by_company) {
    res.status(400).json({ success: false, error: '保险公司已签署' });
    return;
  }

  const nowISO = new Date().toISOString();
  const signedByPolicyholder = signer === 'policyholder' ? 1 : currentCase.signed_by_policyholder;
  const signedByCompany = signer === 'company' ? 1 : currentCase.signed_by_company;
  const bothSigned = signedByPolicyholder && signedByCompany;

  const newStatus = bothSigned ? 'pending_payment' : 'signed';

  db.prepare(
    'UPDATE cases SET signed_by_policyholder = ?, signed_by_company = ?, status = ?, updated_at = ? WHERE id = ?',
  ).run(signedByPolicyholder, signedByCompany, newStatus, nowISO, id);

  if (bothSigned && ensureNoPaymentRecord(db, id)) {
    const paymentId = generateId('p');
    db.prepare(
      `INSERT INTO payment_records (id, case_id, case_number, amount, payee_name, bank_account, bank_name, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
    ).run(
      paymentId, id, currentCase.case_number,
      currentCase.final_amount || currentCase.initial_estimate,
      currentCase.policyholder_name, '待确认', '待确认', nowISO,
    );

    const financeUsers = db.prepare("SELECT id FROM users WHERE role = 'finance'").all() as any[];
    for (const f of financeUsers) {
      createNotification(
        db, f.id, 'payment', '新付款任务',
        `有 1 笔新的付款待处理，案件号 ${currentCase.case_number}。`, paymentId,
      );
    }
  }

  if (bothSigned) {
    createNotification(
      db, currentCase.policyholder_id, 'signature', '案件已签署',
      `案件 ${currentCase.case_number} 双方已签署完成，等待付款。`, id,
    );
  } else {
    const notifyUserId = signer === 'policyholder' ? currentCase.manager_id : currentCase.policyholder_id;
    if (notifyUserId) {
      createNotification(
        db, notifyUserId, 'signature', '案件签署通知',
        `案件 ${currentCase.case_number} 已由${signer === 'policyholder' ? '投保人' : '保险公司'}签署，等待另一方签署。`, id,
      );
    }
  }

  const updatedRow = db.prepare('SELECT * FROM cases WHERE id = ?').get(id) as CaseRow;
  res.json({ success: true, data: mapCaseRow(updatedRow) });
});

export default router;
