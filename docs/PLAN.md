# SyllabusSync AI — Project Plan (ConUHacks MVP)

> Turn a syllabus PDF into Google Calendar events. Built with Next.js 14 App Router, TypeScript, Tailwind, shadcn/ui, NextAuth, Gemini, and Google Calendar API.

---

## 1. Step-by-step build plan

| Step | Name | Status |
|------|------|--------|
| 1 | Project setup + UI foundation | ✅ Done |
| 2 | Auth + Google Calendar scope | — |
| 3 | Syllabus upload + validation | — |
| 4 | Text extraction + caching + rate limit | — |
| 5 | Gemini parsing → structured events | — |
| 6 | Editable events table | — |
| 7 | Add to Google Calendar | — |
| 8 | Demo polish + guardrails | — |

---

## 2. Per-step details

### Step 1 — Project setup + UI foundation ✅

**Goal:** Next.js 14 App Router + TypeScript, Tailwind, shadcn/ui, base layout, landing + dashboard shell.

**Key files:**
- `app/layout.tsx`, `app/page.tsx`, `app/dashboard/page.tsx`
- `app/globals.css`, `components.json`, `lib/utils.ts`
- `components/layout/site-header.tsx`, `components/layout/site-footer.tsx`

**Verify:**
- `npm install` → `npm run dev` → `http://localhost:3000` and `/dashboard` load without errors; landing hero + “Launch demo dashboard” and dashboard placeholder sections (upload, status, parsed-events table) are visible.

---

### Step 2 — Auth + Google Calendar scope

**Goal:** NextAuth with Google provider, `calendar.events` scope, sign-in/out flow.  
**How-to:** See **§2a. Implementing Google OAuth and Google Calendar API** (Google Cloud Console, OAuth consent, credentials, env vars, NextAuth provider, storing `access_token`/`refresh_token`).

**Key files:**
- `app/api/auth/[...nextauth]/route.ts`
- `lib/auth.ts` (config, callbacks, session)
- `app/providers.tsx` (SessionProvider)
- `app/layout.tsx` (wrap with providers)
- `components/auth/sign-in-button.tsx`, `components/auth/sign-out-button.tsx`
- `components/layout/site-header.tsx` (show auth state)

**Verify:**
- Sign in with Google; session shows in UI; after consent, `calendar.events` appears in Google account permissions. Sign out clears session.

---

### 2a. Implementing Google OAuth and Google Calendar API

Use this as a reference when doing **Step 2 (Auth)** and **Step 7 (Add to Google Calendar)**. No code here—only setup and conceptual flow.

#### Google OAuth (for NextAuth)

1. **Google Cloud Console**
   - Go to [console.cloud.google.com](https://console.cloud.google.com).
   - Create a project or select an existing one.

2. **OAuth consent screen**
   - **APIs & Services → OAuth consent screen**
   - User type: **External** (or **Internal** if Google Workspace only).
   - App name, support email, developer contact.
   - **Scopes → Add or remove scopes** → add:
     - `https://www.googleapis.com/auth/calendar.events` (create/update/delete events; recommended),
     - or `https://www.googleapis.com/auth/calendar` (full calendar access).
   - Add test users if the app is in “Testing” (before publishing).

3. **OAuth 2.0 credentials**
   - **APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID**
   - Application type: **Web application**
   - **Authorized JavaScript origins:**  
     - `http://localhost:3000` (dev),  
     - `https://yourdomain.com` (prod)
   - **Authorized redirect URIs:**  
     - `http://localhost:3000/api/auth/callback/google` (dev),  
     - `https://yourdomain.com/api/auth/callback/google` (prod)
   - Create → copy **Client ID** and **Client Secret**.

4. **Environment variables**
   - `GOOGLE_CLIENT_ID=...`
   - `GOOGLE_CLIENT_SECRET=...`
   - `NEXTAUTH_URL=http://localhost:3000` (or prod URL)
   - `NEXTAUTH_SECRET=` — generate with `openssl rand -base64 32`

5. **NextAuth Google provider**
   - In `lib/auth.ts` (or `app/api/auth/[...nextauth]/route.ts`): add **Google** provider with `clientId`, `clientSecret`.
   - In the provider’s `authorization` (or top-level `scope`), include:
     - `https://www.googleapis.com/auth/calendar.events` (NextAuth usually adds `openid email profile`; append this).
   - For server-side Calendar API: in the **jwt** and **session** callbacks, persist `access_token` (and `refresh_token` if you use `access_type: 'offline'` and `prompt: 'consent'` on first sign-in) so API routes can call Google on behalf of the user.

#### Google Calendar API

1. **Enable the API**
   - Same Google Cloud project → **APIs & Services → Library**
   - Search **“Google Calendar API”** → **Enable**.

2. **Scopes**
   - Use the same scope as in OAuth: `https://www.googleapis.com/auth/calendar.events` or `https://www.googleapis.com/auth/calendar`.
   - No extra credentials; the user’s OAuth **access token** is used.

3. **Getting an access token in the app**
   - In API routes (e.g. `app/api/calendar/insert/route.ts`): `getServerSession(authOptions)` → from the session, read `access_token`.
   - If it’s expired: use the `refresh_token` with Google’s OAuth2 client to get a new `access_token` (NextAuth can store refresh tokens if configured with `access_type: 'offline'` and appropriate callbacks).

4. **Calling the Calendar API**
   - **Insert event:**  
     `POST https://www.googleapis.com/calendar/v3/calendars/primary/events`  
     Headers: `Authorization: Bearer <access_token>`, `Content-Type: application/json`.  
     Body:  
     `{ "summary": "Event title", "start": { "dateTime": "2025-01-30T14:00:00", "timeZone": "America/Montreal" }, "end": { "dateTime": "2025-01-30T15:00:00", "timeZone": "America/Montreal" } }`  
     (Use ISO 8601 `dateTime` and `timeZone` for timed events; for all-day, use `"start": { "date": "2025-01-30" }` and `"end": { "date": "2025-01-30" }`.)
   - **List events:**  
     `GET https://www.googleapis.com/calendar/v3/calendars/primary/events`
   - Optional: use the **`googleapis`** npm package (`@googleapis/calendar` or `googleapis`) for a typed client instead of raw `fetch`.

5. **Idempotency and errors**
   - To avoid double-insert on double-click: disable the “Add to Google Calendar” button after click, or use a unique `id` in the request body.
   - Handle **401** (token expired) → refresh and retry; **403** (scope or permission) → show a clear message; **429** (rate limit) → back off and retry or show “try again later.”

---

### Step 3 — Syllabus upload + validation

**Goal:** PDF upload UI + API route, size limit, type check; temporary storage (no parsing yet).

**Key files:**
- `app/api/syllabus/upload/route.ts`
- `app/dashboard/page.tsx` or `components/upload/syllabus-dropzone.tsx`
- `lib/validation.ts` or `validators/syllabus.ts` (max size, `.pdf` only)
- `next.config.ts` (if body size limits)

**Verify:**
- Upload valid PDF → 200 and file ID/path returned; oversized or non-PDF → 400 with clear message. UI shows “file received” state.

---

### Step 4 — Text extraction + caching + rate limit

**Goal:** Extract text from PDF server-side; cache by hash; rate limit parsing per user/session.

**Key files:**
- `lib/pdf/extract.ts` or `app/api/syllabus/parse/route.ts`
- `lib/cache.ts` (in-memory or KV; key: hash of PDF)
- `lib/rate-limit.ts` (e.g. 5 parses / 1 min per user)
- `app/api/syllabus/parse/route.ts` (orchestrates: limit → cache → extract)

**Verify:**
- Same PDF parsed twice → second request hits cache (faster, no duplicate extraction). Exceed rate limit → 429. Different PDFs → both extract correctly.

---

### Step 5 — Gemini parsing → structured events

**Goal:** Send extracted text to Gemini; return strict JSON schema (title, date, time, description?); retry/repair on malformed JSON.

**Key files:**
- `lib/gemini/parse-syllabus.ts` (prompt + `generateContent`, JSON mode / structured output)
- `lib/types/events.ts` (e.g. `SyllabusEvent[]` with `date`, `time`, `title`, `description?`)
- `app/api/syllabus/parse/route.ts` (call Gemini after extract; optional `lib/gemini/repair-json.ts`)

**Verify:**
- Paste or use sample syllabus text → API returns valid `SyllabusEvent[]`. Malformed response → repair or clear error; no raw API key in client.

---

### Step 6 — Editable events table

**Goal:** Render API events in table; inline or modal edit; add row; delete row; client-side state; validate before submit.

**Key files:**
- `components/events/events-table.tsx`, `components/events/event-row.tsx`, `components/events/event-form.tsx` (add/edit)
- `app/dashboard/page.tsx` (state, fetch parsed events, pass to table)
- `lib/validation.ts` or `validators/events.ts` (date/time format)

**Verify:**
- Load parsed events → table shows them. Edit → save updates cell/row. Add → new row; Delete → row removed. Invalid date/time → validation message.

---

### Step 7 — Add to Google Calendar

**Goal:** Button “Add to Google Calendar” → insert events into user’s primary calendar via Google Calendar API; show success/error summary.  
**How-to:** See **§2a. Implementing Google OAuth and Google Calendar API** (enable Calendar API, use session `access_token`, `POST .../calendars/primary/events`, idempotency, error handling).

**Key files:**
- `app/api/calendar/insert/route.ts` (OAuth from session, Calendar API `events.insert`)
- `lib/google/calendar.ts` (wrapper for insert, batch if needed)
- `app/dashboard/page.tsx` or `components/events/events-table.tsx` (button, loading, toast/alert)

**Verify:**
- Click “Add to Google Calendar” → events appear in primary calendar. Partial failure → report which failed; full failure → clear error. No double-insert on double-click (disable or idempotency).

---

### Step 8 — Demo polish + guardrails

**Goal:** UX copy, loading/empty states, error boundaries; security: no client-side API keys, enforce server-only for Gemini/Google; optionally `.env.example` and a 1-line deploy note.

**Key files:**
- `app/dashboard/page.tsx`, `components/upload/*`, `components/events/*` (loading, empty, errors)
- `app/error.tsx`, `app/not-found.tsx` (optional)
- `middleware.ts` (optional: rate limit at edge, protect `/api`)
- `docs/PLAN.md`, `README.md`, `.env.example`

**Verify:**
- No `GEMINI_API_KEY` or `GOOGLE_CLIENT_SECRET` in client bundle. `.env.example` documents all required vars. Demo flow (upload → review → sync) runs without confusing errors; judges see clear messages.

---

## 3. Team task split (4 people)

| Role | Scope | Steps | Notes |
|------|-------|-------|-------|
| **Frontend / UI** | Layout, pages, shadcn components, loading/empty/error states | 1, 3, 6, 8 | Owns `app/page.tsx`, `app/dashboard/page.tsx`, `components/` (except auth). Integrates upload + events table + “Add to Calendar” button. |
| **Auth + Google Calendar** | NextAuth, Google OAuth, Calendar API inserts | 2, 7 | Owns `app/api/auth/[...nextauth]/route.ts`, `lib/auth.ts`, `app/api/calendar/insert/route.ts`, `lib/google/calendar.ts`. Ensures `calendar.events` in scope and session available to API routes. |
| **PDF parsing + caching + rate limits** | Upload API, PDF text extraction, cache, rate limiting | 3, 4 | Owns `app/api/syllabus/upload/route.ts`, `app/api/syllabus/parse/route.ts` (orchestration), `lib/pdf/`, `lib/cache.ts`, `lib/rate-limit.ts`. Keeps parsing behind auth and size limits. |
| **Gemini extraction + JSON schema + repair** | Prompt design, structured output, validation, retry/repair | 5 | Owns `lib/gemini/parse-syllabus.ts`, `lib/types/events.ts`, `validators/events.ts`, optional `lib/gemini/repair-json.ts`. Defines `SyllabusEvent` and ensures parse API returns valid JSON. |

**Handoffs:**
- Auth → Frontend: session + sign-in/out components.
- PDF/Gemini → Frontend: upload response (file id) and parse response (`SyllabusEvent[]`).
- Auth → Calendar: `access_token` or `getServerSession` in `/api/calendar/insert`.

---

## 3b. Conflict-free 4-person setup (2 Frontend, 1 Auth, 1 Backend)

Use this when **2 people do Frontend (Step 1 / UI)**, **1 does Step 2 (Auth + Google OAuth/Calendar in the console)**, and **1 does backend** (you).

### File ownership (no overlap)

| Person | Scope | Your files only | Do not touch |
|--------|-------|-----------------|--------------|
| **Frontend A** | Landing, layout, header/footer | `app/page.tsx`, `app/globals.css`, `components/layout/site-header.tsx`, `components/layout/site-footer.tsx` | `app/api/`, `lib/auth.ts`, `components/auth/`, `components/upload/`, `components/events/` |
| **Frontend B** | Dashboard, future events/upload shells | `app/dashboard/page.tsx`, `components/events/` (Step 6), `components/upload/` (Step 3 UI, if not done by Backend) | Same as Frontend A; don’t both edit `app/layout.tsx` at once |
| **Auth (Step 2)** | NextAuth, Google OAuth, Calendar API setup | `app/api/auth/[...nextauth]/route.ts`, `lib/auth.ts`, `app/providers.tsx`, `components/auth/*`, `app/api/calendar/insert/route.ts`, `lib/google/calendar.ts` | `app/page.tsx`, `app/dashboard/page.tsx`, `components/layout/`, `app/api/syllabus/`, `lib/pdf/`, `lib/gemini/` |
| **Backend (you)** | Steps 3–5: Upload API, PDF extract, cache, rate limit, Gemini | `app/api/syllabus/upload/route.ts`, `app/api/syllabus/parse/route.ts`, `lib/pdf/`, `lib/cache.ts`, `lib/rate-limit.ts`, `lib/gemini/`, `lib/types/events.ts`, `validators/` | `app/api/auth/`, `lib/auth.ts`, `app/providers.tsx`, `components/auth/`, `app/page.tsx`, `app/dashboard/page.tsx`, `components/layout/` |

### Shared files — who edits once

- **`app/layout.tsx`**  
  - Auth needs to wrap `children` in `<SessionProvider>`.  
  - **Rule:** Auth person adds the provider. Frontend does not add layout-only wrappers at the same time. Merge order: Frontend A merges first, then Auth adds `SessionProvider` in a separate PR.

- **`components/layout/site-header.tsx`**  
  - Auth needs sign-in/out and session.  
  - **Rule:** Auth person adds `SignInButton` / `SignOutButton` and session-based rendering. Frontend does not refactor the header while Auth is adding auth UI. Merge: Frontend A first, then Auth.

### Branches for this setup

- `feat/ui-foundation` — Frontend A + B (coordinate so they don’t edit the same file; or one does `app/` + `components/layout/`, the other does `app/dashboard/` and `components/events/` placeholder).
- `feat/auth-google` — Auth (Step 2).
- `feat/upload-extract-gemini` — Backend (you): Step 3 + 4 + 5 in one branch, or split into `feat/upload`, `feat/extract-cache-ratelimit`, `feat/gemini-parse` and merge in that order to avoid two people editing `app/api/syllabus/parse/route.ts`.

### Merge order to avoid conflicts

1. `main` ← `feat/ui-foundation` (Frontend A+B).
2. `main` ← `feat/auth-google` (Auth) — only then does Calendar insert in Step 7 work.
3. `main` ← `feat/upload` (you, if split) then `feat/extract-cache-ratelimit` then `feat/gemini-parse`; or `main` ← `feat/upload-extract-gemini` (you, all of 3+4+5).

### What the Backend person (you) should work on

**Best option: Step 4 + Step 5 (extract, cache, rate limit, Gemini)**  
- **Why:** No overlapping files with Frontend or Auth. You own `lib/pdf/`, `lib/cache.ts`, `lib/rate-limit.ts`, `lib/gemini/`, `lib/types/events.ts`, `app/api/syllabus/parse/route.ts`, and `validators/events.ts`.  
- **Order:** Implement Step 4 (extract + cache + rate limit) first, then Step 5 (Gemini + parse route that uses Step 4). For early testing, the parse route can accept `{ text: string }` in the body so you don’t need the upload API.  
- **Branch:** `feat/extract-cache-ratelimit` then `feat/gemini-parse`, or a single `feat/parse-pipeline` with both.

**Alternative: Step 3 (Upload + validation) instead of or before Step 4+5**  
- You own: `app/api/syllabus/upload/route.ts`, `validators/syllabus.ts`, and optionally `components/upload/syllabus-dropzone.tsx`.  
- **Overlap:** Only if you create the dropzone — Frontend might later style it. Agree that `components/upload/` is yours for Step 3; Frontend only imports it into the dashboard.  
- **Branch:** `feat/upload-validation`.

**Suggested for you:** Start with **Step 4** (extract, cache, rate limit). It’s 100% in `lib/` and `app/api/syllabus/parse/`, so zero conflicts. Then do **Step 5** (Gemini + parse route). Step 3 (Upload) can be done by you afterwards or by a frontend person if they want to own the dropzone; the parse API only needs *text* or a way to get the PDF — you can define a minimal `POST /api/syllabus/parse` with `{ text }` and add file-by-id later when Upload exists.

---

## 4. Branch naming and merge order

**Branches (suggested):**
- `main` — stable, demo-ready
- `feat/ui-foundation` — Step 1 (done)
- `feat/auth-google` — Step 2
- `feat/upload-validation` — Step 3
- `feat/extract-cache-ratelimit` — Step 4
- `feat/gemini-parse` — Step 5
- `feat/events-table` — Step 6
- `feat/calendar-insert` — Step 7
- `chore/demo-polish` — Step 8

**Merge order:**  
`main` ← `feat/ui-foundation` ← `feat/auth-google` ← `feat/upload-validation` ← `feat/extract-cache-ratelimit` ← `feat/gemini-parse` ← `feat/events-table` ← `feat/calendar-insert` ← `chore/demo-polish`.

Parallel work: `feat/auth-google` and `feat/upload-validation` can be developed in parallel after UI foundation; `feat/extract-cache-ratelimit` and `feat/gemini-parse` can overlap (parse route merges extract + Gemini). `feat/events-table` needs `feat/gemini-parse` (or mocked `SyllabusEvent[]`). `feat/calendar-insert` needs `feat/auth-google`.

---

## 5. Demo script for judges

**Duration:** ~2–3 minutes.

1. **Landing (15 s)**  
   - Open `/`.  
   - “SyllabusSync AI turns messy PDFs into clean calendar events.”  
   - Click “Launch demo dashboard”.

2. **Sign in (20 s)**  
   - “Sign in with Google” → grant `calendar.events`.  
   - Redirect to dashboard.

3. **Upload (30 s)**  
   - “Drop syllabus PDF here” or “Select file” → choose a real course syllabus (assignments, midterms, finals).  
   - “Parsing…” → “X events found.”

4. **Review and edit (45 s)**  
   - Scroll to “Parsed events” table.  
   - “We can edit before syncing: change a due date, fix a title, delete a bad row, or add a custom event.”  
   - Perform one edit and one add.

5. **Add to Google Calendar (30 s)**  
   - “Add to Google Calendar” → “Synced N events.”  
   - Open Google Calendar in another tab; show the new events.

6. **Closing (10 s)**  
   - “Everything stays server-side: no API keys in the browser, rate limits on parsing, and we only need your calendar events scope.”

**Fallback:** If Google or Gemini is down, use a pre-parsed JSON or a “Load sample events” button and still demo edit + “Add to Calendar” against a mock.

---

## Quick reference

- **Stack:** Next.js 14 App Router, TypeScript, Tailwind, shadcn/ui, NextAuth, Gemini, Google Calendar API.
- **`.env`:** `NEXTAUTH_*`, `GOOGLE_CLIENT_*`, `GEMINI_API_KEY`, `RATE_LIMIT_*`, `MAX_UPLOAD_SIZE_MB` (see `.env.example`).
- **Security:** Rate limit parsing; no API keys in client; file type and size checks; cache to avoid re-parsing.
