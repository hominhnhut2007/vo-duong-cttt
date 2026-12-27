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
| `game-pk/dau/bot-hoc.js` | Bot tự học, bật trong Cài đặt, dòng "Máy đấu". Bảng số sinh tự động, đừng sửa tay |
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

## Đỡ, vật, phạt

Ba thứ khắc nhau: **đánh thắng vật, vật thắng thủ, thủ thắng đánh**. Luật nằm ở `referee()` trong `dau/arena.js` và ở `shared/bo-phim.js`, áp cho mọi nhân vật, mọi dạng.

- **Đỡ (giữ S):** không mất máu, trừ cảnh đại tuyệt chiêu (15%). Người đỡ được 8 năng lượng, người đánh khựng thêm 14 khung, không nối được đòn. Mỗi đòn ra chỉ tính một lần dù nhiều nhát (`DO_DON`). Mài thủ và phá thủ riêng của từng người (đẩy của Nguyên Nguyễn, sj của KhoaX...) vẫn giữ.
- **Vật (J+L):** bắt ở khung 10, tầm 88 px, mất 180 máu và ngã. Hụt thì hở hơn 30 khung. Không bắt được người đang ra đòn, nhảy, lướt hay ngã. Sát thương như nhau cho mọi người, không nhân hệ số cân bằng. Dáng mượn từ chuỗi J của từng người (`BOPHIM.coVat`).
- **J:** cú đầu lấy đà ít nhất 6 khung. Đánh hụt thì hở thêm 9 khung và chưa nối được cú sau. Giữ S để thu đòn nhanh chỉ được khi đòn đã trúng.
- **Mất máu thì được thêm năng lượng** bằng 12% số sát thương nhận (`EN_MAT`), để người đang thua còn đường lên dạng 2.
- Chiêu bị đỡ thì `trung()`, `me.landed` trả về 0. Chiêu mới muốn phá thủ thì phải tự phá trước khi gây sát thương, và khai tên vào `PHA` trong `dau/thu.test.js`.
- Kiểm tra: `await import('./thu.test.js')` trong console của sân đấu, phải ra 0 vi phạm. Đo tỉ lệ thắng: `dau/do-can-bang.js`. Đổi tốc độ hay sát thương chiêu thì đo lại bảng cho máy bằng `dau/do-chieu.js`.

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
