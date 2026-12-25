// SCIENCEVERSE 10 — Virtual Chemistry Lab & 3D Molecular Viewer
// ==================== VIRTUAL CHEMISTRY LAB ====================
  const CHEM_EXPERIMENTS = [
    {
      id: 'comb', ch: 'अध्याय 1', name: 'संयोजन अभिक्रिया (CaO + H₂O)',
      eq: 'CaO(s) + H₂O(l) → Ca(OH)₂(aq) + ऊष्मा (ऊष्माक्षेपी)',
      obj: 'बिना बुझे चूने (CaO) की जल से संयोजन अभिक्रिया और ऊष्मा उत्सर्जन को समझना।',
      mat: 'वर्चुअल बीकर, कैल्शियम ऑक्साइड (CaO), जल (H₂O), थर्मामीटर।',
      proc: 'वर्चुअल बीकर में थोड़ा CaO लेकर धीरे-धीरे जल मिलाएँ और ताप में वृद्धि देखें।',
      obs: 'तेज़ी से बुदबुदाहट होती है, सफेद बुझा हुआ चूना बनता है और बीकर का ताप बढ़ जाता है।',
      exp: 'दो अभिकारक मिलकर एकल उत्पाद Ca(OH)₂ बनाते हैं और बड़ी मात्रा में ऊष्मा मुक्त होती है।',
      app: 'दीवारों पर सफेदी करने में (जो बाद में CO₂ से CaCO₃ की चमकदार परत बनाता है)।',
      colorStart: '#cbd5e1', colorEnd: '#f8fafc', effect: 'heat-bubbles'
    },
    {
      id: 'decomp', ch: 'अध्याय 1', name: 'ऊष्मीय वियोजन (FeSO₄ ताप)',
      eq: '2FeSO₄(s) —(ऊष्मा)→ Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑',
      obj: 'फेरस सल्फेट क्रिस्टलों के ऊष्मीय वियोजन का प्रेक्षण करना।',
      mat: 'वर्चुअल क्वथन नली, फेरस सल्फेट (हरा), बर्नर।',
      proc: 'वर्चुअल परखनली में हरे FeSO₄ क्रिस्टल लेकर बर्नर की ज्वाला पर गर्म करें।',
      obs: 'हरा रंग पहले सफेद और फिर भूरे-लाल (Fe₂O₃) में बदलता है तथा जलते सल्फर की गंध वाली गैसें निकलती हैं।',
      exp: 'एकल अभिकारक ऊष्मा पाकर तीन सरल उत्पादों में टूट जाता है।',
      app: 'अयस्कों के तापीय अपघटन और सीमेंट निर्माण (CaCO₃ वियोजन) में।',
      colorStart: '#4ade80', colorEnd: '#b45309', effect: 'burner-gas'
    },
    {
      id: 'disp', ch: 'अध्याय 1 & 3', name: 'विस्थापन अभिक्रिया (Fe + CuSO₄)',
      eq: 'Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)',
      obj: 'सक्रियता श्रेणी के अनुसार लोहे द्वारा कॉपर के विस्थापन को देखना।',
      mat: 'वर्चुअल परखनली, नीला कॉपर सल्फेट विलयन, लोहे की कील।',
      proc: 'नीले CuSO₄ विलयन में लोहे की कील डुबोकर कुछ समय प्रतीक्षा करें।',
      obs: 'विलयन का गहरा नीला रंग हल्का हरा हो जाता है और कील पर भूरी ताँबे की परत जम जाती है।',
      exp: 'सक्रियता श्रेणी में Fe, Cu से ऊपर है, इसलिए Fe कॉपर आयनों को विस्थापित कर देता है।',
      app: 'धातुओं के निष्कर्षण और सक्रियता तुलना में।',
      colorStart: '#2563eb', colorEnd: '#4ade80', effect: 'nail-deposit'
    },
    {
      id: 'ddisp', ch: 'अध्याय 1', name: 'द्विविस्थापन (Na₂SO₄ + BaCl₂)',
      eq: 'Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq)',
      obj: 'आयनों के आदान-प्रदान और सफेद अवक्षेप निर्माण को समझना।',
      mat: 'दो वर्चुअल परखनलियाँ, सोडियम सल्फेट व बेरियम क्लोराइड विलयन।',
      proc: 'दोनों रंगहीन विलयनों को एक बीकर में मिलाएँ।',
      obs: 'तुरंत जल में अघुलनशील सफेद अवक्षेप (BaSO₄) तली में बैठ जाता है।',
      exp: 'Ba²⁺ और SO₄²⁻ आयनों के संयोग से सफेद अवक्षेप बनता है (अवक्षेपण अभिक्रिया)।',
      app: 'जल शोधन और रासायनिक परीक्षणों में आयनों की पहचान।',
      colorStart: '#e0f2fe', colorEnd: '#ffffff', effect: 'precipitate'
    },
    {
      id: 'neut', ch: 'अध्याय 2', name: 'उदासीनीकरण (HCl + NaOH)',
      eq: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
      obj: 'अम्ल और क्षारक की परस्पर क्रिया से लवण व जल बनना देखना।',
      mat: 'वर्चुअल फ्लास्क, तनु NaOH, फीनॉल्फ्थेलिन सूचक, तनु HCl ड्रॉपर।',
      proc: 'गुलाबी क्षारीय विलयन (NaOH + फीनॉल्फ्थेलिन) में बूँद-बूँद HCl मिलाएँ।',
      obs: 'विलयन का गुलाबी रंग गायब होकर पूर्णतः रंगहीन (pH = 7 उदासीन) हो जाता है।',
      exp: 'अम्ल का H⁺ और क्षारक का OH⁻ मिलकर उदासीन जल (H₂O) बनाते हैं।',
      app: 'अम्लीय अपच में एंटासिड लेना और अम्लीय मृदा का उपचार।',
      colorStart: '#ec4899', colorEnd: '#bae6fd', effect: 'dropper'
    },
    {
      id: 'ionic', ch: 'अध्याय 3', name: 'आयनिक बंध निर्माण (Na + Cl → NaCl)',
      eq: 'Na (2,8,1) + Cl (2,8,7) → Na⁺ (2,8) + Cl⁻ (2,8,8)',
      obj: 'धातु से अधातु में इलेक्ट्रॉन स्थानांतरण द्वारा आयनिक यौगिक बनना।',
      mat: 'वर्चुअल परमाणु मॉडल: सोडियम (Na) व क्लोरीन (Cl)।',
      proc: 'अभिक्रिया चलाएँ और सोडियम के बाह्यतम इलेक्ट्रॉन को क्लोरीन पर जाते देखें।',
      obs: 'Na धनायन (Na⁺) और Cl ऋणायन (Cl⁻) बनकर स्थिरवैद्युत बल से जुड़ जाते हैं।',
      exp: 'दोनों परमाणु अपना अष्टक पूर्ण कर स्थायी उत्कृष्ट गैस विन्यास प्राप्त करते हैं।',
      app: 'साधारण नमक (NaCl), उच्च गलनांक वाले आयनिक क्रिस्टल।',
      colorStart: '#38bdf8', colorEnd: '#fbbf24', effect: 'electron-transfer'
    },
    {
      id: 'micelle', ch: 'अध्याय 4', name: 'साबुन की मिसेल सफाई क्रिया',
      eq: 'C₁₇H₃₅COO⁻Na⁺ → जलरागी सिरा (जल में) + जलविरागी पूँछ (तैल मैल में)',
      obj: 'साबुन द्वारा कपड़ों से तैलीय मैल हटने की प्रक्रिया समझना।',
      mat: 'वर्चुअल जल बीकर, तैलीय दाग, साबुन के अणु।',
      proc: 'तैलीय बूँद के चारों ओर साबुन के अणुओं का गोलाकार मिसेल बनना देखें।',
      obs: 'जलविरागी पूँछें तेल को घेर लेती हैं और आयनिक सिरे बाहर जल की ओर रहकर मैल को पानी में घोल देते हैं।',
      exp: 'मिसेल पायस (Emulsion) बनाकर मैल को कपड़े की सतह से अलग कर देता है।',
      app: 'दैनिक कपड़ों व बर्तनों की धुलाई में।',
      colorStart: '#0ea5e9', colorEnd: '#38bdf8', effect: 'micelle'
    }
  ];

  let activeChemExp = CHEM_EXPERIMENTS[0], chemProgress = 0, chemRunning = false;

  function renderChemExpList() {
    const el = document.getElementById('chem-exp-list');
    el.innerHTML = CHEM_EXPERIMENTS.map(e => `
      <button data-exp-id="${e.id}" class="chem-exp-btn w-full text-left p-3 rounded-xl border transition ${e.id === activeChemExp.id ? 'bg-emerald-500/20 border-emerald-400/50 text-white' : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'}">
        <div class="text-[10px] text-emerald-300 font-semibold">${e.ch}</div>
        <div class="text-xs font-bold mt-0.5">${e.name}</div>
      </button>
    `).join('');
    el.querySelectorAll('.chem-exp-btn').forEach(b => b.addEventListener('click', () => {
      activeChemExp = CHEM_EXPERIMENTS.find(x => x.id === b.dataset.expId);
      chemProgress = 0; chemRunning = false;
      renderChemExpList();
      renderChemDetails();
    }));
  }

  function renderChemDetails() {
    const e = activeChemExp;
    document.getElementById('chem-exp-badge').textContent = e.ch;
    document.getElementById('chem-exp-name').textContent = e.name;
    document.getElementById('chem-eq-overlay').textContent = e.eq;
    document.getElementById('chem-details-grid').innerHTML = `
      <div class="glass rounded-xl p-3"><div class="text-emerald-300 font-semibold mb-1">1. उद्देश्य (Objective)</div><p class="text-slate-200">${e.obj}</p></div>
      <div class="glass rounded-xl p-3"><div class="text-sky-300 font-semibold mb-1">2. वर्चुअल सामग्री (Materials)</div><p class="text-slate-200">${e.mat}</p></div>
      <div class="glass rounded-xl p-3"><div class="text-amber-300 font-semibold mb-1">3. सुरक्षित प्रक्रिया (Procedure)</div><p class="text-slate-200">${e.proc}</p></div>
      <div class="glass rounded-xl p-3"><div class="text-cyan-300 font-semibold mb-1">5. वैज्ञानिक प्रेक्षण (Observation)</div><p class="text-slate-200">${e.obs}</p></div>
      <div class="glass rounded-xl p-3"><div class="text-violet-300 font-semibold mb-1">7. हिंदी व्याख्या (Explanation)</div><p class="text-slate-200">${e.exp}</p></div>
      <div class="glass rounded-xl p-3"><div class="text-rose-300 font-semibold mb-1">8. दैनिक जीवन उपयोग (Application)</div><p class="text-slate-200">${e.app}</p></div>
    `;
  }

  function lerpColorHex(a, b, t) {
    const ah = parseInt(a.replace('#', ''), 16), bh = parseInt(b.replace('#', ''), 16);
    const ar = (ah >> 16) & 255, ag = (ah >> 8) & 255, ab = ah & 255;
    const br = (bh >> 16) & 255, bg = (bh >> 8) & 255, bb = bh & 255;
    const r = Math.round(ar + (br - ar) * t), g = Math.round(ag + (bg - ag) * t), bl = Math.round(ab + (bb - ab) * t);
    return `rgb(${r},${g},${bl})`;
  }

  function resizeChemCanvas() {
    const c = document.getElementById('chem-canvas');
    if (!c || !c.parentElement) return;
    c.width = c.parentElement.clientWidth || 600;
    c.height = c.parentElement.clientHeight || 260;
  }

  function drawChemLoop() {
    requestAnimationFrame(drawChemLoop);
    if (state.view !== 'chemistry') return;
    const c = document.getElementById('chem-canvas');
    if (!c || c.width === 0) return;
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);

    if (chemRunning && chemProgress < 1) {
      chemProgress = Math.min(1, chemProgress + 0.008);
    }

    const cx = w / 2, cy = h / 2 - 12;
    const tNow = performance.now() * 0.003;

    if (activeChemExp.effect === 'electron-transfer') {
      // Na & Cl atomic electron transfer
      const naX = cx - 105, clX = cx + 105;
      ctx.strokeStyle = 'rgba(56,189,248,0.45)'; ctx.lineWidth = 1.5;
      [32, 52].forEach(r => { ctx.beginPath(); ctx.arc(naX, cy, r, 0, Math.PI * 2); ctx.stroke(); });
      [32, 52].forEach(r => { ctx.beginPath(); ctx.arc(clX, cy, r, 0, Math.PI * 2); ctx.stroke(); });
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(naX, cy, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(clX, cy, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#040714'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(chemProgress > 0.7 ? 'Na⁺' : 'Na', naX, cy + 5);
      ctx.fillText(chemProgress > 0.7 ? 'Cl⁻' : 'Cl', clX, cy + 5);
      // Moving valence electron
      const ex = (naX + 52) + ((clX - 52) - (naX + 52)) * chemProgress;
      const ey = cy - Math.sin(chemProgress * Math.PI) * 36;
      ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(ex, ey, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.font = '11px sans-serif'; ctx.fillText('e⁻', ex, ey - 11);
      return;
    }

    if (activeChemExp.effect === 'micelle') {
      // Oil droplet + Soap molecules forming micelle
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#040714'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('तैल मैल', cx, cy + 4);
      const count = 14;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + tNow * 0.15;
        const dist = 85 - chemProgress * 32;
        const hx = cx + Math.cos(ang) * dist, hy = cy + Math.sin(ang) * dist;
        const tx = cx + Math.cos(ang) * (dist - 24), ty = cy + Math.sin(ang) * (dist - 24);
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(hx, hy, 6.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#cbd5e1'; ctx.font = '11px sans-serif';
      ctx.fillText(chemProgress > 0.6 ? 'मिसेल तैयार — मैल जल में घुलकर साफ!' : 'अभिक्रिया चलाएँ: साबुन के अणु मैल को घेरेंगे', cx, cy + 88);
      return;
    }

    // Standard Beaker Apparatus
    const bx = cx - 55, by = cy - 45, bw = 110, bh = 115;
    const liqColor = lerpColorHex(activeChemExp.colorStart, activeChemExp.colorEnd, chemProgress);

    // Liquid inside beaker
    ctx.fillStyle = liqColor;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.roundRect(bx + 4, by + 35, bw - 8, bh - 39, [0, 0, 12, 12]);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Nail for displacement
    if (activeChemExp.effect === 'nail-deposit') {
      ctx.save();
      ctx.translate(cx, by + 65);
      ctx.rotate(0.32);
      ctx.fillStyle = lerpColorHex('#94a3b8', '#b45309', chemProgress);
      ctx.fillRect(-5, -45, 10, 82);
      ctx.fillRect(-10, -48, 20, 6);
      ctx.restore();
    }

    // Precipitate settling
    if (activeChemExp.effect === 'precipitate' && chemProgress > 0.1) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(bx + 6, by + bh - 6 - chemProgress * 22, bw - 12, chemProgress * 22, [0, 0, 10, 10]);
      ctx.fill();
    }

    // Bubbles / Gas / Heat
    if ((activeChemExp.effect === 'heat-bubbles' || activeChemExp.effect === 'burner-gas') && chemProgress > 0.05) {
      for (let i = 0; i < 12; i++) {
        const px = bx + 16 + ((i * 23) % (bw - 32));
        const py = by + bh - 12 - (((tNow * 35 + i * 19) % 75));
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath(); ctx.arc(px, py, 3 + (i % 3), 0, Math.PI * 2); ctx.fill();
      }
    }
    if (activeChemExp.effect === 'burner-gas' && chemProgress > 0.05) {
      // Bunsen Flame below beaker
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.ellipse(cx, by + bh + 18, 12, 18 + Math.sin(tNow * 6) * 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.ellipse(cx, by + bh + 22, 6, 10, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (activeChemExp.effect === 'dropper' && chemProgress > 0.05 && chemProgress < 0.95) {
      const dy = by - 25 + ((tNow * 60) % 60);
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(cx, dy, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    // Beaker Glass Outline
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh - 12);
    ctx.quadraticCurveTo(bx, by + bh, bx + 12, by + bh);
    ctx.lineTo(bx + bw - 12, by + bh);
    ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw, by + bh - 12);
    ctx.lineTo(bx + bw, by);
    ctx.stroke();

    // Temperature readout
    const temp = activeChemExp.effect === 'heat-bubbles' ? Math.round(25 + chemProgress * 43) : (activeChemExp.effect === 'burner-gas' ? Math.round(25 + chemProgress * 120) : 25);
    ctx.fillStyle = '#94a3b8'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(`ताप: ${temp}°C`, bx + bw + 18, by + 35);
    ctx.fillText(`प्रगति: ${Math.round(chemProgress * 100)}%`, bx + bw + 18, by + 55);
  }

  document.getElementById('chem-run-btn').addEventListener('click', () => {
    chemProgress = 0; chemRunning = true;
    markLabExplored('chem-' + activeChemExp.id);
  });
  document.getElementById('chem-reset-btn').addEventListener('click', () => { chemProgress = 0; chemRunning = false; });

  // Chemistry Sub-tabs
  document.querySelectorAll('.chem-mode-btn').forEach(btn => btn.addEventListener('click', () => {
    const tab = btn.dataset.chemTab;
    document.querySelectorAll('.chem-mode-btn').forEach(b => {
      const on = b.dataset.chemTab === tab;
      b.className = 'chem-mode-btn px-3 py-1.5 rounded-lg text-xs font-semibold ' +
        (on ? 'bg-emerald-500/25 border border-emerald-400/50 text-white' : 'bg-white/5 border border-white/10 text-slate-300');
    });
    document.querySelectorAll('.chem-panel').forEach(p => p.classList.add('hidden'));
    document.getElementById('chem-panel-' + tab).classList.remove('hidden');
    if (tab === 'molecules') { initMol3DIfNeeded(); setTimeout(resizeMol3D, 50); }
    if (tab === 'experiments') setTimeout(resizeChemCanvas, 50);
  }));

  // pH Scale Logic
  const PH_PRESETS = [
    { name: 'जठर रस (HCl)', ph: 1.5 }, { name: 'नींबू का रस', ph: 2.5 },
    { name: 'सिरका', ph: 3.5 }, { name: 'दूध', ph: 6.5 },
    { name: 'शुद्ध जल', ph: 7.0 }, { name: 'मानव रक्त', ph: 7.5 },
    { name: 'बेकिंग सोडा', ph: 8.5 }, { name: 'मिल्क ऑफ मैग्नीशिया', ph: 10.0 },
    { name: 'NaOH विलयन', ph: 13.5 }
  ];
  function updatePH(val, customName) {
    const ph = parseFloat(val);
    document.getElementById('ph-value-display').textContent = ph.toFixed(1);
    let nature = 'उदासीन (Neutral)', litmus = 'कोई परिवर्तन नहीं', phenol = 'रंगहीन (Colourless)', methyl = 'नारंगी (Orange)', colorCls = 'text-emerald-400';
    if (ph < 7) {
      nature = ph <= 3 ? 'प्रबल अम्लीय (Strong Acid)' : 'दुर्बल अम्लीय (Weak Acid)';
      litmus = 'नीला लिटमस → लाल (Red)'; phenol = 'रंगहीन (Colourless)'; methyl = 'लाल / गुलाबी (Red)';
      colorCls = ph <= 3 ? 'text-rose-400' : 'text-amber-400';
    } else if (ph > 7) {
      nature = ph >= 11 ? 'प्रबल क्षारीय (Strong Base)' : 'दुर्बल क्षारीय (Weak Base)';
      litmus = 'लाल लिटमस → नीला (Blue)'; phenol = 'गुलाबी (Pink)'; methyl = 'पीला (Yellow)';
      colorCls = ph >= 11 ? 'text-violet-400' : 'text-sky-400';
    }
    document.getElementById('ph-value-display').className = 'text-3xl font-display font-bold ' + colorCls;
    document.getElementById('ph-nature').textContent = nature;
    const match = customName || (PH_PRESETS.find(p => Math.abs(p.ph - ph) <= 0.6)?.name || 'कस्टम विलयन');
    document.getElementById('ph-substance').textContent = 'उदाहरण: ' + match;
    document.getElementById('ind-litmus').textContent = litmus;
    document.getElementById('ind-phenol').textContent = phenol;
    document.getElementById('ind-methyl').textContent = methyl;
  }
  document.getElementById('ph-slider').addEventListener('input', e => updatePH(e.target.value));
  document.getElementById('ph-presets').innerHTML = PH_PRESETS.map(p => `<button class="ph-preset-btn px-2.5 py-1 rounded-lg bg-white/5 hover:bg-sky-500/20 border border-white/10 text-xs text-slate-200" data-ph="${p.ph}" data-name="${p.name}">${p.name} (${p.ph})</button>`).join('');
  document.querySelectorAll('.ph-preset-btn').forEach(b => b.addEventListener('click', () => {
    document.getElementById('ph-slider').value = b.dataset.ph;
    updatePH(b.dataset.ph, b.dataset.name);
  }));
  updatePH(7);

  // Equation Balancer Logic
  const BALANCER_QS = [
    { lhs: ['H₂', 'O₂'], rhs: ['H₂O'], ans: [2, 1, 2], hint: 'बाएँ 2 O हैं, दाएँ 2 H₂O करने पर 4 H हो जाते हैं।' },
    { lhs: ['Mg', 'O₂'], rhs: ['MgO'], ans: [2, 1, 2], hint: 'ऑक्सीजन को 2 करने के लिए 2MgO और 2Mg लें।' },
    { lhs: ['Fe', 'H₂O'], rhs: ['Fe₃O₄', 'H₂'], ans: [3, 4, 1, 4], hint: 'Fe₃O₄ में 3 Fe और 4 O हैं, अतः 3Fe + 4H₂O → Fe₃O₄ + 4H₂।' }
  ];
  function renderBalancer() {
    const c = document.getElementById('balancer-container');
    c.innerHTML = BALANCER_QS.map((q, qi) => {
      const inputsL = q.lhs.map((term, i) => `<input type="number" min="1" max="9" value="1" class="bal-in w-12 text-center bg-navy-950 border border-sky-400/40 rounded-lg py-1 text-amber-300 font-bold" data-q="${qi}" data-idx="${i}"> <span class="font-mono text-white">${term}</span>`).join(' <span class="text-slate-400">+</span> ');
      const inputsR = q.rhs.map((term, i) => `<input type="number" min="1" max="9" value="1" class="bal-in w-12 text-center bg-navy-950 border border-sky-400/40 rounded-lg py-1 text-amber-300 font-bold" data-q="${qi}" data-idx="${q.lhs.length + i}"> <span class="font-mono text-white">${term}</span>`).join(' <span class="text-slate-400">+</span> ');
      return `
        <div class="rounded-xl bg-navy-900/80 border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2 text-sm">${inputsL} <span class="text-cyan-400 font-bold px-1">→</span> ${inputsR}</div>
          <div class="flex items-center gap-2">
            <button class="bal-check px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold" data-q="${qi}">जाँचें</button>
            <span id="bal-msg-${qi}" class="text-xs text-slate-400"></span>
          </div>
        </div>
      `;
    }).join('');
    c.querySelectorAll('.bal-check').forEach(btn => btn.addEventListener('click', () => {
      const qi = Number(btn.dataset.q);
      const vals = Array.from(c.querySelectorAll(`.bal-in[data-q="${qi}"]`)).map(i => Number(i.value));
      const ok = vals.every((v, idx) => v === BALANCER_QS[qi].ans[idx]);
      const msg = document.getElementById('bal-msg-' + qi);
      msg.textContent = ok ? 'सही! समीकरण संतुलित है ✓' : 'पुनः प्रयास करें: ' + BALANCER_QS[qi].hint;
      msg.className = 'text-xs ' + (ok ? 'text-emerald-300 font-semibold' : 'text-amber-300');
    }));
  }
  renderBalancer();

  // 3D Molecular Viewer (Three.js)
  let molScene, molCamera, molRenderer, molGroup, molInit = false;
  const MOL_DATA = {
    h2o: { name: 'जल (H₂O)', pubchem: 'water', bond: 'ध्रुवीय सहसंयोजी बंध (कोणीय 104.5°)', desc: 'एक ऑक्सीजन परमाणु दो हाइड्रोजन परमाणुओं से एकल सहसंयोजी बंध द्वारा जुड़ा होता है।', atoms: [[0,0,0,0.45,0xef4444],[-0.9,-0.6,0,0.28,0xf8fafc],[0.9,-0.6,0,0.28,0xf8fafc]], bonds: [[0,1],[0,2]] },
    ch4: { name: 'मेथेन (CH₄)', pubchem: 'methane', bond: 'चतुष्फलकीय सहसंयोजी बंध (109.5°)', desc: 'कार्बन के 4 संयोजी इलेक्ट्रॉन 4 हाइड्रोजन परमाणुओं के साथ साझेदारी करके संतृप्त हाइड्रोकार्बन बनाते हैं।', atoms: [[0,0,0,0.45,0x64748b],[0.9,0.9,0.9,0.26,0xf8fafc],[-0.9,-0.9,0.9,0.26,0xf8fafc],[-0.9,0.9,-0.9,0.26,0xf8fafc],[0.9,-0.9,-0.9,0.26,0xf8fafc]], bonds: [[0,1],[0,2],[0,3],[0,4]] },
    co2: { name: 'कार्बन डाइऑक्साइड (CO₂)', pubchem: 'carbon dioxide', bond: 'रेखीय द्वि-सहसंयोजी बंध (180°)', desc: 'केंद्रीय कार्बन दोनों ऑक्सीजन परमाणुओं के साथ द्वि-आबंध (O=C=O) बनाता है।', atoms: [[0,0,0,0.45,0x64748b],[-1.25,0,0,0.4,0xef4444],[1.25,0,0,0.4,0xef4444]], bonds: [[0,1],[0,2]] },
    ethanol: { name: 'एथेनॉल (C₂H₅OH)', pubchem: 'ethanol', bond: 'अल्कोहल (–OH) प्रकार्यात्मक समूह', desc: 'दो कार्बन शृंखला से जुड़ा हाइड्रॉक्सिल (–OH) समूह; विलायक और टिंक्चर आयोडीन में उपयोगी।', atoms: [[-0.65,0,0,0.4,0x64748b],[0.55,0.2,0,0.4,0x64748b],[1.45,-0.45,0,0.36,0xef4444],[2.05,-0.15,0,0.22,0xf8fafc],[-1.25,0.75,0,0.22,0xf8fafc],[-1.25,-0.75,0,0.22,0xf8fafc]], bonds: [[0,1,1],[1,2,1],[2,3,1],[0,4,1],[0,5,1]] },
    ethanoic: { name: 'एथेनॉइक अम्ल / सिरका (CH₃COOH)', pubchem: 'acetic acid', bond: 'कार्बोक्सिलिक अम्ल (–COOH) समूह', desc: 'सिरके में 5–8% एसीटिक अम्ल होता है; एथेनॉल से अभिक्रिया कर सुगंधित एस्टर बनाता है।', atoms: [[-0.95,0,0,0.4,0x64748b],[0.45,0,0,0.4,0x64748b],[1.15,0.95,0,0.36,0xef4444],[1.15,-0.95,0,0.36,0xef4444],[2.0,-0.75,0,0.22,0xf8fafc],[-1.55,0.75,0.4,0.22,0xf8fafc],[-1.55,-0.75,0.4,0.22,0xf8fafc],[-1.55,0,-0.8,0.22,0xf8fafc]], bonds: [[0,1,1],[1,2,2],[1,3,1],[3,4,1],[0,5,1],[0,6,1],[0,7,1]] },
    glucose: { name: 'ग्लूकोज़ (C₆H₁₂O₆)', pubchem: 'glucose', bond: 'कार्बोहाइड्रेट — कोशिकीय श्वसन ईंधन', desc: 'प्रकाश संश्लेषण का मुख्य उत्पाद और श्वसन में ATP ऊर्जा का प्रमुख स्रोत।', atoms: [[-1.1,0.5,0,0.38,0x64748b],[0,1.0,0.2,0.38,0x64748b],[1.1,0.5,0,0.38,0x64748b],[1.1,-0.6,-0.2,0.38,0x64748b],[0,-1.1,0,0.38,0x64748b],[-1.1,-0.6,0.2,0.36,0xef4444],[0,1.9,0.2,0.34,0xef4444],[2.0,0.9,0,0.34,0xef4444]], bonds: [[0,1,1],[1,2,1],[2,3,1],[3,4,1],[4,5,1],[5,0,1],[1,6,1],[2,7,1]] },
    benzene: { name: 'बेंजीन (C₆H₆)', pubchem: 'benzene', bond: 'असंतृप्त वलय (6 कार्बन + एकांतर द्वि-आबंध)', desc: 'कार्बन के शृंखलन गुण का उत्कृष्ट वलय उदाहरण जिसमें एकांतर एकल व द्वि-आबंध होते हैं।', atoms: [[1.15,0,0,0.38,0x64748b],[0.57,1.0,0,0.38,0x64748b],[-0.57,1.0,0,0.38,0x64748b],[-1.15,0,0,0.38,0x64748b],[-0.57,-1.0,0,0.38,0x64748b],[0.57,-1.0,0,0.38,0x64748b],[1.95,0,0,0.22,0xf8fafc],[0.98,1.7,0,0.22,0xf8fafc],[-0.98,1.7,0,0.22,0xf8fafc],[-1.95,0,0,0.22,0xf8fafc],[-0.98,-1.7,0,0.22,0xf8fafc],[0.98,-1.7,0,0.22,0xf8fafc]], bonds: [[0,1,2],[1,2,1],[2,3,2],[3,4,1],[4,5,2],[5,0,1],[0,6,1],[1,7,1],[2,8,1],[3,9,1],[4,10,1],[5,11,1]] }
  };

  function initMol3DIfNeeded() {
    if (molInit || typeof THREE === 'undefined') return;
    const wrap = document.getElementById('mol-canvas-wrap');
    molScene = new THREE.Scene();
    molCamera = new THREE.PerspectiveCamera(45, (wrap.clientWidth || 400) / (wrap.clientHeight || 280), 0.1, 50);
    molCamera.position.z = 5;
    molRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    molRenderer.setSize(wrap.clientWidth || 400, wrap.clientHeight || 280);
    wrap.appendChild(molRenderer.domElement);
    molScene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const dl = new THREE.DirectionalLight(0x38bdf8, 1); dl.position.set(4, 5, 5); molScene.add(dl);
    molGroup = new THREE.Group();
    molScene.add(molGroup);
    molInit = true;
    buildMolecule('h2o');
    (function loop() {
      requestAnimationFrame(loop);
      if (molGroup && !document.getElementById('chem-panel-molecules').classList.contains('hidden')) {
        molGroup.rotation.y += 0.01;
        molGroup.rotation.x += 0.004;
        molRenderer.render(molScene, molCamera);
      }
    })();
  }
  function resizeMol3D() {
    if (!molInit) return;
    const w = document.getElementById('mol-canvas-wrap').clientWidth;
    const h = document.getElementById('mol-canvas-wrap').clientHeight;
    if (w > 0 && h > 0) { molCamera.aspect = w / h; molCamera.updateProjectionMatrix(); molRenderer.setSize(w, h); }
  }
  function buildMolecule(key) {
    const m = MOL_DATA[key];
    document.getElementById('mol-info-box').innerHTML = `
      <div class="text-base font-bold text-white">${m.name}</div>
      <div class="text-cyan-300 font-semibold">${m.bond}</div>
      <p class="text-slate-300 leading-relaxed">${m.desc}</p>
      <div class="pt-2 border-t border-white/10 text-[11px] text-slate-400">रंग संकेत: स्लेटी = कार्बन (C), लाल = ऑक्सीजन (O), सफेद = हाइड्रोजन (H)</div>
    `;
    if (!molInit) return;
    while (molGroup.children.length) molGroup.remove(molGroup.children[0]);
    m.atoms.forEach(a => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(a[3], 22, 18), new THREE.MeshStandardMaterial({ color: a[4], roughness: 0.25 }));
      s.position.set(a[0], a[1], a[2]);
      molGroup.add(s);
    });
    m.bonds.forEach(([i, j]) => {
      const p1 = new THREE.Vector3(m.atoms[i][0], m.atoms[i][1], m.atoms[i][2]);
      const p2 = new THREE.Vector3(m.atoms[j][0], m.atoms[j][1], m.atoms[j][2]);
      const dist = p1.distanceTo(p2);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, dist, 12), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
      cyl.position.copy(p1).add(p2).multiplyScalar(0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
      molGroup.add(cyl);
    });
  }
  document.querySelectorAll('.mol-btn').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.mol-btn').forEach(x => x.className = 'mol-btn px-3 py-1.5 rounded-lg text-xs font-semibold ' + (x === b ? 'bg-sky-500/25 border border-sky-400/50 text-white' : 'bg-white/5 border border-white/10 text-slate-300'));
    buildMolecule(b.dataset.mol);
  }));

  // Periodic Table (First 20 + key RBSE Class 10 metals)
  const ELEMENTS = [
    [1,'H','हाइड्रोजन','1','1','अधातु'],[2,'He','हीलियम','2','0','अधातु'],[3,'Li','लिथियम','2,1','1','धातु'],[4,'Be','बेरिलियम','2,2','2','धातु'],[5,'B','बोरॉन','2,3','3','उपधातु'],
    [6,'C','कार्बन','2,4','4','अधातु'],[7,'N','नाइट्रोजन','2,5','3','अधातु'],[8,'O','ऑक्सीजन','2,6','2','अधातु'],[9,'F','फ्लोरीन','2,7','1','अधातु'],[10,'Ne','नियॉन','2,8','0','अधातु'],
    [11,'Na','सोडियम','2,8,1','1','धातु'],[12,'Mg','मैग्नीशियम','2,8,2','2','धातु'],[13,'Al','एल्युमिनियम','2,8,3','3','धातु'],[14,'Si','सिलिकॉन','2,8,4','4','उपधातु'],[15,'P','फॉस्फोरस','2,8,5','3','अधातु'],
    [16,'S','सल्फर','2,8,6','2','अधातु'],[17,'Cl','क्लोरीन','2,8,7','1','अधातु'],[18,'Ar','आर्गन','2,8,8','0','अधातु'],[19,'K','पोटैशियम','2,8,8,1','1','धातु'],[20,'Ca','कैल्शियम','2,8,8,2','2','धातु'],
    [26,'Fe','आयरन (लोहा)','2,8,14,2','2, 3','धातु'],[29,'Cu','कॉपर (ताँबा)','2,8,18,1','1, 2','धातु'],[30,'Zn','जिंक (जस्ता)','2,8,18,2','2','धातु'],[47,'Ag','सिल्वर (चाँदी)','2,8,18,18,1','1','धातु'],[79,'Au','गोल्ड (सोना)','2,8,18,32,18,1','1, 3','धातु']
  ];
  function renderPeriodicTable() {
    const grid = document.getElementById('periodic-grid');
    grid.innerHTML = ELEMENTS.map((el, idx) => {
      const cls = el[5] === 'धातु' ? 'bg-sky-500/15 border-sky-400/30 hover:bg-sky-500/30' : (el[5] === 'उपधातु' ? 'bg-amber-500/15 border-amber-400/30 hover:bg-amber-500/30' : 'bg-violet-500/15 border-violet-400/30 hover:bg-violet-500/30');
      return `<button data-el="${idx}" class="pt-btn rounded-xl border p-2 text-left transition ${cls}"><div class="text-[10px] text-slate-400">${el[0]}</div><div class="text-base font-display font-bold text-white leading-tight">${el[1]}</div><div class="text-[10px] text-slate-300 truncate">${el[2]}</div></button>`;
    }).join('');
    const showEl = idx => {
      const el = ELEMENTS[idx];
      document.getElementById('element-detail').innerHTML = `<div class="flex flex-wrap items-center justify-between gap-2"><div><span class="text-xl font-bold text-sky-300 mr-2">${el[1]}</span><span class="text-base font-bold text-white">${el[2]}</span> <span class="ml-2 px-2 py-0.5 rounded bg-white/10 text-amber-300">${el[5]}</span></div><div class="text-slate-300">परमाणु क्रमांक: <strong class="text-white">${el[0]}</strong> • विन्यास: <strong class="text-cyan-300">${el[3]}</strong> • संयोजकता: <strong class="text-amber-300">${el[4]}</strong></div></div>`;
    };
    grid.querySelectorAll('.pt-btn').forEach(b => b.addEventListener('click', () => showEl(Number(b.dataset.el))));
    showEl(5); // Carbon default
  }
  renderPeriodicTable();
  renderChemExpList();
  renderChemDetails();
  drawChemLoop();


  let activeMolKey = 'h2o';
  document.querySelectorAll('.mol-btn').forEach(b => b.addEventListener('click', () => { activeMolKey = b.dataset.mol; }));
  const pubchemBtn = document.getElementById('mol-pubchem-btn');
  if (pubchemBtn) {
    pubchemBtn.addEventListener('click', async () => {
      if (!window.SV_GLB) return;
      const m = MOL_DATA[activeMolKey];
      if (!m || !m.pubchem) return;
      pubchemBtn.disabled = true;
      pubchemBtn.textContent = 'PubChem 3D लोड हो रहा है...';
      try {
        const res = await window.SV_GLB.fetchPubChem3D(m.pubchem);
        if (!molInit) initMol3DIfNeeded();
        while (molGroup.children.length) molGroup.remove(molGroup.children[0]);
        res.atoms.forEach(a => {
          const s = new THREE.Mesh(new THREE.SphereGeometry(a[3], 22, 18), new THREE.MeshStandardMaterial({ color: a[4], roughness: 0.25 }));
          s.position.set(a[0], a[1], a[2]);
          molGroup.add(s);
        });
        res.bonds.forEach(([i, j, order]) => {
          if (!res.atoms[i] || !res.atoms[j]) return;
          const p1 = new THREE.Vector3(res.atoms[i][0], res.atoms[i][1], res.atoms[i][2]);
          const p2 = new THREE.Vector3(res.atoms[j][0], res.atoms[j][1], res.atoms[j][2]);
          const dist = p1.distanceTo(p2);
          const count = Math.min(3, order || 1);
          for (let k = 0; k < count; k++) {
            const offset = count === 1 ? 0 : (k - (count - 1) / 2) * 0.12;
            const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, dist, 10), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
            cyl.position.copy(p1).add(p2).multiplyScalar(0.5);
            cyl.position.y += offset;
            cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
            molGroup.add(cyl);
          }
        });
        document.getElementById('mol-info-box').innerHTML = `
          <div class="text-base font-bold text-white">${m.name}</div>
          <div class="text-emerald-300 font-semibold">NIH PubChem 3D लाइव संरचना (CID: ${res.cid || 'N/A'}) ✓</div>
          <p class="text-slate-300 leading-relaxed">${m.desc}</p>
          <div class="pt-2 border-t border-white/10 text-[11px] text-amber-300">स्रोत: U.S. National Library of Medicine (PubChem 3D — Public Domain)</div>
        `;
        showToast('NIH PubChem 3D अणु संरचना लोड हो गई ✓');
      } catch (e) {
        showToast('NIH PubChem 3D अभी उपलब्ध नहीं — स्थानीय 3D मॉडल सक्रिय है।');
      } finally {
        pubchemBtn.disabled = false;
        pubchemBtn.textContent = 'NIH PubChem 3D लोड';
      }
    });
  }


  // ==================== PART 4 & 6: EXTENDED CARBON/IONIC 3D MOLECULES + ATOM/BOND SELECTION ====================
  /* SV_CHEM_ATOM_SELECT */
  Object.assign(MOL_DATA, {
    ethane: {
      name: 'एथेन (C₂H₆)', pubchem: 'ethane',
      bond: 'संतृप्त हाइड्रोकार्बन — एकल C–C सहसंयोजी बंध',
      desc: 'दो कार्बन परमाणु आपस में एकल बंध से तथा 6 हाइड्रोजन परमाणुओं से जुड़े रहते हैं (ऐल्केन श्रेणी CnH2n+2)।',
      atoms: [[-0.65,0,0,0.42,0x64748b],[0.65,0,0,0.42,0x64748b],[-1.25,0.72,0.35,0.24,0xf8fafc],[-1.25,-0.72,0.35,0.24,0xf8fafc],[-1.25,0,-0.80,0.24,0xf8fafc],[1.25,0.72,-0.35,0.24,0xf8fafc],[1.25,-0.72,-0.35,0.24,0xf8fafc],[1.25,0,0.80,0.24,0xf8fafc]],
      bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[1,5,1],[1,6,1],[1,7,1]]
    },
    ethene: {
      name: 'एथीन (C₂H₄)', pubchem: 'ethene',
      bond: 'असंतृप्त हाइड्रोकार्बन — द्वि-आबंध (C=C, 120°)',
      desc: 'दोनों कार्बन परमाणुओं के बीच 2 इलेक्ट्रॉन युग्मों की साझेदारी से द्वि-आबंध (ऐल्कीन CnH2n) बनता है।',
      atoms: [[-0.62,0,0,0.42,0x64748b],[0.62,0,0,0.42,0x64748b],[-1.32,0.75,0,0.24,0xf8fafc],[-1.32,-0.75,0,0.24,0xf8fafc],[1.32,0.75,0,0.24,0xf8fafc],[1.32,-0.75,0,0.24,0xf8fafc]],
      bonds: [[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1]]
    },
    ethyne: {
      name: 'एथाइन / एसिटिलीन (C₂H₂)', pubchem: 'acetylene',
      bond: 'असंतृप्त हाइड्रोकार्बन — त्रि-आबंध (C≡C, रेखीय 180°)',
      desc: 'दोनों कार्बन परमाणुओं के बीच 3 इलेक्ट्रॉन युग्मों की साझेदारी से त्रि-आबंध (ऐल्काइन CnH2n-2) बनता है।',
      atoms: [[-0.58,0,0,0.42,0x64748b],[0.58,0,0,0.42,0x64748b],[-1.52,0,0,0.24,0xf8fafc],[1.52,0,0,0.24,0xf8fafc]],
      bonds: [[0,1,3],[0,2,1],[1,3,1]]
    },
    nacl: {
      name: 'सोडियम क्लोराइड (Na⁺Cl⁻ आयनिक यौगिक)', pubchem: 'sodium chloride',
      bond: 'आयनिक / वैद्युत संयोजी बंध (Na → Cl इलेक्ट्रॉन स्थानांतरण)',
      desc: 'सोडियम (2,8,1) एक इलेक्ट्रॉन त्यागकर Na⁺ तथा क्लोरीन (2,8,7) ग्रहण कर Cl⁻ आयन बनाता है; प्रबल स्थिरवैद्युत आकर्षण से क्रिस्टल जालक बनता है।',
      atoms: [[-0.75,0.75,0.75,0.42,0xa855f7],[0.75,0.75,0.75,0.48,0x22c55e],[-0.75,-0.75,0.75,0.48,0x22c55e],[0.75,-0.75,0.75,0.42,0xa855f7],[-0.75,0.75,-0.75,0.48,0x22c55e],[0.75,0.75,-0.75,0.42,0xa855f7],[-0.75,-0.75,-0.75,0.42,0xa855f7],[0.75,-0.75,-0.75,0.48,0x22c55e]],
      bonds: [[0,1,1],[0,2,1],[1,3,1],[2,3,1],[4,5,1],[4,6,1],[5,7,1],[6,7,1],[0,4,1],[1,5,1],[2,6,1],[3,7,1]]
    },
    micelle: {
      name: 'साबुन मिसेल (Soap Micelle — सफाई प्रक्रिया)', pubchem: 'sodium stearate',
      bond: 'जलरागी आयनिक सिरा (Na⁺) + जलविरागी हाइड्रोकार्बन पूँछ',
      desc: 'जलविरागी पूँछें केंद्र में तैलीय मैल को घेर लेती हैं और जलरागी आयनिक सिरे बाहर जल की ओर रहते हैं, जिससे मिसेल पायस बनाकर मैल साफ करता है।',
      atoms: [[0,0,0,0.52,0xf59e0b],[1.65,0,0,0.28,0x38bdf8],[-1.65,0,0,0.28,0x38bdf8],[0,1.65,0,0.28,0x38bdf8],[0,-1.65,0,0.28,0x38bdf8],[1.18,1.18,0.35,0.28,0x38bdf8],[-1.18,1.18,-0.35,0.28,0x38bdf8],[1.18,-1.18,-0.35,0.28,0x38bdf8],[-1.18,-1.18,0.35,0.28,0x38bdf8]],
      bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[0,5,1],[0,6,1],[0,7,1],[0,8,1]]
    }
  });

  function chemElementFromColor(hex) {
    if (hex === 0x64748b) return { sym: 'C', hi: 'कार्बन (Carbon, Z=6, संयोजकता 4)' };
    if (hex === 0xef4444) return { sym: 'O', hi: 'ऑक्सीजन (Oxygen, Z=8, संयोजकता 2)' };
    if (hex === 0xf8fafc) return { sym: 'H', hi: 'हाइड्रोजन (Hydrogen, Z=1, संयोजकता 1)' };
    if (hex === 0xa855f7) return { sym: 'Na⁺', hi: 'सोडियम धनायन (Na⁺, Z=11)' };
    if (hex === 0x22c55e) return { sym: 'Cl⁻', hi: 'क्लोराइड ऋणायन (Cl⁻, Z=17)' };
    if (hex === 0xf59e0b) return { sym: 'Oil', hi: 'तैलीय मैल केंद्र (Hydrophobic Grease Core)' };
    if (hex === 0x38bdf8) return { sym: 'COO⁻Na⁺', hi: 'जलरागी आयनिक सिरा (Hydrophilic Head)' };
    return { sym: 'Atom', hi: 'परमाणु (Atom)' };
  }

  let molSelectedMesh = null;
  let molDrag = false, molPrevX = 0, molPrevY = 0, molAutoSpin = true;
  const origBuildMol = buildMolecule;
  buildMolecule = function(key) {
    const m = MOL_DATA[key];
    if (!m) return;
    origBuildMol(key);
    if (!molInit || !molGroup) return;
    while (molGroup.children.length) molGroup.remove(molGroup.children[0]);
    molSelectedMesh = null;

    m.atoms.forEach((a, idx) => {
      const mat = new THREE.MeshStandardMaterial({ color: a[4], roughness: 0.25, metalness: 0.12 });
      const s = new THREE.Mesh(new THREE.SphereGeometry(a[3], 22, 18), mat);
      s.position.set(a[0], a[1], a[2]);
      const el = chemElementFromColor(a[4]);
      s.userData = { chemKind: 'atom', idx, label: `${el.hi} — परमाणु #${idx + 1}` };
      molGroup.add(s);
    });

    m.bonds.forEach((b, bIdx) => {
      const i = b[0], j = b[1], order = b[2] || 1;
      const p1 = new THREE.Vector3(m.atoms[i][0], m.atoms[i][1], m.atoms[i][2]);
      const p2 = new THREE.Vector3(m.atoms[j][0], m.atoms[j][1], m.atoms[j][2]);
      const dist = p1.distanceTo(p2);
      const dir = p2.clone().sub(p1).normalize();
      const perp = new THREE.Vector3(0, 0, 1).cross(dir);
      if (perp.lengthSq() < 0.01) perp.set(0, 1, 0).cross(dir);
      perp.normalize();
      const offsets = order === 3 ? [-0.11, 0, 0.11] : (order === 2 ? [-0.075, 0.075] : [0]);
      const bondTypeHi = order === 3 ? 'त्रि-सहसंयोजी आबंध (Triple Bond)' : (order === 2 ? 'द्वि-सहसंयोजी आबंध (Double Bond)' : 'एकल आबंध (Single Bond)');
      offsets.forEach(off => {
        const cyl = new THREE.Mesh(
          new THREE.CylinderGeometry(order > 1 ? 0.048 : 0.075, order > 1 ? 0.048 : 0.075, dist, 12),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
        );
        cyl.position.copy(p1).add(p2).multiplyScalar(0.5).addScaledVector(perp, off);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        cyl.userData = { chemKind: 'bond', bIdx, order, label: `${bondTypeHi} (परमाणु #${i + 1} — #${j + 1})` };
        molGroup.add(cyl);
      });
    });

    // Attach 360° drag, zoom & raycasted atom/bond selection once on molRenderer.domElement
    if (molRenderer && !molRenderer.domElement.dataset.svInteract) {
      const dom = molRenderer.domElement;
      dom.dataset.svInteract = '1';
      const ray = new THREE.Raycaster();
      const ptr = new THREE.Vector2();
      dom.addEventListener('pointerdown', e => {
        molDrag = true; molAutoSpin = false; molPrevX = e.clientX; molPrevY = e.clientY;
        const rect = dom.getBoundingClientRect();
        ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        ray.setFromCamera(ptr, molCamera);
        const hits = ray.intersectObjects(molGroup.children, false);
        if (hits.length && hits[0].object && hits[0].object.userData.label) {
          if (molSelectedMesh && molSelectedMesh.material && molSelectedMesh.material.emissive) {
            molSelectedMesh.material.emissive.setHex(0x000000);
          }
          molSelectedMesh = hits[0].object;
          if (molSelectedMesh.material && molSelectedMesh.material.emissive) {
            molSelectedMesh.material.emissive.setHex(0xf59e0b);
            molSelectedMesh.material.emissiveIntensity = 0.55;
          }
          const infoBox = document.getElementById('mol-info-box');
          if (infoBox) {
            let tag = document.getElementById('mol-selected-tag');
            if (!tag) {
              tag = document.createElement('div');
              tag.id = 'mol-selected-tag';
              tag.className = 'mt-2 px-2.5 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-100 text-xs font-semibold';
              infoBox.appendChild(tag);
            }
            tag.textContent = 'चयनित घटक: ' + molSelectedMesh.userData.label;
          }
          if (window.SV && window.SV.updateAIContext) {
            window.SV.updateAIContext({ currentView: 'chemistry', activeChem: `${m.name} — ${molSelectedMesh.userData.label}` });
          }
        }
      });
      window.addEventListener('pointermove', e => {
        if (!molDrag || !molGroup) return;
        molGroup.rotation.y += (e.clientX - molPrevX) * 0.012;
        molGroup.rotation.x += (e.clientY - molPrevY) * 0.012;
        molPrevX = e.clientX; molPrevY = e.clientY;
      });
      window.addEventListener('pointerup', () => { molDrag = false; });
      dom.addEventListener('wheel', e => {
        e.preventDefault();
        molCamera.position.z = Math.max(2.5, Math.min(9.0, molCamera.position.z + e.deltaY * 0.003));
      }, { passive: false });
    }
  };

  // Wire newly added .mol-btn buttons
  document.querySelectorAll('.mol-btn').forEach(b => {
    if (!b.dataset.svWired) {
      b.dataset.svWired = '1';
      b.addEventListener('click', () => {
        activeMolKey = b.dataset.mol;
        document.querySelectorAll('.mol-btn').forEach(x => x.className = 'mol-btn px-3 py-1.5 rounded-lg text-xs font-semibold ' + (x === b ? 'bg-sky-500/25 border border-sky-400/50 text-white' : 'bg-white/5 border border-white/10 text-slate-300'));
        buildMolecule(b.dataset.mol);
      });
    }
  });
