const names = new Set(['page_view', 'task_start', 'task_complete', 'task_error', 'export']);
const reasons = new Set(['invalid_input', 'processing_error', 'export_error', 'storage_error', 'other']);
// Aggregate measurement: transient rate-limit state only, never written to D1.
const visitors = new Map();
const limitWindow = 60_000;
let sweptAt = 0;

export async function events(request, env) {
  const reply = (status, headers = {}) => new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
  if (request.method !== 'POST') return reply(405, { Allow: 'POST' });
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return reply(403);
  const now = Date.now();
  if (now - sweptAt >= limitWindow) {
    for (const [key, entry] of visitors) if (entry.until <= now) visitors.delete(key);
    sweptAt = now;
  }
  const key = (request.headers.get('x-shipsite-qa-visit') || request.headers.get('CF-Connecting-IP') || 'local').slice(0, 128);
  let entry = visitors.get(key);
  if (!entry || entry.until <= now) {
    if (!entry && visitors.size >= 4096) return reply(429);
    visitors.set(key, entry = { until: now + limitWindow, count: 0 });
  }
  if (++entry.count > 90) return reply(429, { 'Retry-After': String(Math.ceil((entry.until - now) / 1000)) });

  let data;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply(400);
    const decoder = new TextDecoder();
    let body = '', size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if ((size += value.byteLength) > 2048) { await reader.cancel(); return reply(413); }
      body += decoder.decode(value, { stream: true });
    }
    data = JSON.parse(body + decoder.decode());
  } catch { return reply(400); }
  if (!names.has(data?.name) || typeof data.path !== 'string' || !/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(data.path) || data.path.length > 160) return reply(400);
  const props = {};
  if (data.props?.probe === 1 || request.headers.get('x-shipsite-probe') === '1') props.probe = 1;
  if (data.name === 'task_start' && data.props?.retry === true) props.retry = true;
  if (data.name === 'task_error' && reasons.has(data.props?.reason)) props.reason = data.props.reason;
  if (data.name === 'export' && data.props?.format === 'html') props.format = 'html';
  if (!env.DB) return reply(503);
  const id = 'evt_' + Array.from(crypto.getRandomValues(new Uint8Array(8)), byte => byte.toString(16).padStart(2, '0')).join('');
  try {
    await env.DB.prepare('INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, data.name, data.path, JSON.stringify(props), new Date(now).toISOString(), null).run();
  } catch { return reply(503); }
  return reply(204);
}
