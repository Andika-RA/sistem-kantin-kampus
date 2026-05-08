const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sistem_kantin_kampus',
  waitForConnections: true,
  connectionLimit: 10
});

async function getNotifications() {
  const [notifications] = await pool.execute(
    `SELECT id, order_id, user_id, message, status, created_at
     FROM notifications
     ORDER BY id DESC`
  );
  return notifications;
}

async function saveOrderNotification(event) {
  const message = `Order #${event.order_id} dari ${event.customer_name} masuk: ${event.quantity} ${event.menu_name}`;

  await pool.execute(
    `INSERT INTO notifications (order_id, user_id, message, status, raw_event)
     VALUES (?, ?, ?, 'success', ?)`,
    [event.order_id, event.user_id, message, JSON.stringify(event)]
  );

  return message;
}

module.exports = {
  getNotifications,
  saveOrderNotification
};
