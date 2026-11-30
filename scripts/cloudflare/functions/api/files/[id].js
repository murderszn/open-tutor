export async function onRequestGet({ request, env, params }) {
  const fileId = params?.id;
  if (!fileId) {
    return new Response('File ID required', { status: 400 });
  }

  try {
    const record = await env.DB.prepare(
      'SELECT name, size, type, sha256, storage_key, file_blob FROM file_attachments WHERE id = ? OR sha256 = ? LIMIT 1'
    ).bind(fileId, fileId).first();

    if (!record) {
      return new Response('File not found', { status: 404 });
    }

    const headers = {
      'Content-Type': record.type || 'application/octet-stream',
      'Content-Disposition': `inline; filename="${encodeURIComponent(record.name)}"`,
      'Cache-Control': 'public, max-age=31536000, immutable',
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
      return new Response(record.file_blob, { headers });
    }

    return new Response('File content unavailable', { status: 404 });
  } catch (error) {
    return new Response('Failed to retrieve file', { status: 500 });
  }
}
