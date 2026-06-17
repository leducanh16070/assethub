-- Migration: Create staff_documents table
-- Created At: 2026-06-16T14:39:00Z
-- Target Platform: PostgreSQL (TypeORM compatible)

CREATE TABLE IF NOT EXISTS staff_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id VARCHAR(50) NOT NULL, -- FK to staff (uses character id like ASSET-M101)
    document_name VARCHAR(255) NOT NULL,
    document_type VARCHAR(50) NOT NULL CHECK (document_type IN ('cccd', 'degree', 'certificate', 'resume')),
    file_url TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    uploaded_by UUID, -- ID of the user uploading the document
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_staff_documents_staff FOREIGN KEY (staff_id) REFERENCES staff (id) ON DELETE CASCADE
);

-- Indexing for rapid lookup
CREATE INDEX IF NOT EXISTS idx_staff_documents_staff_id ON staff_documents(staff_id);
