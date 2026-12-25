'use strict';

const {
  requireSession,
  timingSafeStringEqual,
  setNewMasterPassword,
  createSessionCookieHeader,
  readJsonBody,
  sendJson
} = require('../_lib/security');
const { checkRateLimit } = require('../_lib/rateLimit');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'POST' });
  }

  const rl = checkRateLimit(req, { bucket: 'auth-change-pwd', limit: 5, windowMs: 15 * 60 * 1000 });
  if (!rl.allowed) {
    return sendJson(
      res,
      429,
      { error: 'बहुत अधिक प्रयास। कृपया बाद में पुनः प्रयास करें।', retryAfterSec: rl.retryAfterSec },
      { 'Retry-After': String(rl.retryAfterSec) }
    );
  }

  const session = await requireSession(req);
  if (!session.ok) {
    return sendJson(res, 401, { error: 'अधिकृत लॉगिन आवश्यक है।' });
  }

  if (!process.env.OWNER_ADMIN_KEY) {
    return sendJson(res, 503, { error: 'सर्वर पर OWNER_ADMIN_KEY कॉन्फ़िगर नहीं है।' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (_) {
    return sendJson(res, 400, { error: 'अमान्य अनुरोध डेटा।' });
  }

  const ownerKey = typeof body.ownerKey === 'string' ? body.ownerKey : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

  if (!timingSafeStringEqual(ownerKey, process.env.OWNER_ADMIN_KEY)) {
    return sendJson(res, 403, { error: 'गलत ओनर एडमिन कुंजी (Owner Admin Key)। केवल मालिक पासवर्ड बदल सकता है।' });
  }

  if (newPassword.length < 8) {
    return sendJson(res, 400, { error: 'नया मास्टर पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।' });
  }

  const { newHash, persistedToKv } = await setNewMasterPassword(newPassword);
  const rotatedCookie = await createSessionCookieHeader(req);

  return sendJson(
    res,
    200,
    {
      updated: true,
      persistedToKv,
      newPasswordHash: persistedToKv ? undefined : newHash,
      message: persistedToKv
        ? 'मास्टर पासवर्ड सफलतापूर्वक बदल दिया गया और सभी पुराने सत्र समाप्त कर दिए गए।'
        : 'मास्टर पासवर्ड इस सर्वर इंस्टेंस पर बदल दिया गया है। स्थायी रूप से सहेजने के लिए नीचे दिया गया MASTER_PASSWORD_HASH Vercel Environment Variables में अपडेट करें।'
    },
    { 'Set-Cookie': rotatedCookie }
  );
};
