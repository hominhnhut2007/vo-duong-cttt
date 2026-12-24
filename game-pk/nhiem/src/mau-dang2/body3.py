# Thân dựng trên ĐÚNG khung xương dạng 1: mọi khớp, chiều dài tay chân, chỗ đặt chân, chiều cao lấy từ rig.js (STAND, LEN)
from body import *
import body
class BT(B):
    T=np.eye(3); o=np.zeros(3); c=np.zeros(3); ks=1.
    def f(s,p): return s.T@(np.asarray(p,float)-s.o)+s.c
    def add(s,t,part,k,c,b,r,M=np.eye(3)):
        w=abs(np.linalg.det(s.T))**(1/3)
        if t in (0,2):
            A=np.asarray(M).T@np.diag(np.square(np.asarray(r,float)))@np.asarray(M); e,U=np.linalg.eigh(s.T@A@s.T.T); super().add(t,part,k*s.ks,s.f(c),s.f(c),np.sqrt(e),U.T)
        else: super().add(t,part,k*s.ks,s.f(c),s.f(b),(r[0]*w,r[1]*w,0),np.eye(3))
def ry(a): a=np.radians(a);c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def put_torso(b,yaw,cx=-1.6,sx=.60,sy=.438,sz=.60):
    b.T=ry(yaw)@np.diag([sx,sy,sz]); b.o=V(0,145,0); b.c=V(cx,70,-1); b.ks=.56; torso(b); b.Ti=np.linalg.inv(b.T); b.To,b.Tc,b.Tm=b.o.copy(),b.c.copy(),b.T.copy()
    b.T=np.eye(3); b.o=b.c=np.zeros(3); b.ks=1.
def arm3(b,q,S,E_,W,hand,parts,w=.86):
    UA,FA,HA=parts; b.G(1.1); u=Bone(S,E_,W-S,UA); f=Bone(E_,W,S-E_,FA); l=u.l/33; m=f.l/26
    b.C(UA,S,E_,4.6*w,3.7*w,1); b.E(UA,u.p(.06)+V(q*.5,.35,0),(5.9*w,8.6*max(l,.44),6.2*w),1.0,u.M)
    b.E(UA,u.p(.58,0,1.9*w),(3.9*w,10*l+.6,3.9*w),.8,u.M); b.E(UA,u.p(.52,0,-2.2*w),(4.2*w,11*l+.6,3.7*w),.8,u.M)
    b.C(FA,E_,W,4.1*w,2.9*w,1.2); b.E(FA,f.p(.30,-1.4*q*w,1.3*w),(3.4*w,9.5*m,3.4*w),.8,f.M); b.E(FA,f.p(.34,1.3*q*w,-1.0*w),(3.6*w,9.8*m,3.5*w),.8,f.M)
    hand(b,HA,W,f,q); return u,f
def leg3(b,q,H,K,A,toe,parts,w=.77,ws=.84):
    TH,SH,FT=parts; b.G(1.8); fr=V(q*.25,0,1); t=Bone(H,K,fr,TH); s=Bone(K,A,fr,SH); o=np.sign(t.s@V(q,0,0)); l=t.l/42; m=s.l/42
    b.C(TH,H,K,7.6*w,4.9*w,1.2); b.E(TH,t.p(.40,o*.2,2.9*w),(4.4*w,17*l,4.8*w),.9,t.M); b.E(TH,t.p(.46,o*4.3*w,.7*w),(4.5*w,17*l,6*w),.9,t.M)
    b.E(TH,t.p(.72,o*-3.2*w,2.2*w),(3.9*w,9*l,4.1*w),1.1,t.M); b.E(TH,t.p(.26,o*-3.4*w,-.6*w),(4.6*w,14*l,5.6*w),1.4,t.M); b.E(TH,t.p(.45,0,-3.4*w),(5.8*w,16*l,4.5*w),1.4,t.M)
    b.E(TH,t.p(.985,0,2.5*w),(3.2*w,4.2*l+.4,2.9*w),.8,t.M)
    b.C(SH,K,A,4.4*ws,3.1*ws,1.4); b.E(SH,s.p(.29,o*-2.0*ws,-1.8*ws),(3.5*ws,10.5*m,3.9*ws),.8,s.M); b.E(SH,s.p(.26,o*2.1*ws,-1.6*ws),(3.4*ws,10*m,3.7*ws),.8,s.M); b.E(SH,s.p(.36,o*.8*ws,1.5*ws),(2.7*ws,13*m,2.5*ws),.9,s.M)
    d=nz(toe-V(A[0],toe[1],A[2])); L=np.linalg.norm(toe-V(A[0],toe[1],A[2])); b.C(FT,A+V(0,-.6,-.6),V(A[0],3.0,A[2]-1.5),2.8,2.9,1.3)
    b.C(FT,V(A[0],3.1,A[2])+d*.4,toe-d*1.4+V(0,-.35,0),3.0,2.2,1.4); b.E(FT,toe-d*L*.32+V(0,-.3,0),(3.4,2.1,L*.42),1.0,np.array([np.cross(V(0,1,0),d),V(0,1,0),d]))
    return t,s
def fist3(aim,palm,g=.86,side=1):
    def h(b,HA,W,f,q):
        y=nz(aim); n=nz(palm-y*(palm@y)); s=np.cross(y,n); M=np.array([s,y,n]); th=(1 if s@V(q,0,0)>0 else -1)*side; b.G(.3)
        b.C(HA,W,W+y*2.2,2.35,2.6,1); b.E(HA,W+y*4.6*g-n*.4,(4.1*g,4.4*g,2.7*g),1.0,M); b.E(HA,W+y*5.6*g+n*1.6*g,(4.0*g,3.7*g,1.75*g),.4,M)
        for i in range(4):
            x=(i-1.5)*2.05*g; k=W+y*(8.0-.3*abs(i-1.4))*g+s*x-n*.4
            b.C(HA,k,k+n*3.0*g-y*.4,1.4*g,1.35*g,.15); b.C(HA,k+n*3.2*g-y*.6,k+n*3.0*g-y*3.9*g,1.3*g,1.2*g,.15)
        b.C(HA,W+y*2.0*g+s*th*3.4*g+n*.8,W+y*3.3*g+s*th*3.3*g+n*3.6*g,1.6*g,1.4*g,.3); b.C(HA,W+y*3.3*g+s*th*3.3*g+n*3.6*g,W+y*3.2*g-s*th*1.4*g+n*4.4*g,1.35*g,1.15*g,.2)
    return h
def hip3(kn,tp):
    def h(b,HA,W,f,q):
        b.G(.12); m=sum(np.array(k,float) for k in kn)/4; b.C(HA,W,W*.5+m*.5,2.3,2.4,1); b.E(HA,W*.35+m*.65,(2.6,3.1,1.8),1.1,roty(q*20))
        for k,t in zip(kn,tp): k,t=V(*k),V(*t); c=(k+t)/2+V(0,.05,.5); b.C(HA,k,c,1.05,.98,.4); b.C(HA,c,t,.98,.82,.3)
    return h
# khớp của dáng đứng dạng 1 (gốc: giữa hai chân, đất = 0)
LEGS=(((-5,46,-.5),(-11,27,1.2),(-18,6.2,-1.0),(-21.6,2.3,8.0)),((5,46,-.5),(13,28,1.6),(14,6.2,-1.5),(24.0,2.3,3.5)))
def legs(b,J):
    for q,p,L in ((-1,(THR,SHR,FTR),LEGS[0]),(1,(THL,SHL,FTL),LEGS[1])): J['leg',q]=leg3(b,q,*[V(*x) for x in L],p)
YAW=15
def thu():       # dáng thủ: đúng góc STAND của dạng 1
    b=BT(); put_torso(b,YAW); J={}; legs(b,J)
    J['arm',-1]=arm3(b,-1,V(-13.4,69,-.5),V(-18.9,57.3,4.5),V(-11.3,62.2,10.0),fist3(V(12.0,9.4,2),V(-.10,.10,1),.86,-1),(UAR,FAR,HAR))
    J['arm',1]=arm3(b,1,V(10.6,69.6,-2),V(18.8,60.8,1.5),V(18.9,69.6,5.5),fist3(V(-.9,10,.6),V(-.55,.05,.86)),(UAL,FAL,HAL)); return b,J
def hong():      # chống hông: cùng khung xương, cùng chiều dài tay
    b=BT(); put_torso(b,YAW); J={}; legs(b,J); Y=[51.6,50.0,48.4,46.9]
    J['arm',-1]=arm3(b,-1,V(-13.4,69,-1),V(-22.4,60.4,-3.5),V(-14.2,53.2,3.0),hip3([(-11.6,y,5.2-abs(i-1)*.3) for i,y in enumerate(Y)],[(-6.2+.25*i,y-1.0,7.0) for i,y in enumerate(Y)]),(UAR,FAR,HAR))
    J['arm',1]=arm3(b,1,V(10.6,69.3,-2.5),V(19.6,60.8,-4.5),V(11.8,53.2,2.0),hip3([(9.6,y,4.2-abs(i-1)*.3) for i,y in enumerate(Y)],[(5.0-.25*i,y-1.0,7.2) for i,y in enumerate(Y)]),(UAL,FAL,HAL)); return b,J
