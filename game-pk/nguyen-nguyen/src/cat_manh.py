from tach import pg,N,H,W,X,Y; from PIL import Image,ImageDraw; import numpy as np,math,pickle
from scipy import ndimage as nd
F={k:np.asarray(Image.open(f'f{k}.png')).astype(int).copy() for k in(1,2,3)}
lum=lambda a:a[...,:3].sum(2)
def take(a,P): o=a.copy(); o[~pg(P),3]=0; return o
def cap(a,b,ra,rb):
    ax,ay=a; dx,dy=b[0]-ax,b[1]-ay; L=dx*dx+dy*dy or 1; x=X+.5; y=Y+.5; t=np.clip(((x-ax)*dx+(y-ay)*dy)/L,0,1); return np.hypot(x-ax-dx*t,y-ay-dy*t)<=ra+(rb-ra)*t
def disc(c,r): return cap(c,c,r,r)
def fill(a,shape,keep): # to day shape bang diem giu lai gan nhat
    D=nd.distance_transform_edt(~keep,return_indices=True)[1]; o=np.zeros_like(a); o[shape,:3]=a[D[0],D[1]][shape,:3]; o[shape,3]=255; return o
def inner(a,P,dark,it=2): # ruot cua mot khuc: bo vien toi o mep
    m=pg(P)&(a[...,3]>0); ed=nd.binary_dilation(a[...,3]==0,iterations=it); return m&~(ed&(lum(a)<dark))
def rim(o,ink): on=o[...,3]>0; e=nd.binary_dilation(on,[[0,1,0],[1,1,1],[0,1,0]])&~on; r=np.zeros_like(o); r[e|on,:3]=ink; r[e|on,3]=255; return r
def flip(a,cx): # soi guong quanh x=cx
    o=np.zeros_like(a); xs=np.round(2*cx-1-np.arange(W)).astype(int); ok=(xs>=0)&(xs<W); o[:,ok]=a[:,xs[ok]]; return o
def shift(a,dx,dy): return np.roll(np.roll(a,dx,1),dy,0)
def over(*L):
    o=np.zeros_like(L[0])
    for a in L: m=a[...,3]>0; o[m]=a[m]
    return o
def px(a,pts,c):
    for x,y in pts: a[y,x,:3]=c; a[y,x,3]=255
PINK=(8,8,15); WINK=(58,60,84); SINK=(70,34,24)
PIE={1:{},2:{},3:{}}
J={1:dict(hipB=(66,117),kneeB=(48,130),ankB=(46,147),hipF=(85,117),kneeF=(104,131),ankF=(112,147),shB=(61,81),elB=(41,80),wrB=(53,81),shF=(90,87),elF=(103,93),wrF=(117,92),neck=(78,80),pel=(75,114),tail=(81,114)),
   3:dict(hipB=(424,117),kneeB=(405,132),ankB=(397,147),hipF=(443,117),kneeF=(463,127),ankF=(464,147),shB=(420,81),elB=(402,79),wrB=(410,68),shF=(450,87),elF=(463,95),wrF=(479,93),neck=(437,80),pel=(434,114),tail=(441,114)),
   2:dict(hipB=(252,105),kneeB=(243,127),ankB=(235,149),hipF=(271,105),kneeF=(276,127),ankF=(275,149),shB=(240,71),elB=(234,87),wrB=(231,103),shF=(282,72),elF=(284,89),wrF=(294,76),neck=(263,64),pel=(262,102))}
FX={1:78,3:432,2:258}; FY={1:157,3:157,2:159}
# ================= dang 1, 3 =================
def person(k,d):
    a=F[k]; P=PIE[k]; j=J[k]; q=lambda L:[(x+d,y) for x,y in L]
    headP=q([(60,43),(100,43),(100,66),(95.4,72),(93,75),(91.6,81.6),(80,81.6),(76,79.4),(73,76),(71.4,72.6),(66,72)]); H_=take(a,headP)
    P['head']=H_
    # nham mat, ha mieng
    def eyes(o): 
        sk=(232,180,140); 
        for x0,x1 in((78,84),(88,92)):
            for x in range(x0,x1): px(o,[(x+d,67),(x+d,68)],sk); px(o,[(x+d,68)],(70,36,30))
    def mouth(o):
        for x in range(83,89): px(o,[(x+d,76),(x+d,77),(x+d,78)],(74,20,24)); 
        for x in range(84,88): px(o,[(x+d,76)],(246,240,236)); px(o,[(x+d,79)],(200,140,108))
    b=H_.copy(); eyes(b); P['headB']=b; s=H_.copy(); mouth(s); P['headS']=s
    # co: ve them da duoi cam cho dau cu dong khong ho
    T=take(a,q([(60,74),(71,74),(71.4,72.6),(73,76),(76,79.4),(80,81.6),(90,81.6),(90.4,96),(90.4,116),(60,116),(60,90)]) if k==1 else q([(60,74),(71,74),(71.4,72.6),(73,76),(76,79.4),(80,81.6),(91,81),(91,98),(91,113.6),(90.6,116),(60.6,116),(60.6,90)]))
    nk=pg(q([(73,71),(84,71),(86,81.6),(80,81.6),(76,79.4),(73,76),(71.4,74)])); T[nk&(T[...,3]==0)]=(150,88,62,255)
    P['stTorso']=T.copy()
    # than cho luc cu dong: vai bo tron, that lung rieng
    H2=P['head']; l_,n_=nd.label(H2[...,3]>0,np.ones((3,3))); z_=nd.sum(H2[...,3]>0,l_,range(1,n_+1)); bad=(l_!=1+int(np.argmax(z_)))|((X>90+d)&(Y>=79))|((X>86+d)&(Y>=80)&(H2[...,2]>H2[...,0]-20))
    for n_ in('head','headB','headS'): P[n_][bad,3]=0
    M=T.copy(); wh=(224,229,241) if k==1 else (204,202,200); sh=(168,173,202) if k==1 else (150,148,154)
    for c,r in((j['shB'],5.4),(j['shF'],5.4)):
        m=disc(c,r)&(M[...,3]==0)&(Y<c[1]+4); M[m]=(*wh,255)
    P['torso']=M
    tl=take(a,q([(78,115),(85.6,115),(85.6,122.6),(78,122.6)])); P['tail']=tl
    # vai che khoi tua dai phia sau
    LW=take(a,q([(28,113),(60,113),(60,115.6),(91,115.6),(91,113),(130,113),(130,160),(28,160)])) if k==1 else take(a,q([(28,113),(60,113),(60,115.6),(91,115.6),(91,113),(130,113),(130,160),(28,160)]))
    tm=tl[...,3]>0; bl=(lum(a)>0)&(a[...,2]>=a[...,0]); keep=(LW[...,3]>0)&~tm; LW=fill(LW,LW[...,3]>0,keep); P['low']=LW
    # vung chau: quan phia tren
    pv=pg(q([(60,112),(91,112),(91,118),(84,125.4),(66,125.4),(60,118)])); kp=(LW[...,3]>0)&pv&(a[...,2]>=a[...,0]+6)&(a[...,1]<a[...,0]+22)&(lum(a)<330); P['pelvis']=fill(a,pv&(cap((66+d,117),(85+d,117),8.4,8.4)|pg(q([(60,112),(91,112),(91,117),(60,117)]))),kp&(Y>116))
    dk=60
    def limb(n,p0,p1,r0,r1,poly,ink,dark,src=a,ok=None):
        kp=inner(src,poly,dark); kp&=((src[...,2]>=src[...,0]+9)|(lum(src)<70))&(src[...,1]<src[...,0]+22)&(lum(src)<330) if ink==PINK and ok is None else (ok if ok is not None else True); kp&=~((Y<115)&(ink==PINK)); shp=cap(j[p0],j[p1],r0,r1)|(kp&cap(j[p0],j[p1],r0+1.4,r1+1.4)); o=fill(src,shp,kp); P[n]=o; P[n+'E']=rim(o,ink)
    if k==1:
        limb('thB','hipB','kneeB',7.6,6.6,[(66,113),(60,113),(41,126),(41,131),(52,131),(66,125)],PINK,90); limb('shB_','kneeB','ankB',6.4,5.0,[(42,129),(54,130),(52,147),(41,147)],PINK,70)
        limb('thF','hipF','kneeF',7.6,6.6,[(85,114),(92,114),(110,130),(98,134),(84,126)],PINK,90); limb('shF_','kneeF','ankF',6.4,5.0,[(98,130),(109,129),(116,146),(104,148)],PINK,70)
    else:
        limb('thB','hipB','kneeB',7.6,6.6,[(424,113),(418,113),(402,127),(401,134),(411,133),(424,126)],PINK,90); limb('shB_','kneeB','ankB',6.6,5.0,[(400,130),(412,132),(403,147),(391,147)],PINK,70,ok=lum(a)<560)
        limb('thF','hipF','kneeF',7.6,6.8,[(443,114),(451,114),(468,126),(462,131),(443,126)],PINK,90,ok=((a[...,2]>=a[...,0]+9)|(lum(a)<70)|((X>455)&(a[...,0]-a[...,2]>34)))&(Y>=115)); limb('shF_','kneeF','ankF',6.4,5.2,[(455,128),(468,128),(469,147),(458,148)],PINK,70)
    # giay: mui huong ra truoc / ra sau
    fP=q([(103,146.6),(119,146.6),(126,153),(126,158),(103,158)]) if k==1 else [(457,146.6),(472,146.6),(480,153),(480,158),(457,158)]
    bP=q([(30,153),(38,146.6),(53,146.6),(53,158),(30,158)]) if k==1 else [(382,153),(390,146.6),(404,146.6),(404,158),(382,158)]
    P['ftF']=take(a,fP); P['ftB']=take(a,bP)
    # tay
    if k==1:
        P['stArmB']=take(a,[(30,68),(52,68),(59.6,74.4),(60.2,90),(56,91),(40,90),(30,84)])
        P['stArmF']=take(a,[(90.4,79),(132,72),(132,100),(90.4,101)])
        limb('upF','shF','elF',6.8,5.6,[(90,81),(97,81),(104,88),(104,99),(98,99),(90,96)],WINK,330); limb('foF','elF','wrF',5.7,5.0,[(102,87),(115.4,87),(115.4,100),(102,100)],WINK,330,ok=a[...,0]-a[...,2]<16)
        limb('upB','shB','elB',6.8,6.4,[(60,75),(48,72),(37,72),(35,80),(40,86),(44,86),(44,78),(50,75.6),(60,78)],WINK,330,ok=a[...,0]-a[...,2]<16)
        P['haP']=take(a,[(116.4,72),(131,72),(131,97),(118,97),(116.4,92)]); P['fiB']=take(a,[(44,79),(50,76),(58.6,76),(59,86),(52,88),(44,85)])
        fo=P['foF']; j['foB0'],j['foB1']=j['elF'],j['wrF']; b=fo.copy(); m=b[...,3]>0; b[m,:3]=(b[m,:3]*np.array([.86,.87,.92])).astype(int); P['foB']=b; P['foBE']=P['foFE']
    else:
        P['stArmB']=take(a,[(390,56),(424,56),(424,73.6),(412,73.6),(412,75),(420,75.4),(420,89),(405,89),(395,83)])
        P['stArmF']=take(a,[(449.4,79),(496,76),(496,104),(449.4,103)])
        # tay ao ngan + bap tay tran
        limb('upF','shF','elF',6.8,5.4,[(450,81),(457,81),(463,87),(462,91),(457,97),(450,98)],WINK,330,ok=a[...,0]-a[...,2]<14); o=P['upF']; far=((X-j['shF'][0])*13+(Y-j['shF'][1])*8)/15.3>9.6; m=(o[...,3]>0)&far; o[m]=(222,166,124,255); m2=m&(Y>j['shF'][1]+7.5+ (X-450)*.5); o[m2]=(186,122,86,255); e=(o[...,3]>0)&(np.abs(((X-j['shF'][0])*13+(Y-j['shF'][1])*8)/15.3-9.4)<.8); o[e]=(120,112,120,255)
        limb('foF','elF','wrF',5.4,4.4,[(458,90),(479,89),(480,98),(466,103),(456,99)],SINK,260,ok=a[...,0]-a[...,2]>40)
        limb('upB','shB','elB',6.8,5.8,[(420,76),(413,76),(412,72),(400,72),(396,78),(402,83),(410,86),(420,88)],WINK,260,ok=np.ones((H,W),bool)); 
        limb('foB','elB','wrB',5.4,4.4,[(397,79),(398,73),(407,64),(412,70),(408,76),(402,82)],SINK,260,ok=np.ones((H,W),bool)); j['foB0'],j['foB1']=j['elB'],j['wrB']
        P['haP']=take(a,[(478.4,76),(496,76),(496,100),(480,97.6)]); P['fiB']=take(a,[(408,56),(425,56),(425,73.4),(410,73.4),(406,68)])
person(1,0); person(3,359)
# nam dam (huong ngang ra truoc) dung chung cho ca hai dang: goc co tay o wrF
def skinonly(o):
    m=o[...,3]>0; bad=m&(o[...,2]>=o[...,0]-6); o=o.copy(); o[bad,3]=0; l,n=nd.label(o[...,3]>0,np.ones((3,3))); z=nd.sum(o[...,3]>0,l,range(1,n+1)); o[l!=1+int(np.argmax(z)),3]=0; r=rim(o,SINK); return over(r,o)
for k_ in(1,3): PIE[k_]['haP']=skinonly(PIE[k_]['haP'])
PIE[1]['fiB']=skinonly(PIE[1]['fiB'])
def fist(k):
    j=J[k]; wx,wy=j['wrF']; b=PIE[1]['fiB']; ys,xs=np.where(b[...,3]>0); o=shift(b,int(wx-xs.min()-1),int(wy-(ys.min()+ys.max())//2)); return o
PIE[1]['fiF']=fist(1); PIE[3]['fiF']=fist(3)
# ban tay chem (xoe, ngon chia theo cang tay): xoay ban tay chuong 90 do
def blade(k):
    j=J[k]; wx,wy=j['wrF']; b=PIE[1]['haP']; ys,xs=np.where(b[...,3]>0); c=b[ys.min():ys.max()+1,xs.min():xs.max()+1]; c=np.rot90(c,-1); o=np.zeros_like(b); h,w=c.shape[:2]; y0=int(wy-h//2); x0=int(wx-1); o[y0:y0+h,x0:x0+w]=c; return o
for k in(1,3): PIE[k]['haO']=blade(k)
# ================= dang 2 =================
a=F[2]; P=PIE[2]; j=J[2]
swV=pg([(183,14),(190,14),(210,24),(232,31.4),(233,33),(244,42),(230,43.6),(230,46),(248,48.6),(248,52),(234,52.6),(233,55),(228,53),(210,45),(200,40.6),(190,34),(183,20)])|pg([(276,55.4),(287,61),(290,57),(294.4,60),(290,71),(287,74),(283,80),(274,83),(273,77),(266,70),(268,66),(274,64)])|pg([(297,71),(303,75),(312,80),(318,80.6),(317,89),(312,88.6),(309,84.6),(301.6,81),(298,77)])
hP=[(232,31.6),(249,33),(238,25),(233,20.6),(234,17),(240,20),(249,25),(256,29),(249,16),(253,16),(262,25),(266,27.6),(265,20.6),(269,20.6),(273,29),(276,32),(280,37),(280,43),(277,47),(276.4,55),(273,64),(266,69.4),(262,67),(252,61),(249,62),(240,59),(232.6,54),(234,52.4),(248,52),(248,48.6),(230,46),(230,43.4),(244,42)]
Hd=take(a,hP); P['head']=Hd
hb=Hd.copy(); m=pg([(256,47),(275,47),(275,54.6),(256,54.6)])&(hb[...,0]>hb[...,2]+30)&(hb[...,3]>0); hb[m,:3]=(40,12,14); P['headB']=hb
hg=Hd.copy(); hg[m,:3]=np.minimum(255,hg[m,:3]*np.array([1.25,1.9,1.7])+np.array([30,20,16])).astype(int); P['headG']=hg
# dai kiem: phan khuat lay mau doc theo song kiem ve phia mui
ax=np.array([184.,17.]); hd=np.array([294.,75.6]); u=(hd-ax)/np.hypot(*(hd-ax)); v=np.array([-u[1],u[0]])
sU=(X+.5-ax[0])*u[0]+(Y+.5-ax[1])*u[1]; sV=(X+.5-ax[0])*v[0]+(Y+.5-ax[1])*v[1]; Lh=np.hypot(*(hd-ax)); shape=pg([(183,14),(190,14),(210,24),(232,31.4),(256,42.6),(287,57),(281,80),(268,75),(250,64.6),(228,53),(210,45),(200,40.6),(190,34),(183,20)]); vis=swV&(a[...,3]>0)
Sw=a.copy(); Sw[...,3]=0; Sw[vis]=a[vis]; Sw[vis,3]=255
prof={}
for y,x in zip(*np.where(shape&~vis)):
    t=1; ok=0
    while t<130:
        xx=int(round(x-u[0]*t)); yy=int(round(y-u[1]*t))
        if 0<=yy<H and 0<=xx<W and vis[yy,xx] and sU[yy,xx]<46: ok=1; break
        t+=1
    Sw[y,x]=(*a[yy,xx,:3],255) if ok else (14,16,24,255)
gr=cap((284,71.4),(312,85),2.6,2.6)&~(Sw[...,3]>0); 
for y,x in zip(*np.where(gr)): Sw[y,x]=(*((44,48,62) if int(sU[y,x])%4<2 else (18,20,28)),255)
P['sword']=Sw; j['grip']=(295,76.4); j['tip']=(184,17)
# than: nua phai bi kiem che thi soi guong nua trai
T=take(a,[(243,61),(249,62),(252,61),(262,67),(262.6,69),(262.6,104),(246,104),(246,90),(241.6,84),(243,78),(241,70)]); R_=flip(T,262.5); vr=take(a,[(262.6,80.4),(274,83),(273.4,97),(274,104),(262.6,104)]); body=over(R_,T,vr); nk=pg([(253,58),(272,58),(274,68),(251,68)])&(body[...,3]==0); body[nk]=(16,17,24,255); P['torso']=body
P['stTorso']=take(a,[(243,61),(249,62),(252,61),(262,67),(266,69.4),(273,64),(276.4,55),(288,61),(290,57),(295,60),(290,71.4),(296,67),(303,74),(319,80),(318,90),(300,83),(286,95),(274,89),(274,104),(246,104),(246,90),(241.6,84),(243,78),(241,70)]); P['stSword']=take(a,[(182,13),(190,13),(210,23),(232,31.4),(233,33),(244,42),(230,43.6),(230,46),(248,48.6),(248,52),(234,52.6),(233,55),(228,53),(210,45),(200,40.6),(190,34),(183,20)])
P['stArmB']=take(a,[(222,60),(234,62),(243,61),(241,70),(243,78),(241.6,84),(238,96),(240,104),(238,117),(224,116),(224,100),(220,80),(229,80),(229,70),(222,66)])
P['low']=take(a,[(245,102),(280,102),(290,120),(286,140),(292,160),(222,160),(230,130),(230,118),(240,117)])
pv=pg([(245.6,98),(274.6,98),(278,108),(268,114),(256,114),(243,108)]); P['pelvis']=fill(a,pv&cap((252,105),(271,105),9,9),pv&(a[...,3]>0)&(Y>99))
AINK=(7,7,11)
def limb2(n,p0,p1,r0,r1,poly,free=None):
    m=pg(poly)&(a[...,3]>0); shp=cap(j[p0],j[p1],r0,r1)|m; o=fill(a,shp,m); P[n]=o; P[n+'E']=rim(o,AINK)
limb2('thB','hipB','kneeB',7,5.6,[(246,102),(258,106),(256,117),(249,129),(239,129),(239,116)]); limb2('shB_','kneeB','ankB',5.8,4.6,[(233,119),(240,123),(249,129),(247,139),(241,148),(231,148),(233,132),(239,129)])
limb2('thF','hipF','kneeF',6.4,4.6,[(265,106),(276,102),(280,114),(279,128),(269,128),(262,113)]); limb2('shF_','kneeF','ankF',4.6,3.6,[(270,123),(280,125),(287,121),(287,125),(281,132),(278.4,148),(269,149),(265,137),(266,130)])
P['ftF']=take(a,[(265,147.6),(281,147.6),(292,157),(292,160),(267,160)]); P['ftB']=take(a,[(224,157),(231,147.6),(241.6,147.6),(241.6,160),(224,160)])
limb2('upB','shB','elB',7,5.2,[(222,60),(234,62),(243,62),(247,72),(243,84),(238,90),(228,89),(229,70),(222,66)]); limb2('foB','elB','wrB',5.2,4.8,[(220,80),(228,87),(239,88),(238,97),(236.6,104),(225,104.6),(224,96)])
P['fiB']=take(a,[(224,103.6),(239.6,103.6),(239.6,117),(224,117)]); j['foB0'],j['foB1']=j['elB'],j['wrB']
cx=262.; 
for n in('upB','foB'):
    for e in('','E'): P[n[:2]+'F'+e]=flip(P[n+e],cx)
jf=lambda q:(2*cx-1-q[0]+1,q[1]); j['uF0'],j['uF1']=jf(j['shB']),jf(j['elB']); j['fF0'],j['fF1']=jf(j['elB']),jf(j['wrB'])
P['fiF']=take(a,[(289,71),(292,69),(296,67.4),(300,71),(302,76),(299,82),(292,84),(288,79)]); P['haO']=P['fiF']
pickle.dump((PIE,J,FX,FY),open('parts.pkl','wb'))
if __name__=='__main__':
    for k in(1,2,3):
        P=PIE[k]; c=[]; 
        for n,o in P.items():
            if n.endswith('E'): continue
            ys,xs=np.where(o[...,3]>0); c.append((n,o[ys.min():ys.max()+1,xs.min():xs.max()+1]))
        z=5; S=Image.new('RGB',(1500,1000),(110,190,110)); d=ImageDraw.Draw(S); x=y=4; rh=0
        for n,o in c:
            h,w=o.shape[:2]
            if x+w*z>1490: x=4; y+=rh+18; rh=0
            I=Image.fromarray(o.astype(np.uint8)).resize((w*z,h*z),0); S.paste(I,(x,y+12),I); d.text((x,y),n,fill=(0,0,0)); x+=max(w*z,40)+8; rh=max(rh,h*z)
        S.save(f'p{k}.png')
