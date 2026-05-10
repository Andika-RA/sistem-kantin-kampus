require('dotenv').config({ quiet: true });

const express = require('express');
const authRoutes = require('./routes/authRoutes');

const app = express();
const port = process.env.AUTH_SERVICE_PORT || 3001;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ service: 'auth-service', status: 'ok' });
});

app.use('/', authRoutes);

app.use((error, req, res, next) => {
  console.error('[auth-service]', error.message);
  res.status(500).json({ message: 'Terjadi error pada auth-service' });
});

app.listen(port, () => {
  console.log(`Auth service jalan di port ${port}`);
});
