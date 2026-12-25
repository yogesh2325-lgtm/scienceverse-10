'use strict';

const {
  verifyMasterPassword,
  getActivePasswordMaterial,
  createSessionCookieHeader,
  readJsonBody,
  sendJson
} = require('../_lib/security');
const { checkRateLimit } = require('../_lib/rateLimit');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'POST' });
  }

  const rl = checkRateLimit(req, { bucket: 'auth-login', limit: 5, windowMs: 15 * 60 * 1000 });
  if (!rl.allowed) {
    return sendJson(
      res,
      429,
      { error: 'बहुत अधिक असफल प्रयास। कृपया कुछ मिनट बाद पुनः प्रयास करें।', retryAfterSec: rl.retryAfterSec },
      { 'Retry-After': String(rl.retryAfterSec) }
    );
  }

  const configured = await getActivePasswordMaterial();
  if (!configured) {
    return sendJson(res, 503, {
      error: 'सर्वर पर MASTER_PASSWORD या MASTER_PASSWORD_HASH कॉन्फ़िगर नहीं है।',
      code: 'AUTH_NOT_CONFIGURED'
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (e) {
    return sendJson(res, 400, { error: 'अमान्य अनुरोध डेटा।' });
  }

  const password = typeof body.password === 'string' ? body.password : '';
  const valid = await verifyMasterPassword(password);
  if (!valid) {
    return sendJson(res, 401, {
      error: 'गलत मास्टर पासवर्ड। कृपया सही पासवर्ड दर्ज करें।',
      remainingAttempts: rl.remaining
    });
  }

  const setCookie = await createSessionCookieHeader(req);
  return sendJson(
    res,
    200,
    { authenticated: true, message: 'लॉगिन सफल रहा।' },
    { 'Set-Cookie': setCookie }
  );
};
