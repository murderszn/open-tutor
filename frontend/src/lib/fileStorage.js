import { classroomFiles, MAX_FILE_BYTES } from './attachmentMetadata.js';
import { getCloudScope, uploadRemoteFile, fetchRemoteFileBlob } from './api.js';

let database;
function openDatabase() {
  if (!globalThis.indexedDB) return Promise.reject(new Error('This browser cannot store assignment files. Try a browser with local storage enabled.'));
  if (!database) database = new Promise((resolve, reject) => {
    const request = indexedDB.open('opentutor.files.v1', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files', { keyPath:'id' });
    request.onsuccess = () => { const db = request.result; db.onversionchange = () => { db.close(); database = null; }; resolve(db); };
    request.onerror = () => { database = null; reject(new Error('Could not open local file storage.')); };
    request.onblocked = () => { database = null; reject(new Error('Close another OpenTutor tab before opening file storage.')); };
  });
  return database;
}

async function transaction(mode, operation) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', mode);
    let result;
    const request = operation(tx.objectStore('files'));
    if (request) request.onsuccess = () => { result = request.result; };
    tx.oncomplete = () => resolve(result);
    tx.onerror = tx.onabort = () => reject(new Error('Could not save or read the assignment file. Check this browser’s available storage.'));
  });
}

export async function fileDigest(blob) {
  const bytes = await blob.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, '0')).join('');
}

export async function saveLocalFile(metadata, blob) {
  if (!(blob instanceof Blob) || blob.size > MAX_FILE_BYTES || blob.size !== metadata.size) throw new Error('Choose a file no larger than 10 MB.');
  const existing = await transaction('readonly', store => store.get(metadata.id));
  if (existing && existing.sha256 !== metadata.sha256) throw new Error('A different saved file has this identifier. The existing file was kept.');
  await transaction('readwrite', store => store.put({ id:metadata.id, sha256:metadata.sha256, blob }));

}

// A classroom receipt covers its newly attached bytes as well as its document.
export async function uploadPendingFiles(classroom, scope) {
  for (const metadata of classroomFiles(classroom)) {
    const record = await transaction('readonly', store => store.get(metadata.id));
    if (!record || record.uploadedTo === scope) continue;
    if (getCloudScope() !== scope) throw new Error('Classroom changed during upload.');
    const saved = await uploadRemoteFile(record.blob, metadata);
    if (saved?.sha256 !== metadata.sha256 || saved.id !== metadata.id) throw new Error('Could not verify the uploaded file.');
    await transaction('readwrite', store => store.put({ ...record, uploadedTo: scope }));
  }
}

export async function readLocalFile(metadata) {
  const record = await transaction('readonly', store => store.get(metadata.id));
  if (record?.blob && record.sha256 === metadata.sha256 && record.blob.size === metadata.size) {
    return record.blob;
  }

  // If file is not present locally, attempt to fetch it from Cloudflare file storage
  if (typeof window !== 'undefined' && getCloudScope()) {
    try {
      const blob = await fetchRemoteFileBlob(metadata.gridFsId || metadata.id);
      if (blob && blob.size === metadata.size && await fileDigest(blob) === metadata.sha256) {
        // Cache locally in IndexedDB for subsequent offline use
        await transaction('readwrite', store => store.put({ id: metadata.id, sha256: metadata.sha256, blob, uploadedTo: getCloudScope() }));
        return blob;
      }
    } catch (err) {
      console.warn('[Remote File Sync] Remote download failed:', err);
    }
  }

  throw new Error(`“${metadata.name}” is missing from this browser. Restore a classroom backup that includes its files.`);
}

export async function deleteLocalFiles(ids) {
  if (!ids.length) return;
  await transaction('readwrite', store => { for (const id of ids) store.delete(id); });
}
