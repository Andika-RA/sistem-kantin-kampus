require('dotenv').config({ quiet: true });

const express = require('express');
const notificationRoutes = require('./routes/notificationRoutes');
const { startOrderEventConsumer } = require('./orderEventConsumer');

const app = express();
const port = process.env.NOTIFICATION_SERVICE_PORT || 3004;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ service: 'notification-service', status: 'ok' });
});

app.use('/', notificationRoutes);

app.use((error, req, res, next) => {
  console.error('[notification-service]', error.message);
  res.status(500).json({ message: 'Terjadi error pada notification-service' });
});

app.listen(port, () => {
  console.log(`Notification service jalan di port ${port}`);
});

startOrderEventConsumer().catch((error) => {
  console.error('[notification-service] RabbitMQ belum siap:', error.message);
});
