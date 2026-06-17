-- ====================================================================
-- Asset Hub - Randomized Schema Seeding Script (Vietnamese-Localized)
-- Dữ liệu mẫu ngẫu nhiên có cấu trúc phục vụ kiểm thử hệ thống rộng rãi
-- ====================================================================

BEGIN;

-- 1. Xóa sạch dữ liệu cũ theo thứ tự khóa ngoại ngược để tránh vi phạm ràng buộc
RAISE NOTICE 'Bắt đầu làm sạch cơ sở dữ liệu cũ...';
TRUNCATE TABLE 
    project_assignments,
    projects,
    staff,
    ownership_network,
    asset_owners,
    assets,
    decision_making,
    major_shareholders,
    representatives,
    clients 
RESTART IDENTITY CASCADE;

-- Tạo bảng bổ sung cho asset_monthly_pnl nếu chưa được đồng bộ từ ORM
CREATE TABLE IF NOT EXISTS asset_monthly_pnl (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id UUID REFERENCES assets(id) ON DELETE CASCADE,
    month DATE NOT NULL,
    revenue DECIMAL(20,2) DEFAULT 0,
    expense DECIMAL(20,2) DEFAULT 0,
    profit DECIMAL(20,2) DEFAULT 0,
    cashflow DECIMAL(20,2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT idx_asset_pnl_asset_month_unique UNIQUE (asset_id, month)
);
TRUNCATE TABLE asset_monthly_pnl CASCADE;


-- ====================================================================
-- 2. KHỞI TẠO DANH SÁCH KHÁCH HÀNG (CLIENTS)
-- Định nghĩa trước các cặp UUID tĩnh để dễ dàng kết nối quan hệ phía sau
-- ====================================================================

-- Khách hàng tổ chức chính: Tập đoàn Đại Phát
INSERT INTO clients (id, client_code, full_name, type, tax_code, email, phone, address, industry, notes, status)
VALUES (
    'c1a00000-0000-0000-0000-000000000001', 
    'CL-001', 
    'Tập đoàn Đại Phát', 
    'organization', 
    '0101998822', 
    'contact@daiphatgroup.vn', 
    '0243888666', 
    'Tòa nhà Đại Phát, Duy Tân, Cầu Giấy, Hà Nội', 
    'Bất động sản & Tài chính', 
    'Khách hàng tổ chức đa ngành, quy mô AUM lớn với nhiều cổ đông kiểm soát.', 
    'active'
);

-- Khách hàng tổ chức phức hợp: Gia tộc Nguyễn Huỳnh MFO
INSERT INTO clients (id, client_code, full_name, type, tax_code, email, phone, address, industry, notes, status)
VALUES (
    'c1a00000-0000-0000-0000-000000000002', 
    'CL-002', 
    'Gia tộc Nguyễn Huỳnh (MFO)', 
    'organization', 
    '0311223344', 
    'office@nguyenhuynh.family', 
    '0287309999', 
    'Biệt Thự Thảo Điền, Quận 2, TP. Hồ Chí Minh', 
    'Quản lý di sản gia tộc', 
    'Hồ sơ quản lý ủy thác dòng họ, kiểm chứng trường hợp chức vụ ngang nhau sở hữu lệch.', 
    'active'
);

-- Khách hàng tổ chức liên minh: Liên minh Thịnh Vượng
INSERT INTO clients (id, client_code, full_name, type, tax_code, email, phone, address, industry, notes, status)
VALUES (
    'c1a00000-0000-0000-0000-000000000003', 
    'CL-003', 
    'Liên minh Thịnh Vượng', 
    'organization', 
    '0204998811', 
    'alliance@thinhvuong.org', 
    '0245678999', 
    'Keangnam Landmark 72, Mễ Trì, Nam Từ Liêm, Hà Nội', 
    'Đầu tư & Công thương', 
    'Mô hình hai bên đồng kiểm soát 25-25, kiểm định vai trò chức vụ khác nhau gỡ hòa.', 
    'active'
);

-- Khách hàng tổ chức phân hệ: Công ty Hoàng Đăng
INSERT INTO clients (id, client_code, full_name, type, tax_code, email, phone, address, industry, notes, status)
VALUES (
    'c1a00000-0000-0000-0000-000000000004', 
    'CL-004', 
    'Công ty Cổ phần Đầu tư Hoàng Đăng', 
    'organization', 
    '0804778129', 
    'invest@hoangdang.com', 
    '0909112233', 
    'Tòa nhà Royal City, Nguyễn Trãi, Thanh Xuân, Hà Nội', 
    'Công nghệ & Logistics', 
    'Đơn vị liên kết thứ cấp thụ hưởng mạng lưới sở hữu đa cấp.', 
    'active'
);

-- Khách hàng tổ chức: Quỹ Phát triển Công nghệ Việt
INSERT INTO clients (id, client_code, full_name, type, tax_code, email, phone, address, industry, notes, status)
VALUES (
    'c1a00000-0000-0000-0000-000000000005', 
    'CL-005', 
    'Quỹ Phát triển Công nghệ Việt', 
    'organization', 
    '0300125881', 
    'info@viettechfund.vn', 
    '0912445566', 
    'Hồ Gươm Plaza, Hà Đông, Hà Nội', 
    'Quỹ đầu tư mạo hiểm', 
    'Ủy ban liên hợp công nghệ quốc doanh đại diện sở hữu.', 
    'active'
);

-- Khách hàng cá nhân 1
INSERT INTO clients (id, client_code, full_name, type, tax_code, email, phone, address, industry, notes, status)
VALUES (
    'c1a00000-0000-0000-0000-000000000006', 
    'CL-006', 
    'Trần Văn Bình (HNW)', 
    'individual', 
    '8112284992', 
    'binh.tv.hnw@gmail.com', 
    '0901234567', 
    'Khu biệt thự Phú Mỹ Hưng, Quận 7, TP. HCM', 
    'Đầu tư tài chính cá nhân', 
    'Khách hàng cá nhân siêu giàu, trực tiếp đứng tên nhiều khoản uỷ thác phụ.', 
    'active'
);

-- Khách hàng cá nhân 2
INSERT INTO clients (id, client_code, full_name, type, tax_code, email, phone, address, industry, notes, status)
VALUES (
    'c1a00000-0000-0000-0000-000000000007', 
    'CL-007', 
    'Lê Minh Tuấn (HNW)', 
    'individual', 
    '8318290311', 
    'tuan.lm.hnw@gmail.com', 
    '0913998877', 
    'Vinhomes Golden River, Quận 1, TP. HCM', 
    'Công nghệ vi điện tử', 
    'Doanh nhân chuyển dịch dòng tiền thâu tóm bất động sản rủi ro thấp.', 
    'active'
);

-- Khách hàng cá nhân 3
INSERT INTO clients (id, client_code, full_name, type, tax_code, email, phone, address, industry, notes, status)
VALUES (
    'c1a00000-0000-0000-0000-000000000008', 
    'CL-008', 
    'Phạm Hoàng Gia (HNW)', 
    'individual', 
    '8522339182', 
    'gia.ph.hnw@gmail.com', 
    '0988112233', 
    'Biệt thự Chateau Phú Mỹ Hưng, Quận 7, TP. HCM', 
    'Vận tải hàng hải', 
    'Di sản uỷ thác gia đình cấu trúc khép kín.', 
    'active'
);


-- ====================================================================
-- 3. KHỞI TẠO NGƯỜI ĐẠI DIỆN CHỨC VỤ (REPRESENTATIVES)
-- ====================================================================

-- Đại diện Client 1 (Tập đoàn Đại Phát)
INSERT INTO representatives (id, client_id, full_name, position, id_number, phone, email, is_legal_representative, is_primary_decision_maker)
VALUES (
    'r1a00000-0000-0000-0000-000000000001', 
    'c1a00000-0000-0000-0000-000000000001', 
    'Trần Văn Bình', 
    'Chủ tịch HĐQT', 
    '001085002932', 
    '0912345678', 
    'binh.tv@daiphatgroup.vn', 
    TRUE, 
    TRUE
);

INSERT INTO representatives (id, client_id, full_name, position, id_number, phone, email, is_legal_representative, is_primary_decision_maker)
VALUES (
    'r1a00000-0000-0000-0000-000000000002', 
    'c1a00000-0000-0000-0000-000000000001', 
    'Lê Thị Hoa', 
    'CEO', 
    '001086001234', 
    '0913999888', 
    'hoa.lt@daiphatgroup.vn', 
    FALSE, 
    FALSE
);

INSERT INTO representatives (id, client_id, full_name, position, id_number, phone, email, is_legal_representative, is_primary_decision_maker)
VALUES (
    'r1a00000-0000-0000-0000-000000000003', 
    'c1a00000-0000-0000-0000-000000000001', 
    'Nguyễn Văn An', 
    'Giám đốc', 
    '001089022334', 
    '0901234567', 
    'an.nv@daiphatgroup.vn', 
    FALSE, 
    FALSE
);

-- Đại diện Client 2 (Gia tộc Nguyễn Huỳnh - Giám đốc ngang nhau)
INSERT INTO representatives (id, client_id, full_name, position, id_number, phone, email, is_legal_representative, is_primary_decision_maker)
VALUES (
    'r1a00000-0000-0000-0000-000000000004', 
    'c1a00000-0000-0000-0000-000000000002', 
    'Nguyễn Huỳnh Sơn', 
    'Giám đốc điều hành', 
    '079090001821', 
    '0988778899', 
    'son.nh@nguyenhuynh.family', 
    TRUE, 
    TRUE
);

INSERT INTO representatives (id, client_id, full_name, position, id_number, phone, email, is_legal_representative, is_primary_decision_maker)
VALUES (
    'r1a00000-0000-0000-0000-000000000005', 
    'c1a00000-0000-0000-0000-000000000002', 
    'Huỳnh Thị Mai', 
    'Giám đốc điều hành', 
    '079090001825', 
    '0988665544', 
    'mai.ht@nguyenhuynh.family', 
    FALSE, 
    FALSE
);

-- Đại diện Client 3 (Liên minh Thịnh Vượng - Cổ phần ngang nhau, chức vụ khác nhau)
INSERT INTO representatives (id, client_id, full_name, position, id_number, phone, email, is_legal_representative, is_primary_decision_maker)
VALUES (
    'r1a00000-0000-0000-0000-000000000006', 
    'c1a00000-0000-0000-0000-000000000003', 
    'Phạm Minh Ngọc', 
    'Chủ tịch HĐQT', 
    '001090123567', 
    '0356123456', 
    'ngoc.pm@thinhvuong.org', 
    TRUE, 
    TRUE
);

INSERT INTO representatives (id, client_id, full_name, position, id_number, phone, email, is_legal_representative, is_primary_decision_maker)
VALUES (
    'r1a00000-0000-0000-0000-000000000007', 
    'c1a00000-0000-0000-0000-000000000003', 
    'Hoàng Quốc Khánh', 
    'CEO', 
    '001091234567', 
    '0356111333', 
    'khanh.hq@thinhvuong.org', 
    FALSE, 
    FALSE
);

-- Đại diện Client 4 (Hoàng Đăng)
INSERT INTO representatives (id, client_id, full_name, position, id_number, phone, email, is_legal_representative, is_primary_decision_maker)
VALUES (
    'r1a00000-0000-0000-0000-000000000008', 
    'c1a00000-0000-0000-0000-000000000004', 
    'Lê Hoàng Đăng', 
    'Chủ tịch HĐQT', 
    '031090123999', 
    '0902888999', 
    'dang.lh@hoangdang.com', 
    TRUE, 
    TRUE
);

INSERT INTO representatives (id, client_id, full_name, position, id_number, phone, email, is_legal_representative, is_primary_decision_maker)
VALUES (
    'r1a00000-0000-0000-0000-000000000009', 
    'c1a00000-0000-0000-0000-000000000004', 
    'Bùi Thị Hà', 
    'Trưởng phòng Tài vụ', 
    '031090123988', 
    '0903445566', 
    'ha.bt@hoangdang.com', 
    FALSE, 
    FALSE
);

-- Đại diện Client 5 (VietTechFund)
INSERT INTO representatives (id, client_id, full_name, position, id_number, phone, email, is_legal_representative, is_primary_decision_maker)
VALUES (
    'r1a00000-0000-0000-0000-000000000010', 
    'c1a00000-0000-0000-0000-000000000005', 
    'Võ Minh Quân', 
    'Giám đốc Quỹ', 
    '025091234567', 
    '0912112233', 
    'quan.vm@viettechfund.vn', 
    TRUE, 
    TRUE
);

INSERT INTO representatives (id, client_id, full_name, position, id_number, phone, email, is_legal_representative, is_primary_decision_maker)
VALUES (
    'r1a00000-0000-0000-0000-000000000011', 
    'c1a00000-0000-0000-0000-000000000005', 
    'Phan Thị Hòa', 
    'Trưởng ban Kiểm soát', 
    '025091234888', 
    '0913554433', 
    'hoa.pt@viettechfund.vn', 
    FALSE, 
    FALSE
);


-- ====================================================================
-- 4. KHỞI TẠO CỒ ĐÔNG LỚN (MAJOR_SHAREHOLDERS) (Tổng % <= 100)
-- ====================================================================

-- Đại Phát Shareholders (Bình 45%, Hoa 30%, An 25% = 100%)
INSERT INTO major_shareholders (id, client_id, shareholder_name, shareholder_type, ownership_percentage, invested_amount, relationship_note)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000001', 'Trần Văn Bình', 'individual', 45.0, 450000000000.0, 'Sáng lập viên đa cổ phần, nắm quyền tối cao.');
INSERT INTO major_shareholders (id, client_id, shareholder_name, shareholder_type, ownership_percentage, invested_amount, relationship_note)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000001', 'Lê Thị Hoa', 'individual', 30.0, 300000000000.0, 'Sáng lập viên phụ tá kiêm điều hành CEO.');
INSERT INTO major_shareholders (id, client_id, shareholder_name, shareholder_type, ownership_percentage, invested_amount, relationship_note)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000001', 'Nguyễn Văn An', 'individual', 25.0, 250000000000.0, 'Cổ đông sáng lập điều hành Giám Đốc.');

-- Nguyễn Huỳnh Gia tộc Shareholders (Sơn 40%, Mai 20%, Eternal Trust 40% = 100%)
INSERT INTO major_shareholders (id, client_id, shareholder_name, shareholder_type, ownership_percentage, invested_amount, relationship_note)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000002', 'Nguyễn Huỳnh Sơn', 'individual', 40.0, 200000000000.0, 'Người điều hành, thừa kế cổ phần chính.');
INSERT INTO major_shareholders (id, client_id, shareholder_name, shareholder_type, ownership_percentage, invested_amount, relationship_note)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000002', 'Huỳnh Thị Mai', 'individual', 20.0, 100000000000.0, 'Sáng lập viên thụ hưởng thừa kế.');
INSERT INTO major_shareholders (id, client_id, shareholder_name, shareholder_type, ownership_percentage, invested_amount, relationship_note)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000002', 'Eternal Trust L.P.', 'organization', 40.0, 200000000000.0, 'Văn phòng quản thác pháp nhân hải ngoại.');

-- Liên minh Thịnh Vượng Shareholders (Ngọc 25%, Khánh 25%, Global Equity 50% = 100%)
INSERT INTO major_shareholders (id, client_id, shareholder_name, shareholder_type, ownership_percentage, invested_amount, relationship_note)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000003', 'Phạm Minh Ngọc', 'individual', 25.0, 50000000000.0, 'Đại diện sáng lập ban chủ chốt.');
INSERT INTO major_shareholders (id, client_id, shareholder_name, shareholder_type, ownership_percentage, invested_amount, relationship_note)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000003', 'Hoàng Quốc Khánh', 'individual', 25.0, 50000000000.0, 'Trợ lý ban sáng lập điều hành CEO.');
INSERT INTO major_shareholders (id, client_id, shareholder_name, shareholder_type, ownership_percentage, invested_amount, relationship_note)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000003', 'Global Equity Partners Inc.', 'organization', 50.0, 100000000000.0, 'Quỹ đầu tư định lượng tổ chức tài chính.');

-- Hoàng Đăng Shareholders (Đăng 85%, Đại Phát 15% = 100%)
INSERT INTO major_shareholders (id, client_id, shareholder_name, shareholder_type, ownership_percentage, invested_amount, relationship_note)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000004', 'Lê Hoàng Đăng', 'individual', 85.0, 170000000000.0, 'Chủ tịch sáng lập chi phối đa số.');
INSERT INTO major_shareholders (id, client_id, shareholder_name, shareholder_type, ownership_percentage, invested_amount, relationship_note)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000004', 'Tập đoàn Đại Phát', 'organization', 15.0, 30000000000.0, 'Đối tác liên hợp hữu quan chiến lược chéo.');


-- ====================================================================
-- 5. CẤU TRÚC RA QUYẾT ĐỊNH (DECISION_MAKING)
-- ====================================================================

INSERT INTO decision_making (id, client_id, structure_type, primary_decision_maker_id, secondary_decision_maker_id, approval_limit, requires_board_approval, requires_shareholder_approval, voting_threshold, notes)
VALUES (
    gen_random_uuid(), 
    'c1a00000-0000-0000-0000-000000000001', 
    'board', 
    'r1a00000-0000-0000-0000-000000000001', 
    'r1a00000-0000-0000-0000-000000000002', 
    150000000000.00, 
    TRUE, 
    FALSE, 
    65.0, 
    'Phê chuẩn dự án thông qua bỏ phiếu Đa số thành viên HĐQT Đại Phát.'
);

INSERT INTO decision_making (id, client_id, structure_type, primary_decision_maker_id, secondary_decision_maker_id, approval_limit, requires_board_approval, requires_shareholder_approval, voting_threshold, notes)
VALUES (
    gen_random_uuid(), 
    'c1a00000-0000-0000-0000-000000000002', 
    'family', 
    'r1a00000-0000-0000-0000-000000000004', 
    'r1a00000-0000-0000-0000-000000000005', 
    200000000000.00, 
    FALSE, 
    TRUE, 
    75.0, 
    'Sự đồng thuận của uỷ ban uỷ thác thụ hưởng dòng tộc Nguyễn Huỳnh.'
);

INSERT INTO decision_making (id, client_id, structure_type, primary_decision_maker_id, secondary_decision_maker_id, approval_limit, requires_board_approval, requires_shareholder_approval, voting_threshold, notes)
VALUES (
    gen_random_uuid(), 
    'c1a00000-0000-0000-0000-000000000003', 
    'committee', 
    'r1a00000-0000-0000-0000-000000000006', 
    'r1a00000-0000-0000-0000-000000000007', 
    100000000000.00, 
    TRUE, 
    TRUE, 
    51.0, 
    'Ủy ban phê duyệt liên kết rủi ro chấp thuận đa phương.'
);


-- ====================================================================
-- 6. TÀI SẢN (ASSETS) VÀ CHỦ SỞ HỮU (ASSET_OWNERS)
-- ====================================================================

-- Tài sản 1: Bất động sản Lakeview HCMC
INSERT INTO assets (id, asset_code, asset_name, asset_type, value, currency, location, description, status)
VALUES (
    'a1a00000-0000-0000-0000-000000000001', 
    'PROP-A1001', 
    'Biệt thự Lakeview Quận 2', 
    'real_estate', 
    45000000000.00, 
    'VND', 
    'Lakeview City, Quận 2, TP. Hồ Chí Minh', 
    'Nhà liền kề cao cấp cho gia tộc Nguyễn Huỳnh cư ngụ lâu dài.', 
    'active'
);

-- Tài sản 2: The Heritage West Lake Penthouse
INSERT INTO assets (id, asset_code, asset_name, asset_type, value, currency, location, description, status)
VALUES (
    'a1a00000-0000-0000-0000-000000000002', 
    'PROP-A1002', 
    'The Penthouse - Heritage West Lake', 
    'real_estate', 
    125000000000.00, 
    'VND', 
    'Phường Phú Thượng, Tây Hồ, Hà Nội', 
    'Căn Penthouse độc hiệu view Hồ Tây uỷ thác bởi Đại Phát.', 
    'active'
);

-- Tài sản 3: Cổ phần Startup Công nghệ X
INSERT INTO assets (id, asset_code, asset_name, asset_type, value, currency, location, description, status)
VALUES (
    'a1a00000-0000-0000-0000-000000000003', 
    'EQY-A1003', 
    'Cổ phần Tech Start-up X', 
    'equity', 
    84000000000.00, 
    'VND', 
    'Cục Hoà Lạc, Thạch Thất, Hà Nội', 
    'Cổ phần công nghệ bảo mật đám mây dạng phân tán rủi ro cao.', 
    'active'
);

-- Tài sản 4: Trái phiếu chính phủ 30 tỷ
INSERT INTO assets (id, asset_code, asset_name, asset_type, value, currency, location, description, status)
VALUES (
    'a1a00000-0000-0000-0000-000000000004', 
    'BND-A1004', 
    'Trái phiếu Chính phủ Việt Nam', 
    'bond', 
    30000000000.00, 
    'VND', 
    'Sở giao dịch Chứng khoán Hà Nội', 
    'Công cụ phòng vệ nợ quốc gia tính an toàn tuyệt hảo.', 
    'active'
);

-- Tài sản 5: Tòa cao ốc văn phòng Golden Park HCMC
INSERT INTO assets (id, asset_code, asset_name, asset_type, value, currency, location, description, status)
VALUES (
    'a1a00000-0000-0000-0000-000000000005', 
    'PROP-A1005', 
    'Tòa nhà Văn phòng Golden Park HCMC', 
    'real_estate', 
    320000000000.00, 
    'VND', 
    'Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh', 
    'Đặc khu tòa nhà văn phòng hạng A hiệu suất dòng tiền định kỳ.', 
    'active'
);

-- Tài sản 6: Cụm điện mặt trời Phan Lâm
INSERT INTO assets (id, asset_code, asset_name, asset_type, value, currency, location, description, status)
VALUES (
    'a1a00000-0000-0000-0000-000000000006', 
    'INF-A1006', 
    'Cụm điện mặt trời Phan Lâm', 
    'infrastructure', 
    480000000000.00, 
    'VND', 
    'Huyện Bắc Bình, Tỉnh Bình Thuận', 
    'Dự án hạ tầng năng lượng tái tạo biểu dương cho uỷ thác xanh.', 
    'active'
);


-- Áp chủ sở hữu tài sản (Asset Owners)
-- Biệt thự Lakeview -> Gia tộc Nguyễn Huỳnh 100%
INSERT INTO asset_owners (id, asset_id, owner_type, owner_id, owner_name, ownership_percentage, is_primary)
VALUES (gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000001', 'client', 'c1a00000-0000-0000-0000-000000000002', 'Gia tộc Nguyễn Huỳnh (MFO)', 100.0, TRUE);

-- Heritage West Lake Penthouse -> Đại Phát 100%
INSERT INTO asset_owners (id, asset_id, owner_type, owner_id, owner_name, ownership_percentage, is_primary)
VALUES (gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000002', 'client', 'c1a00000-0000-0000-0000-000000000001', 'Tập đoàn Đại Phát', 100.0, TRUE);

-- Cổ phần Tech Start-up X -> Liên minh Thịnh Vượng 60%, Hoàng Đăng 40% (đồng sở hữu)
INSERT INTO asset_owners (id, asset_id, owner_type, owner_id, owner_name, ownership_percentage, is_primary)
VALUES (gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000003', 'client', 'c1a00000-0000-0000-0000-000000000003', 'Liên minh Thịnh Vượng', 60.0, TRUE);
INSERT INTO asset_owners (id, asset_id, owner_type, owner_id, owner_name, ownership_percentage, is_primary)
VALUES (gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000003', 'client', 'c1a00000-0000-0000-0000-000000000004', 'Công ty Cổ phần Đầu tư Hoàng Đăng', 40.0, FALSE);

-- Trái phiếu chính phủ -> Cá nhân Trần Văn Bình HNW 100%
INSERT INTO asset_owners (id, asset_id, owner_type, owner_id, owner_name, ownership_percentage, is_primary)
VALUES (gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000004', 'client', 'c1a00000-0000-0000-0000-000000000006', 'Trần Văn Bình (HNW)', 100.0, TRUE);


-- ====================================================================
-- 7. MẠNG LƯỚI SỞ HỮU GIAO THO THỨ BẬC (OWNERSHIP_NETWORK)
-- ====================================================================

-- Đại Phát (CL-001) sở hữu 65% Hoàng Đăng (CL-004) [owns]
INSERT INTO ownership_network (id, parent_entity_id, parent_entity_type, child_entity_id, child_entity_type, ownership_percentage, relationship_type, notes)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000001', 'client', 'c1a00000-0000-0000-0000-000000000004', 'client', 65.0, 'owns', 'Chi phối hệ thống hạ tầng liên kết chuỗi logistics Hoàng Đăng.');

-- Hoàng Đăng (CL-004) đầu tư gián tiếp sở hữu 45% VietTechFund (CL-005) [invests]
INSERT INTO ownership_network (id, parent_entity_id, parent_entity_type, child_entity_id, child_entity_type, ownership_percentage, relationship_type, notes)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000004', 'client', 'c1a00000-0000-0000-0000-000000000005', 'client', 45.0, 'invests', 'Khoản đầu tư uỷ quyền công nghệ cao cấp 2.');

-- Nguyễn Huỳnh MFO (CL-002) đồng kiểm soát 55% Liên minh Thịnh Vượng (CL-003) [controls]
INSERT INTO ownership_network (id, parent_entity_id, parent_entity_type, child_entity_id, child_entity_type, ownership_percentage, relationship_type, notes)
VALUES (gen_random_uuid(), 'c1a00000-0000-0000-0000-000000000002', 'client', 'c1a00000-0000-0000-0000-000000000003', 'client', 55.0, 'controls', 'Cơ chế thâu tóm biểu quyết hội đồng để phòng hộ rủi ro vĩ mô.');


-- ====================================================================
-- 8. NHÂN SỰ VÀ DỰ ÁN (STAFF, PROJECTS, ASSIGNMENTS)
-- ====================================================================

-- Nhân sự Staff
INSERT INTO staff (id, staff_code, full_name, email, phone, role, department, position, base_commission, join_date, status)
VALUES (
    's1a00000-0000-0000-0000-000000000001', 
    'ST010', 
    'Lâm Trần Anh', 
    'anh.lam@assethub.com', 
    '0945999888', 
    'project_manager', 
    'Phân tích Đầu tư', 
    'Trưởng ban Đầu tư', 
    15000000.0, 
    '2021-10-01', 
    'active'
);

INSERT INTO staff (id, staff_code, full_name, email, phone, role, department, position, base_commission, join_date, status)
VALUES (
    's1a00000-0000-0000-0000-000000000002', 
    'ST011', 
    'Lê Minh Anh', 
    'minhanh.le@assethub.com', 
    '0901234567', 
    'analyst', 
    'Phân tích Đầu tư', 
    'Phân tích viên cao cấp', 
    10000000.0, 
    '2022-04-10', 
    'active'
);

INSERT INTO staff (id, staff_code, full_name, email, phone, role, department, position, base_commission, join_date, status)
VALUES (
    's1a00000-0000-0000-0000-000000000003', 
    'ST012', 
    'Nguyễn Hoàng Hải', 
    'hai.nh@assethub.com', 
    '0988123456', 
    'compliance', 
    'Pháp chế & Tuân thủ', 
    'Thanh tra viên tuân thủ', 
    12000000.0, 
    '2023-01-15', 
    'active'
);


-- Dự án (Projects)
INSERT INTO projects (id, project_code, project_name, description, status, start_date, end_date, budget)
VALUES (
    'p1a00000-0000-0000-0000-000000000001', 
    'PROJ-001', 
    'Dự án KĐT Thung Lũng Xanh', 
    'Kiểm định cơ cấu nợ, huy động 500 tỷ tài phiệt hoá tái đầu tư xanh.', 
    'active', 
    '2025-01-01', 
    '2028-12-31', 
    120000000000.00
);

INSERT INTO projects (id, project_code, project_name, description, status, start_date, end_date, budget)
VALUES (
    'p1a00000-0000-0000-0000-000000000002', 
    'PROJ-002', 
    'Giao dịch ủy thác Kim Cương G3', 
    'Xây dựng hành lang pháp chế thâu tóm M&A bán lẻ miền Trung.', 
    'active', 
    '2025-06-15', 
    '2026-12-31', 
    45000000000.00
);


-- Phân công dự án (Project Assignments)
INSERT INTO project_assignments (id, staff_id, project_id, role_in_project, assigned_by)
VALUES (gen_random_uuid(), 's1a00000-0000-0000-0000-000000000001', 'p1a00000-0000-0000-0000-000000000001', 'manager', 's1a00000-0000-0000-0000-000000000001');

INSERT INTO project_assignments (id, staff_id, project_id, role_in_project, assigned_by)
VALUES (gen_random_uuid(), 's1a00000-0000-0000-0000-000000000002', 'p1a00000-0000-0000-0000-000000000001', 'analyst', 's1a00000-0000-0000-0000-000000000001');

INSERT INTO project_assignments (id, staff_id, project_id, role_in_project, assigned_by)
VALUES (gen_random_uuid(), 's1a00000-0000-0000-0000-000000000003', 'p1a00000-0000-0000-0000-000000000002', 'supporter', 's1a00000-0000-0000-0000-000000000001');


-- ====================================================================
-- 9. BÁO CÁO PNL TÀI SẢN HẰNG THÁNG (ASSET_MONTHLY_PNL)
-- ====================================================================

-- Seed dữ liệu P&L cho Lakeview Quận 2 (a1a00000-0000-0000-0000-000000000001) trong 6 tháng gần nhất
INSERT INTO asset_monthly_pnl (id, asset_id, month, revenue, expense, profit, cashflow, notes) VALUES
(gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000001', '2025-11-01', 250000000, 35000000, 215000000, 201000000, 'Doanh thu cho thuê định kỳ tầng trệt.'),
(gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000001', '2025-12-01', 255000000, 35200000, 219800000, 203000000, 'Bác bỏ chi phí phát sinh sửa sang.'),
(gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000001', '2026-01-01', 260000000, 36000000, 224000000, 210000000, 'Kỳ tăng giá thuê 3% đầu năm mới.'),
(gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000001', '2026-02-01', 260000000, 36000000, 224000000, 212000000, 'Tỷ lệ lấp đầy đạt 100% hoàn chỉnh.'),
(gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000001', '2026-03-01', 265000000, 36500000, 228500000, 215000000, 'Kết toán kỳ hạn ổn định.'),
(gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000001', '2026-04-01', 270000000, 37000000, 233000000, 220000000, 'Dòng tiền sinh lợi bền vững.');

-- Seed dữ liệu P&L cho Penthouse West Lake (a1a00000-0000-0000-0000-000000000002) trong 6 tháng gần nhất
INSERT INTO asset_monthly_pnl (id, asset_id, month, revenue, expense, profit, cashflow, notes) VALUES
(gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000002', '2025-11-01', 650000000, 110000000, 540000000, 500000000, 'Đơn vị uỷ thác đối tác ngoại bàn giao đợt 1.'),
(gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000002', '2025-12-01', 670000000, 112000000, 558000000, 520000000, 'Nâng cấp nội thất dịch vụ năm mới.'),
(gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000002', '2026-01-01', 700000000, 115000000, 585000000, 540000000, 'Khu biệt lập Tây Hồ vận hành trôi chảy.'),
(gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000002', '2026-02-01', 700000000, 115000000, 585000000, 545000000, 'Kế toán tự động kết xuất kết quả.'),
(gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000002', '2026-03-01', 720000000, 118000000, 602000000, 560000000, 'Hiệu ứng gia tăng dòng tiền cho uỷ thác.'),
(gen_random_uuid(), 'a1a00000-0000-0000-0000-000000000002', '2026-04-01', 750000000, 120000000, 630000000, 590000000, 'Mốc thu nhập kỷ lục kết toán quý.');


COMMIT;
