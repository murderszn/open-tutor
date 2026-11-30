-- Migration 0002: Educator Authentication, Lossless Classroom Sync, and Attachments

-- Update schema version
UPDATE backend_metadata SET value = '2' WHERE key = 'schema_version';

-- 1. Extend accounts table to support password-based educator sign-in
ALTER TABLE accounts ADD COLUMN email TEXT;
ALTER TABLE accounts ADD COLUMN password_hash TEXT;
ALTER TABLE accounts ADD COLUMN display_name TEXT DEFAULT '';
ALTER TABLE accounts ADD COLUMN role TEXT DEFAULT 'educator';
CREATE UNIQUE INDEX IF NOT EXISTS idx_accounts_email ON accounts(email COLLATE NOCASE);

-- 2. Add document_json and version to classrooms for 1:1 atomic sync with frontend validateClassroom
ALTER TABLE classrooms ADD COLUMN document_json TEXT;
ALTER TABLE classrooms ADD COLUMN version INTEGER DEFAULT 1;

-- 3. File attachments table supporting both Cloudflare R2 and D1 BLOB fallback
CREATE TABLE IF NOT EXISTS file_attachments (
  id TEXT PRIMARY KEY NOT NULL,
  classroom_id TEXT NOT NULL REFERENCES classrooms(id),
  name TEXT NOT NULL,
  size INTEGER NOT NULL,
  type TEXT NOT NULL DEFAULT 'application/octet-stream',
  sha256 TEXT NOT NULL,
  storage_key TEXT NOT NULL,
  file_blob BLOB,
  uploaded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_files_classroom ON file_attachments(classroom_id);
