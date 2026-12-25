#!/usr/bin/env node
'use strict';

/**
 * SCIENCEVERSE 10 — Zero-Dependency Local Production Server
 * Loads `.env`, serves static website files, and mounts all Vercel `/api/*` serverless functions.
 * Usage:
 *   1. Copy `.env.example` to `.env` and fill in MASTER_PASSWORD_HASH, SESSION_SECRET, OWNER_ADMIN_KEY, GEMINI_API_KEY
 *   2. Run `npm start`
 *   3. Open http://localhost:3000 in Google Chrome
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');

// Load .env file if present (without overriding already-set shell environment variables)
const envPath = path.join(ROOT, '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

const apiRoutes = {
  '/api/auth/login': require('../api/auth/login'),
  '/api/auth/session': require('../api/auth/session'),
  '/api/auth/logout': require('../api/auth/logout'),
  '/api/auth/change-password': require('../api/auth/change-password'),
  '/api/tutor': require('../api/tutor')
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.md': 'text/markdown; charset=utf-8'
};

const PORT = Number(process.env.PORT || 3000);

const server = http.createServer(async (req, res) => {
  const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);

  if (apiRoutes[reqPath]) {
    try {
      await apiRoutes[reqPath](req, res);
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Internal server error' }));
    }
    return;
  }

  if (reqPath === '/healthz') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: true, service: 'scienceverse-10', aiConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()) }));
    return;
  }

  // Block direct access to server secrets, API source code, and test scripts
  if (
    reqPath.startsWith('/api/') ||
    reqPath.startsWith('/scripts/') ||
    reqPath.startsWith('/tests/') ||
    reqPath.includes('..') ||
    path.basename(reqPath).startsWith('.env')
  ) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  const relPath = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
  const fullPath = path.resolve(ROOT, relPath);
  if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.statusCode = 404;
    res.end('Not Found');
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  res.statusCode = 200;
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (ext === '.glb' || ext === '.gltf') res.setHeader('Cache-Control', 'public, max-age=3600');
  fs.createReadStream(fullPath).pipe(res);
});

const HOST = process.env.HOST || '0.0.0.0';
server.listen(PORT, HOST, () => {
  const aiReady = Boolean((process.env.GEMINI_API_KEY || '').trim());
  const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
  console.log(`\nSCIENCEVERSE 10 Local Server running at http://localhost:${PORT}`);
  console.log(`Master Password Auth: ${(process.env.MASTER_PASSWORD_HASH || process.env.MASTER_PASSWORD) ? 'Configured ✓' : 'NOT SET (set MASTER_PASSWORD_HASH or MASTER_PASSWORD in .env)'}`);
  console.log(`Real Gemini AI Teacher: ${aiReady ? `Configured ✓ (${model})` : 'NOT CONFIGURED (set GEMINI_API_KEY in .env)'}\n`);
});
