// This route reads schema metadata only. Classroom records require authenticated
// APIs and are intentionally not exposed by the starter backend.
export async function onRequest({ request, env }) {
  const headers = {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  if (!['GET', 'HEAD'].includes(request.method)) {
    return Response.json({ error: 'Method not allowed' }, {
      status: 405, headers: { ...headers, Allow: 'GET, HEAD' },
    });
  }
  let ready = false;
  let schemaVersion;
  try {
    const row = await env.DB.prepare(
      "SELECT value FROM backend_metadata WHERE key = 'schema_version'",
    ).first();
    const parsed = parseInt(row?.value, 10);
    if (!isNaN(parsed) && parsed >= 1) {
      ready = true;
      schemaVersion = parsed;
    }
  } catch {
    // Do not expose database errors, identifiers, or credentials publicly.
  }
  const status = ready ? 200 : 503;
  if (request.method === 'HEAD') return new Response(null, { status, headers });
  return Response.json({
    status: ready ? 'ok' : 'unavailable',
    database: ready ? 'connected' : 'unavailable',
    ...(ready ? { schemaVersion } : {}),
  }, { status, headers });
}
