require('dotenv').config({ quiet: true });

const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const logger = require('./middleware/logger');
const rateLimiter = require('./middleware/rateLimiter');

const app = express();
const port = process.env.GATEWAY_PORT || 3000;
const authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
const catalogServiceUrl = process.env.CATALOG_SERVICE_URL || 'http://localhost:3002';
const orderServiceUrl = process.env.ORDER_SERVICE_URL || 'http://localhost:3003';
const notificationServiceUrl = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3004';

app.use(logger);
app.use(rateLimiter);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API Gateway Sistem Kantin Kampus berjalan'
  });
});

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API Gateway sehat',
    status: 'ok'
  });
});

function createServiceProxy(target, serviceName, pathPrefix) {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: {
      [pathPrefix]: ''
    },
    on: {
      error: (error, req, res) => {
        console.error(`${serviceName} error:`, error.message);

        if (!res.headersSent) {
          res.status(500).json({
            success: false,
            message: `${serviceName} sedang tidak bisa diakses`
          });
        }
      }
    }
  });
}

app.use('/auth', createServiceProxy(authServiceUrl, 'Auth Service', '^/auth'));
app.use('/menus', createServiceProxy(catalogServiceUrl, 'Catalog Service', '^/menus'));
app.use('/orders', createServiceProxy(orderServiceUrl, 'Order Service', '^/orders'));
app.use('/notifications', createServiceProxy(notificationServiceUrl, 'Notification Service', '^/notifications'));

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route tidak ditemukan'
  });
});

app.listen(port, () => {
  console.log(`API Gateway berjalan di port ${port}`);
});
