-- ==========================================
-- ASSET HUB - SEED DATA SQL SCRIPT
-- Target Database: PostgreSQL 14+
-- Author: Senior Backend & DB Developer
-- ==========================================

-- Clean existing sandbox testing records safely (Optional cascade based on business unit testing rules)
-- Remove from children or dependent mapping tables first to satisfy foreign key constraints:
TRUNCATE TABLE ownership_network CASCADE;
TRUNCATE TABLE asset_owners CASCADE;
TRUNCATE TABLE assets CASCADE;
TRUNCATE TABLE decision_making CASCADE;
TRUNCATE TABLE major_shareholders CASCADE;
TRUNCATE TABLE representatives CASCADE;
TRUNCATE TABLE clients CASCADE;

-- Enable UUID extension if not pre-configured
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Use Common Table Expressions (CTE) to capture dynamic UUIDs for referential integrity
WITH 
-- 1. Create Corporate & Family Office Core Clients
inserted_clients AS (
  INSERT INTO clients (
    id, 
    client_code, 
    full_name, 
    type, 
    tax_code, 
    email, 
    phone, 
    industry, 
    status,
    created_at,
    updated_at
  ) VALUES 
    (uuid_generate_v4(), 'ABC-001', 'Tập đoàn ABC', 'organization', '0100123456', 'contact@abcgroup.vn', '02412345678', 'Đa ngành', 'active', NOW(), NOW()),
    (uuid_generate_v4(), 'NVAN-001', 'Nguyễn Văn A', 'individual', NULL, 'vana@example.com', '0909123456', NULL, 'active', NOW(), NOW()),
    (uuid_generate_v4(), 'ELY-001', 'Elysium Family Trust Office', 'organization', '0311223344', 'trustees@elysiumtrust.com', '02873009999', 'Cơ chế uỷ thác & Quản di sản', 'active', NOW(), NOW()),
    (uuid_generate_v4(), 'DEF-001', 'Công ty con DEF', 'organization', '0100998877', 'contact@defcorp.vn', '0249876543', 'Sản xuất công nghệ cao', 'active', NOW(), NOW()),
    (uuid_generate_v4(), 'STX-001', 'Start-up X Tech Hub', 'organization', '0100554433', 'hello@startupx.vn', '0245551111', 'Phần mềm & AI services', 'active', NOW(), NOW())
  RETURNING id, client_code, full_name
),

-- 2. Insert Representatives and retrieve IDs for decisions
inserted_representatives AS (
  INSERT INTO representatives (
    id,
    client_id,
    full_name,
    position,
    id_number,
    phone,
    email,
    is_legal_representative,
    is_primary_decision_maker,
    created_at,
    updated_at
  ) 
  SELECT 
    uuid_generate_v4(),
    c.id,
    CASE 
      WHEN c.client_code = 'ABC-001' THEN 'Trần Văn Bình'
      WHEN c.client_code = 'ELY-001' THEN 'Lê Minh Hoàng'
      WHEN c.client_code = 'DEF-001' THEN 'Vũ Hà Nam'
      ELSE 'Đại diện phụ'
    END,
    CASE 
      WHEN c.client_code = 'ABC-001' THEN 'Chủ tịch HĐQT'
      WHEN c.client_code = 'ELY-001' THEN 'Giám đốc Điều hành Đầu tư (CIO)'
      WHEN c.client_code = 'DEF-001' THEN 'Tổng giám đốc'
      ELSE 'Trưởng ban kiểm soát'
    END,
    CASE 
      WHEN c.client_code = 'ABC-001' THEN '001085002932'
      WHEN c.client_code = 'ELY-001' THEN '079090001821'
      ELSE '001090123567'
    END,
    CASE 
      WHEN c.client_code = 'ABC-001' THEN '0912345678'
      WHEN c.client_code = 'ELY-001' THEN '0988778899'
      ELSE '0356123456'
    END,
    CASE 
      WHEN c.client_code = 'ABC-001' THEN 'binh.tv@abcgroup.vn'
      WHEN c.client_code = 'ELY-001' THEN 'hoang.lm@elysiumtrust.com'
      ELSE 'nam.vh@defcorp.vn'
    END,
    true, -- is_legal_representative
    true, -- is_primary_decision_maker
    NOW(),
    NOW()
  FROM inserted_clients c
  WHERE c.client_code IN ('ABC-001', 'ELY-001', 'DEF-001')
  RETURNING id, client_id, full_name
),

-- 3. Seed Major Shareholders
inserted_shareholders AS (
  INSERT INTO major_shareholders (
    id,
    client_id,
    shareholder_name,
    ownership_percentage,
    invested_amount,
    relationship_note,
    created_at,
    updated_at
  )
  SELECT 
    uuid_generate_v4(),
    c.id,
    CASE 
      WHEN c.client_code = 'ABC-001' THEN 'Quỹ đầu tư quốc tế XYZ'
      WHEN c.client_code = 'ELY-001' THEN 'Gia tộc Lê Văn'
      WHEN c.client_code = 'DEF-001' THEN 'Tập đoàn ABC'
      ELSE 'Nhà sáng lập'
    END,
    CASE 
      WHEN c.client_code = 'ABC-001' THEN 45.00
      WHEN c.client_code = 'ELY-001' THEN 100.00
      WHEN c.client_code = 'DEF-001' THEN 60.00
      ELSE 20.00
    END,
    CASE 
      WHEN c.client_code = 'ABC-001' THEN 500000000000
      WHEN c.client_code = 'ELY-001' THEN 1500000000000
      WHEN c.client_code = 'DEF-001' THEN 180000000000
      ELSE 10000000000
    END,
    CASE 
      WHEN c.client_code = 'ABC-001' THEN 'Quỹ đầu tư chiến lược tổ chức phát hành'
      WHEN c.client_code = 'ELY-001' THEN 'Dòng họ sáng lập tối hữu'
      WHEN c.client_code = 'DEF-001' THEN 'Hạt nhân chính của mảng sản xuất miền Bắc'
      ELSE 'Thành viên liên kết khởi nghiệp'
    END,
    NOW(),
    NOW()
  FROM inserted_clients c
  WHERE c.client_code IN ('ABC-001', 'ELY-001', 'DEF-001')
  RETURNING id
),

-- 4. Seed Governance Regimes and decision structures
inserted_decisions AS (
  INSERT INTO decision_making (
    id,
    client_id,
    structure_type,
    primary_decision_maker_id,
    approval_limit,
    requires_board_approval,
    requires_shareholder_approval,
    voting_threshold,
    notes,
    effective_date,
    created_at,
    updated_at
  )
  SELECT 
    uuid_generate_v4(),
    c.id,
    CASE 
      WHEN c.client_code = 'ABC-001' THEN 'board'
      WHEN c.client_code = 'ELY-001' THEN 'family'
      ELSE 'individual'
    END,
    r.id, -- Associated primary representative
    CASE 
      WHEN c.client_code = 'ABC-001' THEN 100000000000
      WHEN c.client_code = 'ELY-001' THEN 500000000000
      ELSE 10000000000
    END,
    CASE WHEN c.client_code = 'ABC-001' THEN true ELSE false END,
    CASE WHEN c.client_code = 'ELY-001' THEN true ELSE false END,
    CASE WHEN c.client_code = 'ABC-001' THEN 51 ELSE 75 END,
    'Hồ sơ phê chuẩn giao dịch rủi ro nghiêm ngặt cấp độ hạt tài sản uỷ thác',
    CURRENT_DATE,
    NOW(),
    NOW()
  FROM inserted_clients c
  JOIN inserted_representatives r ON r.client_id = c.id
  WHERE c.client_code IN ('ABC-001', 'ELY-001')
  RETURNING id
),

-- 5. Seed Core Target Assets
inserted_assets AS (
  INSERT INTO assets (
    id,
    asset_code,
    name,
    type,
    type_label,
    value,
    annual_yield,
    risk_level,
    status,
    created_at,
    updated_at
  ) VALUES 
    (uuid_generate_v4(), 'PROP-RIVER-01', 'Biệt thự Vinhomes Riverside', 'real_estate', 'Bất động sản cao cấp', 125000000000, 4.2, 'low', 'active', NOW(), NOW()),
    (uuid_generate_v4(), 'EQY-STARTUP-X', 'Cổ phần Tech Start-up X', 'equity', 'Cổ phần doanh nghiệp tư nhân', 84000000000, 18.5, 'high', 'active', NOW(), NOW()),
    (uuid_generate_v4(), 'BND-GOV-30B', 'Trái phiếu Chính phủ Việt Nam', 'bond', 'Trái phiếu chính phủ', 30000500000, 5.8, 'minimal', 'active', NOW(), NOW()),
    (uuid_generate_v4(), 'PROP-ELY-OFF', 'Cơ ngơi Elysium Estate Building HCMC', 'real_estate', 'Tòa nhà văn phòng thương mại', 420000000000, 6.7, 'low', 'active', NOW(), NOW())
  RETURNING id, asset_code
)

-- 6. Map Asset Owners (Many-to-Many Ownership mapping)
INSERT INTO asset_owners (
  id,
  asset_id,
  client_id,
  ownership_percentage,
  capital_contribution,
  role_in_asset,
  created_at,
  updated_at
)
SELECT 
  uuid_generate_v4(),
  a.id,
  c.id,
  -- Assign ownership weights dynamically:
  CASE 
    WHEN a.asset_code = 'PROP-RIVER-01' AND c.client_code = 'ABC-001' THEN 100.00
    WHEN a.asset_code = 'EQY-STARTUP-X' AND c.client_code = 'NVAN-001' THEN 60.00
    WHEN a.asset_code = 'EQY-STARTUP-X' AND c.client_code = 'ABC-001' THEN 40.00
    WHEN a.asset_code = 'BND-GOV-30B' AND c.client_code = 'NVAN-001' THEN 100.00
    WHEN a.asset_code = 'PROP-ELY-OFF' AND c.client_code = 'ELY-001' THEN 100.00
  END as ownership_percentage,
  
  -- Assign contribution values:
  CASE 
    WHEN a.asset_code = 'PROP-RIVER-01' AND c.client_code = 'ABC-001' THEN 125000000000
    WHEN a.asset_code = 'EQY-STARTUP-X' AND c.client_code = 'NVAN-001' THEN 50400000000
    WHEN a.asset_code = 'EQY-STARTUP-X' AND c.client_code = 'ABC-001' THEN 33600000000
    WHEN a.asset_code = 'BND-GOV-30B' AND c.client_code = 'NVAN-001' THEN 30000500000
    WHEN a.asset_code = 'PROP-ELY-OFF' AND c.client_code = 'ELY-001' THEN 420000000000
  END as capital_contribution,
  
  -- Designate executive role:
  CASE 
    WHEN c.client_code = 'NVAN-001' THEN 'Thành viên sáng lập'
    ELSE 'Pháp nhân chủ chốt thụ hưởng'
  END,
  NOW(),
  NOW()
FROM inserted_assets a
CROSS JOIN inserted_clients c
WHERE 
  (a.asset_code = 'PROP-RIVER-01' AND c.client_code = 'ABC-001') OR
  (a.asset_code = 'EQY-STARTUP-X' AND c.client_code IN ('NVAN-001', 'ABC-001')) OR
  (a.asset_code = 'BND-GOV-30B' AND c.client_code = 'NVAN-001') OR
  (a.asset_code = 'PROP-ELY-OFF' AND c.client_code = 'ELY-001');

-- 7. Seed Corporate Ownership Networks (Parent-Child hierarchies)
-- ABC (ABC-001) owns 60% of DEF Corporation (DEF-001)
-- DEF Corporation (DEF-001) owns 40% of Start-up X (STX-001)
INSERT INTO ownership_network (
  id,
  parent_client_id,
  child_client_id,
  ownership_percentage,
  control_type,
  declared_date,
  is_active,
  created_at,
  updated_at
)
SELECT 
  uuid_generate_v4(),
  p.id,
  ch.id,
  CASE 
    WHEN p.client_code = 'ABC-001' AND ch.client_code = 'DEF-001' THEN 60.00
    WHEN p.client_code = 'DEF-001' AND ch.client_code = 'STX-001' THEN 40.00
  END,
  CASE 
    WHEN p.client_code = 'ABC-001' THEN 'direct'
    ELSE 'indirect_holding'
  END,
  CURRENT_DATE,
  true,
  NOW(),
  NOW()
FROM clients p
CROSS JOIN clients ch
WHERE 
  (p.client_code = 'ABC-001' AND ch.client_code = 'DEF-001') OR
  (p.client_code = 'DEF-001' AND ch.client_code = 'STX-001');

-- Return summary of seeded dataset
SELECT 'Seeding database successfully finished.' AS status, 
       (SELECT COUNT(*) FROM clients) AS total_clients,
       (SELECT COUNT(*) FROM representatives) AS total_representatives,
       (SELECT COUNT(*) FROM assets) AS total_assets,
       (SELECT COUNT(*) FROM ownership_network) AS total_network_links;
