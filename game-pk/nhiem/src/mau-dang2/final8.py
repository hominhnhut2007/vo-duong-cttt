from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np, sys
S='/tmp/claude-0/s/165211421353/scratchpad/'; D=S+'ve/'; F=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf',s); BG=(58,62,84,255)
PAD={'thu':18,'hong':18,'chay':86}; CX=42; T=18; CY=115
fr=lambda n,f:Image.open(D+f'd8_{n}_{f}.png'); d1=Image.open(D+'d1.png'); up=lambda im,k:im.resize((im.width*k,im.height*k),0)
def sheet(items,W_,H_,R,Yg,out,guide=True):
    W=Image.new('RGBA',(W_,H_),BG); d=ImageDraw.Draw(W)
    if guide:
        for y in (110,73,46,0): [d.line((x,Yg-y*R,x+10,Yg-y*R),fill=(92,100,130,255),width=2) for x in range(30,W_-30,22)]
    for im,px,py,t,cx in items:
        sh=Image.new('RGBA',W.size,(0,0,0,0)); ImageDraw.Draw(sh).ellipse((cx-30*R,Yg-2*R,cx+30*R,Yg+3*R),fill=(22,24,36,190)); W.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
        big=up(im,R); x,y=cx-px*R,Yg-py*R; L=Image.new('RGBA',W.size,(0,0,0,0)); L.paste(big,(x,y)); W.alpha_composite(L); w=d.textlength(t,font=F(34)); d.text((cx-w/2,Yg+5*R+10),t,font=F(34),fill=(230,235,250,255))
    W.convert('RGB').save(S+out)
A=lambda n:PAD[n]+CX
def ghep(bg,xs,k,f,gy):
    im=bg.copy()
    for n,x in xs:
        if n=='d1': im.alpha_composite(d1,(x-27,gy-111)); continue
        L=Image.new('RGBA',im.size,(0,0,0,0)); L.paste(fr(n,f),(x-A(n),gy-T-CY)); im.alpha_composite(L)
    return up(im,k).convert('RGB')
def gif(fs,out,ms=75):
    st=Image.new('RGB',(fs[0].width,fs[0].height*3)); [st.paste(fs[i],(0,j*fs[0].height)) for j,i in enumerate((0,3,6))]; p=st.quantize(255,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE); q=[f.quantize(palette=p,dither=Image.Dither.NONE) for f in fs]; q[0].save(S+out,save_all=True,append_images=q[1:],duration=ms,loop=0,optimize=False)
if sys.argv[1]=='tinh':
    sheet([(d1,27,111,'Dạng 1 (đang có)',330),(fr('thu',2),A('thu'),T+CY,'Dạng mới: dáng thủ',1080),(fr('hong',1),A('hong'),T+CY,'Dạng mới: chống hông',1900)],2360,1400,10,1250,'mau-nhiem-v8.png')
    sheet([(fr('chay',0),A('chay'),T+CY,'Dạng mới: đang chạy',1250)],1900,1500,10,1360,'mau-nhiem-v8-chay.png',False)
elif sys.argv[1]=='dong':
    b=Image.new('RGBA',(424,150),BG); gif([ghep(b,[('thu',56),('hong',168),('chay',368)],4,f,136) for f in range(8)],'mau-nhiem-v8-dong.gif')
else:
    bg=Image.open('/home/user/vo-duong-cttt/game-pk/dau/assets/map-truong.png').convert('RGBA').crop((170,255,550,445)); gif([ghep(bg,[('d1',40),('thu',120),('chay',312)],4,f,412-255) for f in range(8)],'mau-nhiem-v8-trong-san.gif'); ghep(bg,[('d1',40),('thu',120),('chay',312)],4,2,412-255).save(D+'san.png')
