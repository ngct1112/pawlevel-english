/* PawLevel English — Google sign-in + progress sync (Cloudflare Worker, free tier).
   No Premium/payment logic here. Secrets (Cloudflare secrets, never in repo):
     GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SESSION_SECRET
   Vars: APP_ORIGIN (default https://ngct1112.github.io),
         APP_URL    (default https://ngct1112.github.io/pawlevel-english/)
   Binding: DB (D1, see worker/schema.sql)

   Flow:
     GET  /auth/google/start     -> 302 to Google (signed state + HttpOnly cookie)
     GET  /auth/google/callback  -> verify, upsert user, 302 to app#auth_code=<one-time>
     POST /auth/exchange         -> {code} -> {token, user, expiresAt} (code single-use, 5 min)
     POST /auth/logout           -> revoke session (Bearer)
     GET  /me                    -> current user (Bearer)
     DELETE /me                  -> delete account + sessions + progress (Bearer)
     GET  /progress               -> {state, version, updatedAt} | {state:null, version:0}
     PUT  /progress              -> {state, baseVersion?} -> {version, updatedAt} | 409 conflict
   Session tokens are random; only their SHA-256 hash is stored in D1. */

export const SESSION_DAYS = 30;
export const AUTH_CODE_MINUTES = 5;
export const MAX_PROGRESS_BYTES = 256 * 1024;
const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_CERTS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const STATE_COOKIE = 'pawlevel_oauth_state';

/* ---------- small helpers ---------- */
const enc = new TextEncoder();
export function base64Url(bytes) {
  let bin = '';
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
export function base64UrlDecode(str) {
  const b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : '';
  const bin = atob(b64 + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export function randomToken(bytes = 32) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return base64Url(buf);
}
export async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(String(text)));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function hmacHex(secret, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(text));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function timingSafeEqual(a, b) {
  const x = String(a || ''), y = String(b || '');
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}
export function isLocalhostOrigin(origin) {
  try {
    const u = new URL(origin);
    return (u.protocol === 'http:' || u.protocol === 'https:') &&
      (u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '[::1]');
  } catch { return false; }
}
export function appOrigin(env) { return (env && env.APP_ORIGIN) || 'https://ngct1112.github.io'; }
export function appUrl(env) { return (env && env.APP_URL) || 'https://ngct1112.github.io/pawlevel-english/'; }
export function allowedOrigin(origin, env) {
  if (!origin) return null;
  if (origin === appOrigin(env)) return origin;
  if (env && env.ALLOWED_ORIGIN && origin === env.ALLOWED_ORIGIN) return origin;
  if (isLocalhostOrigin(origin)) return origin;
  return null;
}
export function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = allowedOrigin(origin, env);
  const headers = {
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
    'Content-Type': 'application/json'
  };
  if (allowed) headers['Access-Control-Allow-Origin'] = allowed;
  return headers;
}
function json(body, status, headers) {
  return new Response(JSON.stringify(body), { status: status || 200, headers });
}
function redirect(location, extraHeaders) {
  return new Response(null, { status: 302, headers: Object.assign({ Location: location }, extraHeaders || {}) });
}
function parseCookies(request) {
  const out = {};
  const raw = request.headers.get('Cookie') || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}
function stateCookie(value, maxAge) {
  return STATE_COOKIE + '=' + encodeURIComponent(value) +
    '; HttpOnly; Secure; SameSite=Lax; Path=/auth; Max-Age=' + maxAge;
}
export function safeReturnTo(returnTo, env) {
  const fallback = appUrl(env);
  if (!returnTo) return fallback;
  try {
    const u = new URL(returnTo);
    if (u.origin === appOrigin(env)) return u.origin + u.pathname;
    if (isLocalhostOrigin(u.origin)) return u.origin + u.pathname;
    return fallback;
  } catch { return fallback; }
}
export function publicUser(row) {
  if (!row) return null;
  return { id: row.id, email: row.email, name: row.name || '', picture: row.picture || '' };
}
function authConfigured(env) {
  return !!(env && env.DB && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.SESSION_SECRET);
}

/* ---------- signed OAuth state (CSRF) ---------- */
export async function makeState(env, returnTo, now) {
  const payload = { n: randomToken(18), t: now || Date.now(), r: safeReturnTo(returnTo, env) };
  const body = base64Url(enc.encode(JSON.stringify(payload)));
  const sig = await hmacHex(env.SESSION_SECRET, body);
  return { state: body + '.' + sig, nonce: payload.n, returnTo: payload.r };
}
export async function verifyState(env, state, cookieNonce, now) {
  const parts = String(state || '').split('.');
  if (parts.length !== 2) return { ok: false, error: 'state_mismatch' };
  const expected = await hmacHex(env.SESSION_SECRET, parts[0]);
  if (!timingSafeEqual(expected, parts[1])) return { ok: false, error: 'state_mismatch' };
  let payload;
  try { payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0]))); }
  catch { return { ok: false, error: 'state_mismatch' }; }
  if (!payload.n || !cookieNonce || !timingSafeEqual(payload.n, cookieNonce))
    return { ok: false, error: 'state_mismatch' };
  if (!payload.t || (now || Date.now()) - payload.t > 10 * 60 * 1000)
    return { ok: false, error: 'state_expired' };
  return { ok: true, returnTo: safeReturnTo(payload.r, env) };
}

/* ---------- Google id_token verification (RS256 via Google JWKS) ---------- */
export function decodeJwt(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('bad_jwt');
  const dec = s => JSON.parse(new TextDecoder().decode(base64UrlDecode(s)));
  return { header: dec(parts[0]), payload: dec(parts[1]), signingInput: parts[0] + '.' + parts[1], signature: base64UrlDecode(parts[2]) };
}
export async function verifyIdToken(idToken, env, fetchFn, now) {
  const doFetch = fetchFn || fetch;
  const { header, payload, signingInput, signature } = decodeJwt(idToken);
  if (header.alg !== 'RS256' || !header.kid) throw new Error('bad_id_token_alg');
  const certsRes = await doFetch(GOOGLE_CERTS_URL);
  if (!certsRes.ok) throw new Error('google_certs_failed');
  const certs = await certsRes.json();
  const jwk = (certs.keys || []).find(k => k.kid === header.kid);
  if (!jwk) throw new Error('google_key_not_found');
  const key = await crypto.subtle.importKey('jwk', jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, signature, enc.encode(signingInput));
  if (!valid) throw new Error('bad_id_token_signature');
  const nowSec = Math.floor((now || Date.now()) / 1000);
  if (payload.iss !== 'https://accounts.google.com' && payload.iss !== 'accounts.google.com')
    throw new Error('bad_id_token_issuer');
  if (payload.aud !== env.GOOGLE_CLIENT_ID) throw new Error('bad_id_token_audience');
  if (!payload.exp || payload.exp <= nowSec) throw new Error('id_token_expired');
  if (!payload.sub) throw new Error('bad_id_token_subject');
  if (payload.email_verified !== true && payload.email_verified !== 'true')
    throw new Error('email_not_verified');
  if (!payload.email) throw new Error('bad_id_token_email');
  return payload;
}

/* ---------- D1 access ---------- */
async function upsertUser(env, claims, nowIso) {
  const row = await env.DB.prepare(
    'INSERT INTO users(google_sub,email,name,picture,created_at,last_login_at) VALUES(?,?,?,?,?,?) ' +
    'ON CONFLICT(google_sub) DO UPDATE SET email=excluded.email, name=excluded.name, ' +
    'picture=excluded.picture, last_login_at=excluded.last_login_at RETURNING *'
  ).bind(claims.sub, claims.email, claims.name || '', claims.picture || '', nowIso, nowIso).first();
  return row;
}
async function createAuthCode(env, userId, now) {
  const code = randomToken(32);
  const expires = new Date(now + AUTH_CODE_MINUTES * 60 * 1000).toISOString();
  await env.DB.prepare('INSERT INTO auth_codes(code_hash,user_id,expires_at,used_at) VALUES(?,?,?,NULL)')
    .bind(await sha256Hex(code), userId, expires).run();
  return code;
}
async function createSession(env, userId, now) {
  const token = randomToken(32);
  const expiresAt = new Date(now + SESSION_DAYS * 86400000).toISOString();
  await env.DB.prepare('INSERT INTO sessions(token_hash,user_id,expires_at,created_at) VALUES(?,?,?,?)')
    .bind(await sha256Hex(token), userId, expiresAt, new Date(now).toISOString()).run();
  return { token, expiresAt };
}
export async function requireUser(request, env, now) {
  const auth = request.headers.get('Authorization') || '';
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return { error: 'unauthorized', status: 401 };
  const tokenHash = await sha256Hex(match[1].trim());
  const row = await env.DB.prepare(
    'SELECT s.token_hash AS token_hash, s.expires_at AS session_expires_at, ' +
    'u.id AS id, u.google_sub AS google_sub, u.email AS email, u.name AS name, u.picture AS picture ' +
    'FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?'
  ).bind(tokenHash).first();
  if (!row) return { error: 'unauthorized', status: 401 };
  if (new Date(row.session_expires_at).getTime() <= (now || Date.now())) {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
    return { error: 'session_expired', status: 401 };
  }
  return { user: row, tokenHash };
}

/* ---------- progress validation ---------- */
export function validateProgressState(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return 'state must be an object';
  const num = (v, name, min, max) => {
    if (v !== undefined && (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max))
      return name + ' out of range';
    return null;
  };
  return num(state.score, 'score', 0, 10000000) ||
    num(state.rating, 'rating', 0, 10000) ||
    num(state.totalAnswered, 'totalAnswered', 0, 1000000) ||
    num(state.totalCorrect, 'totalCorrect', 0, 1000000) ||
    num(state.streak, 'streak', 0, 100000) ||
    num(state.unlockedLevel, 'unlockedLevel', 1, 10) ||
    (state.seenIds !== undefined && (!Array.isArray(state.seenIds) || state.seenIds.length > 5000 ||
      state.seenIds.some(id => typeof id !== 'string' || id.length > 80)) ? 'seenIds invalid' : null) ||
    (state.mistakes !== undefined && (typeof state.mistakes !== 'object' || state.mistakes === null ||
      Array.isArray(state.mistakes) || Object.keys(state.mistakes).length > 1000) ? 'mistakes invalid' : null) ||
    (state.achievements !== undefined && !Array.isArray(state.achievements) ? 'achievements invalid' : null) ||
    null;
}

/* ---------- route handler ---------- */
export async function handleAuth(request, env, deps) {
  const fetchFn = (deps && deps.fetch) || fetch;
  const now = (deps && deps.now) || Date.now();
  const url = new URL(request.url);
  const headers = corsHeaders(request, env);
  const path = url.pathname;

  if (!authConfigured(env))
    return json({ error: 'accounts_not_configured',
      message: 'Accounts are not switched on yet. Progress stays on this device.' }, 503, headers);

  if (path === '/auth/google/start' && request.method === 'GET') {
    const { state, nonce } = await makeState(env, url.searchParams.get('return_to'), now);
    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: url.origin + '/auth/google/callback',
      response_type: 'code',
      scope: 'openid email profile',
      state,
      access_type: 'online',
      prompt: 'select_account'
    });
    return redirect(GOOGLE_AUTH_URL + '?' + params.toString(),
      { 'Set-Cookie': stateCookie(nonce, 600) });
  }

  if (path === '/auth/google/callback' && request.method === 'GET') {
    const clearCookie = { 'Set-Cookie': stateCookie('', 0) };
    const fail = (returnTo, reason) => redirect(
      safeReturnTo(returnTo, env) + '#auth_error=' + encodeURIComponent(reason), clearCookie);
    if (url.searchParams.get('error'))
      return fail(appUrl(env), 'google_' + String(url.searchParams.get('error')).slice(0, 40));
    const cookies = parseCookies(request);
    const checked = await verifyState(env, url.searchParams.get('state'),
      cookies[STATE_COOKIE], now);
    if (!checked.ok) return fail(appUrl(env), checked.error);
    const code = url.searchParams.get('code');
    if (!code) return fail(checked.returnTo, 'missing_code');
    let tokenData;
    try {
      const tokenRes = await fetchFn(GOOGLE_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: env.GOOGLE_CLIENT_ID,
          client_secret: env.GOOGLE_CLIENT_SECRET,
          redirect_uri: url.origin + '/auth/google/callback',
          grant_type: 'authorization_code'
        }).toString()
      });
      if (!tokenRes.ok) return fail(checked.returnTo, 'google_token_exchange_failed');
      tokenData = await tokenRes.json();
    } catch { return fail(checked.returnTo, 'google_token_exchange_failed'); }
    let claims;
    try { claims = await verifyIdToken(tokenData.id_token, env, fetchFn, now); }
    catch (e) { return fail(checked.returnTo, String(e && e.message || 'bad_id_token').slice(0, 60)); }
    const user = await upsertUser(env, claims, new Date(now).toISOString());
    const exchangeCode = await createAuthCode(env, user.id, now);
    return redirect(checked.returnTo + '#auth_code=' + encodeURIComponent(exchangeCode), clearCookie);
  }

  if (path === '/auth/exchange' && request.method === 'POST') {
    let body;
    try { body = await request.json(); } catch { return json({ error: 'bad_json' }, 400, headers); }
    if (!body || typeof body.code !== 'string' || body.code.length < 20)
      return json({ error: 'invalid_code' }, 400, headers);
    const codeHash = await sha256Hex(body.code);
    const row = await env.DB.prepare(
      'SELECT code_hash, user_id, expires_at, used_at FROM auth_codes WHERE code_hash = ?'
    ).bind(codeHash).first();
    if (!row || row.used_at || new Date(row.expires_at).getTime() <= now)
      return json({ error: 'invalid_or_expired_code' }, 401, headers);
    const used = await env.DB.prepare(
      'UPDATE auth_codes SET used_at = ? WHERE code_hash = ? AND used_at IS NULL'
    ).bind(new Date(now).toISOString(), codeHash).run();
    const changes = used && used.meta && typeof used.meta.changes === 'number' ? used.meta.changes : 1;
    if (!changes) return json({ error: 'invalid_or_expired_code' }, 401, headers);
    const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(row.user_id).first();
    if (!user) return json({ error: 'user_not_found' }, 401, headers);
    const session = await createSession(env, user.id, now);
    return json({ ok: true, token: session.token, expiresAt: session.expiresAt, user: publicUser(user) }, 200, headers);
  }

  const isAccountRoute = path === '/auth/logout' || path === '/me' || path === '/progress';
  if (!isAccountRoute) return json({ error: 'not_found' }, 404, headers);

  const auth = await requireUser(request, env, now);
  if (auth.error) return json({ error: auth.error }, auth.status, headers);
  const user = auth.user;

  if (path === '/auth/logout' && request.method === 'POST') {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(auth.tokenHash).run();
    return json({ ok: true }, 200, headers);
  }
  if (path === '/me' && request.method === 'GET') {
    return json({ ok: true, user: publicUser(user), sessionExpiresAt: user.session_expires_at }, 200, headers);
  }
  if (path === '/me' && request.method === 'DELETE') {
    await env.DB.prepare('DELETE FROM progress WHERE user_id = ?').bind(user.id).run();
    await env.DB.prepare('DELETE FROM auth_codes WHERE user_id = ?').bind(user.id).run();
    await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id).run();
    await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(user.id).run();
    return json({ ok: true, deleted: true }, 200, headers);
  }
  if (path === '/progress' && request.method === 'GET') {
    const row = await env.DB.prepare(
      'SELECT state_json, version, updated_at FROM progress WHERE user_id = ?'
    ).bind(user.id).first();
    if (!row) return json({ ok: true, state: null, version: 0, updatedAt: null }, 200, headers);
    let state = null;
    try { state = JSON.parse(row.state_json); } catch { state = null; }
    return json({ ok: true, state, version: row.version, updatedAt: row.updated_at }, 200, headers);
  }
  if (path === '/progress' && request.method === 'PUT') {
    const raw = await request.text();
    if (raw.length > MAX_PROGRESS_BYTES) return json({ error: 'too_large' }, 413, headers);
    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: 'bad_json' }, 400, headers); }
    const invalid = validateProgressState(body && body.state);
    if (invalid) return json({ error: 'invalid_state', message: invalid }, 400, headers);
    const current = await env.DB.prepare(
      'SELECT version, updated_at FROM progress WHERE user_id = ?'
    ).bind(user.id).first();
    const currentVersion = current ? current.version : 0;
    if (body.baseVersion !== undefined && body.baseVersion !== null &&
        Number(body.baseVersion) !== currentVersion) {
      return json({ error: 'version_conflict', version: currentVersion,
        updatedAt: current ? current.updated_at : null }, 409, headers);
    }
    const updatedAt = new Date(now).toISOString();
    const saved = await env.DB.prepare(
      'INSERT INTO progress(user_id,state_json,version,updated_at) VALUES(?,?,1,?) ' +
      'ON CONFLICT(user_id) DO UPDATE SET state_json=excluded.state_json, ' +
      'version=progress.version+1, updated_at=excluded.updated_at RETURNING version, updated_at'
    ).bind(user.id, JSON.stringify(body.state), updatedAt).first();
    return json({ ok: true, version: saved ? saved.version : currentVersion + 1,
      updatedAt: saved ? saved.updated_at : updatedAt }, 200, headers);
  }
  return json({ error: 'method_not_allowed' }, 405, headers);
}

export function isAuthPath(pathname) {
  return pathname.startsWith('/auth/') || pathname === '/me' || pathname === '/progress';
}
