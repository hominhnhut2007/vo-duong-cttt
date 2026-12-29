/* Tên chiêu, số vạch và combo dễ của từng tướng, mỗi dạng một dòng: t theo thứ tự HUONGDAN.PHIM ("tên|số vạch", trống: phím đó không có chiêu riêng), c: combo đã bấm thử.
 * Sinh tự động, đừng sửa tay: chạy huong-dan.test.js rồi chép window.TEN_MOI vào đây. */
window.TENCHIEU = {
  khuong: [
    {"t":["Trảm","","Tảo","Giáng","Khí","Long","Thiểm","Phi Nguyệt","Kiếm|1","Vạn Kiếm Quy Tông|3","Không|2","Thiên Kiếm Giáng|1"],"c":["J J J"]},
    {"t":["Trảm","Tay Quỷ","Tảo","Song Quyền","Quỷ Trảo","Ngục Thủ","Hoán Ảnh","Quỷ Luân","Khai Thiên|1","Thiên Thủ|1","Tủ Đồ|3","Diệt Thế|1"],"c":["J J J J S+U","J J J J W+I"]}],
  thac: [
    {"t":["Quát: ra lệnh","","Quét Dép","Quát Từ Trên Trời","Gọi Xe Chữ V","Đỗ Xe Từ Trên Trời","Trạm Sạc","Mô Tô Rơi","Đoàn Xe Chữ V|1","Sập Bãi Xe|3","Chu Đít: Bắn Áp Xê|1","Cưỡi Xe Đáp Đất|1"],"c":["U S+J"]},
    {"t":["Vây Cắt","Cá Con Đớp","Quét Đáy","Lao Đáy","Xe Im Lặng","Vọt Nước","Lặn","Vây Nước","Nhát Cắt Không Tiếng|1","Hố Nước Xoáy|1","Thủy Quái Xuất Bến|3","Thác Đổ|1"],"c":["J J J W+U"]},
    {"t":["Trường Đao Nemesis","Khiên Bão Tố","Rìu Băng Phản Đòn","Cưa Xích Giáng Thiên","Súng Plasma","Vuốt Sét","Hàm Kẹp Xích","Lôi Đạn Trút","Chiến Kỳ Hoàng Đế|1","Pháo Quỹ Đạo|1","Vì Bác Vượng|3","Phán Quyết|1"],"c":["J J J J U"]}],
  nhut: [
    {"t":["Móc Phải","","Quét Xích","Cước Không","Móc Xích","Lốc Trời","Đu Xích","Phi Xích","Xích Phán Xét|1","Tứ Xích Phong Ấn|3","Loạn Xích|1","Chùy Rơi|1"],"c":["J J W+U U S+U"]},
    {"t":["Phách Chưởng","","Tảo Đường Thoái","Phi Cước","Luân Tiên","Long Luân Pháo","Luân Thuẫn","Song Luân Phi Hạ","Long Khí Đối Chưởng|1","Luân Từ Trường|1","Khai Giới: Thập Luân|3","Thiên Luân Giáng|1"],"c":["J J J W+U S+J","J J J W+U I"]}],
  long: [
    {"t":["Điểm Côn","","Quét Đất","Không Côn","Phi Côn","Thăng Long","Long Tiên","Mặc Long Phi Hạ","Nhất Thiểm Cửu Long|1","Mặc Long Xuyên Sân|3","Điểm Nhãn|1","Khai Sơn Côn|1"],"c":["J J U","S+I S+J"]},
    {"t":["Trảo Xé","","Trảo Quét","Trảo Bổ","Quần Long Xuất Uyên","Hư Trụ Khai Thiên","Kính Hư Không","Tinh Vĩ Tam Trảm","Hắc Động|1","Hư Không Thủ|1","Vạn Long Quy Nhất|3","Liên Khe Trảm|1"],"c":["J J U"]}],
  rage: [
    {"t":["Chọc Vai","","Lướt Dép Quét","Dép Từ Trên Trời","Nhấp Nhả Cửa Cái","Đẩy Kính Lóe Sáng","Chạy Vòng Tròn & Phủi Bụi","Dép Bay","Cấu Rỉa Liên Hoàn|1","Mưa Dép|3","Cười Mỉm|1","Đáp Xuống Bằng Dép|1"],"c":["J J J S+J","I S+J"]},
    {"t":["Trực Quyền","Lách Đòn","Tảo Địa","Giáng Gót","Mưa Đấm","Địa Chấn","Quỷ Ảnh Song Cước","Quỷ Quyền Lưng Trời","Quỷ Quyền|1","Gồng","Bát Môn|3","Quỷ Vẫn Tinh|1"],"c":["J J J W+U"]}],
  khoi: [
    {"t":["Nện Ngang","","Quét Sấm","Bổ Từ Trên Không","Thunder Recall","Skyfall Cleave","Flash Step","Lôi Nguyệt Trảm","Ragnarok Blackout|1","Vạn Lôi Quy Nhất|3","Lôi Bộc|1","Thiên Lôi Phủ|1"],"c":["J J J S+U","J J J S+I"]},
    {"t":["Lôi Trảm","","Quét Lôi","Giáng Lôi","Thunder Recall: Song Lôi","Skyfall Cleave: Thiên Phạt","Flash Step: Song Ảnh","Kim Lôi Song Nguyệt","Ragnarok Blackout|1","Lôi Ngục|1","Mjolnir Execution|3","Thiên Phạt|1"],"c":["J J J S+U"]}],
  tuan: [
    {"t":["Quật Khối","Thượng Quyền Khối","Quét Trụ","Liên Cước Trên Không","Lục Diện Quang","Bão Khối","Lồng Rubik","Ba Khối Ném","Giải Rubik|1","Nhà Tù Rubik|3","Tường Rubik Ép|1","Rubik Nghìn Cân|1"],"c":["U J J J"]},
    {"t":["Đấm Vệ Quốc","Vút Lên Bầu Trời","Rung Chấn Địa Cầu","Cước Siêu Âm","Vệ Tinh Hộ Thể","Sao Băng Giáng","Khiên Trái Đất","Mưa Sao Băng Nhỏ","Hạ Tàu Mẹ|1","Hành Tinh Rơi|1","Pháo Quỹ Đạo|3","Cú Đấm Vượt Âm|1"],"c":["W+U W+J"]}],
  khoa: [
    {"t":["Đá Phải","Hất Đá Lên","Gạt Trụ","Đập Đá Từ Trên","Tát Gáy","Mưa Mảnh Pixel","Quét Chân Nhiễu","Đá Tảng Chéo Trời","Hét Siêu Thanh|1","Khoá Màn Hình|3","Xe Lửa Ủi|1","Sập Khung Hình|1"],"c":["J J U W+J"]},
    {"t":["Vuốt Ngang","Vuốt Thăng","Vuốt Quét Đất","Sập Nguồn","Kéo Thả","Xếp Hình","Giật Lag","Nhấp Đúp","Sao Chép Dán|1","Màn Hình Xanh|1","Xoá Trò Chơi|3","Rớt Hệ Thống|1"],"c":["J J J U W+J","J I"]}],
  khoax: [
    {"t":["Đấm Thẳng","Thượng Quyền","Đạp Chấn Hắc Khí","Cước Trên Không","Quỷ Quyền Liên Đả","Bóng Nuốt","Bóng Trói","Quỷ Nhãn Quét","Quỷ Thần Giáng Thế|1","Màn Đêm Nuốt Sân|3","Rừng Gai Bóng Đêm|1","Quỷ Cước Đạp Thiên|1"],"c":["J J J S+U W+J","J J J S+I"]},
    {"t":["Trăng Lưỡi Liềm","Thăng Nguyệt","Vẫn Tinh Quyền","Giáng Nguyệt","Nguyệt Trảm Tinh Vân","Hố Đen Giáng","Tinh Độn","Lưu Tinh Xanh","Tam Tinh Thương|1","Hố Đen Hồi Sinh|1","Diệt Thế Tinh Vân|3","Hố Đen Giáng|1"],"c":["J J J S+U W+J","J J J I"]}],
  nhiem: [
    {"t":["Đá Cổ","","Quét Trụ","Búa Gót","Xỏ Háng","Nghịch Thiên Cước","Cối Xay Cước","Dây Cháy Chậm","Phá Rào Âm Thanh|1","Ký Tên Bằng Chân|3","Một Mình Một Đội|1","Ná Tơ|1"],"c":["J J J","W+U S+J I"]},
    {"t":["Vô Ảnh Cước","","Lằn Chớp","Sao Băng Cước","Trói Điện","Gai Thăng Thiên","Vạn Gai","Cú Đá Đến Muộn","Thất Ảnh|1","Bất Khả Xúc|1","Siêu Phẩm Phút 90|3","Cầu Gai Dây Tơ|1"],"c":["J J J U S+J"]}],
  apollo: [
    {"t":["Dúi Cầu","Tung Cầu","Bounce Ball: Bóng Nảy Đốt Góc","Đập Cầu","Sun Toss: Cầu Dội Vòng Cung","Flash Pop: Bóng Đèn Chớp","Eclipse Parry: Nhật Thực Đảo Chiều","Cầu Lao Dốc","Solar Flare: Cột Sáng Cười Vỡ Trời|1","Mặt Trời Rơi|3","Tam Cầu Luân Chuyển|1","Mặt Trời Lặn|1"],"c":["J J U"]},
    {"t":["Đâm Giáo","Bình Minh Thăng","Quét Trụ","Bổ Giáo","Solar Dance","Helios Waltz","Piercing Dawn","Nắng Xuyên Mây","Sunspear Throw|1","Nhật Thực|1","Nine Suns – Genesis Blast|3","Solar Breaker – Phá Nhật|1"],"c":["J J J S+U","J J J I"]},
    {"t":["Đâm Tam Xoa","Triều Dâng","Quét Sóng Ngầm","Bổ Sóng","Tidal Dance","Poseidon’s Waltz","Ocean Pierce","Mưa Hải Kích","Phi Kích Xuyên Lãng|1","Vực Xoáy|1","Poseidon’s Wrath – Ocean Genesis|3","Abyssal Breaker – Hải Uy Phá Thiên|1"],"c":["J J J S+U","J J J I"]}],
  aa: [
    {"t":["Đấm Thẳng","Thượng Cước","Quét Trụ","Đạp Xuống","Phân Thân Nổ","Phượng Hoàng Oanh Tạc","Địa Lôi Liên Hoàn","Lựu Đạn","Bom Hạt Nhân|1","Liên Hoàn Cước Đại Pháo|2","Siêu Xe Tăng Nguyên Tử|3",""],"c":["J J J S+U W+J"]},
    {"t":["Lôi Quyền","Lôi Cước Thăng Thiên","Lôi Quét","Lôi Đạp","Móc Cáp","Súng Từ Trường","Độn Thổ","Đao Xuyên Màn","Hố Đen Nguyên Tử|1","Pháo Binh|2","Đàn Drone|3",""],"c":["W+U J J W+J"]}],
  nguyen: [
    {"t":["Lưu Thủy Liên Chưởng","Thăng Chưởng","Trầm Lãng","Giáng Thủy","Thủy Ảnh Bộ","Thủy Long Chưởng","Thủy Ảnh Phản Lưu","Thuỷ Tiễn","Lưu Thủy Nham Toái|1","Thiên Bộc Phá Thạch|2","Hải Triều Phá Nham|1","Thác Trời|1"],"c":["J J J W+U W+J","J J J W+J I"]},
    {"t":["Ravage Wave","Hất Trời","Cắm Đất","Bổ Không","Flash Blitz","Chém Xé Trời","Bạo Phát Hư Ảnh","Huyết Nguyệt","Drag to Hell|1","Fajin|1","ECLIPSE|3","Thiên Đồ Giáng|1"],"c":["J W+J U S+J","J I"]}],
  idol: [
    {"t":["Phóng Bút","Thước Hất","Compa Quét Chân","Từ Điển Nện","Công Thức Bay","Mưa Đề Thi","Vòng Tròn Nội Tiếp","Phi Đội Máy Bay Giấy","Xem Tarot|1","Luân Lưu PES|3","Nhà Vệ Sinh|2","Bách Khoa Toàn Thư|1"],"c":["S+U W+J J J"]},
    {"t":["Jab","Móc Hàm Bật Nhảy","Móc Gan","Búa Trời","Chưởng Khí","Liên Hoàn Quyền","Lách Phản Đòn","Tam Chưởng Lăng Không","Bàn Tay Khí|1","Ngũ Chỉ Ấn|1","Ngã Ba KTX Khu B|3","Thiên Cân Trụy|1"],"c":["J J J W+U"]}]
};
