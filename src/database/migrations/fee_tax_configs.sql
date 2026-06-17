-- Migration: Create fee_configs and tax_configs tables
-- Description: Bổ sung cấu hình phí quản lý theo AUM và thuế theo loại thu nhập để tính doanh thu & nghĩa vụ thuế

CREATE TABLE IF NOT EXISTS fee_configs (
  id VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id VARCHAR(100) NOT NULL,
  asset_type VARCHAR(100) NOT NULL DEFAULT 'Tất cả',
  fee_rate DECIMAL(5, 2) NOT NULL DEFAULT 1.5, -- e.g. 1.5% annually
  period VARCHAR(50) NOT NULL DEFAULT 'annually', -- annually, monthly, etc.
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tax_configs (
  id VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_type VARCHAR(100) NOT NULL DEFAULT 'Tất cả',
  income_type VARCHAR(100) NOT NULL DEFAULT 'Tất cả',
  tax_rate DECIMAL(5, 2) NOT NULL DEFAULT 10.0, -- e.g. 10.0%
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexing for performance
CREATE INDEX IF NOT EXISTS idx_fee_configs_client ON fee_configs (client_id);
CREATE INDEX IF NOT EXISTS idx_tax_configs_asset_income ON tax_configs (asset_type, income_type);

-- Initial default seeds matching mock setup
INSERT INTO fee_configs (client_id, asset_type, fee_rate, period, notes) 
VALUES 
('vinh-thinh', 'Tất cả', 1.5, 'annually', 'Phí quản lý tiêu chuẩn áp dụng cho Tập đoàn Vĩnh Thịnh.'),
('elysium', 'Bất động sản', 2.0, 'annually', 'Phí ủy thác quản lý bất động sản cao cấp gia tộc.'),
('phi-long', 'Tất cả', 1.8, 'annually', 'Phí ủy thác toàn diện danh mục phi long.')
ON CONFLICT DO NOTHING;

INSERT INTO tax_configs (asset_type, income_type, tax_rate, notes)
VALUES
('Bất động sản', 'Vận hành', 10.0, 'Thuế suất thuế thu nhập doanh nghiệp từ hoạt động cho thuê và vận hành BĐS.'),
('Chứng khoán', 'Cổ tức', 5.0, 'Thuế thu nhập cá nhân/doanh nghiệp áp dụng đối với cổ tức nhận được từ danh mục cổ phiếu.'),
('Năng lượng tái tạo', 'Vận hành', 10.0, 'Thuế suất ưu đãi đối với hoạt động sản xuất năng lượng tái tạo.'),
('Tất cả', 'Tất cả', 20.0, 'Thuế thu nhập doanh nghiệp tiêu chuẩn áp dụng cho các dòng thu nhập thông thường khác.')
ON CONFLICT DO NOTHING;
