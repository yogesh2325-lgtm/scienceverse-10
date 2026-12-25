'use strict';

const { clearSessionCookieHeader, sendJson } = require('../_lib/security');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'POST' });
  }
  const clearCookie = clearSessionCookieHeader(req);
  return sendJson(
    res,
    200,
    { authenticated: false, message: 'आप सफलतापूर्वक लॉगआउट हो गए हैं।' },
    { 'Set-Cookie': clearCookie }
  );
};
