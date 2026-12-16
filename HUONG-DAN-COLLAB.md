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

- Tất cả là pixel art trên sân 800×450, vẽ tỉ lệ 1:1.
- Cùng nét với **Duy Khương**: cao khoảng 185–200 px, đầu khoảng 54×50 px, chân tay dày, đổ bóng nhiều sắc độ, viền tối mảnh. Không chibi, không mắt to anime, không tô phẳng.
- Ngoại lệ duy nhất: **Minh Nhựt** theo style Bleach vs Naruto, người nhỏ khoảng 120 px.
- Đầu đặt đúng điểm neo của Khương, cổ ngắn, cằm chồng lên cổ áo.
- Dáng đứng: chân dạng rộng, gối hơi gập, thân hơi nghiêng trước, tay gập gần người.
- Vai, khuỷu, hông, gối phải liền ở mọi dáng (thủ, đấm, đá, ngã), không hở khớp.
- Quần dài liền một ống từ hông tới giày.
- Ảnh người thật chỉ để lấy đặc điểm (tóc, kính, đồ), không đổi nét vẽ theo ảnh.
- Xong phải đặt cạnh Duy Khương trong sân đấu để so.

## 7. Nếu dùng AI (Claude Code, Cursor...)

Đưa file này cho nó đọc trước, ví dụ: *"Đọc HUONG-DAN-COLLAB.md rồi sửa chiêu U của Nhật Minh cho ra đòn nhanh hơn, làm trên nhánh mới, chưa merge vào main."*
