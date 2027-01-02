"""Gói code và sprite của các nhân vật vào bundle.js, để mở dau/index.html trực tiếp từ file vẫn chạy.
Chạy qua máy chủ (http) thì không cần: sân đấu đọc thẳng file gốc.
Sửa nhân vật xong, muốn bản mở bằng file cập nhật theo thì chạy lại: python build.py"""
import base64, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = {'duy-khuong': ['rig', 'moves', 'power', 'kiem', 'linh', 'canmat', 'canh', 'luc', 'giong-loa', 'loa-am', 'ulti2', 'vung', 'combo', 'thang', 'viewer', '../shared/bo-phim', 'chieu', 'quy'],
         'diep-thac': ['atlas', 'rig', 'mau', 've', 'moves', 'power', 'ult', 'voice', 'audio', 'thang', 'viewer', '../shared/bo-phim', 'chieu'],
         'minh-nhut': ['rig', 'moves', 'power', 'ult', 'mo', 'thang', 'viewer', '../shared/bo-phim', 'chieu'],
         'silent-ragebaiter': ['rig', 'dang2', 'moves', 'power', 'lua', 'ult', 'bien', 'thang', 'viewer', '../shared/bo-phim', 'chieu'],
         'nhat-minh': ['rig', 'bong', 'vua', 'rong', 'moves', 'power', 'ult', 'mo', 'thang', 'viewer', '../shared/bo-phim', 'chieu', 'hukhong'],
         'le-khoi': ['rig', 'moves', 'power', 'sam', 'ult', 'bien', 'thang', 'viewer', '../shared/bo-phim', 'chieu'],
         'anh-khoa': ['rig', 'chua-te', 'moves', 'luc', 'loi', 'power', 'ult', 'thang', 'viewer', '../shared/bo-phim', 'chieu'],
         'khoa-x': ['rig', 'vu-tru', 'than-ao.parts', 'than-ao', 'than-the', 'vu-fx', 'vu-phep', 'moves', 'power', 'ult', 'thang', 'viewer', '../shared/bo-phim', 'chieu', 'quy-anh'],
         'nhiem': ['rig', 'dang2', 'moves', 'power', 'gio', 'lua', 'set', 'hon', 'phut90', 'thang', 'viewer', '../shared/bo-phim', 'chieu'],
         'a-a': ['rig', 'moves', 'chat', 'luc', 'power', 'mo', 'thang', 'viewer', '../shared/bo-phim', 'chieu'],
         'apollo': ['rig', 'hai-rig', 'moves', 'power', 'luc', 'ult', 'mo', 'thang', 'viewer', '../shared/bo-phim', 'chieu', 'thaiduong', 'choiloa', 'chat-nuoc', 'haithan', 'hai-ult', 'hai-canh', 'nhat-canh'],
         'nguyen-nguyen': ['manh', 'rig', 'nuoc', 'kiem', 'moves', 'power', 'ult', 'thang', 'viewer', '../shared/bo-phim', 'chieu'],
         'idol': ['rig', 'moves', 'power', 'luc', 'ult', 'mo', 'thang', 'viewer', '../shared/bo-phim', 'chieu'],
         'gia-tuan': ['rig', 'moves', 'power', 'luc', 'ran', 'ult', 'mo', 'thang', 'viewer', '../shared/bo-phim', 'chieu']}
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

# đóng số phiên bản mới vào index.html (?v=...), để người chơi trên web luôn tải bản mới thay vì bản trình duyệt còn giữ
import re, time
V = time.strftime('%Y%m%d%H%M')
p = os.path.join(HERE, 'index.html'); h = open(p, encoding='utf8').read()
h = re.sub(r'\?v=\d+', '?v=' + V, h); h = re.sub(r'window\.VER="\d+"', f'window.VER="{V}"', h)
open(p, 'w', encoding='utf8').write(h); print('phiên bản', V)
open(os.path.join(HERE, 'version.txt'), 'w').write(V + '\n') # trang đang mở so số này trước mỗi trận để biết đã có bản mới (banMoi trong arena.js)
