import { fileClassroom } from '../../lib/fileClassroom.js';
import { bytesToHex } from '../../lib/auth.js';

export async function onRequestPost({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const classroom = await fileClassroom(request, env);
  if (!classroom) {
    return Response.json({ error: 'Authentication required. Please sign in.' }, { status: 401, headers });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const clientFileId = formData.get('id') || `f_${crypto.randomUUID()}`;

    if (!file || typeof file.arrayBuffer !== 'function') {
      return Response.json({ error: 'Valid file attachment is required.' }, { status: 400, headers });
    }

    if (file.size > 25 * 1024 * 1024) {
      return Response.json({ error: 'File exceeds maximum allowed size (25 MB).' }, { status: 400, headers });
    }

    const arrayBuffer = await file.arrayBuffer();
    const digestBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    const sha256 = bytesToHex(new Uint8Array(digestBuffer));
    const storageKey = `attachments/${classroom.id}/${sha256}-${file.name}`;
    const contentType = file.type || 'application/octet-stream';
    const now = new Date().toISOString();

    // Store in Cloudflare R2 if binding is available
    if (env.FILES && typeof env.FILES.put === 'function') {
      await env.FILES.put(storageKey, arrayBuffer, {
        httpMetadata: { contentType }
      });
    }

    // Store metadata in D1 (and store blob in D1 if R2 is not yet attached)
    const chunkSize = 512 * 1024;
    const chunked = !env.FILES && file.size > chunkSize;
    const blobToStore = !env.FILES && !chunked ? arrayBuffer : null;

    const insertFile = env.DB.prepare(
      `INSERT INTO file_attachments
       (id, classroom_id, name, size, type, sha256, storage_key, file_blob, uploaded_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`
    ).bind(
      clientFileId,
      classroom.id,
      file.name,
      file.size,
      contentType,
      sha256,
      storageKey,
      blobToStore,
      now
    );
    const statements = [insertFile];
    if (chunked) {
      for (let offset = 0; offset < file.size; offset += chunkSize) {
        const bytes = arrayBuffer.slice(offset, offset + chunkSize);
        statements.push(env.DB.prepare(
          'INSERT OR IGNORE INTO file_attachment_chunks (file_id, part, content) SELECT id, ?, ? FROM file_attachments WHERE id = ? AND classroom_id = ? AND sha256 = ?'
        ).bind(offset / chunkSize, bytes, clientFileId, classroom.id, sha256));
      }
    }
    await env.DB.batch(statements);

    const stored = await env.DB.prepare('SELECT id FROM file_attachments WHERE id = ? AND classroom_id = ? AND sha256 = ?').bind(clientFileId, classroom.id, sha256).first();
    if (!stored) return Response.json({ error: 'This file identifier is already in use.' }, { status: 409, headers });

    return Response.json({
      id: clientFileId,
      name: file.name,
      size: file.size,
      type: contentType,
      sha256,
      addedAt: now
    }, { status: 201, headers });
  } catch (error) {
    return Response.json({ error: 'Failed to upload attachment.' }, { status: 500, headers });
  }
}
