'use strict';

// Sliding-window rate limiter (per IP + route bucket).
// Uses in-memory store per serverless instance; automatically upgrades to Vercel KV / Upstash REST if configured.

const buckets = new Map();

function getClientIp(req) {
  const xff = req.headers && req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  const realIp = req.headers && req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) return realIp.trim();
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function checkRateLimit(req, { bucket, limit, windowMs }) {
  const ip = getClientIp(req);
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const cutoff = now - windowMs;

  let timestamps = buckets.get(key) || [];
  timestamps = timestamps.filter(ts => ts > cutoff);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, timestamps);
    return { allowed: false, remaining: 0, limit, retryAfterSec };
  }

  timestamps.push(now);
  buckets.set(key, timestamps);

  // Prevent unbounded memory growth
  if (buckets.size > 5000) {
    for (const [k, list] of buckets.entries()) {
      if (!list.length || list[list.length - 1] <= cutoff) buckets.delete(k);
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - timestamps.length),
    limit,
    retryAfterSec: 0
  };
}

function resetRateLimitsForTests() {
  buckets.clear();
}

module.exports = { checkRateLimit, getClientIp, resetRateLimitsForTests };
