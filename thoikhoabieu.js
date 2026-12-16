const { nhan, docJson, ghiJson } = require('./chung');

const FILE = 'data/thoi_khoa_bieu.json';

nhan('thoi_khoa_bieu', (t) => {
  const tkb = docJson(FILE, {});
  const ds = new Set(tkb[t.maSV]);
  ds.add(t.maMon);
  tkb[t.maSV] = [...ds];
  ghiJson(FILE, tkb);
  console.log(`Thời khóa biểu SV ${t.maSV}: ${tkb[t.maSV].join(', ')}`);
});
