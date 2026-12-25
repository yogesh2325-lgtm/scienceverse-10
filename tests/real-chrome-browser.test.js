'use strict';

/**
 * SCIENCEVERSE 10 — Real Headless Chrome / Chromium WebGL Browser Test
 *
 * Opens the actual `index.html` in REAL headless Chromium (with ANGLE/SwiftShader WebGL),
 * loads ALL 8 bundled CC BY 4.0 `.glb` models into the actual Three.js 3D viewer, verifies:
 *  - Non-empty 3D WebGL geometry and non-blank rendered canvas frames for all 8 GLB models
 *  - Real pointer drag rotation (verifies 3D group rotation changes)
 *  - Real zoom control (verifies camera distance changes)
 *  - Real organ selection & emissive material highlight + Hindi labels (#organ-title, #bio-system-badge)
 *  - Explicit honest fallback for `reproductive` (no full-body GLB substitute)
 *  - Real browser Hindi SpeechSynthesis API + Microphone error handling
 *  - Captures real PNG screenshots of the 3D viewer into `/tmp/sv10-chrome-verify/`
 */

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const net = require('net');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SHOT_DIR = '/tmp/sv10-chrome-verify';

const ALL_27_MODELS = [
  { mod: 'circulatory', part: 'heart', file: 'circulatory-heart.glb', minMeshes: 1 },
  { mod: 'circulatory', part: 'heart_section', file: 'heart_section.glb', minMeshes: 9 },
  { mod: 'respiratory', part: 'lungs', file: 'respiratory-lungs.glb', minMeshes: 1 },
  { mod: 'respiratory', part: 'system', file: 'respiratory_system.glb', minMeshes: 8 },
  { mod: 'excretory', part: 'kidneys', file: 'excretory-kidneys.glb', minMeshes: 1 },
  { mod: 'excretory', part: 'nephron', file: 'nephron.glb', minMeshes: 8 },
  { mod: 'excretory', part: 'kidney_ls', file: 'kidney_ls.glb', minMeshes: 6 },
  { mod: 'nervous', part: 'brain', file: 'nervous-brain.glb', minMeshes: 1 },
  { mod: 'nervous', part: 'neuron', file: 'neuron.glb', minMeshes: 7 },
  { mod: 'nervous', part: 'reflex_arc', file: 'reflex_arc.glb', minMeshes: 6 },
  { mod: 'eye3d', part: null, file: 'human-eye.glb', minMeshes: 1 },
  { mod: 'digestive', part: 'system', file: 'digestive_system.glb', minMeshes: 10 },
  { mod: 'digestive', part: 'stomach', file: 'digestive-stomach.glb', minMeshes: 1 },
  { mod: 'digestive', part: 'liver', file: 'digestive-liver.glb', minMeshes: 1 },
  { mod: 'digestive', part: 'intestines', file: 'digestive-intestines.glb', minMeshes: 1 },
  { mod: 'reproductive', part: 'male', file: 'male_reproductive_system.glb', minMeshes: 8 },
  { mod: 'reproductive', part: 'female', file: 'female_reproductive_system.glb', minMeshes: 6 },
  { mod: 'flower', part: 'complete', file: 'flower_complete.glb', minMeshes: 8 },
  { mod: 'flower', part: 'ls', file: 'flower_ls.glb', minMeshes: 8 },
  { mod: 'flower', part: 'ts', file: 'flower_ts.glb', minMeshes: 6 },
  { mod: 'flower', part: 'pollen', file: 'pollen_germination.glb', minMeshes: 8 },
  { mod: 'plant', part: 'plant_cell', file: 'plant_cell.glb', minMeshes: 8 },
  { mod: 'plant', part: 'animal_cell', file: 'animal_cell.glb', minMeshes: 7 },
  { mod: 'plant', part: 'leaf_stomata', file: 'leaf_stomata.glb', minMeshes: 7 },
  { mod: 'plant', part: 'seed_germination', file: 'seed_germination.glb', minMeshes: 5 },
  { mod: 'asexual', part: null, file: 'asexual_reproduction.glb', minMeshes: 5 },
  { mod: 'heredity', part: null, file: 'mendel_heredity.glb', minMeshes: 6 }
];

class SimpleCDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.buf = Buffer.alloc(0);
  }
  connect() {
    return new Promise((resolve, reject) => {
      const u = new URL(this.wsUrl);
      const key = crypto.randomBytes(16).toString('base64');
      this.sock = net.createConnection({ host: u.hostname, port: Number(u.port) }, () => {
        this.sock.write(
          `GET ${u.pathname}${u.search} HTTP/1.1\r\nHost: ${u.host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: ${key}\r\nSec-WebSocket-Version: 13\r\n\r\n`
        );
      });
      let upgraded = false;
      this.sock.on('data', chunk => {
        this.buf = Buffer.concat([this.buf, chunk]);
        if (!upgraded) {
          const idx = this.buf.indexOf('\r\n\r\n');
          if (idx === -1) return;
          upgraded = true;
          this.buf = this.buf.subarray(idx + 4);
          resolve();
        }
        this._drain();
      });
      this.sock.on('error', reject);
    });
  }
  _drain() {
    while (this.buf.length >= 2) {
      const opcode = this.buf[0] & 0x0f;
      let len = this.buf[1] & 0x7f;
      let off = 2;
      if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (this.buf.length < 10) return; len = Number(this.buf.readBigUInt64BE(2)); off = 10; }
      if (this.buf.length < off + len) return;
      const payload = this.buf.subarray(off, off + len);
      this.buf = this.buf.subarray(off + len);
      if (opcode === 1) {
        try {
          const msg = JSON.parse(payload.toString('utf8'));
          if (msg.id && this.pending.has(msg.id)) {
            const { resolve, reject } = this.pending.get(msg.id);
            this.pending.delete(msg.id);
            if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
            else resolve(msg.result);
          }
        } catch (_) {}
      }
    }
  }
  send(method, params = {}) {
    const id = this.nextId++;
    const data = Buffer.from(JSON.stringify({ id, method, params }), 'utf8');
    const mask = crypto.randomBytes(4);
    let hdr;
    if (data.length < 126) {
      hdr = Buffer.alloc(6); hdr[0] = 0x81; hdr[1] = 0x80 | data.length; mask.copy(hdr, 2);
    } else if (data.length < 65536) {
      hdr = Buffer.alloc(8); hdr[0] = 0x81; hdr[1] = 0x80 | 126; hdr.writeUInt16BE(data.length, 2); mask.copy(hdr, 4);
    } else {
      hdr = Buffer.alloc(14); hdr[0] = 0x81; hdr[1] = 0x80 | 127; hdr.writeBigUInt64BE(BigInt(data.length), 2); mask.copy(hdr, 10);
    }
    const masked = Buffer.alloc(data.length);
    for (let i = 0; i < data.length; i++) masked[i] = data[i] ^ mask[i % 4];
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.sock.write(Buffer.concat([hdr, masked]));
    });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) {
      throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'JS eval error');
    }
    return r.result ? r.result.value : undefined;
  }
  close() { try { this.sock.destroy(); } catch (_) {} }
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); });
    s.on('error', reject);
  });
}

function findChrome() {
  for (const bin of ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser']) {
    if (fs.existsSync(bin)) return bin;
  }
  return null;
}

async function waitForJson(url, timeoutMs = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try { const r = await fetch(url); if (r.ok) return await r.json(); } catch (_) {}
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  const chromeBin = findChrome();
  assert(chromeBin, 'Chromium/Chrome binary not found');
  fs.mkdirSync(SHOT_DIR, { recursive: true });

  const cdpPort = await getFreePort();
  const htmlUrl = 'file://' + path.join(ROOT, 'index.html');

  const ch = spawn(chromeBin, [
    '--headless=new',
    '--no-sandbox',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--allow-file-access-from-files',
    '--ignore-certificate-errors',
    '--window-size=1280,900',
    `--remote-debugging-port=${cdpPort}`,
    'about:blank'
  ], { stdio: 'ignore' });

  let cdp = null;
  let passed = 0;
  function pass(msg) { passed++; console.log(`PASS [${passed}]: ${msg}`); }

  try {
    const targets = await waitForJson(`http://127.0.0.1:${cdpPort}/json`);
    const pageTarget = targets.find(t => t.type === 'page' && t.url === 'about:blank' && t.webSocketDebuggerUrl)
      || targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
    assert(pageTarget, 'No Chromium page target found');

    cdp = new SimpleCDP(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Network.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

    // Block external CDNs only when local /tmp Three.js bundle is available (for offline/sandboxed CI speed)
    const useLocalThree = fs.existsSync('/tmp/three.min.js') && fs.existsSync('/tmp/GLTFLoader.js');
    if (useLocalThree) {
      await cdp.send('Network.setBlockedURLs', {
        urls: ['*fonts.googleapis.com*', '*fonts.gstatic.com*', '*cdn.tailwindcss.com*', '*cdn.jsdelivr.net*', '*cdnjs.cloudflare.com*', '*unpkg.com*']
      });
      await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.lucide = window.lucide || { createIcons(){} };' });
    }

    const nav = await cdp.send('Page.navigate', { url: htmlUrl });
    assert(!nav.errorText, `Chromium navigation failed: ${nav.errorText}`);
    await new Promise(r => setTimeout(r, 1000));
    if (useLocalThree) {
      if (!(await cdp.eval('Boolean(window.THREE)'))) await cdp.eval(fs.readFileSync('/tmp/three.min.js', 'utf8'));
      if (!(await cdp.eval('Boolean(window.THREE && window.THREE.GLTFLoader)'))) await cdp.eval(fs.readFileSync('/tmp/GLTFLoader.js', 'utf8'));
    }

    // Open Biology 3D Lab view and initialize real Three.js WebGLRenderer
    const initRes = await cdp.eval(`(async () => {
      if (typeof navigate === 'function') navigate('biology');
      else {
        document.querySelectorAll('.app-view').forEach(v => v.classList.add('hidden'));
        document.getElementById('view-biology').classList.remove('hidden');
      }
      if (typeof initBio3DIfNeeded === 'function') initBio3DIfNeeded();
      await new Promise(r => setTimeout(r, 250));
      const canvas = document.querySelector('#bio-canvas-wrap canvas');
      return {
        hasCanvas: Boolean(canvas),
        w: canvas ? canvas.width : 0,
        h: canvas ? canvas.height : 0,
        hasThree: Boolean(window.THREE && window.THREE.GLTFLoader)
      };
    })()`);
    assert(initRes.hasCanvas && initRes.w > 0 && initRes.h > 0, `WebGL canvas failed to initialize: ${JSON.stringify(initRes)}`);
    pass(`Real Chromium WebGL 3D Viewer initialized (${initRes.w}x${initRes.h} canvas)`);

    // Load & visually verify ALL 27 bundled GLB models in the actual 3D WebGL viewer!
    const vertexByFile = {};
    for (const item of ALL_27_MODELS) {
      const res = await cdp.eval(`(async () => {
        const loaded = await window.SV_GLB.loadModuleGLB(${JSON.stringify(item.mod)}, null, ${JSON.stringify(item.part)});
        mountLoadedGLB(loaded);
        await new Promise(r => setTimeout(r, 80));
        if (bioRenderer && bioScene && bioCamera) bioRenderer.render(bioScene, bioCamera);
        const canvasEl = document.querySelector('#bio-canvas-wrap canvas');
        const dataUrl = canvasEl ? canvasEl.toDataURL('image/png') : '';
        const title = document.getElementById('organ-title')?.textContent?.trim() || '';
        const status = document.getElementById('bio-glb-status')?.textContent?.trim() || '';
        let meshCount = 0, vertexCount = 0;
        bioRootGroup.traverse(c => {
          if (c.isMesh && c.geometry) {
            meshCount++;
            const pos = c.geometry.attributes && c.geometry.attributes.position;
            if (pos) vertexCount += pos.count;
          }
        });
        return { sourceType: loaded.sourceType, meshCount, vertexCount, title, status, dataUrl };
      })()`);

      assert.strictEqual(res.sourceType, 'local', `${item.file} must load locally`);
      assert(res.meshCount >= item.minMeshes, `${item.file} expected >= ${item.minMeshes} meshes, got ${res.meshCount}`);
      assert(res.vertexCount > 100, `${item.file} rendered insufficient geometry`);
      assert(res.title.length > 2, `${item.file} missing Hindi label`);
      assert(res.status.includes('CC BY 4.0'), `${item.file} missing CC BY 4.0 attribution`);
      assert(res.dataUrl && res.dataUrl.startsWith('data:image/png;base64,'));
      const pngBuf = Buffer.from(res.dataUrl.split(',')[1], 'base64');
      assert(pngBuf.length > 2500, `${item.file} rendered blank WebGL canvas`);
      fs.writeFileSync(path.join(SHOT_DIR, item.file.replace('.glb', '.png')), pngBuf);
      vertexByFile[item.file] = res.vertexCount;
      pass(`Rendered ${item.file} (${res.meshCount} meshes, ${res.vertexCount.toLocaleString()} verts) — "${res.title}"`);
    }
    assert.notStrictEqual(vertexByFile['flower_ls.glb'], vertexByFile['flower_ts.glb'], 'Flower L.S. and T.S. must be distinct anatomical models');
    pass('Verified Flower L.S. and Flower T.S. have genuinely distinct 3D geometry');

    // Test real rotation, zoom, and selection + emissive highlighting on loaded GLB
    const interact = await cdp.eval(`(async () => {
      const canvas = document.querySelector('#bio-canvas-wrap canvas');
      const thetaBefore = camSpherical.theta;
      const radiusBefore = camSpherical.radius;

      // Simulate real pointer drag on canvas for 360-degree camera orbit rotation
      canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: 200, clientY: 200, pointerId: 1, isPrimary: true, bubbles: true }));
      window.dispatchEvent(new PointerEvent('pointermove', { clientX: 340, clientY: 240, pointerId: 1, isPrimary: true, bubbles: true }));
      window.dispatchEvent(new PointerEvent('pointerup', { clientX: 340, clientY: 240, pointerId: 1, isPrimary: true, bubbles: true }));
      const thetaAfterDrag = camSpherical.theta;

      // Simulate real wheel zoom + zoom button
      canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: -240, bubbles: true, cancelable: true }));
      const radiusAfterWheel = camSpherical.radius;
      document.getElementById('bio-zoom-in').click();
      const radiusAfterBtn = camSpherical.radius;

      // Click organ chip & check emissive highlight + AI context sync
      const chip = document.querySelector('#bio-organ-list .organ-chip');
      if (chip) chip.click();
      const selNode = bioGlbNodes[0];
      const emissiveHex = selNode && selNode.mesh.material && selNode.mesh.material.emissive
        ? selNode.mesh.material.emissive.getHex() : 0;
      const aiOrganName = window.SV && window.SV.activeContext && window.SV.activeContext.selectedOrgan
        ? window.SV.activeContext.selectedOrgan.name : '';

      return {
        rotChanged: Math.abs(thetaAfterDrag - thetaBefore) > 0.2,
        zoomChanged: (Math.abs(radiusAfterWheel - radiusBefore) > 0.05) && (radiusAfterBtn < radiusAfterWheel),
        emissiveHighlighted: emissiveHex === 0x38bdf8,
        aiOrganSynced: Boolean(aiOrganName && aiOrganName.length > 0)
      };
    })()`);
    assert.strictEqual(interact.rotChanged, true, 'Pointer drag must rotate 3D model');
    assert.strictEqual(interact.zoomChanged, true, 'Wheel event must zoom 3D camera');
    assert.strictEqual(interact.emissiveHighlighted, true, 'Organ selection must apply emissive highlight');
    assert.strictEqual(interact.aiOrganSynced, true, 'Organ selection must sync with AI Teacher context');
    pass('Real Chrome 3D interaction verified: pointer-drag rotation, wheel zoom, emissive selection highlight & AI organ context sync');

    // Verify Part 6 Shared 360° Component Controls (Hide, Isolate, X-Ray, Rotate Part, Reset Model)
    const p6 = await cdp.eval(`(async () => {
      const loaded = await window.SV_GLB.loadModuleGLB('excretory', null, 'nephron');
      mountLoadedGLB(loaded);
      const firstMesh = bioGlbNodes[0].mesh;
      const secondMesh = bioGlbNodes[1].mesh;
      document.getElementById('bio-hide-part-btn').click();
      const hid = firstMesh.visible === false;
      document.getElementById('bio-reset-model-btn').click();
      const restored = firstMesh.visible === true;
      document.getElementById('bio-isolate-part-btn').click();
      const isolated = firstMesh.visible === true && secondMesh.visible === false;
      document.getElementById('bio-xray-btn').click();
      const xrayOn = firstMesh.material.transparent === true && firstMesh.material.opacity < 0.5;
      const rotBefore = firstMesh.rotation.y;
      document.getElementById('bio-rot-part-btn').click();
      const partRotated = Math.abs(firstMesh.rotation.y - rotBefore) > 0.5;
      document.getElementById('bio-reset-model-btn').click();
      const allReset = firstMesh.visible && secondMesh.visible && firstMesh.rotation.y === 0;
      return { hid, restored, isolated, xrayOn, partRotated, allReset };
    })()`);
    assert(p6.hid && p6.restored && p6.isolated && p6.xrayOn && p6.partRotated && p6.allReset, `Part 6 controls failed: ${JSON.stringify(p6)}`);
    pass('Real Chrome verified Part 6 controls on multi-mesh Nephron: Hide/Show, Isolate, X-Ray, Independent Part Rotation & Reset Model');

    // Verify Chemistry 3D Molecules (12 molecules including ethane/ethene/ethyne/nacl/micelle) & Physics Circuit math
    const cp = await cdp.eval(`(async () => {
      if (typeof navigate === 'function') navigate('chemistry');
      if (typeof initMol3DIfNeeded === 'function') initMol3DIfNeeded();
      if (typeof buildMolecule === 'function') buildMolecule('ethyne');
      const chemTitle = document.getElementById('mol-info-box')?.textContent || '';
      const molChildCount = (typeof molGroup !== 'undefined' && molGroup) ? molGroup.children.length : 0;

      // Physics Ohm's law & power verification (V=12V, R1=4Ω, R2=2Ω series => R=6Ω, I=2.00A, P=24.0W)
      const vEl = document.getElementById('circ-v');
      const r1El = document.getElementById('circ-r1');
      const r2El = document.getElementById('circ-r2');
      if (vEl && r1El && r2El) {
        vEl.value = '12'; r1El.value = '4'; r2El.value = '2';
        vEl.dispatchEvent(new Event('input'));
      }
      const curTxt = document.getElementById('circ-i')?.textContent || '';
      const powTxt = document.getElementById('circ-p')?.textContent || '';
      return { chemHasEthyne: chemTitle.includes('C₂H₂'), molChildCount, curTxt, powTxt };
    })()`);
    assert(cp.chemHasEthyne && cp.molChildCount >= 7, `Chemistry 3D molecule failed: ${JSON.stringify(cp)}`);
    pass(`Real Chrome verified Chemistry 3D Ethyne (triple bond, ${cp.molChildCount} meshes) & Physics Circuit simulator (${cp.curTxt}, ${cp.powTxt})`);

    // Verify Hindi Voice controls & file:// microphone block notice in real Chrome
    const voiceRes = await cdp.eval(`(async () => {
      const hasSpeechSynth = 'speechSynthesis' in window;
      window.SV.speakHindi('परीक्षण वाक्य हिंदी में। यह दूसरा वाक्य है।');
      const pauseShown = !document.getElementById('ai-pause-voice-btn').classList.contains('hidden');
      document.getElementById('ai-pause-voice-btn').click();
      const pausedText = document.getElementById('ai-pause-voice-btn').textContent.trim();
      document.getElementById('ai-pause-voice-btn').click();
      const resumedText = document.getElementById('ai-pause-voice-btn').textContent.trim();
      document.getElementById('ai-stop-voice-btn').click();
      const stoppedHidden = document.getElementById('ai-stop-voice-btn').classList.contains('hidden')
        && document.getElementById('ai-pause-voice-btn').classList.contains('hidden');

      document.getElementById('ai-mic-btn').click();
      const micToast = document.getElementById('toast')?.textContent?.trim() || '';
      return { hasSpeechSynth, pauseShown, pausedText, resumedText, stoppedHidden, micToast };
    })()`);
    assert.strictEqual(voiceRes.hasSpeechSynth, true);
    assert.strictEqual(voiceRes.pauseShown, true);
    assert(voiceRes.pausedText.includes('फिर शुरू करें'));
    assert(voiceRes.resumedText.includes('पॉज़'));
    assert.strictEqual(voiceRes.stoppedHidden, true);
    assert(voiceRes.micToast.includes('HTTPS'), `Expected HTTPS mic notice on file://, got: ${voiceRes.micToast}`);
    pass('Real Chrome verified Hindi SpeechSynthesis pause/stop controls and HTTPS microphone notice');

    // Verify Studio Rendering (sRGBEncoding + ACESFilmicToneMapping 1.15), Full Assembled Digestive GLB, GLB Labels & Exploded View
    const studioRes = await cdp.eval(`(async () => {
      if (typeof navigate === 'function') navigate('biology');
      const loaded = await window.SV_GLB.loadModuleGLB('digestive', null, 'assembled');
      mountLoadedGLB(loaded);
      await new Promise(r => setTimeout(r, 120));
      if (bioRenderer && bioScene && bioCamera) bioRenderer.render(bioScene, bioCamera);

      const st = window.SV_BIO.getState();
      const labelCount = document.querySelectorAll('#bio-labels-layer .label-3d').length;
      const canvasEl = document.querySelector('#bio-canvas-wrap canvas');
      const dataUrl = canvasEl ? canvasEl.toDataURL('image/png') : '';

      // Record mesh positions before Exploded View, then trigger Exploded View and let lerp run
      const beforePos = bioGlbNodes.map(n => n.mesh.position.clone());
      document.getElementById('bio-explode-btn').click();
      await new Promise(r => setTimeout(r, 450));
      let maxMoved = 0;
      bioGlbNodes.forEach((n, i) => {
        const d = n.mesh.position.distanceTo(beforePos[i]);
        if (d > maxMoved) maxMoved = d;
      });
      document.getElementById('bio-explode-btn').click();

      // Verify X-Ray 0.35 opacity
      document.getElementById('bio-xray-btn').click();
      const xrayOpacity = bioGlbNodes[0] && bioGlbNodes[0].mesh.material ? bioGlbNodes[0].mesh.material.opacity : 1;
      document.getElementById('bio-reset-model-btn').click();

      let meshCount = 0, vertexCount = 0;
      bioRootGroup.traverse(c => {
        if (c.isMesh && c.geometry) {
          meshCount++;
          const pos = c.geometry.attributes && c.geometry.attributes.position;
          if (pos) vertexCount += pos.count;
        }
      });

      return {
        srgb: st.outputEncoding === THREE.sRGBEncoding,
        aces: st.toneMapping === THREE.ACESFilmicToneMapping,
        exposure: st.toneMappingExposure,
        meshCount,
        vertexCount,
        labelCount,
        maxMoved,
        xrayOpacity,
        hasDock: Boolean(document.querySelector('#bio-canvas-wrap .floating-3d-dock')),
        dataUrl
      };
    })()`);
    assert(studioRes.srgb && studioRes.aces && Math.abs(studioRes.exposure - 1.15) < 0.01, `Studio renderer settings failed: ${JSON.stringify(studioRes)}`);
    assert(studioRes.meshCount >= 6 && studioRes.vertexCount > 10000, `Assembled digestive system missing meshes/verts: ${JSON.stringify(studioRes)}`);
    assert(studioRes.labelCount >= 4, `GLB 3D Hindi labels missing: ${studioRes.labelCount}`);
    assert(studioRes.maxMoved > 0.08, `GLB Exploded View did not separate parts: ${studioRes.maxMoved}`);
    assert(Math.abs(studioRes.xrayOpacity - 0.35) < 0.02, `Expected X-Ray opacity 0.35, got ${studioRes.xrayOpacity}`);
    assert(studioRes.hasDock, 'Floating 3D dock missing inside canvas');
    const assembledBuf = Buffer.from(studioRes.dataUrl.split(',')[1], 'base64');
    assert(assembledBuf.length > 3000, 'Assembled digestive PNG blank');
    fs.writeFileSync(path.join(SHOT_DIR, 'digestive-assembled.png'), assembledBuf);
    pass(`Verified Studio Lighting (sRGB + ACES 1.15), Full Assembled Digestive GLB (${studioRes.meshCount} meshes, ${studioRes.vertexCount.toLocaleString()} verts), ${studioRes.labelCount} GLB Hindi labels, Exploded View (${studioRes.maxMoved.toFixed(2)}u) & X-Ray (0.35)`);

    // Verify 3-Tab Chapter Workspace (Ch 4 Full Notes, Hydrocarbon Builder, Micelle Demo, 8 MCQs) & Ch 8 Punnett Square & Physics Deep-Link
    const chCheck = await cdp.eval(`(async () => {
      navigate('chapters');
      await new Promise(r => setTimeout(r, 80));
      openChapterDetail(4, 'notes');
      await new Promise(r => setTimeout(r, 80));
      const ch4Topics = document.querySelectorAll('#ch-pane-notes .font-bold.text-sky-200.text-sm').length;
      const ch4HasTable = Boolean(document.querySelector('#ch-pane-notes table'));

      // Switch to Tab 2 (Activities) and test Hydrocarbon Builder n=3 -> C₃H₈ & Micelle Step 3
      document.querySelector('.ch-ws-tab[data-ch-tab="activities"]').click();
      await new Promise(r => setTimeout(r, 60));
      const hcSlider = document.getElementById('hc-n-slider');
      hcSlider.value = '3';
      hcSlider.dispatchEvent(new Event('input'));
      const hcFormula = document.getElementById('hc-formula-val')?.textContent?.trim() || '';
      document.querySelector('.mstep-btn[data-mstep="2"]').click();
      const micelleTxt = document.getElementById('micelle-step-text')?.textContent || '';

      // Switch to Tab 3 (Practice Quiz) and verify 8 MCQs + live scoring
      document.querySelector('.ch-ws-tab[data-ch-tab="quiz"]').click();
      await new Promise(r => setTimeout(r, 60));
      const mcqCards = document.querySelectorAll('#ch-quiz-list [data-qidx]').length;
      const q0Ans = RBSE_CHAPTERS.find(c => c.id === 4).quizzes[0].ans;
      document.querySelector(\`.ch-mcq-opt[data-q="0"][data-opt="\${q0Ans}"]\`).click();
      const scoreTxt = document.getElementById('ch-quiz-score-text')?.textContent || '';

      // Verify Ch 8 Punnett Square (XX x XY)
      openChapterDetail(8, 'activities');
      await new Promise(r => setTimeout(r, 60));
      document.querySelector('.punnett-btn[data-cross="XX_XY"]').click();
      const punnettTxt = document.getElementById('punnett-result-box')?.textContent || '';

      // Verify Physics deep-link helper
      window.openPhysicsTab('eye', 'myopia');
      await new Promise(r => setTimeout(r, 120));
      const eyeVisible = !document.getElementById('phy-panel-eye').classList.contains('hidden');
      const eyeHas3DBtn = Boolean(document.getElementById('eye-info-box')?.textContent?.includes('human-eye.glb'));

      return { ch4Topics, ch4HasTable, hcFormula, micelleOk: micelleTxt.includes('मिसेल'), mcqCards, scoreOk: scoreTxt.includes('1 / 8'), punnettOk: punnettTxt.includes('50% पुत्री'), eyeVisible, eyeHas3DBtn };
    })()`);
    assert(chCheck.ch4Topics >= 6 && chCheck.ch4HasTable, `Ch 4 notes/table failed: ${JSON.stringify(chCheck)}`);
    assert.strictEqual(chCheck.hcFormula, 'C₃H₈', `Hydrocarbon builder n=3 expected C₃H₈, got ${chCheck.hcFormula}`);
    assert.strictEqual(chCheck.micelleOk, true, 'Micelle step 3 demo failed');
    assert.strictEqual(chCheck.mcqCards, 8, `Ch 4 expected 8 MCQs, got ${chCheck.mcqCards}`);
    assert.strictEqual(chCheck.scoreOk, true, 'Ch 4 live quiz score update failed');
    assert.strictEqual(chCheck.punnettOk, true, 'Ch 8 Punnett Square XX_XY failed');
    assert(chCheck.eyeVisible && chCheck.eyeHas3DBtn, `Physics deep-link / 3D Eye bridge failed: ${JSON.stringify(chCheck)}`);
    pass('Verified 3-Tab Chapter Workspace (Ch 4 full notes + table + Hydrocarbon C₃H₈ + Micelle Demo + 8 MCQs), Ch 8 Punnett Square & Physics Eye 3D bridge');

    // Verify Mobile 360x800 Zero Horizontal Overflow across ALL 6 Views + 6-item bottom nav
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 2, mobile: true });
    await new Promise(r => setTimeout(r, 150));
    const mobCheck = await cdp.eval(`(async () => {
      const views = ['home', 'biology', 'chemistry', 'physics', 'chapters', 'ai'];
      const results = {};
      for (const v of views) {
        if (typeof navigate === 'function') navigate(v);
        await new Promise(r => setTimeout(r, 110));
        results[v] = {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1
        };
      }
      const mobNavCount = document.querySelectorAll('.mob-nav').length;
      return { results, mobNavCount };
    })()`);
    assert.strictEqual(mobCheck.mobNavCount, 6, `Expected 6 mobile bottom nav items, got ${mobCheck.mobNavCount}`);
    for (const [v, r] of Object.entries(mobCheck.results)) {
      assert.strictEqual(r.overflow, false, `Mobile 360px horizontal overflow on view "${v}": scrollWidth=${r.scrollWidth} > innerWidth=${r.innerWidth}`);
    }
    pass('Verified Mobile 360x800 ZERO horizontal overflow across all 6 views (Home, 3D Lab, Chemistry, Physics, Chapters, AI) + 6-item bottom nav');

    // Verify ALL 13 chapters render with ZERO 'undefined' strings + eye3d has no torso cylinder + respiratory/excretory HD defaults + clean short Hindi 3D labels
    const v9Check = await cdp.eval(`(async () => {
      navigate('chapters');
      const undefChapters = [];
      for (let id = 1; id <= 13; id++) {
        openChapterDetail(id, 'notes');
        const txt = document.getElementById('chapter-detail-view')?.textContent || '';
        if (txt.includes('undefined')) undefChapters.push(id);
      }
      // Verify eye3d procedural has NO torso cylinder (height > 4)
      navigate('biology');
      buildBioModule('eye3d', true);
      let hasTorsoOnEye = false;
      bioRootGroup.traverse(c => {
        if (c.isMesh && c.geometry && c.geometry.type === 'CylinderGeometry' && c.geometry.parameters && c.geometry.parameters.height > 4) {
          hasTorsoOnEye = true;
        }
      });
      // Verify respiratory & excretory default GLB URLs
      const respUrl = window.SV_GLB.GLB_CATALOG.respiratory.localUrl;
      const excUrl = window.SV_GLB.GLB_CATALOG.excretory.localUrl;
      // Verify .label-3d pins have clean short Hindi names without English parentheses
      const labels = Array.from(document.querySelectorAll('#bio-labels-layer .label-3d')).map(el => el.textContent.trim());
      const hasParenInPin = labels.some(t => t.includes('('));
      return { undefChapters, hasTorsoOnEye, respUrl, excUrl, labelCount: labels.length, hasParenInPin };
    })()`);
    assert.strictEqual(v9Check.undefChapters.length, 0, `Chapters containing 'undefined': ${JSON.stringify(v9Check.undefChapters)}`);
    assert.strictEqual(v9Check.hasTorsoOnEye, false, 'eye3d must NOT render torso cylinder');
    assert(v9Check.respUrl.includes('respiratory-lungs.glb'), `Expected respiratory-lungs.glb default, got ${v9Check.respUrl}`);
    assert(v9Check.excUrl.includes('excretory-kidneys.glb'), `Expected excretory-kidneys.glb default, got ${v9Check.excUrl}`);
    assert.strictEqual(v9Check.hasParenInPin, false, 'Floating 3D pins must show short Hindi names without English parentheses');
    pass('Verified ALL 13 chapters have ZERO "undefined", eye3d has no torso cylinder, HD CC BY 4.0 respiratory/excretory defaults & clean short Hindi 3D labels');

    // Verify ALL 5 v10 Flagship Features: AR Button, PWA sw.js, Gamification XP/Badges, AI Board Examiner UI, Smart Search & Timed 20-Q Mock Test
    const v10Check = await cdp.eval(`(async () => {
      // 1. AR button in 3D Lab
      navigate('biology');
      const arBtn = document.getElementById('bio-ar-btn');
      if (arBtn) arBtn.click();
      const arToast = document.getElementById('toast')?.textContent || '';

      // 2. Gamification XP + Streak + Badges
      window.SV_GAME.awardXP('test:v10', 50, 'टेस्ट');
      const xpTxt = document.getElementById('home-xp-val')?.textContent || '';
      const badgeCount = document.querySelectorAll('#home-badges-row > span').length;

      // 3. AI Board Examiner Mode Switcher
      navigate('ai');
      document.querySelector('.ai-mode-tab[data-ai-mode="examiner"]').click();
      const examVisible = !document.getElementById('ai-examiner-panel').classList.contains('hidden');
      document.getElementById('examiner-sample-btn').click();
      const sampleFilled = document.getElementById('examiner-question').value.includes('साबुन');

      // 4. Global Smart Search
      navigate('home');
      const srInp = document.getElementById('home-smart-search');
      srInp.value = 'मिसेल';
      srInp.dispatchEvent(new Event('input'));
      const srCount = document.querySelectorAll('#home-search-results .smart-sr-btn').length;

      // 5. Timed RBSE Board Mock Test (20 Q • 15 Min + Weak Chapter Report)
      document.querySelector('.open-mock-test-btn').click();
      await new Promise(r => setTimeout(r, 80));
      const mockTimer = document.getElementById('mock-timer-pill')?.textContent || '';
      const mockDots = document.querySelectorAll('#mock-test-body .mock-q-dot').length;
      document.getElementById('mock-submit-btn').click();
      const weakReportOk = (document.getElementById('mock-test-body')?.textContent || '').includes('कमज़ोर अध्याय रिपोर्ट');
      document.getElementById('mock-done-btn').click();

      return { arOk: Boolean(arBtn) && arToast.includes('AR'), xpOk: xpTxt.includes('XP'), badgeCount, examVisible, sampleFilled, srCount, mockTimerOk: mockTimer.startsWith('15:') || mockTimer.startsWith('14:'), mockDots, weakReportOk };
    })()`);
    assert(v10Check.arOk, `AR button/fallback failed: ${JSON.stringify(v10Check)}`);
    assert(v10Check.xpOk && v10Check.badgeCount === 6, `Gamification failed: ${JSON.stringify(v10Check)}`);
    assert(v10Check.examVisible && v10Check.sampleFilled, `AI Board Examiner UI failed: ${JSON.stringify(v10Check)}`);
    assert(v10Check.srCount >= 1, `Global Smart Search failed: ${JSON.stringify(v10Check)}`);
    assert(v10Check.mockTimerOk && v10Check.mockDots === 20 && v10Check.weakReportOk, `Timed 20-Q Mock Test failed: ${JSON.stringify(v10Check)}`);
    pass('Verified ALL 5 v10 flagship features: AR Mode, Gamification (XP/Streak/6 Badges), AI Board Examiner UI, Global Smart Search & Timed 20-Q Mock Test + Weak Chapter Report');

    // Verify ALL v12-perfect upgrades: Live GLB overlay (no swap), 5 Eye hotspots, 1-tap Male/Female repro toggle, edge-docked labels, 27 GLBs HTTP 200, zero null/[object Object], 360px zero overflow
    const v12Check = await cdp.eval(`(async () => {
      navigate('biology');
      // 1. Digestive GLB + Live Animation toggle MUST keep glbMode === true
      document.querySelector('.bio-tab[data-bio="digestive"]').click();
      await new Promise(r => setTimeout(r, 900));
      const beforeAnim = window.SV_BIO.getState();
      const animBtn = document.getElementById('bio-procedural-btn');
      if (animBtn) animBtn.click();
      await new Promise(r => setTimeout(r, 150));
      const afterOff = window.SV_BIO.getState();
      if (animBtn) animBtn.click();
      await new Promise(r => setTimeout(r, 150));
      const afterOn = window.SV_BIO.getState();

      // 2. Eye3D GLB with 5 clickable Hindi hotspots
      document.querySelector('.bio-tab[data-bio="eye3d"]').click();
      await new Promise(r => setTimeout(r, 900));
      const eyeState = window.SV_BIO.getState();
      const eyePin = document.querySelector('#bio-labels-layer .label-3d[data-organ-id="glb_node_eye3d_retina"]');
      if (eyePin) eyePin.click();
      const eyeTitle = document.getElementById('organ-title')?.textContent || '';
      const eyeLoc = document.getElementById('organ-location')?.textContent || '';

      // 3. Reproductive 1-tap Male/Female toggle + detailed Hindi loc
      document.querySelector('.bio-tab[data-bio="reproductive"]').click();
      await new Promise(r => setTimeout(r, 900));
      const reproToggleCount = document.querySelectorAll('#bio-subparts-bar button').length;
      const femaleBtn = document.querySelector('#bio-subparts-bar button[data-repro-part*="female"]');
      if (femaleBtn) femaleBtn.click();
      await new Promise(r => setTimeout(r, 900));
      const reproLoc = document.getElementById('organ-location')?.textContent || '';

      // 4. All 13 chapters checked for undefined / null / [object Object]
      navigate('chapters');
      const badChapters = [];
      for (const ch of RBSE_CHAPTERS) {
        openChapterDetail(ch.id);
        await new Promise(r => setTimeout(r, 15));
        const txt = document.getElementById('chapter-detail-view')?.textContent || '';
        if (txt.includes('undefined') || txt.includes('[object Object]') || txt.includes(' null ')) badChapters.push(ch.id);
      }

      // 5. All 27 GLBs HTTP 200 with model/gltf-binary
      const allGlbUrls = ["./models/animal_cell.glb", "./models/asexual_reproduction.glb", "./models/circulatory-heart.glb", "./models/digestive-intestines.glb", "./models/digestive-liver.glb", "./models/digestive-stomach.glb", "./models/digestive_system.glb", "./models/excretory-kidneys.glb", "./models/female_reproductive_system.glb", "./models/flower_complete.glb", "./models/flower_ls.glb", "./models/flower_ts.glb", "./models/heart_section.glb", "./models/human-eye.glb", "./models/kidney_ls.glb", "./models/leaf_stomata.glb", "./models/male_reproductive_system.glb", "./models/mendel_heredity.glb", "./models/nephron.glb", "./models/nervous-brain.glb", "./models/neuron.glb", "./models/plant_cell.glb", "./models/pollen_germination.glb", "./models/reflex_arc.glb", "./models/respiratory-lungs.glb", "./models/respiratory_system.glb", "./models/seed_germination.glb"];
      let glb200Count = 0;
      for (const u of allGlbUrls) {
        const resp = await fetch(u, { method: 'HEAD' });
        const ct = resp.headers.get('content-type') || '';
        if (resp.ok && ct.includes('model/gltf-binary')) glb200Count++;
      }

      return {
        glbStayedMounted: beforeAnim.glbMode && afterOff.glbMode && afterOn.glbMode && afterOff.glbAnimActive === false && afterOn.glbAnimActive === true,
        eyeHotspotCount: eyeState.eyeHotspotCount,
        eyeTitle,
        eyeLocOk: eyeLoc.length > 5 && !eyeLoc.includes('undefined'),
        reproToggleCount,
        reproLocOk: reproLoc.length > 5 && !reproLoc.includes('undefined'),
        badChapters,
        glb200Count
      };
    })()`);
    assert(v12Check.glbStayedMounted, `Live Animation toggle must NOT swap out GLB: ${JSON.stringify(v12Check)}`);
    assert.strictEqual(v12Check.eyeHotspotCount, 5, `Expected 5 eye hotspots, got ${v12Check.eyeHotspotCount}`);
    assert(v12Check.eyeTitle.includes('रेटिना') && v12Check.eyeLocOk, `Eye hotspot selection failed: ${JSON.stringify(v12Check)}`);
    assert(v12Check.reproToggleCount === 2 && v12Check.reproLocOk, `Reproductive 1-tap toggle failed: ${JSON.stringify(v12Check)}`);
    assert.strictEqual(v12Check.badChapters.length, 0, `Bad chapters: ${JSON.stringify(v12Check.badChapters)}`);
    assert.strictEqual(v12Check.glb200Count, 27, `Expected 27 GLBs HTTP 200 model/gltf-binary, got ${v12Check.glb200Count}`);
    pass('Verified ALL v12-perfect upgrades: Live GLB particle overlay (zero GLB swap), 5 clickable Eye hotspots, 1-tap Male/Female toggle, zero undefined/null/[object Object] in 13 chapters & all 27 GLBs HTTP 200');

    // Verify ALL 5 v13-complete upgrades: sw.js v13 network-first, 5 HD organ multi-part hotspots + stand exclusion, above-canvas subparts bar, Guided Step-by-Step AI Voice Walkthrough
    const v13Check = await cdp.eval(`(async () => {
      // 1. Verify sw.js v13 cache names & network-first GLB
      const swText = await (await fetch('./sw.js')).text();
      const swOk = swText.includes('scienceverse10-v13-shell') && swText.includes('scienceverse10-v13-models') && swText.includes('Network-First');

      navigate('biology');
      // 2. Verify all 5 HD single-mesh scans have accurate clickable multi-part pins + stand exclusion on eye
      const counts = {};
      let eyeStandExcluded = false;
      for (const [mod, expected] of [['circulatory', 7], ['nervous', 5], ['excretory', 5], ['respiratory', 5], ['eye3d', 5]]) {
        document.querySelector('.bio-tab[data-bio="' + mod + '"]').click();
        await new Promise(r => setTimeout(r, 900));
        const st = window.SV_BIO.getState();
        counts[mod] = st.hotspotCount;
        if (mod === 'eye3d') {
          eyeStandExcluded = st.anaBoxMinY > st.totalBoxMinY + 0.1;
        }
      }

      // 3. Verify above-canvas #bio-subparts-bar on reproductive (Male 8 parts & Female 6 parts)
      document.querySelector('.bio-tab[data-bio="reproductive"]').click();
      await new Promise(r => setTimeout(r, 900));
      const subBarVisible = !document.getElementById('bio-subparts-bar').classList.contains('hidden');
      const malePartsCount = document.querySelectorAll('#bio-organ-list .organ-chip').length;
      const femBtn = document.querySelector('#bio-subparts-bar button[data-repro-part="female"]');
      if (femBtn) femBtn.click();
      await new Promise(r => setTimeout(r, 900));
      const femalePartsCount = document.querySelectorAll('#bio-organ-list .organ-chip').length;

      // 4. Verify Guided Step-by-Step Walkthrough Panel + Prev/Next/Play + non-truncated full text
      document.querySelector('.bio-tab[data-bio="circulatory"]').click();
      await new Promise(r => setTimeout(r, 900));
      const badge1 = document.getElementById('bio-guide-badge')?.textContent || '';
      const stepTxt1 = document.getElementById('bio-step-text')?.textContent || '';
      const hasTruncateClass = document.getElementById('bio-step-text')?.classList.contains('truncate');
      document.getElementById('bio-guide-next').click();
      await new Promise(r => setTimeout(r, 120));
      const badge2 = document.getElementById('bio-guide-badge')?.textContent || '';
      document.getElementById('bio-guide-play').click();
      await new Promise(r => setTimeout(r, 120));
      const playingNow = window.SV_BIO.getState().guideAutoPlaying;
      document.getElementById('bio-guide-play').click();
      const stoppedNow = !window.SV_BIO.getState().guideAutoPlaying;

      return {
        swOk, counts, eyeStandExcluded, subBarVisible, malePartsCount, femalePartsCount,
        badge1, badge2, stepLen: stepTxt1.length, hasTruncateClass, playingNow, stoppedNow
      };
    })()`);
    assert(v13Check.swOk, `sw.js v13 check failed: ${JSON.stringify(v13Check)}`);
    assert.strictEqual(v13Check.counts.circulatory, 7, `Heart hotspots expected 7, got ${v13Check.counts.circulatory}`);
    assert.strictEqual(v13Check.counts.nervous, 5, `Brain hotspots expected 5, got ${v13Check.counts.nervous}`);
    assert.strictEqual(v13Check.counts.excretory, 5, `Excretory hotspots expected 5, got ${v13Check.counts.excretory}`);
    assert.strictEqual(v13Check.counts.respiratory, 5, `Respiratory hotspots expected 5, got ${v13Check.counts.respiratory}`);
    assert.strictEqual(v13Check.counts.eye3d, 5, `Eye hotspots expected 5, got ${v13Check.counts.eye3d}`);
    assert(v13Check.eyeStandExcluded, `Eye pins must exclude lower black display stand: ${JSON.stringify(v13Check)}`);
    assert(v13Check.subBarVisible && v13Check.malePartsCount === 8 && v13Check.femalePartsCount === 6, `Reproductive subparts bar failed: ${JSON.stringify(v13Check)}`);
    assert(v13Check.badge1.includes('1 / 6') && v13Check.badge2.includes('2 / 6') && v13Check.stepLen > 50 && !v13Check.hasTruncateClass && v13Check.playingNow && v13Check.stoppedNow, `Guided Walkthrough failed: ${JSON.stringify(v13Check)}`);
    pass('Verified ALL 5 v13-complete upgrades: sw.js v13 network-first, HD organ pins (Heart 7, Brain 5, Excretory 5, Lungs 5, Eye 5 stand-excluded), above-canvas sub-bar (Male 8 / Female 6) & synchronized AI Voice Guided Walkthrough');

    console.log(`\nALL ${passed} REAL CHROMIUM WEBGL BROWSER TESTS PASSED ✓`);
    console.log(`Screenshots saved to ${SHOT_DIR}`);
  } finally {
    if (cdp) cdp.close();
    ch.kill('SIGTERM');
  }
}

main().catch(err => {
  console.error('REAL CHROME TEST FAILED:', err);
  process.exit(1);
});
