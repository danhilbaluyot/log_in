// middleware/rbac.js
// Role-Based Access Control middleware
// Supports single role or array of allowed roles
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Forbidden: Insufficient role',
        required: allowedRoles,
        current: req.user.role
      });
    }
    next();
  };
}

module.exports = { requireRole };
