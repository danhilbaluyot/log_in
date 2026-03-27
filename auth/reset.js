// auth/reset.js
const crypto = require('crypto');

// In-memory store for demo; use DB table in production
const resetTokens = {};
const TOKEN_EXPIRY = 60 * 60 * 1000; // 1 hour in ms

// Generate a secure random reset token tied to a userId
function generateResetToken(userId) {
  // Invalidate any existing token for this user first
  for (const [existingToken, data] of Object.entries(resetTokens)) {
    if (data.userId === userId) {
      delete resetTokens[existingToken];
    }
  }
  const token = crypto.randomBytes(32).toString('hex');
  const expires = Date.now() + TOKEN_EXPIRY;
  resetTokens[token] = { userId, expires, createdAt: Date.now() };
  return token;
}

// Verify a reset token — returns userId if valid, null if expired/invalid
function verifyResetToken(token) {
  const record = resetTokens[token];
  if (!record) return null;
  if (record.expires < Date.now()) {
    delete resetTokens[token]; // Clean up expired token
    return null;
  }
  return record.userId;
}

// Invalidate a used token
function invalidateResetToken(token) {
  delete resetTokens[token];
}

module.exports = { generateResetToken, verifyResetToken, invalidateResetToken };
