require('dotenv').config({ quiet: true });

const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const port = process.env.GATEWAY_PORT || 3026;

const authUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3027';
const menuUrl = process.env.CATALOG_SERVICE_URL || 'http://localhost:3028';
const orderUrl = process.env.ORDER_SERVICE_URL || 'http://localhost:3029';

app.use((req, res, next) => {
  console.log('request masuk:', req.method, req.originalUrl);
  next();
});

app.get('/', (req, res) => {
  res.json({
    message: 'Gateway kantin kampus aktif',
    service: 'api-gateway'
  });
});

app.get('/health', (req, res) => {
  res.json({ message: 'gateway aman' });
});

app.use('/auth', createProxyMiddleware({
  target: authUrl,
  changeOrigin: true,
  pathRewrite: { '^/auth': '' }
}));

app.use('/menus', createProxyMiddleware({
  target: menuUrl,
  changeOrigin: true,
  pathRewrite: { '^/menus': '' }
}));

app.use('/orders', createProxyMiddleware({
  target: orderUrl,
  changeOrigin: true,
  pathRewrite: { '^/orders': '' }
}));

app.use((req, res) => {
  res.status(404).json({ message: 'Alamat API tidak ada' });
});

app.listen(port, () => {
  console.log('Gateway kantin jalan di port', port);
});
