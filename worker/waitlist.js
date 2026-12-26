/* PawLevel English — waitlist + feedback Worker (free Cloudflare tier).
   WIRED, NOT ACTIVE until Ct deploys it and sets WORKER_ENDPOINT in docs/index.html.
   Storage (pick one, both optional bindings):
     - D1: bind as DB, table: CREATE TABLE submissions(id INTEGER PRIMARY KEY, type TEXT, email TEXT, level TEXT, text TEXT, rating INTEGER, created_at TEXT);
     - KV: bind as WAITLIST_KV.
   No secrets in this file. Optional var: ALLOWED_ORIGIN=https://ngct1112.github.io */
const RATE = new Map();
function cors(origin, env) {
  const allowed = env.ALLOWED_ORIGIN || '*';
  return { 'Access-Control-Allow-Origin': allowed === '*' ? '*' : (origin === allowed ? origin : allowed),
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Content-Type': 'application/json' };
}
function validate(body) {
  if (!body || typeof body !== 'object') return { error: 'bad_json' };
  if (body.type === 'waitlist') {
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) return { error: 'invalid_email' };
    return { payload: { type: 'waitlist', email, level: String(body.level || '').slice(0, 60), text: '', rating: 0 } };
  }
  if (body.type === 'feedback' || body.type === 'survey') {
    const text = String(body.text || '').trim();
    if (text.length < 3) return { error: 'too_short' };
    return { payload: { type: body.type, email: '', level: '', text: text.slice(0, 2000), rating: Math.max(0, Math.min(5, parseInt(body.rating || 0, 10) || 0)) } };
  }
  return { error: 'unknown_type' };
}
export default {
  async fetch(request, env) {
    const headers = cors(request.headers.get('Origin') || '', env);
    if (request.method === 'OPTIONS') return new Response(null, { headers });
    const url = new URL(request.url);
    if (url.pathname === '/health') return new Response(JSON.stringify({ ok: true, service: 'pawlevel-waitlist', storage: env.DB ? 'd1' : env.WAITLIST_KV ? 'kv' : 'none' }), { headers });
    if (url.pathname !== '/submit' || request.method !== 'POST') return new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers });
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const now = Date.now(), hits = (RATE.get(ip) || []).filter(t => now - t < 3600000);
    if (hits.length >= 20) return new Response(JSON.stringify({ error: 'rate_limited' }), { status: 429, headers });
    hits.push(now); RATE.set(ip, hits);
    const raw = await request.text();
    if (raw.length > 8000) return new Response(JSON.stringify({ error: 'too_large' }), { status: 413, headers });
    let body; try { body = JSON.parse(raw); } catch { return new Response(JSON.stringify({ error: 'bad_json' }), { status: 400, headers }); }
    const v = validate(body);
    if (v.error) return new Response(JSON.stringify({ error: v.error }), { status: 400, headers });
    const p = v.payload, created = new Date().toISOString();
    try {
      if (env.DB) await env.DB.prepare('INSERT INTO submissions(type,email,level,text,rating,created_at) VALUES(?,?,?,?,?,?)').bind(p.type, p.email, p.level, p.text, p.rating, created).run();
      else if (env.WAITLIST_KV) await env.WAITLIST_KV.put(p.type + ':' + created + ':' + Math.random().toString(36).slice(2, 8), JSON.stringify({ ...p, created }));
      else return new Response(JSON.stringify({ error: 'storage_not_configured', message: 'Bind D1 as DB or KV as WAITLIST_KV.' }), { status: 503, headers });
    } catch (e) { return new Response(JSON.stringify({ error: 'storage_failed' }), { status: 502, headers }); }
    return new Response(JSON.stringify({ ok: true, stored: true, type: p.type }), { headers });
  }
};
