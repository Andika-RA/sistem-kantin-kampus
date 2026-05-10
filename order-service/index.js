require('dotenv').config({ quiet: true });

const express = require('express');
const pool = require('./koneksi');
const { kirimOrder } = require('./kirimPesan');
const { cekLogin, cekAdmin, cekCustomer } = require('./middleware/akses');

const app = express();
const port = process.env.ORDER_SERVICE_PORT || 3029;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ service: 'order-service', status: 'ok' });
});

// Customer memilih menu kantin lalu membuat pesanan
app.post('/', cekLogin, cekCustomer, async (req, res) => {
  const { menu_id, quantity } = req.body;

  if (!menu_id || !quantity || quantity <= 0) {
    return res.status(400).json({ message: 'menu_id dan quantity wajib valid' });
  }

  const [menus] = await pool.query('SELECT * FROM menus WHERE id=?', [menu_id]);

  if (menus.length === 0) {
    return res.status(404).json({ message: 'Menu tidak ditemukan' });
  }

  const menu = menus[0];

  if (menu.stock < quantity) {
    return res.status(400).json({ message: 'Stok menu tidak cukup' });
  }

  const total = Number(menu.price) * quantity;

  await pool.query('UPDATE menus SET stock=stock-? WHERE id=?', [quantity, menu_id]);

  const [result] = await pool.query(
    'INSERT INTO orders (user_id, menu_id, quantity, total_price) VALUES (?, ?, ?, ?)',
    [req.user.id, menu_id, quantity, total]
  );

  const order = {
    id: result.insertId,
    user_id: req.user.id,
    customer_name: req.user.name,
    menu_id,
    menu_name: menu.name,
    quantity,
    total_price: total,
    status: 'pending'
  };

  try {
    await kirimOrder(order);
  } catch (error) {
    console.log('Pesan RabbitMQ gagal dikirim:', error.message);
  }

  res.status(201).json({
    message: 'Order berhasil dibuat',
    data: order
  });
});

// Riwayat pesanan customer
app.get('/my', cekLogin, cekCustomer, async (req, res) => {
  const [orders] = await pool.query(
    `SELECT orders.id, menus.name AS menu_name, orders.quantity,
            orders.total_price, orders.status, orders.created_at
     FROM orders
     JOIN menus ON menus.id = orders.menu_id
     WHERE orders.user_id=?
     ORDER BY orders.id DESC`,
    [req.user.id]
  );

  res.json({ data: orders });
});

// Admin melihat antrean pesanan
app.get('/', cekLogin, cekAdmin, async (req, res) => {
  const [orders] = await pool.query(
    `SELECT orders.id, users.name AS customer_name, menus.name AS menu_name,
            orders.quantity, orders.total_price, orders.status, orders.created_at
     FROM orders
     JOIN users ON users.id = orders.user_id
     JOIN menus ON menus.id = orders.menu_id
     ORDER BY orders.id DESC`
  );

  res.json({ data: orders });
});

// Admin mengganti status pesanan
app.patch('/:id/status', cekLogin, cekAdmin, async (req, res) => {
  const statusList = ['pending', 'diproses', 'selesai', 'dibatalkan'];

  if (!statusList.includes(req.body.status)) {
    return res.status(400).json({ message: 'Status tidak valid' });
  }

  const [result] = await pool.query(
    'UPDATE orders SET status=? WHERE id=?',
    [req.body.status, req.params.id]
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: 'Order tidak ditemukan' });
  }

  res.json({ message: 'Status order berhasil diubah' });
});

app.listen(port, () => {
  console.log('Order service jalan di port', port);
});
