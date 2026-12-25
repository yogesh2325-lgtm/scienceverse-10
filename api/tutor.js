'use strict';

const { requireSession, readJsonBody, sendJson } = require('./_lib/security');
const { checkRateLimit } = require('./_lib/rateLimit');

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const MAX_HISTORY_TURNS = 16;
const UPSTREAM_TIMEOUT_MS = 25000;

// Lightweight navigation helper only (NEVER generates answers — only suggests a 3D Lab shortcut when relevant)
const ORGAN_SHORTCUTS = [
  { keys: ['छोटी आँत', 'छोटी आंत', 'small intestine', 'रसांकुर', 'villi'], mod: 'digestive', organ: 'small_intestine', label: '3D में छोटी आँत देखें' },
  { keys: ['आमाशय', 'stomach', 'जठर रस', 'पेप्सिन'], mod: 'digestive', organ: 'stomach', label: '3D में आमाशय देखें' },
  { keys: ['यकृत', 'liver', 'पित्त रस', 'gallbladder'], mod: 'digestive', organ: 'liver', label: '3D में यकृत देखें' },
  { keys: ['अग्न्याशय', 'pancreas', 'इंसुलिन'], mod: 'digestive', organ: 'pancreas', label: '3D में अग्न्याशय देखें' },
  { keys: ['हृदय', 'heart', 'दोहरा परिसंचरण', 'double circulation', 'आलिंद', 'निलय'], mod: 'circulatory', organ: 'lv', label: '3D में हृदय व दोहरा परिसंचरण देखें' },
  { keys: ['फेफड़े', 'फेफड़ा', 'lungs', 'कूपिका', 'alveoli', 'डायाफ्राम', 'श्वसन तंत्र'], mod: 'respiratory', organ: 'lungs', label: '3D में श्वसन तंत्र देखें' },
  { keys: ['वृक्काणु', 'nephron', 'वृक्क', 'किडनी', 'kidney', 'बोमन संपुट'], mod: 'excretory', organ: 'nephron', label: '3D में वृक्काणु (Nephron) देखें' },
  { keys: ['मस्तिष्क', 'brain', 'प्रतिवर्ती चाप', 'reflex arc', 'न्यूरॉन', 'neuron'], mod: 'nervous', organ: 'brain', label: '3D में तंत्रिका तंत्र देखें' },
  { keys: ['मानव नेत्र', 'आँख', 'रेटिना', 'retina', 'कॉर्निया', 'cornea', 'दृष्टि दोष', 'मायोपिया'], mod: 'eye3d', organ: 'eye_retina', label: '3D में मानव नेत्र देखें' }
];

function detectOrganShortcut(promptText, replyText, context) {
  if (context && context.selectedOrgan && context.selectedOrgan.mod && context.selectedOrgan.id) {
    return {
      mod: String(context.selectedOrgan.mod).slice(0, 32),
      organ: String(context.selectedOrgan.id).slice(0, 40),
      label: `3D में ${String(context.selectedOrgan.name || 'अंग').slice(0, 40)} हाइलाइट करें`
    };
  }
  const combined = `${promptText} ${replyText}`.toLowerCase();
  for (const item of ORGAN_SHORTCUTS) {
    if (item.keys.some(k => combined.includes(k.toLowerCase()))) {
      return { mod: item.mod, organ: item.organ, label: item.label };
    }
  }
  return null;
}

function buildSystemInstruction(context) {
  const lines = [
    'You are the SCIENCEVERSE 10 AI Science Teacher (Made by Yogesh), a dedicated, warm, and scientifically accurate tutor for Hindi-medium RBSE Class 10 Science students preparing for the 2027 board examination (verified NCERT rationalized 2026-27 13-chapter syllabus).',
    'Core teaching rules:',
    '1. Always respond in natural, clear, conversational Hindi (Devanagari script), placing key English scientific terms in parentheses where helpful (e.g., प्रकाश संश्लेषण (Photosynthesis), ऑक्सीकरण (Oxidation)).',
    '2. Explain concepts step-by-step so students truly UNDERSTAND rather than memorize. Use relatable Indian daily-life examples and clear analogies.',
    '3. Keep explanations well-structured, concise enough to listen to comfortably via Text-to-Speech (around 5-9 sentences unless the student asks for a detailed derivation, numerical solution, or full step-by-step breakdown), and avoid excessive markdown symbols that sound awkward when read aloud.',
    '4. For chemical reactions, write balanced chemical equations clearly. For physics numericals, list Given (दिया है), Formula (सूत्र), Step-by-step Calculation (गणना), and Final Answer with SI unit.',
    '5. Maintain conversational continuity across follow-up turns. If the student says they did not understand or asks for a simpler explanation, re-explain with an even simpler everyday analogy.',
    '6. Keep all biology and reproductive-health explanations strictly educational, respectful, and aligned with the NCERT/RBSE Class 10 textbook.',
    '7. Answer ANY genuine science or study question dynamically, including unexpected "why" or "what if" questions. If a question is outside Class 10 Science, answer briefly and accurately while gently connecting it back to Class 10 Science where possible.'
  ];

  if (context && typeof context === 'object') {
    const ctxParts = [];
    if (context.chapterTitle) {
      ctxParts.push(`Active RBSE Chapter: ${String(context.chapterTitle).slice(0, 120)}`);
    }
    if (context.currentView) {
      ctxParts.push(`Student is currently in section: ${String(context.currentView).slice(0, 40)}`);
    }
    if (context.selectedOrgan && context.selectedOrgan.name) {
      ctxParts.push(`Selected 3D Biology Organ: ${String(context.selectedOrgan.name).slice(0, 80)}${context.selectedOrgan.module ? ` (${String(context.selectedOrgan.module).slice(0, 40)})` : ''}`);
    }
    if (context.activeChem) {
      ctxParts.push(`Active Chemistry Lab Topic: ${String(context.activeChem).slice(0, 100)}`);
    }
    if (context.activePhysics) {
      ctxParts.push(`Active Physics Simulation: ${String(context.activePhysics).slice(0, 100)}`);
    }
    if (ctxParts.length > 0) {
      lines.push('', 'Current Student Learning Context (use this naturally when relevant):', ...ctxParts.map(p => `- ${p}`));
    }
  }

  return lines.join('\n');
}


function buildExaminerSystemInstruction(maxMarks, context) {
  const m = [2, 3, 5].includes(Number(maxMarks)) ? Number(maxMarks) : 3;
  const lines = [
    'You are a strict, fair, and encouraging RBSE Class 10 Science Board Examiner (2027 Examination — NCERT 13-chapter syllabus) inside SCIENCEVERSE 10 (Made by Yogesh).',
    `The student has submitted a Hindi answer for a ${m}-mark RBSE Board question. Grade it strictly according to official RBSE Board marking scheme.`,
    'Respond ONLY in clear, structured Hindi (Devanagari) using these exact 4 sections:',
    `1. प्राप्तांक (Marks Awarded): Give exact marks out of ${m} (for example: ${m === 2 ? '1.5 / 2 अंक' : m === 3 ? '2.5 / 3 अंक' : '4 / 5 अंक'}) with a 1-line justification.`,
    '2. क्या अच्छा लिखा (Strengths): 2-3 crisp points on what the student wrote correctly.',
    '3. पूर्ण अंक के लिए क्या कमी है (Missing Keywords / Equation / Diagram): List exact missing scientific terms, balanced chemical equations, SI units, formulas, or labeled diagrams required by RBSE examiners for full marks.',
    '4. आदर्श बोर्ड उत्तर (Model RBSE Answer): Provide a concise, full-marks RBSE board-exam answer in Hindi matching the ' + m + '-mark word limit.'
  ];
  if (context && context.chapterTitle) {
    lines.push(`Active RBSE Chapter Context: ${String(context.chapterTitle).slice(0, 120)}`);
  }
  return lines.join('\n');
}

function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  const cleaned = [];
  for (const item of rawHistory.slice(-MAX_HISTORY_TURNS)) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role === 'model' || item.role === 'ai' ? 'model' : item.role === 'user' ? 'user' : null;
    const text = typeof item.text === 'string' ? item.text.trim().slice(0, 1500) : '';
    if (!role || !text) continue;
    // Gemini generateContent requires alternating user/model roles starting with user
    if (cleaned.length === 0 && role !== 'user') continue;
    if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === role) {
      cleaned[cleaned.length - 1].parts[0].text += '\n' + text;
    } else {
      cleaned.push({ role, parts: [{ text }] });
    }
  }
  // Ensure history ends with a model turn before appending the new user prompt
  while (cleaned.length > 0 && cleaned[cleaned.length - 1].role === 'user') {
    cleaned.pop();
  }
  return cleaned;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'POST' });
  }

  // 1. Protect AI Tutor endpoint from unauthorized use
  const session = await requireSession(req);
  if (!session.ok) {
    return sendJson(res, 401, {
      error: 'AI शिक्षक का उपयोग करने के लिए पहले मास्टर पासवर्ड से लॉगिन करें।',
      code: 'UNAUTHORIZED'
    });
  }

  // 2. Rate limit AI Tutor requests (20 requests per 10 minutes per IP)
  const rl = checkRateLimit(req, { bucket: 'ai-tutor', limit: 20, windowMs: 10 * 60 * 1000 });
  if (!rl.allowed) {
    return sendJson(
      res,
      429,
      {
        error: 'AI प्रश्न सीमा पूरी हो गई है। कृपया कुछ मिनट बाद पुनः पूछें।',
        code: 'RATE_LIMITED',
        retryAfterSec: rl.retryAfterSec
      },
      { 'Retry-After': String(rl.retryAfterSec) }
    );
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (_) {
    return sendJson(res, 400, { error: 'अमान्य अनुरोध डेटा।', code: 'BAD_REQUEST' });
  }

  const isExaminer = body.mode === 'examiner';
  const maxMarks = [2, 3, 5].includes(Number(body.maxMarks)) ? Number(body.maxMarks) : 3;
  const maxLen = isExaminer ? 2600 : 1500;
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt || prompt.length > maxLen) {
    return sendJson(res, 400, {
      error: `कृपया 1 से ${maxLen} अक्षरों के बीच वैध प्रश्न/उत्तर लिखें।`,
      code: 'INVALID_PROMPT'
    });
  }

  // 3. Strict honesty: never pretend AI is connected or substitute fake hardcoded answers
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return sendJson(res, 503, {
      mode: 'unconfigured',
      aiConfigured: false,
      code: 'API_NOT_CONFIGURED',
      error: 'लाइव AI शिक्षक सक्रिय नहीं है क्योंकि सर्वर पर GEMINI_API_KEY कॉन्फ़िगर नहीं है। कृपया Vercel Environment Variables (या लोकल .env फ़ाइल) में अपनी Google AI Studio GEMINI_API_KEY सेट करें और पुनः डिप्लॉय/रीस्टार्ट करें।'
    });
  }

  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  const baseUrl = (process.env.GEMINI_API_BASE_URL || 'https://generativelanguage.googleapis.com').replace(/\/+$/, '');
  const context = body.context && typeof body.context === 'object' ? body.context : {};
  const historyContents = sanitizeHistory(body.history);

  const contents = [
    ...historyContents,
    { role: 'user', parts: [{ text: prompt }] }
  ];

  const 
- NEVER mention who created, built, or made you unless the user explicitly asks who made or created you. Speak like a friendly, natural RBSE Class 10 Science Sir in short, crisp spoken Hindi points with everyday Indian examples (no wall-of-text passages).
systemInstructionText = isExaminer ? buildExaminerSystemInstruction(maxMarks, context) : buildSystemInstruction(context);
  const url = `${baseUrl}/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstructionText }]
        },
        contents,
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 1024
        }
      })
    });

    const data = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      const upstreamMsg = data?.error?.message || '';
      if (upstream.status === 400 || upstream.status === 401 || upstream.status === 403) {
        return sendJson(res, 502, {
          mode: 'error',
          aiConfigured: true,
          code: 'API_KEY_INVALID',
          error: 'सर्वर पर सेट GEMINI_API_KEY अमान्य है या Gemini API की अनुमति नहीं है। कृपया Google AI Studio से नई API Key जांचें।',
          upstreamStatus: upstream.status
        });
      }
      if (upstream.status === 404) {
        return sendJson(res, 502, {
          mode: 'error',
          aiConfigured: true,
          code: 'MODEL_NOT_FOUND',
          error: `चयनित Gemini मॉडल (${model}) उपलब्ध नहीं है। कृपया GEMINI_MODEL को gemini-3.5-flash-lite या gemini-helium सेट करें।`,
          upstreamStatus: upstream.status
        });
      }
      if (upstream.status === 429) {
        return sendJson(res, 429, {
          mode: 'error',
          aiConfigured: true,
          code: 'QUOTA_EXCEEDED',
          error: 'Gemini API की उपयोग सीमा (Quota/Rate Limit) अस्थायी रूप से पूरी हो गई है। कृपया 1 मिनट बाद पुनः प्रयास करें।',
          upstreamStatus: 429
        });
      }
      return sendJson(res, 502, {
        mode: 'error',
        aiConfigured: true,
        code: 'UPSTREAM_ERROR',
        error: 'Gemini API से उत्तर प्राप्त नहीं हो सका। कृपया थोड़ी देर बाद पुनः प्रयास करें।',
        upstreamStatus: upstream.status,
        detail: upstreamMsg ? upstreamMsg.slice(0, 160) : undefined
      });
    }

    const parts = data?.candidates?.[0]?.content?.parts;
    const reply = Array.isArray(parts)
      ? parts.map(p => (typeof p.text === 'string' ? p.text : '')).join('\n').trim()
      : '';

    if (!reply) {
      const blockReason = data?.promptFeedback?.blockReason || data?.candidates?.[0]?.finishReason;
      return sendJson(res, 502, {
        mode: 'error',
        aiConfigured: true,
        code: 'EMPTY_RESPONSE',
        error: blockReason
          ? `AI इस प्रश्न का उत्तर नहीं दे सका (${blockReason})। कृपया प्रश्न को स्पष्ट विज्ञान संदर्भ में पूछें।`
          : 'Gemini API ने खाली उत्तर दिया। कृपया प्रश्न पुनः पूछें।'
      });
    }

    const organLink = detectOrganShortcut(prompt, reply, context);

    return sendJson(res, 200, {
      mode: 'live',
      aiConfigured: true,
      model,
      reply,
      organLink
    });
  } catch (err) {
    const isTimeout = err && err.name === 'AbortError';
    return sendJson(res, isTimeout ? 504 : 502, {
      mode: 'error',
      aiConfigured: true,
      code: isTimeout ? 'UPSTREAM_TIMEOUT' : 'NETWORK_ERROR',
      error: isTimeout
        ? 'Gemini API से उत्तर आने में अधिक समय लगा (Timeout)। कृपया पुनः प्रयास करें।'
        : 'Gemini API सर्वर से नेटवर्क संपर्क नहीं हो सका। कृपया इंटरनेट व सर्वर स्थिति जांचें।'
    });
  } finally {
    clearTimeout(timer);
  }
};
