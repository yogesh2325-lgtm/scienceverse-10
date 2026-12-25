'use strict';

const {
  requireSession,
  getActivePasswordMaterial,
  isKvConfigured,
  sendJson
} = require('../_lib/security');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'GET' });
  }

  const mat = await getActivePasswordMaterial();
  const session = await requireSession(req);
  const aiConfigured = Boolean((process.env.GEMINI_API_KEY || '').trim());

  return sendJson(res, 200, {
    authenticated: session.ok,
    authConfigured: Boolean(mat),
    aiConfigured,
    aiModel: aiConfigured ? (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim() : null,
    kvConfigured: isKvConfigured(),
    ownerChangeEnabled: Boolean(process.env.OWNER_ADMIN_KEY)
  });
};
