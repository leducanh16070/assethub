-- Migration to support Staff Salary and Commissions Management
-- Target: PostgreSQL / Cloud SQL

CREATE TABLE IF NOT EXISTS salary_configs (
    id VARCHAR(50) PRIMARY KEY,
    staff_id VARCHAR(50) NOT NULL,
    base_salary NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    allowance NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    effective_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS commission_configs (
    id VARCHAR(50) PRIMARY KEY,
    staff_id VARCHAR(50) NOT NULL,
    commission_rate NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
    commission_type VARCHAR(10) NOT NULL, -- 'percent' or 'fixed'
    target_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    valid_from DATE NOT NULL,
    valid_to DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS commission_payments (
    id VARCHAR(50) PRIMARY KEY,
    staff_id VARCHAR(50) NOT NULL,
    amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    period VARCHAR(20) NOT NULL, -- e.g. "06/2026", "2026-Q2", "2026"
    paid_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    paid_by VARCHAR(50) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexing for high-performance staff lookups
CREATE INDEX IF NOT EXISTS idx_salary_configs_staff_id ON salary_configs(staff_id);
CREATE INDEX IF NOT EXISTS idx_commission_configs_staff_id ON commission_configs(staff_id);
CREATE INDEX IF NOT EXISTS idx_commission_payments_staff_id ON commission_payments(staff_id);
