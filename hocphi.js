// DEDUPE=0 : tắt chống trùng (câu 5)
const { nhan, docJson, ghiJson } = require('./chung');

const DON_GIA = 500000;
const FILE = 'data/hoc_phi.json';
const chongTrung = process.env.DEDUPE !== '0';

nhan('hoc_phi', (t) => {
  const so = docJson(FILE, { daXuLy: [], tong: {} });
  if (chongTrung && so.daXuLy.includes(t.maThongBao)) {
    console.log(`Bỏ qua thông báo trùng ${t.maThongBao}, tổng của SV ${t.maSV} vẫn là ${so.tong[t.maSV]} đ`);
    return;
  }
  so.tong[t.maSV] = (so.tong[t.maSV] || 0) + t.soTinChi * DON_GIA;
  so.daXuLy.push(t.maThongBao);
  ghiJson(FILE, so);
  console.log(`SV ${t.maSV}, môn ${t.maMon}: ${t.soTinChi} tín chỉ x ${DON_GIA} đ. Tổng học phí: ${so.tong[t.maSV]} đ`);
});
