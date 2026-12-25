'use strict';

const assert = require('assert');
const http = require('http');

// Configure isolated test environment before requiring handlers
const { hashPassword, resetRuntimeStateForTests } = require('../api/_lib/security');
const { resetRateLimitsForTests } = require('../api/_lib/rateLimit');

const loginHandler = require('../api/auth/login');
const sessionHandler = require('../api/auth/session');
const logoutHandler = require('../api/auth/logout');
const changePasswordHandler = require('../api/auth/change-password');
const tutorHandler = require('../api/tutor');

process.env.MASTER_PASSWORD_HASH = hashPassword('InitialPass2027!');
process.env.SESSION_SECRET = 'test-session-secret-64-chars-long-for-hmac-signing-verification';
process.env.OWNER_ADMIN_KEY = 'YogeshOwnerSecretKey#99';
delete process.env.GEMINI_API_KEY;
delete process.env.KV_REST_API_URL;
delete process.env.KV_REST_API_TOKEN;

const routes = {
  '/api/auth/login': loginHandler,
  '/api/auth/session': sessionHandler,
  '/api/auth/logout': logoutHandler,
  '/api/auth/change-password': changePasswordHandler,
  '/api/tutor': tutorHandler
};

function startTestServer() {
  const server = http.createServer(async (req, res) => {
    const path = (req.url || '/').split('?')[0];
    const handler = routes[path];
    if (!handler) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }
    try {
      await handler(req, res);
    } catch (err) {
      res.statusCode = 500;
      res.end(JSON.stringify({ error: err.message }));
    }
  });
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

function reqJson(port, method, path, { body, cookie, ip } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const headers = { 'x-forwarded-for': ip || '10.0.0.1' };
    if (payload) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload);
    }
    if (cookie) headers['Cookie'] = cookie;

    const req = http.request({ hostname: '127.0.0.1', port, path, method, headers }, res => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (_) {}
        resolve({ status: res.statusCode, headers: res.headers, json, raw: data });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function extractCookiePair(setCookieHeader) {
  const raw = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader;
  assert(raw, 'Expected Set-Cookie header');
  return raw.split(';')[0];
}

async function runTests() {
  resetRuntimeStateForTests();
  resetRateLimitsForTests();
  const { server, port } = await startTestServer();
  let passed = 0;

  async function test(name, fn) {
    await fn();
    passed++;
    console.log(`PASS [${passed}]: ${name}`);
  }

  try {
    await test('Unauthenticated GET /api/auth/session returns authenticated: false & aiConfigured: false', async () => {
      const r = await reqJson(port, 'GET', '/api/auth/session');
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.json.authenticated, false);
      assert.strictEqual(r.json.authConfigured, true);
      assert.strictEqual(r.json.aiConfigured, false);
    });

    await test('Unauthenticated POST /api/tutor is blocked with 401 Unauthorized', async () => {
      const r = await reqJson(port, 'POST', '/api/tutor', { body: { prompt: 'छोटी आँत क्या है?' } });
      assert.strictEqual(r.status, 401);
      assert.strictEqual(r.json.code, 'UNAUTHORIZED');
    });

    await test('Wrong master password returns 401 and rate limiter triggers 429 on 6th attempt', async () => {
      for (let i = 0; i < 5; i++) {
        const r = await reqJson(port, 'POST', '/api/auth/login', { body: { password: 'wrong' }, ip: '192.168.1.50' });
        assert.strictEqual(r.status, 401);
      }
      const blocked = await reqJson(port, 'POST', '/api/auth/login', { body: { password: 'wrong' }, ip: '192.168.1.50' });
      assert.strictEqual(blocked.status, 429);
      assert(Number(blocked.headers['retry-after']) > 0, 'Expected Retry-After header');
    });

    let sessionCookie = '';
    await test('Valid master password returns 200 and sets HttpOnly SameSite=Lax session cookie', async () => {
      const r = await reqJson(port, 'POST', '/api/auth/login', { body: { password: 'InitialPass2027!' }, ip: '192.168.1.60' });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.json.authenticated, true);
      const sc = String(r.headers['set-cookie']);
      assert(sc.includes('HttpOnly'), 'Cookie must be HttpOnly');
      assert(sc.includes('SameSite=Lax'), 'Cookie must be SameSite=Lax');
      assert(sc.includes('Path=/'), 'Cookie must have Path=/');
      sessionCookie = extractCookiePair(r.headers['set-cookie']);
    });

    await test('Authenticated GET /api/auth/session returns authenticated: true', async () => {
      const r = await reqJson(port, 'GET', '/api/auth/session', { cookie: sessionCookie });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.json.authenticated, true);
    });

    await test('Authenticated POST /api/tutor without GEMINI_API_KEY returns honest 503 API_NOT_CONFIGURED (no fake answers)', async () => {
      const r = await reqJson(port, 'POST', '/api/tutor', {
        body: { prompt: 'ओम का नियम समझाओ' },
        cookie: sessionCookie,
        ip: '192.168.1.61'
      });
      assert.strictEqual(r.status, 503);
      assert.strictEqual(r.json.mode, 'unconfigured');
      assert.strictEqual(r.json.code, 'API_NOT_CONFIGURED');
      assert.strictEqual(r.json.aiConfigured, false);
    });

    await test('AI Tutor endpoint enforces rate limit (21st rapid request returns 429)', async () => {
      for (let i = 0; i < 20; i++) {
        const r = await reqJson(port, 'POST', '/api/tutor', {
          body: { prompt: 'टेस्ट प्रश्न ' + i },
          cookie: sessionCookie,
          ip: '192.168.1.77'
        });
        assert.strictEqual(r.status, 503);
      }
      const blocked = await reqJson(port, 'POST', '/api/tutor', {
        body: { prompt: '21st request' },
        cookie: sessionCookie,
        ip: '192.168.1.77'
      });
      assert.strictEqual(blocked.status, 429);
    });

    await test('Owner password change rejects wrong ownerKey with 403 Forbidden', async () => {
      const r = await reqJson(port, 'POST', '/api/auth/change-password', {
        body: { ownerKey: 'WrongKey', newPassword: 'NewStrongPassword2027!' },
        cookie: sessionCookie,
        ip: '192.168.1.80'
      });
      assert.strictEqual(r.status, 403);
    });

    let rotatedCookie = '';
    await test('Owner password change succeeds with valid ownerKey, revokes old session & rejects old password', async () => {
      const r = await reqJson(port, 'POST', '/api/auth/change-password', {
        body: { ownerKey: 'YogeshOwnerSecretKey#99', newPassword: 'NewStrongPassword2027!' },
        cookie: sessionCookie,
        ip: '192.168.1.81'
      });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.json.updated, true);
      assert(r.json.newPasswordHash && r.json.newPasswordHash.startsWith('scrypt:'), 'Expected new scrypt hash');
      rotatedCookie = extractCookiePair(r.headers['set-cookie']);

      const oldSess = await reqJson(port, 'GET', '/api/auth/session', { cookie: sessionCookie });
      assert.strictEqual(oldSess.json.authenticated, false);

      const newSess = await reqJson(port, 'GET', '/api/auth/session', { cookie: rotatedCookie });
      assert.strictEqual(newSess.json.authenticated, true);

      const oldLogin = await reqJson(port, 'POST', '/api/auth/login', { body: { password: 'InitialPass2027!' }, ip: '192.168.1.82' });
      assert.strictEqual(oldLogin.status, 401);
      const newLogin = await reqJson(port, 'POST', '/api/auth/login', { body: { password: 'NewStrongPassword2027!' }, ip: '192.168.1.83' });
      assert.strictEqual(newLogin.status, 200);
    });

    await test('POST /api/auth/logout clears session cookie (Max-Age=0)', async () => {
      const r = await reqJson(port, 'POST', '/api/auth/logout', { cookie: rotatedCookie });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.json.authenticated, false);
      const sc = String(r.headers['set-cookie']);
      assert(sc.includes('Max-Age=0'), 'Logout must expire cookie with Max-Age=0');
    });

    console.log(`\nALL ${passed} AUTHENTICATION & SECURITY TESTS PASSED ✓`);
  } finally {
    server.close();
  }
}

runTests().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
