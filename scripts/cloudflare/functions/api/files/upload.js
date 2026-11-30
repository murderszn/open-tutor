import { authenticateRequest, bytesToHex } from '../../lib/auth.js';

export async function onRequestPost({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const account = await authenticateRequest(request, env);
  if (!account) {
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
    const storageKey = `attachments/${account.id}/${sha256}-${file.name}`;
    const contentType = file.type || 'application/octet-stream';
    const now = new Date().toISOString();

    // Store in Cloudflare R2 if binding is available
    if (env.FILES && typeof env.FILES.put === 'function') {
      await env.FILES.put(storageKey, arrayBuffer, {
        httpMetadata: { contentType }
      });
    }

    // Lookup active classroom
    const classroom = await env.DB.prepare(
      'SELECT id FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1'
    ).bind(account.id).first();

    const classroomId = classroom?.id || 'cls_default';

    // Store metadata in D1 (and store blob in D1 if R2 is not yet attached)
    const blobToStore = (!env.FILES) ? arrayBuffer : null;

    await env.DB.prepare(
      `INSERT OR REPLACE INTO file_attachments 
       (id, classroom_id, name, size, type, sha256, storage_key, file_blob, uploaded_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      clientFileId,
      classroomId,
      file.name,
      file.size,
      contentType,
      sha256,
      storageKey,
      blobToStore,
      now
    ).run();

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
