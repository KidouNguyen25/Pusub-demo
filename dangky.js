// Đăng ký:   node dangky.js <maSV> <maMon> <soTinChi>
// Gửi lại:   node dangky.js guilai <maThongBao>
const { randomUUID } = require('crypto');
const { EXCHANGE, ketNoi, docJson, ghiJson } = require('./chung');

const FILE = 'data/da_gui.json';

async function main() {
  const [a, b, c] = process.argv.slice(2);
  const daGui = docJson(FILE, []);
  let thongBao;

  if (a === 'guilai') {
    thongBao = daGui.find((t) => t.maThongBao === b);
    if (!thongBao) throw new Error(`Không tìm thấy thông báo ${b}`);
  } else {
    if (!a || !b || !(Number(c) > 0)) {
      throw new Error('Cách dùng: node dangky.js <maSV> <maMon> <soTinChi> | guilai <maThongBao>');
    }
    thongBao = { maThongBao: randomUUID(), maSV: a, maMon: b, soTinChi: Number(c) };
    ghiJson(FILE, [...daGui, thongBao]);
  }

  const { conn, ch } = await ketNoi();
  ch.publish(EXCHANGE, '', Buffer.from(JSON.stringify(thongBao)), { persistent: true });
  await ch.waitForConfirms();
  console.log('Đã gửi:', JSON.stringify(thongBao));
  await conn.close();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
