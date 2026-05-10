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

async function getMenus() {
  const [menus] = await pool.execute(
    'SELECT id, name, price, stock, is_available, created_at, updated_at FROM menus ORDER BY id DESC'
  );
  return menus;
}

async function saveMenu(menu) {
  const [result] = await pool.execute(
    'INSERT INTO menus (name, price, stock) VALUES (?, ?, ?)',
    [menu.name, menu.price, menu.stock]
  );

  return result.insertId;
}

async function updateMenu(id, menu) {
  const [result] = await pool.execute(
    `UPDATE menus
     SET name = ?, price = ?, stock = ?, is_available = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [menu.name, menu.price, menu.stock, menu.is_available, id]
  );

  return result;
}

async function deleteMenu(id) {
  const [result] = await pool.execute('DELETE FROM menus WHERE id = ?', [id]);
  return result;
}

module.exports = {
  getMenus,
  saveMenu,
  updateMenu,
  deleteMenu
};
