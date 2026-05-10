# Sistem Kantin Kampus

Project ini adalah backend sederhana untuk pemesanan menu kantin. Sistem dibuat dengan beberapa service kecil:

- API Gateway sebagai pintu masuk request
- Auth Service untuk register, login, dan JWT
- Catalog Service untuk data menu kantin
- Order Service untuk pemesanan menu
- Notification Service untuk menerima pesan RabbitMQ saat order dibuat

## Port Service

| Service | Port | Keterangan |
| --- | --- | --- |
| API Gateway | 3026 | pintu utama API |
| Auth Service | 3027 | register dan login |
| Catalog Service | 3028 | data menu |
| Order Service | 3029 | order menu |
| Notification Service | - | worker RabbitMQ, tidak punya endpoint |

Base URL utama:

```text
http://localhost:3026
```

## Teknologi

- Node.js
- Express
- MySQL
- JWT
- RabbitMQ

## Persiapan Database

Pastikan MySQL dari XAMPP sudah jalan, lalu import schema:

```bash
mysql -u root < database/schema.sql
```

Database yang dibuat:

- `users`
- `menus`
- `orders`

## Menjalankan RabbitMQ

Buka terminal sebagai Administrator:

```bash
net start RabbitMQ
```

Untuk cek:

```bash
sc query RabbitMQ
```

## Install Dependency

Jalankan dari folder project:

```bash
npm install
```

## Menjalankan Service

Buka beberapa terminal, lalu jalankan:

```bash
npm run auth
npm run catalog
npm run order
npm run notification
npm run gateway
```

Kalau notification service sudah jalan, terminal akan menampilkan:

```text
Notification service siap membaca antrian: kantin.order.baru
```

## Endpoint

Semua endpoint utama diakses lewat API Gateway.

| Method | Endpoint | Auth | Keterangan |
| --- | --- | --- | --- |
| GET | `/health` | - | cek gateway |
| POST | `/auth/register` | - | daftar akun |
| POST | `/auth/login` | - | login dan mendapatkan token |
| GET | `/menus` | Bearer token | melihat daftar menu |
| POST | `/menus` | Admin | menambah menu |
| PUT | `/menus/:id` | Admin | mengubah menu |
| DELETE | `/menus/:id` | Admin | menghapus menu yang belum pernah dipesan |
| POST | `/orders` | Customer | membuat order |
| GET | `/orders/my` | Customer | melihat order milik customer |
| GET | `/orders` | Admin | melihat semua order |
| PATCH | `/orders/:id/status` | Admin | mengubah status order |

## Contoh Request

Register admin:

```json
{
  "name": "Admin Kantin",
  "email": "admin@kantin.com",
  "password": "123456",
  "role": "admin"
}
```

Login:

```json
{
  "email": "admin@kantin.com",
  "password": "123456"
}
```

Setelah login, token dikirim lewat header:

```text
Authorization: Bearer TOKEN_DARI_LOGIN
```

Tambah menu:

```json
{
  "name": "Mie Ayam",
  "price": 12000,
  "stock": 10
}
```

Buat order:

```json
{
  "menu_id": 1,
  "quantity": 2
}
```

Saat order berhasil dibuat, order service menyimpan data ke MySQL dan mengirim pesan ke RabbitMQ. Notification service lalu menerima pesan tersebut dan menampilkan log di terminal.

## Alur Singkat Sistem

1. User register dan login lewat Auth Service.
2. Login menghasilkan JWT.
3. Token dikirim melalui header `Authorization`.
4. Customer melihat menu dan membuat order.
5. Order disimpan ke database MySQL.
6. Order Service mengirim pesan ke RabbitMQ.
7. Notification Service menerima pesan dan menampilkan notifikasi di terminal.

## Menjalankan di Server dengan PM2

Jika sudah berada di server dan dependency sudah di-install:

```bash
pm2 start auth-service/index.js --name kantin-auth
pm2 start catalog-service/index.js --name kantin-catalog
pm2 start order-service/index.js --name kantin-order
pm2 start notification-service/notif.js --name kantin-notif
pm2 start api-gateway/index.js --name kantin-gateway
```

Cek proses:

```bash
pm2 list
```

Melihat log:

```bash
pm2 logs
```

## Catatan Pengujian

Notification service tidak punya endpoint karena tugasnya hanya membaca pesan dari RabbitMQ. Bukti service ini berjalan dilihat dari log terminal saat ada order baru.
