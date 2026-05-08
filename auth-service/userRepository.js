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

async function findUserByEmail(email) {
  const [users] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
  return users[0];
}

async function saveUser(user) {
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [user.name, user.email, user.password, user.role]
  );

  return result.insertId;
}

module.exports = {
  findUserByEmail,
  saveUser
};
