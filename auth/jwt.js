// auth/jwt.js
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Secret key — in production use process.env.JWT_SECRET
const SECRET = process.env.JWT_SECRET || 'my_super_secure_jwt_secret_key_2024';

// Generate a JWT token with user info (no sensitive data)
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    SECRET,
    { expiresIn: '1h' }
  );
}

// Middleware: verify JWT from Authorization header
function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });

  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(403).json({ message: 'Token expired' });
      }
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = decoded;
    next();
  });
}

module.exports = { generateToken, verifyToken, SECRET };
