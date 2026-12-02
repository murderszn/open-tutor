import { fileClassroom } from '../../lib/fileClassroom.js';

export async function onRequestGet({ request, env, params }) {
  const fileId = params?.id;
  if (!fileId) {
    return new Response('File ID required', { status: 400 });
  }

  try {
    const classroom = await fileClassroom(request, env);
    if (!classroom) return new Response('Join your classroom to open this file.', { status: 401 });
    const record = await env.DB.prepare(
      'SELECT id, name, size, type, sha256, storage_key, file_blob FROM file_attachments WHERE classroom_id = ? AND (id = ? OR sha256 = ?) LIMIT 1'
    ).bind(classroom.id, fileId, fileId).first();

    if (!record) {
      return new Response('File not found', { status: 404 });
    }

    const headers = {
      'Content-Type': record.type || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(record.name)}"`,
      'Cache-Control': 'private, no-store',
    };

    // If R2 binding is available, stream from R2
    if (env.FILES && typeof env.FILES.get === 'function') {
      const r2Object = await env.FILES.get(record.storage_key);
      if (r2Object) {
        return new Response(r2Object.body, { headers });
      }
    }

    // Fall back to BLOB stored in D1
    if (record.file_blob) {
      return new Response(new Uint8Array(record.file_blob), { headers });
    }

    const { results } = await env.DB.prepare('SELECT content FROM file_attachment_chunks WHERE file_id = ? ORDER BY part').bind(record.id).all();
    const blob = new Blob(results.map(row => new Uint8Array(row.content)));
    if (results.length && blob.size === record.size) return new Response(blob, { headers });
    return new Response('File content unavailable', { status: 404 });
  } catch (error) {
    return new Response('Failed to retrieve file', { status: 500 });
  }
}
