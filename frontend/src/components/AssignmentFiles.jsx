import { useRef, useState } from 'react';
import { useClassroom } from '../state/Classroom.jsx';
import { newId } from '../state/model.js';
import { MAX_FILE_BYTES, MAX_TASK_FILES, readableFileSize } from '../lib/attachmentMetadata.js';
import { deleteLocalFiles, fileDigest, readLocalFile, saveLocalFile } from '../lib/fileStorage.js';
import { Button, Card } from './AppUI.jsx';
import '../styles/assignment-files.css';

export function AttachmentList({ files = [], onRemove, disabled = false }) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  async function download(file) {
    setBusy(file.id); setError('');
    try {
      const blob = await readLocalFile(file);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = file.name; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { setError(e.message); }
    finally { setBusy(''); }
  }
  if (!files.length) return null;
  return <div className="page-stack attachment-list"><ul>{files.map(file => <li key={file.id}><div className="attachment-name"><strong>{file.name}</strong><small>{readableFileSize(file.size)}</small></div><div className="button-row"><Button type="button" variant="secondary" disabled={busy === file.id} onClick={() => download(file)} aria-label={`Download ${file.name}`}>{busy === file.id ? 'Opening…' : 'Download'}</Button>{onRemove && <Button type="button" variant="ghost" disabled={disabled} onClick={() => onRemove(file)} aria-label={`Remove ${file.name}`}>Remove</Button>}</div></li>)}</ul>{error && <p className="notice" role="alert">{error}</p>}</div>;
}

export default function AssignmentFiles({ task }) {
  const { data, dispatch } = useClassroom();
  const files = data.attachments?.[task.id] || [];
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const input = useRef(null);
  async function upload(selected) {
    const picked = [...(selected || [])];
    if (!picked.length || busy) return;
    setMessage(''); setError('');
    if (files.length + picked.length > MAX_TASK_FILES) { setError('Choose up to 8 files for this assignment turn.'); if (input.current) input.current.value = ''; return; }
    if (picked.some(file => file.size > MAX_FILE_BYTES)) { setError('Each file must be no larger than 10 MB.'); if (input.current) input.current.value = ''; return; }
    setBusy(true);
    let added = 0;
    try {
      for (const file of picked) {
        const metadata = { id:`file-${newId()}`, name:file.name, type:file.type || 'application/octet-stream', size:file.size, addedAt:new Date().toISOString(), sha256:await fileDigest(file) };
        await saveLocalFile(metadata, file);
        if (!dispatch({ type:'attach-file', id:task.id, file:metadata })) {
          await deleteLocalFiles([metadata.id]);
          throw new Error('This file could not be added to the assignment. Your existing files were kept; check the classroom storage message and retry.');
        }
        added++;
      }
    } catch (e) { setError(e.message); }
    finally {
      setBusy(false);
      if (added) setMessage(`${added} file${added === 1 ? '' : 's'} saved with this assignment. Turn in your work when ready.`);
      if (input.current) input.current.value = '';
    }
  }
  return <Card as="section" className="page-stack assignment-files"><div className="panel-heading"><div><h2>Assignment files</h2><p className="muted">Attach photos, documents, code, or other work. Files upload with your classroom edits when connected.</p></div><span className="muted">{files.length} / {MAX_TASK_FILES} files</span></div><div className="file-drop-zone" onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); upload(event.dataTransfer.files); }}><Button type="button" variant="secondary" disabled={busy || files.length >= MAX_TASK_FILES} onClick={() => input.current?.click()}>{busy ? 'Saving files…' : 'Upload assignment files'}</Button><input ref={input} hidden type="file" multiple aria-label="Upload assignment files" onChange={event => upload(event.target.files)} /><p className="muted">Or drop files here · Up to 10 MB each · 100 MB across the classroom</p></div><AttachmentList files={files} disabled={busy} onRemove={file => { if (dispatch({ type:'detach-file', id:task.id, fileId:file.id })) { setMessage('Removed from this draft. Earlier submissions keep their attached files.'); setError(''); } }} />{message && <p className="notice success" role="status">{message}</p>}{error && <p className="notice" role="alert">{error}</p>}<p className="muted">Each submission keeps its own file list. Classroom backups include the files and written work.</p></Card>;
}
