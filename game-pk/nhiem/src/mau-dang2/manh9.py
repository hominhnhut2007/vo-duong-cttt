# Mảnh thân dạng 2 cho game: mỗi khúc xương dựng ở 36 góc (10 độ một khung), tô bằng đúng bảng màu và kiểu dệt của mẫu bản 8.
# Khung thứ i: góc i*10. Góc tính như rig.js (0 chỉ xuống, dương ra trước); thân áo: độ nghiêng, dương đổ tới trước.
import sys,os; os.environ['RS']='5'; import numpy as np; from PIL import Image
import px8; from px8 import *; from gray import rays
KK=10; LT,LK,LA,LF=19.5,23.0,12.65,11.4
Lk=nz(V(-.42,.62,.66)); gv=lambda d,s:np.exp(-(d/s)**2)
def cast(b,r,tag,cy=0):
    n=2*r+1; ry_,w,h=rays(np.eye(3),-r-.5,r+.5,cy-r-.5,cy+r+.5,KK); H=run(b.L,ry_,'m9'+tag).reshape(h,w,10); return H,n
def pixel(H,n,L,mat,seed,keep,hand=None,dark=0.):      # gom về lưới 1 pixel: chọn chất liệu đa số, bậc màu, dệt caro
    B=lambda M:M.reshape(n,KK,n,KK).swapaxes(1,2).reshape(n,n,KK*KK); Mb=B(mat); on=(Mb>=0).mean(-1)>=.5; m=np.stack([(Mb==c).sum(-1) for c in range(3)],-1).argmax(-1); s=Mb==m[...,None]; av=lambda M:(B(M)*s).sum(-1)/np.maximum(s.sum(-1),1)
    lum=av(L); z=np.where(on,av(np.where(H[...,9]>=0,H[...,2],-999.)),-999); hd=av(hand*1.)>.5 if hand is not None else np.zeros((n,n),bool)
    idx=np.clip((lum-.13)/.66,0,1)**1.08*6.6-dark; yy,xx=np.mgrid[:n,:n]; rng=np.random.default_rng(seed); worn=np.kron(rng.random((n//4+2,n//4+2)),np.ones((4,4)))[:n,:n]
    v=idx/6.6; wv=((xx+yy)%2==0)&(m==0)&~hd&(v>.20)&(worn>keep); idx=np.where(wv,idx-.85,np.where((m==0)&~hd,idx+.15,idx))+rng.normal(0,.16,(n,n)); near=np.full((n,n),-999.)
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): near=np.maximum(near,shift(z,dy,dx,-999.))
    st=on&(near-z>1.9); st2=on&(near-z>.9)&~st; ii=np.clip(np.floor(idx),0,6).astype(int); ii[st]=0; ii[st2]=np.maximum(ii[st2]-2,0); C=np.stack([RED,BLU,SKN])[m,ii]; hs_=st&hd; C[hs_]=RED[np.clip(np.floor(idx[hs_])-3,1,6).astype(int)]; C[st&~hd]*=.75
    im=np.zeros((n,n,4)); im[...,:3]=np.where(on[...,None],C,0); im[...,3]=on*255; return im,m,on
def light(H,aomul=.70):
    N=H[...,3:6].astype(float); dif=np.clip(N@Lk*.62+.38,0,1); ao=np.clip(1-H[...,6]*1.7,.1,1); return (.10+.86*dif**1.25)*(1-aomul+aomul*ao)
def despeck(im):
    for _ in range(2):
        o=im[...,3]>0; c=sum(shift(o.astype(float),dy,dx) for dy,dx in ((0,1),(0,-1),(1,0),(-1,0))); im[o&(c<=1)]=0
    return im
bd=lambda th:(V(np.sin(np.radians(th)),-np.cos(np.radians(th)),0),V(np.cos(np.radians(th)),np.sin(np.radians(th)),0))    # hướng xương, hướng ra trước
def dui(i):
    th=i*10; d,f=bd(th); b=BT(); w=.87; b.G(1.8); K=d*LT; t=Bone(V(0,0,0),K,nz(f*.62+V(0,0,.78)),THL); l=t.l/42; o=1
    b.C(THL,V(0,0,0),K,7.4*w,5.6*w,1.2); b.E(THL,t.p(.40,o*.2,2.9*w),(4.4*w,17*l,4.8*w),.9,t.M); b.E(THL,t.p(.46,o*4.3*w,.7*w),(4.5*w,17*l,6*w),.9,t.M); b.E(THL,t.p(.72,o*-3.2*w,2.2*w),(3.9*w,9*l,4.1*w),1.1,t.M); b.E(THL,t.p(.26,o*-3.4*w,-.6*w),(4.6*w,14*l,5.6*w),1.4,t.M); b.E(THL,t.p(.45,0,-3.4*w),(5.8*w,16*l,4.5*w),1.4,t.M); b.E(THL,t.p(.985,0,2.5*w),(3.2*w,4.2*l+.4,2.9*w),.8,t.M)
    H,n=cast(b,29,'d%d'%i); hit=H[...,9]>=0; P=H[...,:3].astype(float); L=light(H); a,t_=ang(t,P); d1=(a*o-.62)*5.2-1.2*(t_-.45); d2=(a*o+.52)*5.0+3.2*(t_-.62); cv=.6*gv(d1,.7)*sm(.16,.34,t_)*sm(.92,.74,t_)+.6*gv(d2,.7)*sm(.38,.55,t_)*sm(.97,.86,t_); L*=1-.40*np.clip(cv,0,1)
    im,_,_=pixel(H,n,L,np.where(hit,1.,-1.),20+i,.62); return despeck(im),(29,29)
def ong(i):
    th=i*10; d,f=bd(th); b=BT(); ws=.97; b.G(1.8); A=d*LK; s=Bone(V(0,0,0),A,nz(f*.62+V(0,0,.78)),SHL); m=s.l/42; o=1
    b.C(SHL,V(0,0,0),A,4.4*ws,3.1*ws,1.4); b.E(SHL,s.p(.29,o*-2.0*ws,-1.8*ws),(3.5*ws,10.5*m,3.9*ws),.8,s.M); b.E(SHL,s.p(.26,o*2.1*ws,-1.6*ws),(3.4*ws,10*m,3.7*ws),.8,s.M); b.E(SHL,s.p(.36,o*.8*ws,1.5*ws),(2.7*ws,13*m,2.5*ws),.9,s.M)
    H,n=cast(b,30,'o%d'%i); hit=H[...,9]>=0; P=H[...,:3].astype(float); L=light(H); a,t=ang(s,P); tb=.24-.05*np.cos(a); mt=np.where(hit,np.where(t>tb,0.,1.),-1.); im,m_,on=pixel(H,n,L,mt,40+i,.62)
    # cổ ủng: một hàng sẫm rồi một hàng sáng, theo chiều dọc ống chân
    yy,xx=np.mgrid[:n,:n]; u=(xx-30)*d[0]-(yy-30)*d[1]; e=u-LK*.21; bt=on&(m_==0); im[bt&(e<1.35),:3]=RED[1]; im[bt&(e>=1.35)&(e<2.35),:3]=RED[5]; return despeck(im),(30,30)
def giay(i):                                    # bàn chân nhìn nghiêng, mũi ra trước; góc = độ chúi mũi (dương: mũi hất lên)
    an=np.radians(i*10); f=V(np.cos(an),np.sin(an),0); u=V(-np.sin(an),np.cos(an),0); b=BT(); b.G(1.4); A=V(0,0,0); heel=A-u*2.9-f*1.4; toe=heel+f*11.3; b.C(FTL,A+u*1.4,heel+u*.5,2.7,2.8,1.3); b.C(FTL,heel+u*.5,toe-f*1.6,2.9,2.1,1.4); b.E(FTL,toe-f*3.3,(3.4,2.1,4.2),1.0,np.array([np.cross(u,f),u,f]))
    H,n=cast(b,17,'g%d'%i); hit=H[...,9]>=0; P=H[...,:3].astype(float); im,_,on=pixel(H,n,light(H),np.where(hit,0.,-1.),60+i,.80); yy,xx=np.mgrid[:n,:n]; dn=-((xx-17)*u[0]-(yy-17)*u[1]); im[on&(dn>4.35),:3]=RED[1]; return despeck(im),(17,17)
def bap(i):                                     # vai và bắp tay
    th=i*10; d,f=bd(th); b=BT(); w=.86; b.G(1.1); E=d*LA; u=Bone(V(0,0,0),E,nz(f*.7+V(0,0,.7)),UAR); l=u.l/33
    b.C(UAR,V(0,0,0),E,4.6*w,3.7*w,1); b.E(UAR,u.p(.10),(5.7*w,8.6*max(l,.44),6.0*w),1.0,u.M); b.E(UAR,u.p(.58,0,1.9*w),(3.9*w,10*l+.6,3.9*w),.8,u.M); b.E(UAR,u.p(.52,0,-2.2*w),(4.2*w,11*l+.6,3.7*w),.8,u.M)
    H,n=cast(b,21,'b%d'%i); im,_,_=pixel(H,n,light(H),np.where(H[...,9]>=0,0.,-1.),80+i,.55); return despeck(im),(21,21)
def cang(i):                                    # cẳng tay và nắm đấm
    th=i*10; d,f=bd(th); b=BT(); w=.88; b.G(1.1); W=d*LF; f_=Bone(V(0,0,0),W,nz(-f*.5+V(0,0,.85)),FAR); m=f_.l/26; q=-1
    b.C(FAR,V(0,0,0),W,4.2*w,3.5*w,1.2); b.E(FAR,f_.p(.30,-1.4*q*w,1.3*w),(3.5*w,10.5*m,3.5*w),.8,f_.M); b.E(FAR,f_.p(.36,1.3*q*w,-1.0*w),(3.6*w,10.8*m,3.5*w),.8,f_.M); fist3(d,nz(f*.55+V(0,0,.85)),.92,-1)(b,HAR,W,f_,q)
    H,n=cast(b,29,'c%d'%i); hit=H[...,9]>=0; im,_,_=pixel(H,n,light(H),np.where(hit,0.,-1.),100+i,.60,hit&(H[...,9]==HAR)); return despeck(im),(29,29)
yaw_=lambda A:15+19*min(1,abs(A)/20)
SO={}
def than(i):
    A=((i*10+180)%360)-180; Y=yaw_(A); a=np.radians(-A); Rz=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]]); hip=V(0,46,0); b=BT(); b.T=Rz@ry(Y)@np.diag([.60,.438,.60]); b.o=V(0,145,0); b.c=hip+Rz@(V(-1.5,70,-1)-hip); b.ks=.56; torso(b); b.Ti=np.linalg.inv(b.T); b.To,b.Tc,b.Tm=b.o.copy(),b.c.copy(),b.T.copy(); b.T=np.eye(3); b.o=b.c=np.zeros(3); b.ks=1.
    r=46; H,n=cast(b,r,'t%d'%i,46); hit=H[...,9]>=0; P=H[...,:3].astype(float); part=H[...,9].astype(int); PL=(P-b.Tc)@b.Ti.T+b.To; x,y,zl=PL[...,0],PL[...,1],PL[...,2]; ax=np.abs(x); fr=hit&(zl>-2)
    cav=fr*(.8*gv(x,.9)*sm(94,99,y)*sm(148,141,y))
    for yy in (121.2,113.4,105.6): cav+=fr*.7*gv(y-yy-.018*x*x,1.1)*sm(9.6,7.6,ax)
    cav+=fr*.7*gv(ax-9.4,1.0)*sm(98,103,y)*sm(130,125,y); yp=129.2+.030*(ax-8.5)**2*np.where(ax>8.5,1.9,.5); cav+=fr*1.0*gv(y-yp,1.3)*sm(18.5,16,ax); L=light(H)*(1-.42*np.clip(cav,0,1))
    fx=np.interp(y,[84,90,95,104,112,119,124,127,129,131],[1.8,4.6,6.4,7.8,9.0,11.0,13.4,16,19.5,40]); blue=hit&(np.where(y>83,ax-fx,9.)>0)&(y<131); cl=153.0-.02*x*x+zl*.12; nk=hit&(part==NECK)&(y>cl); mt=np.full(hit.shape,-1.); mt[hit]=0; mt[blue]=1; mt[nk]=2
    im,m,on=pixel(H,n,L,mt,3,.16); sk=on&(m==2); co=on&(m==0)&(shift(sk.astype(float),1,0)+shift(sk.astype(float),0,1)+shift(sk.astype(float),0,-1)>0); im[co,:3]=RED[1]; despeck(im)
    # số 7: tâm nằm trên ngực, xoay theo thân; dáng thẳng dùng đúng bảng chấm của mẫu
    c=tf(b,V(1.2,131.5,11)); c0=REF7; c=V(c[0],c[1],0)+Rz@V(3.0-c0[0],62.5-c0[1],0); yy,xx=np.mgrid[:n,:n]; g7=np.zeros((n,n),bool)
    gA=np.sign(A)*(abs(A)*.5 if abs(A)<=40 else min(abs(A),20+(abs(A)-40)*1.4)); q_=np.radians(-gA); R7=np.array([[np.cos(q_),-np.sin(q_)],[np.sin(q_),np.cos(q_)]])    # chữ in nghiêng theo thân một nửa để lúc nào cũng đọc ra số 7
    so=[]                                       # số 7 để rời: bản thường và bản soi gương, để lúc quay mặt sang trái chữ vẫn đọc xuôi
    for SV in (SEV,[row[::-1] for row in SEV]):
        g7=np.zeros((n,n),bool)
        if A==0:
            for j,row in enumerate(SV):
                for k,ch in enumerate(row):
                    if ch=='#': g7[r+46-(68-j)-1+0,r+(-1+k)]=1
        else:
            S_=5; sy,sx=np.mgrid[:n*S_,:n*S_]; X=(sx+.5)/S_-r-.5-c[0]; Y_=r+.5+46-(sy+.5)/S_-c[1]; xl=X*R7[0,0]+Y_*R7[1,0]; yl=X*R7[0,1]+Y_*R7[1,1]; k=np.floor(xl/.96+4).astype(int); j=np.floor(5.5-yl/.98).astype(int); G=np.array([[c_=='#' for c_ in row] for row in SV]); ok=(k>=0)&(k<8)&(j>=0)&(j<11); v=np.zeros(ok.shape); v[ok]=G[j[ok],k[ok]]; g7=v.reshape(n,S_,n,S_).mean((1,3))>.5
        ol=np.zeros_like(g7)
        for dy in (-1,0,1):
            for dx in (-1,0,1): ol|=shift(g7.astype(float),dy,dx)>0
        ol&=on; q=np.zeros((n,n,4)); q[ol,:3]=np.where(((xx+yy)%5>0)[ol][:,None],h2('#cfc7b4'),h2('#b5ad9c')); q[g7&on,:3]=h2('#17151b'); q[ol|(g7&on),3]=255; so.append(q)
    SO[i]=so
    # rách bụng
    MAP={'e':'#2a1015','s':'#ab7c62','S':'#c49a78','r':'#96534a','c':'#5a171b','b':'#74191e','d':'#4d181c'}
    for x0,y0,rows in ((-7,55,['ee.....','cbee...','.scbee.','..sscbe','....ss.']),(-4,49,['ee...','cbee.','.scbe','...s.']),(0,45,['d','d'])):
        X=xx-r; Y_=r-yy+0.; xl=X*Rz[0,0]+Y_*Rz[1,0]; yl=X*Rz[0,1]+Y_*Rz[1,1]; k=np.round(xl-x0).astype(int); j=np.round((y0-45.5)-yl+0).astype(int); ok=(k>=0)&(j>=0)&(j<len(rows))&(k<len(rows[0]))&on&(m==0)
        for a_,b_ in zip(*np.where(ok)):
            ch=rows[j[a_,b_]][k[a_,b_]]
            if ch!='.': im[a_,b_,:3]=h2(MAP[ch])
    return im,(r,r)
def _ref():
    b=BT(); put_torso(b,15); return tf(b,V(1.2,131.5,11))
REF7=_ref(); N={'dui':dui,'ong':ong,'giay':giay,'bap':bap,'cang':cang,'than':than}
def trim(im,pv):
    ys,xs=np.where(im[...,3]>0); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; return im[y0:y1,x0:x1],(pv[0]-x0,pv[1]-y0)
if __name__=='__main__':
    k=sys.argv[1]; ids=[int(v) for v in sys.argv[2].split(',')] if len(sys.argv)>2 else range(36)
    for i in ids:
        im,pv=N[k](i)
        for ten,q in zip(('so','son'),SO.get(i,())): t,p=trim(q,pv); np.savez(f'{D}/m9_{ten}_{i}.npz',im=t.astype(np.uint8),pv=p)
        im,pv=trim(im,pv); np.savez(f'{D}/m9_{k}_{i}.npz',im=np.clip(np.round(im),0,255).astype(np.uint8),pv=pv)
    print(k,list(ids)[-1],im.shape)
