-- Migration 0005: Curriculum Proposals & Suggested PRs
UPDATE backend_metadata SET value = '5' WHERE key = 'schema_version';

CREATE TABLE IF NOT EXISTS curriculum_proposals (
  id TEXT PRIMARY KEY,
  school_id TEXT,
  join_code TEXT,
  assignment_id TEXT NOT NULL,
  assignment_path TEXT NOT NULL,
  title TEXT NOT NULL,
  proposed_by TEXT NOT NULL,
  original_content TEXT,
  proposed_content TEXT NOT NULL,
  summary TEXT,
  status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_proposals_school ON curriculum_proposals (school_id);
CREATE INDEX IF NOT EXISTS idx_proposals_join_code ON curriculum_proposals (join_code);
CREATE INDEX IF NOT EXISTS idx_proposals_assignment ON curriculum_proposals (assignment_id);
