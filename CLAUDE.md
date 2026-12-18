# Quy tắc của project

## Nét nhân vật game đối kháng (game-pk/)

Mọi nhân vật, kể cả nhân vật mới và thú đi kèm, phải cùng nét với **Duy Khương** (`game-pk/duy-khuong/atlas.png`). Không dùng nét khác.

- Pixel art, vẽ tỉ lệ 1:1 trên sân 800×450 (không vẽ nửa cỡ rồi phóng to), cao khoảng 190 px, đầu khoảng 54×50 px.
- Dựng đầu, thân, tay, chân từ mảnh của Duy Khương rồi đổi tóc, da, đồ, phụ kiện. Mẫu: `game-pk/minh-nhut/build_parts.py`, `game-pk/nhat-minh/build_parts.py`.
- Đổ bóng nhiều sắc độ, có nếp áo và khối cơ, viền tối mảnh. Không tô phẳng, không đầu chibi, không mắt to kiểu anime.
- Ảnh mẫu người thật chỉ dùng để lấy đặc điểm (tóc, kính, đồ), không đổi nét vẽ theo ảnh.
- Làm xong phải đặt cạnh Duy Khương trong sân đấu để so trước khi báo xong, rồi chạy `python -X utf8 game-pk/dau/build.py`.

### Đầu, cổ, mặt (mọi nhân vật mới)

- Cấu trúc đầu–cổ giống hệt Duy Khương: đầu đặt đúng điểm neo của Khương (cao hơn hông 62 px, xem `drawBody`), cằm chồng lên cổ áo, cổ ngắn.
- Cổ lấy từ điểm da phía trên thân của Khương rồi đổi màu da (mẫu `khuong_neck` trong `game-pk/minh-nhut/build_parts.py`). Không vẽ thêm đoạn cổ rời, không nhấc đầu lên để lộ cổ.
- Mặt cân đối như Khương bỏ kính: không hốc má (không kẻ vệt bóng chéo), không phính, đường hàm rõ, cằm gọn.
- Phóng to đầu để soi trước khi đưa vào game.

### Thân và quần áo

- Vẽ lại thân sạch khi đổi đồ, không nhuộm chồng lên áo in hình của Khương (dễ sót mảng chữ nhật trước ngực, quai balo).
- Quần dài phải liền một ống từ hông tới giày, có nếp gối và lai; không để trông như quần short mặc ngoài legging.
- Đồ tối màu cần đủ sắc độ sáng để thấy khối trên nền đêm.

### Một nét vẽ duy nhất, không có ngoại lệ (quyết định của chủ dự án, 2026-12-18)

Nhân vật mới đang nhìn quá giống nhau và lệch nét. Mọi nhân vật, kể cả Minh Nhựt (bỏ ngoại lệ style Bleach vs Naruto cũ), phải cùng một nét vẽ: nét của Duy Khương. Cùng tỉ lệ thân, cùng cỡ đầu, cùng cách đổ bóng cel nhiều sắc độ, cùng độ dày viền, cùng độ dày chân tay.

- Các nhân vật chỉ được khác nhau ở: kiểu tóc, màu da, quần áo, phụ kiện, bảng màu, vũ khí/chiêu thức và dáng chiêu. Không khác nhau ở nét vẽ, tỉ lệ cơ thể hay mức chi tiết.
- Không dùng style anime, chibi, đầu nhỏ, nét mềm hay tô phẳng cho bất kỳ nhân vật nào. Khi vẽ mới hoặc sửa nhân vật, đặt cạnh Khương trong sân đấu: nếu nhìn như hai game khác nhau thì phải vẽ lại.
- Cần phân biệt nhân vật bằng nhận diện riêng (tóc, kính, áo, màu chủ đạo, vật cầm) chứ không bằng đổi cách vẽ, và không để hai nhân vật dùng cùng một dáng người/bộ đồ/bảng màu.
- Quy tắc này thay cho các quy chuẩn canvas 96×128 trong `character_brief_pixel.md` khi hai bên mâu thuẫn.
- Dáng đứng yên riêng của Minh Nhựt: dạng 1 đứng tấn, tay trước cầm xích chờ sẵn, tay sau hạ bên hông; dạng 2 lơ lửng thoải mái (ngả nhẹ, một gối co, tay buông). Không giơ hai tay lên trước ngực (tay áo xòe như cánh).

### Dáng đứng và tỉ lệ

- Dáng mặc định giống Duy Khương: hai chân dạng rộng, gối hơi gập (khoảng `tL -40, kL 6, tR 42, kR 24`), thân hơi nghiêng ra trước, tay gập gần người. Không đứng thẳng đơ, không để tay khoanh trước ngực khi đứng yên.
- Chiều cao khoảng 185–200 px; chân tay dày như Khương, không thanh mảnh như que.
- Ống quần dài phải liền một khối từ hông tới giày. Nếu build lại atlas của Diệp Thác thì cần `pip install pillow`.

### Tay, chân, thân phải liền nhau (bắt buộc với mọi nhân vật)

- Vai nối thân, khuỷu nối cẳng tay, hông nối đùi, gối nối ống chân: ở mọi dáng (kể cả gập tay mạnh, thủ, đá, ngã) không được để hở hay lơ lửng giữa các mảnh.
- Mảnh ghép bằng cách xoay quanh khớp thì phải lót thêm một ống vải/da nối vai–khuỷu–cổ tay dưới các mảnh (mẫu `bridge()` trong `game-pk/duy-khuong/rig.js` và `limb()` trong `game-pk/minh-nhut/rig.js`).
- Tay sau gập ra trước ngực thì vẽ đè lên thân để luôn thấy đủ hai tay.
- Soi bằng ảnh phóng 3 lần ở các dáng thủ, đấm, đá trước khi báo xong. Minh Nhựt không đeo balo.
