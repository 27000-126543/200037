import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '..', 'data', 'insurance.db');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

export function initDatabase(): void {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      password TEXT NOT NULL DEFAULT '123456',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cases (
      id TEXT PRIMARY KEY,
      case_number TEXT NOT NULL UNIQUE,
      policyholder_id TEXT NOT NULL,
      policyholder_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      license_plate TEXT NOT NULL,
      vehicle_model TEXT NOT NULL,
      accident_time TEXT NOT NULL,
      accident_location TEXT NOT NULL,
      accident_description TEXT NOT NULL,
      repair_shop TEXT,
      initial_estimate REAL NOT NULL DEFAULT 0,
      final_amount REAL,
      status TEXT NOT NULL DEFAULT 'pending_review',
      risk_score INTEGER NOT NULL DEFAULT 0,
      risk_level TEXT NOT NULL DEFAULT 'low',
      fraud_flags TEXT NOT NULL DEFAULT '[]',
      adjuster_id TEXT,
      manager_id TEXT,
      analyst_id TEXT,
      signed_by_policyholder INTEGER NOT NULL DEFAULT 0,
      signed_by_company INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (policyholder_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS case_materials (
      id TEXT PRIMARY KEY,
      case_id TEXT NOT NULL,
      type TEXT NOT NULL,
      url TEXT NOT NULL,
      file_name TEXT NOT NULL,
      uploaded_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS material_requests (
      id TEXT PRIMARY KEY,
      case_id TEXT NOT NULL,
      requested_by TEXT NOT NULL,
      requested_by_name TEXT NOT NULL,
      materials TEXT NOT NULL DEFAULT '[]',
      message TEXT NOT NULL,
      sent_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS investigation_reports (
      id TEXT PRIMARY KEY,
      case_id TEXT NOT NULL,
      analyst_id TEXT NOT NULL,
      analyst_name TEXT NOT NULL,
      content TEXT NOT NULL,
      attachments TEXT NOT NULL DEFAULT '[]',
      risk_level_update TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payment_records (
      id TEXT PRIMARY KEY,
      case_id TEXT NOT NULL,
      case_number TEXT NOT NULL,
      amount REAL NOT NULL,
      payee_name TEXT NOT NULL,
      bank_account TEXT NOT NULL,
      bank_name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      transaction_id TEXT,
      paid_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      related_id TEXT,
      read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS operation_reports (
      id TEXT PRIMARY KEY,
      report_month TEXT NOT NULL,
      region TEXT NOT NULL,
      total_reports INTEGER NOT NULL DEFAULT 0,
      avg_close_days REAL NOT NULL DEFAULT 0,
      payout_rate REAL NOT NULL DEFAULT 0,
      fraud_interception_rate REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS fraud_rules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      score INTEGER NOT NULL DEFAULT 0,
      enabled INTEGER NOT NULL DEFAULT 1
    );
  `);

  seedData(db);
}

function seedData(db: Database.Database): void {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count > 0) return;

  const insertUser = db.prepare(`
    INSERT INTO users (id, role, username, name, phone, email, password)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const users = [
    ['u1', 'policyholder', 'zhang_san', '张三', '13800138001', 'zhangsan@example.com', '123456'],
    ['u2', 'policyholder', 'li_si', '李四', '13800138002', 'lisi@example.com', '123456'],
    ['u3', 'adjuster', 'adjuster_01', '王理赔', '13900139001', 'wanglipei@insurance.com', '123456'],
    ['u4', 'manager', 'manager_01', '赵经理', '13900139002', 'zhaojingli@insurance.com', '123456'],
    ['u5', 'analyst', 'analyst_01', '陈风控', '13900139003', 'chenfengkong@insurance.com', '123456'],
    ['u6', 'finance', 'finance_01', '孙财务', '13900139004', 'suncaiwu@insurance.com', '123456'],
  ];
  const insertUsers = db.transaction((rows: string[][]) => {
    for (const row of rows) insertUser.run(...row);
  });
  insertUsers(users);

  const insertCase = db.prepare(`
    INSERT INTO cases (id, case_number, policyholder_id, policyholder_name, phone, license_plate,
      vehicle_model, accident_time, accident_location, accident_description, repair_shop,
      initial_estimate, final_amount, status, risk_score, risk_level, fraud_flags,
      adjuster_id, manager_id, analyst_id, signed_by_policyholder, signed_by_company,
      created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const cases = [
    ['c1', 'CL202406010001', 'u1', '张三', '13800138001', '京A12345', '大众帕萨特 2023款',
      '2024-06-01T14:30:00Z', '北京市朝阳区建国路88号', '在停车场倒车时与后方车辆发生轻微碰撞，造成后保险杠凹陷',
      '北京众达汽车维修中心', 3500, null, 'pending_review', 15, 'low', '[]',
      'u3', null, null, 0, 0, '2024-06-01T15:00:00Z', '2024-06-01T15:00:00Z'],
    ['c2', 'CL202406010002', 'u2', '李四', '13800138002', '沪B67890', '丰田凯美瑞 2022款',
      '2024-06-01T09:15:00Z', '上海市浦东新区张江高科技园区', '行驶途中被追尾，造成车尾损坏',
      '上海快捷汽修', 8200, null, 'pending_approval', 75, 'high', '["30天内3次报案","同一修理厂近30天出现12次","报案时间异常"]',
      'u3', 'u4', null, 0, 0, '2024-06-01T10:00:00Z', '2024-06-01T11:30:00Z'],
    ['c3', 'CL202405300003', 'u1', '张三', '13800138001', '京A12345', '大众帕萨特 2023款',
      '2024-05-30T08:00:00Z', '北京市海淀区中关村大街', '雨天路滑，车辆侧滑撞到护栏',
      '北京众达汽车维修中心', 12000, 11500, 'signed', 25, 'low', '[]',
      'u3', 'u4', null, 1, 1, '2024-05-30T09:00:00Z', '2024-05-31T16:00:00Z'],
    ['c4', 'CL202405280004', 'u2', '李四', '13800138002', '沪B67890', '丰田凯美瑞 2022款',
      '2024-05-28T16:45:00Z', '上海市徐汇区衡山路', '变道时与旁车发生刮擦',
      '上海快捷汽修', 2800, 2800, 'paid', 10, 'low', '[]',
      'u3', 'u4', null, 1, 1, '2024-05-28T17:30:00Z', '2024-05-30T10:00:00Z'],
    ['c5', 'CL202406010005', 'u1', '张三', '13800138001', '京A12345', '大众帕萨特 2023款',
      '2024-06-01T11:00:00Z', '北京市西城区金融街', '停车时车头撞到墙壁',
      '北京诚信汽修', 5500, null, 'under_investigation', 60, 'medium', '["30天内3次报案"]',
      'u3', 'u4', 'u5', 0, 0, '2024-06-01T12:00:00Z', '2024-06-01T14:00:00Z'],
    ['c6', 'CL202405250006', 'u2', '李四', '13800138002', '沪B67890', '丰田凯美瑞 2022款',
      '2024-05-25T10:30:00Z', '上海市静安区南京西路', '等红灯时被后车追尾',
      '上海4S店维修中心', 6500, 6500, 'pending_payment', 5, 'low', '[]',
      'u3', 'u4', null, 1, 1, '2024-05-25T11:00:00Z', '2024-05-28T09:00:00Z'],
    ['c7', 'CL202405200007', 'u1', '张三', '13800138001', '京A12345', '大众帕萨特 2023款',
      '2024-05-20T15:20:00Z', '北京市东城区王府井大街', '后视镜被刮坏',
      '北京快修店', 1200, 1200, 'paid', 0, 'low', '[]',
      'u3', 'u4', null, 1, 1, '2024-05-20T16:00:00Z', '2024-05-22T14:00:00Z'],
    ['c8', 'CL202406020008', 'u2', '李四', '13800138002', '沪B67890', '丰田凯美瑞 2022款',
      '2024-06-02T08:30:00Z', '上海市杨浦区五角场', '小区内倒车撞到石柱',
      '上海快捷汽修', 4200, null, 'material_missing', 40, 'medium', '["同一修理厂近30天出现12次"]',
      'u3', null, null, 0, 0, '2024-06-02T09:00:00Z', '2024-06-02T10:30:00Z'],
  ];
  const insertCases = db.transaction((rows: any[][]) => {
    for (const row of rows) insertCase.run(...row);
  });
  insertCases(cases);

  const insertMaterial = db.prepare(`
    INSERT INTO case_materials (id, case_id, type, url, file_name, uploaded_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const materials = [
    ['m1', 'c1', 'accident_photo', 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=400', '事故现场照片1.jpg', '2024-06-01T15:05:00Z'],
    ['m2', 'c1', 'accident_photo', 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=400', '车辆损坏照片.jpg', '2024-06-01T15:06:00Z'],
    ['m3', 'c1', 'driving_license', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400', '驾驶证.jpg', '2024-06-01T15:07:00Z'],
    ['m4', 'c1', 'insurance_policy', 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=400', '保单信息.pdf', '2024-06-01T15:08:00Z'],
    ['m5', 'c2', 'accident_photo', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400', '追尾现场.jpg', '2024-06-01T10:05:00Z'],
    ['m6', 'c2', 'driving_license', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400', '驾驶证.jpg', '2024-06-01T10:06:00Z'],
  ];
  const insertMaterials = db.transaction((rows: string[][]) => {
    for (const row of rows) insertMaterial.run(...row);
  });
  insertMaterials(materials);

  const insertMatReq = db.prepare(`
    INSERT INTO material_requests (id, case_id, requested_by, requested_by_name, materials, message, sent_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertMatReq.run('mr1', 'c8', 'u3', '王理赔', '["车辆全方位照片","交警事故认定书","对方车辆保险信息"]', '您提交的材料不完整，请补充以上材料以便我们尽快审核。', '2024-06-02T10:30:00Z');

  const insertReport = db.prepare(`
    INSERT INTO investigation_reports (id, case_id, analyst_id, analyst_name, content, attachments, risk_level_update, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertReport.run('ir1', 'c5', 'u5', '陈风控', '经调查，投保人张三在30天内连续报案3次，经核实前两起事故均为真实。本次事故经比对照片，发现与报案描述一致，但建议持续关注该用户后续报案情况。修理厂关联分析未发现异常关联。', '[]', 'low', '2024-06-01T16:00:00Z');

  const insertPayment = db.prepare(`
    INSERT INTO payment_records (id, case_id, case_number, amount, payee_name, bank_account, bank_name, status, transaction_id, paid_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const payments = [
    ['p1', 'c6', 'CL202405250006', 6500, '李四', '6222 **** **** 1234', '中国工商银行', 'pending', null, null, '2024-05-28T09:00:00Z'],
    ['p2', 'c4', 'CL202405280004', 2800, '李四', '6222 **** **** 1234', '中国工商银行', 'paid', 'TXN202405300001', '2024-05-30T10:30:00Z', '2024-05-30T09:00:00Z'],
    ['p3', 'c7', 'CL202405200007', 1200, '张三', '6228 **** **** 5678', '中国建设银行', 'paid', 'TXN202405220001', '2024-05-22T14:30:00Z', '2024-05-22T12:00:00Z'],
  ];
  const insertPayments = db.transaction((rows: any[][]) => {
    for (const row of rows) insertPayment.run(...row);
  });
  insertPayments(payments);

  const insertNotif = db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, content, related_id, read, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const notifications = [
    ['n1', 'u1', 'case_update', '报案提交成功', '您的案件 CL202406010001 已成功提交，正在等待理赔专员审核。', 'c1', 0, '2024-06-01T15:00:00Z'],
    ['n2', 'u1', 'system', '欢迎使用车险理赔系统', '您已成功注册车险理赔系统，祝您使用愉快！', null, 1, '2024-01-15T10:00:00Z'],
    ['n3', 'u3', 'case_update', '新案件待审核', '案件 CL202406010001 已提交，请及时审核。', 'c1', 0, '2024-06-01T15:01:00Z'],
    ['n4', 'u4', 'risk_alert', '高风险案件预警', '案件 CL202406010002 风险评分 75 分，标记为高风险，请重点关注。', 'c2', 0, '2024-06-01T11:30:00Z'],
    ['n5', 'u5', 'case_update', '新案件分配', '案件 CL202406010005 已分配给您进行调查分析。', 'c5', 0, '2024-06-01T14:00:00Z'],
    ['n6', 'u6', 'payment', '新付款任务', '有 1 笔新的付款待处理，金额 6,500 元。', 'p1', 0, '2024-05-28T09:00:00Z'],
    ['n7', 'u2', 'material_request', '请补充报案材料', '您的案件 CL202406020008 材料不完整，请登录系统补充。', 'c8', 0, '2024-06-02T10:30:00Z'],
    ['n8', 'u1', 'payment', '理赔款已到账', '案件 CL202405200007 的理赔款 1,200 元已到账。', 'c7', 1, '2024-05-22T14:30:00Z'],
    ['n9', 'u4', 'report', '5月运营报告已生成', '2024年5月理赔运营报告已生成，请查收。', null, 0, '2024-06-01T08:00:00Z'],
  ];
  const insertNotifications = db.transaction((rows: any[][]) => {
    for (const row of rows) insertNotif.run(...row);
  });
  insertNotifications(notifications);

  const insertOpReport = db.prepare(`
    INSERT INTO operation_reports (id, report_month, region, total_reports, avg_close_days, payout_rate, fraud_interception_rate, total_amount, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const opReports = [
    ['r1', '2024-05', '华东区', 1256, 3.2, 68.5, 8.2, 8560000, '2024-06-01T08:00:00Z'],
    ['r2', '2024-05', '华北区', 986, 2.8, 72.3, 6.8, 6820000, '2024-06-01T08:00:00Z'],
    ['r3', '2024-04', '华东区', 1180, 3.5, 67.8, 7.5, 7920000, '2024-05-01T08:00:00Z'],
    ['r4', '2024-04', '华北区', 920, 3.1, 71.2, 6.2, 6350000, '2024-05-01T08:00:00Z'],
  ];
  const insertOpReports = db.transaction((rows: any[][]) => {
    for (const row of rows) insertOpReport.run(...row);
  });
  insertOpReports(opReports);

  const insertFraudRule = db.prepare(`
    INSERT INTO fraud_rules (id, name, description, score, enabled)
    VALUES (?, ?, ?, ?, ?)
  `);
  const fraudRules = [
    ['fr1', '短期内多次报案', '同一投保人30天内报案超过2次', 30, 1],
    ['fr2', '同一修理厂频繁出现', '同一修理厂30天内出现超过10次', 25, 1],
    ['fr3', '报案时间异常', '报案时间在凌晨0:00-6:00之间', 15, 1],
    ['fr4', '定损金额异常偏高', '定损金额高于同车型平均水平50%以上', 20, 1],
    ['fr5', '历史欺诈记录', '投保人有历史欺诈记录', 40, 1],
  ];
  const insertFraudRules = db.transaction((rows: any[][]) => {
    for (const row of rows) insertFraudRule.run(...row);
  });
  insertFraudRules(fraudRules);

  console.log('Database seeded successfully');
}