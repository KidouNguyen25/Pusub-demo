# Thông báo đăng ký môn (RabbitMQ, Node.js)

`dangky.js` gửi thông báo gồm `maThongBao`, `maSV`, `maMon`, `soTinChi` vào exchange fanout `dang_ky_mon`. Mỗi chương trình nhận đọc từ hàng đợi của riêng nó.

## Cách chạy

```
docker run -d --name pusub-rabbit --hostname pusub -p 127.0.0.1:5672:5672 rabbitmq:4-management
npm install
node email.js            # mỗi chương trình nhận chạy ở một cửa sổ riêng
node hocphi.js
node thoikhoabieu.js
node dangky.js SV001 INT3105 3
node dangky.js guilai <maThongBao>
```

Đơn giá em chọn là 500.000 đ một tín chỉ.

## Câu 1. Đăng ký 1 môn thì cả 3 chương trình có nhận được không?

Có. Email, Học phí và Thời khóa biểu đều nhận được thông báo với cùng một mã. Exchange fanout chép thông báo vào mọi hàng đợi đang gắn với nó, mà mỗi chương trình có một hàng đợi. Điều kiện là hàng đợi phải có trước lúc gửi, nghĩa là chương trình nhận đã chạy ít nhất một lần.

![Câu 1](anh/cau1.png)

## Câu 2. Cả 3 chương trình cùng đọc một hàng đợi thì sao?

Mỗi thông báo chỉ tới một chương trình. Em gửi 6 thông báo, mỗi chương trình nhận 2: Email nhận MON1 và MON4, Học phí nhận MON2 và MON5, Thời khóa biểu nhận MON3 và MON6. Lý do là các consumer đọc chung một hàng đợi sẽ tranh nhau thông báo. RabbitMQ chia lần lượt cho từng consumer (round-robin), thông báo đã được ack thì bị xóa khỏi hàng đợi. Muốn chương trình nào cũng nhận đủ thì phải tách hàng đợi.

![Câu 2](anh/cau2.png)

## Câu 3. Tắt Học phí, đăng ký 5 môn rồi bật lại thì có nhận đủ 5 không?

Còn tùy loại hàng đợi.

Với hàng đợi tạm (`TEMP_QUEUE=1`) thì mất cả 5. Hàng đợi bị xóa ngay khi Học phí tắt, ảnh dưới cho thấy danh sách hàng đợi trống, nên exchange không có chỗ nào để giữ thông báo.

![Câu 3, hàng đợi tạm](anh/cau3a_mat_thong_bao.png)

Cách sửa là đặt tên cố định cho hàng đợi và khai báo `durable`, gửi thông báo ở chế độ `persistent`, consumer xử lý xong mới ack. Lúc này 5 thông báo nằm chờ trong `hoc_phi`. Em khởi động lại broker thì chúng vẫn còn, và khi bật lại Học phí nhận đủ 5, tổng 7.500.000 đ.

![Câu 3, hàng đợi durable](anh/cau3b_nhan_du.png)

## Câu 4. Thêm chương trình Thống kê sĩ số thì có phải sửa Đăng ký không?

Không. `thongke.js` chỉ tạo thêm hàng đợi `thong_ke` rồi gắn vào exchange `dang_ky_mon`. Đăng ký chỉ gửi vào exchange và không cần biết có bao nhiêu chương trình đang nhận. Tuy vậy, Thống kê chỉ thấy những thông báo gửi sau khi hàng đợi của nó đã được tạo.

![Câu 4](anh/cau4.png)

## Câu 5. Một thông báo bị gửi 2 lần thì học phí có bị cộng 2 lần không?

Có, nếu không chống trùng. Chạy với `DEDUPE=0`, tổng tăng từ 1.500.000 đ lên 3.000.000 đ, vì RabbitMQ không tự loại thông báo trùng.

![Câu 5, cộng hai lần](anh/cau5a_cong_hai_lan.png)

Cách sửa dựa vào mã riêng của từng thông báo. Học phí lưu các mã đã xử lý cùng tổng tiền trong `data/hoc_phi.json`, gặp lại mã cũ thì bỏ qua nhưng vẫn ack để thông báo rời hàng đợi.

![Câu 5, bỏ qua trùng](anh/cau5b_bo_qua_trung.png)
