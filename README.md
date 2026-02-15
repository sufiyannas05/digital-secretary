# digital-secretary

Turn a syllabus into calendar events in minutes.

## Setup

### Environment variables

Use `.env.local` for local secrets. **Do not commit** `.env.local` (it is gitignored).

Create `.env.local` in the project root with:

| Variable | Description |
|----------|-------------|
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (from [Google Cloud Console](https://console.cloud.google.com/apis/credentials)) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `NEXTAUTH_URL` | App URL, e.g. `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Secret for JWT signing; generate with `openssl rand -base64 32` |

### Debug endpoint

`GET /api/debug-auth-env` returns whether OAuth env vars are set (for local debugging only). Remove or disable before deploying.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use “Sign in with Google” in the header to test auth.

Made for ConUHacks 2026