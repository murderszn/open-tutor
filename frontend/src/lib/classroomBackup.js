import { validateClassroom } from '../state/model.js';
import { classroomFiles, MAX_BACKUP_BYTES } from './attachmentMetadata.js';
import { fileDigest, readLocalFile, saveLocalFile } from './fileStorage.js';

async function encodeBlob(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const chunks = [];
  for (let i = 0; i < bytes.length; i += 32768) chunks.push(String.fromCharCode(...bytes.subarray(i, i + 32768)));
  return btoa(chunks.join(''));
}

export async function createClassroomBackup(data, readFile = readLocalFile) {
  data = validateClassroom(data);
  const filePayloads = [];
  for (const metadata of classroomFiles(data)) {
    const blob = await readFile(metadata);
    filePayloads.push({ id:metadata.id, base64:await encodeBlob(blob) });
  }
  const { cloudSave, lastMutationId, ...document } = data;
  return { ...document, ...(filePayloads.length ? { filePayloads } : {}) };
}

export async function parseClassroomBackup(raw) {
  if (typeof raw !== 'string' || new TextEncoder().encode(raw).byteLength > MAX_BACKUP_BYTES) throw new Error('Choose a classroom backup smaller than 150 MB.');
  const { filePayloads = [], ...classroom } = JSON.parse(raw);
  const data = validateClassroom(classroom);
  const required = new Map(classroomFiles(data).map(file => [file.id, file]));
  if (!Array.isArray(filePayloads) || filePayloads.length !== required.size) throw new Error('The backup is missing assignment files or contains unexpected file data.');
  const seen = new Set();
  const files = [];
  for (const payload of filePayloads) {
    const metadata = required.get(payload?.id);
    if (!metadata || seen.has(payload.id) || typeof payload.base64 !== 'string' || (payload.base64.length % 4 !== 0 || /[^A-Za-z0-9+/=]/.test(payload.base64) || !/^[^=]*={0,2}$/.test(payload.base64))) throw new Error('An assignment file in this backup is invalid.');
    seen.add(payload.id);
    const binary = atob(payload.base64);
    if (binary.length !== metadata.size) throw new Error(`The backup file “${metadata.name}” has an incorrect size.`);
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    const blob = new Blob([bytes], { type:metadata.type });
    if (await fileDigest(blob) !== metadata.sha256) throw new Error(`The backup file “${metadata.name}” is damaged.`);
    files.push({ metadata, blob });
  }
  return { data, files };
}

export async function restoreBackupFiles(files) {
  for (const { metadata, blob } of files) await saveLocalFile(metadata, blob);
}
