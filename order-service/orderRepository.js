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

async function createOrderWithStockUpdate(user, menuId, quantity) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    const [menus] = await connection.execute(
      'SELECT * FROM menus WHERE id = ? AND is_available = 1 FOR UPDATE',
      [menuId]
    );
    const menu = menus[0];

    if (!menu) {
      const error = new Error('Menu tidak ditemukan atau sedang tidak tersedia');
      error.statusCode = 404;
      throw error;
    }

    if (menu.stock < quantity) {
      const error = new Error('Stock menu tidak cukup');
      error.statusCode = 400;
      throw error;
    }

    const totalPrice = Number(menu.price) * quantity;

    await connection.execute(
      'UPDATE menus SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [quantity, menuId]
    );

    const [orderResult] = await connection.execute(
      `INSERT INTO orders (user_id, menu_id, quantity, total_price, status)
       VALUES (?, ?, ?, ?, 'pending')`,
      [user.id, menuId, quantity, totalPrice]
    );

    await connection.commit();

    const order = {
      id: orderResult.insertId,
      user_id: user.id,
      customer_name: user.name,
      menu_id: menuId,
      menu_name: menu.name,
      quantity,
      total_price: totalPrice,
      status: 'pending'
    };

    return order;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function getCustomerOrders(userId) {
  const [orders] = await pool.execute(
    `SELECT orders.id, menus.name AS menu_name, orders.quantity, orders.total_price,
            orders.status, orders.created_at
     FROM orders
     JOIN menus ON menus.id = orders.menu_id
     WHERE orders.user_id = ?
     ORDER BY orders.id DESC`,
    [userId]
  );
  return orders;
}

async function getAllOrders() {
  const [orders] = await pool.execute(
    `SELECT orders.id, users.name AS customer_name, menus.name AS menu_name,
            orders.quantity, orders.total_price, orders.status, orders.created_at
     FROM orders
     JOIN users ON users.id = orders.user_id
     JOIN menus ON menus.id = orders.menu_id
     ORDER BY orders.id DESC`
  );
  return orders;
}

async function updateOrderStatus(orderId, status) {
  const [result] = await pool.execute(
    'UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, orderId]
  );
  return result;
}

module.exports = {
  createOrderWithStockUpdate,
  getCustomerOrders,
  getAllOrders,
  updateOrderStatus
};
