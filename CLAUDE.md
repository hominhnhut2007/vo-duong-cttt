# Quy tắc của project

## Nhân vật game đối kháng (game-pk/)

Mỗi nhân vật được vẽ theo ý chủ dự án cho từng người; không bắt buộc phải cùng nét hay cùng tỉ lệ với Duy Khương (quyết định của chủ dự án, 2026-12-19).

- Làm xong phải đặt cạnh một nhân vật khác trong sân đấu để soi, rồi chạy `python -X utf8 game-pk/dau/build.py`.
- Nếu build lại atlas của Diệp Thác thì cần `pip install pillow`.

### Đầu, cổ, mặt

- Cổ ngắn, cằm chồng lên cổ áo; không vẽ thêm đoạn cổ rời, không nhấc đầu lên để lộ cổ.
- Mặt không hốc má (không kẻ vệt bóng chéo), không phính, đường hàm rõ, cằm gọn.
- Phóng to đầu để soi trước khi đưa vào game.

### Thân và quần áo

- Khi đổi đồ thì vẽ lại thân cho sạch, không nhuộm chồng lên áo có hình in của nhân vật khác (dễ sót mảng chữ nhật trước ngực, quai balo).
- Quần dài phải liền một ống từ hông tới giày, có nếp gối và lai; không để trông như quần short mặc ngoài legging.
- Đồ tối màu cần đủ sắc độ sáng để thấy khối trên nền đêm.

### Tay, chân, thân phải liền nhau (bắt buộc với mọi nhân vật)

- Vai nối thân, khuỷu nối cẳng tay, hông nối đùi, gối nối ống chân: ở mọi dáng (kể cả gập tay mạnh, thủ, đá, ngã) không được để hở hay lơ lửng giữa các mảnh.
- Mảnh ghép bằng cách xoay quanh khớp thì phải lót thêm một ống vải/da nối vai–khuỷu–cổ tay dưới các mảnh (mẫu `bridge()` trong `game-pk/duy-khuong/rig.js` và `limb()` trong `game-pk/minh-nhut/rig.js`).
- Tay sau gập ra trước ngực thì vẽ đè lên thân để luôn thấy đủ hai tay.
- Soi bằng ảnh phóng 3 lần ở các dáng thủ, đấm, đá trước khi báo xong.

### Minh Nhựt

- Không đeo balo.
- Dáng đứng yên: dạng 1 đứng tấn, tay trước cầm xích chờ sẵn, tay sau hạ bên hông; dạng 2 lơ lửng thoải mái (ngả nhẹ, một gối co, tay buông). Không giơ hai tay lên trước ngực (tay áo xòe như cánh).
