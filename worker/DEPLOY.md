# PawLevel English — deploy Google accounts + progress sync (Phase 1)

Free on Cloudflare. No Premium/payment is switched on by this — accounts only
store progress. Guest play keeps working exactly as before.

**End result:** users tap **Continue with Google**, sign in with Gmail, and
their level / streak / Mistake Notebook sync across devices. Progress already
on a device is merged with the cloud save — signing in never deletes it.

**You will share only two things with your assistant at the end:** the Worker URL and the Google
**Client ID** (public). Never send the Client Secret or SESSION_SECRET in chat —
you paste those directly into Cloudflare yourself.

---

## Step 0 — Decide your Worker name (2 minutes)

Your API will live at `https://pawlevel-api.<your-subdomain>.workers.dev`.
The `<your-subdomain>` part is your Cloudflare account subdomain (shown in the
Cloudflare dashboard under Workers & Pages). You need the full Worker URL
*before* Google setup, because Google must whitelist the exact redirect URI:

```
https://pawlevel-api.<your-subdomain>.workers.dev/auth/google/callback
```

If you don't know your subdomain yet, create the Worker first (Step 3, name it
`pawlevel-api`), note its URL, then do Step 1.

## Step 1 — Google Cloud Console: OAuth client (~10 minutes)

1. Go to https://console.cloud.google.com/ and sign in with your Google account.
2. Create a project: top bar project picker → **New Project** → name
   `PawLevel English` → Create. Make sure the new project is selected.
3. Left menu → **APIs & Services → OAuth consent screen**:
   - User type: **External** → Create.
   - App name: `PawLevel English`
   - User support email: your email.
   - App logo: optional (skip for now).
   - App home page: `https://ngct1112.github.io/pawlevel-english/`
   - Privacy policy URL: `https://ngct1112.github.io/pawlevel-english/`
     (the Privacy FAQ on that page describes Google sign-in data use).
   - Developer contact email: your email → Save and continue.
   - Scopes: **Add or remove scopes** → tick only `openid`, `.../auth/userinfo.email`,
     `.../auth/userinfo.profile` → Update → Save and continue.
   - Test users: add your own Gmail (and any early testers) → Save.
   - ⚠️ **Testing mode limit (honest):** while the consent screen is in
     *Testing*, only the test users you list can sign in (max 100), and Google
     shows an "unverified app" warning. That's fine for us first. To open to
     everyone later: OAuth consent screen → **Publish app**. Because we only
     ask for basic profile/email scopes, publishing normally does **not** need
     Google's full verification review — but Google may still ask for domain
     ownership/privacy details, so keep the privacy copy on the app page accurate.
4. Left menu → **APIs & Services → Credentials → Create credentials →
   OAuth client ID**:
   - Application type: **Web application**
   - Name: `PawLevel English Web`
   - Authorized JavaScript origins: `https://ngct1112.github.io`
     (plus `http://localhost:8000` if you test locally)
   - Authorized redirect URIs — add exactly:
     `https://pawlevel-api.<your-subdomain>.workers.dev/auth/google/callback`
   - Create. Google shows a **Client ID** and **Client Secret**.
     Keep that tab open for Step 3. The secret goes only into Cloudflare.

## Step 2 — Cloudflare D1 database (~5 minutes)

1. Cloudflare dashboard → **Workers & Pages → D1 SQL Database → Create database**.
2. Name: `pawlevel-db` → Create.
3. Open the database → **Console** tab → paste the whole contents of
   `worker/schema.sql` → Execute. (Creates `users`, `sessions`, `auth_codes`,
   `progress`, `submissions`.)
   - Or with Wrangler: `npx wrangler d1 execute pawlevel-db --remote --file=worker/schema.sql`
4. Note the **Database ID** shown on the database page (needed only for Wrangler).

## Step 3 — Cloudflare Worker `pawlevel-api` (~10 minutes)

The Worker is two files: `worker/worker.js` (entry) + `worker/auth.js`
(accounts). Easiest reliable route is Wrangler from this repo:

```bash
cd worker
# edit wrangler.toml: replace REPLACE_WITH_D1_DATABASE_ID with your Database ID
npx wrangler deploy
```

Dashboard alternative: Workers & Pages → Create Worker → name `pawlevel-api` →
deploy the hello-world → **Edit code** → replace with `worker/worker.js` and
add `auth.js` as a second module file (the import `./auth.js` must resolve).
If the dashboard editor makes multi-file awkward, use Wrangler — it's the
supported path.

Then bind + configure (dashboard or Wrangler):

1. **D1 binding:** Worker → Settings → Bindings → Add → D1 database →
   variable name **`DB`** → select `pawlevel-db`. (Wrangler: already in
   `wrangler.toml`.)
2. **Variables** (Settings → Variables and Secrets → plain variables):
   - `APP_ORIGIN` = `https://ngct1112.github.io`
   - `APP_URL` = `https://ngct1112.github.io/pawlevel-english/`
3. **Secrets** (same screen, type = Secret — paste values yourself, never in chat):
   - `GOOGLE_CLIENT_ID` = Client ID from Step 1
   - `GOOGLE_CLIENT_SECRET` = Client Secret from Step 1
   - `SESSION_SECRET` = invent a long random string (40+ characters, e.g. from
     a password generator). It signs the sign-in state; changing it later just
     invalidates in-flight sign-ins.
   - `DEEPSEEK_API_KEY` = optional, only for the future AI feedback route.
4. Deploy/redeploy after adding bindings and secrets.
5. Check health: open `https://pawlevel-api.<your-subdomain>.workers.dev/health`
   — expect `"accountsConfigured":true` and `"storage":"d1"`.

## Step 4 — Wire the front end (share two things)

Share:
1. Worker URL: `https://pawlevel-api.<your-subdomain>.workers.dev`
2. Google **Client ID** (public — safe to share; it also appears in sign-in URLs)

We set `WORKER_ENDPOINT` in `docs/index.html` to the Worker URL, redeploys the
site, and verifies: Continue with Google → consent → back to app signed in →
play a quest → refresh / second browser → progress is there.

Until that switch is flipped, the app honestly shows
“Accounts launching soon — progress saved on this device” and guest play is
unchanged.

## How it works (for the curious)

- Sign-in is Google OAuth 2.0 authorization-code flow, server-side in the
  Worker. The app never sees a Google password.
- After Google, the Worker redirects back with a **one-time code** (5 minutes,
  single-use) in the URL fragment; the app exchanges it for a session token.
  Long-lived tokens never travel in URLs.
- Sessions last 30 days; only the SHA-256 hash of each token is stored in D1.
- Progress sync is versioned: if two devices save at once, the second gets a
  conflict response, re-pulls, merges (never loses progress), and re-pushes.
- **Delete account** in the app removes the user, sessions and cloud progress.
- No Premium/payment code exists in this phase. Trial/free logic is unchanged.
