export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_TASK_FILES = 8;
export const MAX_CLASSROOM_FILE_BYTES = 100 * 1024 * 1024;
export const MAX_BACKUP_BYTES = 150 * 1024 * 1024;

export function classroomFiles(data) {
  const files = new Map();
  for (const list of Object.values(data.attachments || {})) for (const file of list) files.set(file.id, file);
  for (const submission of Object.values(data.submissions || {})) {
    for (const file of submission.files || []) files.set(file.id, file);
    for (const turn of submission.history || []) for (const file of turn.files || []) files.set(file.id, file);
  }
  return [...files.values()];
}

export function readableFileSize(bytes) {
  return bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
