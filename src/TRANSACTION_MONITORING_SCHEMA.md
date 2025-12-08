# Transaction Monitoring & Payment Management - Database Schema & Standards

## 📊 Database Schema Design

### 1. **seller_payment_preferences** (New Table)
Stores seller payout preferences and bank details.

```sql
CREATE TABLE seller_payment_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  -- Bank Details
  bank_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  account_name TEXT NOT NULL,
  bank_code TEXT,
  swift_code TEXT,
  routing_number TEXT,
  
  -- Payment Schedule
  payout_frequency TEXT NOT NULL CHECK (payout_frequency IN ('weekly', 'bi-weekly', 'monthly')),
  preferred_payout_day INTEGER, -- Day of week (1-7) for weekly, day of month (1-31) for monthly
  minimum_payout_amount DECIMAL(10, 2) DEFAULT 1000.00, -- Minimum amount before payout
  
  -- Status
  is_verified BOOLEAN DEFAULT false,
  verification_date TIMESTAMP,
  last_payout_date TIMESTAMP,
  next_payout_date TIMESTAMP,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(user_id)
);
```

### 2. **transactions** (New Table)
Unified transaction table for all payments (marketplace + digital products).

```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Reference Information
  order_id UUID REFERENCES orders(id),
  product_id UUID, -- Can reference products or digital_products
  seller_id UUID REFERENCES users(id),
  buyer_id UUID REFERENCES users(id),
  
  -- Transaction Details
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('marketplace', 'digital_product')),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('online', 'pay_on_delivery', 'card', 'bank_transfer', 'flutterwave')),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded', 'disputed', 'cancelled')),
  
  -- Financial Information
  gross_amount DECIMAL(10, 2) NOT NULL, -- Total amount paid by customer
  platform_commission DECIMAL(10, 2) NOT NULL, -- Commission taken by platform
  seller_amount DECIMAL(10, 2) NOT NULL, -- Amount owed to seller
  shipping_fee DECIMAL(10, 2) DEFAULT 0.00,
  tax_amount DECIMAL(10, 2) DEFAULT 0.00,
  
  -- Payment Gateway Information
  payment_gateway TEXT, -- 'flutterwave', 'paystack', etc.
  gateway_transaction_id TEXT,
  gateway_reference TEXT,
  gateway_fee DECIMAL(10, 2) DEFAULT 0.00,
  
  -- Payout Information
  payout_status TEXT NOT NULL DEFAULT 'pending' CHECK (payout_status IN ('pending', 'scheduled', 'processing', 'paid', 'on_hold', 'failed')),
  payout_date TIMESTAMP,
  payout_reference TEXT,
  payout_batch_id UUID, -- Reference to seller_payouts table
  
  -- Issue Tracking
  has_issue BOOLEAN DEFAULT false,
  issue_type TEXT, -- 'refund_request', 'dispute', 'fraud_suspicion', 'payment_failed', etc.
  issue_description TEXT,
  issue_status TEXT CHECK (issue_status IN ('open', 'investigating', 'resolved', 'closed')),
  issue_reported_at TIMESTAMP,
  issue_resolved_at TIMESTAMP,
  
  -- Delivery Information (for marketplace pay-on-delivery)
  delivery_status TEXT CHECK (delivery_status IN ('pending', 'shipped', 'delivered', 'returned', 'cancelled')),
  delivered_at TIMESTAMP,
  delivery_confirmation_method TEXT, -- 'signature', 'otp', 'photo', etc.
  
  -- Timestamps
  payment_completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  -- Indexes for performance
  INDEX idx_seller_id (seller_id),
  INDEX idx_buyer_id (buyer_id),
  INDEX idx_payment_status (payment_status),
  INDEX idx_payout_status (payout_status),
  INDEX idx_transaction_type (transaction_type),
  INDEX idx_created_at (created_at)
);
```

### 3. **seller_payouts** (New Table)
Batch payouts to sellers.

```sql
CREATE TABLE seller_payouts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Seller Information
  seller_id UUID REFERENCES users(id),
  seller_name TEXT NOT NULL,
  
  -- Payout Details
  payout_period_start DATE NOT NULL,
  payout_period_end DATE NOT NULL,
  total_transactions INTEGER NOT NULL DEFAULT 0,
  
  -- Financial Breakdown
  gross_sales DECIMAL(10, 2) NOT NULL, -- Total sales before deductions
  platform_commission DECIMAL(10, 2) NOT NULL,
  gateway_fees DECIMAL(10, 2) DEFAULT 0.00,
  refunds DECIMAL(10, 2) DEFAULT 0.00,
  adjustments DECIMAL(10, 2) DEFAULT 0.00, -- Manual adjustments
  net_payout DECIMAL(10, 2) NOT NULL, -- Final amount to pay seller
  
  -- Bank Details (snapshot at payout time)
  bank_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  account_name TEXT NOT NULL,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
  payout_method TEXT CHECK (payout_method IN ('bank_transfer', 'mobile_money', 'paypal', 'flutterwave')),
  
  -- References
  payout_reference TEXT UNIQUE,
  gateway_payout_id TEXT, -- ID from payment gateway
  
  -- Processing Information
  initiated_by UUID REFERENCES users(id), -- Admin who initiated
  initiated_at TIMESTAMP,
  completed_at TIMESTAMP,
  failed_reason TEXT,
  
  -- Metadata
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_seller_id (seller_id),
  INDEX idx_status (status),
  INDEX idx_payout_period (payout_period_start, payout_period_end)
);
```

### 4. **transaction_issues** (New Table)
Detailed tracking of transaction issues and disputes.

```sql
CREATE TABLE transaction_issues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Reference
  transaction_id UUID REFERENCES transactions(id),
  order_id UUID REFERENCES orders(id),
  
  -- Issue Information
  issue_type TEXT NOT NULL CHECK (issue_type IN (
    'refund_request', 'dispute', 'fraud_suspicion', 'payment_failed', 
    'delivery_failed', 'product_mismatch', 'quality_issue', 'seller_unresponsive',
    'buyer_unresponsive', 'chargeback', 'other'
  )),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'escalated', 'resolved', 'closed')),
  
  -- Parties Involved
  reported_by UUID REFERENCES users(id), -- User who reported
  reported_by_role TEXT CHECK (reported_by_role IN ('buyer', 'seller', 'admin', 'system')),
  assigned_to UUID REFERENCES users(id), -- Admin handling the issue
  
  -- Details
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  resolution TEXT,
  
  -- Financial Impact
  refund_amount DECIMAL(10, 2) DEFAULT 0.00,
  refund_status TEXT CHECK (refund_status IN ('not_applicable', 'pending', 'processed', 'rejected')),
  refunded_at TIMESTAMP,
  
  -- Timeline
  reported_at TIMESTAMP DEFAULT NOW(),
  assigned_at TIMESTAMP,
  resolved_at TIMESTAMP,
  closed_at TIMESTAMP,
  
  -- Metadata
  evidence_urls TEXT[], -- Array of evidence file URLs
  admin_notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_transaction_id (transaction_id),
  INDEX idx_status (status),
  INDEX idx_severity (severity)
);
```

### 5. **payout_schedules** (New Table)
Automated scheduling of seller payouts.

```sql
CREATE TABLE payout_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Seller Information
  seller_id UUID REFERENCES users(id),
  
  -- Schedule Configuration
  frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'bi-weekly', 'monthly')),
  schedule_day INTEGER, -- Day of week or month
  is_active BOOLEAN DEFAULT true,
  
  -- Next Scheduled Payout
  next_run_date DATE NOT NULL,
  last_run_date DATE,
  last_payout_id UUID REFERENCES seller_payouts(id),
  
  -- Automation Settings
  auto_payout BOOLEAN DEFAULT false, -- Automatically process or just schedule
  minimum_amount DECIMAL(10, 2) DEFAULT 1000.00,
  
  -- Status
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'cancelled')),
  paused_reason TEXT,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(seller_id)
);
```

---

## 🏗️ Industry Standards & Best Practices

### 1. **Payment Processing Standards**

#### PCI DSS Compliance
- Never store full card numbers in your database
- Use tokenization from payment gateways (Flutterwave, Paystack)
- Implement encryption for sensitive data
- Regular security audits

#### Transaction Handling
```typescript
// Standard commission structures (already implemented)
const COMMISSION_RATES = {
  marketplace: 0.10, // 10% for physical products
  digital_product: 0.035, // 3.5% for digital products
  digital_product_fixed_fee: 200 // ₦200 fixed fee
};

// Payment hold periods (industry standard)
const PAYMENT_HOLDS = {
  marketplace_online: 2, // 2 days for online payments (fraud protection)
  marketplace_delivery: 0, // Immediate after delivery confirmation
  digital_product: 7, // 7 days for digital products (refund window)
  new_seller: 14 // 14 days hold for new sellers (< 30 days)
};

// Payout processing windows
const PAYOUT_WINDOWS = {
  weekly: 'Monday', // Process on Mondays
  biWeekly: 'Monday', // 1st and 15th, or nearest Monday
  monthly: 'Last business day of month'
};
```

### 2. **Transaction Monitoring Standards**

#### Issue Detection Rules
```typescript
// Automatic issue flagging
const ISSUE_DETECTION_RULES = {
  // Flag for manual review if:
  fraud_suspicion: {
    high_value_transaction: 500000, // Transactions > ₦500,000
    multiple_failed_payments: 3, // 3+ failed payment attempts
    unusual_pattern: true, // Multiple orders from new account
  },
  
  delivery_issues: {
    delivery_delayed: 14, // Not delivered within 14 days
    multiple_delivery_attempts: 3, // 3+ failed delivery attempts
  },
  
  refund_patterns: {
    high_refund_rate: 0.15, // Seller with >15% refund rate
    multiple_refunds_buyer: 5, // Buyer with 5+ refunds
  },
  
  payment_verification: {
    pay_on_delivery_threshold: 100000, // POD orders > ₦100,000 need verification
    international_buyer: true, // Flag international transactions
  }
};
```

#### Reconciliation Schedule
```typescript
const RECONCILIATION_SCHEDULE = {
  daily: {
    task: 'Verify all completed transactions match payment gateway records',
    time: '23:00 WAT',
    automated: true
  },
  weekly: {
    task: 'Generate seller payout reports and verify balances',
    day: 'Friday',
    automated: true
  },
  monthly: {
    task: 'Full financial reconciliation and audit',
    day: 'Last day of month',
    automated: false,
    requires_approval: true
  }
};
```

### 3. **Payout Processing Standards**

#### Minimum Payout Thresholds
```typescript
const PAYOUT_THRESHOLDS = {
  default: 1000, // ₦1,000 minimum
  international: 5000, // ₦5,000 for international sellers
  new_seller: 5000 // Higher threshold for new sellers
};
```

#### Verification Requirements
```typescript
const PAYOUT_VERIFICATION = {
  seller_verification: 'required', // Must have verified account
  bank_details_verified: 'required', // Bank details must be verified
  minimum_sales: 3, // At least 3 completed transactions
  account_age: 30, // Account must be 30+ days old for auto-payout
  positive_feedback: 0.80 // 80%+ positive feedback rating
};
```

### 4. **Reporting & Analytics Standards**

#### Required Reports
1. **Daily Transaction Report**
   - Total transactions
   - Payment method breakdown
   - Failed transactions
   - Flagged issues

2. **Weekly Seller Payout Report**
   - Pending payouts
   - Scheduled payouts
   - Completed payouts
   - Failed payouts

3. **Monthly Financial Report**
   - Total GMV (Gross Merchandise Value)
   - Platform revenue (commissions)
   - Seller payouts
   - Refunds and chargebacks
   - Outstanding balances

4. **Issue Resolution Report**
   - Open issues
   - Average resolution time
   - Issue categories
   - Escalated cases

### 5. **Data Retention & Audit Standards**

```typescript
const DATA_RETENTION = {
  transactions: 'Permanent', // Keep all transaction records
  payout_records: 'Permanent',
  issue_logs: '7 years', // Legal requirement
  audit_trails: '7 years',
  financial_reports: '10 years'
};

const AUDIT_REQUIREMENTS = {
  transaction_trail: 'Complete audit trail for all financial transactions',
  change_logs: 'Log all status changes with timestamp and user',
  admin_actions: 'Log all admin actions on transactions and payouts',
  system_events: 'Log automated system actions (scheduled payouts, issue detection)'
};
```

### 6. **Security & Fraud Prevention**

```typescript
const SECURITY_MEASURES = {
  two_factor_auth: {
    required_for: ['admin_payout_approval', 'large_refunds'],
    threshold: 50000 // ₦50,000
  },
  
  ip_tracking: {
    log_all_transactions: true,
    flag_vpn_usage: true,
    flag_multiple_locations: true
  },
  
  rate_limiting: {
    transaction_creation: '10 per minute',
    payout_requests: '5 per hour',
    refund_requests: '3 per day'
  },
  
  encryption: {
    bank_details: 'AES-256',
    sensitive_data: 'At rest and in transit',
    api_keys: 'Vault storage'
  }
};
```

---

## 📋 Additional Features to Implement

### 1. **Automated Reconciliation Engine**
- Daily matching of transactions with payment gateway
- Automatic flagging of discrepancies
- Email alerts for unmatched transactions

### 2. **Seller Performance Dashboard**
- Transaction volume trends
- Payout history
- Issue resolution rate
- Customer satisfaction score

### 3. **Dispute Resolution Workflow**
- Structured dispute process
- Evidence collection
- Mediation tools
- Escalation paths

### 4. **Financial Analytics**
- Revenue forecasting
- Seller payout predictions
- Commission optimization
- Platform health metrics

### 5. **Notification System**
- Payment confirmations
- Payout schedules
- Issue alerts
- Deadline reminders

### 6. **Bulk Operations**
- Batch payout processing
- Bulk refunds
- Mass issue resolution
- Batch exports

### 7. **Compliance Tools**
- Tax reporting (for sellers)
- Regulatory reporting
- AML (Anti-Money Laundering) checks
- KYC (Know Your Customer) verification

---

## 🔄 Transaction Lifecycle

### Marketplace Transaction (Online Payment)
```
1. Customer places order → Transaction created (status: pending)
2. Payment gateway processes → Payment completed (status: completed)
3. Hold period (2 days) → Payout status: pending
4. Seller ships order → Delivery status: shipped
5. Customer receives order → Delivery status: delivered
6. Hold period ends → Payout status: scheduled
7. Scheduled payout date → Payout status: processing
8. Bank transfer initiated → Payout status: processing
9. Transfer confirmed → Payout status: paid
```

### Marketplace Transaction (Pay on Delivery)
```
1. Customer places order → Transaction created (status: pending, payment_method: pay_on_delivery)
2. Seller ships order → Delivery status: shipped
3. Customer pays on delivery → Payment status: completed, delivered_at: timestamp
4. Payment confirmation → Payout status: scheduled (immediate)
5. Next payout cycle → Payout status: processing
6. Bank transfer → Payout status: paid
```

### Digital Product Transaction
```
1. Customer purchases → Transaction created (status: pending)
2. Payment processed → Payment status: completed
3. Digital product delivered → Instant delivery
4. Hold period (7 days) → Payout status: pending
5. No refund requested → Payout status: scheduled
6. Scheduled payout date → Payout status: processing
7. Transfer completed → Payout status: paid
```

---

## 🎯 Implementation Priority

### Phase 1: Core Transaction Tracking (Week 1)
- [ ] Create database tables
- [ ] Build basic transaction monitoring UI
- [ ] Implement transaction listing and filtering
- [ ] Add issue flagging

### Phase 2: Payment Scheduling (Week 2)
- [ ] Build seller payment preferences
- [ ] Implement payout scheduling logic
- [ ] Create payout generation workflow
- [ ] Add bank details management

### Phase 3: Issue Management (Week 3)
- [ ] Build dispute resolution UI
- [ ] Implement issue tracking
- [ ] Add evidence collection
- [ ] Create resolution workflow

### Phase 4: Analytics & Reporting (Week 4)
- [ ] Build analytics dashboard
- [ ] Implement report generation
- [ ] Add export functionality
- [ ] Create automated reconciliation

---

**Total Estimated Development Time:** 4-6 weeks for full implementation
**Database Tables:** 5 new tables + modifications to existing tables
**API Endpoints:** ~30 new endpoints
**UI Components:** ~15 new components
