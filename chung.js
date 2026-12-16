const fs = require('fs');
const amqp = require('amqplib');

const URL = process.env.AMQP_URL || 'amqp://localhost';
const EXCHANGE = 'dang_ky_mon';

async function ketNoi() {
  const conn = await amqp.connect(URL);
  const ch = await conn.createConfirmChannel();
  await ch.assertExchange(EXCHANGE, 'fanout', { durable: true });
  return { conn, ch };
}

// QUEUE=ten  : dùng chung một hàng đợi (câu 2)
// TEMP_QUEUE=1 : hàng đợi tạm, mất khi chương trình tắt (câu 3)
async function nhan(tenQueue, xuLy) {
  const { ch } = await ketNoi();
  const tam = process.env.TEMP_QUEUE === '1';
  const queue = process.env.QUEUE || (tam ? `${tenQueue}_tam` : tenQueue);
  await ch.assertQueue(queue, tam ? { exclusive: true } : { durable: true });
  await ch.bindQueue(queue, EXCHANGE, '');
  await ch.prefetch(1);
  console.log(`Đang chờ thông báo trên hàng đợi "${queue}"`);
  await ch.consume(queue, (msg) => {
    xuLy(JSON.parse(msg.content.toString()));
    ch.ack(msg);
  });
}

function docJson(file, macDinh) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : macDinh;
}

function ghiJson(file, duLieu) {
  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync(file, JSON.stringify(duLieu, null, 2));
}

module.exports = { EXCHANGE, ketNoi, nhan, docJson, ghiJson };
