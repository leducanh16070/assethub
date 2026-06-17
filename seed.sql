-- ====================================================================
-- Asset Hub - Role-Based Access Control (RBAC) Seed Script
-- Populates default roles, fine-grained permissions, and sample users
-- ====================================================================

-- 1. Seed Roles
INSERT INTO roles (name, priority, description) VALUES
    ('admin', 10, 'Toàn quyền quản trị hệ thống'),
    ('hr', 20, 'Quản lý nhân sự và ứng viên'),
    ('project_manager', 30, 'Quản lý dự án, có thể sửa dữ liệu'),
    ('analyst', 40, 'Phân tích viên, chỉ xem và xuất báo cáo'),
    ('compliance', 50, 'Kiểm soát tuân thủ, xem audit log'),
    ('viewer', 60, 'Chỉ xem dashboard tổng quan')
ON CONFLICT (name) DO NOTHING;

-- 2. Seed Permissions
INSERT INTO permissions (resource, action, description) VALUES
    ('asset', 'create', 'Thêm mới tài sản'),
    ('asset', 'read', 'Xem thông tin chi tiết tài sản'),
    ('asset', 'update', 'Cập nhật tài sản'),
    ('asset', 'delete', 'Xóa tài sản (soft delete)'),
    ('client', 'create', 'Thêm mới khách hàng'),
    ('client', 'read', 'Xem hồ sơ chi tiết khách hàng'),
    ('client', 'update', 'Cập nhật hồ sơ khách hàng'),
    ('client', 'delete', 'Xóa hồ sơ khách hàng'),
    ('report', 'create', 'Tạo báo cáo mới'),
    ('report', 'read', 'Xem danh mục báo cáo'),
    ('report', 'update', 'Cập nhật danh mục báo cáo'),
    ('report', 'delete', 'Xóa báo cáo'),
    ('report', 'export', 'Xuất bản & tải báo cáo'),
    ('risk', 'read', 'Xem rủi ro & treasury'),
    ('risk', 'update', 'Thiết lập tham số rủi ro'),
    ('risk', 'simulate', 'Chạy mô phỏng Stress-test'),
    ('vault', 'upload', 'Tải tài liệu lên két sắt'),
    ('vault', 'download', 'Tải tài liệu từ két về máy'),
    ('vault', 'delete', 'Xóa tài liệu khỏi hệ thống'),
    ('transaction', 'create', 'Tạo giao dịch thu chi mới'),
    ('transaction', 'read', 'Xem lịch sử giao dịch'),
    ('transaction', 'update', 'Sửa đổi chứng từ giao dịch'),
    ('transaction', 'approve', 'Phê duyệt giao dịch tài chính'),
    ('candidate', 'read', 'Xem danh sách hồ sơ ứng viên'),
    ('candidate', 'approve', 'Phê duyệt ứng viên gia nhập'),
    ('candidate', 'reject', 'Từ chối hồ sơ ứng viên'),
    ('audit', 'read', 'Truy xuất nhật ký hệ thống (Audit logs)')
ON CONFLICT (resource, action) DO NOTHING;

-- 3. Gán permissions cho roles (admin có tất cả, các role khác có subset)
-- Admin permissions (all)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id 
FROM roles r, permissions p
WHERE r.name = 'admin'
ON CONFLICT DO NOTHING;

-- HR permissions (candidates & user viewer)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id 
FROM roles r, permissions p
WHERE r.name = 'hr' AND (p.resource = 'candidate' OR (p.resource = 'client' AND p.action = 'read'))
ON CONFLICT DO NOTHING;

-- Project Manager permissions (asset read/update/create, client read/update, report, transaction read/create, risk read)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id 
FROM roles r, permissions p
WHERE r.name = 'project_manager' AND (
    (p.resource = 'asset' AND p.action IN ('read', 'create', 'update')) OR
    (p.resource = 'client' AND p.action IN ('read', 'update')) OR
    (p.resource = 'report' AND p.action IN ('read', 'export')) OR
    (p.resource = 'risk' AND p.action = 'read') OR
    (p.resource = 'transaction' AND p.action IN ('read', 'create'))
)
ON CONFLICT DO NOTHING;

-- Analyst permissions (asset read, client read, report read, risk read)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id 
FROM roles r, permissions p
WHERE r.name = 'analyst' AND (
    (p.resource = 'asset' AND p.action = 'read') OR
    (p.resource = 'client' AND p.action = 'read') OR
    (p.resource = 'report' AND p.action = 'read') OR
    (p.resource = 'risk' AND p.action = 'read')
)
ON CONFLICT DO NOTHING;

-- Compliance permissions (audit read, asset read, client read, transaction read)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id 
FROM roles r, permissions p
WHERE r.name = 'compliance' AND (
    p.resource = 'audit' OR
    (p.resource = 'asset' AND p.action = 'read') OR
    (p.resource = 'client' AND p.action = 'read') OR
    (p.resource = 'transaction' AND p.action = 'read')
)
ON CONFLICT DO NOTHING;

-- Viewer permissions (dashboard/asset/client overview)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id 
FROM roles r, permissions p
WHERE r.name = 'viewer' AND (
    (p.resource = 'asset' AND p.action = 'read') OR
    (p.resource = 'client' AND p.action = 'read')
)
ON CONFLICT DO NOTHING;
