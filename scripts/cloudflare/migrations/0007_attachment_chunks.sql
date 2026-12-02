CREATE TABLE IF NOT EXISTS file_attachment_chunks (
  file_id TEXT NOT NULL REFERENCES file_attachments(id) ON DELETE CASCADE,
  part INTEGER NOT NULL,
  content BLOB NOT NULL,
  PRIMARY KEY (file_id, part)
);
UPDATE backend_metadata SET value = '7' WHERE key = 'schema_version';
