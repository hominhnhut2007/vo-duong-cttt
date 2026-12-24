# Thân nét mịn trên đúng khung dạng 1. Tô màu ở lưới dày rồi thu nhỏ; vết thương dựng theo lớp vải/da/máu
import sys,os; from body3 import *; import body3; from gray import rays; from PIL import Image, ImageFilter
from head6 import noise,sm; import head6
S=int(os.environ.get('RS','8')); SS=2; K=S*SS; X0,X1,Y0,Y1=-31,31,-3,92; TOP=117                    # thân chỉ dò tới vai và nắm tay, phần trên chỉ có đầu
hx=lambda s:np.array([[int(c[i:i+2],16) for i in (1,3,5)] for c in s.split()],float)
RAMP={'red':hx('#1d040c #430813 #7a0f1f #ad1a29 #d42a34 #ec4a45 #fb7a66 #ffb79c'),'blue':hx('#060a20 #0e1740 #182a68 #214394 #2f60c2 #4b85e4 #82b3f8 #c6dfff'),'skin':hx('#35180f #6b3a28 #9a6443 #c48f63 #deb083 #edc598 #f7dcb8 #fff0d8')}
def tone(r,v):                                  # chuyển tông có bậc mềm: mịn nhưng vẫn ra mảng sáng tối
    q=np.clip(v,0,.999)*7; i=np.floor(q); f=q-i; f=.45*f+.55*sm(.25,.75,f); i=i.astype(int); R=RAMP[r]; return R[i]*(1-f)[...,None]+R[np.minimum(i+1,7)]*f[...,None]
def shift(A,dy,dx,fill=0.):
    B_=np.full_like(A,fill); h,w=A.shape[:2]; B_[max(0,dy):h+min(0,dy),max(0,dx):w+min(0,dx)]=A[max(0,-dy):h+min(0,-dy),max(0,-dx):w+min(0,-dx)]; return B_
def blur(M,r): return np.asarray(Image.fromarray((np.clip(M,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r*K)),float)/255
def ang(B,p): d=p-B.a; return np.arctan2(d@B.s,d@B.f),(d@B.y)/B.l
def webd(a,v,n,sp,r,sag=.3):                    # khoảng cách tới đường lưới
    u=a/(2*np.pi)*n; fu=u-np.floor(u); m=np.minimum(fu,1-fu)*2*np.pi/n*r; q=v/sp+sag*4*fu*(1-fu); fq=q-np.floor(q); return np.minimum(m,np.minimum(fq,1-fq)*sp)
SEVEN=np.array([(-3.6,5.7),(3.8,5.7),(3.8,3.4),(.75,-5.7),(-2.35,-5.7),(.65,3.0),(-1.6,3.0),(-1.6,1.7),(-3.6,1.7)])
def poly(px,py,P):
    d=np.full(px.shape,1e9); s=np.ones(px.shape)
    for i in range(len(P)):
        ax,ay=P[i]; bx,by=P[i-1]; ex,ey=bx-ax,by-ay; wx,wy=px-ax,py-ay; t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1); d=np.minimum(d,np.hypot(wx-ex*t,wy-ey*t)); a=py>=ay; b=py<by; c=ex*wy>ey*wx; s=np.where((a&b&c)|(~a&~b&~c),-s,s)
    return d*s
def geom(n):                                    # dò hình một lần rồi nhớ lại
    b,J=globals()[n](); r,w,h=rays(np.eye(3),X0,X1,Y0,Y1,K); key=f'{D}/geo_{n}_{K}.npy'; import hashlib; hh=hashlib.md5('\n'.join(b.L).encode()).hexdigest(); kf=key+'.md5'
    if os.path.exists(key) and open(kf).read()==hh: return b,J,np.load(key),w,h
    H=run(b.L,r,'r6'+n+str(S)).reshape(h,w,10); np.save(key,H); open(kf,'w').write(hh); return b,J,H,w,h
tf=lambda b,p:b.Tm@(np.asarray(p,float)-b.To)+b.Tc
def quills(b,J,rng,tag):
    Q=[]
    def bone(B,out,spread,t0,t1,gap,l,rad):
        c0=np.degrees(np.arctan2(out@B.s,out@B.f)); row=0; t=t0
        while t<=t1:
            for a in np.arange(-spread,spread+1,np.degrees(gap/rad)):
                aa=np.radians(c0+a+(row%2)*np.degrees(gap/rad)/2+rng.uniform(-5,5)); tt=t+rng.uniform(-.25,.25)*gap/B.l; d=B.s*np.sin(aa)+B.f*np.cos(aa); Q.append((B.a+B.y*B.l*tt+d*14,-d,-B.y*.85,l*rng.uniform(.62,1.12)*(1-.35*abs(a)/spread)))
            t+=gap*.8/B.l; row+=1
    for q in (-1,1):
        u,f=J['arm',q]; th,sh=J['leg',q]; o=V(q,0,-.3)
        bone(u,nz(-u.f+V(q*.7,.3,-.5)),58,.0,.96,1.75,4.6,4.6); bone(f,nz(-f.f+V(q*.3,-.2,-.5)),48,.08,.90,1.7,4.1,3.8); bone(th,o,38,.12,.92,1.95,4.0,5.4); bone(sh,o,38,.16,.86,1.9,3.7,4.0)
    for k,yl in enumerate(np.arange(110,151,4.6)):
        for a in np.arange(98,263,12): aa=np.radians(a+(k%2)*6+rng.uniform(-3,3)); d=nz(b.Tm@V(np.sin(aa),0,np.cos(aa))); Q.append((tf(b,V(0,yl+rng.uniform(-1,1),-2))+d*26,-d,V(0,1.,0),rng.uniform(3.6,4.8)))
    for q in (-1,1):
        for x in np.arange(9.5,24.5,2.7):
            for z in (-7.5,-5,-2.6): p=tf(b,V(q*(x+rng.uniform(-.9,.9)),150,z)); Q.append((V(p[0],90,p[2]),V(0,-1,0),V(q*.35,.6,-.5),rng.uniform(3.8,5.0)))
    H=run(b.L,np.array([[*o,*d] for o,d,_,_ in Q]),'q6'+tag); out=[]
    for (o,d,px,l),h in zip(Q,H):
        if h[9]<0 or int(h[9]) in (HAL,HAR,NECK): continue
        out.append((h[:3].astype(float),nz(h[3:6]*.8+px*.62+rng.normal(0,.11,3)),h[3:6].astype(float),l))
    return out
def paint(n,seed=4):
    b,J,H,w,h=geom(n); rng=np.random.default_rng(seed); hit=H[...,9]>=0; P=H[...,:3].astype(np.float32); part=H[...,9].astype(int); grp=H[...,7].astype(int); N=H[...,3:6].astype(np.float32); Z=np.where(hit,P[...,2],-999.); PL=((P-b.Tc)@b.Ti.T+b.To).astype(np.float32)
    X,Y=P[...,0],P[...,1]; x,y,zl=PL[...,0],PL[...,1],PL[...,2]; ax=np.abs(x); hand=np.isin(part,(HAL,HAR))&hit; tor=hit&(grp==0); lg=hit&np.isin(grp,(1,2)); body=tor|lg
    # rãnh cơ vẽ thêm trên thân (toạ độ thân): giữa bụng, ba nấc bụng, viền ngực, răng cưa sườn, chữ V hông
    fr=tor&(zl>-2); gv=lambda d,s:np.exp(-(d/s)**2); cav=np.zeros((h,w))
    cav+=fr*(.85*gv(x,.75)*sm(94,99,y)*sm(131,127,y)+.7*gv(x,.7)*sm(131,134,y)*sm(148,143,y))
    for yy,s_ in ((121.2,1.0),(113.4,1.0),(105.6,.85)): cav+=fr*s_*.75*gv(y-yy-.018*x*x,.85)*sm(9.6,7.6,ax)
    cav+=fr*.8*gv(ax-9.4-.02*(y-113)**2*.25,.8)*sm(98,103,y)*sm(130,125,y); yp=129.2+.030*(ax-8.5)**2*np.where(ax>8.5,1.9,.5); cav+=fr*1.0*gv(y-yp,1.0)*sm(18.5,16,ax)*sm(.8,2.5,ax)
    for i in range(4): cav+=fr*.55*gv((y-(125.5-i*4.7))-.62*(ax-13.2+i*.5),.75)*sm(9.8,11.2,ax)*sm(18.5,16.5,ax)
    cav+=fr*.75*gv((ax-4.6)*.76-(y-87.5)*.66,1.0)*sm(86,90,y)*sm(104,99,y); cav=np.clip(cav,0,1.2)
    Lk=nz(V(-.50,.60,.62)); Hf=nz(Lk+V(0,0,1)); dif=np.clip(N@Lk*.66+.30,0,1); sp=np.clip(N@Hf,0,1); ao=np.clip(1-H[...,6]*1.9,.05,1); crv=np.clip(H[...,8]*1.0,-1,1); fr_=np.clip(1-N[...,2],0,1)
    L=(.03+.92*dif**1.5)*(.22+.78*ao)+.15*sp**22+.06*sp**6; L*=1-.50*cav*np.where(tor,1,0); rl=fr_**2.0*np.clip(N[...,0]*.95+N[...,1]*.2,0,1)*np.clip(ao*1.2,0,1)
    if n=='thu': pass
    line=np.zeros((h,w)); hl=np.zeros((h,w))                       # đường sẫm / đường bắt sáng, 0..1
    ln=lambda d,wd:np.clip((wd-np.abs(d))*K*.7+.5,0,1)
    def seam(M,d,wd=.17): nonlocal line,hl; line=np.maximum(line,M*ln(d,wd)); hl=np.maximum(hl,M*ln(d-wd*2.2,wd*.7)*.8)
    # phân màu đồ
    fx=np.interp(y,[84,90,95,104,112,119,124,127,129,131],[1.8,4.6,6.4,7.8,9.0,11.0,13.4,16,19.5,40]); edge=np.where(y>83,ax-fx,9.); blue=body&(edge>0)&(y<131); boots=np.zeros((h,w),bool); WB=np.zeros((h,w))
    for g,q in ((1,-1),(2,1)):
        th,sh=J['leg',q]; m=hit&(grp==g); a,t=ang(sh,P); tb=.17-.09*np.cos(a); bt=m&(t>tb)&(Y<34); boots|=bt; blue&=~bt; e=(t-tb)*sh.l; WB=np.maximum(WB,(bt&(e>1.7)&(Y>5))*ln(webd(a,t*sh.l,8,3.6,3.9,.26),.06)); seam(m&(Y<34),e,.20); seam(bt,e-1.5,.10); L[bt&(e<1.5)]+=.05
        L[m]*=.40+.60*sm(.5,1.7,Y[m]); seam(m&(Y<4),Y-1.55,.11)
        a,t=ang(th,P); o=np.sign(th.s@V(q,0,0)); e=(a*o-(1.05+.2*t))*5.4; seam(m&blue&(t>.10)&~bt,e,.11)
        # rãnh cơ đùi: tách đùi thẳng với rộng ngoài và rộng trong, giọt nước trên gối
        d1=(a*o-.62)*5.2-1.2*(t-.45); d2=(a*o+.52)*5.0+3.2*(t-.62); cv=.55*gv(d1,.55)*sm(.16,.34,t)*sm(.92,.74,t)+.55*gv(d2,.55)*sm(.38,.55,t)*sm(.97,.86,t); L[m&~bt]*=1-.45*np.clip(cv,0,1)[m&~bt]
    red=hit&~blue; tr=tor&~blue; a=np.arctan2(x,zl+13); WB=np.maximum(WB,tr*ln(webd(a,y,20,6.6,22,.22)*.8,.06)); s=body&~boots&(y<131)&(y>85); seam(s,edge*.6,.17)
    for g,q in ((3,-1),(5,1)):
        u,f=J['arm',q]; m=hit&(grp==g); up=m&np.isin(part,(UAL,UAR)); fo=m&~up; a1,t1=ang(u,P); a2,t2=ang(f,P); WB=np.maximum(WB,up*ln(webd(a1,t1*u.l,9,3.6,4.4,.26),.06)); WB=np.maximum(WB,fo*ln(webd(a2,t2*f.l,8,3.4,3.7,.26),.06)); seam(fo,(t2-.93)*f.l,.15); seam(fo,(t2-.93)*f.l+1.1,.08)
    cl=153.0-.02*x*x+zl*.12; nk=hit&(part==NECK)&(y>cl); red&=~nk; seam(tor&(ax<9.5),(y-cl)*.45,.20); seam(tor&(ax<9.5),(cl-1.9-y)*.45,.09)
    dk_=1-.62*(1-ao)**1.2
    # ----- vết rách và vết thương: các hàm vẽ thẳng lên màu -----
    SK=nk.astype(float); LS=np.where(nk,L*.6+.10,L*.86+.16); RD=np.zeros((h,w)); FI=np.zeros((h,w)); BL=np.zeros((h,w)); CT=np.zeros((h,w)); LP=np.zeros((h,w)); ST=np.zeros((h,w)); SHd=np.zeros((h,w)); TH=np.zeros((h,w)); THl=np.zeros((h,w))
    n1=noise(X,Y,.9,5); n2=noise(X,Y,.35,6); n3=noise(X,Y,2.0,7); dn=lambda A,d:shift(A,max(int(round(d*K)),1),0)
    def seg(u,v,p,q): ex,ey=q[0]-p[0],q[1]-p[1]; l=np.hypot(ex,ey); s=((u-p[0])*ex+(v-p[1])*ey)/l; sc=np.clip(s,0,l); return np.hypot(u-p[0]-ex/l*sc,v-p[1]-ey/l*sc),s,((u-p[0])*ey-(v-p[1])*ex)/l,l
    def tear(M,u,v,p,q,wd,k0):
        nonlocal line,hl
        D_,s,side,l=seg(u,v,p,q); sn=s/l; prof=wd*np.sin(np.pi*np.clip(sn*.96+.02,0,1))**.8*(.62+.75*noise(s,np.sign(side)*2+k0*3.,1.5,60)); fray=(noise(s*1.5+9*k0,np.sign(side)*3.,1.,61)-.5)*.38+(noise(s*7,side*.6+k0,1.,62)-.5)*.12*(noise(s,s*0+k0,.7,64)>.5); e=np.where((sn>-.05)&(sn<1.05),np.abs(side)-prof-fray*np.clip(prof*1.6,0,1),9.); I_=M*np.clip(-e*K*.7+.5,0,1); up=dn(I_,.42); sdw=I_*(1-up)
        np.maximum(SK,I_,out=SK); np.maximum(SHd,I_*np.clip(1-up+blur(sdw,.22)*1.6,0,1),out=SHd); lip=M*(1-I_)*np.clip((.26-e)*K*.6,0,1); line=np.maximum(line,lip*(1-dn(I_,.30))*.55); hl=np.maximum(hl,lip*dn(I_,.34)*.9)      # mép vải dày: mép dưới bắt sáng
        rg=np.random.default_rng(100+k0)
        for i in range(int(l*1.6)):                   # sợi vải đứt vắt ngang hoặc thò ra
            c=rg.uniform(.1,.9)*l; w0=np.interp(c/l,[0,.5,1],[0,wd,0]); full=rg.random()<.10; sgn=rg.choice((-1,1)); r0,r1=((-w0*1.05,w0*1.05) if full else sorted((sgn*w0*1.1,sgn*w0*rg.uniform(.2,.7)))); sl=rg.uniform(-.9,.9); dd=np.abs(s-c-sl*(side-r0)-.10*np.sin(side*4+i)); k=M*(side>r0)*(side<r1)*np.clip((.055-dd)*K+.5,0,1); np.maximum(TH,k,out=TH); np.maximum(THl,k*(dd<.03),out=THl)
        return I_
    def gash(M,I_,u,v,p,q,wd,k0,drip=0.,st=1.):
        D_,s,side,l=seg(u,v,p,q); sn=np.clip(s/l,0,1); wob=(noise(s,s*0+k0,.9,70)-.5)*.55+(noise(s,s*0+k0,.3,71)-.5)*.14; t=wd*np.sin(np.pi*sn)**.65*(.45+1.0*noise(s,s*0+3+k0,.8,72)); d=np.abs(side+wob); on=((s>0)&(s<l)).astype(float)*np.maximum(I_,.0)
        np.maximum(RD,I_*np.exp(-(D_/.62)**2)*(.65+.7*n1),out=RD); np.maximum(LP,on*np.clip((t+.17-d)*K*.6,0,1),out=LP); np.maximum(BL,on*np.clip((t+.05-d)*K*.7+.3,0,1),out=BL); np.maximum(CT,on*np.clip((t*.55-d)*K*.7+.4,0,1),out=CT)
        np.maximum(ST,M*(1-I_)*np.clip(1.25-D_/1.5+(n3-.5)*1.1,0,1)*st,out=ST); rg=np.random.default_rng(200+k0)
        for _ in range(int(5*l)):                     # máu lấm quanh miệng vết
            c=rg.uniform(0,l); o=rg.normal(0,.55); r=rg.uniform(.05,.13); np.maximum(BL,I_*np.clip((r-np.hypot(s-c,side-o))*K+.5,0,1)*.85,out=BL)
        if drip:
            ys,xs=np.where((on>0)&(d<t+.05)); 
            if len(ys)==0: return
            lo=ys>=np.quantile(ys,.93); x0,y0,z0=X[ys[lo],xs[lo]].mean(),Y[ys[lo],xs[lo]].mean(),Z[ys[lo],xs[lo]].mean()
            for off,ln_,w0 in ((0,drip,.17),(.55,drip*.45,.11)):
                tt=(y0+.15-Y)/ln_; path=x0+off+(noise(Y,Y*0+k0,1.5,75)-.5)*.55*np.clip(tt*2,0,1)+(noise(Y,Y*0+k0,.5,76)-.5)*.12; wt=w0*(1.25-.75*np.clip(tt*1.6,0,1)+.75*np.exp(-((tt-.94)/.06)**2))*np.clip((1.0-tt)*18,0,1)**.5; k=hit*(np.abs(Z-z0)<4)*(tt>0)*(tt<1)*np.clip((wt-np.abs(X-path))*K*.7+.4,0,1); np.maximum(BL,k*(.70+.30*sm(.35,.55,noise(X,Y,.7,77))),out=BL); np.maximum(ST,hit*(1-SK)*(tt>0)*(tt<1)*np.clip(1-np.abs(X-path)/.5,0,1)*.55,out=ST)
    def graze(M,I_,u,v,c,rx,ry,an,k0):
        a_=(u-c[0])*np.cos(an)+(v-c[1])*np.sin(an); b_=-(u-c[0])*np.sin(an)+(v-c[1])*np.cos(an); e=np.hypot(a_/rx,b_/ry)+(n1-.5)*.7; s1=noise(a_/1.6,b_/.17,1.,80+k0)*.6+noise(a_/.9,b_/.08,1.,81+k0)*.4
        np.maximum(RD,I_*np.clip(1.5-1.1*e,0,1),out=RD); np.maximum(FI,I_*sm(1.1,.6,e)*sm(.52,.68,s1),out=FI); np.maximum(BL,I_*sm(.85,.45,e)*sm(.64,.74,s1)*.8,out=BL); np.maximum(CT,I_*sm(.6,.3,e)*sm(.72,.80,s1)*.7,out=CT); np.maximum(ST,M*(1-I_)*np.clip(1.5-e,0,1)*n3*.8,out=ST)
    TU,TV=X-b.Tc[0],Y; B0=(body&(Y>44)).astype(float)
    for k0,(p,q,wd,dr) in enumerate((((-5.4,57.8),(2.2,54.4),.80,0),((-3.2,53.0),(3.4,49.8),.66,2.4))): I_=tear(B0,TU,TV,p,q,wd,k0); gash(B0,I_,TU,TV,(p[0]*.80+q[0]*.20,p[1]*.80+q[1]*.20),(p[0]*.12+q[0]*.88,p[1]*.12+q[1]*.88),.20,k0,dr,.8)
    for g,q in ((1,-1),(2,1)):
        th,sh=J['leg',q]; m=(hit&(grp==g)).astype(float); a,t=ang(th,P); u1,v1=a*5.2,t*th.l
        if q<0: I_=tear(m,u1,v1,(-3.2,8.3),(1.6,10.8),.82,3); gash(m,I_,u1,v1,(-2.5,8.7),(1.0,10.5),.20,3,4.6)
        else: I_=tear(m,u1,v1,(-2.1,18.6),(2.4,19.6),1.35,4); graze(m,I_,u1,v1,(.3,19.2),2.2,1.2,.35,4)
    for g,q in ((3,-1),(5,1)):
        u,f=J['arm',q]; m=hit&(grp==g); up=(m&np.isin(part,(UAL,UAR))).astype(float); fo=(m&~np.isin(part,(UAL,UAR,HAL,HAR))).astype(float); wr=lambda a,B:(a-np.arctan2(V(0,0,1)@B.s,V(0,0,1)@B.f)+np.pi)%(2*np.pi)-np.pi; a,t=ang(u,P); uu,vv=wr(a,u)*4.6,t*u.l; a,t=ang(f,P); uf,vf=wr(a,f)*3.8,t*f.l
        if q<0: I_=tear(up,uu,vv,(.9,3.4),(4.1,5.3),.62,5); gash(up,I_,uu,vv,(1.5,3.7),(3.8,5.1),.17,5,2.8)
        else: I_=tear(fo,uf,vf,(-1.6,4.7),(1.3,6.5),.78,6); graze(fo,I_,uf,vf,(-.2,5.6),1.6,.9,.6,6)
    # ----- lên màu -----
    lev=np.clip(L,0,1); C=np.zeros((h,w,3)); C[red]=tone('red',lev[red]); C[blue]=tone('blue',lev[blue]); mul=lambda M,t:C.__imul__(1-M[...,None]+M[...,None]*np.array(t)); mix=lambda M,c:np.copyto(C,C*(1-M[...,None])+np.array(c,float)*M[...,None])
    mul(np.clip(WB,0,1)*(1-SK)*.62*np.clip(.55+lev,0,1),(.40,.34,.42)); scl=noise(X,Y,.16,90); mul(red*(1-SK)*.10*scl,(.6,.6,.7))
    du=np.clip((noise(X,Y,3.6,31)*.5+noise(X,Y,1.3,32)*.3+noise(X,Y,.45,33)*.2-.50)*2.4+.95*np.exp(-Y/6)+.50*np.exp(-((Y-27)/4)**2)-.10,0,1)*hit; mix(du*.36,(148,122,98)); gr=np.clip((noise(X,Y,2.8,41)*.6+noise(X,Y,.8,42)*.4-.58)*3.6,0,1)*hit; mul(gr*.45,(.45,.38,.38))
    # xước vải: chùm sợi mảnh
    for cx,cy,an,l,k0 in ((-9,64.5,.75,3.6,1),(9.6,57.5,-1.05,3.4,2),(9.0,38.5,1.1,3.0,4),(-15.6,16.5,.5,2.6,5)):
        a_=(X-cx)*np.cos(an)+(Y-cy)*np.sin(an); b_=-(X-cx)*np.sin(an)+(Y-cy)*np.cos(an); s1=noise(a_/1.8,b_/.13,1.,120+k0); k=sm(1.,.45,np.hypot(a_/l,b_/.75))*hit*(1-SK); mul(k*sm(.62,.74,s1)*.75,(.42,.36,.40)); mix(k*sm(.64,.74,noise(a_/1.8,b_/.13+.6,1.,120+k0))*.16,(255,205,190))
    # số 7 đen, viền bạc mảnh, xước nhẹ
    c=tf(b,V(1.2,131.5,11)); d7=poly((X-c[0])/.97,Y-c[1],SEVEN); M7=tor&(zl>0); aa=lambda d:np.clip(-d*K*.7+.5,0,1)*M7; wear=sm(.74,.82,noise(X,Y,.8,21)*.5+noise(X,Y,.3,22)*.5); mul(aa(d7-1.0)*.55,(.35,.2,.25)); lv=np.clip(.30+1.05*lev,0,1)[...,None]; k=aa(d7-.42)[...,None]; C[:]=C*(1-k)+k*(np.array((236,240,248.))*(.42+.58*lv)); k=aa(d7)[...,None]*(1-.28*wear[...,None]); blk=np.array((9,9,13.))*(1-lv)+np.array((38,40,52.))*lv+90*(sp[...,None]**30)*ao[...,None]; C[:]=C*(1-k)+k*blk
    cl7=np.clip(aa(d7+.1),0,1); mix(cl7*sm(.80,.86,noise((X+Y)/2.4,(Y-X)/.16,1.,23))*.30,(150,156,172))
    # da và vết thương
    k=SK[...,None]; C[:]=C*(1-k)+k*tone('skin',np.clip(LS,0,1)); mul(SK*(1-nk)*.9,(.94,.90,.95)); mul(SK*(1-nk)*(1-n3)*.35,(.80,.70,.72)); mul(SK*SHd*.85,(.40,.26,.28)); mul(np.clip(ST*1.15,0,1)*.9,(.44,.18,.22)); mul(sm(.35,.6,ST)*.6,(.55,.38,.42)); mul(SK*np.clip(RD,0,1)*.90,(.90,.50,.52)); mul(FI*SK*.75,(.62,.28,.28)); mix(LP*SK*(1-BL)*.75,(226,142,122)); lv=np.clip(.35+lev*.9,0,1.1)[...,None]; k=(np.clip(BL,0,1)*.94)[...,None]; C[:]=C*(1-k)+k*(np.array((116,14,20.))*lv+np.array((10,2,3.))); mix(CT*.92,(36,4,8)); mix(BL*(1-CT)*sm(.70,.80,noise(X-.05,Y+.05,.30,79))*sm(.35,.7,lev)*.50,(236,120,108))
    k=np.clip(TH,0,1)[...,None]; C[:]=C*(1-k)+k*np.where(blue[...,None],np.array((24,46,104.)),np.array((120,18,30.)))*(.55+.6*lev[...,None]); mix(THl*.22,(200,170,180))
    line*=1-SK*.9; mul(np.clip(line,0,1)*.80,(.20,.14,.20)); mix(np.clip(hl,0,1)*(1-SK)*.34,(255,226,216)); 
    # ánh viền lạnh, tối dần xuống dưới để dồn mắt lên mặt
    k=np.clip(rl*1.5,0,1)[...,None]*hit[...,None]*.55; C[:]=C*(1-k)+k*np.array((150,196,255.))
    # bóng đầu đổ lên cổ áo và nét tách khối
    hs=np.exp(-(((X+1.2)/8.2)**2+((Y-72.6)/3.6)**2))*hit; mul(hs*.60,(.42,.34,.40)); near=np.full((h,w),-999.)
    for an in np.linspace(0,2*np.pi,12,endpoint=False):
        for rr in (.20,.40): near=np.maximum(near,shift(Z,int(round(rr*K*np.sin(an))),int(round(rr*K*np.cos(an))),-999.))
    k=np.clip((near-Z-1.1)*1.2,0,1)*hit; mul(k*.92,(.14,.08,.12)); k=blur(k,.45)*hit; mul(k*.55,(.45,.36,.42))
    A=hit.astype(float); body_A=A.copy()
    # ----- gai: nhỏ, dày, thuôn, có khoang sẫm như gai nhím thật -----
    qs=quills(b,J,rng,n); qs=[q for q in qs if q[2][2]<=.42]; qs.sort(key=lambda q:q[0][2]); ZQ=Z.copy()
    for c,d,nn,l in qs:
        l*=1-max(0,nn[2])*.45; cutq=rng.uniform(.5,.75) if rng.random()<.08 else 2.; m=np.hypot(d[0],d[1])
        if m*l<.9: continue
        ux,uy=d[0]/m,d[1]/m; c0=c-d*.5; tip=c+d*l; M=(l+.5)*m; wd=.36*rng.uniform(.85,1.1); bend=rng.normal(0,.10)*M; lo=np.minimum(c0,tip)-1; hi=np.maximum(c0,tip)+1; ix,iy=max(int((lo[0]-X0)*K),0),max(int((Y1-hi[1])*K),0); jx,jy=min(int((hi[0]-X0)*K)+1,w),min(int((Y1-lo[1])*K)+1,h); gx,gy=np.meshgrid(X0+(np.arange(ix,jx)+.5)/K,Y1-(np.arange(iy,jy)+.5)/K); sl=np.s_[iy:jy,ix:jx]
        dx,dy=gx-c0[0],gy-c0[1]; sA=dx*ux+dy*uy; t=sA/M; s=-dx*uy+dy*ux-bend*np.clip(t,0,1)**2; ww=wd*np.clip(1-t,0,1)**.62*np.clip(.6+t*4,0,1); zz=c0[2]+(tip[2]-c0[2])*t; vis=(zz+.25>ZQ[sl])&(t>=0)&(t<=min(1,cutq)); kO=np.clip((ww+.13-np.abs(s))*K*.8+.5,0,1)*vis; kI=np.clip((ww-np.abs(s))*K*.8+.5,0,1)*vis
        lit=np.clip(.62+.45*(-uy*-.6+ux*.75)*np.clip(s/(ww+1e-3),-1,1),0,1)[...,None]; tt=t[...,None]; col=np.where(tt<.14,np.array((70,58,62.)),np.where(tt<.34,np.array((226,222,214.)),np.where(tt<.50,np.array((74,70,86.)),np.where(tt<.74,np.array((236,240,246.)),np.array((132,214,246.)))))); col=col*(.42+.72*lit); sub=C[sl]; sub=sub*(1-kO[...,None])+np.array((14,12,22.))*kO[...,None]; sub=sub*(1-kI[...,None])+np.clip(col,0,255)*kI[...,None]; C[sl]=sub; A[sl]=np.maximum(A[sl],kO)
    return C,A,body_A,(hit&~nk).astype(float)
def make(n):
    cf=f'{D}/paint_{n}_{K}.npz'
    if os.environ.get('REUSE') and os.path.exists(cf): z_=np.load(cf); C,A,bA,suit=[z_[k].astype(float) for k in 'CABS']
    else: C,A,bA,suit=paint(n); np.savez(cf,C=C.astype(np.float32),A=A.astype(np.float32),B=bA.astype(np.float32),S=suit.astype(np.float32))
    h,w=A.shape; q=lambda M:M.reshape(h//SS,SS,w//SS,SS,-1).mean((1,3)); pt=(TOP-Y1)*S; up_=lambda M:np.pad(M,((pt,0),(0,0),(0,0))); a=q(A[...,None]); col=q(C*A[...,None])/np.maximum(a,1e-3); im=Image.fromarray(up_(np.dstack([np.clip(col,0,255),a*255]).astype(np.uint8))); hd,nkm=head6.build(S); su=up_(q(suit[...,None]))[...,0]; hi_=Image.fromarray(hd); px,py=int(round((-17-X0-head6.OX)*S)),int(round((TOP-108-head6.OY)*S)); sl0=np.s_[py:py+hd.shape[0],px:px+hd.shape[1]]; hd=hd.copy(); hd[...,3]=(hd[...,3]*(1-(nkm>.004)*np.pad(su,((0,max(0,py+hd.shape[0]-su.shape[0])),(0,max(0,px+hd.shape[1]-su.shape[1]))))[sl0])).astype(np.uint8); hi_=Image.fromarray(hd); im.alpha_composite(hi_,(px,py))
    so=up_(q(bA[...,None]))[...,0]; ha=np.asarray(hi_)[...,3]/255.; ha=np.where(np.asarray(Image.fromarray((ha*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(S*.12)))>70,ha,0); sl=np.s_[py:py+ha.shape[0],px:px+ha.shape[1]]; so[sl]=np.maximum(so[sl],ha); out=np.zeros_like(so)      # viền ngoài
    for an in np.linspace(0,2*np.pi,20,endpoint=False): out=np.maximum(out,shift(so,int(round(.55*S*np.sin(an))),int(round(.55*S*np.cos(an)))))
    o=np.zeros((*so.shape,4),np.uint8); o[...,:3]=(16,8,18); o[...,3]=(out*255).astype(np.uint8); O=Image.fromarray(o); O.alpha_composite(im); return O
if __name__=='__main__':
    n=sys.argv[1]; im=make(n); im.save(f'{D}/f6_{n}{S}.png'); print(im.size)
