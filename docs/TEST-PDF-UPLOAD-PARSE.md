# PDF upload and parse — detailed test

This guide walks through uploading a real PDF, parsing it, and checking that the extracted text matches what you expect.

---

## 1. Upload without logging in

**Upload does not require auth.** You can upload from the terminal with `curl`.

### Command

```bash
curl -s -X POST http://localhost:3000/api/syllabus/upload \
  -F "file=@/path/to/your/syllabus.pdf"
```

Replace `/path/to/your/syllabus.pdf` with the real path (e.g. `~/Desktop/syllabus.pdf` or `./my-syllabus.pdf`).

### Expected response (success)

**Status:** 200

**Body:**
```json
{"id":"a1b2c3d4-e5f6-7890-abcd-ef1234567890","name":"syllabus.pdf"}
```

- `id` — UUID. Use this as `fileId` when calling parse.
- `name` — Original filename.

### Where the file “appears”

- **In the API:** Only in this JSON. There is no app UI that lists uploads.
- **On disk:** The file is stored at:
  ```
  <project-root>/uploads/syllabus/<id>.pdf
  ```
  Example:
  ```
  /Users/da_nasss/Desktop/ConUHacks 2026/digital-secretary/uploads/syllabus/a1b2c3d4-e5f6-7890-abcd-ef1234567890.pdf
  ```

You can confirm it exists:

```bash
ls -la "/Users/da_nasss/Desktop/ConUHacks 2026/digital-secretary/uploads/syllabus/"
```

### If upload fails

| Response | Meaning |
|----------|---------|
| 400 `No file provided.` | Form field must be named `file` and contain a file. |
| 400 `File too large. Maximum size is 10 MB.` | PDF exceeds 10 MB (or `MAX_UPLOAD_SIZE_MB` if set). |
| 400 `Only PDF files are allowed.` | Wrong MIME or filename not `.pdf`. |
| 500 | Server error; check `[syllabus/upload]` in the dev server logs. |

---

## 2. Parse (requires login)

**Parse requires you to be signed in.** Use the browser so your session cookie is sent.

### Flow

1. **Sign in:** Open `http://localhost:3000`, go to `/login`, sign in with Google.
2. **Get `fileId`:** From the upload response: `id` (e.g. `a1b2c3d4-e5f6-7890-abcd-ef1234567890`).
3. **Call parse** (see below).

### Parse from browser console

On any same-origin page (e.g. `/dashboard`), open DevTools → Console and run:

```js
const fileId = "PASTE_YOUR_ID_HERE";  // from upload response

fetch('/api/syllabus/parse', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ fileId })
})
.then(r => r.json())
.then(data => {
  console.log('Full response:', data);
  console.log('---');
  console.log('Extracted text:\n', data.text);
  console.log('---');
  console.log('method:', data.method, '| pages:', data.pages, '| cached:', data.cached);
  return data;
});
```

Replace `PASTE_YOUR_ID_HERE` with the `id` from the upload step.

### Expected parse response (success)

**Status:** 200

**Body:**
```json
{
  "text": "Full extracted text from the PDF...",
  "method": "native",
  "pages": 4,
  "cached": false
}
```

- **`text`** — This is the parsed content. **Use this to confirm accuracy** (see §4).
- **`method`** — `"native"` (selectable text) or `"ocr"` (scanned/image, Tesseract).
- **`pages`** — Number of pages.
- **`cached`** — `false` first time; `true` if the same PDF (same content hash) was parsed before.

### If parse fails

| Response | Meaning |
|----------|---------|
| 401 `You must be signed in to parse a syllabus.` | Not logged in; sign in and rerun with `credentials: 'include'`. |
| 400 `Missing or invalid fileId.` | `fileId` missing, empty, or contains `..`, `/`, `\`. |
| 404 `File not found.` | No `uploads/syllabus/<fileId>.pdf` (wrong id or upload failed). |
| 429 `Too many parse requests. Try again later.` | Rate limit (5/min). Wait or check `Retry-After`. |
| 500 | Extract/IO error; check `[syllabus/parse]` in dev server logs. |

---

## 3. One-shot: upload then parse from terminal (with session cookie)

If you prefer terminal for both steps:

### 1) Upload

```bash
UPLOAD=$(curl -s -X POST http://localhost:3000/api/syllabus/upload \
  -F "file=@/path/to/your/syllabus.pdf")
echo "$UPLOAD"
```

### 2) Get session cookie

- Sign in at `http://localhost:3000/login`.
- DevTools → Application → Cookies → copy `next-auth.session-token` value.

### 3) Parse

```bash
FILE_ID="paste-id-from-upload-json-here"
COOKIE="paste-next-auth-session-token-here"

curl -s -X POST http://localhost:3000/api/syllabus/parse \
  -H "Content-Type: application/json" \
  -H "Cookie: next-auth.session-token=$COOKIE" \
  -d "{\"fileId\":\"$FILE_ID\"}"
```

The parsed text is in the JSON under the `"text"` key.

---

## 4. How to confirm the document was parsed correctly

All extracted content is in the **`text`** field of the parse response.

### A. Inspect in console

After the `fetch` in §2:

```js
.then(data => {
  console.log(data.text);  // full text
  return data;
});
```

Copy `data.text` and compare to your PDF (visually or with a diff).

### B. Search for a known phrase

Pick a phrase you know is in the PDF (e.g. an assignment title, a date, the course code):

```js
fetch('/api/syllabus/parse', { ... })
  .then(r => r.json())
  .then(d => {
    const phrase = "Assignment 1";
    const found = d.text.includes(phrase);
    console.log(`"${phrase}" in text:`, found);
    if (found) {
      const idx = d.text.indexOf(phrase);
      console.log("Context:", d.text.slice(Math.max(0, idx - 30), idx + 80));
    }
    return d;
  });
```

### C. Check page count and method

- **`pages`** should match the PDF page count.
- **`method: "native"`** — text-based PDF; usually better quality.
- **`method: "ocr"`** — scanned/image PDF; may have more mistakes.

### D. Save `text` to a file and diff (optional)

In the browser console:

```js
fetch('/api/syllabus/parse', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ fileId: 'YOUR_ID' }) })
  .then(r => r.json())
  .then(d => {
    const blob = new Blob([d.text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'parsed.txt';
    a.click();
  });
```

Then:

```bash
diff -u /path/to/your/expected.txt ~/Downloads/parsed.txt
```

(or compare in an editor).

---

## 5. Full test checklist (actual PDF)

Use one PDF you know well (you have a copy and know some exact phrases and the page count).

### Step 1 — Upload (no login)

1. `npm run dev` running.
2. Run:
   ```bash
   curl -s -X POST http://localhost:3000/api/syllabus/upload -F "file=@/path/to/syllabus.pdf"
   ```
3. **Expect:** 200 and `{"id":"...","name":"..."}`. Copy `id`.
4. **Optional:**  
   `ls "uploads/syllabus/"` and confirm `{id}.pdf` exists.

### Step 2 — Parse (logged in)

1. Sign in at `http://localhost:3000/login`.
2. Open `/dashboard` (or `/`), then DevTools → Console.
3. Run the `fetch('/api/syllabus/parse', ...)` with your `fileId` and `credentials: 'include'`.
4. **Expect:** 200 and `{ text, method, pages, cached: false }`.
5. **Check:**
   - `pages` equals your PDF page count.
   - `method` is `native` or `ocr` (ocr is expected for scanned PDFs).
   - `text` contains at least 2–3 phrases you know are in the doc (use `d.text.includes("...")` or search in `console.log` output).

### Step 3 — Cache (same PDF again)

1. Call the same parse `fetch` again with the **same** `fileId`.
2. **Expect:** 200 and `{ text, method, pages, cached: true }`.
3. **Check:** `text` is the same as in Step 2; `cached: true` shows the cache was used.

### Step 4 — Accuracy spot-check

1. In the PDF, pick 3 strings: e.g. a heading, a date, a sentence.
2. In the console: `d.text.includes("string1")`, `d.text.includes("string2")`, `d.text.includes("string3")`.
3. All should be `true` for a correct parse. If any is `false`, check whether it’s a spacing/encoding/OCR difference and if it matters for your use case.

---

## 6. Optional: parse with `curl` and extract `text` only

```bash
FILE_ID="your-id"
COOKIE="your-session-token"

curl -s -X POST http://localhost:3000/api/syllabus/parse \
  -H "Content-Type: application/json" \
  -H "Cookie: next-auth.session-token=$COOKIE" \
  -d "{\"fileId\":\"$FILE_ID\"}" | jq -r '.text'
```

If `jq` is installed, this prints only the extracted text. You can redirect to a file:

```bash
... | jq -r '.text' > parsed.txt
```

---

## 7. Text normalization

Extraction uses `processText`, which:

- Normalizes Unicode (NFKC).
- Replaces `\r\n` / `\r` with `\n`.
- Collapses 3+ newlines to 2.
- Replaces runs of spaces/tabs with a single space.
- Trims.

So `text` may differ slightly from a raw copy-paste (e.g. line breaks, extra spaces). Focus on presence and identity of phrases rather than byte-for-byte equality.
