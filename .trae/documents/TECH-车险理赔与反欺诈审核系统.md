## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层 (Frontend)"
        A["React 应用"]
        A1["登录门户"]
        A2["投保人端"]
        A3["理赔专员端"]
        A4["核赔经理端"]
        A5["风控分析师端"]
        A6["财务端"]
        A --> A1 & A2 & A3 & A4 & A5 & A6
    end

    subgraph "API 层 (API Layer)"
        B["Express API Server"]
        B1["认证中间件"]
        B2["权限中间件"]
        B3["消息队列"]
        B --> B1 & B2 & B3
    end

    subgraph "服务层 (Service Layer)"
        C["用户服务"]
        D["案件服务"]
        E["定损服务"]
        F["反欺诈服务"]
        G["调查服务"]
        H["赔付服务"]
        I["通知服务"]
        J["报表服务"]
    end

    subgraph "数据层 (Data Layer)"
        K["PostgreSQL 主库"]
        L["Redis 缓存"]
        M["文件存储"]
    end

    subgraph "定时任务 (Scheduler)"
        N["Cron 定时任务"]
        N1["每月运营报告"]
        N --> N1
    end

    A --> B
    B --> C & D & E & F & G & H & I & J
    C & D & E & F & G & H & I & J --> K & L & M
    N --> J
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + TailwindCSS@3 + Vite + React Router + Recharts
- **初始化工具**：Vite create-react-app
- **后端**：Express@4 + TypeScript
- **数据库**：PostgreSQL 14 (主数据) + Redis (缓存/会话)
- **文件存储**：本地文件系统 (模拟云存储)
- **认证**：JWT Token + 权限中间件
- **数据可视化**：Recharts (图表)
- **UI 组件库**：Headless UI + Heroicons

## 3. 路由定义

### 3.1 公共路由

| 路由 | 用途 |
|------|------|
| /login | 登录页面（角色选择） |
| /register | 投保人注册 |
| / | 首页重定向 |

### 3.2 投保人端路由

| 路由 | 用途 |
|------|------|
| /policyholder/dashboard | 投保人工作台 |
| /policyholder/report | 在线报案 |
| /policyholder/cases | 我的案件列表 |
| /policyholder/cases/:id | 案件详情 |
| /policyholder/cases/:id/confirm | 定损确认与签署 |
| /policyholder/notifications | 消息中心 |

### 3.3 理赔专员端路由

| 路由 | 用途 |
|------|------|
| /adjuster/dashboard | 理赔专员工作台 |
| /adjuster/cases | 待审核案件列表 |
| /adjuster/cases/:id | 案件审核 |
| /adjuster/notifications | 消息中心 |

### 3.4 核赔经理端路由

| 路由 | 用途 |
|------|------|
| /manager/dashboard | 核赔经理工作台 |
| /manager/cases | 待核赔案件列表 |
| /manager/cases/:id | 案件核赔 |
| /manager/reports | 运营报告 |
| /manager/notifications | 消息中心 |

### 3.5 风控分析师端路由

| 路由 | 用途 |
|------|------|
| /analyst/dashboard | 风控分析师工作台 |
| /analyst/cases | 可疑案件列表 |
| /analyst/cases/:id | 案件调查分析 |
| /analyst/notifications | 消息中心 |

### 3.6 财务端路由

| 路由 | 用途 |
|------|------|
| /finance/dashboard | 财务工作台 |
| /finance/payments | 待付款列表 |
| /finance/history | 付款历史 |
| /finance/notifications | 消息中心 |

## 4. API 定义

### 4.1 TypeScript 类型定义

```typescript
// 用户类型
type UserRole = 'policyholder' | 'adjuster' | 'manager' | 'analyst' | 'finance';

interface User {
  id: string;
  role: UserRole;
  username: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  createdAt: Date;
}

// 案件类型
type CaseStatus = 'pending_review' | 'material_missing' | 'pending_approval' | 
  'under_investigation' | 'approved' | 'pending_confirmation' | 'signed' | 
  'pending_payment' | 'paid' | 'rejected' | 'closed';

interface Case {
  id: string;
  caseNumber: string;
  policyholderId: string;
  policyholderName: string;
  phone: string;
  licensePlate: string;
  vehicleModel: string;
  accidentTime: Date;
  accidentLocation: string;
  accidentDescription: string;
  repairShop?: string;
  initialEstimate: number;
  finalAmount?: number;
  status: CaseStatus;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  fraudFlags: string[];
  adjusterId?: string;
  managerId?: string;
  analystId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 报案材料
interface CaseMaterial {
  id: string;
  caseId: string;
  type: 'accident_photo' | 'driving_license' | 'insurance_policy' | 'other';
  url: string;
  fileName: string;
  uploadedAt: Date;
}

// 补件清单
interface MaterialRequest {
  id: string;
  caseId: string;
  requestedBy: string;
  materials: string[];
  message: string;
  sentAt: Date;
}

// 调查报告
interface InvestigationReport {
  id: string;
  caseId: string;
  analystId: string;
  content: string;
  attachments: string[];
  riskLevelUpdate: 'low' | 'medium' | 'high';
  createdAt: Date;
}

// 付款记录
interface PaymentRecord {
  id: string;
  caseId: string;
  amount: number;
  payeeName: string;
  bankAccount: string;
  bankName: string;
  status: 'pending' | 'processing' | 'paid' | 'failed';
  transactionId?: string;
  paidAt?: Date;
  createdAt: Date;
}

// 消息通知
interface Notification {
  id: string;
  userId: string;
  type: 'case_update' | 'material_request' | 'risk_alert' | 'signature' | 
    'payment' | 'system' | 'report';
  title: string;
  content: string;
  relatedId?: string;
  read: boolean;
  createdAt: Date;
}

// 运营报告
interface OperationReport {
  id: string;
  reportMonth: string;
  region: string;
  totalReports: number;
  avgCloseDays: number;
  payoutRate: number;
  fraudInterceptionRate: number;
  totalAmount: number;
  createdAt: Date;
}
```

### 4.2 API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/login | 用户登录 |
| POST | /api/auth/register | 投保人注册 |
| GET | /api/auth/me | 获取当前用户信息 |
| GET | /api/cases | 获取案件列表（按角色过滤） |
| POST | /api/cases | 创建报案 |
| GET | /api/cases/:id | 获取案件详情 |
| PUT | /api/cases/:id/status | 更新案件状态 |
| POST | /api/cases/:id/materials | 上传案件材料 |
| POST | /api/cases/:id/request-materials | 请求补充材料 |
| POST | /api/cases/:id/approve | 核赔通过 |
| POST | /api/cases/:id/investigate | 转人工调查 |
| POST | /api/cases/:id/report | 上传调查报告 |
| POST | /api/cases/:id/confirm | 投保人确认定损 |
| POST | /api/cases/:id/sign | 签署确认书 |
| GET | /api/payments | 获取付款列表 |
| POST | /api/payments/batch | 批量付款 |
| GET | /api/notifications | 获取消息列表 |
| PUT | /api/notifications/:id/read | 标记已读 |
| GET | /api/reports | 获取运营报告 |
| GET | /api/statistics/dashboard | 获取工作台统计数据 |

## 5. 服务架构图

```mermaid
graph TD
    subgraph "API 控制器"
        C1["AuthController"]
        C2["CaseController"]
        C3["PaymentController"]
        C4["NotificationController"]
        C5["ReportController"]
    end

    subgraph "业务服务"
        S1["AuthService"]
        S2["CaseService"]
        S3["EstimateService"]
        S4["FraudDetectionService"]
        S5["InvestigationService"]
        S6["PaymentService"]
        S7["NotificationService"]
        S8["ReportService"]
    end

    subgraph "数据访问"
        R1["UserRepository"]
        R2["CaseRepository"]
        R3["MaterialRepository"]
        R4["PaymentRepository"]
        R5["NotificationRepository"]
        R6["ReportRepository"]
    end

    subgraph "数据库"
        DB1["PostgreSQL"]
        DB2["Redis Cache"]
        DB3["File Storage"]
    end

    C1 --> S1
    C2 --> S2 & S3 & S4 & S5
    C3 --> S6
    C4 --> S7
    C5 --> S8

    S1 --> R1
    S2 --> R2 & R3
    S3 --> R2
    S4 --> R2
    S5 --> R2
    S6 --> R4
    S7 --> R5
    S8 --> R6

    R1 & R2 & R3 & R4 & R5 & R6 --> DB1
    S7 --> DB2
    R3 --> DB3
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USERS ||--o{ CASES : "发起"
    USERS ||--o{ CASES : "审核"
    USERS ||--o{ CASES : "核赔"
    USERS ||--o{ CASES : "调查"
    USERS ||--o{ NOTIFICATIONS : "接收"
    USERS ||--o{ INVESTIGATION_REPORTS : "撰写"
    
    CASES ||--o{ CASE_MATERIALS : "包含"
    CASES ||--o{ MATERIAL_REQUESTS : "有"
    CASES ||--o{ INVESTIGATION_REPORTS : "有"
    CASES ||--o| PAYMENT_RECORDS : "生成"
    CASES ||--o{ NOTIFICATIONS : "触发"
    
    OPERATION_REPORTS {
        string id PK
        string report_month
        string region
        int total_reports
        decimal avg_close_days
        decimal payout_rate
        decimal fraud_interception_rate
        decimal total_amount
    }
```

### 6.2 DDL 语句

```sql
-- 用户表
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role VARCHAR(20) NOT NULL CHECK (role IN ('policyholder', 'adjuster', 'manager', 'analyst', 'finance')),
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(100),
  avatar_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 案件表
CREATE TABLE cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number VARCHAR(30) UNIQUE NOT NULL,
  policyholder_id UUID REFERENCES users(id),
  policyholder_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  license_plate VARCHAR(20) NOT NULL,
  vehicle_model VARCHAR(100) NOT NULL,
  accident_time TIMESTAMP NOT NULL,
  accident_location VARCHAR(255) NOT NULL,
  accident_description TEXT,
  repair_shop VARCHAR(100),
  initial_estimate DECIMAL(12,2) NOT NULL,
  final_amount DECIMAL(12,2),
  status VARCHAR(30) NOT NULL DEFAULT 'pending_review',
  risk_score INT DEFAULT 0,
  risk_level VARCHAR(10) DEFAULT 'low',
  fraud_flags TEXT[] DEFAULT '{}',
  adjuster_id UUID REFERENCES users(id),
  manager_id UUID REFERENCES users(id),
  analyst_id UUID REFERENCES users(id),
  signed_by_policyholder BOOLEAN DEFAULT FALSE,
  signed_by_company BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 案件材料表
CREATE TABLE case_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID REFERENCES cases(id) ON DELETE CASCADE,
  type VARCHAR(30) NOT NULL,
  url VARCHAR(255) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 补件请求表
CREATE TABLE material_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID REFERENCES cases(id) ON DELETE CASCADE,
  requested_by UUID REFERENCES users(id),
  materials TEXT[] NOT NULL,
  message TEXT,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 调查报告表
CREATE TABLE investigation_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID REFERENCES cases(id) ON DELETE CASCADE,
  analyst_id UUID REFERENCES users(id),
  content TEXT NOT NULL,
  attachments TEXT[] DEFAULT '{}',
  risk_level_update VARCHAR(10) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 付款记录表
CREATE TABLE payment_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID UNIQUE REFERENCES cases(id),
  amount DECIMAL(12,2) NOT NULL,
  payee_name VARCHAR(100) NOT NULL,
  bank_account VARCHAR(50) NOT NULL,
  bank_name VARCHAR(100) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  transaction_id VARCHAR(100),
  paid_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 消息通知表
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(30) NOT NULL,
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  related_id UUID,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 运营报告表
CREATE TABLE operation_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_month VARCHAR(7) NOT NULL,
  region VARCHAR(50) NOT NULL,
  total_reports INT NOT NULL DEFAULT 0,
  avg_close_days DECIMAL(5,2) NOT NULL DEFAULT 0,
  payout_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
  fraud_interception_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
  total_amount DECIMAL(14,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(report_month, region)
);

-- 配件价格库表
CREATE TABLE auto_parts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  part_code VARCHAR(50) UNIQUE NOT NULL,
  part_name VARCHAR(200) NOT NULL,
  vehicle_model VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  labor_hours DECIMAL(4,1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX idx_cases_policyholder ON cases(policyholder_id);
CREATE INDEX idx_cases_status ON cases(status);
CREATE INDEX idx_cases_risk_level ON cases(risk_level);
CREATE INDEX idx_notifications_user ON notifications(user_id, read);
CREATE INDEX idx_case_materials_case ON case_materials(case_id);
```
