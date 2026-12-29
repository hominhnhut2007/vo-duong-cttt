# Hướng dẫn làm chung Võ đường CTTT

- Repo: https://github.com/hominhnhut2007/vo-duong-cttt
- Bản chơi online: https://hominhnhut2007.github.io/vo-duong-cttt/

**Lưu ý:** web chạy thẳng từ nhánh `main`. Cái gì vào `main` là vài phút sau lên web cho mọi người chơi. Vì vậy làm trên nhánh riêng, chạy thử xong mới gộp vào `main`.

## 1. Cài một lần

1. Tạo tài khoản GitHub, gửi username cho chủ repo để được mời, rồi bấm **Accept** trong email mời (hoặc ở https://github.com/hominhnhut2007/vo-duong-cttt/invitations).
2. Cài [Git](https://git-scm.com/downloads) và [Python 3](https://www.python.org/downloads/).
3. Tải code về:

```
git clone https://github.com/hominhnhut2007/vo-duong-cttt.git
cd vo-duong-cttt
```

Không quen dòng lệnh thì dùng [GitHub Desktop](https://desktop.github.com/), các bước y hệt nhưng bằng nút bấm.

## 2. Chạy thử trên máy

```
python -m http.server 8123 --directory game-pk
```

Mở http://localhost:8123/dau/ . Sửa code xong chỉ cần F5.

Bấm đúp `index.html` cũng chơi được, nhưng bản đó đọc code từ `bundle.js` nên sửa xong phải build lại (mục 4) mới thấy thay đổi.

## 3. Code nằm ở đâu

| Thư mục / file | Nội dung |
|---|---|
| `game-pk/dau/arena.js` | Sân đấu: điều khiển, trọng tài, sát thương, máy đánh |
| `game-pk/duy-khuong/ulti2.js` | Tuyệt kỹ S+I dạng 2 của DKDZ (tủ đồ của DEEKAY). Nhịp và sát thương ở bảng `UL` đầu file, mỗi vũ khí một khối `DAO`, `LOA`, `NHAN` |
| `game-pk/dau/bot-hoc.js` | Super Master, bot tự học, bật trong Cài đặt, dòng "Máy đấu". Bảng số sinh tự động, đừng sửa tay |
| `game-pk/dau/menu.js` | Menu chính: cảnh mở màn, tượng các chế độ chơi. Sửa tượng xong chạy `node game-pk/dau/menu.test.js` |
| `game-pk/dau/bundle.js` | **File tự sinh, không sửa tay** |
| `game-pk/shared/` | Nét pixel, sân và giao diện dùng chung cho mọi nhân vật |
| `game-pk/<nhân-vật>/rig.js` | Hình nhân vật và cách ghép tay chân |
| `game-pk/<nhân-vật>/moves.js` | Đòn đánh |
| `game-pk/<nhân-vật>/power.js`, `ult.js` | Chiêu, dạng 2, tuyệt kỹ |
| `game-pk/<nhân-vật>/viewer.js`, `index.html` | Trang thử riêng từng nhân vật, ví dụ http://localhost:8123/minh-nhut/ |
| `game-pk/<nhân-vật>/atlas.png` | Sprite (Duy Khương, Diệp Thác). `atlas_data.js` là file tự sinh từ ảnh này |

## 4. Quy trình mỗi lần làm

**a. Lấy bản mới nhất và tạo nhánh riêng**

```
git switch main
git pull
git switch -c ten-viec-dang-lam
```

**b. Sửa và chạy thử** (mục 2).

**c. Build lại file tự sinh**

Nếu có đổi `atlas.png`:

```
python -X utf8 game-pk/shared/embed_atlas.py
```

Luôn chạy trước khi commit:

```
python -X utf8 game-pk/dau/build.py
```

**d. Commit và đẩy nhánh lên**

```
git add -A
git commit -m "Mô tả ngắn việc đã làm"
git push -u origin ten-viec-dang-lam
```

**e. Mở Pull Request**

Vào trang repo, bấm **Compare & pull request**, ghi đã sửa gì (có ảnh hoặc video càng tốt), nhắn người kia xem qua rồi bấm **Merge pull request**.

## 5. Để khỏi đụng nhau

- Nhắn nhau trước khi làm: ai đang sửa nhân vật nào. Hai người sửa hai thư mục nhân vật khác nhau thì gần như không conflict.
- `arena.js` và `shared/` là file chung, mỗi lúc chỉ một người sửa.
- Conflict ở `bundle.js`: đừng sửa tay. Giải quyết conflict ở các file khác trước, chạy lại `build.py`, rồi `git add game-pk/dau/bundle.js`.
- Không `git push --force` lên `main`.
- `.gitignore` của repo chỉ cho phần game lên. Tạo thư mục nhân vật mới thì phải thêm dòng `!/game-pk/ten-thu-muc/` vào `.gitignore`, không thì Git bỏ qua cả thư mục. File `.py` và `.md` mới cũng bị bỏ qua mặc định. Kiểm tra bằng `git status` trước khi push.

## 6. Quy tắc vẽ nhân vật

- Tất cả là pixel art trên sân 800×450.
- Mỗi nhân vật vẽ theo ý chủ dự án cho từng người, không bắt buộc cùng nét hay cùng tỉ lệ với Duy Khương.
- Khớp cơ thể, quần dài và cách soi ảnh trước khi báo xong: theo [CLAUDE.md](CLAUDE.md).

## 7. Nếu dùng AI (Claude Code, Cursor...)

Đưa file này cho nó đọc trước, ví dụ: *"Đọc HUONG-DAN-COLLAB.md rồi sửa chiêu U của Nhật Minh cho ra đòn nhanh hơn, làm trên nhánh mới, chưa merge vào main."*

## Đỡ, parry, vật, phạt

Ba thứ khắc nhau: **đánh thắng vật, vật thắng thủ (và parry), thủ thắng đánh**. Luật nằm ở `referee()` trong `dau/arena.js` và ở `shared/bo-phim.js`, áp cho mọi nhân vật, mọi dạng.

- **Thanh thủ** (vạch xanh dưới thanh máu, `KHIEN` trong `dau/arena.js`): đầy là 100, **giữ càng lâu càng yếu**. Giây đầu tụt chừng 7, giây sau tụt nhanh hơn, giữ suông khoảng 3,5 giây là cạn (`tocTut()`). Đỡ một chiêu hao nhiều nhất 10 khi vừa giơ thủ, 20 khi đã giữ quá 1 giây, 35 khi quá 2 giây (`bac`, chốt từ nhát đầu của chiêu). Còn giữ S thì không hồi, kể cả đang dính đòn hay nằm sân; buông đủ 1 giây mới hồi, 15 mỗi giây. Hạ thủ đủ nửa giây thì thời gian giữ (`giuT`) mới tính lại, nên nhấp nhả S không được lợi. Tụt hết mà còn thủ là **bể thủ**: choáng 0,5 giây, rồi thanh thủ về lại 30. Thanh thủ viền cam là đã giữ quá 1 giây, viền đỏ nháy là quá 2 giây.
- **Chiêu phá thủ** (KhoaX, Nguyên Nguyễn) chỉ xuyên được người đã giữ thủ quá 1 giây (`thuLi()`), vừa giơ thủ thì vẫn đỡ được. Chiêu phá thủ mới thì gọi `BOPHIM.phaThu(địch)` trước khi gây sát thương, đừng tự `play('hit')`. Đòn mài thủ (`chip`) cũng chỉ ăn máu người thủ quá 1 giây. Vật và đánh sau lưng không đổi.
- **Parry (bấm S đúng lúc)** (`GAT`): đang rảnh tay, bấm S trong 10 khung trước hoặc 8 khung sau lúc trúng thì cả đòn đó vô hiệu: máu trả lại, không khựng, các nhát sau xuyên qua. Người đánh đứng hở thêm 34 khung. Đang giữ S sẵn từ trước là thủ, không phải parry; đang bị combo cũng không parry được. Bấm hai lần cách nhau dưới nửa giây thì lần sau không tính, để không ai bấm bừa mà ăn. Mọi tướng, mọi dạng, mọi đòn đều dùng chung luật này, kể cả chiêu phá thủ, chiêu bắn xa và người hỗ trợ. DKDZ và Nhiệm parry xong tự chém trả.
- **Đại tuyệt chiêu cũng thủ và parry được:** giữ S trong cảnh thì chỉ ăn một nửa sát thương, hao thanh thủ nhiều nhất 70. Bấm S đúng nhát trúng đầu tiên thì **huỷ luôn cảnh**, người ra chiêu mất năng lượng và choáng 0,5 giây. Chỉ được khi lúc cảnh bắt đầu mình không dính đòn, không choáng, không đang hở (`m.ranh`). Người mới mà có cảnh riêng thì dọn biến riêng ở `huyCanh()` trong `dau/arena.js`.
  - Ngoại lệ: S+I dạng 2 của DKDZ, lãnh địa đã mở thì không thủ, không parry được (`khongDo: 1` trong ulti2.js). Trong cảnh, người ra chiêu bấm trái / phải để đổi vũ khí, J để chốt; phím đi qua `phimCanh()` trong arena.js.
- **Đỡ (giữ S):** không mất máu, trừ cảnh đại tuyệt chiêu (một nửa). Người đỡ được 8 năng lượng, người đánh khựng thêm 22 khung, không nối được đòn. Mỗi đòn ra chỉ tính một lần dù nhiều nhát (`DO_DON`). Mài thủ và phá thủ riêng của từng người (đẩy của Nguyên Nguyễn, sj của KhoaX...) vẫn giữ.
- **Vật (J+L):** bắt ở khung 10, tầm 88 px, 180 sát thương (9% thanh máu) và ngã. Hụt thì hở hơn 30 khung. Không bắt được người đang ra đòn, nhảy, lướt hay ngã. Sát thương như nhau cho mọi người, không nhân hệ số cân bằng. Dáng mượn từ chuỗi J của từng người (`BOPHIM.coVat`).
- **Chiêu phản đòn** (đón đòn rồi đánh trả): bật đúng lúc thì cả đòn của địch vô hiệu, người phản bất tử tới khi trả xong, đòn trả đánh trúng cả người đang nhảy và người vòng ra sau lưng. Tên đòn trả của từng người khai trong `DONTRA`.
- **Qua hiệp giữ nguyên** dạng, năng lượng, thanh biến hình và thanh riêng (danh sách trong `spawn()` ở `dau/arena.js`); chỉ hồi đầy máu và thanh thủ. Trận mới thì về dạng 1.
- **Bị đánh không mất năng lượng:** không đòn nào được hút hay đốt năng lượng của địch.
- **Giáp dạng 2 không che lúc đang hở:** đang khựng vì bị đỡ, hoặc đang thu một đòn không trúng ai, thì bị phạt là khựng thật (`dangHo`).
- **J:** cú đầu trúng ở khoảng khung 11 tới 14 (`BOPHIM.J_DA`), đủ để người đang chờ kịp thấy mà đỡ. Đánh hụt thì hở thêm 9 khung và chưa nối được cú sau. Giữ S để thu đòn nhanh chỉ được khi đòn đã trúng.
- **Mỗi lần dính đòn chỉ ăn được một chuỗi J.** Từ cú J thứ (độ dài chuỗi + 1) thì vẫn mất máu nhưng không khựng, nên không ai khoá được người khác chỉ bằng cách bấm J liên tục. Đếm bằng `v.jDon` trong `referee()`, đếm lại từ đầu khi người bị đánh hết khựng. Mỗi cú J chỉ tính một lần dù nhiều nhát hay có dư ảnh (`v.jDa`). Chốt an toàn 240 khung (`donT`) vẫn còn.
- **Mất máu thì được thêm năng lượng** bằng 12% số sát thương nhận (`EN_MAT`), để người đang thua còn đường lên dạng 2.
- Chiêu bị đỡ thì `trung()`, `me.landed` trả về 0. Chiêu mới xuyên được cả người vừa giơ thủ (vòng ra sau lưng, bắt giữ) thì khai tên vào `PHA` trong `dau/thu.test.js`; chiêu gọi `BOPHIM.phaThu()` thì khỏi, nhưng khai vào `XUYEN` trong `dau/gat.test.js`.
- **Bảng hướng dẫn trong game** (phím `H`, `dau/huong-dan.js`): tên chiêu, số vạch và combo nằm ở `dau/ten-chieu.js`, sinh tự động. Thêm hay sửa chiêu, thêm tướng thì chạy `await import('./huong-dan.test.js')`; báo lệch thì chép `window.TEN_MOI` đè vào `ten-chieu.js`. Tướng mới khai thêm một dòng trong `TUONG` (mạnh, yếu, cách lên dạng 2, chiêu phản).
- Kiểm tra: `await import('./thu.test.js')` và `await import('./gat.test.js')` (thanh thủ, parry, ulti, chiêu phản, qua hiệp) trong console của sân đấu, tải lại trang giữa hai bài, đều phải ra 0 vi phạm. Đo tỉ lệ thắng: `dau/do-can-bang.js`. `DO.thoat` báo cả thế bị khoá lâu nhất (số khung, số máu), `'lap:su'` và `'khac:su'` đo xem chỉ lặp một chiêu có thắng nổi không. Đổi tốc độ hay sát thương chiêu thì đo lại bảng cho máy bằng `dau/do-chieu.js`.

## Phím R và đấu online

- **Phím R và nút "Đấu lại (R)"** chung một hàm `dauLai()` trong `dau/arena.js`. Đấu 2 người (cùng máy hoặc online): giữa hiệp không có tác dụng, chỉ hiện dòng nhắc; hết hiệp thì sang hiệp sau và giữ tỉ số; hết trận thì trận mới. Đấu máy, xem máy đấu, luyện tập: đánh lại từ đầu.
- **Online, chủ phòng chịu trễ bằng khách** (`TRE` trong `dau/arena.js`). Trận chạy trên máy chủ phòng, khách chỉ nhận hình nên luôn thấy trễ. Phím đánh của chủ phòng vào hàng đợi `TRE.n` khung rồi mới có tác dụng.
  - Số khung = (vòng đi về + 45 ms) / 16,7, từ 0 tới 8, chỉ chốt ở đầu hiệp. Vòng đi về là trung vị 10 lần hỏi thăm gần nhất, mỗi giây một lần. Khách bản cũ không trả lời thì dùng 3 khung.
  - R, Esc, M không bị trễ. Hàng đợi bị xoá khi sang hiệp, rời phòng, hoặc cửa sổ mất tiêu điểm.
  - Phím đánh mới của người chơi 1 phải nằm trong `MAP[0]` thì mới vào hàng đợi. Đừng đọc bàn phím ở chỗ khác, chủ phòng sẽ được lợi.
  - Mạng đi về quá khoảng 90 ms thì chạm mức 8 khung, khách vẫn chậm hơn chủ phòng.

## Mỗi tướng một điểm mạnh, một điểm yếu

Chọn tướng là chọn bộ chiêu, không phải chọn người mạnh hơn. Thêm hay sửa chiêu thì giữ đúng hai cột này, đừng vá điểm yếu. Số khung đo bằng `dau/do-chieu.js`.

Chiêu với xa thì phải lấy đà ít nhất 10 khung mới gây sát thương, để người ta kịp thấy mà đỡ. Chiêu ra dưới 10 khung thì phải ngắn tầm hoặc nhẹ.

| Tướng | Mạnh ở | Yếu ở |
|---|---|---|
| DKDZ | Khống chế tầm xa, S+U phá thủ, J dạng 2 với 220 px | Thanh biến hình chỉ nạp bằng chiêu AI hoặc khi mất máu; mỗi chiêu dài 64 tới 97 khung, hụt là hở |
| Thác Lác | Đánh xa suốt trận, có tới ba dạng | Chiêu ra chậm (24 tới 35 khung), bị áp sát là khó gỡ |
| Hồ Bố | U ra 9 khung, xích kéo địch vào chuỗi đòn | J dạng 1 chỉ với 100 px, dạng 2 vung 14 khung; chiêu dạng 1 nhẹ |
| Côn | Từng chiêu nặng (dạng 2 có đòn hơn 1/4 thanh máu), ăn sát thương dồn một lần | J chỉ với 100 px; ra chiêu hụt là hở rất lâu |
| Nha Trang | Dạng 2 đánh đau nhất game, có W+J lách đòn thường, S+U hiện ra sau lưng địch | Dạng 2 tự đốt 12 máu mỗi giây, đánh kéo dài là thua; S+U dạng 2 đứng lấy đà 14 khung mới đá, ai thấy kịp là đỡ được |
| Lê Khôi | S+U lướt tới 250 px rồi chém, ra 10 khung và thu nhanh, phạt được gần như mọi sơ hở | W+U và I vung chậm (18 tới 38 khung), lộ đòn |
| Gia Tuấn | Đòn thường nhanh, S+J ra 6 khung | S+U và I ra rất chậm (34 tới 59 khung), dễ bị ngắt |
| Anh Khoa | W+J hất tung nối combo, U và S+U dạng 2 phá thủ | Từng chiêu nhẹ, phải nối combo mới đủ sát thương |
| KhoaX | S+J phá thủ, dạng 2 hồi được máu | Lên dạng 2 phải trả bằng máu, lúc đó dễ bị dứt điểm |
| Nhiệm | Ba chiêu dạng 1 phá thủ, sút bóng và Bất Khả Xúc | W+U, S+U dạng 1 phải áp sát 130 tới 160 px mới tới |
| Apollo | Vây địch bằng cầu và giáo, S+U dạng 1 phản đòn | Ném vũ khí đi rồi thì tay không; đòn lẻ nhẹ |
| A À | Súng bắn J xa 250 px ở cả hai dạng | Bắn J hết một chuỗi là địch thoát ra được, không khoá liên tục; chiêu dạng 1 nhẹ, W+I ra tới 58 khung, bị áp sát là thiệt |
| Nguyên Nguyễn | W+U ra 8 khung đánh xa, S+J và W+I phá thủ | J dạng 2 vung 14 khung; U nhẹ, sống nhờ đòn trên không |

## Bộ phím chung và cách thêm chiêu

| Phím | Dạng 1 | Dạng 2, 3 |
|---|---|---|
| J+K cùng lúc | Biến hình (đủ điều kiện mới ra) | Thác dạng 2: lên dạng 3 |
| J+L cùng lúc | Vật (`vat`): bắt được người đang thủ | như dạng 1 |
| W+I | Tuyệt chiêu 3 vạch (`vi`, Anh Khoa là `qz`) | Chiêu 1 vạch (`wi`) |
| S+I | Chiêu 1 vạch (`wi`), DKDZ 2 vạch | Đại tuyệt chiêu 3 vạch (`si`) |
| K rồi U | Chiêu trên không, miễn phí (`ku`) | như dạng 1 |
| W+J | Đòn thường riêng (`wj`), ai có thì ra | DKDZ gọi tay quỷ, Thác dạng 2 gọi cá con, Nha Trang lách đòn (`goi`), miễn phí, hồi 2 giây |
| K rồi I | Bổ nhào, 1 vạch (`ki`) | như dạng 1 |

- Phím xử lý ở `game-pk/shared/bo-phim.js`, dùng chung cho sân đấu và trang xem. Đổi phím thì sửa một chỗ này.
- Chiêu `ku`, `ki`, `vi`, `wi` mới của từng người nằm ở `game-pk/<nhân vật>/chieu.js`, nạp sau `viewer.js`.
- Sát thương trong `chieu.js` ghi bằng số máu mất thật (thanh 1000). Đổi hệ số cân bằng ở `dau/arena.js` thì sửa `BOPHIM.hs` của nhân vật đó cho khớp.
- **Không có đòn hay cú né tự động.** Mọi thứ gây sát thương hoặc né đòn đều phải do người chơi bấm. Muốn thêm chiêu miễn phí cho dạng 2 thì đăng ký tên `goi` (phím W+J).
- **Cân mạnh yếu từng người bằng bảng `CAN`** ở `dau/arena.js` (nhân sau cùng, trừ cảnh đại tuyệt chiêu và đòn vật): `J` cho đòn thường, `K` cho đòn trên không, `U` cho chiêu, hoặc tên chiêu. Đừng sửa các `*_BAL` nữa, vì sát thương trong `chieu.js` còn ăn theo `BOPHIM.hs`.
- Nhân vật mới: thêm `'../shared/bo-phim', 'chieu'` vào cuối danh sách file ở `dau/arena.js`, `dau/build.py` và hai thẻ script ở `index.html`.
- **Hiệu ứng lớn chỉ dành cho chiêu có phím I** (I, W+I, S+I, K+I) và biến hình. Chiêu J, U, W+U, S+U, K+J, K+U được `BOPHIM.gon()` tự làm gọn: không vòng sóng, nền tối, chớp trắng, nứt đất, đá văng; vụ nổ, rung và zoom nhỏ lại. Chỉ đổi phần nhìn, sát thương và nhịp khựng giữ nguyên. Viết chiêu mới thì cứ gọi `impact`, `dust`, `blast`, `ring` như thường.
