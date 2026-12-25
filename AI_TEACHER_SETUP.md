# SCIENCEVERSE 10 — Real Gemini AI Teacher & Android Chrome Setup Guide

This guide explains how to connect the **real server-side Gemini API** to SCIENCEVERSE 10 (Made by Yogesh), run the 12-question live Gemini test, and verify Hindi voice on Android Chrome.

> **Security Rule:** Your `GEMINI_API_KEY` is stored **only** in server-side environment variables (`api/tutor.js`). It is never placed in frontend HTML/JS or sent to the browser.

---

## Step 1: Get an Official Gemini API Key
1. Open [Google AI Studio API Keys](https://aistudio.google.com/apikey).
2. Sign in with your Google account and click **Create API key**.
3. Copy the generated key (keep it private; never commit it to GitHub).

## Step 2: Configure Environment Variables

### Option A — Deploy on Vercel (Recommended for Students on Android Chrome)
1. Push this project folder to a GitHub repository and import it into [Vercel](https://vercel.com/new).
2. In Vercel, open **Project Settings → Environment Variables** and add:
   - `MASTER_PASSWORD_HASH` — Generate via `npm run hash-password -- "YourClassPassword2027"`
   - `SESSION_SECRET` — Any random 64-character secret string
   - `OWNER_ADMIN_KEY` — Your private owner key for changing the student password
   - `GEMINI_API_KEY` — Your Google AI Studio API key from Step 1
   - `GEMINI_MODEL` — `gemini-3.5-flash-lite` (default, fastest & lowest cost; or `gemini-helium` for deeper reasoning)
3. Redeploy the project. Once live, open your `https://<your-app>.vercel.app` URL in Chrome, log in with your master password, and verify the green badge: **`लाइव Gemini AI सक्रिय (gemini-3.5-flash-lite) ✓`**.

### Option B — Test Locally on Your Computer
1. Copy `.env.example` to `.env` in the project root.
2. Fill in `MASTER_PASSWORD` (or `MASTER_PASSWORD_HASH`), `SESSION_SECRET`, `OWNER_ADMIN_KEY`, and `GEMINI_API_KEY`.
3. Start the local server:
   ```bash
   npm start
   ```
4. Open `http://localhost:3000` in Google Chrome and test both text and Hindi voice input/output.

---

## Step 3: Run the 12-Question Live AI Teacher Test Suite
With your real `GEMINI_API_KEY` configured in `.env` (or passed directly in your shell), run:

```bash
GEMINI_API_KEY="YOUR_REAL_KEY" npm run test:ai
```

What `npm run test:ai` verifies against the live Google Gemini API:
- Rejects unauthenticated requests (`401 Unauthorized`).
- Returns an honest `503 API_NOT_CONFIGURED` error when `GEMINI_API_KEY` is missing (never pretends to be connected).
- Sends 12 dynamic Hindi questions (including unexpected real-life questions not in any static list, multi-turn follow-ups, 3D organ context, chemistry equations, and physics numericals) to `generativelanguage.googleapis.com` and verifies real Devanagari responses.

---

## Step 4: Android Chrome Verification Checklist (Physical Phone)
Because Android Chrome requires HTTPS for microphone input and uses Android's Speech Services for Hindi TTS, run this quick 2-minute check on your phone after deploying to Vercel:
1. **Login & Cookie Persistence:** Open `https://<your-app>.vercel.app` in Android Chrome, sign in with your master password, refresh the page, and confirm you stay signed in.
2. **Hindi Voice Output (TTS):** In **AI शिक्षक**, ask any Hindi question. Tap the screen once if audio is muted (Android Chrome requires one tap to unlock speech synthesis). Verify **पॉज़ (Pause) → फिर शुरू करें (Resume) → रोकें (Stop) → दोबारा सुनें (Replay)** controls.
   - *If Hindi voice sounds robotic or silent:* On Android, open **Settings → System → Languages & input → Text-to-speech output → Speech Services by Google → Install voice data → Hindi (India)**.
3. **Hindi Microphone Input (STT):** Tap the microphone icon, tap **Allow** when Chrome asks for mic permission, and speak a Class 10 Science question in Hindi. Verify the transcript fills the input box and sends to `/api/tutor`.
4. **3D Touch Controls:** Open **जीव विज्ञान 3D**, tap **प्रोफेशनल 3D GLB लोड करें**, test 1-finger drag rotation, zoom buttons, organ chips (including the 3 digestive parts: `आमाशय`, `यकृत व पित्ताशय`, `छोटी व बड़ी आँत`), and tap **AI से पूछें** to confirm the selected organ name appears in the AI Teacher context pill.

---

## Troubleshooting Common API Errors
- **503 `API_NOT_CONFIGURED`**: `GEMINI_API_KEY` is missing in Vercel Environment Variables or `.env`. Add it and redeploy/restart.
- **502 `API_KEY_INVALID`**: The key was copied incorrectly, revoked, or lacks Gemini API access in Google AI Studio.
- **502 `MODEL_NOT_FOUND`**: Check `GEMINI_MODEL` — set it to `gemini-3.5-flash-lite` or `gemini-helium`.
- **429 `QUOTA_EXCEEDED`**: Your Google AI Studio free-tier or project quota limit was reached temporarily; wait a minute or check usage in Google AI Studio.
- **Microphone not working on phone**: Chrome requires HTTPS (Vercel URL) or `http://localhost` for SpeechRecognition; `file://` blocks microphone access.
