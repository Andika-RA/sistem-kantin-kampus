const jwt = require('jsonwebtoken');

function cekLogin(req, res, next) {
  const token = req.headers.authorization && req.headers.authorization.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token tidak ada' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'rahasia_kantin_kampus');
    next();
  } catch (error) {
    res.status(403).json({ message: 'Token tidak valid' });
  }
}

function cekAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Khusus admin kantin' });
  }

  next();
}

function cekCustomer(req, res, next) {
  if (req.user.role !== 'customer') {
    return res.status(403).json({ message: 'Khusus customer' });
  }

  next();
}

module.exports = { cekLogin, cekAdmin, cekCustomer };
