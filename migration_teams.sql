-- SQL Migration: Add Team Structures to Asset Hub
-- Target Database: PostgreSQL / TypeORM

-- 1. Create teams table
CREATE TABLE IF NOT EXISTS teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    department VARCHAR(100),
    team_lead_id UUID,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Create team_members table
CREATE TABLE IF NOT EXISTS team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    staff_id UUID NOT NULL,
    joined_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(team_id, staff_id)
);

-- 3. Update staff table
ALTER TABLE staff ADD COLUMN IF NOT EXISTS is_team_lead BOOLEAN DEFAULT FALSE;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE SET NULL;

-- 4. Add foreign keys and constraints safely
ALTER TABLE teams ADD CONSTRAINT fk_team_lead FOREIGN KEY (team_lead_id) REFERENCES staff(id) ON DELETE SET NULL;
ALTER TABLE team_members ADD CONSTRAINT fk_team_member_staff FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE;

-- 5. Indexes for fast retrieval
CREATE INDEX IF NOT EXISTS idx_staff_team_id ON staff(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_team_id ON team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_staff_id ON team_members(staff_id);
