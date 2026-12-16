const { nhan } = require('./chung');

nhan('email', (t) => {
  console.log(`Đã gửi email cho SV ${t.maSV}: đăng ký môn ${t.maMon} (thông báo ${t.maThongBao})`);
});
