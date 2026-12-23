# Vẽ chữ Hán bút lông (font Yuji Boku, giấy phép OFL) thành ảnh 1 bit 44x44 nhúng vào luc.js. Tham số: thư mục chứa các file woff của @fontsource/yuji-boku
import sys, glob, io, base64
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
CH = '斬逆刺月掃降氣龍閃劍空反拿墜鑽爆滅域絶入崩返'
fonts = {}
for f in glob.glob(sys.argv[1] + '/*-400-normal.woff'):
    t = TTFont(f); cm = t.getBestCmap(); need = [c for c in CH if ord(c) in cm and c not in fonts]
    if need:
        t.flavor = None; b = io.BytesIO(); t.save(b)
        for c in need: fonts[c] = b.getvalue()
print('thiếu:', [c for c in CH if c not in fonts]); N = 44; out = {}; sheet = Image.new('L', (N * 11 * 2, N * 2 * 2))
for i, c in enumerate(CH):
    if c not in fonts: continue
    F = ImageFont.truetype(io.BytesIO(fonts[c]), 400); x0, y0, x1, y1 = F.getbbox(c); im = Image.new('L', (x1 - x0, y1 - y0)); ImageDraw.Draw(im).text((-x0, -y0), c, 255, font=F)
    s = min(N / im.width, N / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); o = Image.new('L', (N, N)); o.paste(im, ((N - im.width) // 2, (N - im.height) // 2)); o = o.point(lambda v: 255 if v > 105 else 0)
    bits = o.convert('1').tobytes(); out[c] = base64.b64encode(bits).decode(); sheet.paste(o.resize((N * 2, N * 2), 0), (i % 11 * N * 2, i // 11 * N * 2))
sheet.save('/tmp/yj/sheet.png'); open('/tmp/yj/han.js', 'w', encoding='utf8').write('const HAN_BIT = {' + ', '.join(f"{c}: '{v}'" for c, v in out.items()) + '};\n')
