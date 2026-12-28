# Nguồn tiếng của game

Mọi tiếng trong `tieng.bin` và nhạc trong `nhac/` ghép từ bản thu có giấy phép CC0 (dùng tự do, không cần ghi công):

- Bộ hiệu ứng: Kenney (impact, RPG, sci-fi, interface, Voiceover Fighter), OpenGameArt và Freesound (phần CC0) qua gói npm `game-sound-effects`; gói npm `fastmotion-sfx`.
- OpenGameArt, bản gương CC0 `github.com/zuujis-cc0`: 37 Hits/Punches, 40 Wet Towel on Body, 12 Wet Towel on Floor, 20 Sword Sound Effects, Medieval Weapon Impacts, 150 Combat Sound Effects, Electricity Game Sound Pack, Deep Bone Crack, Male Grunt/Yelling Sounds, 15 Vocal Male Strain/Hurt, Male Dead Voice, Voice Clip Pack Male Adventurer, CC0 Deep Monster Roar, Explosions, Water Splash, tiếng xe cộ, chim, gió, sóng, đám đông, vỗ tay.
- Nhạc cụ: VSCO 2 Community Edition (dây, kèn, sáo, trống), VCSL (đàn tranh, trống lớn, cồng), `sfzinstruments/aliexpress-erhu` (đàn nhị).

Giai điệu và hoà âm viết riêng cho game. Tiếng guitar điện, bass gằn, hi-hat và cú dộng trầm tạo bằng code.
`nhac/*.mp3` có 0,3 giây dư ở đầu và cuối để lặp liền mạch; độ dài vòng lặp khai trong `NHAC` ở `am.js`.
