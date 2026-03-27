// middleware/loginLimiter.js
// In-memory store for demo; use Redis or DB for production
const attempts = {};
const MAX_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000; // 15 minutes

module.exports = function loginLimiter(req, res, next) {
  const { email } = req.body;
  if (!email) return next();

  const now = Date.now();
  const record = attempts[email] || { count: 0, lockUntil: 0 };

  // Check if account is currently locked
  if (record.lockUntil > now) {
    const remainingMs = record.lockUntil - now;
    const remainingMin = Math.ceil(remainingMs / 60000);
    return res.status(429).json({
      message: `Account locked due to too many failed attempts. Try again in ${remainingMin} minute(s).`
    });
  }

  // If lock expired, reset
  if (record.lockUntil > 0 && record.lockUntil <= now) {
    record.count = 0;
    record.lockUntil = 0;
  }

  // Listen for login result events
  req.on('loginFailed', () => {
    record.count += 1;
    if (record.count >= MAX_ATTEMPTS) {
      record.lockUntil = now + LOCK_TIME;
    }
    attempts[email] = record;
  });

  req.on('loginSuccess', () => {
    delete attempts[email];
  });

  // Attach attempt info for the route handler
  req.loginAttempts = record;
  req.maxAttempts = MAX_ATTEMPTS;

  next();
};
