# SCIENCEVERSE 10 — Production Vercel & Local Server Edition
**Made by Yogesh** | *Learn by Seeing. Understand by Exploring.*

Interactive Class 10 Science web platform for Hindi-medium RBSE students (verified 2026–27 NCERT rationalized 13-chapter syllabus) featuring a **real server-side Gemini AI Teacher**, Hindi Voice input/output, **8 bundled CC BY 4.0 professional 3D human anatomy GLB models**, Virtual Chemistry Lab (with live NIH PubChem 3D), Physics Interactive Lab, and server-side Master Password authentication.

## Key Features & Architecture
- **Real Generative Gemini AI Teacher (`POST /api/tutor`):** Protected behind authenticated `HttpOnly` session cookies (`401` if unauthenticated) and per-IP rate limiting (`20 req / 10 min`). Calls the official Google Gemini REST API (`generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`) with `x-goog-api-key` server-side only (default model: `gemini-3.5-flash-lite`; configurable via `GEMINI_MODEL`, e.g., `gemini-helium`). Supports multi-turn conversation history, active RBSE chapter context, and selected 3D organ context. **Zero fake or hardcoded answers:** if `GEMINI_API_KEY` is missing, `/api/tutor` honestly returns `503 API_NOT_CONFIGURED` and displays a configuration banner.
- **Hindi Voice Engine (`js/voice-ai.js`):** Hindi Speech-to-Text (`hi-IN`) and Hindi Text-to-Speech (`hi-IN`) with chunk-safe **Play, Pause, Resume, Stop, Replay, and Interrupt** controls, plus explicit error messages for denied microphone permission or unsupported browsers.
- **8 Bundled CC BY 4.0 3D Anatomy GLB Models (`models/*.glb`):** Separate, verified GLB files for Heart, Lungs, Kidneys & Bladder, Brain, Human Eyeball, Stomach, Liver & Gallbladder, and Intestines (`MODELS_ATTRIBUTION.md`), including a 3-part switcher in the Digestive module (`आमाशय`, `यकृत व पित्ताशय`, `छोटी व बड़ी आँत`). Modules without a bundled GLB (`reproductive`) clearly notify the user and keep the interactive Three.js fallback active.
- **Server-Side Single Shared Master Password:** Verified exclusively in `api/auth/login.js` via `crypto.scryptSync` + `crypto.timingSafeEqual`, HMAC-SHA256 signed `HttpOnly; SameSite=Lax` cookies, logout, and owner-only password rotation (`OWNER_ADMIN_KEY`).

## Quick Start (Local Server)
```bash
cp .env.example .env
# Edit .env and set MASTER_PASSWORD (or MASTER_PASSWORD_HASH), SESSION_SECRET, OWNER_ADMIN_KEY, and GEMINI_API_KEY
npm start
# Open http://localhost:3000 in Google Chrome
```

## Deploy to Vercel (Step-by-Step)
1. Unzip `scienceverse10-website.zip` and push it to a private GitHub repository (or deploy with Vercel CLI: `npx vercel --prod`).
2. Import the repository at **https://vercel.com/new** (Framework Preset: **Other**, Root Directory: `./`).
3. In **Project Settings → Environment Variables**, add:
   - `MASTER_PASSWORD_HASH` (generate via `npm run hash-password -- "YourPassword"`) — or `MASTER_PASSWORD`
   - `SESSION_SECRET` (random 64-character string)
   - `OWNER_ADMIN_KEY` (private owner key for password rotation)
   - `GEMINI_API_KEY` (**required for real AI Teacher** — from https://aistudio.google.com/apikey)
   - `GEMINI_MODEL` (optional; default `gemini-3.5-flash-lite`)
   - *(Optional)* `KV_REST_API_URL` and `KV_REST_API_TOKEN` for persistent runtime password rotation across serverless instances
4. Deploy and open your `https://<your-project>.vercel.app` URL in Chrome. See **`AI_TEACHER_SETUP.md`** for full Gemini API setup, live testing, and the Android Chrome verification checklist.

## Automated Tests
```bash
npm test                 # 10 authentication, cookie, rate-limit & 503 security tests
npm run test:ai          # 12-question AI Teacher suite (runs LIVE if GEMINI_API_KEY is set, else offline contract mode)
npm run test:integration # 7 frontend-to-backend HTTP integration, voice error handling & GLB load tests
npm run test:chrome      # 12 real headless Chrome/Chromium WebGL tests (all 8 GLBs, rotation, zoom, selection, Hindi labels & voice controls)
```
