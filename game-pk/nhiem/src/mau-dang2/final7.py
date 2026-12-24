from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
S='/tmp/claude-0/s/165211421353/scratchpad/'; D=S+'ve/'; R=10; F=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf',s); BG=(78,84,108,255); CX,CY=36,115
I={n:Image.open(D+f'f7_{n}.png') for n in ('thu','hong')}; d1=Image.open(D+'d1.png'); up=lambda im,k:im.resize((im.width*k,im.height*k),0)
W=Image.new('RGBA',(2060,1370),BG); d=ImageDraw.Draw(W); Yg=1230
for y in (110,73,46,0): [d.line((x,Yg-y*R,x+10,Yg-y*R),fill=(112,120,150,255),width=2) for x in range(30,2030,22)]
for im,px,py,t,cx in ((d1,27,111,'Dạng 1 (đang có)',340),(I['thu'],CX,CY,'Mẫu mới: dáng thủ',1010),(I['hong'],CX,CY,'Mẫu mới: chống hông',1700)):
    sh=Image.new('RGBA',W.size,(0,0,0,0)); ImageDraw.Draw(sh).ellipse((cx-310,Yg-22,cx+310,Yg+34),fill=(30,32,46,190)); W.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10))); W.alpha_composite(up(im,R),(cx-px*R,Yg-py*R)); w=d.textlength(t,font=F(34)); d.text((cx-w/2,1300),t,font=F(34),fill=(230,235,250,255))
W.convert('RGB').save(S+'mau-nhiem-v7.png')
W=Image.new('RGBA',(1840,960),BG); im=I['thu']
c=im.crop((14,3,56,47)); W.alpha_composite(up(c,21),(20,18)); c=im.crop((8,66,58,112)); W.alpha_composite(up(c,18),(920,70)); W.convert('RGB').save(S+'mau-nhiem-v7-can-canh.png')
bg=Image.open('/home/user/vo-duong-cttt/game-pk/dau/assets/map-truong.png').convert('RGBA').crop((170,255,550,445))
for im,px,py,x in ((d1,27,111,80),(I['thu'],CX,CY,190),(I['hong'],CX,CY,300)): bg.alpha_composite(im,(x-px,412-255-py))
up(bg,4).convert('RGB').save(S+'mau-nhiem-v7-trong-san.png')
for n,a in (('dạng 1',d1),('thủ',I['thu']),('chống hông',I['hong'])):
    m=np.asarray(a)[...,3]>128; r=np.where(m.any(1))[0]; print(n,'cao',r[-1]-r[0]+1)
