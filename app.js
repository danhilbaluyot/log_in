// app.js
const express = require('express');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const cors = require('cors');
const { generateToken, verifyToken } = require('./auth/jwt');
const { requireRole } = require('./middleware/rbac');
const loginLimiter = require('./middleware/loginLimiter');
const { generateResetToken, verifyResetToken, invalidateResetToken } = require('./auth/reset');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const SALT_ROUNDS = 10;

// --- Register Route ---
app.post('/register', async (req, res) => {
  const { full_name, email, password, role } = req.body;
  if (!full_name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const userRole = role === 'Admin' ? 'Admin' : 'User';
    await pool.query(
      'INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
      [full_name, email, hashedPassword, userRole]
    );
    res.status(201).json({ message: 'Account created successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// --- Login Route with Attempt Limiter ---
app.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) {
      req.emit('loginFailed');
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      req.emit('loginFailed');
      const attemptsLeft = req.maxAttempts - (req.loginAttempts.count + 1);
      if (attemptsLeft > 0) {
        return res.status(401).json({ message: `Invalid credentials. ${attemptsLeft} attempt(s) remaining.` });
      }
      return res.status(401).json({ message: 'Invalid credentials. Account is now locked for 15 minutes.' });
    }
    req.emit('loginSuccess');
    const userForToken = { id: user.id, email: user.email, role: user.role };
    const token = generateToken(userForToken);
    res.json({ token, role: user.role, name: user.full_name });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// --- Protected Route: User Profile ---
app.get('/profile', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, full_name, email, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json({ user: rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// --- Admin-Only Route (RBAC) ---
app.get('/admin', verifyToken, requireRole('Admin'), async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC');
    res.json({ message: 'Welcome, Admin!', users });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// --- User-Only Route (RBAC) ---
app.get('/user-dashboard', verifyToken, requireRole('User'), (req, res) => {
  res.json({ message: 'Welcome to your dashboard!', user: req.user });
});

// --- Password Reset Request ---
app.post('/reset-request', async (req, res) => {
  const { email } = req.body;
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) return res.status(404).json({ message: 'User not found' });
    const token = generateResetToken(user.id);
    // In production, email this link instead of returning it
    res.json({
      message: 'Password reset link generated (valid for 1 hour)',
      resetLink: `/reset-password/${token}`
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// --- Password Reset Submission ---
app.post('/reset-password/:token', async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' });
  }

  const userId = verifyResetToken(token);
  if (!userId) return res.status(400).json({ message: 'Invalid or expired reset token' });

  try {
    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
    const [result] = await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    invalidateResetToken(token);
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// --- Verify Token Route (utility) ---
app.get('/verify-token', verifyToken, (req, res) => {
  res.json({ valid: true, user: req.user });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
