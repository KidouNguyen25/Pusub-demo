// Câu 4: chương trình thêm sau, không sửa dangky.js
const { nhan, docJson, ghiJson } = require('./chung');

const FILE = 'data/si_so.json';

nhan('thong_ke', (t) => {
  const lop = docJson(FILE, {});
  lop[t.maMon] = [...new Set([...(lop[t.maMon] || []), t.maSV])];
  ghiJson(FILE, lop);
  console.log('Sĩ số:', Object.entries(lop).map(([mon, sv]) => `${mon}=${sv.length}`).join(', '));
});
