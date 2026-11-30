-- Migration 0004: School-level AI Tutor Configuration (Gemini API Key & Model)

-- Update schema version
UPDATE backend_metadata SET value = '4' WHERE key = 'schema_version';

-- Add ai_config_json column to classrooms table for secure server-side storage
ALTER TABLE classrooms ADD COLUMN ai_config_json TEXT DEFAULT '{}';
