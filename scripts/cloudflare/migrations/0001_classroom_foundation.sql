-- Empty application tables. Never seed real learner records or local PINs.
CREATE TABLE backend_metadata (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);
INSERT INTO backend_metadata (key, value) VALUES ('schema_version', '1');

-- auth_subject will come from a verified identity provider, not Web3Forms.
CREATE TABLE accounts (
  id TEXT PRIMARY KEY NOT NULL,
  auth_subject TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE classrooms (
  id TEXT PRIMARY KEY NOT NULL,
  owner_id TEXT NOT NULL REFERENCES accounts(id),
  title TEXT NOT NULL,
  settings_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(settings_json) AND json_type(settings_json) = 'object'),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX classrooms_owner ON classrooms(owner_id);

CREATE TABLE learners (
  id TEXT PRIMARY KEY NOT NULL,
  classroom_id TEXT NOT NULL REFERENCES classrooms(id),
  nickname TEXT NOT NULL CHECK (length(trim(nickname)) > 0),
  grade TEXT NOT NULL CHECK (grade IN ('K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12')),
  preferences_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(preferences_json) AND json_type(preferences_json) = 'object'),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (classroom_id, id),
  UNIQUE (classroom_id, nickname COLLATE NOCASE)
);

CREATE TABLE tasks (
  id TEXT PRIMARY KEY NOT NULL,
  classroom_id TEXT NOT NULL REFERENCES classrooms(id),
  learner_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content_path TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Submitted', 'Completed', 'Blocked')),
  details_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(details_json) AND json_type(details_json) = 'object'),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (classroom_id, learner_id) REFERENCES learners(classroom_id, id),
  UNIQUE (classroom_id, id, learner_id)
);
CREATE INDEX tasks_learner ON tasks(classroom_id, learner_id);

CREATE TABLE submissions (
  id TEXT PRIMARY KEY NOT NULL,
  classroom_id TEXT NOT NULL REFERENCES classrooms(id),
  task_id TEXT NOT NULL,
  learner_id TEXT NOT NULL,
  work_text TEXT NOT NULL DEFAULT '',
  attachments_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(attachments_json) AND json_type(attachments_json) = 'array'),
  review_json TEXT CHECK (review_json IS NULL OR (json_valid(review_json) AND json_type(review_json) = 'object')),
  submitted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (classroom_id, task_id, learner_id) REFERENCES tasks(classroom_id, id, learner_id)
);
CREATE INDEX submissions_task ON submissions(classroom_id, task_id, submitted_at);
