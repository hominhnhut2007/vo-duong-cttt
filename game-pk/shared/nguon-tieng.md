# Nguồn tiếng của game

Mọi tiếng trong `tieng.js` và nhạc trong `nhac/` ghép từ bản thu thật có giấy phép CC0 (dùng tự do, không cần ghi công):

- Bộ hiệu ứng: Kenney (impact, RPG, sci-fi, interface), OpenGameArt và Freesound (phần CC0) lấy qua gói npm `game-sound-effects`; gói npm `fastmotion-sfx`.
- Nhạc cụ: VSCO 2 Community Edition (dây, kèn, sáo, trống) và VCSL (đàn tranh, trống lớn, cồng).

Giai điệu và hoà âm của ba bài (`menu`, `danh1`, `danh2`) viết riêng cho game. Tiếng bass gằn và hi-hat trong `danh2` tạo bằng code.
`nhac/*.mp3` có 0,3 giây dư ở đầu và cuối để lặp liền mạch; độ dài vòng lặp khai trong `NHAC` ở `am.js`.
