# Mẫu pixel đúng chất dạng 1: cùng lưới 1 pixel, đầu là pixel gốc dạng 1, đồ dùng màu và kiểu dệt caro của quần dạng 1
import os; os.environ['RS']='5'; import sys; import numpy as np; from PIL import Image
import render6 as R; from render6 import *; import dau
hx=lambda s:np.array([[int(c[i:i+2],16) for i in (1,3,5)] for c in s.split()],float)
RED=hx('#2b1016 #491a1f #652527 #83302f #a03b39 #bb4942 #d05e50'); BLU=hx('#141325 #1d203f #28305c #33407b #40509c #4e66ba #6a86d2'); SKN=hx('#5a332d #865645 #a87a5e #c29c7a #d0ac87 #d8b690 #e2c49e'); HRP=hx('#0b090c #110f13 #19171c #232127 #302e36 #413f49 #595863')
OUT=(24,14,22); CX,CY,WW,HH=42,115,84,120           # gốc: giữa hai chân, đất = hàng CY
SEV=['########','########','##...###','.....##.','....###.','....##..','...###..','...##...','..###...','..##....','..##....']
h2=lambda s:tuple(int(s[i:i+2],16) for i in (1,3,5))
LEAN,YAWC=13,34
def chay():
    b=BT(); a=np.radians(-LEAN); Rz=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]]); hip=V(0,46,0)
    b.T=Rz@ry(YAWC)@np.diag([.60,.438,.60]); b.o=V(0,145,0); b.c=hip+Rz@(V(-1.0,70,-1)-hip); b.ks=.56; torso(b); b.Ti=np.linalg.inv(b.T); b.To,b.Tc,b.Tm=b.o.copy(),b.c.copy(),b.T.copy(); b.T=np.eye(3); b.o=b.c=np.zeros(3); b.ks=1.
    J={}; d=nz(V(.93,0,.36)); up=V(0,1,0); dirn=lambda g:d*np.sin(np.radians(g))-up*np.cos(np.radians(g))    # góc tính từ phương thẳng đứng, dương = ra trước
    y=np.radians(YAWC); side=V(np.cos(y),0,-np.sin(y))
    for q,th,sh,ft,p in ((-1,68,-22,62,(THR,SHR,FTR)),(1,-21,-49,-4,(THL,SHL,FTL))):       # chân gần nhấc gối trước, chân xa đạp sau; ống chân luôn gập ra sau đùi
        H=hip+side*q*4.6; K=H+dirn(th)*20; A=K+dirn(sh)*22; J['leg',q]=leg4(b,q,H,K,A,ft,p,d)
    sh_=lambda q:hip+Rz@(V(0,69.3,0)+side*q*11.6-hip)
    S=sh_(-1); E=S+nz(dirn(-52)-side*.28)*13.9; W=E+nz(dirn(40)+side*.10)*10.6; J['arm',-1]=arm3(b,-1,S,E,W,fist3(W-E,nz(side+V(0,.1,0)),.86,-1),(UAR,FAR,HAR))
    S=sh_(1); E=S+nz(dirn(46)+side*.22)*13.9; W=E+nz(dirn(142)-side*.12)*10.6; J['arm',1]=arm3(b,1,S,E,W,fist3(W-E,V(-.45,.05,.9),.86),(UAL,FAL,HAL)); return b,J
def leg4(b,q,H,K,A,ft,parts,d,w=.77,ws=.84):    # như leg3 nhưng bàn chân xoay theo cổ chân (nhấc khỏi đất được)
    TH,SH,FT=parts; n0=len(b.L); t,s=leg3(b,q,H,K,A,V(A[0]+8,2.3,A[2]+2),parts,w,ws); b.L=[l for l in b.L if not (l[0]!='G' and int(float(l.split()[1]))==FT)]
    f=nz(d*np.cos(np.radians(ft-62+0 if ft>0 else ft))+V(0,1,0)*np.sin(np.radians(ft-62 if ft>0 else ft))) if False else None
    sd=nz(A-K); fw=nz(d-sd*(d@sd)); ang=np.radians(14 if q<0 else 50); f=nz(fw*np.cos(ang)+sd*np.sin(ang)); heel=A+sd*2.2-f*1.2; toe=heel+f*10.5; u=nz(-sd-f*(-sd@f))
    b.C(FT,A-sd*.4,heel+u*.4,2.8,2.8,1.3); b.C(FT,heel+u*.6,toe-f*1.6,2.9,2.1,1.4); b.E(FT,toe-f*3.3,(3.3,2.0,4.2),1.0,np.array([np.cross(u,f),u,f])); J_=(t,s); print(q,'cổ chân',A.round(1),'mũi',toe.round(1)) if os.environ.get('INFO') else None; return J_
R.chay=chay
def khuyu(S,E0,W,a=13.9,b=10.6):                # đặt lại khuỷu để cánh tay 13.9, cẳng tay 10.6 đúng dạng 1
    v=W-S; d=np.linalg.norm(v); v=v/d; x=(a*a-b*b+d*d)/(2*d); o=E0-S; o=nz(o-v*(o@v)); return S+v*x+o*np.sqrt(max(a*a-x*x,0))
def hong():
    b=BT(); put_torso(b,YAW); J={}; legs(b,J); Y=[51.6,50.0,48.4,46.9]
    S,W=V(-13.4,69,-1),V(-14.2,53.2,3.0); J['arm',-1]=arm3(b,-1,S,khuyu(S,V(-22.4,60.4,-3.5),W),W,hip3([(-11.6,y,5.2-abs(i-1)*.3) for i,y in enumerate(Y)],[(-6.2+.25*i,y-1.0,7.0) for i,y in enumerate(Y)]),(UAR,FAR,HAR))
    S,W=V(10.6,69.3,-2.5),V(11.8,53.2,2.0); J['arm',1]=arm3(b,1,S,khuyu(S,V(19.6,60.8,-4.5),W),W,hip3([(9.6,y,4.2-abs(i-1)*.3) for i,y in enumerate(Y)],[(5.0-.25*i,y-1.0,7.2) for i,y in enumerate(Y)]),(UAL,FAL,HAL)); return b,J
R.hong=hong
def head():
    a,hair,L,_=dau.one(); a=a.copy(); n=np.clip((L-70)/118,0,1); i=np.clip((n**1.35*6.4).astype(int),0,6); a[hair,:3]=HRP[i[hair]]
    p=lambda y,xs,c:[a.__setitem__((y,x),(*h2(c),255)) for x in (xs if hasattr(xs,'__iter__') else (xs,))]
    # tóc bết: hai lọn rủ hai bên trán, trán vẫn hở như dạng 1
    p(11,(17,18),'#19171c'); p(12,(17,),'#19171c'); p(12,18,'#8a6350'); p(13,(16,17),'#19171c'); p(14,16,'#19171c'); p(15,(15,16),'#19171c'); p(14,17,'#a87a5e'); p(13,18,'#b88f6e'); p(15,17,'#b88f6e'); p(11,(22,23),'#19171c'); p(12,23,'#19171c'); p(13,24,'#19171c'); p(14,24,'#19171c'); p(12,22,'#a87a5e'); p(13,23,'#a87a5e'); p(11,20,'#19171c'); p(12,20,'#19171c'); p(13,20,'#232127'); p(12,21,'#b88f6e'); p(13,21,'#b88f6e'); p(14,20,'#c29c7a')
    # mày cau đè xuống, mắt nâu đen
    p(16,(12,13),'#1f1a1f'); p(17,(12,13,14,15,16),'#1f1a1f'); p(17,17,'#a87a5e'); p(18,(15,16,17,18),'#231c20'); p(18,(12,13,14),'#4d484a'); p(16,(25,26),'#1f1a1f'); p(17,(23,24,25),'#1f1a1f'); p(17,26,'#7a5344'); p(18,(21,22,23),'#231c20'); p(18,(24,25),'#4d484a'); p(17,(19,),'#b48a69'); p(17,21,'#b48a69'); p(18,(19,20),'#b48a69'); p(16,20,'#c29c7a')
    p(19,(13,14,15,16,17),'#1b1518'); p(19,(22,23,24),'#1b1518'); p(19,12,'#8d8a86'); p(19,(18,21),'#8d8a86'); p(19,(19,20),'#6d6a6a'); p(20,13,'#e6ded0'); p(20,14,'#c9beb0'); p(20,15,'#2a1a14'); p(20,16,'#4a2c1a'); p(20,17,'#a87a5e'); p(20,22,'#e6ded0'); p(20,23,'#2a1a14'); p(20,24,'#4a2c1a'); p(21,(14,15,16),'#b08565'); p(21,(23,24),'#b08565')
    # môi mím: đường thẳng, khoé trễ, cằm gồng
    p(26,(17,18,19,20,21),'#cfa985'); p(27,(17,18,19,20),'#84503f'); p(27,21,'#a9785d'); p(27,16,'#c29c7a'); p(28,(16,),'#c9a27d'); p(28,(17,18,19,20,21),'#d3ae88'); p(29,(18,19,20),'#b58a6e'); p(30,(18,19),'#cda681')
    # vết thương: trợt má, nứt mày rỉ máu, bầm, rách môi, bụi
    for y,xs,c in ((24,(12,14),'#c99477'),(25,(13,15),'#c99477'),(26,(12,14),'#c99477'),(24,(13,15),'#a65448'),(25,(12,),'#a65448'),(25,(14,),'#8a3432'),(26,(13,),'#a65448')): p(y,xs,c)
    for y,x,c in ((16,13,'#8a2c2c'),(17,13,'#5c1a1e'),(18,12,'#7a2226'),(19,11,'#7a2226'),(20,11,'#8f302f'),(21,11,'#7a2226'),(22,10,'#7a2226'),(23,10,'#8f302f'),(24,10,'#6a1e22')): p(y,x,c)
    for y,x,c in ((24,23,'#b58a78'),(24,24,'#9a6b6c'),(25,24,'#a87a70'),(24,22,'#c9a47c')): p(y,x,c)
    p(27,20,'#6e2024'); p(28,20,'#9a3a36')
    for y,x in ((28,13),(28,14),(29,14),(29,15),(27,12),(27,13)): a[y,x,:3]=a[y,x,:3]*np.array((.90,.85,.80))
    return a
def arms():                                     # cẳng tay và nắm tay: đúng pixel dạng 1, chỉ đổi sang màu găng đỏ
    a=np.asarray(Image.open(D+'/d1.png').convert('RGBA')).astype(float); L=a[...,:3]@np.array([.3,.59,.11]); yy,xx=np.mgrid[:113,:57]; sk=(a[...,3]>200)&(a[...,0]-a[...,2]>26)&(L>62); A1=sk&(xx<=25)&(yy>=41)&(yy<=58); A2=sk&(xx>=39)&(yy>=31)&(yy<=52); v=np.clip((L-82)/100,0,1); i=np.clip((v**1.7*6.6+.2).astype(int),0,6); out=np.zeros((113,57,4)); k=A1|A2; out[k,:3]=RED[i[k]]; out[k,3]=255; jt=np.random.default_rng(5).normal(0,2,(113,57,1)); out[k,:3]=np.clip(out[k,:3]+jt[k],0,255); ch=(a[...,3]>200)&(np.ptp(a[...,:3],axis=-1)<16)&(L>58)&(xx>=17)&(xx<=30)&(yy>=33)&(yy<=41); return out,(A1,A2),ch,a
def body(n,seed=3):
    R.X0,R.X1=(-38,38) if n=='chay' else (-31,31)
    b,J,H,w,h=R.geom(n); k=R.K; hit=H[...,9]>=0; P=H[...,:3].astype(float); part=H[...,9].astype(int); grp=H[...,7].astype(int); N=H[...,3:6].astype(float); Z=np.where(hit,P[...,2],-999.); PL=(P-b.Tc)@b.Ti.T+b.To; X,Y=P[...,0],P[...,1]; x,y,zl=PL[...,0],PL[...,1],PL[...,2]; ax=np.abs(x); tor=hit&(grp==0); body_=hit&np.isin(grp,(0,1,2)); gv=lambda d,s:np.exp(-(d/s)**2); hand=hit&np.isin(part,(HAL,HAR))
    fr=tor&(zl>-2); cav=fr*(.8*gv(x,.9)*sm(94,99,y)*sm(148,141,y))
    for yy in (121.2,113.4,105.6): cav+=fr*.7*gv(y-yy-.018*x*x,1.1)*sm(9.6,7.6,ax)
    cav+=fr*.7*gv(ax-9.4,1.0)*sm(98,103,y)*sm(130,125,y); yp=129.2+.030*(ax-8.5)**2*np.where(ax>8.5,1.9,.5); cav+=fr*1.0*gv(y-yp,1.3)*sm(18.5,16,ax); cav=np.clip(cav,0,1)
    Lk=nz(V(-.42,.62,.66)); dif=np.clip(N@Lk*.62+.38,0,1); ao=np.clip(1-H[...,6]*1.7,.1,1); L=(.10+.86*dif**1.25)*(.30+.70*ao); L*=1-.42*cav
    fx=np.interp(y,[84,90,95,104,112,119,124,127,129,131],[1.8,4.6,6.4,7.8,9.0,11.0,13.4,16,19.5,40]); blue=body_&(np.where((y>83)&~((n=='chay')&(grp>0)),ax-fx,9.)>0)&((y<131)|((n=='chay')&(grp>0))); sole=np.zeros((h,w),bool)
    for g,q in ((1,-1),(2,1)):
        th,sh=J['leg',q]; m=hit&(grp==g); a,t=ang(sh,P); bt=m&(t>.15-.07*np.cos(a))&(Y<34); blue&=~bt; sole|=m&(Y<1.3)
        a,t=ang(th,P); o=np.sign(th.s@V(q,0,0)); d1=(a*o-.62)*5.2-1.2*(t-.45); d2=(a*o+.52)*5.0+3.2*(t-.62); cv=.6*gv(d1,.7)*sm(.16,.34,t)*sm(.92,.74,t)+.6*gv(d2,.7)*sm(.38,.55,t)*sm(.97,.86,t); L[m&~bt]*=1-.40*np.clip(cv,0,1)[m&~bt]
    cl=153.0-.02*x*x+zl*.12; nk=hit&(part==NECK)&(y>cl); mat=np.full((h,w),-1); mat[hit]=0; mat[blue]=1; mat[nk]=2
    B=lambda M:M.reshape(h//k,k,w//k,k).swapaxes(1,2).reshape(h//k,w//k,k*k); Mb=B(mat); on=(Mb>=0).mean(-1)>=.5; m=np.stack([(Mb==c).sum(-1) for c in range(3)],-1).argmax(-1); s=Mb==m[...,None]; av=lambda M:(B(M)*s).sum(-1)/np.maximum(s.sum(-1),1)
    lum=av(L); z=np.where(on,av(Z),-999); hd=av(hand*1.)>.5; so=av(sole*1.)>.5; g_=np.where(on,np.round(av(grp*1.)),-1)
    v=np.clip((lum-.13)/.66,0,1)**1.08; idx=v*6.6; hh,ww=on.shape; yy,xx=np.mgrid[:hh,:ww]; rng=np.random.default_rng(seed)
    # dệt caro như vải quần dạng 1: ô xen kẽ, đậm ở vùng sáng vừa, có chỗ mòn
    n0=rng.random((hh//4+2,ww//4+2)); worn=np.kron(n0,np.ones((4,4)))[:hh,:ww]; keep=np.where(g_==0,.16,np.where(g_>=3,.55,.62)); wv=((xx+yy)%2==0)&(m==0)&~hd&(v>.20)&(worn>keep); idx=np.where(wv,idx-np.where(g_==0,.95,.80),np.where((m==0)&~hd,idx+.15,idx)); fg=hd&(yy%2==0)&(n=='hong'); idx=np.where(fg,idx-1.3,idx); idx+=rng.normal(0,.16,idx.shape)
    near=np.full((hh,ww),-999.)
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): near=np.maximum(near,shift(z,dy,dx,-999.))
    st=on&(near-z>1.9); st2=on&(near-z>.9)&~st; ii=np.clip(np.floor(idx),0,6).astype(int); ii[st]=0; ii[st2]=np.maximum(ii[st2]-2,0); ii[so]=np.minimum(ii[so],1); T=np.stack([RED,BLU,SKN]); C=T[m,ii]+rng.normal(0,2.2,(hh,ww,1)); C[st]=C[st]*.75
    fa=av(np.isin(part,(FAL,FAR,HAL,HAR))*1.)>.5; bo=av(((Y<34)&~blue&body_&(grp!=0))*1.)>.5
    cu=bo&~shift(bo.astype(float),1,0).astype(bool)&on; C[cu]=RED[1]; C[shift(cu.astype(float),1,0).astype(bool)&bo]=RED[5]; sk_=on&(m==2); co=on&(m==0)&(shift(sk_.astype(float),1,0)>0); C[co]=RED[1]; im=np.zeros((HH,WW,4)); oy,ox=CY-R.Y1,CX+R.X0; im[oy:oy+hh,ox:ox+ww,:3]=np.where(on[...,None],C,0); im[oy:oy+hh,ox:ox+ww,3]=on*255; G_=np.full((HH,WW),-1.); G_[oy:oy+hh,ox:ox+ww]=g_; F_=np.zeros((HH,WW),bool); F_[oy:oy+hh,ox:ox+ww]=fa&on; return np.clip(im,0,255),G_,F_
HO={'chay':(5,-1)}
def make(n):
    im,g,fa=body(n); hx_,hy_=HO.get(n,(0,0)); at=lambda x,y:(CY-1-int(np.floor(y)),CX+int(np.floor(x))); rng=np.random.default_rng(11)
    def px(x,y,c,only=None):
        r,q=at(x,y)
        if im[r,q,3]>0 and (only is None or g[r,q] in only): im[r,q,:3]=h2(c)
    # số 7 đen viền trắng ngà
    x0,y0={'thu':(-1,68),'hong':(-3,68),'chay':(3,66)}[n]; sk=(lambda j:-(j//5)) if n=='chay' else (lambda j:0); S_=[(x0+i+sk(j),y0-j) for j,r in enumerate(SEV) for i,ch in enumerate(r) if ch=='#']
    for x,y in S_:
        for dx in (-1,0,1):
            for dy in (-1,0,1): px(x+dx,y+dy,'#cfc7b4' if (x+y+dx)%5 else '#b5ad9c',(0,))
    for x,y in S_: px(x,y,'#17151b' if y>60 else '#121015',(0,))
    px(x0+1,y0,'#2e2b35',(0,)); px(x0+2,y0,'#2e2b35',(0,)); px(x0+6,y0-3,'#2e2b35',(0,))
    if n=='thu':                                 # thay cẳng tay dựng bằng cẳng tay gốc
        ar,(A1,A2),ch,src=arms(); oy,ox=CY-111,CX-27; k=ar[...,3]>0; S0=np.s_[oy:oy+113,ox:ox+57]; tor=g==0; im[fa]=0; g[fa]=-1
        # lấp phần thân bị tay cũ che
        for _ in range(8):
            hole=fa&(im[...,3]==0)
            for r,q in zip(*np.where(hole)):
                nb=[(r+dy,q+dx) for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)) if im[r+dy,q+dx,3]>0]
                if len(nb)>=2: im[r,q]=im[nb[0]]; g[r,q]=g[nb[0]]
        k2=np.zeros((HH,WW),bool); k2[S0]=k; rimk=np.zeros_like(k2)
        for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): rimk|=shift(k2.astype(float),dy,dx).astype(bool)
        rimk&=~k2&(im[...,3]>0); im[rimk,:3]=np.array(OUT)*1.15; im[S0][k]=ar[k]; g[S0][k]=9
    # vết rách: mép trên tối, da, đường cắt sẫm, máu thấm
    def cutm(P,only):
        for x,y,c in P: px(x,y,{'e':'#2a1015','s':'#ab7c62','S':'#c49a78','r':'#96534a','c':'#5a171b','b':'#74191e','d':'#4d181c'}[c],only)
    MP=lambda x,y,rows,only: cutm([(x+i,y-j,ch) for j,r in enumerate(rows) for i,ch in enumerate(r) if ch!='.'],only)
    if n!='chay': MP(-7,55,['ee.....','cbee...','.scbee.','..sscbe','....ss.'],(0,)); MP(-4,49,['ee...','cbee.','.scbe','...s.'],(0,)); cutm([(0,45,'d'),(0,44,'d')],(0,))
    if n!='chay': MP(-14,39,['.eeee.','ecbbce','.sSss.','..b...','..b...','..d...'],(1,)); MP(10,30,['..eee','.esrs','esbrS','.ssb.','..s..'],(2,))
    if n=='thu': MP(-19,67,['..ee','.ecb','ecbs','.ss.'],(3,)); MP(17,61,['.ee','ecb','.ss'],(5,9))
    elif n=='chay': MP(4,53,['ee...','cbee.','.scbe','...s.'],(0,)); MP(1,43,['.eeee.','ecbbce','.sSss.','..b...','..d...'],(1,)); MP(-13,67,['..ee','.ecb','ecbs','.ss.'],(3,))
    elif n=='hong': MP(-20,67,['..ee','.ecb','ecbs','.ss.'],(3,)); MP(15,60,['.ee','ecb','.ss'],(5,))
    # bụi bám: giày, gối, đùi
    for cx,cy,r,a_ in (() if n=='chay' else ((-19,4,4,.26),(-14,7,3,.18),(20,3,5,.26),(15,8,3,.16),(-11,25,3,.24),(8,33,3,.18),(-7,42,3,.16),(8,43,3,.18),(-14,64,3,.14),(6,53,2,.14))):
        for _ in range(int(r*r*1.7)):
            x,y=cx+rng.normal(0,r*.55),cy+rng.normal(0,r*.45); q=at(x,y)
            if 0<=q[0]<HH and im[q[0],q[1],3]>0: im[q[0],q[1],:3]=im[q[0],q[1],:3]*(1-a_)+np.array((146,122,98))*a_
    # đầu dạng 1
    hdr=head(); oy,ox=CY-108-hy_,CX-17+hx_; k=hdr[...,3]>0; k&=~((np.mgrid[:36,:32][0]>=33)&(im[oy:oy+36,ox:ox+32,3]>0)&(g[oy:oy+36,ox:ox+32]==0)&(np.abs(im[oy:oy+36,ox:ox+32,0]-im[oy:oy+36,ox:ox+32,1])>40)&(im[oy:oy+36,ox:ox+32,1]<100)); im[oy:oy+36,ox:ox+32][k]=hdr[k]; hs=np.zeros((HH,WW),bool); hs[oy:oy+36,ox:ox+32]=k
    for r in range(1,HH-1):                     # viền cổ áo: hàng áo sát cổ sẫm lại
        for q in range(1,WW-1):
            if g[r,q]==0 and im[r,q,3]>0 and not hs[r,q] and hs[r-1,q] and im[r,q,0]>im[r,q,2]*1.3: im[r,q,:3]=RED[1]
    if n=='chay':                               # bỏ pixel lẻ nhô ra ở mép
        for _ in range(2):
            o_=im[...,3]>0; c_=sum(shift(o_.astype(float),dy,dx) for dy,dx in ((0,1),(0,-1),(1,0),(-1,0))); lo=o_&(c_<=1); im[lo]=0; g[lo]=-1
    # viền 1 pixel
    on=im[...,3]>0; ol=np.zeros_like(on)
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): ol|=shift(on,dy,dx,False)
    ol&=~on; im[ol]=(*OUT,255)
    # gai: chỉ ở chân, mé ngoài đùi và bắp chân, dài 2-3 pixel
    for g0,q in (() if n=='chay' else ((1,-1),(2,1))):                 # gai tam giác nhỏ, gốc 2 hàng, ngọn 1 pixel, chĩa hơi lên
        for i,y in enumerate((43,40,36,33,29,26,22,19,15,12)):
            r=CY-1-y; c=np.where(g[r]==g0)[0]
            if len(c)==0: continue
            e=c.min() if q<0 else c.max(); t=lambda rr,cc,col:im.__setitem__((rr,cc),(*(h2(col) if isinstance(col,str) else col),255))
            if i%2:                             # gai con: 2 pixel xiên
                t(r,e,'#4a4346'); t(r,e+q,'#b3aa9b'); pts=((r-1,e+q),(r+1,e+q),(r,e+2*q))
            else: t(r,e,'#5b5452'); t(r,e+q,'#b3aa9b'); t(r+1,e+q,'#7d766d'); t(r,e+2*q,'#a0978a'); t(r-1,e+2*q,'#e2dac9'); pts=((r+2,e+q),(r+1,e+2*q),(r-1,e+q))
            for rr,cc in pts:
                if im[rr,cc,3]==0: t(rr,cc,OUT)
    if n=='chay': quill_run(im,g)
    META[n]=(g.copy(),hs.copy(),[at(x,y) for x,y in S_]); return Image.fromarray(np.clip(im,0,255).astype(np.uint8))
META={}
def quill_run(im,g):                            # gai dáng chạy: mọc từ mé sau đùi và bắp chân, thẳng góc với xương
    b,J=chay()
    for q,g0 in ((1,2),(-1,1)):
        for B_,ts in ((J['leg',q][0],(.56,.72,.88)),(J['leg',q][1],(.14,.30,.46,.62,.78))):
            if q<0 and B_ is J['leg',q][0]: continue
            v=B_.y[:2]/np.hypot(*B_.y[:2]); nrm=np.array([v[1],-v[0]]); nrm=nrm if nrm@np.array([-1,-.25])>0 else -nrm
            for i,t in enumerate(ts):
                c=(B_.a+B_.y*B_.l*t)[:2]; s=0
                while s<14 and g[CY-1-int(np.floor(c[1]+nrm[1]*s)),CX+int(np.floor(c[0]+nrm[0]*s))]==g0: s+=.5
                pts=[]
                for e in np.arange(0,3.2 if i%2==0 else 2.2,.5):
                    p_=c+nrm*(s+e)+np.array([0,.25*e]); rc=(CY-1-int(np.floor(p_[1])),CX+int(np.floor(p_[0])))
                    if rc not in pts: pts.append(rc)
                if os.environ.get('INFO'): print(q,round(t,2),c.round(1),s,pts,[int(g[rc]) for rc in pts])
                if s==0 or s>=13 or any(g[rc]>=0 and g[rc]!=g0 for rc in pts): continue
                for rc in pts:
                    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
                        if im[rc[0]+dy,rc[1]+dx,3]==0 and rc!=pts[-1]: im[rc[0]+dy,rc[1]+dx]=(*OUT,255)
                for j,rc in enumerate(pts): im[rc]=(*h2(('#7d766d','#b3aa9b','#e2dac9')[min(2,j+(3-len(pts)))]),255)
if __name__=='__main__':
    ns=sys.argv[1:] or ['thu','hong','chay']; k=12; W=Image.new('RGBA',(WW*k*len(ns),HH*k),(86,92,116,255))
    for i,n in enumerate(ns): im=make(n); im.save(f'{D}/f8_{n}.png'); W.alpha_composite(im.resize((WW*k,HH*k),0),(i*WW*k,0))
    W.convert('RGB').save(D+'/s8.png')
