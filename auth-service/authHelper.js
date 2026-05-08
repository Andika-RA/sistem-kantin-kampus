const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const jwtSecret = process.env.JWT_SECRET || 'rahasia_kantin_kampus';
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '1d';

function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

function comparePassword(password, savedPassword) {
  return bcrypt.compareSync(password, savedPassword);
}

function createToken(user) {
  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );
}

module.exports = {
  hashPassword,
  comparePassword,
  createToken
};
