// SCIENCEVERSE 10 — Client Auth Controller (Strict Server-Side Verification via HTTP-Only Cookies)
const AuthClient = (() => {
  let serverStatus = {
    backendAvailable: false,
    authenticated: false,
    authConfigured: false,
    aiConfigured: false,
    aiModel: null,
    kvConfigured: false,
    ownerChangeEnabled: false
  };

  function copyTextSafe(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('कॉपी किया गया ✓')).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }
  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('कॉपी किया गया ✓');
    } catch (_) {
      showToast('कृपया टेक्स्ट मैन्युअल रूप से कॉपी करें।');
    }
  }

  function updateAuthUI() {
    const gate = document.getElementById('auth-gate');
    const logoutBtn = document.getElementById('logout-btn');
    const pill = document.getElementById('server-auth-status-pill');
    const aiBadge = document.getElementById('ai-mode-badge');
    const configBanner = document.getElementById('ai-config-banner');

    if (serverStatus.backendAvailable) {
      if (serverStatus.authenticated) {
        if (gate) gate.classList.add('hidden');
        if (logoutBtn) { logoutBtn.classList.remove('hidden'); logoutBtn.classList.add('flex'); }
        if (pill) {
          pill.textContent = 'सर्वर सत्र सक्रिय (HTTP-Only Cookie) ✓';
          pill.className = 'px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-400/40 text-emerald-200';
        }
      } else {
        if (gate) gate.classList.remove('hidden');
        if (logoutBtn) { logoutBtn.classList.add('hidden'); logoutBtn.classList.remove('flex'); }
        if (pill) {
          pill.textContent = 'लॉगिन आवश्यक (सर्वर सुरक्षित)';
          pill.className = 'px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/15 border border-rose-400/40 text-rose-200';
        }
      }
      if (aiBadge) {
        if (serverStatus.aiConfigured) {
          aiBadge.textContent = `लाइव Gemini AI सक्रिय (${serverStatus.aiModel || 'gemini-3.5-flash-lite'}) ✓`;
          aiBadge.className = 'px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-400/40 text-emerald-200';
        } else {
          aiBadge.textContent = 'AI कॉन्फ़िगर नहीं — GEMINI_API_KEY आवश्यक';
          aiBadge.className = 'px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/15 border border-rose-400/40 text-rose-200';
        }
      }
      if (configBanner) {
        configBanner.classList.toggle('hidden', Boolean(serverStatus.aiConfigured));
      }
    } else {
      if (gate) gate.classList.add('hidden');
      if (logoutBtn) { logoutBtn.classList.add('hidden'); logoutBtn.classList.remove('flex'); }
      if (pill) {
        pill.textContent = 'स्टैटिक प्रीव्यू मोड (Vercel या npm start पर सर्वर Auth + Live AI सक्रिय होगा)';
        pill.className = 'px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/15 border border-sky-400/35 text-sky-200';
      }
      if (aiBadge) {
        aiBadge.textContent = 'बैकएंड कनेक्ट नहीं — Live Gemini AI हेतु सर्वर आवश्यक';
        aiBadge.className = 'px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-400/40 text-amber-200';
      }
      if (configBanner) {
        configBanner.classList.remove('hidden');
      }
    }
  }

  async function checkSession() {
    if (window.location && (window.location.protocol === 'file:' || window.location.origin === 'null')) {
      serverStatus.backendAvailable = false;
      updateAuthUI();
      return serverStatus;
    }
    try {
      const res = await fetch('/api/auth/session', { method: 'GET', credentials: 'same-origin' });
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) {
        serverStatus.backendAvailable = false;
        updateAuthUI();
        return serverStatus;
      }
      const data = await res.json();
      serverStatus = {
        backendAvailable: true,
        authenticated: Boolean(data.authenticated),
        authConfigured: Boolean(data.authConfigured),
        aiConfigured: Boolean(data.aiConfigured),
        aiModel: data.aiModel || null,
        kvConfigured: Boolean(data.kvConfigured),
        ownerChangeEnabled: Boolean(data.ownerChangeEnabled)
      };
      updateAuthUI();
      return serverStatus;
    } catch (_) {
      serverStatus.backendAvailable = false;
      updateAuthUI();
      return serverStatus;
    }
  }

  function showLoginGate(msg) {
    serverStatus.authenticated = false;
    updateAuthUI();
    const errEl = document.getElementById('auth-error-msg');
    if (errEl && msg) {
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
    }
  }

  function bindHandlers() {
    const form = document.getElementById('auth-login-form');
    if (form) {
      form.addEventListener('submit', async e => {
        e.preventDefault();
        const input = document.getElementById('auth-password-input');
        const errEl = document.getElementById('auth-error-msg');
        const btn = document.getElementById('auth-submit-btn');
        const password = input.value;
        errEl.classList.add('hidden');
        btn.disabled = true;
        btn.textContent = 'सत्यापन हो रहा है...';
        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password })
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.authenticated) {
            input.value = '';
            await checkSession();
            showToast('SCIENCEVERSE 10 में आपका स्वागत है ✓');
          } else {
            errEl.textContent = data.error || 'लॉगिन असफल रहा।';
            errEl.classList.remove('hidden');
          }
        } catch (_) {
          errEl.textContent = 'सर्वर से संपर्क नहीं हो सका।';
          errEl.classList.remove('hidden');
        } finally {
          btn.disabled = false;
          btn.textContent = 'सुरक्षित लॉगिन करें →';
        }
      });
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        try {
          await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
        } catch (_) {}
        if (window.SV && window.SV.stopSpeaking) window.SV.stopSpeaking();
        showLoginGate('आप सफलतापूर्वक लॉगआउट हो गए हैं। पुनः प्रवेश के लिए मास्टर पासवर्ड दर्ज करें।');
      });
    }

    const changeForm = document.getElementById('owner-change-pwd-form');
    if (changeForm) {
      changeForm.addEventListener('submit', async e => {
        e.preventDefault();
        const ownerKey = document.getElementById('owner-admin-key-input').value;
        const newPassword = document.getElementById('owner-new-pwd-input').value;
        const resBox = document.getElementById('owner-pwd-result');
        const btn = document.getElementById('owner-change-pwd-btn');
        resBox.classList.add('hidden');

        if (!serverStatus.backendAvailable) {
          resBox.className = 'rounded-xl p-3 text-xs bg-amber-500/15 border border-amber-400/40 text-amber-200';
          resBox.textContent = 'यह सुविधा Vercel सर्वर डिप्लॉयमेंट या लोकल सर्वर (npm start) पर सक्रिय होती है (पासवर्ड कभी भी ब्राउज़र में सत्यापित नहीं किया जाता)।';
          resBox.classList.remove('hidden');
          return;
        }

        btn.disabled = true;
        btn.textContent = 'अपडेट हो रहा है...';
        try {
          const res = await fetch('/api/auth/change-password', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ownerKey, newPassword })
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.updated) {
            document.getElementById('owner-admin-key-input').value = '';
            document.getElementById('owner-new-pwd-input').value = '';
            resBox.className = 'rounded-xl p-3 text-xs bg-emerald-500/15 border border-emerald-400/40 text-emerald-100 space-y-2';
            resBox.innerHTML = `<div>${data.message}</div>` + (data.newPasswordHash
              ? `<div class="font-mono text-[11px] bg-navy-950/90 p-2 rounded-lg break-all border border-white/10 text-amber-200">${data.newPasswordHash}</div><button type="button" id="copy-pwd-hash-btn" class="px-3 py-1 rounded-lg bg-sky-500/25 border border-sky-400/40 text-sky-100 text-[11px] font-semibold">MASTER_PASSWORD_HASH कॉपी करें</button>`
              : '');
            resBox.classList.remove('hidden');
            const copyBtn = document.getElementById('copy-pwd-hash-btn');
            if (copyBtn && data.newPasswordHash) {
              copyBtn.addEventListener('click', () => copyTextSafe(data.newPasswordHash));
            }
          } else {
            resBox.className = 'rounded-xl p-3 text-xs bg-rose-500/15 border border-rose-400/40 text-rose-200';
            resBox.textContent = data.error || 'पासवर्ड अपडेट असफल रहा।';
            resBox.classList.remove('hidden');
          }
        } catch (_) {
          resBox.className = 'rounded-xl p-3 text-xs bg-rose-500/15 border border-rose-400/40 text-rose-200';
          resBox.textContent = 'सर्वर से संपर्क नहीं हो सका।';
          resBox.classList.remove('hidden');
        } finally {
          btn.disabled = false;
          btn.textContent = 'मास्टर पासवर्ड बदलें';
        }
      });
    }
  }

  bindHandlers();
  checkSession();

  return {
    getStatus: () => serverStatus,
    checkSession,
    showLoginGate
  };
})();
window.SV_AUTH = AuthClient;
