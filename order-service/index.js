require('dotenv').config({ quiet: true });

const express = require('express');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const port = process.env.ORDER_SERVICE_PORT || 3003;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ service: 'order-service', status: 'ok' });
});

app.use('/', orderRoutes);

app.use((error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  console.error('[order-service]', error.message);
  res.status(statusCode).json({ message: error.message || 'Terjadi error pada order-service' });
});

app.listen(port, () => {
  console.log(`Order service jalan di port ${port}`);
});
