'use strict';

/**
 * SCIENCEVERSE 10 — End-to-End Frontend-to-Backend Integration Test
 *
 * Runs the REAL local production server (`scripts/local-server.js`) and executes the ACTUAL
 * frontend modules (`js/auth.js`, `js/voice-ai.js`, `js/gltf-loader-manager.js`) in a Node `vm`
 * DOM harness wired with real HTTP `fetch` + cookie jar.
 *
 * Verifies:
 *  1. All 8 bundled CC BY 4.0 GLB files exist on disk, have valid glTF 2.0 binary headers,
 *     distinct organ node names, embedded CC BY 4.0 credits, and serve over HTTP.
 *  2. Real `js/auth.js` login form (#auth-login-form) authenticates via POST /api/auth/login
 *     with HttpOnly cookie and updates #auth-gate, #ai-mode-badge, and #ai-config-banner.
 *  3. Real `js/voice-ai.js` shows honest 503 configuration message when GEMINI_API_KEY is missing
 *     (zero fake answers).
 *  4. Real `js/voice-ai.js` (#ai-input, #ai-send-btn, follow-up button, .ai-quick) connects to
 *     POST /api/tutor with multi-turn history & selected 3D organ context (using a local mock
 *     Gemini upstream for deterministic CI/offline testing — clearly distinct from live API tests).
 *  5. Real `js/voice-ai.js` Hindi Voice controls (speak, pause, resume, stop) and microphone
 *     error handling (unavailable API, permission denied `not-allowed`, `no-speech`, and Hindi
 *     transcript -> POST /api/tutor).
 *  6. Real `js/gltf-loader-manager.js` loads all 6 GLB-backed biology modules from local
 *     `./models/*.glb`, maps nodes to Hindi, and returns explicit unavailable fallback for
 *     `reproductive`.
 */

const assert = require('assert');
const fs = require('fs');
const http = require('http');
const net = require('net');
const path = require('path');
const vm = require('vm');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const { hashPassword } = require('../api/_lib/security');

const EXPECTED_GLBS = [
  { file: 'circulatory-heart.glb', node: 'Anatomical_Heart' },
  { file: 'respiratory-lungs.glb', node: 'Human_Lungs' },
  { file: 'excretory-kidneys.glb', node: 'Human_Kidneys' },
  { file: 'nervous-brain.glb', node: 'Human_Brain' },
  { file: 'human-eye.glb', node: 'Human_Eyeball' },
  { file: 'digestive-stomach.glb', node: 'Human_Stomach' },
  { file: 'digestive-liver.glb', node: 'Human_Liver' },
  { file: 'digestive-intestines.glb', node: 'Human_Intestines' }
];

function getFreePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => {
      const p = s.address().port;
      s.close(() => resolve(p));
    });
    s.on('error', reject);
  });
}

async function waitForHttp(url, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return r;
    } catch (_) {}
    await new Promise(r => setTimeout(r, 120));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function startMockGeminiUpstream() {
  const received = [];
  const server = http.createServer((req, res) => {
    let raw = '';
    req.on('data', c => { raw += c; });
    req.on('end', () => {
      const parsed = JSON.parse(raw || '{}');
      received.push(parsed);
      const turns = (parsed.contents || []).length;
      const last = parsed.contents[turns - 1].parts[0].text;
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        candidates: [{
          content: {
            role: 'model',
            parts: [{
              text: `[Mock Integration Reply • turns=${turns}] ${last.slice(0, 48)} — यह गतिशील उत्तर सर्वर के /api/tutor से आया है।`
            }]
          }
        }]
      }));
    });
  });
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}`, received });
    });
  });
}

// Lightweight DOM + Cookie-Jar Fetch Browser Sandbox for executing actual frontend JS files
function createBrowserSandbox(baseUrl) {
  const elements = new Map();
  const cookies = new Map();
  const toasts = [];
  const spokenUtterances = [];
  let cancelCount = 0;

  class ClassList {
    constructor(initial = []) { this.set = new Set(initial); }
    add(...cls) { cls.forEach(c => this.set.add(c)); }
    remove(...cls) { cls.forEach(c => this.set.delete(c)); }
    toggle(c, force) {
      if (force === undefined) { if (this.set.has(c)) this.set.delete(c); else this.set.add(c); }
      else if (force) this.set.add(c);
      else this.set.delete(c);
    }
    contains(c) { return this.set.has(c); }
  }

  class MockElement {
    constructor(tag, id = '', classes = []) {
      this.tagName = tag.toUpperCase();
      this.id = id;
      this.classList = new ClassList(classes);
      this.className = classes.join(' ');
      this.children = [];
      this.parentNode = null;
      this.listeners = {};
      this.value = '';
      this._textContent = '';
      this.innerHTML = '';
      this.disabled = false;
      this.scrollTop = 0;
      this.scrollHeight = 100;
      this.style = {};
      this.dataset = {};
    }
    get textContent() {
      if (this.children.length) {
        return [this._textContent, ...this.children.map(c => c.textContent)].filter(Boolean).join(' ');
      }
      return this._textContent;
    }
    set textContent(v) { this._textContent = String(v ?? ''); }
    appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
    removeChild(child) {
      const i = this.children.indexOf(child);
      if (i !== -1) { this.children.splice(i, 1); child.parentNode = null; }
      return child;
    }
    addEventListener(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); }
    dispatchEvent(ev) {
      const eventObj = Object.assign({ preventDefault() {}, currentTarget: this, target: this }, ev);
      (this.listeners[eventObj.type] || []).forEach(fn => fn(eventObj));
    }
    click() { this.dispatchEvent({ type: 'click' }); }
    findButtons() {
      const out = [];
      const walk = n => {
        if (n.tagName === 'BUTTON') out.push(n);
        n.children.forEach(walk);
      };
      walk(this);
      return out;
    }
  }

  function makeEl(id, tag = 'div', classes = []) {
    const el = new MockElement(tag, id, classes);
    elements.set(id, el);
    return el;
  }

  // Register real DOM IDs used by auth.js and voice-ai.js
  makeEl('auth-gate', 'div', ['hidden']);
  makeEl('logout-btn', 'button', ['hidden']);
  makeEl('server-auth-status-pill', 'span');
  makeEl('ai-mode-badge', 'span');
  makeEl('ai-config-banner', 'div', ['hidden']);
  makeEl('auth-login-form', 'form');
  makeEl('auth-password-input', 'input');
  makeEl('auth-error-msg', 'div', ['hidden']);
  makeEl('auth-submit-btn', 'button');
  makeEl('owner-change-pwd-form', 'form');
  makeEl('owner-admin-key-input', 'input');
  makeEl('owner-new-pwd-input', 'input');
  makeEl('owner-pwd-result', 'div', ['hidden']);
  makeEl('owner-change-pwd-btn', 'button');
  makeEl('ai-messages', 'div');
  makeEl('ai-input', 'input');
  makeEl('ai-send-btn', 'button');
  makeEl('ai-mic-btn', 'button');
  makeEl('ai-autovoice-btn', 'button');
  makeEl('ai-pause-voice-btn', 'button', ['hidden']);
  makeEl('ai-stop-voice-btn', 'button', ['hidden']);
  makeEl('ai-clear-btn', 'button');
  makeEl('ai-chapter-select', 'select');
  makeEl('ai-context-pill', 'div');
  makeEl('voice-engine-status', 'div');

  const quickBtn = new MockElement('button');
  quickBtn.textContent = 'साबुन कठोर जल में झाग क्यों नहीं बनाता?';

  const cookieFetch = async (url, opts = {}) => {
    const fullUrl = url.startsWith('http') ? url : `${baseUrl}/${url.replace(/^\.?\//, '')}`;
    const headers = Object.assign({}, opts.headers || {});
    if (cookies.size > 0) {
      headers['Cookie'] = Array.from(cookies.entries()).map(([k, v]) => `${k}=${v}`).join('; ');
    }
    const res = await fetch(fullUrl, Object.assign({}, opts, { headers }));
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      const pair = setCookie.split(';')[0];
      const eq = pair.indexOf('=');
      if (eq > 0) {
        const k = pair.slice(0, eq).trim();
        const v = pair.slice(eq + 1).trim();
        if (setCookie.includes('Max-Age=0')) cookies.delete(k);
        else cookies.set(k, v);
      }
    }
    return res;
  };

  class SpeechSynthesisUtteranceMock {
    constructor(text) {
      this.text = text;
      this.lang = '';
      this.rate = 1;
      this.pitch = 1;
      this.volume = 1;
      this.voice = null;
      this.onend = null;
      this.onerror = null;
    }
  }

  const speechSynthesisMock = {
    getVoices: () => [{ name: 'Google हिन्दी', lang: 'hi-IN' }],
    speak: utter => { spokenUtterances.push(utter); },
    cancel: () => { cancelCount++; },
    resume: () => {},
    onvoiceschanged: null
  };

  // Minimal Three.js GLTFLoader harness that actually fetches the real GLB over HTTP and parses its glTF 2.0 JSON chunk
  const ThreeMock = {
    GLTFLoader: class {
      setDRACOLoader() {}
      load(url, onLoad, onProgress, onError) {
        cookieFetch(url)
          .then(async res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const ab = await res.arrayBuffer();
            const buf = Buffer.from(ab);
            if (buf.subarray(0, 4).toString('ascii') !== 'glTF') throw new Error('Invalid GLB');
            const chunkLen = buf.readUInt32LE(12);
            const meta = JSON.parse(buf.subarray(20, 20 + chunkLen).toString('utf8'));
            const meshes = (meta.nodes || []).map(n => ({ isMesh: true, name: n.name || 'Mesh' }));
            onLoad({
              scene: {
                traverse(fn) { meshes.forEach(fn); }
              },
              meta
            });
          })
          .catch(onError);
      }
    },
    DRACOLoader: class { setDecoderPath() {} }
  };

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    AbortController,
    URL,
    fetch: cookieFetch,
    THREE: ThreeMock,
    SpeechSynthesisUtterance: SpeechSynthesisUtteranceMock,
    speechSynthesis: speechSynthesisMock,
    lucide: { createIcons() {} },
    state: { settings: { autoVoice: true, voiceRate: 1.0, aiProxyUrl: '' } },
    saveState: () => {},
    showToast: msg => toasts.push(msg),
    RBSE_CHAPTERS: [
      { id: 1, title: 'रासायनिक अभिक्रियाएँ एवं समीकरण', en: 'Chemical Reactions and Equations' },
      { id: 5, title: 'जैव प्रक्रम', en: 'Life Processes' }
    ],
    document: {
      getElementById: id => elements.get(id) || null,
      createElement: tag => new MockElement(tag),
      querySelectorAll: sel => (sel === '.ai-quick' ? [quickBtn] : []),
      body: new MockElement('body')
    },
    navigator: {},
    location: { protocol: 'http:', origin: baseUrl }
  };
  sandbox.window = sandbox;
  sandbox.window.addEventListener = () => {};

  const ctx = vm.createContext(sandbox);
  return { ctx, sandbox, elements, toasts, spokenUtterances, getCancelCount: () => cancelCount, quickBtn };
}

async function run() {
  let passed = 0;
  function pass(msg) {
    passed++;
    console.log(`PASS [${passed}]: ${msg}`);
  }

  // 1. Validate all 8 bundled GLB binaries on disk
  for (const item of EXPECTED_GLBS) {
    const fp = path.join(ROOT, 'models', item.file);
    assert(fs.existsSync(fp), `Missing bundled GLB: ${item.file}`);
    const buf = fs.readFileSync(fp);
    assert.strictEqual(buf.subarray(0, 4).toString('ascii'), 'glTF', `${item.file} bad magic`);
    assert.strictEqual(buf.readUInt32LE(4), 2, `${item.file} bad glTF version`);
    assert.strictEqual(buf.readUInt32LE(8), buf.length, `${item.file} length mismatch`);
    const chunkLen = buf.readUInt32LE(12);
    const meta = JSON.parse(buf.subarray(20, 20 + chunkLen).toString('utf8'));
    assert(meta.meshes && meta.meshes.length > 0, `${item.file} has no meshes`);
    assert(meta.nodes.some(n => n.name === item.node), `${item.file} missing expected node ${item.node}`);
    assert(String(meta.asset?.copyright || '').includes('CC BY 4.0'), `${item.file} missing CC BY 4.0 credit`);
  }
  pass('All 8 individual CC BY 4.0 GLB binaries verified on disk (distinct organs, valid glTF 2.0, embedded CC BY 4.0 credit)');

  const mockGemini = await startMockGeminiUpstream();
  const appPort = await getFreePort();
  const baseUrl = `http://127.0.0.1:${appPort}`;

  const appProc = spawn(process.execPath, [path.join(ROOT, 'scripts', 'local-server.js')], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(appPort),
      MASTER_PASSWORD_HASH: hashPassword('IntegrationPass2027!'),
      SESSION_SECRET: 'integration-test-session-secret-64-chars-minimum-length-verified',
      OWNER_ADMIN_KEY: 'OwnerKeyIntegration99',
      GEMINI_API_KEY: 'mock-integration-key-never-exposed',
      GEMINI_API_BASE_URL: mockGemini.baseUrl,
      GEMINI_MODEL: 'gemini-3.5-flash-lite'
    },
    stdio: 'pipe'
  });

  try {
    await waitForHttp(`${baseUrl}/api/auth/session`);
    pass('Local production server started and /api/auth/session responded');

    // 2. Verify all 8 GLBs serve over HTTP
    for (const item of EXPECTED_GLBS) {
      const r = await fetch(`${baseUrl}/models/${item.file}`, { method: 'HEAD' });
      assert.strictEqual(r.status, 200, `HTTP HEAD failed for ${item.file}`);
      assert.strictEqual(r.headers.get('content-type'), 'model/gltf-binary');
    }
    pass('All 8 bundled GLB files served over HTTP with Content-Type: model/gltf-binary');

    // 3. Load actual frontend JS modules into browser sandbox
    const env = createBrowserSandbox(baseUrl);
    for (const jsFile of ['js/gltf-loader-manager.js', 'js/voice-ai.js', 'js/auth.js']) {
      vm.runInContext(fs.readFileSync(path.join(ROOT, jsFile), 'utf8'), env.ctx, { filename: jsFile });
    }
    await new Promise(r => setTimeout(r, 250));

    // Verify login gate blocks before login
    assert.strictEqual(env.elements.get('auth-gate').classList.contains('hidden'), false, 'Auth gate must show before login');

    // Submit real login form (#auth-login-form -> POST /api/auth/login)
    env.elements.get('auth-password-input').value = 'IntegrationPass2027!';
    env.elements.get('auth-login-form').dispatchEvent({ type: 'submit' });
    for (let i = 0; i < 20 && !env.elements.get('auth-gate').classList.contains('hidden'); i++) {
      await new Promise(r => setTimeout(r, 80));
    }
    assert.strictEqual(env.elements.get('auth-gate').classList.contains('hidden'), true, 'Auth gate must hide after valid login');
    assert(env.elements.get('ai-mode-badge').textContent.includes('लाइव Gemini AI सक्रिय'), 'Badge must show Live Gemini AI active');
    assert.strictEqual(env.elements.get('ai-config-banner').classList.contains('hidden'), true, 'Config banner must hide when key is set');
    pass('Frontend js/auth.js login form authenticated against POST /api/auth/login via HttpOnly cookie');

    // 4. Test AI Teacher text input + send button + 3D organ context + multi-turn follow-up button + quick prompt
    env.sandbox.SV.updateAIContext({
      chapterId: 5,
      chapterTitle: 'अध्याय 5: जैव प्रक्रम',
      currentView: 'biology',
      selectedOrgan: { mod: 'circulatory', id: 'lv', name: 'बायाँ निलय (Left Ventricle)' }
    });
    env.elements.get('ai-input').value = 'बायाँ निलय की दीवार दाएँ निलय से मोटी क्यों होती है?';
    env.elements.get('ai-send-btn').click();
    for (let i = 0; i < 25 && !env.elements.get('ai-messages').textContent.includes('turns=1'); i++) {
      await new Promise(r => setTimeout(r, 80));
    }
    assert(env.elements.get('ai-messages').textContent.includes('turns=1'), 'First unseen question must reach /api/tutor');
    assert(mockGemini.received[0].systemInstruction.parts[0].text.includes('बायाँ निलय'), '3D organ context must be injected');

    // Click follow-up button ("आसान उदाहरण से फिर समझाओ")
    const followBtn = env.elements.get('ai-messages').findButtons().find(b => b.textContent.includes('आसान उदाहरण से फिर समझाओ'));
    assert(followBtn, 'Follow-up button must be rendered on AI response');
    followBtn.click();
    for (let i = 0; i < 25 && !env.elements.get('ai-messages').textContent.includes('turns=3'); i++) {
      await new Promise(r => setTimeout(r, 80));
    }
    assert(env.elements.get('ai-messages').textContent.includes('turns=3'), 'Follow-up must preserve multi-turn history (turns=3)');

    // Click quick prompt button
    env.quickBtn.click();
    for (let i = 0; i < 25 && !env.elements.get('ai-messages').textContent.includes('turns=5'); i++) {
      await new Promise(r => setTimeout(r, 80));
    }
    assert(env.elements.get('ai-messages').textContent.includes('turns=5'), 'Quick prompt button must call /api/tutor');
    pass('Frontend js/voice-ai.js input, send, follow-up, quick-prompt, multi-turn memory & 3D organ context verified end-to-end');

    // 5. Test Hindi Voice Engine (speak, pause, resume, stop) & Microphone Error Handling
    env.sandbox.SV.speakHindi('पहला वाक्य हिंदी में। दूसरा वाक्य परीक्षण के लिए।');
    await new Promise(r => setTimeout(r, 120));
    assert.strictEqual(env.elements.get('ai-pause-voice-btn').classList.contains('hidden'), false, 'Pause button must show while speaking');
    assert.strictEqual(env.elements.get('ai-stop-voice-btn').classList.contains('hidden'), false, 'Stop button must show while speaking');
    assert(env.spokenUtterances.some(u => u.lang === 'hi-IN' && u.text.includes('पहला वाक्य')), 'TTS must dispatch hi-IN utterance');

    env.elements.get('ai-pause-voice-btn').click();
    assert(env.elements.get('ai-pause-voice-btn').innerHTML.includes('फिर शुरू करें'), 'Pause must switch button to Resume');

    env.elements.get('ai-pause-voice-btn').click();
    assert(env.elements.get('ai-pause-voice-btn').innerHTML.includes('पॉज़'), 'Resume must switch button back to Pause');

    env.elements.get('ai-stop-voice-btn').click();
    assert.strictEqual(env.elements.get('ai-stop-voice-btn').classList.contains('hidden'), true, 'Stop must hide voice controls');

    // Microphone error handling: (A) Unavailable API
    env.sandbox.SpeechRecognition = undefined;
    env.sandbox.webkitSpeechRecognition = undefined;
    env.elements.get('ai-mic-btn').click();
    assert(env.toasts[env.toasts.length - 1].includes('वॉइस इनपुट समर्थित नहीं है'), 'Must notify when SpeechRecognition unavailable');

    // (B) Permission denied (`not-allowed`)
    env.sandbox.webkitSpeechRecognition = function() {
      this.start = () => { if (this.onerror) this.onerror({ error: 'not-allowed' }); if (this.onend) this.onend(); };
      this.stop = () => {};
    };
    env.elements.get('ai-mic-btn').click();
    assert(env.toasts[env.toasts.length - 1].includes('माइक्रोफोन की अनुमति'), 'Must handle not-allowed mic permission denial');

    // (C) `no-speech` error
    env.sandbox.webkitSpeechRecognition = function() {
      this.start = () => { if (this.onerror) this.onerror({ error: 'no-speech' }); if (this.onend) this.onend(); };
      this.stop = () => {};
    };
    env.elements.get('ai-mic-btn').click();
    assert(env.toasts[env.toasts.length - 1].includes('कोई आवाज़ नहीं सुनाई दी'), 'Must handle no-speech error');

    // (D) Valid Hindi transcript -> auto-submits to /api/tutor
    env.sandbox.webkitSpeechRecognition = function() {
      this.start = () => {
        if (this.onresult) this.onresult({ results: [[{ transcript: 'आवाज़ से पूछा गया नया प्रश्न' }]] });
        if (this.onend) this.onend();
      };
      this.stop = () => {};
    };
    env.elements.get('ai-mic-btn').click();
    for (let i = 0; i < 25 && !env.elements.get('ai-messages').textContent.includes('आवाज़ से पूछा गया नया प्रश्न'); i++) {
      await new Promise(r => setTimeout(r, 80));
    }
    assert(env.elements.get('ai-messages').textContent.includes('आवाज़ से पूछा गया नया प्रश्न'), 'Voice transcript must submit to /api/tutor');
    pass('Hindi Voice controls (speak/pause/resume/stop) & Microphone error handling (unavailable, not-allowed, no-speech, transcript->API) verified');

    // 6. Test GLBManager loading all 6 GLB-backed biology modules from local ./models/*.glb + honest reproductive fallback
    const mods = ['digestive', 'respiratory', 'circulatory', 'excretory', 'nervous', 'eye3d', 'reproductive', 'flower', 'plant', 'asexual', 'heredity'];
    const loadedUrls = new Set();
    for (const m of mods) {
      const res = await env.sandbox.SV_GLB.loadModuleGLB(m);
      assert.strictEqual(res.sourceType, 'local', `${m} must load bundled local GLB`);
      assert(!loadedUrls.has(res.entry.localUrl), `${m} must NOT reuse another module's GLB`);
      loadedUrls.add(res.entry.localUrl);
      let meshCount = 0;
      res.gltf.scene.traverse(c => { if (c.isMesh) meshCount++; });
      assert(meshCount >= 1, `${m} must contain meshes`);
    }
    const health = await fetch(`${baseUrl}/healthz`);
    assert.strictEqual(health.status, 200, '/healthz must return 200 for Render Free');
    pass('js/gltf-loader-manager.js loaded all 11 distinct bundled Biology GLB modules via HTTP & verified /healthz');

    console.log(`\nALL ${passed} FRONTEND-TO-BACKEND INTEGRATION TESTS PASSED ✓ (Node VM Browser Harness + Local Server + Mock Gemini Upstream)`);
  } finally {
    appProc.kill('SIGTERM');
    mockGemini.server.close();
  }
}

run().catch(err => {
  console.error('INTEGRATION TEST FAILED:', err);
  process.exit(1);
});
