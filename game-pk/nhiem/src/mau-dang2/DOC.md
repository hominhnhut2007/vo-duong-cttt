# Dạng 2 của Nhiệm: mẫu đã duyệt và cách dựng lại mảnh hình trong game

- `f7_thu.png`, `f7_hong.png`: hai dáng, 72x120, giữa hai chân ở cột 36, mặt đất ở hàng 115. `d1.png`: dạng 1 để so.
- Dựng lại: chép cả thư mục ra chỗ tạm, sửa đường dẫn `S` trong `dau.py` và `final7.py`, chạy
  `gcc -O3 -march=native -fopenmp sdf.c -o sdf -lm` rồi `python3 px7.py`.

## Bản 8: màu tươi hơn và hào quang điện cam

- `f8_thu.png`, `f8_hong.png`, `f8_chay.png`: thân không hào quang, 84x120, giữa hai chân ở cột 42, mặt đất ở hàng 115.
- `python3 dien.py <thu|hong|chay>` vẽ 8 khung hào quang `d8_<dáng>_<0-7>.png`; `final8.py <tinh|dong|san>` dựng bảng và ảnh động; `kt8.py` đo chiều cao, độ dài xương, mặt và số 7.

## Bản 9: mảnh thân dùng trong game

Game không dùng ảnh nguyên dáng. `../../dang2.js` ghép thân theo khớp xương từ các mảnh trong `../../rig.js`:

- Bảng `KHUC` (rig.js): `dui`, `ong`, `giay`, `bap`, `cang`, `than`, mỗi khúc 36 khung, khung `i` là góc `i*10`. Số 7 để rời: `so` khi quay phải, `son` (soi gương) khi quay trái.
- `Nl Nr Nf Nb Ng`: chân, tay dáng thủ và bàn chân nhìn thẳng, cắt nguyên từ mẫu bản 8. `Nh`, `Nu`: đầu thường và đầu trúng đòn.
- `atlas0.png`, `sheet0.json`: bảng hình gốc trước khi gói, để giữ các mảnh dạng 1 nguyên từng pixel.

Dựng lại (ở chỗ tạm, đã sửa đường dẫn như trên):

1. `python3 manh9.py <khúc> [danh sách khung]` cho từng khúc (`than` ra luôn `so`, `son`), ra `m9_<khúc>_<i>.npz`.
2. `python3 -W ignore goi9.py <đường dẫn rig.js> <thư mục có atlas0.png và sheet0.json>`: gói lại bảng hình vào rig.js.
3. `python -X utf8 game-pk/dau/build.py` để cập nhật bundle.js.

Mảnh tay trước (`Nf`) không được nới viền khi cắt, nếu không nắm tay sẽ che số 7.
