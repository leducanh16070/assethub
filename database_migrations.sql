-- ====================================================================
-- Asset Hub - Database Schema Migrations (UUID-Based)
-- Step 1: Thiết kế database schema với UUID và các bảng quan hệ
-- clients, representatives, major_shareholders, assets, asset_owners,
-- ownership_network, decision_making, staff, project_assignments, projects
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Bảng khách hàng (cá nhân/tổ chức)
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    type VARCHAR(20) NOT NULL, -- individual, organization, family_office, trust, fund
    tax_code VARCHAR(50),
    email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    industry VARCHAR(100),
    notes TEXT,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);

-- Bảng người đại diện (pháp nhân, chức to)
CREATE TABLE IF NOT EXISTS representatives (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    position VARCHAR(100), -- Chủ tịch, CEO, Giám đốc, Đại diện pháp luật
    id_number VARCHAR(50), -- CMND/CCCD
    id_issue_date DATE,
    id_issue_place VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(255),
    is_legal_representative BOOLEAN DEFAULT FALSE,
    is_primary_decision_maker BOOLEAN DEFAULT FALSE,
    signature_file_url TEXT,
    start_date DATE,
    end_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Bảng cổ đông lớn (>5%)
CREATE TABLE IF NOT EXISTS major_shareholders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    shareholder_name VARCHAR(255) NOT NULL,
    shareholder_type VARCHAR(20), -- individual, organization
    ownership_percentage DECIMAL(5,2) NOT NULL, -- % sở hữu
    invested_amount DECIMAL(20,2),
    relationship_note TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Bảng tài sản
CREATE TABLE IF NOT EXISTS assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_code VARCHAR(20) UNIQUE NOT NULL,
    asset_name VARCHAR(255) NOT NULL,
    asset_type VARCHAR(50) NOT NULL, -- real_estate, equity, bond, cash, infrastructure, other
    value DECIMAL(20,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'VND',
    acquisition_date DATE,
    acquisition_value DECIMAL(20,2),
    current_value DECIMAL(20,2),
    location TEXT,
    description TEXT,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Bảng chủ sở hữu tài sản (có thể là client hoặc tổ chức khác)
CREATE TABLE IF NOT EXISTS asset_owners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_id UUID REFERENCES assets(id) ON DELETE CASCADE,
    owner_type VARCHAR(20) NOT NULL, -- client, company, individual, fund
    owner_id UUID NOT NULL, -- có thể là client_id hoặc external_id
    owner_name VARCHAR(255),
    ownership_percentage DECIMAL(5,2) DEFAULT 100,
    is_primary BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Bảng cấu trúc sở hữu (mạng lưới ảnh hưởng giữa các công ty/cá nhân)
CREATE TABLE IF NOT EXISTS ownership_network (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parent_entity_id UUID NOT NULL, -- client_id hoặc asset_id
    parent_entity_type VARCHAR(20), -- client, asset
    child_entity_id UUID NOT NULL,
    child_entity_type VARCHAR(20),
    ownership_percentage DECIMAL(5,2),
    relationship_type VARCHAR(50), -- owns, invests, controls, influences
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT chk_diff_entities CHECK (parent_entity_id <> child_entity_id)
);

-- Bảng cấu trúc ra quyết định
CREATE TABLE IF NOT EXISTS decision_making (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    structure_type VARCHAR(50), -- individual, board, committee, family
    primary_decision_maker_id UUID REFERENCES representatives(id),
    secondary_decision_maker_id UUID REFERENCES representatives(id),
    approval_limit DECIMAL(20,2), -- hạn mức phê duyệt tối đa
    requires_board_approval BOOLEAN DEFAULT FALSE,
    requires_shareholder_approval BOOLEAN DEFAULT FALSE,
    voting_threshold DECIMAL(5,2), -- ngưỡng biểu quyết (%)
    notes TEXT,
    effective_date DATE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Bảng nhân sự (staff)
CREATE TABLE IF NOT EXISTS staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    staff_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50), -- admin, hr, project_manager, analyst, compliance, viewer
    department VARCHAR(100),
    position VARCHAR(100),
    base_commission DECIMAL(20,2) DEFAULT 0,
    join_date DATE,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Bảng phân công nhân sự vào dự án
CREATE TABLE IF NOT EXISTS project_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    staff_id UUID REFERENCES staff(id) ON DELETE CASCADE,
    project_id UUID NOT NULL, -- có thể tham chiếu đến bảng projects (nếu có)
    role_in_project VARCHAR(50), -- manager, analyst, supporter
    assigned_at TIMESTAMP DEFAULT NOW(),
    assigned_by UUID REFERENCES staff(id)
);

-- Bảng projects (nếu chưa có)
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_code VARCHAR(20) UNIQUE NOT NULL,
    project_name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'active',
    start_date DATE,
    end_date DATE,
    budget DECIMAL(20,2),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_clients_code ON clients(client_code);
CREATE INDEX IF NOT EXISTS idx_clients_type ON clients(type);
CREATE INDEX IF NOT EXISTS idx_assets_code ON assets(asset_code);
CREATE INDEX IF NOT EXISTS idx_asset_owners_asset ON asset_owners(asset_id);
CREATE INDEX IF NOT EXISTS idx_ownership_network_parent ON ownership_network(parent_entity_id);
CREATE INDEX IF NOT EXISTS idx_ownership_network_child ON ownership_network(child_entity_id);
CREATE INDEX IF NOT EXISTS idx_decision_making_client ON decision_making(client_id);
CREATE INDEX IF NOT EXISTS idx_representatives_client ON representatives(client_id);
CREATE INDEX IF NOT EXISTS idx_staff_email ON staff(email);
CREATE INDEX IF NOT EXISTS idx_project_assignments_staff ON project_assignments(staff_id);

-- Nâng cấp và đồng bộ hóa phân công dự án với lịch sử & bàn giao
ALTER TABLE projects ADD COLUMN IF NOT EXISTS handover_to_team TEXT DEFAULT NULL;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS handover_to_partner_id UUID DEFAULT NULL;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS handover_note TEXT DEFAULT NULL;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS handover_at TIMESTAMP DEFAULT NULL;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS handover_by UUID DEFAULT NULL;

CREATE TABLE IF NOT EXISTS project_assignment_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    staff_id UUID REFERENCES staff(id) ON DELETE CASCADE NULL,
    partner_id UUID DEFAULT NULL, -- UUID đối tác liên đới (nếu có)
    action VARCHAR(50) NOT NULL, -- ADD, REMOVE, UPDATE_ROLE, HANDOVER
    previous_role VARCHAR(50) DEFAULT NULL,
    new_role VARCHAR(50) DEFAULT NULL,
    reason TEXT NOT NULL,
    changed_by UUID REFERENCES staff(id) ON DELETE SET NULL NULL,
    changed_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_assignment_history_proj ON project_assignment_history(project_id);

