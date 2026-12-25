// SCIENCEVERSE 10 — Navigation, 3-Tab RBSE Chapters Workspace, Interactive Widgets, Progress & Settings
// ==================== NAVIGATION & PROGRESS UI ====================
  const VIEW_TITLES = {
    home: 'होम डैशबोर्ड',
    biology: '3D जीव विज्ञान प्रयोगशाला',
    chemistry: 'वर्चुअल रसायन प्रयोगशाला',
    physics: 'भौतिकी इंटरैक्टिव प्रयोगशाला',
    ai: 'AI विज्ञान शिक्षक',
    chapters: 'RBSE कक्षा 10 विज्ञान अध्याय',
    progress: 'सीखने की प्रगति',
    settings: 'सेटिंग्स और भाषा'
  };

  function navigate(view) {
    state.view = view;
    document.querySelectorAll('.app-view').forEach(el => el.classList.add('hidden'));
    const target = document.getElementById('view-' + view);
    if (target) target.classList.remove('hidden');

    const titleEl = document.getElementById('top-view-title');
    if (titleEl) titleEl.textContent = VIEW_TITLES[view] || 'SCIENCEVERSE 10';
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('nav-active', btn.dataset.nav === view);
    });
    document.querySelectorAll('.mob-nav').forEach(btn => {
      const active = btn.dataset.nav === view;
      btn.classList.toggle('text-sky-300', active);
      btn.classList.toggle('text-slate-400', !active);
    });

    // Close mobile drawer
    const drawer = document.getElementById('mobile-drawer');
    if (drawer) drawer.classList.add('hidden');

    if (view === 'biology') {
      markLabExplored('biology-3d'); if (window.SV_GAME) window.SV_GAME.awardXP('lab:biology-3d', 20, '3D जीव विज्ञान लैब');
      state.lastActivity = { view: 'biology', title: '3D मानव जीव विज्ञान लैब', sub: 'इंटरैक्टिव 3D अंग और एनीमेशन देखें' };
      if (typeof initBio3DIfNeeded === 'function') initBio3DIfNeeded();
      setTimeout(() => { if (typeof resizeBio3D === 'function') resizeBio3D(); }, 60);
    } else if (view === 'chemistry') {
      markLabExplored('chemistry-lab'); if (window.SV_GAME) window.SV_GAME.awardXP('lab:chemistry-lab', 20, 'वर्चुअल रसायन लैब');
      state.lastActivity = { view: 'chemistry', title: 'वर्चुअल रसायन प्रयोगशाला', sub: 'अभिक्रियाएँ, pH स्केल और 3D अणु मॉडल' };
      setTimeout(() => { if (typeof resizeChemCanvas === 'function') resizeChemCanvas(); }, 60);
    } else if (view === 'physics') {
      markLabExplored('physics-lab'); if (window.SV_GAME) window.SV_GAME.awardXP('lab:physics-lab', 20, 'भौतिकी इंटरैक्टिव लैब');
      state.lastActivity = { view: 'physics', title: 'भौतिकी इंटरैक्टिव लैब', sub: 'किरण आरेख, नेत्र दोष, विद्युत परिपथ और चुंबकत्व' };
      setTimeout(() => { if (typeof resizePhysicsCanvases === 'function') resizePhysicsCanvases(); }, 60);
    } else if (view === 'progress') {
      renderProgressDashboard();
    } else if (view === 'chapters') {
      renderChaptersGrid();
    }
    saveState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== GLOBAL DEEP-LINK LAUNCHERS ====================
  window.openBioModel = async function openBioModel(modKey, partKey) {
    navigate('biology');
    setTimeout(async () => {
      const tabBtn = document.querySelector(`.bio-tab[data-bio="${modKey}"]`);
      if (tabBtn) tabBtn.click();
      else if (typeof buildBioModule === 'function') buildBioModule(modKey);

      if (partKey && window.SV_GLB && typeof window.SV_GLB.loadModuleGLB === 'function') {
        try {
          const res = await window.SV_GLB.loadModuleGLB(modKey, null, partKey);
          if (res && window.SV_BIO && typeof window.SV_BIO.mountLoadedGLB === 'function') {
            window.SV_BIO.mountLoadedGLB(res);
          }
        } catch (err) {
          // Fallback to procedural/module default silently
        }
      }
    }, 120);
  };

  window.openChemTab = function openChemTab(tabKey, molKey) {
    navigate('chemistry');
    setTimeout(() => {
      const tabBtn = document.querySelector(`.chem-mode-btn[data-chem-tab="${tabKey}"]`);
      if (tabBtn) tabBtn.click();
      if (tabKey === 'molecules' && molKey) {
        setTimeout(() => {
          const mBtn = document.querySelector(`.mol-btn[data-mol="${molKey}"]`) ||
                       document.querySelector(`[data-molecule="${molKey}"]`);
          if (mBtn) mBtn.click();
        }, 90);
      }
    }, 90);
  };

  function runChapterActivity(actionStr) {
    if (!actionStr) return;
    const parts = actionStr.split(':');
    const domain = parts[0];
    if (domain === 'bio') {
      window.openBioModel(parts[1] || 'digestive', parts[2] || null);
    } else if (domain === 'chem') {
      window.openChemTab(parts[1] || 'experiments', parts[2] || null);
    } else if (domain === 'phy') {
      if (typeof window.openPhysicsTab === 'function') {
        window.openPhysicsTab(parts[1] || 'optics', parts[2] || null);
      } else {
        navigate('physics');
      }
    } else if (domain === 'ai') {
      navigate('ai');
    }
  }

  function getQuizStats() {
    let answered = 0;
    let correct = 0;
    const results = state.chapterQuizResults || {};
    Object.values(results).forEach(chMap => {
      if (chMap && typeof chMap === 'object') {
        Object.values(chMap).forEach(entry => {
          if (entry && typeof entry.correct === 'boolean') {
            answered++;
            if (entry.correct) correct++;
          }
        });
      }
    });
    if (answered === 0) {
      const legacy = Object.values(state.quizScores || {});
      answered = legacy.length;
      correct = legacy.filter(Boolean).length;
    }
    return { answered, correct, pct: answered ? Math.round((correct / answered) * 100) : 0 };
  }

  function updateGlobalProgressUI() {
    const chCount = state.completedChapters.length;
    const pct = Math.round((chCount / 13) * 100);
    const qStats = getQuizStats();

    const el = id => document.getElementById(id);
    if (el('sidebar-progress-pct')) el('sidebar-progress-pct').textContent = pct + '%';
    if (el('sidebar-progress-bar')) el('sidebar-progress-bar').style.width = pct + '%';
    if (el('sidebar-progress-sub')) el('sidebar-progress-sub').textContent = `${chCount}/13 अध्याय पूर्ण`;

    if (el('home-pct-badge')) el('home-pct-badge').textContent = pct + '%';
    if (el('home-progress-bar')) el('home-progress-bar').style.width = pct + '%';
    if (el('home-stat-ch')) el('home-stat-ch').textContent = `${chCount}/13`;
    if (el('home-stat-labs')) el('home-stat-labs').textContent = String(state.labsExplored.length);
    if (el('home-stat-quiz')) el('home-stat-quiz').textContent = qStats.pct + '%';

    if (el('continue-learning-title')) el('continue-learning-title').textContent = state.lastActivity.title;
    if (el('continue-learning-sub')) el('continue-learning-sub').textContent = state.lastActivity.sub;
    if (window.SV_GAME) window.SV_GAME.renderHomeStrip();
  }

  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.nav));
  });
  document.getElementById('continue-learning-btn').addEventListener('click', () => navigate(state.lastActivity.view || 'biology'));
  document.getElementById('mobile-menu-btn').addEventListener('click', () => document.getElementById('mobile-drawer').classList.remove('hidden'));
  document.getElementById('mobile-drawer-close').addEventListener('click', () => document.getElementById('mobile-drawer').classList.add('hidden'));
  document.getElementById('mobile-drawer-backdrop').addEventListener('click', () => document.getElementById('mobile-drawer').classList.add('hidden'));

// ==================== RBSE 13 CHAPTERS — 3-TAB WORKSPACE ====================
  let activeChFilter = 'all';
  document.querySelectorAll('.ch-filter').forEach(b => b.addEventListener('click', () => {
    activeChFilter = b.dataset.chFilter;
    document.querySelectorAll('.ch-filter').forEach(x => {
      x.className = 'ch-filter shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold transition ' +
        (x === b ? 'bg-cyan-500/25 border border-cyan-400/50 text-white' : 'bg-white/5 border border-white/10 text-slate-300');
    });
    document.getElementById('chapter-detail-view').classList.add('hidden');
    renderChaptersGrid();
  }));

  function renderChaptersGrid() {
    const grid = document.getElementById('chapters-grid');
    if (!grid) return;
    const list = activeChFilter === 'all' ? RBSE_CHAPTERS : RBSE_CHAPTERS.filter(c => c.subject === activeChFilter);
    grid.innerHTML = list.map(ch => {
      const done = state.completedChapters.includes(ch.id);
      const topicCount = (ch.topics && ch.topics.length) || 0;
      const quizCount = (ch.quizzes && ch.quizzes.length) || 1;
      const chRes = (state.chapterQuizResults && state.chapterQuizResults[ch.id]) || {};
      const chRight = Object.values(chRes).filter(x => x && x.correct).length;
      const badgeColor = ch.subject === 'chemistry' ? 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30'
        : ch.subject === 'biology' ? 'text-rose-300 bg-rose-500/15 border-rose-400/30'
        : ch.subject === 'physics' ? 'text-amber-300 bg-amber-500/15 border-amber-400/30'
        : 'text-cyan-300 bg-cyan-500/15 border-cyan-400/30';
      return `
        <div class="glass glass-hover rounded-2xl p-4 flex flex-col justify-between border ${done ? 'border-emerald-400/45' : 'border-white/10'} min-w-0">
          <div class="min-w-0">
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-[10px] px-2 py-0.5 rounded-full border font-semibold ${badgeColor}">अध्याय ${ch.id} • ${ch.subjectHi}</span>
              ${done ? '<span class="text-[11px] text-emerald-300 font-bold shrink-0">✓ पूर्ण</span>' : `<span class="text-[10px] text-slate-400 shrink-0">${chRight}/${quizCount} MCQ</span>`}
            </div>
            <h3 class="text-base font-bold text-white leading-snug">${ch.title}</h3>
            <div class="en-term text-[11px] text-slate-400 mt-0.5 truncate">${ch.en}</div>
            <p class="text-xs text-slate-300 mt-2 line-clamp-3 leading-relaxed">${ch.summary}</p>
            <div class="flex flex-wrap gap-1.5 mt-2.5 text-[10px] text-slate-300">
              <span class="px-2 py-0.5 rounded-md bg-white/5 border border-white/10">${topicCount} टॉपिक्स</span>
              <span class="px-2 py-0.5 rounded-md bg-white/5 border border-white/10">${(ch.activities && ch.activities.length) || 0} लैब एक्टिविटी</span>
              <span class="px-2 py-0.5 rounded-md bg-white/5 border border-white/10">${quizCount} बोर्ड MCQ</span>
            </div>
          </div>
          <button data-open-ch="${ch.id}" class="open-ch-btn mt-4 w-full py-2.5 rounded-xl bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-xs font-semibold text-cyan-200 transition">
            पूरा अध्याय, एक्टिविटी व टेस्ट →
          </button>
        </div>
      `;
    }).join('');
    grid.querySelectorAll('.open-ch-btn').forEach(b => b.addEventListener('click', () => openChapterDetail(Number(b.dataset.openCh), 'notes')));
  }

  // -------------------- EMBEDDED INTERACTIVE CHAPTER WIDGETS --------------------
  function renderChapterWidgetHTML(widgetKey) {
    if (widgetKey === 'ch4-carbon-lab') {
      return `
        <div class="space-y-4 mt-4">
          <!-- Widget 1: Hydrocarbon Formula Builder (n = 1..6) -->
          <div id="ch4-hydrocarbon-widget" class="rounded-2xl bg-gradient-to-br from-emerald-950/60 to-navy-900 border border-emerald-400/35 p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="text-sm font-bold text-emerald-300 flex items-center gap-1.5">
                  <i data-lucide="atom" class="w-4 h-4"></i>
                  <span>हाइड्रोकार्बन सूत्र निर्माता (Hydrocarbon Builder: n = 1 से 6)</span>
                </div>
                <p class="text-[11px] text-slate-300 mt-0.5">कार्बन परमाणु संख्या (n) और बंध प्रकार चुनकर तुरंत IUPAC नाम व सूत्र देखें।</p>
              </div>
              <button data-act-btn="chem:molecules:ch4" class="ch-act-launch px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[11px] font-semibold">3D अणु में देखें →</button>
            </div>
            <div class="flex flex-wrap gap-1.5" id="hc-series-tabs">
              <button data-hc-series="alkane" class="hc-series-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/30 border border-emerald-400/60 text-white">ऐल्केन (CₙH₂ₙ₊₂)</button>
              <button data-hc-series="alkene" class="hc-series-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 border border-white/10 text-slate-300">ऐल्कीन (CₙH₂ₙ)</button>
              <button data-hc-series="alkyne" class="hc-series-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 border border-white/10 text-slate-300">ऐल्काइन (CₙH₂ₙ₋₂)</button>
            </div>
            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="text-slate-300">कार्बन परमाणुओं की संख्या (n):</span>
                <span id="hc-n-label" class="text-amber-300 font-bold">n = 1</span>
              </div>
              <input id="hc-n-slider" type="range" min="1" max="6" value="1" class="w-full accent-emerald-400" />
            </div>
            <div id="hc-output" class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs"></div>
          </div>

          <!-- Widget 2: Interactive Soap Micelle Action Demo -->
          <div id="ch4-micelle-widget" class="rounded-2xl bg-gradient-to-br from-sky-950/60 to-navy-900 border border-sky-400/35 p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="text-sm font-bold text-sky-300 flex items-center gap-1.5">
                  <i data-lucide="droplets" class="w-4 h-4"></i>
                  <span>साबुन मिसेल की सफ़ाई क्रिया (Interactive Micelle Demo)</span>
                </div>
                <p class="text-[11px] text-slate-300 mt-0.5">चरण चुनें और देखें कि जल-विरागी पूँछ व जल-रागी सिरा तेल की मैल कैसे हटाते हैं।</p>
              </div>
              <button data-act-btn="chem:molecules:micelle" class="ch-act-launch px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 text-[11px] font-semibold">3D मिसेल खोलें →</button>
            </div>
            <div class="flex flex-wrap gap-1.5" id="micelle-step-btns">
              <button data-mstep="0" class="mstep-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-500/30 border border-sky-400/60 text-white">1. तेल की बूँद</button>
              <button data-mstep="1" class="mstep-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/5 border border-white/10 text-slate-300">2. साबुन अणु</button>
              <button data-mstep="2" class="mstep-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/5 border border-white/10 text-slate-300">3. मिसेल निर्माण</button>
              <button data-mstep="3" class="mstep-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/5 border border-white/10 text-slate-300">4. स्वच्छ कपड़ा</button>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div id="micelle-svg-box" class="md:col-span-5 rounded-xl bg-navy-950/90 border border-white/10 p-3 flex items-center justify-center min-h-[155px]"></div>
              <div id="micelle-step-text" class="md:col-span-7 rounded-xl bg-navy-950/75 border border-white/10 p-3 text-xs text-slate-200 leading-relaxed space-y-1.5"></div>
            </div>
          </div>
        </div>
      `;
    }

    if (widgetKey === 'ch8-punnett-square') {
      return `
        <div id="ch8-punnett-widget" class="rounded-2xl bg-gradient-to-br from-rose-950/55 to-navy-900 border border-rose-400/35 p-4 space-y-3 mt-4">
          <div>
            <div class="text-sm font-bold text-rose-300 flex items-center gap-1.5">
              <i data-lucide="grid-2x2" class="w-4 h-4"></i>
              <span>मेंडल पनेट वर्ग एवं लिंग निर्धारण सिम्युलेटर (Interactive Punnett Square)</span>
            </div>
            <p class="text-[11px] text-slate-300 mt-0.5">जनक संयोजन चुनें और संतान के जीनोटाइप व फीनोटाइप अनुपात का लाइव परिणाम देखें।</p>
          </div>
          <div class="flex flex-wrap gap-1.5" id="punnett-cross-btns">
            <button data-cross="Tt_Tt" class="punnett-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/30 border border-rose-400/60 text-white">Tt × Tt (F₂ एकसंकर)</button>
            <button data-cross="TT_tt" class="punnett-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 border border-white/10 text-slate-300">TT × tt (F₁ जनक)</button>
            <button data-cross="Tt_tt" class="punnett-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 border border-white/10 text-slate-300">Tt × tt (परीक्षण संकरण)</button>
            <button data-cross="XX_XY" class="punnett-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 border border-white/10 text-slate-300">XX × XY (मानव लिंग निर्धारण)</button>
          </div>
          <div id="punnett-result-box" class="grid grid-cols-1 md:grid-cols-12 gap-3 items-center"></div>
        </div>
      `;
    }

    if (widgetKey === 'ch13-energy-pyramid') {
      return `
        <div id="ch13-energy-widget" class="rounded-2xl bg-gradient-to-br from-cyan-950/55 to-navy-900 border border-cyan-400/35 p-4 space-y-3 mt-4">
          <div>
            <div class="text-sm font-bold text-cyan-300 flex items-center gap-1.5">
              <i data-lucide="triangle" class="w-4 h-4"></i>
              <span>लिंडमैन का 10% ऊर्जा प्रवाह पिरामिड (Interactive 10% Law Simulator)</span>
            </div>
            <p class="text-[11px] text-slate-300 mt-0.5">उत्पादक (पौधों) की ऊर्जा बदलें और प्रत्येक पोषी स्तर पर उपलब्ध ऊर्जा (केवल 10%) की गणना देखें।</p>
          </div>
          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="text-slate-300">उत्पादक (पौधे) स्तर पर ऊर्जा:</span>
              <span id="eco-energy-val" class="text-amber-300 font-bold">10,000 J</span>
            </div>
            <input id="eco-energy-slider" type="range" min="1000" max="50000" step="1000" value="10000" class="w-full accent-cyan-400" />
          </div>
          <div id="eco-pyramid-bars" class="space-y-2 text-xs"></div>
        </div>
      `;
    }
    return '';
  }

  function initChapterWidget(widgetKey) {
    if (widgetKey === 'ch4-carbon-lab') {
      const rootsHi = ['', 'मेथ', 'एथ', 'प्रोप', 'ब्यूट', 'पेंट', 'हेक्स'];
      const rootsEn = ['', 'Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex'];
      const sub = n => String(n).replace(/[0-9]/g, d => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
      let series = 'alkane';
      const slider = document.getElementById('hc-n-slider');
      const nLabel = document.getElementById('hc-n-label');
      const out = document.getElementById('hc-output');

      function updateHC() {
        let n = Number(slider.value);
        if ((series === 'alkene' || series === 'alkyne') && n < 2) {
          n = 2;
          slider.value = '2';
        }
        nLabel.textContent = `n = ${n}`;
        const h = series === 'alkane' ? 2 * n + 2 : series === 'alkene' ? 2 * n : 2 * n - 2;
        const formula = `C${n > 1 ? sub(n) : ''}H${sub(h)}`;
        const nameHi = rootsHi[n] + (series === 'alkane' ? 'ेन' : series === 'alkene' ? 'ीन' : 'ाइन');
        const nameEn = rootsEn[n] + (series === 'alkane' ? 'ane' : series === 'alkene' ? 'ene' : 'yne');
        const bondInfo = series === 'alkane'
          ? 'संतृप्त हाइड्रोकार्बन (केवल C–C एकल बंध)'
          : series === 'alkene'
          ? 'असंतृप्त हाइड्रोकार्बन (एक C=C द्विबंध)'
          : 'असंतृप्त हाइड्रोकार्बन (एक C≡C त्रिबंध)';
        let struct = '';
        if (series === 'alkane') {
          struct = n === 1 ? 'CH₄' : Array.from({ length: n }, (_, i) => (i === 0 || i === n - 1 ? 'CH₃' : 'CH₂')).join('–');
        } else if (series === 'alkene') {
          struct = n === 2 ? 'CH₂=CH₂' : 'CH₂=CH' + (n > 3 ? '–' + Array.from({ length: n - 3 }, () => 'CH₂').join('–') : '') + '–CH₃';
        } else {
          struct = n === 2 ? 'CH≡CH' : 'CH≡C' + (n > 3 ? '–' + Array.from({ length: n - 3 }, () => 'CH₂').join('–') : '') + '–CH₃';
        }

        out.innerHTML = `
          <div class="rounded-xl bg-navy-950/90 border border-emerald-400/25 p-3">
            <div class="text-[10px] text-slate-400">IUPAC नाम</div>
            <div class="text-base font-bold text-white mt-0.5">${nameHi}</div>
            <div class="en-term text-[11px] text-emerald-300">${nameEn}</div>
          </div>
          <div class="rounded-xl bg-navy-950/90 border border-amber-400/25 p-3">
            <div class="text-[10px] text-slate-400">आणविक सूत्र (Molecular Formula)</div>
            <div id="hc-formula-val" class="text-lg font-mono font-bold text-amber-300 mt-0.5">${formula}</div>
            <div class="text-[11px] text-slate-300 mt-0.5 font-mono break-all">${struct}</div>
          </div>
          <div class="rounded-xl bg-navy-950/90 border border-sky-400/25 p-3">
            <div class="text-[10px] text-slate-400">प्रकृति एवं बंध</div>
            <div class="text-xs font-semibold text-sky-200 mt-1 leading-relaxed">${bondInfo}</div>
          </div>
        `;
      }

      document.querySelectorAll('.hc-series-btn').forEach(btn => btn.addEventListener('click', () => {
        series = btn.dataset.hcSeries;
        document.querySelectorAll('.hc-series-btn').forEach(b => {
          b.className = 'hc-series-btn px-3 py-1.5 rounded-lg text-xs font-semibold ' +
            (b === btn ? 'bg-emerald-500/30 border border-emerald-400/60 text-white' : 'bg-white/5 border border-white/10 text-slate-300');
        });
        updateHC();
      }));
      slider.addEventListener('input', updateHC);
      updateHC();

      // Micelle Demo
      const micelleSteps = [
        {
          title: 'चरण 1: कपड़े की सतह पर तेल/ग्रीस की मैल',
          desc: 'अधिकांश मैल तैलीय (अध्रुवीय) होती है और केवल पानी में नहीं घुलती, क्योंकि पानी ध्रुवीय (polar) होता है।',
          svg: `<svg viewBox="0 0 200 120" class="w-48 h-28"><rect x="10" y="92" width="180" height="16" rx="4" fill="#334155"/><ellipse cx="100" cy="84" rx="28" ry="14" fill="#f59e0b" opacity="0.9"/><text x="100" y="88" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">तेल की बूँद</text><text x="100" y="104" text-anchor="middle" fill="#cbd5e1" font-size="8">कपड़े की सतह</text></svg>`
        },
        {
          title: 'चरण 2: साबुन अणुओं का अभिविन्यास',
          desc: 'साबुन अणु के दो भाग होते हैं: (1) जल-विरागी हाइड्रोकार्बन पूँछ (तेल में घुलती है) और (2) जल-रागी आयनिक सिरा (-COO⁻Na⁺, जल में घुलता है)।',
          svg: `<svg viewBox="0 0 200 120" class="w-48 h-28"><rect x="10" y="92" width="180" height="16" rx="4" fill="#334155"/><ellipse cx="100" cy="82" rx="24" ry="13" fill="#f59e0b"/><g stroke="#38bdf8" stroke-width="2"><line x1="60" y1="45" x2="82" y2="73"/><line x1="100" y1="35" x2="100" y2="69"/><line x1="140" y1="45" x2="118" y2="73"/></g><circle cx="58" cy="42" r="6" fill="#22d3ee"/><circle cx="100" cy="31" r="6" fill="#22d3ee"/><circle cx="142" cy="42" r="6" fill="#22d3ee"/><text x="100" y="16" text-anchor="middle" fill="#7dd3fc" font-size="9">जल-रागी सिरा (बाहर) • पूँछ (तेल में)</text></svg>`
        },
        {
          title: 'चरण 3: गोलाकार मिसेल (Micelle) का निर्माण',
          desc: 'कई साबुन अणु तेल की बूँद को चारों ओर से घेरकर एक गोलाकार गुच्छा (मिसेल) बना लेते हैं। जल-विरागी पूँछें केंद्र में और आयनिक सिरे बाहर जल की ओर रहते हैं।',
          svg: `<svg viewBox="0 0 200 120" class="w-48 h-28"><circle cx="100" cy="60" r="18" fill="#f59e0b"/>${[0,45,90,135,180,225,270,315].map(deg => {
            const rad = deg * Math.PI / 180;
            const x1 = 100 + Math.cos(rad) * 18, y1 = 60 + Math.sin(rad) * 18;
            const x2 = 100 + Math.cos(rad) * 40, y2 = 60 + Math.sin(rad) * 40;
            return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#fde68a" stroke-width="2"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="5" fill="#22d3ee"/>`;
          }).join('')}<text x="100" y="63" text-anchor="middle" fill="#0f172a" font-size="9" font-weight="bold">तेल</text></svg>`
        },
        {
          title: 'चरण 4: इमल्शन बनकर मैल जल में बह जाती है',
          desc: 'आयन-आयन प्रतिकर्षण के कारण मिसेल आपस में चिपकते नहीं बल्कि जल में कोलाइड/इमल्शन के रूप में तैरते रहते हैं और खंगालने पर कपड़ा स्वच्छ हो जाता है।',
          svg: `<svg viewBox="0 0 200 120" class="w-48 h-28"><rect x="10" y="92" width="180" height="16" rx="4" fill="#10b981" opacity="0.5"/><text x="100" y="104" text-anchor="middle" fill="#ecfdf5" font-size="9" font-weight="bold">स्वच्छ कपड़ा ✓</text><circle cx="145" cy="40" r="11" fill="#f59e0b"/><circle cx="145" cy="40" r="21" fill="none" stroke="#22d3ee" stroke-dasharray="4 3" stroke-width="2"/><path d="M40 40 L110 40" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3"/><text x="72" y="33" text-anchor="middle" fill="#7dd3fc" font-size="9">जल के साथ प्रवाह →</text></svg>`
        }
      ];
      function showMicelleStep(idx) {
        const st = micelleSteps[idx] || micelleSteps[0];
        document.getElementById('micelle-svg-box').innerHTML = st.svg;
        document.getElementById('micelle-step-text').innerHTML = `<div class="font-bold text-sky-300">${st.title}</div><p class="text-slate-200">${st.desc}</p>`;
        document.querySelectorAll('.mstep-btn').forEach((b, i) => {
          b.className = 'mstep-btn px-2.5 py-1 rounded-lg text-xs font-semibold ' +
            (i === idx ? 'bg-sky-500/30 border border-sky-400/60 text-white' : 'bg-white/5 border border-white/10 text-slate-300');
        });
      }
      document.querySelectorAll('.mstep-btn').forEach(b => b.addEventListener('click', () => showMicelleStep(Number(b.dataset.mstep))));
      showMicelleStep(0);
    }

    if (widgetKey === 'ch8-punnett-square') {
      const crosses = {
        Tt_Tt: {
          p1: ['T', 't'], p2: ['T', 't'],
          cells: [['TT', 'लंबा (शुद्ध)', 'emerald'], ['Tt', 'लंबा (संकर)', 'sky'], ['Tt', 'लंबा (संकर)', 'sky'], ['tt', 'बौना (अप्रभावी)', 'amber']],
          pheno: 'फीनोटाइप अनुपात = 3 लंबा : 1 बौना (75% : 25%)',
          geno: 'जीनोटाइप अनुपात = 1 TT : 2 Tt : 1 tt'
        },
        TT_tt: {
          p1: ['T', 'T'], p2: ['t', 't'],
          cells: [['Tt', 'लंबा (संकर)', 'sky'], ['Tt', 'लंबा (संकर)', 'sky'], ['Tt', 'लंबा (संकर)', 'sky'], ['Tt', 'लंबा (संकर)', 'sky']],
          pheno: 'F₁ पीढ़ी में सभी 100% पौधे लंबे (प्रभाविता का नियम)',
          geno: 'जीनोटाइप = 100% Tt (विषमयुग्मजी लंबे)'
        },
        Tt_tt: {
          p1: ['T', 't'], p2: ['t', 't'],
          cells: [['Tt', 'लंबा (संकर)', 'sky'], ['Tt', 'लंबा (संकर)', 'sky'], ['tt', 'बौना', 'amber'], ['tt', 'बौना', 'amber']],
          pheno: 'परीक्षण संकरण अनुपात = 1 लंबा : 1 बौना (50% : 50%)',
          geno: 'जीनोटाइप अनुपात = 2 Tt : 2 tt (1 : 1)'
        },
        XX_XY: {
          p1: ['X', 'X'], p2: ['X', 'Y'],
          cells: [['XX', 'पुत्री (लड़की)', 'rose'], ['XY', 'पुत्र (लड़का)', 'cyan'], ['XX', 'पुत्री (लड़की)', 'rose'], ['XY', 'पुत्र (लड़का)', 'cyan']],
          pheno: 'संभावना = 50% पुत्री (XX) : 50% पुत्र (XY)',
          geno: 'बच्चे का लिंग पिता से प्राप्त X या Y गुणसूत्र द्वारा निर्धारित होता है।'
        }
      };
      function renderPunnett(key) {
        const c = crosses[key] || crosses.Tt_Tt;
        const box = document.getElementById('punnett-result-box');
        const colorCls = col => col === 'emerald' ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-100'
          : col === 'sky' ? 'bg-sky-500/20 border-sky-400/40 text-sky-100'
          : col === 'amber' ? 'bg-amber-500/20 border-amber-400/40 text-amber-100'
          : col === 'rose' ? 'bg-rose-500/20 border-rose-400/40 text-rose-100'
          : 'bg-cyan-500/20 border-cyan-400/40 text-cyan-100';
        box.innerHTML = `
          <div class="md:col-span-6">
            <div class="grid grid-cols-3 gap-1.5 text-center text-xs">
              <div class="p-2 rounded-lg bg-white/5 font-bold text-slate-400">×</div>
              <div class="p-2 rounded-lg bg-white/10 font-bold text-amber-300">${c.p2[0]}</div>
              <div class="p-2 rounded-lg bg-white/10 font-bold text-amber-300">${c.p2[1]}</div>
              <div class="p-2 rounded-lg bg-white/10 font-bold text-sky-300 flex items-center justify-center">${c.p1[0]}</div>
              <div class="p-2.5 rounded-lg border ${colorCls(c.cells[0][2])}"><div class="font-bold text-sm">${c.cells[0][0]}</div><div class="text-[10px]">${c.cells[0][1]}</div></div>
              <div class="p-2.5 rounded-lg border ${colorCls(c.cells[1][2])}"><div class="font-bold text-sm">${c.cells[1][0]}</div><div class="text-[10px]">${c.cells[1][1]}</div></div>
              <div class="p-2 rounded-lg bg-white/10 font-bold text-sky-300 flex items-center justify-center">${c.p1[1]}</div>
              <div class="p-2.5 rounded-lg border ${colorCls(c.cells[2][2])}"><div class="font-bold text-sm">${c.cells[2][0]}</div><div class="text-[10px]">${c.cells[2][1]}</div></div>
              <div class="p-2.5 rounded-lg border ${colorCls(c.cells[3][2])}"><div class="font-bold text-sm">${c.cells[3][0]}</div><div class="text-[10px]">${c.cells[3][1]}</div></div>
            </div>
          </div>
          <div class="md:col-span-6 rounded-xl bg-navy-950/80 border border-white/10 p-3.5 text-xs space-y-2">
            <div class="font-bold text-rose-300">परिणाम विश्लेषण (Live Output)</div>
            <div class="p-2 rounded-lg bg-white/5 text-emerald-200 font-semibold">${c.pheno}</div>
            <div class="p-2 rounded-lg bg-white/5 text-sky-200">${c.geno}</div>
          </div>
        `;
      }
      document.querySelectorAll('.punnett-btn').forEach(btn => btn.addEventListener('click', () => {
        document.querySelectorAll('.punnett-btn').forEach(b => {
          b.className = 'punnett-btn px-3 py-1.5 rounded-lg text-xs font-semibold ' +
            (b === btn ? 'bg-rose-500/30 border border-rose-400/60 text-white' : 'bg-white/5 border border-white/10 text-slate-300');
        });
        renderPunnett(btn.dataset.cross);
      }));
      renderPunnett('Tt_Tt');
    }

    if (widgetKey === 'ch13-energy-pyramid') {
      const slider = document.getElementById('eco-energy-slider');
      const valEl = document.getElementById('eco-energy-val');
      const barsEl = document.getElementById('eco-pyramid-bars');
      function updatePyramid() {
        const e0 = Number(slider.value);
        valEl.textContent = e0.toLocaleString('en-IN') + ' J';
        const levels = [
          { name: 'तृतीयक उपभोक्ता (बाज / शेर)', val: e0 * 0.001, width: 28, color: 'from-rose-500 to-pink-500' },
          { name: 'द्वितीयक उपभोक्ता (मेंढक / साँप)', val: e0 * 0.01, width: 50, color: 'from-amber-500 to-orange-500' },
          { name: 'प्राथमिक उपभोक्ता (टिड्डा / हिरण)', val: e0 * 0.1, width: 74, color: 'from-sky-500 to-cyan-500' },
          { name: 'उत्पादक (हरे पौधे — 100%)', val: e0, width: 100, color: 'from-emerald-500 to-teal-500' }
        ];
        barsEl.innerHTML = levels.map(lv => `
          <div class="flex flex-col items-center">
            <div class="rounded-xl bg-gradient-to-r ${lv.color} px-3 py-2 text-white font-semibold flex items-center justify-between gap-2 shadow" style="width:${lv.width}%; min-width: 210px;">
              <span class="truncate">${lv.name}</span>
              <span class="font-mono font-bold shrink-0">${lv.val.toLocaleString('en-IN')} J</span>
            </div>
          </div>
        `).join('');
      }
      slider.addEventListener('input', updatePyramid);
      updatePyramid();
    }
  }

  // -------------------- 3-TAB CHAPTER WORKSPACE RENDERER --------------------
  function openChapterDetail(chId, initialTab = 'notes') {
    const ch = RBSE_CHAPTERS.find(c => c.id === chId);
    if (!ch) return;
    if (!state.chapterQuizResults) state.chapterQuizResults = {};
    if (!state.chapterQuizResults[ch.id]) state.chapterQuizResults[ch.id] = {};

    state.lastActivity = { view: 'chapters', title: `अध्याय ${ch.id}: ${ch.title}`, sub: `${ch.subjectHi} • पूरा अध्याय, एक्टिविटी व अभ्यास टेस्ट` };
    saveState();

    const done = state.completedChapters.includes(ch.id);
    const quizzes = (ch.quizzes && ch.quizzes.length) ? ch.quizzes : (ch.quiz ? [ch.quiz] : []);
    const box = document.getElementById('chapter-detail-view');
    box.classList.remove('hidden');

    const getChScore = () => {
      const map = state.chapterQuizResults[ch.id] || {};
      const right = Object.values(map).filter(v => v && v.correct).length;
      const tried = Object.keys(map).length;
      return { right, tried, total: quizzes.length };
    };
    const sc0 = getChScore();

    box.innerHTML = `
      <!-- Chapter Header -->
      <div class="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
        <div class="min-w-0">
          <span class="text-xs text-cyan-300 font-semibold">RBSE कक्षा 10 • अध्याय ${ch.id} (${ch.subjectHi})</span>
          <h3 class="text-xl md:text-2xl font-bold text-white mt-1 leading-snug">${ch.title}</h3>
          <div class="en-term text-xs text-slate-400">${ch.en}</div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button id="ch-speak-btn" class="px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-sky-200 text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="volume-2" class="w-3.5 h-3.5"></i> <span>सुनें</span>
          </button>
          <button id="ch-ask-ai-btn" class="px-3 py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/40 text-violet-100 text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="bot" class="w-3.5 h-3.5"></i> <span>AI से पूछें</span>
          </button>
          <button id="ch-toggle-done" class="px-3 py-2 rounded-xl text-xs font-semibold ${done ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200' : 'bg-white/10 border border-white/15 text-white'}">
            ${done ? '✓ पूर्ण' : 'पूर्ण चिह्नित करें'}
          </button>
          <button id="ch-close-btn" class="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300">✕</button>
        </div>
      </div>

      <!-- 3-Tab Chapter Workspace Switcher (Clean Mobile Fit + Smooth Scroll) -->
      <div class="grid grid-cols-3 sm:flex sm:items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="अध्याय कार्यक्षेत्र टैब">
        <button data-ch-tab="notes" class="ch-ws-tab min-w-0 px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1 text-center">
          <i data-lucide="book-open-text" class="w-3.5 h-3.5 shrink-0 hidden sm:inline"></i>
          <span class="truncate">1. पूरा अध्याय</span>
        </button>
        <button data-ch-tab="activities" class="ch-ws-tab min-w-0 px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1 text-center">
          <i data-lucide="flask-conical" class="w-3.5 h-3.5 shrink-0 hidden sm:inline"></i>
          <span class="truncate">2. एक्टिविटी (${(ch.activities && ch.activities.length) || 0})</span>
        </button>
        <button data-ch-tab="quiz" class="ch-ws-tab min-w-0 px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1 text-center">
          <i data-lucide="check-circle-2" class="w-3.5 h-3.5 shrink-0 hidden sm:inline"></i>
          <span class="truncate">3. टेस्ट (${quizzes.length})</span>
        </button>
      </div>

      <!-- TAB 1: FULL TOPIC-BY-TOPIC HINDI NOTES -->
      <div id="ch-pane-notes" class="ch-ws-pane space-y-4 text-xs">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="rounded-xl bg-navy-900/80 border border-white/10 p-4 space-y-2">
            <div class="text-sm font-bold text-sky-300">अध्याय सारांश एवं मुख्य अवधारणा</div>
            <p class="text-slate-200 leading-relaxed">${ch.summary}</p>
            <div class="pt-2 border-t border-white/10">
              <div class="text-amber-300 font-semibold mb-1">प्रक्रिया / फ्लोचार्ट</div>
              <div class="p-2.5 rounded-lg bg-navy-950/90 border border-sky-400/20 text-cyan-200 font-medium break-words">${ch.flowchart}</div>
            </div>
          </div>
          <div class="rounded-xl bg-navy-900/80 border border-white/10 p-4 space-y-2">
            <div class="text-sm font-bold text-emerald-300">महत्वपूर्ण समीकरण एवं सूत्र</div>
            <ul class="space-y-1.5 font-mono text-amber-200">
              ${ch.equations.map(eq => `<li class="p-2 rounded-lg bg-navy-950/80 border border-white/5 break-words">${eq}</li>`).join('')}
            </ul>
            <div class="pt-2 border-t border-white/10">
              <div class="text-rose-300 font-semibold">दैनिक जीवन में उपयोग</div>
              <p class="text-slate-300 mt-0.5 leading-relaxed">${ch.dailyLife}</p>
            </div>
          </div>
        </div>

        ${(ch.topics && ch.topics.length) ? `
          <div class="rounded-xl bg-navy-900/80 border border-cyan-400/20 p-4 space-y-3">
            <div class="text-sm font-bold text-cyan-300 flex items-center gap-1.5">
              <i data-lucide="layers" class="w-4 h-4"></i>
              <span>विस्तृत विषयवार अध्ययन नोट्स (Topic-by-Topic NCERT / RBSE Notes)</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${ch.topics.map((tp, idx) => {
                const tpTitle = tp.heading || tp.title || tp.name || tp.h || `टॉपिक ${idx + 1}`;
                const pts = Array.isArray(tp.points) ? tp.points : [];
                const bodyTxt = tp.body || tp.content || tp.text || '';
                const formulaTxt = tp.formula || '';
                return `
                  <div class="p-3.5 rounded-xl bg-navy-950/80 border border-white/10 space-y-2 min-w-0">
                    <div class="font-bold text-sky-200 text-sm leading-snug">${idx + 1}. ${tpTitle}</div>
                    ${pts.length ? `<ul class="list-disc pl-4 space-y-1 text-slate-200 leading-relaxed">${pts.map(pt => `<li class="break-words">${pt}</li>`).join('')}</ul>` : ''}
                    ${bodyTxt ? `<p class="text-slate-200 leading-relaxed whitespace-pre-line break-words">${bodyTxt}</p>` : ''}
                    ${formulaTxt ? `<div class="mt-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-400/25 font-mono text-[11px] text-amber-200 break-words">${formulaTxt}</div>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        ${ch.table ? `
          <div class="rounded-xl bg-navy-900/80 border border-white/10 p-4 space-y-2.5">
            <div class="text-sm font-bold text-amber-300">${ch.table.title}</div>
            <div class="overflow-x-auto w-full rounded-lg border border-white/10">
              <table class="chapter-table w-full text-left text-[11px] sm:text-xs">
                <thead class="bg-navy-950/95 text-sky-300">
                  <tr>${ch.table.headers.map(h => `<th class="px-2 py-1.5 sm:px-3 sm:py-2 border-b border-white/10 font-bold leading-snug">${h}</th>`).join('')}</tr>
                </thead>
                <tbody class="divide-y divide-white/5">
                  ${ch.table.rows.map(row => `<tr class="hover:bg-white/5">${row.map((cell, ci) => `<td class="px-2 py-1.5 sm:px-3 sm:py-2 leading-relaxed ${ci === 0 ? 'font-semibold text-white' : 'text-slate-300'}">${cell}</td>`).join('')}</tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}

        <div class="rounded-xl bg-navy-900/80 border border-white/10 p-4 space-y-2">
          <div class="text-sm font-bold text-violet-300">मुख्य परिभाषाएँ एवं वैज्ञानिक शब्दावली</div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            ${ch.definitions.map(d => `<div class="p-3 rounded-lg bg-navy-950/70 border border-white/5"><div class="font-bold text-white mb-1">${d[0]}</div><p class="text-slate-300 leading-relaxed">${d[1]}</p></div>`).join('')}
          </div>
        </div>

        <div class="rounded-xl bg-navy-900/80 border border-white/10 p-4 space-y-3">
          <div class="text-sm font-bold text-amber-300">RBSE बोर्ड परीक्षा महत्वपूर्ण प्रश्नोत्तर (${ch.boardQA.length} प्रश्न)</div>
          <div class="space-y-2.5">
            ${ch.boardQA.map((qa, i) => `<div class="p-3 rounded-lg bg-navy-950/70 border border-white/5"><div class="font-bold text-sky-200">प्रश्न ${i + 1}: ${qa.q}</div><p class="text-slate-200 mt-1 leading-relaxed">उत्तर: ${qa.a}</p></div>`).join('')}
          </div>
        </div>
      </div>

      <!-- TAB 2: INTERACTIVE ACTIVITIES & 1-TAP LAB LAUNCHERS -->
      <div id="ch-pane-activities" class="ch-ws-pane hidden space-y-4 text-xs">
        <div class="rounded-xl bg-navy-900/80 border border-emerald-400/20 p-4 space-y-3">
          <div class="text-sm font-bold text-emerald-300 flex items-center gap-1.5">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
            <span>इस अध्याय से जुड़ी 1-टैप इंटरैक्टिव लैब और 3D मॉडल</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            ${(ch.activities || []).map(act => {
              const tag = act.action.startsWith('bio:') ? { txt: '3D जीव विज्ञान लैब', cls: 'bg-rose-500/15 border-rose-400/35 text-rose-200' }
                : act.action.startsWith('chem:') ? { txt: 'वर्चुअल रसायन लैब', cls: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200' }
                : { txt: 'भौतिकी सिमुलेशन लैब', cls: 'bg-amber-500/15 border-amber-400/35 text-amber-200' };
              return `
                <div class="p-4 rounded-xl bg-navy-950/85 border border-white/10 flex flex-col justify-between gap-3">
                  <div class="space-y-1.5">
                    <span class="inline-block text-[10px] px-2 py-0.5 rounded-full border font-semibold ${tag.cls}">${tag.txt}</span>
                    <div class="text-sm font-bold text-white leading-snug">${act.title}</div>
                    <p class="text-slate-300 leading-relaxed">${act.desc}</p>
                  </div>
                  <button data-act-btn="${act.action}" class="ch-act-launch w-full py-2 rounded-xl bg-gradient-to-r from-sky-500/25 to-violet-500/25 hover:from-sky-500/40 hover:to-violet-500/40 border border-sky-400/40 text-sky-100 font-semibold transition">
                    अभी खोलें →
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        ${renderChapterWidgetHTML(ch.widget)}
      </div>

      <!-- TAB 3: BOARD PRACTICE QUIZ (6-8 MCQs WITH SCORE & HINDI EXPLANATIONS) -->
      <div id="ch-pane-quiz" class="ch-ws-pane hidden space-y-4">
        <div class="rounded-2xl bg-gradient-to-r from-violet-950/70 to-navy-900 border border-violet-400/35 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-sm font-bold text-amber-300 flex items-center gap-1.5">
              <i data-lucide="award" class="w-4 h-4"></i>
              <span>अध्याय ${ch.id} अभ्यास टेस्ट (RBSE बोर्ड स्तर — ${quizzes.length} प्रश्न)</span>
            </div>
            <div id="ch-quiz-score-text" class="text-xs text-slate-200 mt-1">स्कोर: <strong>${sc0.right} / ${sc0.total}</strong> सही (${sc0.tried} हल किए गए)</div>
          </div>
          <button id="ch-quiz-reset-btn" class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-slate-200 font-semibold">टेस्ट फिर से दें</button>
        </div>

        <div id="ch-quiz-list" class="space-y-3">
          ${quizzes.map((q, qIdx) => {
            const prev = state.chapterQuizResults[ch.id][qIdx];
            return `
              <div class="rounded-2xl bg-navy-900/85 border border-white/10 p-4 space-y-3" data-qidx="${qIdx}">
                <div class="text-sm font-semibold text-white leading-snug">
                  <span class="text-cyan-300 font-bold mr-1">प्र.${qIdx + 1}.</span>${q.q}
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${q.opts.map((opt, optIdx) => {
                    let cls = 'bg-white/5 hover:bg-violet-500/20 border-white/10 text-slate-100';
                    if (prev) {
                      if (optIdx === q.ans) cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-100 font-semibold';
                      else if (optIdx === prev.pick && !prev.correct) cls = 'bg-rose-500/25 border-rose-400 text-rose-100';
                      else cls = 'bg-white/5 border-white/5 text-slate-400';
                    }
                    return `<button data-q="${qIdx}" data-opt="${optIdx}" class="ch-mcq-opt text-left px-3.5 py-2.5 rounded-xl border text-xs transition ${cls}">${String.fromCharCode(65 + optIdx)}. ${opt}</button>`;
                  }).join('')}
                </div>
                <div id="ch-mcq-fb-${qIdx}" class="${prev ? '' : 'hidden'} rounded-xl p-3 text-xs border ${prev ? (prev.correct ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-100' : 'bg-rose-500/15 border-rose-400/45 text-rose-100') : ''}">
                  ${prev ? `<strong>${prev.correct ? 'सही उत्तर ✓' : 'सही व्याख्या:'}</strong> ${q.explain}` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    if (window.lucide && window.lucide.createIcons) lucide.createIcons();

    function switchChapterTab(tabKey) {
      box.querySelectorAll('.ch-ws-tab').forEach(t => {
        const active = t.dataset.chTab === tabKey;
        t.className = 'ch-ws-tab min-w-0 px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1 text-center ' +
          (active ? 'bg-gradient-to-r from-cyan-500/30 to-violet-500/30 border border-cyan-400/60 text-white shadow-sm' : 'bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300');
      });
      box.querySelectorAll('.ch-ws-pane').forEach(p => p.classList.add('hidden'));
      const activePane = document.getElementById('ch-pane-' + tabKey);
      if (activePane) activePane.classList.remove('hidden');
    }

    box.querySelectorAll('.ch-ws-tab').forEach(t => t.addEventListener('click', () => switchChapterTab(t.dataset.chTab)));
    switchChapterTab(initialTab);

    if (ch.widget) initChapterWidget(ch.widget);

    box.querySelectorAll('.ch-act-launch').forEach(btn => {
      btn.addEventListener('click', () => runChapterActivity(btn.dataset.actBtn));
    });

    box.scrollIntoView({ behavior: 'smooth', block: 'start' });

    document.getElementById('ch-close-btn').addEventListener('click', () => box.classList.add('hidden'));
    document.getElementById('ch-speak-btn').addEventListener('click', () => {
      if (typeof speakHindi === 'function') speakHindi(`अध्याय ${ch.id}, ${ch.title}। ${ch.summary}`);
    });
    document.getElementById('ch-ask-ai-btn').addEventListener('click', () => {
      navigate('ai');
      const sel = document.getElementById('ai-chapter-select');
      if (sel) {
        sel.value = String(ch.id);
        sel.dispatchEvent(new Event('change'));
      }
      const inp = document.getElementById('ai-input');
      if (inp) {
        inp.value = `अध्याय ${ch.id} (${ch.title}) के मुख्य बिंदु सरल हिंदी में समझाओ।`;
        inp.focus();
      }
    });
    document.getElementById('ch-toggle-done').addEventListener('click', () => {
      if (state.completedChapters.includes(ch.id)) {
        state.completedChapters = state.completedChapters.filter(x => x !== ch.id);
      } else {
        state.completedChapters.push(ch.id);
        if (window.SV_GAME) window.SV_GAME.awardXP('ch:' + ch.id, 50, 'अध्याय ' + ch.id + ' पूर्ण');
      }
      saveState();
      renderChaptersGrid();
      openChapterDetail(ch.id, initialTab);
    });

    document.getElementById('ch-quiz-reset-btn').addEventListener('click', () => {
      state.chapterQuizResults[ch.id] = {};
      saveState();
      renderChaptersGrid();
      openChapterDetail(ch.id, 'quiz');
    });

    box.querySelectorAll('.ch-mcq-opt').forEach(btn => btn.addEventListener('click', () => {
      const qIdx = Number(btn.dataset.q);
      const pick = Number(btn.dataset.opt);
      const q = quizzes[qIdx];
      if (!q) return;
      const isRight = pick === q.ans;
      state.chapterQuizResults[ch.id][qIdx] = { pick, correct: isRight };
      if (isRight && window.SV_GAME) window.SV_GAME.awardXP(`mcq:${ch.id}:${qIdx}`, 10);

      const sc = getChScore();
      state.quizScores[ch.id] = sc.right >= Math.ceil(sc.total / 2);
      if (sc.right >= Math.ceil(sc.total / 2) && !state.completedChapters.includes(ch.id)) {
        state.completedChapters.push(ch.id);
      }
      saveState();
      renderChaptersGrid();

      // Update UI for this question immediately
      const card = box.querySelector(`[data-qidx="${qIdx}"]`);
      if (card) {
        card.querySelectorAll('.ch-mcq-opt').forEach(ob => {
          const oi = Number(ob.dataset.opt);
          ob.className = 'ch-mcq-opt text-left px-3.5 py-2.5 rounded-xl border text-xs transition ' + (
            oi === q.ans ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 font-semibold'
            : oi === pick && !isRight ? 'bg-rose-500/25 border-rose-400 text-rose-100'
            : 'bg-white/5 border-white/5 text-slate-400'
          );
        });
      }
      const fb = document.getElementById(`ch-mcq-fb-${qIdx}`);
      if (fb) {
        fb.classList.remove('hidden');
        fb.className = 'rounded-xl p-3 text-xs border ' + (isRight ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-100' : 'bg-rose-500/15 border-rose-400/45 text-rose-100');
        fb.innerHTML = `<strong>${isRight ? 'शाबाश! बिल्कुल सही उत्तर ✓' : 'सही व्याख्या:'}</strong> ${q.explain}`;
      }
      const scText = document.getElementById('ch-quiz-score-text');
      if (scText) scText.innerHTML = `स्कोर: <strong>${sc.right} / ${sc.total}</strong> सही (${sc.tried} हल किए गए)`;
    }));
  }

  // ==================== LEARNING PROGRESS DASHBOARD ====================
  function renderProgressDashboard() {
    const chDone = state.completedChapters.length;
    const pct = Math.round((chDone / 13) * 100);
    const subjStats = [
      { key: 'chemistry', name: 'रसायन विज्ञान (Ch 1–4)', total: 4, color: 'from-emerald-400 to-teal-500' },
      { key: 'biology', name: 'जीव विज्ञान (Ch 5–8)', total: 4, color: 'from-rose-400 to-pink-500' },
      { key: 'physics', name: 'भौतिक विज्ञान (Ch 9–12)', total: 4, color: 'from-amber-400 to-orange-500' },
      { key: 'environment', name: 'पर्यावरण विज्ञान (Ch 13)', total: 1, color: 'from-cyan-400 to-sky-500' }
    ].map(s => {
      const done = RBSE_CHAPTERS.filter(c => c.subject === s.key && state.completedChapters.includes(c.id)).length;
      return { ...s, done, pct: Math.round((done / s.total) * 100) };
    });

    const qStats = getQuizStats();

    document.getElementById('progress-dashboard-content').innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="glass rounded-2xl p-5 border border-sky-400/25">
          <div class="text-xs text-slate-400">कुल RBSE 2027 पाठ्यक्रम प्रगति</div>
          <div class="text-3xl font-display font-bold text-sky-300 mt-1">${pct}%</div>
          <div class="text-xs text-slate-300 mt-1">${chDone} / 13 अध्याय पूर्ण</div>
        </div>
        <div class="glass rounded-2xl p-5 border border-emerald-400/25">
          <div class="text-xs text-slate-400">वर्चुअल व 3D लैब अन्वेषण</div>
          <div class="text-3xl font-display font-bold text-emerald-300 mt-1">${state.labsExplored.length}</div>
          <div class="text-xs text-slate-300 mt-1">इंटरैक्टिव प्रयोग व 3D मॉड्यूल देखे गए</div>
        </div>
        <div class="glass rounded-2xl p-5 border border-amber-400/25">
          <div class="text-xs text-slate-400">अभ्यास टेस्ट सटीकता</div>
          <div class="text-3xl font-display font-bold text-amber-300 mt-1">${qStats.pct}%</div>
          <div class="text-xs text-slate-300 mt-1">${qStats.correct} / ${qStats.answered} MCQ सही हल किए</div>
        </div>
      </div>

      <div id="progress-gamification-card"></div>
      <div class="glass rounded-2xl p-5 space-y-4">
        <h3 class="text-base font-bold text-white">विषयवार प्रगति (Subject-wise Mastery)</h3>
        <div class="space-y-3">
          ${subjStats.map(s => `
            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="text-slate-200 font-medium">${s.name}</span>
                <span class="text-slate-300 font-semibold">${s.done}/${s.total} (${s.pct}%)</span>
              </div>
              <div class="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r ${s.color} rounded-full transition-all duration-500" style="width:${s.pct}%"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    if (window.SV_GAME) window.SV_GAME.renderProgressCard();
  }

  // Reset Progress Modal
  document.getElementById('open-reset-modal-btn').addEventListener('click', () => document.getElementById('reset-modal').classList.remove('hidden'));
  document.getElementById('cancel-reset-btn').addEventListener('click', () => document.getElementById('reset-modal').classList.add('hidden'));
  document.getElementById('reset-modal-bg').addEventListener('click', () => document.getElementById('reset-modal').classList.add('hidden'));
  document.getElementById('confirm-reset-btn').addEventListener('click', () => {
    state.completedChapters = [];
    state.quizScores = {};
    state.chapterQuizResults = {};
    state.labsExplored = [];
    state.gamification = { xp: 0, streak: 1, lastStudyDate: null, xpLog: {}, mockTestsCompleted: 0 };
    saveState();
    renderProgressDashboard();
    document.getElementById('reset-modal').classList.add('hidden');
    showToast('सीखने की प्रगति रीसेट कर दी गई है।');
  });

  // ==================== SETTINGS & LANGUAGE ====================
  function applySettingsToUI() {
    document.body.classList.toggle('pure-hindi', state.settings.lang === 'pure-hindi');
    document.getElementById('setting-lang').value = state.settings.lang;
    document.getElementById('setting-rate').value = state.settings.voiceRate;
    document.getElementById('setting-rate-val').textContent = state.settings.voiceRate + 'x';
    document.getElementById('setting-autorotate').checked = state.settings.autoRotate;
    document.getElementById('setting-ai-url').value = state.settings.aiProxyUrl || '';

    const badge = document.getElementById('ai-mode-badge');
    const authSt = window.SV_AUTH ? window.SV_AUTH.getStatus() : { backendAvailable: false, aiConfigured: false };
    if (badge && !authSt.backendAvailable) {
      if (state.settings.aiProxyUrl && state.settings.aiProxyUrl.startsWith('https://')) {
        badge.textContent = 'कस्टम HTTPS AI बैकएंड कॉन्फ़िगर';
        badge.className = 'shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 border border-emerald-400/40 text-emerald-200';
      } else {
        badge.textContent = 'बैकएंड कनेक्ट नहीं — Live Gemini AI हेतु सर्वर आवश्यक';
        badge.className = 'shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 border border-amber-400/40 text-amber-200';
      }
    }
  }

  document.getElementById('setting-lang').addEventListener('change', e => {
    state.settings.lang = e.target.value; saveState(); applySettingsToUI(); showToast('भाषा सेटिंग अपडेट की गई');
  });
  document.getElementById('setting-rate').addEventListener('input', e => {
    state.settings.voiceRate = parseFloat(e.target.value);
    document.getElementById('setting-rate-val').textContent = state.settings.voiceRate + 'x';
    saveState();
  });
  document.getElementById('setting-autorotate').addEventListener('change', e => {
    state.settings.autoRotate = e.target.checked; saveState();
  });
  document.getElementById('test-voice-btn').addEventListener('click', () => {
    speakHindi('नमस्ते! साइंसवर्स टेन में आपका स्वागत है। देखकर सीखो, खोजकर समझो।');
  });
  document.getElementById('save-ai-config-btn').addEventListener('click', () => {
    const val = document.getElementById('setting-ai-url').value.trim();
    if (val && !val.startsWith('https://')) {
      showToast('कृपया केवल सुरक्षित https:// URL ही दर्ज करें।');
      return;
    }
    state.settings.aiProxyUrl = val;
    saveState();
    applySettingsToUI();
    showToast(val ? 'कस्टम HTTPS AI बैकएंड URL सहेजा गया।' : 'कस्टम बैकएंड URL हटाया गया।');
  });
  document.getElementById('clear-ai-config-btn').addEventListener('click', () => {
    state.settings.aiProxyUrl = '';
    saveState();
    applySettingsToUI();
    showToast('कस्टम AI प्रॉक्सी URL साफ किया गया।');
  });

  // ==================== INIT & RESIZE ====================
  window.addEventListener('resize', () => {
    if (typeof resizeBio3D === 'function') resizeBio3D();
    if (typeof resizeChemCanvas === 'function') resizeChemCanvas();
    if (typeof resizeMol3D === 'function') resizeMol3D();
    if (typeof resizePhysicsCanvases === 'function') resizePhysicsCanvases();
  });

  if (window.lucide && window.lucide.createIcons) window.lucide.createIcons();
  applySettingsToUI();
  updateGlobalProgressUI();
  renderChaptersGrid();
  navigate('home');


// ==================== V10 ENGINE 1: REAL OFFLINE PWA & INSTALL PROMPT ====================
(() => {
  let deferredInstallPrompt = null;
  const hdrInstallBtn = document.getElementById('pwa-install-btn');
  const setInstallBtn = document.getElementById('settings-install-btn');
  const pwaStatusEl = document.getElementById('pwa-status-text');

  if ('serviceWorker' in navigator && window.location && /^https?:$/i.test(window.location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then(() => {
        if (pwaStatusEl) pwaStatusEl.textContent = 'ऑफ़लाइन PWA सक्रिय ✓ (सभी 13 अध्याय बिना इंटरनेट उपलब्ध)';
      }).catch(() => {});
    });
  }

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (hdrInstallBtn) {
      hdrInstallBtn.classList.remove('hidden');
      hdrInstallBtn.classList.add('flex');
    }
    if (pwaStatusEl) pwaStatusEl.textContent = 'इंस्टॉल के लिए तैयार — एक क्लिक में अपने फ़ोन पर ऐप जोड़ें ✓';
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (hdrInstallBtn) hdrInstallBtn.classList.add('hidden');
    if (pwaStatusEl) pwaStatusEl.textContent = 'SCIENCEVERSE 10 ऐप सफलतापूर्वक इंस्टॉल हो गया ✓';
    showToast('SCIENCEVERSE 10 ऐप इंस्टॉल हो गया ✓');
  });

  async function triggerPWAInstall() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
      if (choice.outcome === 'accepted') showToast('ऐप इंस्टॉल हो रहा है...');
      deferredInstallPrompt = null;
    } else {
      showToast('Chrome मेनू (⋮) → "Add to Home screen / ऐप इंस्टॉल करें" चुनें (HTTPS URL पर 1-टैप इंस्टॉल)।');
    }
  }

  if (hdrInstallBtn) hdrInstallBtn.addEventListener('click', triggerPWAInstall);
  if (setInstallBtn) setInstallBtn.addEventListener('click', triggerPWAInstall);
})();

// ==================== V10 ENGINE 2: DUOLINGO-STYLE GAMIFICATION (STREAK, XP, LEVELS, BADGES) ====================
window.SV_GAME = (() => {
  const LEVELS = [
    { lv: 1, minXp: 0, title: 'विज्ञान खोजी' },
    { lv: 2, minXp: 80, title: 'प्रयोगशाला प्रशिक्षु' },
    { lv: 3, minXp: 180, title: 'समीकरण साधक' },
    { lv: 4, minXp: 300, title: '3D अन्वेषक' },
    { lv: 5, minXp: 450, title: 'लैब मास्टर' },
    { lv: 6, minXp: 650, title: 'विज्ञान विशेषज्ञ' },
    { lv: 7, minXp: 880, title: 'बोर्ड योद्धा' },
    { lv: 8, minXp: 1150, title: 'विज्ञान आचार्य' },
    { lv: 9, minXp: 1450, title: 'मेरिट चैंपियन' },
    { lv: 10, minXp: 1800, title: 'RBSE बोर्ड टॉपर' }
  ];

  function ensureGamification() {
    if (!state.gamification || typeof state.gamification !== 'object') {
      state.gamification = { xp: 0, streak: 1, lastStudyDate: null, xpLog: {}, mockTestsCompleted: 0 };
    }
    if (!state.gamification.xpLog) state.gamification.xpLog = {};
    return state.gamification;
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function touchStreak() {
    const g = ensureGamification();
    const today = todayStr();
    if (g.lastStudyDate === today) return g.streak;
    if (g.lastStudyDate) {
      const prev = new Date(g.lastStudyDate + 'T00:00:00');
      const curr = new Date(today + 'T00:00:00');
      const diffDays = Math.round((curr - prev) / 86400000);
      g.streak = diffDays === 1 ? (g.streak || 1) + 1 : 1;
    } else {
      g.streak = 1;
    }
    g.lastStudyDate = today;
    saveState();
    return g.streak;
  }

  function getLevelInfo(xp) {
    let cur = LEVELS[0];
    for (const l of LEVELS) {
      if (xp >= l.minXp) cur = l;
    }
    const next = LEVELS.find(l => l.lv === cur.lv + 1) || null;
    const pct = next ? Math.min(100, Math.round(((xp - cur.minXp) / (next.minXp - cur.minXp)) * 100)) : 100;
    return { ...cur, next, pct };
  }

  function getBadges() {
    const g = ensureGamification();
    const qStats = getQuizStats();
    const ch4Map = (state.chapterQuizResults && state.chapterQuizResults[4]) || {};
    const ch4Right = Object.values(ch4Map).filter(x => x && x.correct).length;
    const phyDone = [9, 10, 11, 12].some(id => state.completedChapters.includes(id));

    return [
      { id: '3d_surgeon', icon: '🧬', name: '3D सर्जन', desc: '3D जीव विज्ञान लैब खोली', unlocked: state.labsExplored.includes('biology-3d') },
      { id: 'carbon_master', icon: '⚛️', name: 'कार्बन मास्टर', desc: 'अध्याय 4 पूर्ण या 4+ सही MCQ', unlocked: state.completedChapters.includes(4) || ch4Right >= 4 },
      { id: 'physics_pro', icon: '⚡', name: 'भौतिकी विशेषज्ञ', desc: 'भौतिकी लैब + Ch 9–12 अध्ययन', unlocked: state.labsExplored.includes('physics-lab') && (phyDone || qStats.correct >= 3) },
      { id: 'quiz_champ', icon: '🏆', name: 'क्विज़ चैंपियन', desc: '10+ बोर्ड MCQ सही हल किए', unlocked: qStats.correct >= 10 },
      { id: 'daily_learner', icon: '🔥', name: 'नियमित छात्र', desc: 'दैनिक अध्ययन स्ट्रीक सक्रिय', unlocked: (g.streak || 1) >= 1 },
      { id: 'mock_warrior', icon: '🎯', name: 'बोर्ड मॉक योद्धा', desc: 'RBSE 20-प्रश्न मॉक टेस्ट पूरा किया', unlocked: (g.mockTestsCompleted || 0) >= 1 }
    ];
  }

  function awardXP(key, amount, label) {
    const g = ensureGamification();
    touchStreak();
    if (key && g.xpLog[key]) return false;
    if (key) g.xpLog[key] = amount;
    g.xp = (g.xp || 0) + amount;
    saveState();
    renderHomeStrip();
    if (label) showToast(`+${amount} XP अर्जित! (${label})`);
    return true;
  }

  function renderHomeStrip() {
    const g = ensureGamification();
    const lv = getLevelInfo(g.xp || 0);
    const badges = getBadges();
    const stEl = document.getElementById('home-streak-val');
    const xpEl = document.getElementById('home-xp-val');
    const lvEl = document.getElementById('home-level-val');
    const bRow = document.getElementById('home-badges-row');
    if (stEl) stEl.textContent = `${g.streak || 1} दिन की स्ट्रीक`;
    if (xpEl) xpEl.textContent = `${g.xp || 0} XP`;
    if (lvEl) lvEl.textContent = `लेवल ${lv.lv}: ${lv.title}`;
    if (bRow) {
      bRow.innerHTML = badges.map(b => `
        <span title="${b.desc}" class="px-2 py-1 rounded-full text-[10px] font-semibold border flex items-center gap-1 ${b.unlocked ? 'bg-amber-500/20 border-amber-400/50 text-amber-100' : 'bg-white/5 border-white/10 text-slate-500 opacity-60'}">
          <span>${b.icon}</span><span>${b.name}</span>
        </span>
      `).join('');
    }
  }

  function renderProgressCard() {
    const holder = document.getElementById('progress-gamification-card');
    if (!holder) return;
    const g = ensureGamification();
    const lv = getLevelInfo(g.xp || 0);
    const badges = getBadges();
    holder.innerHTML = `
      <div class="glass rounded-2xl p-5 border border-amber-400/25 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-xs text-amber-300 font-semibold">छात्र रैंक एवं उपलब्धि (Gamification)</div>
            <div class="text-lg font-bold text-white mt-0.5">लेवल ${lv.lv}: ${lv.title} • <span class="text-amber-300">${g.xp || 0} XP</span></div>
            <div class="text-xs text-slate-400 mt-0.5">🔥 ${g.streak || 1} दिन की स्ट्रीक ${lv.next ? `• अगले लेवल (${lv.next.title}) के लिए ${lv.next.minXp - (g.xp || 0)} XP शेष` : '• अधिकतम बोर्ड टॉपर रैंक प्राप्त!'}</div>
          </div>
        </div>
        <div class="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r from-orange-400 via-amber-400 to-emerald-400 rounded-full transition-all duration-500" style="width:${lv.pct}%"></div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          ${badges.map(b => `
            <div class="p-3 rounded-xl border ${b.unlocked ? 'bg-amber-500/15 border-amber-400/45 text-amber-100' : 'bg-navy-900/70 border-white/10 text-slate-400 opacity-70'}">
              <div class="font-bold flex items-center gap-1.5"><span>${b.icon}</span><span>${b.name}</span> ${b.unlocked ? '<span class="text-emerald-300 text-[10px]">✓</span>' : ''}</div>
              <div class="text-[11px] mt-0.5 opacity-85">${b.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  touchStreak();
  return { awardXP, renderHomeStrip, renderProgressCard, getLevelInfo, getBadges, touchStreak };
})();

// ==================== V10 ENGINE 3: GLOBAL SMART SEARCH (CHAPTERS, TOPICS, DEFINITIONS, EQUATIONS, 3D MODELS) ====================
(() => {
  function buildSearchIndex() {
    const items = [];
    (RBSE_CHAPTERS || []).forEach(ch => {
      items.push({
        type: 'अध्याय',
        title: `अध्याय ${ch.id}: ${ch.title}`,
        sub: ch.en,
        haystack: `${ch.id} ${ch.title} ${ch.en} ${ch.summary} ${ch.subjectHi}`.toLowerCase(),
        action: () => { navigate('chapters'); setTimeout(() => openChapterDetail(ch.id, 'notes'), 60); }
      });
      (ch.topics || []).forEach(tp => {
        const h = tp.heading || tp.title || '';
        const pts = (tp.points || []).join(' ');
        items.push({
          type: `Ch ${ch.id} नोट्स`,
          title: h,
          sub: `अध्याय ${ch.id}: ${ch.title}`,
          haystack: `${h} ${pts} ${tp.formula || ''}`.toLowerCase(),
          action: () => { navigate('chapters'); setTimeout(() => openChapterDetail(ch.id, 'notes'), 60); }
        });
      });
      (ch.definitions || []).forEach(d => {
        items.push({
          type: 'परिभाषा',
          title: d[0],
          sub: d[1].slice(0, 75),
          haystack: `${d[0]} ${d[1]}`.toLowerCase(),
          action: () => { navigate('chapters'); setTimeout(() => openChapterDetail(ch.id, 'notes'), 60); }
        });
      });
      (ch.equations || []).forEach(eq => {
        items.push({
          type: 'समीकरण/सूत्र',
          title: eq,
          sub: `अध्याय ${ch.id}: ${ch.title}`,
          haystack: eq.toLowerCase(),
          action: () => { navigate('chapters'); setTimeout(() => openChapterDetail(ch.id, 'notes'), 60); }
        });
      });
    });

    if (window.SV_GLB && window.SV_GLB.GLB_CATALOG) {
      Object.entries(window.SV_GLB.GLB_CATALOG).forEach(([modKey, entry]) => {
        items.push({
          type: '3D मॉडल',
          title: entry.title,
          sub: `3D जीव विज्ञान लैब (${modKey})`,
          haystack: `${modKey} ${entry.title}`.toLowerCase(),
          action: () => window.openBioModel(modKey)
        });
        (entry.extraParts || []).forEach(pt => {
          items.push({
            type: '3D भाग',
            title: pt.label,
            sub: `3D लैब • ${modKey}`,
            haystack: `${pt.key} ${pt.label} ${modKey}`.toLowerCase(),
            action: () => window.openBioModel(modKey, pt.key)
          });
        });
      });
    }
    return items;
  }

  let cachedIndex = null;
  function bindSmartSearch(inputId, resultsId) {
    const inp = document.getElementById(inputId);
    const resBox = document.getElementById(resultsId);
    if (!inp || !resBox) return;

    inp.addEventListener('input', () => {
      const q = inp.value.trim().toLowerCase();
      if (q.length < 2) {
        resBox.classList.add('hidden');
        resBox.innerHTML = '';
        return;
      }
      if (!cachedIndex) cachedIndex = buildSearchIndex();
      const matches = cachedIndex.filter(it => it.haystack.includes(q)).slice(0, 8);
      if (!matches.length) {
        resBox.classList.remove('hidden');
        resBox.innerHTML = '<div class="p-3 text-xs text-slate-400">कोई मिलान नहीं मिला — दूसरा हिंदी या अंग्रेज़ी शब्द खोजें।</div>';
        return;
      }
      resBox.classList.remove('hidden');
      resBox.innerHTML = matches.map((m, i) => `
        <button data-sr-idx="${i}" class="smart-sr-btn w-full text-left px-3 py-2 rounded-xl hover:bg-sky-500/20 transition flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="text-xs font-bold text-white truncate">${m.title}</div>
            <div class="text-[11px] text-slate-400 truncate">${m.sub}</div>
          </div>
          <span class="shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-200 font-semibold">${m.type}</span>
        </button>
      `).join('');
      resBox.querySelectorAll('.smart-sr-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = matches[Number(btn.dataset.srIdx)];
          resBox.classList.add('hidden');
          inp.value = '';
          if (item && item.action) item.action();
        });
      });
    });

    document.addEventListener('click', e => {
      if (!inp.contains(e.target) && !resBox.contains(e.target)) {
        resBox.classList.add('hidden');
      }
    });
  }

  bindSmartSearch('home-smart-search', 'home-search-results');
  bindSmartSearch('chapters-smart-search', 'chapters-search-results');
})();

// ==================== V10 ENGINE 4: TIMED RBSE BOARD MOCK TEST (20 QUESTIONS • 15 MINUTES + WEAK CHAPTER REPORT) ====================
(() => {
  const modal = document.getElementById('mock-test-modal');
  const bodyEl = document.getElementById('mock-test-body');
  const footerEl = document.getElementById('mock-test-footer');
  const timerEl = document.getElementById('mock-timer-pill');
  const subEl = document.getElementById('mock-progress-sub');
  if (!modal || !bodyEl || !footerEl) return;

  let questions = [];
  let answers = {};
  let currentIdx = 0;
  let secondsLeft = 15 * 60;
  let timerId = null;
  let submitted = false;

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function startMockTest() {
    stopTimer();
    const pool = [];
    (RBSE_CHAPTERS || []).forEach(ch => {
      (ch.quizzes || []).forEach(q => {
        pool.push({ ...q, chId: ch.id, chTitle: ch.title });
      });
    });
    // Fisher-Yates shuffle and take 20 questions across all 13 chapters
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    questions = pool.slice(0, Math.min(20, pool.length));
    answers = {};
    currentIdx = 0;
    secondsLeft = 15 * 60;
    submitted = false;

    modal.classList.remove('hidden');
    if (timerEl) timerEl.textContent = formatTime(secondsLeft);
    renderQuestion();

    timerId = setInterval(() => {
      secondsLeft--;
      if (timerEl) timerEl.textContent = formatTime(Math.max(0, secondsLeft));
      if (secondsLeft <= 0) {
        submitMockTest(true);
      }
    }, 1000);
  }

  function renderQuestion() {
    const q = questions[currentIdx];
    if (!q) return;
    const answeredCount = Object.keys(answers).length;
    if (subEl) subEl.textContent = `प्रश्न ${currentIdx + 1} / ${questions.length} • हल किए गए: ${answeredCount}/${questions.length} • अध्याय ${q.chId}`;

    bodyEl.innerHTML = `
      <div class="flex flex-wrap gap-1 mb-2">
        ${questions.map((_, i) => {
          const isCur = i === currentIdx;
          const isAns = answers[i] !== undefined;
          return `<button data-mq="${i}" class="mock-q-dot w-7 h-7 rounded-lg text-[11px] font-bold border transition ${isCur ? 'bg-amber-500 text-navy-950 border-amber-300' : isAns ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200' : 'bg-white/5 border-white/10 text-slate-400'}">${i + 1}</button>`;
        }).join('')}
      </div>
      <div class="rounded-xl bg-navy-900/90 border border-white/10 p-4 space-y-3">
        <div class="text-[11px] text-cyan-300 font-semibold">अध्याय ${q.chId}: ${q.chTitle}</div>
        <div class="text-sm sm:text-base font-bold text-white leading-snug">प्र.${currentIdx + 1}. ${q.q}</div>
        <div class="grid grid-cols-1 gap-2">
          ${q.opts.map((opt, oi) => {
            const picked = answers[currentIdx] === oi;
            return `<button data-mopt="${oi}" class="mock-opt-btn text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition ${picked ? 'bg-sky-500/30 border-sky-400 text-white font-semibold' : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'}">${String.fromCharCode(65 + oi)}. ${opt}</button>`;
          }).join('')}
        </div>
      </div>
    `;

    footerEl.innerHTML = `
      <button id="mock-prev-btn" class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-slate-200 font-semibold ${currentIdx === 0 ? 'opacity-40 pointer-events-none' : ''}">← पिछला</button>
      <div class="flex items-center gap-2">
        ${currentIdx < questions.length - 1
          ? '<button id="mock-next-btn" class="px-4 py-2 rounded-xl bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/45 text-sky-100 text-xs font-bold">अगला →</button>'
          : ''}
        <button id="mock-submit-btn" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-navy-950 text-xs font-bold">टेस्ट सबमिट करें ✓</button>
      </div>
    `;

    bodyEl.querySelectorAll('.mock-q-dot').forEach(b => b.addEventListener('click', () => { currentIdx = Number(b.dataset.mq); renderQuestion(); }));
    bodyEl.querySelectorAll('.mock-opt-btn').forEach(b => b.addEventListener('click', () => {
      answers[currentIdx] = Number(b.dataset.mopt);
      renderQuestion();
    }));
    const prevBtn = document.getElementById('mock-prev-btn');
    const nextBtn = document.getElementById('mock-next-btn');
    const subBtn = document.getElementById('mock-submit-btn');
    if (prevBtn) prevBtn.addEventListener('click', () => { if (currentIdx > 0) { currentIdx--; renderQuestion(); } });
    if (nextBtn) nextBtn.addEventListener('click', () => { if (currentIdx < questions.length - 1) { currentIdx++; renderQuestion(); } });
    if (subBtn) subBtn.addEventListener('click', () => submitMockTest(false));
  }

  function submitMockTest(timedOut) {
    if (submitted) return;
    submitted = true;
    stopTimer();

    let correct = 0;
    const chStats = {};
    questions.forEach((q, i) => {
      const ok = answers[i] === q.ans;
      if (ok) correct++;
      if (!chStats[q.chId]) chStats[q.chId] = { chId: q.chId, chTitle: q.chTitle, total: 0, wrong: 0 };
      chStats[q.chId].total++;
      if (!ok) chStats[q.chId].wrong++;
    });

    const pct = Math.round((correct / questions.length) * 100);
    const weakChapters = Object.values(chStats).filter(c => c.wrong > 0).sort((a, b) => b.wrong - a.wrong);

    if (state.gamification) state.gamification.mockTestsCompleted = (state.gamification.mockTestsCompleted || 0) + 1;
    if (window.SV_GAME) window.SV_GAME.awardXP(`mock:${Date.now()}`, 20 + correct * 2, 'RBSE मॉक टेस्ट पूर्ण');

    if (subEl) subEl.textContent = timedOut ? 'समय समाप्त — परिणाम तैयार!' : 'मॉक टेस्ट परिणाम एवं कमज़ोर अध्याय रिपोर्ट';
    bodyEl.innerHTML = `
      <div class="rounded-2xl bg-gradient-to-br from-emerald-950/60 to-navy-900 border border-emerald-400/35 p-4 text-center space-y-1.5">
        <div class="text-xs text-emerald-300 font-semibold">RBSE बोर्ड मॉक टेस्ट स्कोर कार्ड</div>
        <div class="text-3xl font-display font-bold text-white">${correct} / ${questions.length} <span class="text-amber-300">(${pct}%)</span></div>
        <div class="text-xs text-slate-300">${pct >= 80 ? 'उत्कृष्ट प्रदर्शन! आप बोर्ड मेरिट के लिए तैयार हैं 🏆' : pct >= 50 ? 'अच्छा प्रयास! नीचे दिए गए कमज़ोर अध्यायों का पुनरावलोकन करें।' : 'अधिक अभ्यास आवश्यक है — नीचे दिए गए अध्यायों को फिर से पढ़ें।'}</div>
      </div>

      <div class="rounded-2xl bg-navy-900/85 border border-rose-400/30 p-4 space-y-2.5">
        <div class="text-sm font-bold text-rose-300">कमज़ोर अध्याय रिपोर्ट (Weak Chapter Report)</div>
        ${weakChapters.length ? weakChapters.map(wc => `
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-navy-950/80 border border-white/10 text-xs">
            <div class="min-w-0">
              <div class="font-bold text-white truncate">अध्याय ${wc.chId}: ${wc.chTitle}</div>
              <div class="text-[11px] text-rose-300">${wc.wrong} / ${wc.total} प्रश्न गलत या छूटे</div>
            </div>
            <button data-weak-ch="${wc.chId}" class="mock-jump-ch shrink-0 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 font-semibold">पढ़ें →</button>
          </div>
        `).join('') : '<div class="text-xs text-emerald-300 font-semibold">शाबाश! कोई कमज़ोर अध्याय नहीं — सभी प्रश्न सही थे ✓</div>'}
      </div>
    `;

    footerEl.innerHTML = `
      <button id="mock-retry-btn" class="px-4 py-2 rounded-xl bg-amber-500/25 border border-amber-400/45 text-amber-100 text-xs font-bold">नया मॉक टेस्ट दें</button>
      <button id="mock-done-btn" class="px-4 py-2 rounded-xl bg-white/10 text-xs text-white font-semibold">बंद करें</button>
    `;

    bodyEl.querySelectorAll('.mock-jump-ch').forEach(b => b.addEventListener('click', () => {
      const id = Number(b.dataset.weakCh);
      modal.classList.add('hidden');
      navigate('chapters');
      setTimeout(() => openChapterDetail(id, 'notes'), 60);
    }));
    document.getElementById('mock-retry-btn').addEventListener('click', startMockTest);
    document.getElementById('mock-done-btn').addEventListener('click', () => modal.classList.add('hidden'));
  }

  document.querySelectorAll('.open-mock-test-btn').forEach(btn => btn.addEventListener('click', startMockTest));
  const closeBtn = document.getElementById('mock-close-btn');
  const bg = document.getElementById('mock-test-backdrop');
  if (closeBtn) closeBtn.addEventListener('click', () => { stopTimer(); modal.classList.add('hidden'); });
  if (bg) bg.addEventListener('click', () => { stopTimer(); modal.classList.add('hidden'); });
})();

if (window.SV_GAME) window.SV_GAME.renderHomeStrip();
