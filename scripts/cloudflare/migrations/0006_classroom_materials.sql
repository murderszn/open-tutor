CREATE TABLE classroom_materials (
  classroom_id TEXT NOT NULL REFERENCES classrooms(id),
  path TEXT NOT NULL,
  body TEXT NOT NULL,
  PRIMARY KEY (classroom_id, path)
);

UPDATE backend_metadata SET value = '6' WHERE key = 'schema_version';
