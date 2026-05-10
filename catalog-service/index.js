require('dotenv').config({ quiet: true });

const express = require('express');
const menuRoutes = require('./routes/menuRoutes');

const app = express();
const port = process.env.CATALOG_SERVICE_PORT || 3002;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ service: 'catalog-service', status: 'ok' });
});

app.use('/', menuRoutes);

app.use((error, req, res, next) => {
  console.error('[catalog-service]', error.message);
  res.status(500).json({ message: 'Terjadi error pada catalog-service' });
});

app.listen(port, () => {
  console.log(`Catalog service jalan di port ${port}`);
});
