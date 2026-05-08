const amqp = require('amqplib');
const { saveOrderNotification } = require('./notificationRepository');

const rabbitmqUrl = process.env.RABBITMQ_URL || 'amqp://localhost';
const orderQueue = process.env.ORDER_QUEUE || 'order.created';
const failedQueue = process.env.FAILED_QUEUE || 'order.failed';

async function startOrderEventConsumer() {
  const connection = await amqp.connect(rabbitmqUrl);
  const channel = await connection.createChannel();

  await channel.assertQueue(orderQueue, { durable: true });
  await channel.assertQueue(failedQueue, { durable: true });
  await channel.prefetch(1);

  console.log(`[notification-service] menunggu event dari queue ${orderQueue}`);

  channel.consume(orderQueue, async (msg) => {
    if (!msg) {
      return;
    }

    try {
      const event = JSON.parse(msg.content.toString());
      const message = await saveOrderNotification(event);
      console.log('[notification-service] notifikasi disimpan:', message);
      channel.ack(msg);
    } catch (error) {
      console.error('[notification-service] gagal proses event:', error.message);

      try {
        channel.sendToQueue(failedQueue, Buffer.from(JSON.stringify({
          error: error.message,
          payload: msg.content.toString(),
          failed_at: new Date().toISOString()
        })), { persistent: true });
      } catch (publishError) {
        console.error('[notification-service] gagal kirim failed event:', publishError.message);
      }

      channel.ack(msg);
    }
  });
}

module.exports = {
  startOrderEventConsumer
};
