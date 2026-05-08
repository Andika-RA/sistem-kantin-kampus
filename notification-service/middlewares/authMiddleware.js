const jwt = require('jsonwebtoken');

const jwtSecret = process.env.JWT_SECRET || 'rahasia_kantin_kampus';

function authMiddleware(req, res, next) {
  const token = req.headers.authorization && req.headers.authorization.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token belum dikirim' });
  }

  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Token tidak valid' });
  }
}

function roleMiddleware(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Role tidak punya akses' });
    }

    next();
  };
}

module.exports = {
  authMiddleware,
  roleMiddleware
};
