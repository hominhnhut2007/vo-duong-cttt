# Đôi crocs tím vẽ tay từng pixel theo ảnh mẫu (quai sau, khoá tròn, lỗ thoáng, gai đế, sticker). Chạy SAU ao_trang.py và cat_dang2.py.
import re, io, base64
from PIL import Image
G = """
............oooooo.........
....oSSSSSSohhhhho.........
ooo.oSSSSSohhllllbo........
obboSSSSSohhlldddlo........
obbmoSSSohhlldlllkbo.......
oobbmoSohhlddllllllloo.....
obodbbdddhldllyylklllkloo..
ohhodhkhdldlllyyllllklllklo
ommmdhkhdbbllllllkllklllllo
obbbmdddmmbbhhhhhhhhhhlkklo
omblbmmmbbmkkbbkkbbkkbbkkbo
omlblbmoobmkkbbkkbbkkbbmmbo
oommmmoo.ohllmmmmmmmmhlllo.
..oooo....obbbbbbbbbbbbmo..
...........omomomomomomo...
""".split()
assert all(len(r) == 27 for r in G) and len(G) == 15, [len(r) for r in G]
C = dict(o=(27, 18, 44), k=(38, 20, 70), d=(70, 38, 132), m=(98, 62, 176), b=(130, 90, 208), l=(166, 126, 234), h=(204, 170, 255), S=(212, 162, 108), y=(255, 210, 84), p=(255, 128, 220))
def draw(rows):
    im = Image.new('RGBA', (27, 15))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != '.': im.putpixel((x, y), C[c] + (255,))
    return im
R = draw(G); L = draw([r[::-1].replace('y', 'p') for r in G])
s = open('rig.js', encoding='utf8').read(); m = re.search(r"base64,([A-Za-z0-9+/=]+)", s)
A = Image.open(io.BytesIO(base64.b64decode(m[1]))).convert('RGBA'); H0 = 540
at = Image.new('RGBA', (A.width, H0 + 16)); at.paste(A.crop((0, 0, A.width, H0)), (0, 0)); at.paste(L, (0, H0)); at.paste(R, (28, H0))
b = io.BytesIO(); at.save(b, 'PNG'); s = s[:m.start(1)] + base64.b64encode(b.getvalue()).decode() + s[m.end(1):]
s = re.sub(r"ftL: \[[^\]]*\]", f"ftL: [0, {H0}, 27, 15, 19, 2]", s, count=1); s = re.sub(r"ftR: \[[^\]]*\]", f"ftR: [28, {H0}, 27, 15, 7, 1]", s, count=1)
open('rig.js', 'w', encoding='utf8').write(s)
