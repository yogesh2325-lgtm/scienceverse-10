# SCIENCEVERSE 10 — Render Free Deployment Guide (Beginner-Friendly)
**Made by Yogesh** | RBSE Class 10 Board Examination 2027

> **Important Honesty Note:** Render Free web services spin down after ~15 minutes of inactivity (taking 30–50 seconds to wake on the next visit), and Google Gemini API usage is governed by your own Google AI Studio quota/billing tier. Free hosting does not mean unlimited uptime or unlimited free Gemini API usage.

## Prerequisites
- A free GitHub account (`https://github.com`)
- A free Render account (`https://render.com`)
- Your Google AI Studio Gemini API Key (`https://aistudio.google.com/apikey`)

## Step 1: Push the Project to GitHub
1. Unzip `scienceverse10-website.zip` on your computer.
2. Create a **Private** GitHub repository (e.g., `scienceverse-10`) and upload all files from the unzipped folder (make sure `models/` with all 27 `.glb` files and `render.yaml` are included; **never** upload `.env`).

## Step 2: Deploy on Render (Free Plan)
1. Open [Render Dashboard](https://dashboard.render.com) → click **New +** → **Blueprint** (or **Web Service**).
2. Connect your GitHub repository `scienceverse-10`.
3. Render automatically reads `render.yaml`:
   - **Plan:** `Free` (no credit card required for free web services)
   - **Runtime:** `Node`
   - **Build Command:** `node --version` (zero npm dependencies to install!)
   - **Start Command:** `npm start` (`node scripts/local-server.js` binding `0.0.0.0` and `process.env.PORT`)
   - **Health Check Path:** `/healthz`
4. In Render **Environment Variables**, add these 4 private secrets:
   - `MASTER_PASSWORD_HASH`: Generate locally via `npm run hash-password -- "YourClassPassword2027"` (or use `MASTER_PASSWORD`)
   - `SESSION_SECRET`: Any random 64-character secret string
   - `OWNER_ADMIN_KEY`: Your private owner key for changing the student password
   - `GEMINI_API_KEY`: Your Google AI Studio API key
   - `GEMINI_MODEL`: `gemini-3.5-flash-lite` (already set by `render.yaml`)
5. Click **Create Web Service** and wait ~1 minute for Render to show **Live**.

## Step 3: Verify on Android Chrome
1. Open your public HTTPS URL `https://scienceverse-10.onrender.com` in **Google Chrome on Android**.
2. Sign in with your Master Password.
3. Verify `/healthz` returns `{"ok":true,"service":"scienceverse-10","aiConfigured":true}`.
4. Open **जीव विज्ञान 3D** → tap **प्रोफेशनल GLB मॉडल लोड करें** → confirm all 27 bundled `.glb` files load over HTTPS from `./models/*.glb` with zero CORS issues.
5. Open **AI शिक्षक** → test both Hindi text and Hindi microphone input (HTTPS enables Chrome SpeechRecognition!).
