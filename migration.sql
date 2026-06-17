-- SQL Migration: Internal Chat Attachment Upgrade
-- Create tables for internal chat and message attachments

-- 1. Table for Messages (if not already created)
CREATE TABLE IF NOT EXISTS chat_messages (
    id VARCHAR(100) PRIMARY KEY,
    conversation_id VARCHAR(255) NOT NULL,
    sender_id VARCHAR(100) NOT NULL,
    sender_name VARCHAR(100) NOT NULL,
    sender_email VARCHAR(100) NOT NULL,
    content TEXT,
    timestamp VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for speedy chat history lookups
CREATE INDEX IF NOT EXISTS idx_chat_messages_convo ON chat_messages(conversation_id);

-- 2. Table for Message Attachments
CREATE TABLE IF NOT EXISTS message_attachments (
    id VARCHAR(100) PRIMARY KEY,
    message_id VARCHAR(100) REFERENCES chat_messages(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL, -- Storage file path or serving URL (e.g. /api/chat/files/...)
    file_size BIGINT,
    mime_type VARCHAR(100), -- image/png, application/pdf, etc.
    file_type VARCHAR(50), -- image, document, other
    thumbnail_url TEXT, -- thumbnail for image resized with sharp
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for attachment message lookup
CREATE INDEX IF NOT EXISTS idx_message_attachments_msg ON message_attachments(message_id);

-- SQL Migration: Add Team Lead / Relationship Manager relation on clients
ALTER TABLE clients ADD COLUMN IF NOT EXISTS relationship_manager_id VARCHAR(100);

-- Bảng cấu hình hoa hồng cho từng đối tác
CREATE TABLE IF NOT EXISTS partner_commission_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    partner_id UUID,
    commission_type VARCHAR(20) NOT NULL, -- percentage_aum, percentage_profit, fixed_amount
    rate DECIMAL(10,2), -- % nếu là percentage
    fixed_amount DECIMAL(20,2), -- số tiền cố định nếu là fixed
    currency VARCHAR(3) DEFAULT 'VND',
    effective_from DATE NOT NULL,
    effective_to DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Bảng ghi nhận hoa hồng theo kỳ
CREATE TABLE IF NOT EXISTS partner_commissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    partner_id UUID,
    period_month INT, -- tháng (1-12)
    period_year INT,
    total_aum DECIMAL(20,2), -- tổng AUM từ khách hàng do đối tác giới thiệu
    total_profit DECIMAL(20,2), -- tổng lợi nhuận từ khách hàng do đối tác giới thiệu
    commission_amount DECIMAL(20,2) NOT NULL, -- số tiền hoa hồng được tính
    currency VARCHAR(3) DEFAULT 'VND',
    status VARCHAR(20) DEFAULT 'pending', -- pending, paid, cancelled
    paid_at TIMESTAMP,
    paid_by UUID,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Bảng liên kết khách hàng với đối tác giới thiệu (nếu chưa có)
ALTER TABLE clients ADD COLUMN IF NOT EXISTS referring_partner_id UUID NULL;

