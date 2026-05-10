require('dotenv').config({ quiet: true });

const amqp = require('amqplib');

const rabbitUrl = process.env.RABBITMQ_URL || 'amqp://localhost';
const namaAntrian = process.env.ORDER_QUEUE || 'kantin.order.baru';

function rupiah(angka) {
  return `Rp ${Number(angka).toLocaleString('id-ID')}`;
}

function tulisLog(order) {
  const waktu = new Date().toLocaleTimeString('id-ID');

  console.log(`[${waktu}] Order kantin #${order.id} masuk`);
  console.log(`${order.customer_name} pesan ${order.quantity}x ${order.menu_name} (${rupiah(order.total_price)})`);
}

async function jalan() {
  const koneksi = await amqp.connect(rabbitUrl);
  const channel = await koneksi.createChannel();

  await channel.assertQueue(namaAntrian, { durable: true });
  console.log(`Notification service siap membaca antrian: ${namaAntrian}`);

  channel.consume(namaAntrian, (pesan) => {
    if (!pesan) return;

    const order = JSON.parse(pesan.content.toString());
    tulisLog(order);
    channel.ack(pesan);
  });
}

jalan().catch((error) => {
  console.log('Notification service belum bisa jalan:', error.message);
});
