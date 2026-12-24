# Hào quang điện cam trên đúng lưới pixel của nhân vật: quầng chấm bi, tia gãy khúc có lõi, tia lửa. NF khung lặp vòng
import sys; import numpy as np; from PIL import Image; import px8; from px8 import make,META,CX,CY,WW,HH,h2,D
NF=8; BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
COR,HOT,MID,LOW=(255,244,200),(255,196,84),(255,132,22),(196,62,10)
PAD={'thu':(18,18,18,8),'hong':(18,18,18,8),'chay':(86,18,20,8)}     # trái, trên, phải, dưới
def shp(M,dy,dx): return px8.shift(M.astype(float),dy,dx).astype(bool)
def dil(M): return M|shp(M,0,1)|shp(M,0,-1)|shp(M,1,0)|shp(M,-1,0)
def dist(M,n):
    d=np.where(M,0,99.); c=M
    for i in range(1,n+1): c2=dil(c) if i%2 else dil(c)|shp(c,1,1)|shp(c,1,-1)|shp(c,-1,1)|shp(c,-1,-1); d[c2&~c]=i; c=c2
    return d
def jag(P,amp,rng,step=4.5):                   # đường gãy khúc: chia đoạn rồi lệch ngang so le, nhọn chứ không lượn
    P=[np.array(p,float) for p in P]; out=[P[0]]; sg=rng.choice((-1,1))
    for a,b in zip(P[:-1],P[1:]):
        L=np.hypot(*(b-a)); n=max(1,int(round(L/step))); v=(b-a)/(L+1e-9); nr=np.array([-v[1],v[0]])
        for i in range(1,n+1):
            t=min(1,(i+rng.uniform(-.28,.28))/n) if i<n else 1; sg=-sg if rng.random()<.8 else sg; out.append(a+(b-a)*t+nr*sg*amp*rng.uniform(.35,1)*(i<n or 0))
    return out
def curve(a,b,bulge,cen,n=5):                   # cung từ a tới b, phình ra xa thân
    a,b,cen=map(lambda p:np.array(p,float),(a,b,cen)); m=(a+b)/2; o=m-cen; o/=np.hypot(*o)+1e-9; c=m+o*bulge*2; return [(1-t)**2*a+2*t*(1-t)*c+t*t*b for t in np.linspace(0,1,n)]
def ras(P):
    R=[]
    for a,b in zip(P[:-1],P[1:]):
        n=int(max(abs(b-a)))+1
        for t in np.linspace(0,1,n+1):
            p=a+(b-a)*t; q=(int(np.floor(p[0])),int(np.floor(p[1])))
            if not R or R[-1]!=q: R.append(q)
    return R
class Lay:                                      # một lớp tia: 0 rìa, 1 thân cam, 2 cam vàng, 3 lõi
    def __init__(s,h,w,org): s.v=np.zeros((h,w),int); s.o=org
    def dot(s,x,y,k):
        r,c=s.o[1]-1-y,s.o[0]+x
        if 0<=r<s.v.shape[0] and 0<=c<s.v.shape[1]: s.v[r,c]=max(s.v[r,c],k)
    def bolt(s,P,pw,fade=0):                    # pw 3: tia chính dày 2-3 px, 2: tia vừa, 1: tia mảnh sắp tắt
        R=ras(P); n=len(R)
        for i,(x,y) in enumerate(R):
            e=min(i,n-1-i)/max(1,n/2) if not fade else 1-i/n; thick=pw>=3 and e>.18
            s.dot(x,y,(4 if e>.22 else 3) if pw>=3 else (3 if e>.35 else 2) if pw==2 else 2)
            if thick:
                for dx,dy in ((1,0),(0,-1)) if i%5 else ((1,0),(0,-1),(-1,0)): s.dot(x+dx,y+dy,2)
            if pw>=2:
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)): s.dot(x+dx,y+dy,1)
AN={'thu':{'L':[(-23,3),(-19,16),(-15,30),(-13,43),(-25,54),(-21,66),(-13,73),(-18,88),(-12,103),(0,109)],'R':[(26,3),(17,16),(17,30),(12,43),(20,55),(23,66),(21,80),(17,90),(12,103),(1,109)],'F':[[(-22,57),(-15,57),(-8,62)],[(-9,44),(-9,32),(-15,20),(-17,7)],[(8,43),(11,30),(14,18),(15,6)],[(19,72),(20,63),(16,58)],[(9,52),(0,47),(-9,44)]]},
    'hong':{'L':[(-23,3),(-19,16),(-15,30),(-13,43),(-20,52),(-26,61),(-17,72),(-18,88),(-12,103),(0,109)],'R':[(26,3),(17,16),(17,30),(12,43),(17,52),(23,61),(15,72),(17,90),(12,103),(1,109)],'F':[[(-15,70),(-23,61),(-15,53)],[(-9,44),(-9,32),(-15,20),(-17,7)],[(8,43),(11,30),(14,18),(15,6)],[(12,70),(20,61),(12,53)],[(-12,45),(-13,34),(-17,24)]]},
    'chay':{'L':[(-24,3),(-14,17),(-6,28),(-9,42),(-14,58),(-12,70),(-13,88),(-7,103),(5,109)],'R':[(12,8),(12,20),(21,38),(14,50),(28,60),(30,74),(23,90),(16,103),(6,109)],'F':[[(-9,70),(-15,63),(-8,54)],[(-4,43),(8,43),(17,38),(12,24),(9,12)],[(-1,30),(-10,20),(-20,10)],[(16,66),(24,57),(28,66)]]}}
def spawn(n,k,back,front,fr):                   # bộ tia thứ k, vẽ vào khung fr: khung đầu sáng dày, khung sau mảnh dần
    rng=np.random.default_rng(1000+k*17+{'thu':0,'hong':300,'chay':600}[n]); age=fr; A=AN[n]; cen=(2,55); pw=(3,1)[age]; j=1 if age==0 else 1.5
    for side in 'LR':
        C=A[side]; s0=int(rng.integers(0,3))
        for i in (s0,s0+3,s0+6):
            if i+2<len(C):
                a,b=C[i],C[min(len(C)-1,i+int(rng.integers(2,4)))]; P=jag(curve(a,b,rng.uniform(3.5,6.5),cen),2.1*j,rng); back.bolt(P,pw if rng.random()<.72 else max(1,pw-1))
                if age==0 or rng.random()<.5:   # nhánh rẽ
                    q=P[len(P)//2]; o=np.array(q)-np.array(cen); o/=np.hypot(*o); th=rng.uniform(-.7,.7); o=np.array([o[0]*np.cos(th)-o[1]*np.sin(th),o[0]*np.sin(th)+o[1]*np.cos(th)]); back.bolt(jag([q,q+o*rng.uniform(6,11)],1.6,rng,3.2),2 if age==0 else 1,1)
    F=A['F']; pick=[(k*2)%len(F),(k*2+3)%len(F)][:2-age]
    for i in pick: front.bolt(jag(F[i],1.7*j,rng,3.8),2 if age==0 else 1)
    if n=='chay':                               # vệt sét kéo dài phía sau
        for i in range(5 if age==0 else 3):
            y0=rng.uniform(6,104); a=(rng.uniform(-14,-4),y0); L=rng.uniform(46,84); P=jag([a,(a[0]-L*.5,y0+rng.uniform(-4,5)),(a[0]-L,y0+rng.uniform(-7,8))],2.6,rng,7.5); back.bolt(P,(3 if i<3 else 2) if age==0 else 1,1)
            if i<3: q=P[len(P)//2]; back.bolt(jag([q,q+np.array([-rng.uniform(9,18),rng.choice((-1,1))*rng.uniform(5,10)])],1.6,rng,4),2 if age==0 else 1,1)
def frame(n,base,f):
    l,t,r,b=PAD[n]; H_,W_=HH+t+b,WW+l+r; org=(CX+l,CY+t); im=np.zeros((H_,W_,4)); ch=np.zeros((H_,W_,4)); ch[t:t+HH,l:l+WW]=np.asarray(base).astype(float); on=ch[...,3]>0; g,hs,S_=META[n]
    prot=np.zeros((H_,W_),bool); prot[t:t+HH,l:l+WW]=hs
    for rr,cc in S_: prot[t+rr-1:t+rr+2,l+cc-1:l+cc+2]=True
    back,front=Lay(H_,W_,org),Lay(H_,W_,org)
    for age in (1,0): spawn(n,(f-age)%NF,back,front,age)
    yy,xx=np.mgrid[:H_,:W_]; ph=2*np.pi*f/NF
    # quầng: cường độ theo khoảng cách tới thân, mép lưỡi lửa, chấm bi Bayer nên vẫn là pixel
    d=dist(on,11); wob=1.5*np.sin(yy*.33+ph*2)+1.2*np.sin(yy*.17-xx*.21+ph)+1.0*np.sin(xx*.4-ph*2); R_=6.6+wob; I=np.clip(1-(d-1)/np.maximum(R_,2.5),0,1)
    if n=='chay':                               # vệt tốc độ: từng dải mảnh kéo về sau, dài ngắn khác nhau, nhạt dần
        rs=np.random.default_rng(40+f//2); y=t+8; pts_=on.copy()
        while y<t+HH-6:
            th=int(rs.integers(1,4)); L=int(rs.uniform(18,82)) if rs.random()<.68 else 0; c=np.where(pts_[y])[0]
            if L and len(c):
                x1=c.min()
                for yy_ in range(y,y+th):
                    for x in range(max(0,x1-L),x1+4):
                        u=(x1-x)/L; I[yy_,x]=max(I[yy_,x],(.80 if yy_==y+th//2 else .5)*(1-max(0,u))**.8)
            y+=th+int(rs.integers(1,5))
    I*=np.clip((t+CY+4-yy)/5,0,1); I[on]=0; lv=np.floor(I*4+BAY[yy%4,xx%4]*.95)/4
    im[...,:3]=np.where((lv>=.75)[...,None],(255,138,24),np.where((lv>=.5)[...,None],(255,108,10),(244,82,4))); im[...,3]=np.where(lv>=1,190,np.where(lv>=.75,150,np.where(lv>=.5,96,np.where(lv>0,52,0))))
    def over(C,a,m): 
        A=a*m; o=im[...,3]/255; na=A+o*(1-A); im[...,:3]=np.where(na[...,None]>0,(np.array(C)*A[...,None]+im[...,:3]*(o*(1-A))[...,None])/np.maximum(na,1e-6)[...,None],0); im[...,3]=na*255
    def lay(L,m):
        for k,C,a in ((1,LOW,.62),(2,MID,1.),(3,HOT,1.),(4,COR,1.)): over(C,a,(L.v==k)&m)
    lay(back,np.ones_like(on))
    # ánh cam hắt lên thân: mép người và chỗ gần tia
    bl=(back.v>=2)|(front.v>=2); nb=dist(bl,4); lit=np.clip(1-nb/5,0,1)*on; di=dist(~on,3); rim=(di==2)*.20; k_=np.clip(lit*.26+rim,0,.40)*np.where(prot,.35,1); c=ch[...,:3]; dark=c.sum(-1)<110; c=c+(np.array((255,140,40))-c)*(k_*np.where(dark,.55,.62))[...,None]; ch[...,:3]=np.where(on[...,None],c,0)
    im[on]=np.dstack([ch[...,:3],np.full((H_,W_),255.)])[on]
    lay(front,on&~dil(prot)|(~on&~dil(prot)))
    rg=np.random.default_rng(77+f)              # tia lửa nhỏ
    for _ in range(16 if n!='chay' else 26):
        an=rg.uniform(0,2*np.pi); x=int(np.cos(an)*rg.uniform(22,33)) if n!='chay' or rg.random()<.4 else int(rg.uniform(-88,-12)); y=int(56+np.sin(an)*rg.uniform(40,62)) if n!='chay' else int(rg.uniform(4,108)); r0,c0=org[1]-1-y,org[0]+x
        if 0<=r0<H_-1 and 2<=c0<W_-2 and not on[r0,c0]:
            z=rg.random(); im[r0,c0]=(*(HOT if z<.5 else MID),255)
            if z<.3: im[r0,c0+1]=(*MID,255); im[r0+1,c0]=(*LOW,230)
    im[H_-b+1:]=0                               # không tràn xuống dưới mặt đất
    return Image.fromarray(np.clip(im,0,255).astype(np.uint8))
def allf(n): base=make(n); base.save(f'{D}/f8_{n}.png'); return base,[frame(n,base,f) for f in range(NF)]
if __name__=='__main__':
    n=sys.argv[1]; base,F=allf(n)
    for f,i in enumerate(F): i.save(f'{D}/d8_{n}_{f}.png')
    k=6; w,h=F[0].size; W=Image.new('RGBA',(w*k*(3 if n!='chay' else 2),h*k*(1 if n!='chay' else 1)),(70,76,100,255))
    for j,f in enumerate((0,3,6) if n!='chay' else (0,4)): W.alpha_composite(F[f].resize((w*k,h*k),0),(j*w*k,0))
    W.convert('RGB').save(f'{D}/sd_{n}.png'); print(n,F[0].size)
