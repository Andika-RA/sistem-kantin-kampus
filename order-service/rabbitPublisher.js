const amqp = require('amqplib');

const rabbitmqUrl = process.env.RABBITMQ_URL || 'amqp://localhost';
const orderQueue = process.env.ORDER_QUEUE || 'order.created';

async function publishNewOrder(order) {
  const connection = await amqp.connect(rabbitmqUrl);
  const channel = await connection.createChannel();
  const event = {
    event: 'order.created',
    order_id: order.id,
    user_id: order.user_id,
    customer_name: order.customer_name,
    menu_name: order.menu_name,
    quantity: order.quantity,
    total_price: order.total_price,
    created_at: new Date().toISOString()
  };

  await channel.assertQueue(orderQueue, { durable: true });
  channel.sendToQueue(orderQueue, Buffer.from(JSON.stringify(event)), { persistent: true });

  setTimeout(() => {
    connection.close();
  }, 500);
}

module.exports = {
  publishNewOrder
};
