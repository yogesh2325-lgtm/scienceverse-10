// SCIENCEVERSE 10 — Physics Interactive Lab (Mobile-First Touch & HiDPI Edition)
// ==================== PHYSICS INTERACTIVE LAB ====================
  let activePhyTab = 'optics';

  function setPhysicsTab(tabKey) {
    activePhyTab = tabKey || 'optics';
    document.querySelectorAll('.phy-tab').forEach(b => {
      const on = b.dataset.phy === activePhyTab;
      b.className = 'phy-tab shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold transition ' +
        (on ? 'bg-amber-500/25 border border-amber-400/60 text-white shadow-sm shadow-amber-500/20' : 'bg-white/5 border border-white/10 text-slate-300 hover:text-white');
    });
    document.querySelectorAll('.phy-panel').forEach(p => p.classList.add('hidden'));
    const panel = document.getElementById('phy-panel-' + activePhyTab);
    if (panel) panel.classList.remove('hidden');
    setTimeout(resizePhysicsCanvases, 50);
  }

  document.querySelectorAll('.phy-tab').forEach(btn => btn.addEventListener('click', () => {
    setPhysicsTab(btn.dataset.phy);
  }));

  function sizeHiDPICanvas(c) {
    if (!c || !c.parentElement || c.parentElement.clientWidth <= 0) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = c.parentElement.clientWidth;
    const h = c.parentElement.clientHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function resizePhysicsCanvases() {
    ['optics-canvas', 'eye-canvas', 'circuit-canvas', 'magnet-canvas'].forEach(id => {
      const c = document.getElementById(id);
      if (c) sizeHiDPICanvas(c);
    });
    drawOptics();
    drawEye();
  }

  function drawArrowHead(ctx, x1, y1, x2, y2, color, size = 7) {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(mx + Math.cos(ang) * size, my + Math.sin(ang) * size);
    ctx.lineTo(mx + Math.cos(ang + 2.5) * size, my + Math.sin(ang + 2.5) * size);
    ctx.lineTo(mx + Math.cos(ang - 2.5) * size, my + Math.sin(ang - 2.5) * size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ==================== Physics 1: Ray Optics (Touch-Draggable Object u) ====================
  let optType = 'concave-mirror';
  function setOpticsType(type) {
    optType = type;
    document.querySelectorAll('.opt-type').forEach(x => {
      const on = x.dataset.opt === optType;
      x.className = 'opt-type shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-semibold transition ' +
        (on ? 'bg-sky-500/25 border border-sky-400/50 text-white' : 'bg-white/5 border border-white/10 text-slate-300 hover:text-white');
    });
    drawOptics();
  }
  document.querySelectorAll('.opt-type').forEach(b => b.addEventListener('click', () => setOpticsType(b.dataset.opt)));
  const optUSlider = document.getElementById('opt-u-slider');
  const optFSlider = document.getElementById('opt-f-slider');
  if (optUSlider) optUSlider.addEventListener('input', drawOptics);
  if (optFSlider) optFSlider.addEventListener('input', drawOptics);

  // Touch & pointer drag directly on Optics canvas to slide Object distance u
  const optCanvasEl = document.getElementById('optics-canvas');
  if (optCanvasEl) {
    optCanvasEl.style.touchAction = 'none';
    let draggingOptObj = false;
    const updateUFromClientX = (clientX) => {
      const rect = optCanvasEl.getBoundingClientRect();
      if (!rect.width) return;
      const cx = rect.width / 2;
      const scale = Math.min(rect.width / 140, 4.2);
      const localX = clientX - rect.left;
      const uVal = Math.round(Math.max(8, Math.min(60, (cx - localX) / scale)));
      if (optUSlider) {
        optUSlider.value = String(uVal);
        drawOptics();
      }
    };
    optCanvasEl.addEventListener('pointerdown', e => {
      draggingOptObj = true;
      updateUFromClientX(e.clientX);
    });
    window.addEventListener('pointermove', e => {
      if (!draggingOptObj) return;
      updateUFromClientX(e.clientX);
    });
    window.addEventListener('pointerup', () => { draggingOptObj = false; });
  }

  function drawOptics() {
    const c = document.getElementById('optics-canvas');
    const sized = sizeHiDPICanvas(c);
    if (!sized) return;
    const { ctx, w, h } = sized;
    const cy = h / 2, cx = w / 2;
    ctx.clearRect(0, 0, w, h);

    const uMag = Number(optUSlider ? optUSlider.value : 30);
    const fMag = Number(optFSlider ? optFSlider.value : 15);
    const u = -uMag;
    const isMirror = optType.includes('mirror');
    const f = (optType === 'concave-mirror' || optType === 'concave-lens') ? -fMag : fMag;

    let v, m;
    if (isMirror) {
      const denom = (1 / f) - (1 / u);
      v = Math.abs(denom) < 1e-4 ? Infinity : 1 / denom;
      m = isFinite(v) ? -v / u : Infinity;
      document.getElementById('opt-formula').textContent = '1/f = 1/v + 1/u';
    } else {
      const denom = (1 / f) + (1 / u);
      v = Math.abs(denom) < 1e-4 ? Infinity : 1 / denom;
      m = isFinite(v) ? v / u : Infinity;
      document.getElementById('opt-formula').textContent = '1/f = 1/v − 1/u';
    }

    document.getElementById('opt-u-val').textContent = `${u} cm`;
    document.getElementById('opt-f-val').textContent = `${f > 0 ? '+' : ''}${f} cm`;
    document.getElementById('opt-v-val').textContent = isFinite(v) ? `${v.toFixed(1)} cm` : 'अनंत (∞)';
    document.getElementById('opt-m-val').textContent = isFinite(m) ? `${m.toFixed(2)}×` : 'अत्यंत बड़ा';

    let nature = 'अनंत पर अत्यंत विवर्धित प्रतिबिंब';
    if (isFinite(m)) {
      const realVirtual = m < 0 ? 'वास्तविक और उल्टा' : 'आभासी और सीधा';
      const size = Math.abs(m) > 1.05 ? 'बड़ा (विवर्धित)' : (Math.abs(m) < 0.95 ? 'छोटा' : 'समान आकार');
      nature = `${realVirtual}, ${size}`;
    }
    document.getElementById('opt-nature').textContent = nature;

    // Subtle touch hint
    ctx.fillStyle = 'rgba(148,163,184,0.65)';
    ctx.font = '10px "Noto Sans Devanagari", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('टिप: बिंब (नीला तीर) को उंगली/माउस से दाएँ-बाएँ खींचें', 12, 18);

    // Principal Axis
    const scale = Math.min(w / 140, 4.2);
    ctx.strokeStyle = 'rgba(148,163,184,0.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(12, cy); ctx.lineTo(w - 12, cy); ctx.stroke();

    // Draw Mirror or Lens
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5;
    ctx.beginPath();
    if (optType === 'concave-mirror') { ctx.arc(cx - 80, cy, 80, -0.58, 0.58); }
    else if (optType === 'convex-mirror') { ctx.arc(cx + 80, cy, 80, Math.PI - 0.58, Math.PI + 0.58); }
    else if (optType === 'convex-lens') { ctx.ellipse(cx, cy, 10, 75, 0, 0, Math.PI * 2); }
    else { ctx.moveTo(cx - 8, cy - 75); ctx.quadraticCurveTo(cx + 4, cy, cx - 8, cy + 75); ctx.moveTo(cx + 8, cy - 75); ctx.quadraticCurveTo(cx - 4, cy, cx + 8, cy + 75); }
    ctx.stroke();

    // Pole / Optical Center P/O
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
    ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(isMirror ? 'P' : 'O', cx, cy + 15);

    // Focal points F & 2F/C
    [-2, -1, 1, 2].forEach(k => {
      const px = cx + k * fMag * scale;
      if (px > 12 && px < w - 12) {
        ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(px, cy, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde68a'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(Math.abs(k) === 1 ? 'F' : (isMirror ? 'C' : '2F'), px, cy + 16);
      }
    });

    // Object Arrow
    const ox = Math.max(18, cx + u * scale), oh = 46;
    ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(ox, cy); ctx.lineTo(ox, cy - oh); ctx.stroke();
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath(); ctx.moveTo(ox, cy - oh - 6); ctx.lineTo(ox - 5, cy - oh + 3); ctx.lineTo(ox + 5, cy - oh + 3); ctx.closePath(); ctx.fill();
    ctx.font = 'bold 11px "Noto Sans Devanagari", sans-serif';
    ctx.fillText('बिंब', ox, cy - oh - 11);

    // Image Arrow & Rays
    if (isFinite(v) && Math.abs(v) < 165) {
      const ix = Math.max(18, Math.min(w - 18, cx + v * scale));
      const ih = Math.max(-92, Math.min(92, oh * m));
      ctx.strokeStyle = m < 0 ? '#f43f5e' : '#a78bfa'; ctx.lineWidth = 3;
      ctx.setLineDash(m > 0 ? [5, 4] : []);
      ctx.beginPath(); ctx.moveTo(ix, cy); ctx.lineTo(ix, cy - ih); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = m < 0 ? '#fda4af' : '#d8b4fe';
      ctx.fillText('प्रतिबिंब', ix, cy - ih + (ih > 0 ? -10 : 18));

      // Ray 1 (parallel then through F)
      ctx.strokeStyle = 'rgba(251,191,36,0.9)'; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.moveTo(ox, cy - oh); ctx.lineTo(cx, cy - oh); ctx.lineTo(ix, cy - ih); ctx.stroke();
      drawArrowHead(ctx, ox, cy - oh, cx, cy - oh, '#fbbf24', 5);

      // Ray 2 (through center/pole)
      ctx.strokeStyle = 'rgba(56,189,248,0.8)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(ox, cy - oh); ctx.lineTo(cx, cy); ctx.lineTo(ix, cy - ih); ctx.stroke();
    }
  }

  // ==================== Physics 2: Human Eye Defects + 3D Eye Link ====================
  let eyeMode = 'normal';
  const EYE_INFO = {
    normal: { title: 'सामान्य मानव नेत्र', desc: 'स्वस्थ नेत्र में अनंत से आने वाली किरणें ठीक रेटिना (दृष्टिपटल) पर फोकस होती हैं। स्पष्ट दृष्टि की न्यूनतम दूरी 25 cm है।', fix: 'किसी संशोधक लेंस की आवश्यकता नहीं।' },
    myopia: { title: 'निकट-दृष्टि दोष (Myopia)', desc: 'पास की वस्तुएँ स्पष्ट दिखती हैं, पर दूर की वस्तुएँ धुंधली दिखती हैं क्योंकि प्रतिबिंब रेटिना के आगे बन जाता है।', fix: 'संशोधन: उपयुक्त क्षमता का अवतल लेंस (Concave Lens) किरणों को थोड़ा अपसारित करके ठीक रेटिना पर फोकस करता है।' },
    hypermetropia: { title: 'दूर-दृष्टि दोष (Hypermetropia)', desc: 'दूर की वस्तुएँ स्पष्ट दिखती हैं, पर पास की वस्तुएँ धुंधली दिखती हैं क्योंकि प्रतिबिंब रेटिना के पीछे बनता है।', fix: 'संशोधन: उपयुक्त क्षमता का उत्तल लेंस (Convex Lens) अतिरिक्त अभिसरण देकर प्रतिबिंब रेटिना पर लाता है।' },
    presbyopia: { title: 'जरा-दूरदृष्टिता (Presbyopia)', desc: 'आयु बढ़ने पर पक्ष्माभी पेशियों के कमजोर होने से नेत्र की समंजन क्षमता घट जाती है।', fix: 'संशोधन: द्विफोकसी लेंस (Bifocal Lens — ऊपर अवतल, नीचे उत्तल)।' }
  };

  function setEyeMode(mode) {
    eyeMode = EYE_INFO[mode] ? mode : 'normal';
    document.querySelectorAll('.eye-type').forEach(x => {
      const on = x.dataset.eye === eyeMode;
      x.className = 'eye-type shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-semibold transition ' +
        (on ? 'bg-sky-500/25 border border-sky-400/50 text-white' : 'bg-white/5 border border-white/10 text-slate-300 hover:text-white');
    });
    drawEye();
  }
  document.querySelectorAll('.eye-type').forEach(b => b.addEventListener('click', () => setEyeMode(b.dataset.eye)));
  const eyeToggle = document.getElementById('eye-correct-toggle');
  if (eyeToggle) eyeToggle.addEventListener('change', drawEye);

  function drawEye() {
    const info = EYE_INFO[eyeMode];
    const box = document.getElementById('eye-info-box');
    if (box) {
      box.innerHTML = `
        <div class="text-base font-bold text-white">${info.title}</div>
        <p class="text-slate-300 leading-relaxed">${info.desc}</p>
        <div class="rounded-xl bg-navy-900/90 border border-amber-400/30 p-3 text-amber-200 leading-relaxed">${info.fix}</div>
        <button id="phy-open-3d-eye" class="w-full py-2 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-100 text-xs font-semibold flex items-center justify-center gap-1.5 transition">
          <span>👁️ 3D मानव नेत्र मॉडल (human-eye.glb) देखें →</span>
        </button>
      `;
      const btn3d = document.getElementById('phy-open-3d-eye');
      if (btn3d) {
        btn3d.addEventListener('click', () => {
          if (typeof window.openBioModel === 'function') window.openBioModel('eye3d');
          else if (typeof navigate === 'function') { navigate('biology'); if (typeof buildBioModule === 'function') buildBioModule('eye3d'); }
        });
      }
    }
    const c = document.getElementById('eye-canvas');
    const sized = sizeHiDPICanvas(c);
    if (!sized) return;
    const { ctx, w, h } = sized;
    const cy = h / 2, ex = w * 0.62, r = Math.min(78, h * 0.34, w * 0.22);
    const corrected = eyeToggle ? eyeToggle.checked : false;
    ctx.clearRect(0, 0, w, h);

    // Eyeball
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(ex, cy, r, 0, Math.PI * 2); ctx.stroke();
    // Retina highlight
    ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(ex, cy, r - 2, -0.7, 0.7); ctx.stroke();
    ctx.fillStyle = '#fda4af'; ctx.font = 'bold 11px "Noto Sans Devanagari", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('रेटिना', Math.min(w - 42, ex + r + 8), cy + 4);
    // Eye lens
    ctx.fillStyle = 'rgba(56,189,248,0.45)';
    ctx.beginPath(); ctx.ellipse(ex - r * 0.74, cy, 9, r * 0.38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7dd3fc'; ctx.font = '10px "Noto Sans Devanagari", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('नेत्र लेंस', ex - r * 0.74, cy + r * 0.56);

    // Corrective lens if toggled
    const lensX = ex - r * 1.48;
    if (corrected && eyeMode !== 'normal') {
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
      ctx.beginPath();
      if (eyeMode === 'myopia') {
        ctx.moveTo(lensX - 7, cy - 36); ctx.quadraticCurveTo(lensX + 3, cy, lensX - 7, cy + 36);
        ctx.moveTo(lensX + 7, cy - 36); ctx.quadraticCurveTo(lensX - 3, cy, lensX + 7, cy + 36);
      } else {
        ctx.ellipse(lensX, cy, 8, 36, 0, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.fillStyle = '#fde68a'; ctx.font = 'bold 10px "Noto Sans Devanagari", sans-serif';
      ctx.fillText(eyeMode === 'myopia' ? 'अवतल लेंस' : 'उत्तल लेंस', lensX, cy - 44);
    }

    // Focus point
    let fx = ex + r - 2;
    if (!corrected) {
      if (eyeMode === 'myopia') fx = ex + r * 0.42;
      else if (eyeMode === 'hypermetropia' || eyeMode === 'presbyopia') fx = Math.min(w - 14, ex + r * 1.42);
    }

    // Light rays
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
    [-20, 20].forEach(dy => {
      ctx.beginPath();
      ctx.moveTo(16, cy + dy);
      ctx.lineTo(ex - r * 0.74, cy + dy);
      ctx.lineTo(fx, cy);
      ctx.stroke();
      drawArrowHead(ctx, 16, cy + dy, ex - r * 0.74, cy + dy, '#38bdf8', 5);
    });
    ctx.fillStyle = corrected || eyeMode === 'normal' ? '#22c55e' : '#f43f5e';
    ctx.beginPath(); ctx.arc(fx, cy, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 11px "Noto Sans Devanagari", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(corrected || eyeMode === 'normal' ? '✓ स्पष्ट प्रतिबिंब (रेटिना पर)' : '✗ धुंधला प्रतिबिंब (रेटिना से हटकर)', 14, 24);
  }

  // ==================== Physics 3: Electric Circuit & Ohm's Law ====================
  let cktMode = 'series';
  function setCircuitMode(mode) {
    cktMode = mode === 'parallel' ? 'parallel' : 'series';
    document.querySelectorAll('.ckt-mode').forEach(x => {
      const on = x.dataset.ckt === cktMode;
      x.className = 'ckt-mode px-3 py-1 rounded-lg text-xs font-semibold transition ' +
        (on ? 'bg-cyan-500/25 border border-cyan-400/50 text-white' : 'bg-white/5 border border-white/10 text-slate-300');
    });
    updateCircuitMetrics();
  }
  document.querySelectorAll('.ckt-mode').forEach(b => b.addEventListener('click', () => setCircuitMode(b.dataset.ckt)));
  ['ckt-v', 'ckt-r1', 'ckt-r2'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateCircuitMetrics);
  });

  let cktCurrent = 1.2;
  function updateCircuitMetrics() {
    const V = Number(document.getElementById('ckt-v').value);
    const R1 = Number(document.getElementById('ckt-r1').value);
    const R2 = Number(document.getElementById('ckt-r2').value);
    const Req = cktMode === 'series' ? (R1 + R2) : (R1 * R2) / (R1 + R2);
    const I = V / Req;
    const P = V * I;
    const H = I * I * Req * 10;
    cktCurrent = I;
    document.getElementById('ckt-v-val').textContent = V + ' V';
    document.getElementById('ckt-r1-val').textContent = R1 + ' Ω';
    document.getElementById('ckt-r2-val').textContent = R2 + ' Ω';
    document.getElementById('ckt-req').textContent = Req.toFixed(2) + ' Ω';
    document.getElementById('ckt-i').textContent = I.toFixed(2) + ' A';
    document.getElementById('ckt-p').textContent = P.toFixed(1) + ' W';
    document.getElementById('ckt-h').textContent = H.toFixed(0) + ' J';
  }
  updateCircuitMetrics();

  // ==================== Physics 4: Magnetic Effects & Fleming's Rule ====================
  let magMode = 'bar', magDir = 1;
  function setMagnetMode(mode) {
    magMode = ['bar', 'solenoid', 'wire'].includes(mode) ? mode : 'bar';
    document.querySelectorAll('.mag-mode').forEach(x => {
      const on = x.dataset.mag === magMode;
      x.className = 'mag-mode shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-semibold transition ' +
        (on ? 'bg-violet-500/25 border border-violet-400/50 text-white' : 'bg-white/5 border border-white/10 text-slate-300');
    });
  }
  document.querySelectorAll('.mag-mode').forEach(b => b.addEventListener('click', () => setMagnetMode(b.dataset.mag)));
  const magRevBtn = document.getElementById('mag-reverse-btn');
  if (magRevBtn) magRevBtn.addEventListener('click', () => { magDir *= -1; showToast('ध्रुव / धारा दिशा बदली गई ✓'); });
  const magSlider = document.getElementById('mag-i-slider');
  if (magSlider) magSlider.addEventListener('input', e => { document.getElementById('mag-i-val').textContent = e.target.value + ' A'; });

  // Continuous animation loop for Circuit & Magnet canvases
  function animatePhysicsLoop() {
    requestAnimationFrame(animatePhysicsLoop);
    if (typeof state === 'undefined' || state.view !== 'physics') return;
    const t = performance.now() * 0.002;

    if (activePhyTab === 'circuit') {
      const c = document.getElementById('circuit-canvas');
      const sized = sizeHiDPICanvas(c);
      if (sized) {
        const { ctx, w, h } = sized;
        ctx.clearRect(0, 0, w, h);
        const padX = Math.max(36, Math.min(72, w * 0.12));
        const l = padX, r = w - padX, top = 50, bot = h - 52, mid = (top + bot) / 2;
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.strokeRect(l, top, r - l, bot - top);
        if (cktMode === 'parallel') {
          const inset = Math.min(54, (r - l) * 0.18);
          ctx.beginPath(); ctx.moveTo(l + inset, top); ctx.lineTo(l + inset, mid); ctx.lineTo(r - inset, mid); ctx.lineTo(r - inset, top); ctx.stroke();
        }
        // Battery on bottom
        const bx = (l + r) / 2;
        ctx.fillStyle = '#050917'; ctx.fillRect(bx - 28, bot - 16, 56, 32);
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(bx - 8, bot - 18); ctx.lineTo(bx - 8, bot + 18); ctx.stroke();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(bx + 8, bot - 10); ctx.lineTo(bx + 8, bot + 10); ctx.stroke();
        ctx.fillStyle = '#fde68a'; ctx.font = 'bold 11px "Noto Sans Devanagari", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(document.getElementById('ckt-v-val').textContent + ' बैटरी (+  −)', bx, bot + 32);

        // Ammeter badge on right wire
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(r, mid, 14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#22d3ee'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('A', r, mid + 4);

        // Resistors
        const drawRes = (x, y, label) => {
          ctx.fillStyle = '#1e293b'; ctx.fillRect(x - 32, y - 13, 64, 26);
          ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 2; ctx.strokeRect(x - 32, y - 13, 64, 26);
          ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 11px sans-serif'; ctx.fillText(label, x, y + 4);
        };
        if (cktMode === 'series') {
          drawRes(l + (r - l) * 0.32, top, 'R₁ ' + document.getElementById('ckt-r1-val').textContent);
          drawRes(l + (r - l) * 0.68, top, 'R₂ ' + document.getElementById('ckt-r2-val').textContent);
        } else {
          drawRes(bx, top, 'R₁ ' + document.getElementById('ckt-r1-val').textContent);
          drawRes(bx, mid, 'R₂ ' + document.getElementById('ckt-r2-val').textContent);
        }

        // Live current label top-left
        ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 11px "Noto Sans Devanagari", sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(`धारा I = ${cktCurrent.toFixed(2)} A (${cktMode === 'series' ? 'श्रेणीक्रम' : 'पार्श्वक्रम'})`, 12, 22);

        // Animated current dots
        const speed = Math.min(3.5, 0.35 + cktCurrent * 0.35);
        const perim = 2 * ((r - l) + (bot - top));
        for (let i = 0; i < 14; i++) {
          let d = ((t * speed * 65 + (i * perim) / 14) % perim);
          let px, py;
          if (d < r - l) { px = l + d; py = top; }
          else if (d < (r - l) + (bot - top)) { px = r; py = top + (d - (r - l)); }
          else if (d < 2 * (r - l) + (bot - top)) { px = r - (d - (r - l) - (bot - top)); py = bot; }
          else { px = l; py = bot - (d - 2 * (r - l) - (bot - top)); }
          ctx.fillStyle = '#22d3ee'; ctx.beginPath(); ctx.arc(px, py, 4.2, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    if (activePhyTab === 'magnet') {
      const c = document.getElementById('magnet-canvas');
      const sized = sizeHiDPICanvas(c);
      if (sized) {
        const { ctx, w, h } = sized;
        const cx = w / 2, cy = h / 2;
        ctx.clearRect(0, 0, w, h);
        const strength = Number(magSlider ? magSlider.value : 5);

        if (magMode === 'wire') {
          const maxR = Math.min(w, h) * 0.42;
          for (let i = 1; i <= 4; i++) {
            const rad = (maxR / 4) * i;
            ctx.strokeStyle = `rgba(167,139,250,${0.92 - i * 0.16})`; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
            const ang = (t * magDir * (0.4 + strength * 0.12)) + i;
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 4.5, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#040714'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(magDir > 0 ? '⊙' : '⊗', cx, cy + 5);
          ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 11px "Noto Sans Devanagari", sans-serif';
          ctx.fillText(magDir > 0 ? 'धारा बाहर की ओर (वामावर्त चुंबकीय क्षेत्र)' : 'धारा भीतर की ओर (दक्षिणावर्त चुंबकीय क्षेत्र)', cx, h - 14);
        } else {
          const rxBase = Math.min(92, w * 0.28);
          for (let i = 1; i <= 3; i++) {
            const ry = Math.min(34, h * 0.13) * i;
            ctx.strokeStyle = `rgba(56,189,248,${0.88 - i * 0.18})`; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.ellipse(cx, cy - ry * 0.45, rxBase + i * 16, ry, 0, Math.PI, 0); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(cx, cy + ry * 0.45, rxBase + i * 16, ry, 0, 0, Math.PI); ctx.stroke();
            const a = ((t * magDir * (0.5 + strength * 0.1)) % (Math.PI * 2));
            const px = cx + Math.cos(a) * (rxBase + i * 16);
            const py = cy - Math.abs(Math.sin(a)) * ry - ry * 0.45 + (i % 2 ? ry : 0);
            ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(px, py, 3.8, 0, Math.PI * 2); ctx.fill();
          }
          if (magMode === 'bar') {
            ctx.fillStyle = magDir > 0 ? '#ef4444' : '#3b82f6'; ctx.fillRect(cx - 66, cy - 20, 66, 40);
            ctx.fillStyle = magDir > 0 ? '#3b82f6' : '#ef4444'; ctx.fillRect(cx, cy - 20, 66, 40);
            ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(magDir > 0 ? 'N' : 'S', cx - 33, cy + 5);
            ctx.fillText(magDir > 0 ? 'S' : 'N', cx + 33, cy + 5);
            ctx.fillStyle = '#cbd5e1'; ctx.font = '11px "Noto Sans Devanagari", sans-serif';
            ctx.fillText('बाहर: N → S ध्रुव | भीतर: S → N ध्रुव (बंद वक्र)', cx, h - 14);
          } else {
            ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3.8;
            for (let k = -5; k <= 5; k++) {
              ctx.beginPath(); ctx.ellipse(cx + k * 13, cy, 7, 26, 0, 0, Math.PI * 2); ctx.stroke();
            }
            ctx.fillStyle = '#fde68a'; ctx.font = 'bold 11px "Noto Sans Devanagari", sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(magDir > 0 ? 'N ← परिनालिका के भीतर एकसमान क्षेत्र → S' : 'S ← परिनालिका के भीतर एकसमान क्षेत्र → N', cx, h - 14);
          }
        }

        // Compact Fleming Left-Hand Rule live indicator badge (top-left)
        ctx.fillStyle = 'rgba(15,23,42,0.78)';
        ctx.fillRect(10, 10, Math.min(220, w - 20), 24);
        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 10px "Noto Sans Devanagari", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`फ्लेमिंग नियम: बल ${magDir > 0 ? '↑ ऊपर' : '↓ नीचे'} (धारा ${strength}A)`, 18, 25);
      }
    }
  }
  animatePhysicsLoop();

  // Global deep-link launcher for Physics Chapters (Ch 9-12)
  window.openPhysicsTab = function(tabKey, subMode) {
    if (typeof navigate === 'function') navigate('physics');
    setPhysicsTab(tabKey || 'optics');
    if (tabKey === 'optics' && subMode) setOpticsType(subMode);
    if (tabKey === 'eye' && subMode) setEyeMode(subMode);
    if (tabKey === 'circuit' && subMode) setCircuitMode(subMode);
    if (tabKey === 'magnet' && subMode) setMagnetMode(subMode);
  };
