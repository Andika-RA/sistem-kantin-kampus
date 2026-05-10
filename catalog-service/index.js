require('dotenv').config({ quiet: true });

const express = require('express');
const pool = require('./koneksi');
const { cekLogin, cekAdmin } = require('./middleware/akses');

const app = express();
const port = process.env.CATALOG_SERVICE_PORT || 3028;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ service: 'catalog-service', status: 'ok' });
});

// Daftar menu yang bisa dipesan
app.get('/', cekLogin, async (req, res) => {
  const [menus] = await pool.query('SELECT * FROM menus ORDER BY id DESC');
  res.json({ data: menus });
});

// Admin menambah menu kantin
app.post('/', cekLogin, cekAdmin, async (req, res) => {
  const { name, price, stock } = req.body;

  if (!name || price <= 0 || stock < 0) {
    return res.status(400).json({ message: 'name, price, stock wajib valid' });
  }

  const [result] = await pool.query(
    'INSERT INTO menus (name, price, stock) VALUES (?, ?, ?)',
    [name, price, stock]
  );

  res.status(201).json({
    message: 'Menu berhasil ditambah',
    data: { id: result.insertId, name, price, stock }
  });
});

// Admin mengubah data menu
app.put('/:id', cekLogin, cekAdmin, async (req, res) => {
  const { name, price, stock } = req.body;

  if (!name || price <= 0 || stock < 0) {
    return res.status(400).json({ message: 'name, price, stock wajib valid' });
  }

  const [result] = await pool.query(
    'UPDATE menus SET name=?, price=?, stock=? WHERE id=?',
    [name, price, stock, req.params.id]
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: 'Menu tidak ditemukan' });
  }

  res.json({ message: 'Menu berhasil diubah' });
});

// Admin menghapus menu
app.delete('/:id', cekLogin, cekAdmin, async (req, res) => {
  const [result] = await pool.query('DELETE FROM menus WHERE id=?', [req.params.id]);

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: 'Menu tidak ditemukan' });
  }

  res.json({ message: 'Menu berhasil dihapus' });
});

app.listen(port, () => {
  console.log('Catalog service jalan di port', port);
});
