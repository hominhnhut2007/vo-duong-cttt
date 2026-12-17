"""Gói code và sprite của các nhân vật vào bundle.js, để mở dau/index.html trực tiếp từ file vẫn chạy.
Chạy qua máy chủ (http) thì không cần: sân đấu đọc thẳng file gốc.
Sửa nhân vật xong, muốn bản mở bằng file cập nhật theo thì chạy lại: python build.py"""
import base64, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = {'duy-khuong': ['atlas', 'rig', 'moves', 'power', 'viewer'],
         'diep-thac': ['atlas', 'rig', 'moves', 'power', 'ult', 'form3', 'voice', 'audio', 'viewer'],
         'minh-nhut': ['rig', 'moves', 'power', 'ult', 'viewer'],
         'nhat-minh': ['rig', 'moves', 'power', 'viewer']}
out = {}
for folder, names in FILES.items():
    d = os.path.join(HERE, '..', folder)
    for n in names:
        out[f'../{folder}/{n}.js'] = open(os.path.join(d, n + '.js'), encoding='utf8').read()
    if os.path.exists(os.path.join(d, 'atlas.png')):
        out[f'../{folder}/atlas.png'] = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(d, 'atlas.png'), 'rb').read()).decode()
with open(os.path.join(HERE, 'bundle.js'), 'w', encoding='utf8') as f:
    f.write('window.BUNDLE=' + json.dumps(out, ensure_ascii=False) + ';')
print('bundle.js', os.path.getsize(os.path.join(HERE, 'bundle.js')) // 1024, 'KB')
