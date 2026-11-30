-- Migration 0003: Classroom Join Code for Cross-Device Learner & Multi-Computer Sync

-- Update schema version
UPDATE backend_metadata SET value = '3' WHERE key = 'schema_version';

-- Add join_code column to classrooms table
ALTER TABLE classrooms ADD COLUMN join_code TEXT;
CREATE INDEX IF NOT EXISTS idx_classrooms_join_code ON classrooms(join_code);
