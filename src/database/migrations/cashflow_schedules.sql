-- Migration: Create cashflow_schedules table
-- Description: Bổ sung tính năng quản lý dòng tiền dự kiến và thực tế cho từng tài sản/dự án

CREATE TABLE IF NOT EXISTS cashflow_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID NOT NULL,
  transaction_date DATE NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('inflow', 'outflow')),
  expected_amount DECIMAL(20, 2) NOT NULL,
  actual_amount DECIMAL(20, 2) DEFAULT NULL,
  category VARCHAR(50) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cashflow_schedules_asset ON cashflow_schedules (asset_id);
CREATE INDEX IF NOT EXISTS idx_cashflow_schedules_date ON cashflow_schedules (transaction_date);
