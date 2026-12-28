# Quy tắc của project

## Nhân vật game đối kháng (game-pk/)

### Khớp cơ thể phải đúng logic người (mọi nhân vật, mọi dạng)

Ở mọi dạng (kể cả dạng 3, biến hình, ultimate) và mọi dáng (đứng, chạy, nhảy, đánh, đá, thủ, ngã, bị hất), thân thể phải chuyển động như khớp người thật:

- Chuỗi khớp: thân → vai → khuỷu → cổ tay; thân → hông → gối → mắt cá; thân → cổ → đầu. Mỗi đoạn xoay quanh khớp của nó, không trượt, không tách rời, không lơ lửng.
- Chiều dài từng đoạn (đùi, cẳng chân, cánh tay, cẳng tay) giữ nguyên ở mọi dáng, không co giãn để "chữa" tư thế. Ngoại lệ: nhịp thở khi đứng yên, ống chân được rút tối đa 2 px.
- Gối chỉ gập về một phía (ống chân gập ra sau đùi), khuỷu chỉ gập về một phía (cẳng tay gập vào trước), không ưỡn ngược. Ngoại lệ: chân sau của thế tấn, bàn chân chạm đất, gối được xoè ngang. Vai và hông xoay rộng hơn nhưng không bẻ ngoặt quá khả năng người (tay không xoắn qua đầu, chân không bẻ ra sau lưng).
- Hai bàn chân, khi đứng hay chạy (trừ dạng lơ lửng), phải chạm đất hợp lý theo độ gập của gối và hông; không có chân treo trong khi thân đứng yên, không có đầu gối đi xuyên thân.
- Đầu xoay quanh cổ ở mức người xoay được, cằm chồng lên cổ áo, không nhấc đầu rời cổ.
- Dạng 2 lơ lửng hoặc có phụ kiện không phải người (xúc tu, rồng, vệ tinh, xích) vẫn phải có thân người ghép đúng khớp. Phụ kiện bám vào một khớp hợp lý (vai, lưng, cổ tay), không mọc ra từ chỗ vô lý.
- Quần dài liền một ống từ hông tới giày, có nếp gối và lai, theo đúng khớp hông và gối.
- Kiểm tra: soi ảnh phóng 3 lần ở các dáng thủ, đấm, đá, ngã, nhảy, biến hình, ở mọi dạng, trước khi báo xong. Thấy đoạn nào cong sai chiều, giãn dài, hở khớp hay xuyên thân thì sửa tư thế (moves) hoặc khung xương (rig) rồi soi lại.

### Dáng di chuyển cho nhân vật mới

Lấy dáng chạy hiện tại làm chuẩn (mẫu tham khảo: Run và Sprint của https://deadrevolver.itch.io/pixel-prototype-player-sprites, chỉ học chuyển động, không chép hình):

- Chạy: đặt gót, lăn bàn, nhón mũi; rời đất thì hất gót ra sau trước, thu gối, rồi mới vươn ống chân. Người nén xuống khi chạm đất, bật lên khi bay. Dùng sẵn `CHAY` (chạy thường) hoặc `RUT` (nước rút) trong `game-pk/shared/motion.js`, không tự vẽ bước mới.
- Số đo trong `KHUNG.RIG` (`shared/khung-xuong.js`) phải khớp đúng khớp trong hình vẽ, lệch thì người bị hụt mỗi bước.
- Chọn kiểu theo ngoại hình: giáp nặng, vũ khí nặng thì bước nặng (`NHIP`); thần, siêu nhân, bóng ma thì bay hoặc lướt (`BAY`); võ sĩ thì nhún bước võ.

### Luật đòn đánh (mọi nhân vật, mọi dạng, cả người hỗ trợ)

- **Không gây được sát thương thì không gây được choáng.** Đối thủ đang không thể bị nhắm hoặc không mất máu (đang lướt, vừa phá combo, vừa đứng dậy, biến hình, tàng hình, Hư Hóa, Bất Khả Xúc, né hay gạt được đòn, khiên nuốt trọn đòn, nhảy qua đòn) thì đòn đó không được làm họ khựng, choáng, ngã, bị nhấc, bị kéo, bị khoá chiêu hay chói mắt. Chỉ cảnh ultimate được theo kịch bản.
- Chiêu giữ, kéo, nhấc phải hỏi đòn mở đầu có trúng thật không (`trung()`, `grab()`, `land()` trả về đúng) rồi mới `giu()`, `play('hit')`. `proxy()` trong `dau/arena.js` là lớp chặn cuối: đừng đi vòng qua nó. Thêm kiểu bất tử mới thì khai vào `batKha()`.
- **Đang nằm sân (`down`) thì không nhận sát thương**, cũng không bị khựng, nhấc hay kéo: đòn dồn đất, lửa cháy, hỗ trợ đều vậy. Chỉ cảnh ultimate được đánh.
- **Ngã xong đứng dậy được bất tử 0,3 giây** (`DAY`), không đè đánh tiếp được.
- **Thủ, bể thủ, parry** (`KHIEN`, `GAT` trong `dau/arena.js`): giữ S càng lâu thanh thủ tụt càng nhanh và đỡ một chiêu càng hao (tối đa 10, quá 1 giây 20, quá 2 giây 35), còn giữ S thì không hồi; chiêu phá thủ chỉ xuyên được người đã giữ quá 1 giây, phải hỏi `BOPHIM.phaThu()`; hết thanh mà còn thủ là bể thủ, choáng 0,5 giây (ngoại lệ có chủ ý của mức choáng 0,3 giây `STUN_MAX`; người ra ulti bị parry cũng choáng 0,5 giây). Bấm S đúng lúc trúng là parry, vô hiệu cả đòn. Không chiêu nào, tướng nào được miễn parry, chỉ đòn vật thắng parry. Ulti thủ được (ăn một nửa) và parry được (huỷ cảnh).
- **Chiêu phản đòn** bật trúng thì chặn trọn đòn và bất tử tới khi trả xong (`dangTra()`); chiêu phản mới thì khai đòn trả vào `DONTRA`.
- **Qua hiệp thì cả hai về dạng 1**, mọi thanh làm lại từ đầu.
- **Mọi chiêu đều hồi 2 giây** (`LAP`), tính riêng từng chiêu từ lúc chiêu đó xong: nhóm U, nhóm I, chiêu trên không, tuyệt chiêu, ở mọi dạng, kể cả khi nối trong combo. Không nhân vật nào được miễn. Đổi sang chiêu khác chờ 0,75 giây; `BOPHIM.noi` chỉ bỏ được mốc 0,75 giây khi nối combo, không bỏ được 2 giây. Lần bấm tiếp để kết thúc một chiêu đang mở (Nổ Dấu của Nhiệm, hút của Côn) không tính là ra chiêu mới.
- **Tầm ngắm có hạn:** chiêu tự ngắm, phóng xích, kéo, trói, dịch chuyển tới địch chỉ với tới 240 px (`NGAM`, hai lần chiều cao nhân vật) quanh chỗ đứng lúc ra chiêu. Địch ở xa hơn thì chiêu nhắm vào mép tầm và trượt, không được bẻ theo địch.
- **Chiêu diện rộng** chỉ trúng trong bán kính 160 px (`AOE`, hai lần bề ngang nhân vật) quanh tâm nổ. Vẽ hiệu ứng cũng cỡ đó, đừng vẽ to hơn vùng trúng.
- **Mọi đòn đánh xa chỉ tồn tại trong 240 px** (hai lần chiều dài nhân vật, `XA` = 240 cộng nửa thân người) quanh chỗ đứng lúc ra đòn: đạn, tia, sóng, đồ ném, xe, thú gọi ra, kể cả đòn thường bắn xa và người hỗ trợ. Bay hết tầm là tan, cả hình lẫn sát thương; địch đứng ngoài thì không trúng. Chỉ khi người đánh tự lao tới sát người địch (`SATNGUOI`) mới tính trúng ở xa hơn.
- `dau/arena.js` tự chặn cả hai phần đó (`quaXa()` cho sát thương, `f.mep` trong `VIEW.draw` cho hình), chiêu mới không phải khai gì. Hiệu ứng phủ kín màn (nền tối, tên chiêu) thì đặt `rong = 1` để khỏi bị cắt. Đòn nào tạm đổi `a.x` để nổ ở chỗ khác thì ghi chỗ đứng thật vào `a.that`.
- `THANG` trong `dau/arena.js` là danh sách đạn và cú lao bay thẳng, chiêu tự thân: không bị bẻ hướng ngắm và không bị giới hạn diện rộng, nhưng vẫn tan ở 240 px. Chỉ cảnh ultimate (đại tuyệt chiêu có cảnh phim) không tính tầm.
- Kiểm tra khi thêm hoặc sửa chiêu: mở sân đấu, dán lần lượt `await import('./choang.test.js')`, `await import('./hoi.test.js')`, `await import('./tam.test.js')`, `await import('./thu.test.js')`, `await import('./gat.test.js')` vào console (tải lại trang giữa mỗi bài), đều phải ra 0 vi phạm.
- Bảng hướng dẫn trong game (`dau/huong-dan.js`, phím H) phải khớp với chiêu thật: thêm hoặc sửa chiêu, thêm tướng thì chạy thêm `await import('./huong-dan.test.js')`, lệch thì chép `window.TEN_MOI` vào `dau/ten-chieu.js`.

### Vụ nổ (mọi nhân vật)

- Dùng chung một bộ: `shared/no.js`. `blast()`, `BOPHIM.no()`, `dome()` của từng người đã nối sẵn vào đó; chiêu mới gọi `BOPHIM.bung(x, y, cỡ, màu, chất nổ, { air, up, dy })`, đừng tự vẽ quả cầu lửa riêng.
- Mỗi người một chất nổ (`CUA`): lửa, điện, nước, băng, khối lỗi, rubik, sao, mặt trời, đất cát, mực, kim loại, hư không. Nhân vật mới thì khai thêm vào `CUA`.
- `bung()` chỉ có hình và tiếng: rung, sát thương, hất văng chiêu tự lo. Không gọi `Math.random` trong `no.js`. Cỡ tự chặn ở 160 px ngoài cảnh ultimate.
- Đừng đặt hằng cấp ngoài cùng của nhân vật trùng tên với hằng của sân đấu (`CAM`, `XA`, `AOE`, `FRAME`, `LAP`, `VIEW`): trùng là vùng vẽ bị tính sai, hiệu ứng mất sạch.

### Âm thanh (mọi nhân vật)

- Tiếng thu thật nằm ở `shared/tieng.bin` (mục lục `tieng-muc.js`; `tieng.js` là bản cho mở trực tiếp từ file, ba tệp này phải đi cùng nhau), nhạc và tiếng nền sân ở `shared/nhac/`, nguồn ghi trong `shared/nguon-tieng.md` (chỉ dùng CC0). `shared/am.js` phát tất cả; bảng `S` trong đó chỉ là tiếng dự phòng bằng code.
- Code nhân vật không tự tạo tiếng bằng dao động nữa: gọi `thud(lực)`, `whoosh()`, `zapSfx()`… hoặc `AM.play(tên, { v, x, p })`; `bo-phim.js` đã nối các hàm cũ sang tiếng thật. `thud(x, y, …)` của Duy Khương là hàm vẽ, không phải tiếng.
- Nhân vật mới khai chất đòn vào `CHAT` (lớp phát khi trúng, theo từng dạng) và tiếng vung vào `VUNG` hoặc `VOICE_OF`. Vụ nổ tự có tiếng theo chất nổ (`n_<chất>`), chiêu đừng phát thêm `bum`.
- Mỗi tiếng có hai, ba bản để không lặp y hệt; tiếng mới cũng vậy, đỉnh dưới 0 dB, phần cao 2,5–16 kHz đủ rõ để loa điện thoại nghe được.
- Khoảng cách tối thiểu giữa hai lần phát khai ở `GAP`, tiếng nào làm nhạc nhỏ đi khai ở `NEP`.
- Tiếng va chạm: mọi lớp phải dộng cùng lúc, đỉnh rơi trong khoảng 20 ms đầu; lệch nhau 20–30 ms là cú đấm nghe nhão.
- Nhạc đánh nhau có hai lớp dài bằng nhau: `danhN.mp3` luôn chạy, `danhNb.mp3` (kèn, trống dồn) mở dần theo độ căng (`doCang`). Nhạc cụ phải đo cao độ rồi lên dây lại trước khi ghép, mẫu trong kho hay lệch.
- Không dùng giọng người (hô, rên, xướng trận), trừ lời thoại có sẵn của Thác. Sân mới: thêm `nhac/canh_<id>.mp3`, `COCANH`, tiếng vang `PHONG`, mặt sàn `MAT`.
