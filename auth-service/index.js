require('dotenv').config({ quiet: true });

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./koneksi');

const app = express();
const port = process.env.AUTH_SERVICE_PORT || 3027;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ service: 'auth-service', status: 'ok' });
});

// Daftar akun kantin
app.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'name, email, password wajib diisi' });
  }

  const [cekUser] = await pool.query('SELECT id FROM users WHERE email=?', [email]);

  if (cekUser.length > 0) {
    return res.status(409).json({ message: 'Email sudah terdaftar' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const userRole = role === 'admin' ? 'admin' : 'customer';
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name, email, passwordHash, userRole]
  );

  res.status(201).json({
    message: 'Registrasi berhasil',
    data: { id: result.insertId, name, email, role: userRole }
  });
});

// Masuk dan ambil token
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'email dan password wajib diisi' });
  }

  const [users] = await pool.query('SELECT * FROM users WHERE email=?', [email]);

  if (users.length === 0) {
    return res.status(401).json({ message: 'Email atau password salah' });
  }

  const user = users[0];
  const cocok = await bcrypt.compare(password, user.password);

  if (!cocok) {
    return res.status(401).json({ message: 'Email atau password salah' });
  }

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'rahasia_kantin_kampus',
    { expiresIn: '24h' }
  );

  res.json({
    message: 'Login berhasil',
    data: { token }
  });
});

app.listen(port, () => {
  console.log('Auth service jalan di port', port);
});
