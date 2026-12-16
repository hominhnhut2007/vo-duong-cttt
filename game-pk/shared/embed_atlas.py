"""Nhúng atlas.png của Duy Khương và Diệp Thác vào atlas_data.js (data URI).
Lý do: mở trang bằng cách bấm đúp file (file://) thì ảnh nạp từ file bị trình duyệt coi là "tainted",
getImageData (bước chốt pixel trong shared/style.js) bị chặn và nhân vật không hiện. Ảnh data URI thì không bị.
Mỗi lần chạy lại build_atlas.py (đổi sprite) thì chạy lại file này: python shared/embed_atlas.py"""
import base64, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
for d in ('duy-khuong', 'diep-thac'):
    png = open(os.path.join(ROOT, d, 'atlas.png'), 'rb').read()
    open(os.path.join(ROOT, d, 'atlas_data.js'), 'w', encoding='utf8').write("window.ATLAS_DATA='data:image/png;base64," + base64.b64encode(png).decode() + "';")
    print(d, len(png) // 1024, 'KB')
