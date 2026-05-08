const { createToken, hashPassword, comparePassword } = require('../authHelper');
const { findUserByEmail, saveUser } = require('../userRepository');

async function register(req, res) {
  const { name, email, password, role = 'customer' } = req.body;
  const allowedRoles = ['customer', 'admin'];

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'name, email, dan password wajib diisi' });
  }

  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ message: 'role hanya boleh customer atau admin' });
  }

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    return res.status(409).json({ message: 'Email sudah terdaftar' });
  }

  const userId = await saveUser({
    name,
    email,
    password: hashPassword(password),
    role
  });

  return res.status(201).json({
    message: 'Registrasi berhasil',
    data: {
      id: userId,
      name,
      email,
      role
    }
  });
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'email dan password wajib diisi' });
  }

  const user = await findUserByEmail(email);

  if (!user || !comparePassword(password, user.password)) {
    return res.status(401).json({ message: 'Email atau password salah' });
  }

  return res.json({
    message: 'Login berhasil',
    data: {
      token: createToken(user),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    }
  });
}

module.exports = {
  register,
  login
};
