const amqp = require('amqplib');

async function kirimOrder(order) {
  const conn = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
  const ch = await conn.createChannel();
  const queue = process.env.ORDER_QUEUE || 'kantin.order.baru';

  await ch.assertQueue(queue, { durable: true });
  ch.sendToQueue(queue, Buffer.from(JSON.stringify(order)), { persistent: true });

  setTimeout(() => conn.close(), 300);
}

module.exports = { kirimOrder };
