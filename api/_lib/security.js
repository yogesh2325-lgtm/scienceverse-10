'use strict';

const crypto = require('crypto');

const COOKIE_NAME = 'sv10_session';
const SESSION_TTL_SEC = 60 * 60 * 24; // 24 hours
const KV_PWD_KEY = 'sv10:master_password_hash';

// Runtime in-memory override (persists across warm invocations; use KV for multi-instance persistence)
let runtimePasswordHash = null;

function isKvConfigured() {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

async function kvRequest(pathParts) {
  if (!isKvConfigured()) return null;
  const base = process.env.KV_REST_API_URL.replace(/\/+$/, '');
  const encoded = pathParts.map(p => encodeURIComponent(String(p))).join('/');
  const res = await fetch(`${base}/${encoded}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}` }
  });
  if (!res.ok) return null;
  return res.json();
}

function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plainPassword), salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyScryptHash(plainPassword, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexKey] = parts;
  const expectedBuf = Buffer.from(hexKey, 'hex');
  const actualBuf = crypto.scryptSync(String(plainPassword), salt, 64);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function timingSafeStringEqual(a, b) {
  const bufA = crypto.createHash('sha256').update(String(a || '')).digest();
  const bufB = crypto.createHash('sha256').update(String(b || '')).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

async function getActivePasswordMaterial() {
  if (isKvConfigured()) {
    try {
      const kv = await kvRequest(['get', KV_PWD_KEY]);
      if (kv && typeof kv.result === 'string' && kv.result.startsWith('scrypt:')) {
        return { type: 'hash', value: kv.result, source: 'kv' };
      }
    } catch (_) {}
  }
  if (runtimePasswordHash) {
    return { type: 'hash', value: runtimePasswordHash, source: 'memory' };
  }
  if (process.env.MASTER_PASSWORD_HASH && process.env.MASTER_PASSWORD_HASH.startsWith('scrypt:')) {
    return { type: 'hash', value: process.env.MASTER_PASSWORD_HASH.trim(), source: 'env-hash' };
  }
  if (process.env.MASTER_PASSWORD) {
    return { type: 'plain-env', value: process.env.MASTER_PASSWORD, source: 'env-plain' };
  }
  return null;
}

async function verifyMasterPassword(candidate) {
  if (typeof candidate !== 'string' || !candidate.length) return false;
  const mat = await getActivePasswordMaterial();
  if (!mat) return false;
  if (mat.type === 'hash') return verifyScryptHash(candidate, mat.value);
  return timingSafeStringEqual(candidate, mat.value);
}

async function getPasswordVersionFingerprint() {
  const mat = await getActivePasswordMaterial();
  if (!mat) return 'unconfigured';
  return crypto.createHash('sha256').update(mat.value).digest('hex').slice(0, 16);
}

async function setNewMasterPassword(newPlainPassword) {
  const newHash = hashPassword(newPlainPassword);
  runtimePasswordHash = newHash;
  let persistedToKv = false;
  if (isKvConfigured()) {
    try {
      const r = await kvRequest(['set', KV_PWD_KEY, newHash]);
      if (r && r.result === 'OK') persistedToKv = true;
    } catch (_) {}
  }
  return { newHash, persistedToKv };
}

function getSessionSecret() {
  return process.env.SESSION_SECRET || process.env.OWNER_ADMIN_KEY || 'dev-only-change-session-secret';
}

function signSessionToken(payloadObj) {
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifySessionTokenFormat(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(payloadB64).digest('base64url');
  if (!timingSafeStringEqual(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload || typeof payload.exp !== 'number' || Date.now() > payload.exp) return null;
    return payload;
  } catch (_) {
    return null;
  }
}

function parseCookies(req) {
  const header = (req.headers && req.headers.cookie) || '';
  const map = {};
  header.split(';').forEach(pair => {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      const k = pair.slice(0, idx).trim();
      const v = pair.slice(idx + 1).trim();
      map[k] = decodeURIComponent(v);
    }
  });
  return map;
}

function isSecureRequest(req) {
  const proto = req.headers && (req.headers['x-forwarded-proto'] || req.headers['x-forwarded-protocol']);
  return process.env.NODE_ENV === 'production' || proto === 'https';
}

async function createSessionCookieHeader(req) {
  const pwdVer = await getPasswordVersionFingerprint();
  const now = Date.now();
  const token = signSessionToken({
    sub: 'sv10-student',
    iat: now,
    exp: now + SESSION_TTL_SEC * 1000,
    pwdVer
  });
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${SESSION_TTL_SEC}`
  ];
  if (isSecureRequest(req)) attrs.push('Secure');
  return attrs.join('; ');
}

function clearSessionCookieHeader(req) {
  const attrs = [
    `${COOKIE_NAME}=`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    'Max-Age=0'
  ];
  if (isSecureRequest(req)) attrs.push('Secure');
  return attrs.join('; ');
}

async function requireSession(req) {
  const cookies = parseCookies(req);
  const payload = verifySessionTokenFormat(cookies[COOKIE_NAME]);
  if (!payload) return { ok: false, reason: 'missing_or_invalid_session' };
  const currentVer = await getPasswordVersionFingerprint();
  if (payload.pwdVer !== currentVer) return { ok: false, reason: 'session_revoked' };
  return { ok: true, payload };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === 'object') return resolve(req.body);
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 64 * 1024) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (e) { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, data, extraHeaders = {}) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  Object.entries(extraHeaders).forEach(([k, v]) => res.setHeader(k, v));
  res.end(JSON.stringify(data));
}

function resetRuntimeStateForTests() {
  runtimePasswordHash = null;
}

module.exports = {
  COOKIE_NAME,
  hashPassword,
  verifyMasterPassword,
  setNewMasterPassword,
  timingSafeStringEqual,
  getActivePasswordMaterial,
  createSessionCookieHeader,
  clearSessionCookieHeader,
  requireSession,
  readJsonBody,
  sendJson,
  isKvConfigured,
  resetRuntimeStateForTests
};
