# Võ đường CTTT

Game đối kháng 2D pixel art, 1 đấu 1, chạy ngay trên trình duyệt. Không cần cài gì.

Chơi online: https://hominhnhut2007.github.io/vo-duong-cttt/

Muốn làm chung: xem [HUONG-DAN-COLLAB.md](HUONG-DAN-COLLAB.md).

## Cách mở game

1. Tải project về (nút **Code → Download ZIP** trên GitHub) rồi giải nén.
2. Mở file **`index.html`** (hoặc `game-pk/dau/index.html`) bằng Chrome hoặc Edge, bấm đúp là chạy.

## Chọn chế độ và nhân vật

Các nút bên dưới màn hình game:

| Nút | Làm gì |
|---|---|
| 1 người đấu máy | Bạn là người 1, máy điều khiển người 2 |
| 2 người | Hai người chơi chung một bàn phím |
| Xem máy đấu máy | Cả hai bên do máy điều khiển |
| P1 / P2 ⟳ | Bấm để đổi nhân vật của mỗi bên |
| Đấu lại (R) | Đấu máy, xem máy đấu, luyện tập: đánh lại từ đầu. Đấu 2 người (cùng máy hoặc online): giữa hiệp không có tác dụng, hết hiệp thì sang hiệp sau và giữ tỉ số, hết trận thì trận mới. Qua hiệp giữ nguyên dạng và năng lượng |
| Nạp đầy cả hai (3) | Chỉ ở luyện tập. Đầy năng lượng để thử tuyệt kỹ |
| Xem chậm (T) | Chỉ ở luyện tập. Chạy chậm để xem chiêu |

Nhân vật: **Duy Khương**, **Diệp Thác**, **Minh Nhựt**, **Nhật Minh**.

## Phím điều khiển

Trong game bấm `H` (ở menu hoặc giữa trận) để mở bảng hướng dẫn cho người mới: phím, thủ và parry, biến hình, chiêu và combo của từng tướng, danh sách bài thử cho tester. Đang đánh mà mở bảng thì trận tạm dừng, trừ khi đấu online.

| | Người 1 | Người 2 |
|---|---|---|
| Chạy trái / phải | `A` / `D` | `←` / `→` |
| Thủ (giữ) | `S` | `↓` |
| Đánh (bấm liên tục ra combo) | `J` | `,` hoặc numpad 1 |
| Nhảy | `K` | `.` hoặc numpad 2 |
| Lướt | `L` | `/` hoặc numpad 3 |
| Phá combo (khi đang bị đánh, 1 vạch) | `O` | `/` hoặc numpad 3 |
| Chiêu | `U` | `;` hoặc numpad 4 |
| Tuyệt kỹ | `I` | `'` hoặc numpad 5 |
| Biến hình | `J` + `K` cùng lúc | hai phím đánh và nhảy cùng lúc |
| Vật (bắt người đang thủ) | `J` + `L` cùng lúc | hai phím đánh và lướt cùng lúc |

Nhóm `J` luôn là đòn đánh thường, nhóm `U` luôn là chiêu (người 2 thay bằng phím mũi tên tương ứng):

- `J`, `S` + `J`, `W` + `J` (tùy nhân vật), nhảy rồi `J`: đấm, đá, chém
- `U`, `W` + `U`, `S` + `U`, nhảy rồi `U`: chiêu, không tốn năng lượng, mỗi lần bấm ra một chiêu
- `I`, `W` + `I`, `S` + `I`, nhảy rồi `I`: tuyệt kỹ, tốn năng lượng
- Giữ `S` để thủ, nhìn vạch xanh dưới thanh máu: thủ lâu hay bị đánh liên tục thì vạch tụt, hết vạch là bể thủ và choáng nửa giây
- Bấm `S` đúng lúc đòn chạm người là **parry**: không mất máu, địch đứng hở. Chiêu nào cũng parry được, trừ đòn vật. Bấm liên tục thì không ăn
- Đại tuyệt chiêu: giữ `S` thì chỉ mất một nửa máu, bấm `S` đúng nhát trúng đầu tiên thì huỷ luôn chiêu
- Đang thu đòn đánh thường mà giữ `S` thì vào thế thủ luôn

## Mẹo chơi

- Đánh trúng rồi bấm tiếp `U`, `W`+`U`, `S`+`U`, `I` hoặc `L` để nối combo. Combo càng dài thì sát thương càng giảm.
- Mỗi nhân vật có **dạng 2** mạnh hơn, mở bằng `J` + `K` khi đầy thanh năng lượng (hoặc thanh riêng của nhân vật). Điều kiện nằm ở trang xem thử riêng của từng nhân vật (bên dưới).
- Đòn nặng mới làm khựng được nhân vật ở dạng 2.

## Xem thử từng nhân vật

Mở các trang này để thử từng chiêu bằng nút bấm, có bot đánh trả:

- `game-pk/duy-khuong/index.html`
- `game-pk/diep-thac/index.html`
- `game-pk/minh-nhut/index.html`
- `game-pk/nhat-minh/index.html` 
