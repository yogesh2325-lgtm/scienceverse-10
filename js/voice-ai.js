// SCIENCEVERSE 10 — Real Gemini AI Teacher & Full Mobile-Friendly Hindi Voice Engine
// Zero hardcoded/fake answers: all AI responses come from the real server-side Gemini API (/api/tutor).

  // ==================== HINDI VOICE ENGINE (PLAY, PAUSE, RESUME, STOP, REPLAY, INTERRUPT) ====================
  const HindiVoice = (() => {
    let cachedVoices = [];
    let activeRecognition = null;
    let isListening = false;
    let allChunks = [];
    let currentIndex = 0;
    let isSpeaking = false;
    let isPaused = false;
    let lastSpokenText = '';
    let onSpeakComplete = null;

    function refreshVoices() {
      if (!('speechSynthesis' in window)) return [];
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length > 0) cachedVoices = list;
      updateVoiceStatusUI();
      return cachedVoices;
    }

    function pickBestHindiVoice() {
      let voices = cachedVoices;
      if (!voices.length && 'speechSynthesis' in window) {
        const list = window.speechSynthesis.getVoices() || [];
        if (list.length > 0) {
          cachedVoices = list;
          voices = list;
        }
      }
      if (!voices.length) return null;
      return (
        voices.find(v => /google.*(हिन्दी|hindi)/i.test(v.name || '')) ||
        voices.find(v => (v.lang || '').toLowerCase() === 'hi-in') ||
        voices.find(v => (v.lang || '').toLowerCase().startsWith('hi')) ||
        voices.find(v => /hindi|हिन्दी/i.test(v.name || '')) ||
        null
      );
    }

    function updateVoiceStatusUI() {
      const el = document.getElementById('voice-engine-status');
      if (!el) return;
      if (!('speechSynthesis' in window)) {
        el.textContent = 'इस ब्राउज़र में SpeechSynthesis उपलब्ध नहीं है। कृपया Google Chrome उपयोग करें।';
        return;
      }
      const v = pickBestHindiVoice();
      if (v) {
        el.textContent = `सक्रिय हिंदी वॉइस: ${v.name} (${v.lang}) ✓`;
      } else {
        el.textContent = 'सिस्टम डिफ़ॉल्ट हिंदी (hi-IN) इंजन तैयार है — Chrome Android में हिंदी वॉइस अपने आप उपयोग होगी।';
      }
    }

    function syncVoiceControlsUI() {
      const pauseBtn = document.getElementById('ai-pause-voice-btn');
      const stopBtn = document.getElementById('ai-stop-voice-btn');
      const active = isSpeaking || isPaused;

      if (stopBtn) stopBtn.classList.toggle('hidden', !active);
      if (pauseBtn) {
        pauseBtn.innerHTML = isPaused
          ? '<i data-lucide="play" class="w-3 h-3"></i> <span>फिर शुरू करें</span>'
          : '<i data-lucide="pause" class="w-3 h-3"></i> <span>पॉज़</span>';
        pauseBtn.className = 'px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition ' +
          (isPaused
            ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-100'
            : 'bg-amber-500/25 border border-amber-400/50 text-amber-100');
        pauseBtn.classList.toggle('hidden', !active);
      }
      if (window.lucide) lucide.createIcons();
    }

    function splitIntoChunks(text) {
      const clean = String(text || '')
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/[*#_`~>|]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!clean) return [];
      const parts = clean.split(/(?<=[।?!.])\s+/);
      const chunks = [];
      let current = '';
      for (const p of parts) {
        if (!p) continue;
        if ((current + ' ' + p).trim().length > 150) {
          if (current) chunks.push(current.trim());
          current = p;
        } else {
          current = (current + ' ' + p).trim();
        }
      }
      if (current) chunks.push(current.trim());
      return chunks;
    }

    function speakFromIndex(idx) {
      if (isPaused) return;
      if (idx >= allChunks.length) {
        isSpeaking = false;
        isPaused = false;
        currentIndex = 0;
        syncVoiceControlsUI();
        const cb = onSpeakComplete;
        onSpeakComplete = null;
        if (typeof cb === 'function') cb();
        return;
      }

      currentIndex = idx;
      const chunk = allChunks[idx];
      const utter = new SpeechSynthesisUtterance(chunk);
      utter.lang = 'hi-IN';
      utter.rate = (state && state.settings && state.settings.voiceRate) ? state.settings.voiceRate : 1.0;
      utter.pitch = 1.0;
      const hiVoice = pickBestHindiVoice();
      if (hiVoice) utter.voice = hiVoice;

      utter.onend = () => {
        if (isPaused) return;
        if (currentIndex + 1 < allChunks.length) {
          speakFromIndex(currentIndex + 1);
        } else {
          isSpeaking = false;
          isPaused = false;
          currentIndex = 0;
          syncVoiceControlsUI();
          const cb = onSpeakComplete;
          onSpeakComplete = null;
          if (typeof cb === 'function') cb();
        }
      };
      utter.onerror = ev => {
        // Ignore intentional cancel during pause/interrupt
        if (isPaused || (ev && (ev.error === 'interrupted' || ev.error === 'canceled'))) return;
        isSpeaking = false;
        isPaused = false;
        syncVoiceControlsUI();
      };

      try {
        window.speechSynthesis.resume();
        window.speechSynthesis.speak(utter);
      } catch (e) {
        isSpeaking = false;
        isPaused = false;
        syncVoiceControlsUI();
      }
    }

    function speak(text, onComplete) {
      if (!('speechSynthesis' in window)) {
        showToast('इस ब्राउज़र में हिंदी वॉइस आउटपुट उपलब्ध नहीं है।');
        return;
      }
      const chunks = splitIntoChunks(text);
      if (!chunks.length) return;
      onSpeakComplete = typeof onComplete === 'function' ? onComplete : null;
      lastSpokenText = text;
      allChunks = chunks;
      currentIndex = 0;
      isPaused = false;
      isSpeaking = true;
      syncVoiceControlsUI();

      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();
        // Short delay after cancel() avoids Chrome Android silent-drop bug
        setTimeout(() => {
          if (!isSpeaking || isPaused) return;
          refreshVoices();
          speakFromIndex(0);
        }, 65);
      } catch (e) {
        isSpeaking = false;
        isPaused = false;
        syncVoiceControlsUI();
        showToast('हिंदी ऑडियो चलाने में समस्या आई।');
      }
    }

    function pause() {
      if (!isSpeaking || isPaused) return;
      isPaused = true;
      isSpeaking = false;
      try {
        // Chunk-safe pause: works reliably on Android Chrome where native speechSynthesis.pause() often drops state
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } catch (_) {}
      syncVoiceControlsUI();
    }

    function resume() {
      if (!isPaused || !allChunks.length) return;
      isPaused = false;
      isSpeaking = true;
      syncVoiceControlsUI();
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          window.speechSynthesis.resume();
        }
        setTimeout(() => {
          if (!isSpeaking || isPaused) return;
          refreshVoices();
          speakFromIndex(currentIndex);
        }, 60);
      } catch (_) {
        isSpeaking = false;
        isPaused = false;
        syncVoiceControlsUI();
      }
    }

    function togglePauseResume() {
      if (isPaused) {
        resume();
      } else if (isSpeaking) {
        pause();
      }
    }

    function replay() {
      if (lastSpokenText) speak(lastSpokenText);
    }

    function stop() {
      onSpeakComplete = null;
      allChunks = [];
      currentIndex = 0;
      isSpeaking = false;
      isPaused = false;
      syncVoiceControlsUI();
      try {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } catch (_) {}
    }

    function toggleVoiceInput(btnEl, onTranscript) {
      if (isListening && activeRecognition) {
        try { activeRecognition.stop(); } catch (_) {}
        return;
      }
      if (window.location && window.location.protocol === 'file:') {
        showToast('माइक इनपुट के लिए वेबसाइट को HTTPS (Vercel) या http://localhost पर खोलें — file:// में Chrome माइक ब्लॉक करता है।');
        return;
      }
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRec) {
        showToast('इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है — Google Chrome उपयोग करें या लिखकर पूछें।');
        return;
      }
      // Interrupt any active TTS immediately when student taps mic
      stop();
      try {
        const rec = new SpeechRec();
        activeRecognition = rec;
        rec.lang = 'hi-IN';
        rec.continuous = false;
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        isListening = true;
        btnEl.classList.add('bg-rose-500/40', 'border-rose-400', 'text-white', 'animate-pulse');
        showToast('सुन रहा हूँ... हिंदी में बोलें (रोकने के लिए फिर दबाएँ)');

        rec.onresult = ev => {
          const transcript = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
          if (transcript) onTranscript(transcript);
        };
        rec.onerror = ev => {
          const code = ev && ev.error ? ev.error : '';
          if (code === 'not-allowed' || code === 'service-not-allowed') {
            showToast('माइक्रोफोन की अनुमति दें (Chrome साइट सेटिंग्स में Allow करें)।');
          } else if (code === 'no-speech') {
            showToast('कोई आवाज़ नहीं सुनाई दी — कृपया थोड़ा पास से बोलें।');
          } else if (code === 'network') {
            showToast('वॉइस पहचान के लिए इंटरनेट कनेक्शन आवश्यक है।');
          } else {
            showToast('आवाज़ स्पष्ट नहीं मिली, कृपया पुनः प्रयास करें।');
          }
        };
        rec.onend = () => {
          isListening = false;
          activeRecognition = null;
          btnEl.classList.remove('bg-rose-500/40', 'border-rose-400', 'text-white', 'animate-pulse');
        };
        rec.start();
      } catch (err) {
        isListening = false;
        activeRecognition = null;
        btnEl.classList.remove('bg-rose-500/40', 'border-rose-400', 'text-white', 'animate-pulse');
        showToast('माइक्रोफोन शुरू नहीं हो सका।');
      }
    }

    // Android Chrome requires speechSynthesis to be primed inside a user gesture
    let sv10AudioPrimed = false;
    function primeAndroidTTS() {
      if (sv10AudioPrimed || !('speechSynthesis' in window)) return;
      sv10AudioPrimed = true;
      try {
        const silent = new SpeechSynthesisUtterance('');
        silent.volume = 0;
        silent.lang = 'hi-IN';
        window.speechSynthesis.speak(silent);
        refreshVoices();
      } catch (_) {}
    }
    window.addEventListener('pointerdown', primeAndroidTTS, { once: true, passive: true });

    if ('speechSynthesis' in window) {
      refreshVoices();
      window.speechSynthesis.onvoiceschanged = refreshVoices;
      setTimeout(refreshVoices, 400);
    }

    return { speak, pause, resume, togglePauseResume, replay, stop, toggleVoiceInput, refreshVoices };
  })();

  window.SV = window.SV || {};
  window.SV.speakHindi = HindiVoice.speak;
  window.SV.pauseSpeaking = HindiVoice.pause;
  window.SV.resumeSpeaking = HindiVoice.resume;
  window.SV.stopSpeaking = HindiVoice.stop;
  window.SV.activeContext = window.SV.activeContext || {
    currentView: 'home',
    chapterId: null,
    chapterTitle: '',
    selectedOrgan: null,
    activeChem: '',
    activePhysics: ''
  };

  // ==================== REAL GENERATIVE AI TEACHER (SERVER-SIDE GEMINI API) ====================
  const conversationHistory = [];
  let activeRequestController = null;

  function updateContextPill() {
    const pill = document.getElementById('ai-context-pill');
    if (!pill) return;
    const ctx = window.SV.activeContext || {};
    const bits = [];
    if (ctx.chapterTitle) bits.push(`अध्याय: ${ctx.chapterTitle}`);
    if (ctx.selectedOrgan && ctx.selectedOrgan.name) bits.push(`3D अंग: ${ctx.selectedOrgan.name}`);
    if (ctx.activeChem) bits.push(`रसायन: ${ctx.activeChem}`);
    if (ctx.activePhysics) bits.push(`भौतिकी: ${ctx.activePhysics}`);
    pill.textContent = bits.length
      ? `सक्रिय संदर्भ: ${bits.join(' • ')}`
      : 'सक्रिय संदर्भ: संपूर्ण RBSE कक्षा 10 विज्ञान (2026–27)';
  }
  window.SV.updateAIContext = function(patch) {
    window.SV.activeContext = Object.assign({}, window.SV.activeContext, patch || {});
    updateContextPill();
  };

  function populateAIChapterSelector() {
    const sel = document.getElementById('ai-chapter-select');
    if (!sel || typeof RBSE_CHAPTERS === 'undefined') return;
    sel.innerHTML = '<option value="">सभी RBSE अध्याय (Auto Context)</option>';
    RBSE_CHAPTERS.forEach(ch => {
      const opt = document.createElement('option');
      opt.value = String(ch.id);
      opt.textContent = `अध्याय ${ch.id}: ${ch.title}`;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => {
      const id = Number(sel.value);
      const found = RBSE_CHAPTERS.find(c => c.id === id);
      window.SV.updateAIContext({
        chapterId: found ? found.id : null,
        chapterTitle: found ? `अध्याय ${found.id}: ${found.title} (${found.en})` : ''
      });
    });
  }

  function appendAIMessage(role, text, extra = {}) {
    const box = document.getElementById('ai-messages');
    if (!box) return null;
    const div = document.createElement('div');
    div.className = role === 'user' ? 'flex justify-end' : 'flex justify-start';

    const bubble = document.createElement('div');
    if (role === 'user') {
      bubble.className = 'max-w-[82%] rounded-2xl rounded-br-sm bg-sky-500/25 border border-sky-400/40 px-4 py-2.5 text-sm text-white';
    } else if (extra.isError) {
      bubble.className = 'max-w-[90%] rounded-2xl rounded-bl-sm bg-rose-950/75 border border-rose-400/45 px-4 py-3 text-sm text-rose-100 space-y-2';
    } else if (extra.isConfig) {
      bubble.className = 'max-w-[92%] rounded-2xl rounded-bl-sm bg-amber-950/70 border border-amber-400/45 px-4 py-3 text-sm text-amber-100 space-y-2';
    } else {
      bubble.className = 'max-w-[90%] rounded-2xl rounded-bl-sm bg-navy-900/90 border border-violet-400/30 px-4 py-3 text-sm text-slate-100 space-y-2';
    }

    if (extra.modelBadge) {
      const meta = document.createElement('div');
      meta.className = 'text-[10px] text-emerald-300/90 font-mono flex items-center gap-1.5';
      meta.textContent = `⚡ Live Gemini AI (${extra.modelBadge})`;
      bubble.appendChild(meta);
    }

    const p = document.createElement('p');
    p.className = 'leading-relaxed whitespace-pre-line';
    p.textContent = text;
    bubble.appendChild(p);

    if (role === 'ai' && !extra.isLoading) {
      const actions = document.createElement('div');
      actions.className = 'flex flex-wrap gap-1.5 pt-1';

      if (!extra.isConfig && !extra.isError) {
        const speakBtn = document.createElement('button');
        speakBtn.className = 'px-2.5 py-1 rounded-lg bg-white/5 hover:bg-sky-500/20 border border-white/10 text-[11px] text-sky-200 flex items-center gap-1';
        speakBtn.innerHTML = '<i data-lucide="volume-2" class="w-3 h-3"></i> सुनें / फिर चलाएँ';
        speakBtn.addEventListener('click', () => HindiVoice.speak(text));
        actions.appendChild(speakBtn);

        if (extra.allowFollowUp !== false) {
          const simplerBtn = document.createElement('button');
          simplerBtn.className = 'px-2.5 py-1 rounded-lg bg-white/5 hover:bg-amber-500/20 border border-white/10 text-[11px] text-amber-200';
          simplerBtn.textContent = 'आसान उदाहरण से फिर समझाओ';
          simplerBtn.addEventListener('click', () => submitAIMessage('मुझे पिछला उत्तर समझ नहीं आया, कृपया इसे और भी आसान दैनिक जीवन के उदाहरण से स्टेप-बाय-स्टेप समझाओ।'));
          actions.appendChild(simplerBtn);
        }
      }

      if (extra.isConfig) {
        const setupBtn = document.createElement('button');
        setupBtn.className = 'px-2.5 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400/50 text-[11px] text-amber-100 font-semibold';
        setupBtn.textContent = '⚙️ API सेटअप निर्देश देखें';
        setupBtn.addEventListener('click', () => { if (typeof navigate === 'function') navigate('settings'); });
        actions.appendChild(setupBtn);
      }

      if (extra.organLink && extra.organLink.mod && extra.organLink.organ) {
        const linkBtn = document.createElement('button');
        linkBtn.className = 'px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-[11px] text-rose-100 font-semibold';
        linkBtn.textContent = '🔬 ' + (extra.organLink.label || '3D में देखें');
        linkBtn.addEventListener('click', () => {
          if (typeof navigate === 'function') navigate('biology');
          setTimeout(() => {
            if (typeof buildBioModule === 'function') buildBioModule(extra.organLink.mod);
            if (typeof selectOrgan === 'function') selectOrgan(extra.organLink.organ);
          }, 120);
        });
        actions.appendChild(linkBtn);
      }

      if (actions.children.length > 0) bubble.appendChild(actions);
    }

    div.appendChild(bubble);
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
    if (window.lucide) lucide.createIcons();
    return div;
  }

  function getTutorEndpoint() {
    const authSt = window.SV_AUTH ? window.SV_AUTH.getStatus() : { backendAvailable: false };
    if (authSt.backendAvailable) return '/api/tutor';
    if (state && state.settings && state.settings.aiProxyUrl && state.settings.aiProxyUrl.startsWith('https://')) {
      return state.settings.aiProxyUrl;
    }
    return null;
  }

  async function submitAIMessage(rawText) {
    const q = (rawText || '').trim();
    if (!q) return;

    // Interrupt previous voice output or in-flight request immediately
    HindiVoice.stop();
    if (activeRequestController) {
      try { activeRequestController.abort(); } catch (_) {}
      activeRequestController = null;
    }

    appendAIMessage('user', q);
    const inputEl = document.getElementById('ai-input');
    if (inputEl) inputEl.value = '';

    const tutorEndpoint = getTutorEndpoint();
    if (!tutorEndpoint) {
      appendAIMessage(
        'ai',
        'लाइव AI शिक्षक अभी कनेक्ट नहीं है क्योंकि यह पेज बिना बैकएंड सर्वर (ऑफ़लाइन / स्टैटिक प्रीव्यू) के खुला है। असली Gemini AI शिक्षक उपयोग करने के लिए इस प्रोजेक्ट को Vercel पर GEMINI_API_KEY के साथ डिप्लॉय करें या लोकल कंप्यूटर पर `npm start` चलाकर http://localhost:3000 पर खोलें। (हम नकली या पहले से लिखे गए उत्तर नहीं दिखाते।)',
        { isConfig: true }
      );
      return;
    }

    const loadingNode = appendAIMessage('ai', 'Gemini AI शिक्षक सोच रहा है...', { isLoading: true });
    const controller = new AbortController();
    activeRequestController = controller;

    try {
      const res = await fetch(tutorEndpoint, {
        method: 'POST',
        credentials: 'same-origin',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          history: conversationHistory.slice(-16),
          context: window.SV.activeContext || {}
        })
      });

      if (loadingNode && loadingNode.parentNode) loadingNode.parentNode.removeChild(loadingNode);
      if (activeRequestController === controller) activeRequestController = null;

      if (res.status === 401 && window.SV_AUTH) {
        window.SV_AUTH.showLoginGate('आपका सत्र समाप्त हो गया है। कृपया पुनः मास्टर पासवर्ड से लॉगिन करें।');
        return;
      }

      const data = await res.json().catch(() => ({}));

      if (res.status === 503 || data.code === 'API_NOT_CONFIGURED') {
        appendAIMessage(
          'ai',
          data.error || 'सर्वर पर GEMINI_API_KEY कॉन्फ़िगर नहीं है। कृपया Vercel Environment Variables या .env फ़ाइल में GEMINI_API_KEY सेट करें और सर्वर रीस्टार्ट करें।',
          { isConfig: true }
        );
        return;
      }

      if (res.status === 429) {
        appendAIMessage(
          'ai',
          data.error || 'API उपयोग सीमा (Rate Limit / Quota) अस्थायी रूप से पूरी हो गई है। कृपया थोड़ी देर बाद पुनः पूछें।',
          { isError: true }
        );
        return;
      }

      if (!res.ok || data.mode !== 'live' || !data.reply) {
        appendAIMessage(
          'ai',
          data.error || 'Gemini AI सर्वर से उत्तर प्राप्त नहीं हो सका। कृपया थोड़ी देर बाद पुनः प्रयास करें।',
          { isError: true }
        );
        return;
      }

      // Save real turn in session conversation memory
      conversationHistory.push({ role: 'user', text: q });
      conversationHistory.push({ role: 'model', text: data.reply });
      if (conversationHistory.length > 24) {
        conversationHistory.splice(0, conversationHistory.length - 24);
      }

      appendAIMessage('ai', data.reply, {
        modelBadge: data.model || 'Gemini',
        organLink: data.organLink || null
      });

      if (state && state.settings && state.settings.autoVoice !== false) {
        HindiVoice.speak(data.reply);
      }
    } catch (err) {
      if (loadingNode && loadingNode.parentNode) loadingNode.parentNode.removeChild(loadingNode);
      if (activeRequestController === controller) activeRequestController = null;
      if (err && err.name === 'AbortError') return;
      appendAIMessage(
        'ai',
        'नेटवर्क या सर्वर कनेक्शन में त्रुटि आई। कृपया अपना इंटरनेट कनेक्शन और सर्वर स्थिति जांचकर पुनः प्रयास करें।',
        { isError: true }
      );
    }
  }

  function clearAIConversation() {
    HindiVoice.stop();
    if (activeRequestController) {
      try { activeRequestController.abort(); } catch (_) {}
      activeRequestController = null;
    }
    conversationHistory.length = 0;
    const box = document.getElementById('ai-messages');
    if (box) box.innerHTML = '';
    appendAIMessage(
      'ai',
      'नमस्ते! मैं आपका SCIENCEVERSE 10 रियल Gemini AI विज्ञान शिक्षक हूँ। मुझसे RBSE कक्षा 10 के किसी भी अध्याय, 3D अंग, रासायनिक समीकरण, भौतिकी संख्यात्मक या किसी भी नए विज्ञान प्रश्न के बारे में हिंदी में पूछें।',
      { allowFollowUp: false }
    );
  }

  // Event bindings
  const sendBtn = document.getElementById('ai-send-btn');
  if (sendBtn) sendBtn.addEventListener('click', () => submitAIMessage(document.getElementById('ai-input').value));
  const inputEl = document.getElementById('ai-input');
  if (inputEl) inputEl.addEventListener('keydown', e => { if (e.key === 'Enter') submitAIMessage(e.target.value); });
  document.querySelectorAll('.ai-quick').forEach(b => b.addEventListener('click', () => submitAIMessage(b.textContent)));

  const micBtn = document.getElementById('ai-mic-btn');
  if (micBtn) {
    micBtn.addEventListener('click', e => {
      HindiVoice.toggleVoiceInput(e.currentTarget, transcript => {
        const inp = document.getElementById('ai-input');
        if (inp) inp.value = transcript;
        submitAIMessage(transcript);
      });
    });
  }

  function updateAutoVoiceBtn() {
    const btn = document.getElementById('ai-autovoice-btn');
    if (!btn) return;
    const on = state.settings.autoVoice !== false;
    btn.innerHTML = on
      ? '<i data-lucide="volume-2" class="w-3.5 h-3.5"></i> <span>ऑटो-वॉइस: चालू</span>'
      : '<i data-lucide="volume-x" class="w-3.5 h-3.5"></i> <span>ऑटो-वॉइस: बंद</span>';
    btn.className = 'px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition ' +
      (on ? 'bg-sky-500/20 border border-sky-400/45 text-sky-200' : 'bg-white/5 border border-white/15 text-slate-400');
    if (window.lucide) lucide.createIcons();
  }

  const autoVoiceBtn = document.getElementById('ai-autovoice-btn');
  if (autoVoiceBtn) {
    autoVoiceBtn.addEventListener('click', () => {
      state.settings.autoVoice = !(state.settings.autoVoice !== false);
      if (!state.settings.autoVoice) HindiVoice.stop();
      saveState();
      updateAutoVoiceBtn();
    });
  }

  const pauseVoiceBtn = document.getElementById('ai-pause-voice-btn');
  if (pauseVoiceBtn) pauseVoiceBtn.addEventListener('click', () => HindiVoice.togglePauseResume());

  const stopVoiceBtn = document.getElementById('ai-stop-voice-btn');
  if (stopVoiceBtn) stopVoiceBtn.addEventListener('click', () => HindiVoice.stop());

  const clearChatBtn = document.getElementById('ai-clear-btn');
  if (clearChatBtn) clearChatBtn.addEventListener('click', clearAIConversation);

  const stopSettingsBtn = document.getElementById('stop-voice-settings-btn');
  if (stopSettingsBtn) stopSettingsBtn.addEventListener('click', () => HindiVoice.stop());

  updateAutoVoiceBtn();
  populateAIChapterSelector();
  updateContextPill();
  clearAIConversation();

  const voiceSpeedEl = document.getElementById('ai-voice-speed');
  if (voiceSpeedEl) {
    if (state && state.settings && state.settings.voiceRate) {
      voiceSpeedEl.value = String(state.settings.voiceRate);
    }
    voiceSpeedEl.addEventListener('change', () => {
      const rate = parseFloat(voiceSpeedEl.value) || 1.0;
      if (state && state.settings) {
        state.settings.voiceRate = Math.max(0.7, Math.min(1.4, rate));
        if (typeof saveState === 'function') saveState();
      }
      showToast(`आवाज़ की गति ${rate}x सेट की गई ✓`);
    });
  }


  // ==================== AI BOARD EXAMINER — ANSWER CHECKER MODE ====================
  (() => {
    let selectedMarks = 3;
    const modeTabs = document.querySelectorAll('.ai-mode-tab');
    const chatPanel = document.getElementById('ai-chat-panel');
    const examPanel = document.getElementById('ai-examiner-panel');
    const markBtns = document.querySelectorAll('.examiner-mark-btn');
    const qInput = document.getElementById('examiner-question');
    const aInput = document.getElementById('examiner-answer');
    const submitBtn = document.getElementById('examiner-submit-btn');
    const sampleBtn = document.getElementById('examiner-sample-btn');
    const resultBox = document.getElementById('examiner-result');

    if (modeTabs.length && chatPanel && examPanel) {
      modeTabs.forEach(tab => tab.addEventListener('click', () => {
        const mode = tab.dataset.aiMode;
        const isExaminer = mode === 'examiner';
        chatPanel.classList.toggle('hidden', isExaminer);
        examPanel.classList.toggle('hidden', !isExaminer);
        modeTabs.forEach(t => {
          const active = t === tab;
          t.className = 'ai-mode-tab py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ' +
            (active
              ? (isExaminer
                  ? 'bg-gradient-to-r from-amber-500/35 to-orange-500/30 border border-amber-400/60 text-white'
                  : 'bg-gradient-to-r from-violet-600/35 to-sky-500/35 border border-violet-400/60 text-white')
              : 'bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300');
        });
      }));
    }

    markBtns.forEach(btn => btn.addEventListener('click', () => {
      selectedMarks = Number(btn.dataset.marks) || 3;
      markBtns.forEach(b => {
        b.className = 'examiner-mark-btn px-2.5 py-1 rounded-lg text-xs font-bold ' +
          (b === btn ? 'bg-amber-500/30 border border-amber-400 text-amber-100' : 'bg-white/5 border border-white/15 text-slate-300');
      });
    }));

    if (sampleBtn && qInput && aInput) {
      sampleBtn.addEventListener('click', () => {
        qInput.value = 'साबुन की सफाई क्रिया (मिसेल निर्माण) को समझाइए।';
        aInput.value = 'साबुन के अणु के दो सिरे होते हैं — एक जल-रागी (आयनिक) सिरा और दूसरा जल-विरागी (हाइड्रोकार्बन पूँछ)। जब साबुन को पानी में डाला जाता है तो जल-विरागी पूँछ कपड़े की तेल की बूँद से जुड़ जाती है और आयनिक सिरा बाहर पानी की ओर रहता है। इससे एक गोलाकार संरचना बनती है जिसे मिसेल कहते हैं। पानी से धोने पर यह मैल को अपने साथ बहा ले जाता है।';
      });
    }

    if (submitBtn && qInput && aInput && resultBox) {
      submitBtn.addEventListener('click', async () => {
        const question = qInput.value.trim();
        const answer = aInput.value.trim();
        if (!question || !answer) {
          showToast('कृपया प्रश्न और अपना उत्तर दोनों लिखें।');
          return;
        }
        submitBtn.disabled = true;
        resultBox.classList.remove('hidden');
        resultBox.innerHTML = '<div class="text-amber-300 font-semibold">RBSE बोर्ड परीक्षक आपके उत्तर की जाँच कर रहे हैं...</div>';

        const endpoint = (state && state.settings && state.settings.aiProxyUrl && state.settings.aiProxyUrl.startsWith('https://'))
          ? state.settings.aiProxyUrl
          : '/api/tutor';

        const promptText = `प्रश्न (${selectedMarks} अंक): ${question}\n\nछात्र का उत्तर:\n${answer}`;
        const ctx = (window.SV && window.SV.activeContext) ? window.SV.activeContext : {};

        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({
              mode: 'examiner',
              maxMarks: selectedMarks,
              prompt: promptText,
              context: {
                currentView: 'ai-examiner',
                chapterTitle: ctx.chapterTitle || null
              }
            })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            const errMsg = data.error || 'लाइव Gemini AI अभी कॉन्फ़िगर नहीं है। Render/Vercel में GEMINI_API_KEY सेट करें।';
            resultBox.innerHTML = `<div class="text-rose-300 font-semibold">${errMsg}</div>`;
            return;
          }
          const replyText = data.reply || 'कोई उत्तर प्राप्त नहीं हुआ।';
          resultBox.innerHTML = `
            <div class="flex items-center justify-between gap-2 border-b border-white/10 pb-2 mb-2">
              <span class="text-xs font-bold text-amber-300">RBSE बोर्ड परीक्षक मूल्यांकन (${selectedMarks} अंक)</span>
              <button id="examiner-speak-btn" class="px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[11px] font-semibold">🔊 सुनें</button>
            </div>
            <div class="text-slate-100 whitespace-pre-line leading-relaxed" id="examiner-reply-body"></div>
          `;
          document.getElementById('examiner-reply-body').textContent = replyText;
          const spBtn = document.getElementById('examiner-speak-btn');
          if (spBtn) spBtn.addEventListener('click', () => { if (typeof speakHindi === 'function') speakHindi(replyText); });
        } catch (err) {
          resultBox.innerHTML = '<div class="text-rose-300 font-semibold">AI परीक्षक सर्वर से कनेक्ट नहीं हो सका। कृपया `npm start` या लाइव HTTPS सर्वर पर जाँचें।</div>';
        } finally {
          submitBtn.disabled = false;
        }
      });
    }
  })();

function speakLinesStepByStep(text, speakFn) {
  const clean = String(text || "").replace(/[*#`_]+/g, " ").replace(/\s+/g, " ").trim();
  const parts = clean.split(/(?<=[।.!?])\s+/).filter(Boolean);
  if (!parts.length || typeof speakFn !== "function") return;
  let i = 0;
  const next = () => { if (i < parts.length) speakFn(parts[i++], next); };
  next();
}
