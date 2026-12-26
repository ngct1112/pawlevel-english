/* PawLevel English — Cloudflare Worker API (free tier).
   Routes: Google accounts + progress sync (worker/auth.js), waitlist/feedback
   (/submit), optional future AI writing feedback (/feedback).
   WIRED, NOT ACTIVE until Ct deploys it (worker/DEPLOY.md) and the front-end
   WORKER_ENDPOINT is set. Guest play never depends on this Worker.
   Secrets (Cloudflare secrets, pasted by owner — never in repo/chat):
     GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SESSION_SECRET,
     DEEPSEEK_API_KEY (optional, AI route only).
   Vars: APP_ORIGIN, APP_URL. Binding: DB (D1). No Premium/payment logic. */
import { handleAuth, isAuthPath, corsHeaders } from './auth.js';
const RATE = new Map(); // best-effort per-isolate limiter
function cors(request, env) {
  // CORS locked to the app origin (+ localhost for development).
  return corsHeaders(request, env);
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = cors(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { headers });
    const url = new URL(request.url);
    if (isAuthPath(url.pathname)) return handleAuth(request, env);
    if (url.pathname === '/health') return new Response(JSON.stringify({ ok: true, service: 'pawlevel-english', aiConfigured: !!env.DEEPSEEK_API_KEY, accountsConfigured: !!(env.DB && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.SESSION_SECRET), storage: env.DB ? 'd1' : env.WAITLIST_KV ? 'kv' : 'none' }), { headers });
    if (url.pathname === '/submit' && request.method === 'POST') {
      // Waitlist/feedback/survey submissions (see worker/waitlist.js for standalone version).
      const ip2 = request.headers.get('CF-Connecting-IP') || 'unknown';
      const now2 = Date.now(), hits2 = (RATE.get(ip2) || []).filter(t => now2 - t < 3600000);
      if (hits2.length >= 20) return new Response(JSON.stringify({ error: 'rate_limited' }), { status: 429, headers });
      hits2.push(now2); RATE.set(ip2, hits2);
      const raw2 = await request.text();
      if (raw2.length > 8000) return new Response(JSON.stringify({ error: 'too_large' }), { status: 413, headers });
      let b2; try { b2 = JSON.parse(raw2); } catch { return new Response(JSON.stringify({ error: 'bad_json' }), { status: 400, headers }); }
      let payload = null;
      if (b2.type === 'waitlist') { const email = String(b2.email || '').trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return new Response(JSON.stringify({ error: 'invalid_email' }), { status: 400, headers });
        payload = { type: 'waitlist', email, level: String(b2.level || '').slice(0, 60), text: '', rating: 0 }; }
      else if (b2.type === 'feedback' || b2.type === 'survey') { const text = String(b2.text || '').trim();
        if (text.length < 3) return new Response(JSON.stringify({ error: 'too_short' }), { status: 400, headers });
        payload = { type: b2.type, email: '', level: '', text: text.slice(0, 2000), rating: Math.max(0, Math.min(5, parseInt(b2.rating || 0, 10) || 0)) }; }
      else return new Response(JSON.stringify({ error: 'unknown_type' }), { status: 400, headers });
      const created = new Date().toISOString();
      try {
        if (env.DB) await env.DB.prepare('INSERT INTO submissions(type,email,level,text,rating,created_at) VALUES(?,?,?,?,?,?)').bind(payload.type, payload.email, payload.level, payload.text, payload.rating, created).run();
        else if (env.WAITLIST_KV) await env.WAITLIST_KV.put(payload.type + ':' + created + ':' + Math.random().toString(36).slice(2, 8), JSON.stringify({ ...payload, created }));
        else return new Response(JSON.stringify({ error: 'storage_not_configured' }), { status: 503, headers });
      } catch (e) { return new Response(JSON.stringify({ error: 'storage_failed' }), { status: 502, headers }); }
      return new Response(JSON.stringify({ ok: true, stored: true, type: payload.type }), { headers });
    }
    if (url.pathname !== '/feedback' || request.method !== 'POST')
      return new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers });
    if (!env.DEEPSEEK_API_KEY)
      return new Response(JSON.stringify({ error: 'ai_not_configured', message: 'Set DEEPSEEK_API_KEY as a Cloudflare secret to activate.' }), { status: 503, headers });

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const now = Date.now(), windowMs = 3600000, limit = 30;
    const hits = (RATE.get(ip) || []).filter(t => now - t < windowMs);
    if (hits.length >= limit) return new Response(JSON.stringify({ error: 'rate_limited' }), { status: 429, headers });
    hits.push(now); RATE.set(ip, hits);

    const raw = await request.text();
    if (raw.length > 12000) return new Response(JSON.stringify({ error: 'too_large' }), { status: 413, headers });
    let body; try { body = JSON.parse(raw); } catch { return new Response(JSON.stringify({ error: 'bad_json' }), { status: 400, headers }); }
    const text = String(body.text || '').slice(0, 4000);
    const level = Math.max(1, Math.min(10, parseInt(body.level || 5, 10)));
    if (!text.trim()) return new Response(JSON.stringify({ error: 'empty_text' }), { status: 400, headers });

    const prompt = `You are a kind English coach for a Hong Kong learner at quest level ${level}/10. ` +
      `Review the learner's writing. Return ONLY JSON: {"score":0-100,"corrected":"...","issues":[{"type":"grammar|vocab|tone","note":"...","zh":"Traditional Chinese note"}],"praise":"...","nextDrill":"one short exercise"}. ` +
      `Be encouraging, specific, never invent facts about the learner.\n\nLearner text:\n${text}`;
    const resp = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.DEEPSEEK_API_KEY}` },
      body: JSON.stringify({ model: 'deepseek-chat', messages: [{ role: 'user', content: prompt }], response_format: { type: 'json_object' }, temperature: 0.3 })
    });
    if (!resp.ok) return new Response(JSON.stringify({ error: 'ai_upstream', status: resp.status }), { status: 502, headers });
    const data = await resp.json();
    let parsed; try { parsed = JSON.parse(data.choices[0].message.content); } catch { parsed = { raw: data.choices?.[0]?.message?.content || '' }; }
    return new Response(JSON.stringify(parsed), { headers });
  }
};
