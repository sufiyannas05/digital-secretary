# Step 2 — Auth setup (Google OAuth + NextAuth)

## 1. Regenerate the client secret (important)

**The client secret was shared in plain text.** It must be treated as compromised.

1. Go to [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services** → **Credentials**.
2. Open your **OAuth 2.0 Client ID** (Web application).
3. Click **Reset secret** or create a new client secret, then **copy the new value**.
4. Use this **new** secret in `.env.local` (below). Do not use the old one.

---

## 2. Where to put the Google keys

Create a file **`.env.local`** in the project root (same folder as `package.json`). This file is git-ignored; never commit it.

Copy from `.env.example` and fill in:

```bash
# From Google Console → Credentials → OAuth 2.0 Client ID
GOOGLE_CLIENT_ID=672999648067-5u1p3i5k2k504q2h9vpe0c7lcdjrh4sn.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=<paste the NEW secret after regenerating>

# App URL
NEXTAUTH_URL=http://localhost:3000

# Generate with: openssl rand -base64 32
NEXTAUTH_SECRET=<paste output of: openssl rand -base64 32>
```

- **GOOGLE_CLIENT_ID** — You can keep the one your friend sent (it’s not secret).
- **GOOGLE_CLIENT_SECRET** — Use the **new** secret from step 1.
- **NEXTAUTH_SECRET** — Run in terminal:  
  `openssl rand -base64 32`  
  and paste the result.

---

## 3. Google Console checks

Your friend likely did this; verify:

- **APIs & Services → Credentials → OAuth 2.0 Client ID:**
  - **Authorized redirect URIs** includes:  
    `http://localhost:3000/api/auth/callback/google`
- **APIs & Services → OAuth consent screen:**
  - **Scopes** includes:  
    `https://www.googleapis.com/auth/calendar.events`
- **APIs & Services → Library:**
  - **Google Calendar API** is **Enabled** (needed for Step 7).

---

## 4. Fix `invalid_client (Unauthorized)` on sign-in

If you see **invalid_client (Unauthorized)** after authorizing with Google, the token exchange is failing—almost always due to **GOOGLE_CLIENT_SECRET** or **GOOGLE_CLIENT_ID** in `.env.local`.

### Check 1: Debug route (safe, no secrets)

With the dev server running, open:

**http://localhost:3000/api/debug-auth-env**

You should see something like:

- `GOOGLE_CLIENT_ID.set: true`, `looksLikeId: true`, `length` around 70–80  
- `GOOGLE_CLIENT_SECRET.set: true`, `startsWithGOCSPX: true`, `length` around 30–40  
- `mightBeClientId: false` (if `true`, the secret may be the client ID by mistake)

If `set` is `false`, the variable is missing or not loaded. **Restart the dev server** (stop with Ctrl+C, then `npm run dev`) after changing `.env.local`.

### Check 2: `.env.local` format

- **No quotes** around values:
  - Prefer: `GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx`
  - Avoid: `GOOGLE_CLIENT_SECRET="GOCSPX-xxx"`
- **No spaces** around `=`: `GOOGLE_CLIENT_SECRET=value` not `GOOGLE_CLIENT_SECRET = value`
- **No trailing space** after the secret.
- **Entire secret on one line** (no line break in the middle; re-copy from Google Console if unsure).
- **Exact names**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (no typo, no `GOOGLE_CLIENT_SECRET_KEY` etc.).

### Check 3: Google Console

- **APIs & Services → Credentials** → your **OAuth 2.0 Client ID** → Application type: **Web application**.
- **Authorized redirect URIs** must include exactly:  
  `http://localhost:3000/api/auth/callback/google`
- If you **reset the client secret**, the old one stops working. Use the **new** secret in `.env.local` and restart the dev server.

### Check 4: Restart dev server

After any change to `.env.local`, stop the server (Ctrl+C) and run `npm run dev` again. Env is read at startup.

### Check 5: Create a **new** OAuth 2.0 Client ID (if it still fails)

If `invalid_client` continues, the current client ID/secret pair may be wrong or the client in a bad state. Have someone with **Google Cloud Console** access do this in the **same project**:

1. **APIs & Services** → **Credentials** → **+ CREATE CREDENTIALS** → **OAuth client ID**.
2. **Application type:** **Web application**.
3. **Name:** e.g. `SyllabusSync local` (any).
4. **Authorized redirect URIs** → **+ ADD URI** → enter exactly:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
5. **CREATE** → in the popup, **copy the Client ID and Client secret** (the secret is shown only once).
6. Put **both** in `.env.local`:
   - `GOOGLE_CLIENT_ID=<new Client ID>`
   - `GOOGLE_CLIENT_SECRET=<new Client secret>`
7. Restart the dev server and try signing in again.

Use **only** this new Client ID and secret. Do not mix with the old ones.

---

**Remove the debug route before production:** delete `app/api/debug-auth-env/route.ts`.

---

## 5. Install and run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, click **Sign in with Google**, complete the consent screen, and you should be redirected to the dashboard with your email in the header. Use **Sign out** to clear the session.

---

## 6. Buttons (ICS vs Google Calendar)

- **Download ICS file** (in Important dates) — Works offline; no Google sign-in. It downloads an `.ics` file.
- **Send events to calendar** — Right now it opens an ICS in the browser (offline fallback). In **Step 7** this will be wired to `POST /api/calendar/insert` so it sends events to Google Calendar via the API. **Idempotency** (no double-insert) will be handled there by disabling the button after click or similar (see PLAN.md §2a and Step 7).

Step 2 only adds **auth** and the `access_token` in the session. The calendar insert API and the “Send events to calendar” → Google Calendar flow come in Step 7.
