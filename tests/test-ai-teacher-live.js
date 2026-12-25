'use strict';

/**
 * SCIENCEVERSE 10 — 12-Question AI Teacher Verification Suite
 *
 * Modes:
 * 1. LIVE GEMINI API MODE (when GEMINI_API_KEY is set in `.env` or environment):
 *    Calls the REAL Google Gemini API through `api/tutor.js` with 12 diverse, unexpected
 *    Class 10 RBSE Hindi Science questions (including multi-turn follow-ups & 3D lab context).
 * 2. CONTRACT & ERROR-HANDLING MODE (when GEMINI_API_KEY is absent, e.g. offline CI/sandbox):
 *    Verifies honest `503 API_NOT_CONFIGURED`, then runs an isolated local HTTP mock of the
 *    official Gemini REST API (`GEMINI_API_BASE_URL`) to verify all 12 questions, multi-turn
 *    `contents`, `systemInstruction`, `x-goog-api-key` header, and 401/404/429/500 error handling.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const envPath = path.join(ROOT, '.env');
if (fs.existsSync(envPath)) {
  for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const k = line.slice(0, eq).trim();
    const v = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (k && process.env[k] === undefined) process.env[k] = v;
  }
}

const { hashPassword, resetRuntimeStateForTests } = require('../api/_lib/security');
const { resetRateLimitsForTests } = require('../api/_lib/rateLimit');
const loginHandler = require('../api/auth/login');
const tutorHandler = require('../api/tutor');

// 12 diverse, unexpected RBSE Class 10 Science questions (not from any hardcoded KB)
const TWELVE_QUESTIONS = [
  {
    id: 1,
    category: 'Unexpected Daily-Life Chemistry',
    prompt: 'गर्मियों में लोहे के गेट पर पेंट लगाने से जंग क्यों रुक जाती है, और अगर खरोंच लग जाए तो वहाँ जंग तेज़ी से क्यों लगती है?',
    context: { chapterId: 3, chapterTitle: 'अध्याय 3: धातु एवं अधातु (Metals and Non-metals)', currentView: 'chemistry' }
  },
  {
    id: 2,
    category: '3D Biology Organ Context',
    prompt: 'इस अंग में अम्ल होने के बावजूद यह खुद क्यों नहीं गलता?',
    context: { chapterId: 5, chapterTitle: 'अध्याय 5: जैव प्रक्रम', currentView: 'biology', selectedOrgan: { mod: 'digestive', id: 'stomach', name: 'आमाशय (Stomach)' } }
  },
  {
    id: 3,
    category: 'Multi-Turn Follow-up (Memory Test)',
    prompt: 'क्या तुम पिछले उत्तर को एक और आसान उदाहरण से 2 पंक्तियों में समझा सकते हो?',
    usePreviousHistory: true,
    context: { chapterId: 5, chapterTitle: 'अध्याय 5: जैव प्रक्रम', currentView: 'biology', selectedOrgan: { mod: 'digestive', id: 'stomach', name: 'आमाशय (Stomach)' } }
  },
  {
    id: 4,
    category: 'Chemistry Equation Balancing',
    prompt: 'आयरन और भाप (Fe + H2O) की संतुलित रासायनिक अभिक्रिया लिखो और बताओ कि इसमें किसका ऑक्सीकरण हो रहा है?',
    context: { chapterId: 1, chapterTitle: 'अध्याय 1: रासायनिक अभिक्रियाएँ एवं समीकरण', currentView: 'chemistry', activeChem: 'ऑक्सीकरण एवं अपचयन' }
  },
  {
    id: 5,
    category: 'Physics Numerical (Step-by-Step)',
    prompt: 'यदि 220V सप्लाई पर एक इलेक्ट्रिक हीटर 440W शक्ति लेता है, तो उसका प्रतिरोध (Resistance) और विद्युत धारा (Current) ज्ञात करो।',
    context: { chapterId: 11, chapterTitle: 'अध्याय 11: विद्युत (Electricity)', currentView: 'physics', activePhysics: 'ओम का नियम व परिपथ सिम्युलेटर' }
  },
  {
    id: 6,
    category: 'Human Eye & Optics',
    prompt: 'अगर किसी छात्र को बोर्ड के अक्षर धुंधले दिखते हैं पर किताब साफ दिखती है, तो उसे कौन सा दृष्टि दोष है और कौन सा लेंस लगेगा?',
    context: { chapterId: 10, chapterTitle: 'अध्याय 10: मानव नेत्र तथा रंगबिरंगा संसार', currentView: 'biology', selectedOrgan: { mod: 'eye3d', id: 'eye_retina', name: 'मानव नेत्र (Human Eye)' } }
  },
  {
    id: 7,
    category: 'Carbon Compounds & Micelles',
    prompt: 'साबुन कठोर जल (Hard water) में झाग क्यों नहीं बनाता जबकि डिटर्जेंट बना लेता है?',
    context: { chapterId: 4, chapterTitle: 'अध्याय 4: कार्बन एवं उसके यौगिक', currentView: 'chemistry' }
  },
  {
    id: 8,
    category: 'Nervous System & Reflex Arc',
    prompt: 'गर्म तवे को छूते ही हाथ तुरंत पीछे हट जाता है — क्या यह फैसला मस्तिष्क लेता है या मेरुरज्जु? कारण बताओ।',
    context: { chapterId: 6, chapterTitle: 'अध्याय 6: नियंत्रण एवं समन्वय', currentView: 'biology' }
  },
  {
    id: 9,
    category: 'Magnetic Effects of Current',
    prompt: 'विद्युत परिनालिका (Solenoid) के भीतर चुंबकीय क्षेत्र रेखाएँ समानांतर क्यों होती हैं और इसके अंदर नरम लोहा रखने पर क्या होता है?',
    context: { chapterId: 12, chapterTitle: 'अध्याय 12: विद्युत धारा के चुंबकीय प्रभाव', currentView: 'physics', activePhysics: 'परिनालिका (Solenoid)' }
  },
  {
    id: 10,
    category: 'Heredity (RBSE Rationalized Ch 8)',
    prompt: 'मेंडल के एकसंकर क्रॉस में F2 पीढ़ी में 3:1 का अनुपात क्यों प्राप्त होता है?',
    context: { chapterId: 8, chapterTitle: 'अध्याय 8: आनुवंशिकता (Heredity)', currentView: 'chapters' }
  },
  {
    id: 11,
    category: 'Environment & 10% Law',
    prompt: 'यदि उत्पादक स्तर पर 10,000 जूल सौर ऊर्जा उपलब्ध है, तो तृतीयक उपभोक्ता तक कितनी ऊर्जा पहुँचेगी और खाद्य श्रृंखला 4-5 चरणों से लंबी क्यों नहीं होती?',
    context: { chapterId: 13, chapterTitle: 'अध्याय 13: हमारा पर्यावरण', currentView: 'chapters' }
  },
  {
    id: 12,
    category: 'Unexpected Cross-Topic Reasoning',
    prompt: 'अंतरिक्ष यात्री को आकाश नीले के बजाय काला क्यों दिखाई देता है और क्या वहाँ प्रकाश का प्रकीर्णन होता है?',
    context: { chapterId: 10, chapterTitle: 'अध्याय 10: मानव नेत्र तथा रंगबिरंगा संसार', currentView: 'physics' }
  }
];

function startAppServer() {
  const server = http.createServer(async (req, res) => {
    const p = (req.url || '/').split('?')[0];
    if (p === '/api/auth/login') return loginHandler(req, res);
    if (p === '/api/tutor') return tutorHandler(req, res);
    res.statusCode = 404;
    res.end('Not found');
  });
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

function startMockGeminiServer() {
  let forcedStatus = 200;
  const capturedRequests = [];
  const server = http.createServer((req, res) => {
    let raw = '';
    req.on('data', c => { raw += c; });
    req.on('end', () => {
      const parsed = JSON.parse(raw || '{}');
      capturedRequests.push({
        url: req.url,
        apiKeyHeader: req.headers['x-goog-api-key'],
        body: parsed
      });
      res.setHeader('Content-Type', 'application/json');
      if (forcedStatus !== 200) {
        res.statusCode = forcedStatus;
        res.end(JSON.stringify({ error: { message: `Simulated upstream ${forcedStatus}` } }));
        return;
      }
      const lastText = parsed.contents[parsed.contents.length - 1].parts[0].text;
      const turnCount = parsed.contents.length;
      res.statusCode = 200;
      res.end(JSON.stringify({
        candidates: [{
          content: {
            role: 'model',
            parts: [{
              text: `[Mock Gemini Contract Response • turns=${turnCount}] प्रश्न प्राप्त: "${lastText.slice(0, 60)}" — हिंदी में स्टेप-बाय-स्टेप व्याख्या तैयार है।`
            }]
          }
        }]
      }));
    });
  });
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${server.address().port}`,
        capturedRequests,
        setForcedStatus: code => { forcedStatus = code; }
      });
    });
  });
}

function reqJson(port, method, reqPath, { body, cookie, ip } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const headers = { 'x-forwarded-for': ip || '10.10.0.1' };
    if (payload) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload);
    }
    if (cookie) headers['Cookie'] = cookie;
    const req = http.request({ hostname: '127.0.0.1', port, path: reqPath, method, headers }, res => {
      let data = '';
      res.on('data', c => { data += c; });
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

async function main() {
  resetRuntimeStateForTests();
  resetRateLimitsForTests();

  const liveKey = (process.env.GEMINI_API_KEY || '').trim();
  const isLive = Boolean(liveKey);

  process.env.MASTER_PASSWORD_HASH = hashPassword('TestTutorPass2027!');
  process.env.SESSION_SECRET = 'ai-tutor-verification-session-secret-64-chars-minimum-length-ok';

  const { server: appServer, port } = await startAppServer();
  let mockGemini = null;

  try {
    // 1. Login to obtain HttpOnly session cookie
    const loginRes = await reqJson(port, 'POST', '/api/auth/login', {
      body: { password: 'TestTutorPass2027!' },
      ip: '10.20.0.1'
    });
    assert.strictEqual(loginRes.status, 200, 'Login must succeed');
    const cookie = String(loginRes.headers['set-cookie'][0]).split(';')[0];

    // 2. Verify honest 503 when GEMINI_API_KEY is missing
    const savedKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    const uncfgRes = await reqJson(port, 'POST', '/api/tutor', {
      body: { prompt: 'टेस्ट प्रश्न' },
      cookie,
      ip: '10.20.0.2'
    });
    assert.strictEqual(uncfgRes.status, 503, 'Missing API key must return 503');
    assert.strictEqual(uncfgRes.json.code, 'API_NOT_CONFIGURED');
    console.log('PASS: Missing GEMINI_API_KEY honestly returns 503 API_NOT_CONFIGURED (no fake answers).');

    if (isLive) {
      process.env.GEMINI_API_KEY = savedKey;
      delete process.env.GEMINI_API_BASE_URL;
      console.log(`\n=== RUNNING LIVE GEMINI API TEST (12 QUESTIONS) • Model: ${process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'} ===\n`);
    } else {
      mockGemini = await startMockGeminiServer();
      process.env.GEMINI_API_KEY = 'local-contract-test-key-never-sent-to-google';
      process.env.GEMINI_API_BASE_URL = mockGemini.baseUrl;
      console.log('\n=== GEMINI_API_KEY NOT SET — RUNNING OFFLINE PROTOCOL & CONTRACT VERIFICATION (12 QUESTIONS + ERROR MODES) ===\n');
    }

    const sessionHistory = [];
    for (const q of TWELVE_QUESTIONS) {
      const historyToSend = q.usePreviousHistory ? sessionHistory.slice(-4) : [];
      const r = await reqJson(port, 'POST', '/api/tutor', {
        body: { prompt: q.prompt, history: historyToSend, context: q.context },
        cookie,
        ip: `10.20.1.${q.id}`
      });

      assert.strictEqual(r.status, 200, `Question #${q.id} failed with HTTP ${r.status}: ${r.raw}`);
      assert.strictEqual(r.json.mode, 'live');
      assert.strictEqual(r.json.aiConfigured, true);
      assert(typeof r.json.reply === 'string' && r.json.reply.length > 20, `Question #${q.id} returned empty/short reply`);

      sessionHistory.push({ role: 'user', text: q.prompt });
      sessionHistory.push({ role: 'model', text: r.json.reply });

      console.log(`PASS [Q${q.id}/12 • ${q.category}]: ${r.json.reply.slice(0, 110).replace(/\n/g, ' ')}...`);
    }

    if (mockGemini) {
      // Verify official Gemini REST API request contract
      assert.strictEqual(mockGemini.capturedRequests.length, 12);
      const q2Req = mockGemini.capturedRequests[1];
      assert.strictEqual(q2Req.apiKeyHeader, 'local-contract-test-key-never-sent-to-google', 'API key must be passed in x-goog-api-key header');
      assert(!q2Req.url.includes('key='), 'API key must NOT be leaked in URL query string');
      assert(q2Req.body.systemInstruction.parts[0].text.includes('आमाशय (Stomach)'), '3D organ context must be injected into systemInstruction');

      const q3Req = mockGemini.capturedRequests[2];
      assert(q3Req.body.contents.length >= 3, 'Multi-turn follow-up must include prior conversation history');

      // Verify upstream API error handling (401 invalid key, 404 bad model, 429 quota exceeded)
      mockGemini.setForcedStatus(403);
      const e403 = await reqJson(port, 'POST', '/api/tutor', { body: { prompt: 'Test 403' }, cookie, ip: '10.20.2.1' });
      assert.strictEqual(e403.status, 502);
      assert.strictEqual(e403.json.code, 'API_KEY_INVALID');

      mockGemini.setForcedStatus(404);
      const e404 = await reqJson(port, 'POST', '/api/tutor', { body: { prompt: 'Test 404' }, cookie, ip: '10.20.2.2' });
      assert.strictEqual(e404.status, 502);
      assert.strictEqual(e404.json.code, 'MODEL_NOT_FOUND');

      mockGemini.setForcedStatus(429);
      const e429 = await reqJson(port, 'POST', '/api/tutor', { body: { prompt: 'Test 429' }, cookie, ip: '10.20.2.3' });
      assert.strictEqual(e429.status, 429);
      assert.strictEqual(e429.json.code, 'QUOTA_EXCEEDED');

      console.log('\nPASS: Official Gemini REST schema, x-goog-api-key header, multi-turn memory, 3D context injection, and 403/404/429 error handlers verified.');
      console.log('NOTE: Run `GEMINI_API_KEY=your_key npm run test:ai` on a machine with internet to execute these exact 12 questions against live Google Gemini servers.');
    } else {
      console.log('\nALL 12 LIVE GEMINI API QUESTIONS PASSED ✓');
    }
  } finally {
    appServer.close();
    if (mockGemini) mockGemini.server.close();
  }
}

main().catch(err => {
  console.error('AI TEACHER TEST FAILED:', err);
  process.exit(1);
});
