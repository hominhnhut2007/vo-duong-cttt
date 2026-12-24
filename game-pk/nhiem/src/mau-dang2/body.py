import numpy as np, subprocess, os
D=os.path.dirname(os.path.abspath(__file__))
V=lambda *a:np.array(a,float)
nz=lambda v:v/(np.linalg.norm(v)+1e-9)
TORSO,PELV,UAL,FAL,HAL,THL,SHL,FTL,UAR,FAR,HAR,THR,SHR,FTR,NECK=range(15)
class B:
    def __init__(s): s.L=[]
    def G(s,k): s.L.append('G %f'%k)
    def add(s,t,part,k,c,b,r,M=np.eye(3)): s.L.append(' '.join('%.4f'%x for x in [t,part,k,*c,*b,*r,*np.asarray(M).ravel()]))
    def E(s,part,c,r,k=2,M=np.eye(3)): s.add(0,part,k,c,c,r,M)
    def C(s,part,a,b,ra,rb,k=2): s.add(1,part,k,a,b,(ra,rb,0))
    def cutC(s,a,b,ra,rb,k=1.5): s.add(3,0,k,a,b,(ra,rb,0))
def rotz(a): a=np.radians(a);c,s=np.cos(a),np.sin(a);return np.array([[c,s,0],[-s,c,0],[0,0,1]])
def roty(a): a=np.radians(a);c,s=np.cos(a),np.sin(a);return np.array([[c,0,-s],[0,1,0],[s,0,c]])
def rotx(a): a=np.radians(a);c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,s],[0,-s,c]])
class Bone:
    def __init__(s,a,b,front,part):
        s.a,s.b,s.part=a,b,part; s.y=nz(b-a); s.l=np.linalg.norm(b-a); s.f=nz(front-s.y*(front@s.y)); s.s=np.cross(s.y,s.f); s.M=np.array([s.s,s.y,s.f])
    def p(s,t,x=0,z=0): return s.a+s.y*s.l*t+s.s*x+s.f*z
def torso(b):
    b.G(1.0)
    b.E(TORSO,(0,131,-1.5),(17.4,23,10.8),2)
    b.E(TORSO,(0,145,-1.5),(18.5,7.5,8.2),5)                                   # ngực trên, nối vai
    b.E(TORSO,(0,109,-.5),(13.2,20,8.6),6)
    b.E(PELV,(0,93.5,-1),(15.8,10.5,9.6),6)
    for q in (-1,1):
        b.E(TORSO,(q*13.4,128,-4.5),(6.4,17,6.6),5,rotz(q*-9))               # xô
        b.C(TORSO,V(q*3,158,-3),V(q*20,148.5,-2.5),3.8,4.3,6)                  # cầu vai
        b.C(TORSO,V(q*2.6,149.6,5.6),V(q*18,150.4,2.4),1.0,1.0,4.2)             # xương đòn
        b.E(TORSO,(q*8.7,137.4,5.0),(9.8,7.9,5.9),1.3,rotz(q*10)@roty(q*16))    # ngực
        b.E(TORSO,(q*15.6,140.8,2.6),(7,5.4,4.6),4.5,rotz(q*24)@roty(q*24))     # ngực nối vai
        for i,(y,rx,ry,z) in enumerate([(124.8,4.9,3.9,6.5),(117.2,4.8,3.9,6.4),(109.4,4.7,4.1,6.2)]):
            b.E(TORSO,(q*4.3,y,z+.35),(rx,ry,2.9),.8)
        b.E(TORSO,(q*3.9,99.5,6.0),(4.3,7.8,2.6),1.8)
        b.E(TORSO,(q*11.0,107.5,1.2),(3.6,9.5,6.2),3.2,rotz(q*6))               # cơ liên sườn
        for i in range(4):                                                      # răng cưa sườn
            b.E(TORSO,(q*(15.0-i*1.0),126.6-i*4.6,3.5-.1*i),(3.9,2.1,2.9),2.8,rotz(q*30))
    b.cutC(V(0,146,12.2),V(0,131,12.4),1.0,1.0,1.8)
    b.cutC(V(0,128,10.9),V(0,97,10.0),1.0,.8,1.8)
    for q in (-1,1): b.cutC(V(q*15.0,99.5,9.0),V(q*4.5,87.5,10.2),.8,.8,1.8)    # rãnh chữ V hông
    b.C(NECK,V(0,149,-2.5),V(1.0,166,0.5),6.6,6.2,5)
    for q in (-1,1): b.C(NECK,V(q*1.8,150.8,3.6),V(q*5.6,164,-.5),1.3,1.7,2.4)
def arm(b,q,S,E_,W,hand,parts):
    UA,FA,HA=parts; b.G(1.8)
    u=Bone(S,E_,W-S,UA); f=Bone(E_,W,S-E_,FA)
    b.C(UA,S,E_,4.7,3.8,2)
    b.E(UA,u.p(.10,0,-.1)+V(q*.9,.9,0),(6.7,10.4,6.9),1.5,u.M)                    # delta
    b.E(UA,u.p(.55,0,2.5),(4.2,9.8,4.1),1.3,u.M)                              # nhị đầu
    b.E(UA,u.p(.47,0,-2.7),(4.5,11.5,3.9),1.3,u.M)                              # tam đầu
    b.C(FA,E_,W,3.9,2.75,2.2)
    b.E(FA,f.p(.26,-1.5*q,1.4),(3.4,9.8,3.4),1.3,f.M)
    b.E(FA,f.p(.30,1.4*q,-1.0),(3.6,10,3.5),1.3,f.M)
    hand(b,HA,W,f,q)
    return u,f
def leg(b,q,H,K,A,toe,parts):
    TH,SH,FT=parts; b.G(3.0)
    fr=V(0,0,1)+V(q*.22,0,0); t=Bone(H,K,fr,TH); s=Bone(K,A,fr,SH); o=np.sign(t.s@V(q,0,0))  # o: phía ngoài
    b.C(TH,H,K,8.4,4.7,2)
    b.E(TH,t.p(.40,o*.2,3.0),(4.5,17,5.0),1.4,t.M)                             # đùi thẳng
    b.E(TH,t.p(.44,o*4.7,.8),(4.7,17.5,6.2),1.3,t.M)                    # rộng ngoài
    b.E(TH,t.p(.72,o*-3.4,2.4),(4.0,9.2,4.1),2.0,t.M)                          # rộng trong (giọt nước)
    b.E(TH,t.p(.24,o*-4.2,-.6),(5.0,14,6.0),2.4,t.M)                           # khép
    b.E(TH,t.p(.45,0,-3.8),(6.0,16,4.6),2.5,t.M)
    b.E(TH,t.p(.985,0,2.6),(3.2,3.9,2.9),1.4,t.M)                              # bánh chè
    b.C(SH,K,A,4.5,2.9,2.5)
    b.E(SH,s.p(.27,o*-2.2,-2.0),(3.9,10.5,4.3),1.3,s.M)                        # bắp chân trong
    b.E(SH,s.p(.24,o*2.3,-1.8),(3.7,10.0,4.1),1.3,s.M)
    b.E(SH,s.p(.34,o*.9,1.7),(2.7,13,2.5),1.6,s.M)
    d=nz(toe-V(A[0],toe[1],A[2])); 
    b.C(FT,A+V(0,-1.0,-1.2),V(A[0],3.4,A[2]-3.0),3.5,3.5,2.5)
    b.C(FT,V(A[0],4.6,A[2])+d*1.0,toe-d*2.2,4.5,3.4,2.6)
    b.E(FT,toe-d*4.2+V(0,-.2,0),(4.8,3.2,6.8),2.0,np.array([np.cross(V(0,1,0),d),V(0,1,0),d]))
    return t,s
def run(prims,rays,tag='t'):
    open(f'{D}/{tag}.txt','w').write('\n'.join(prims)+'\n'); rays.astype('<f4').tofile(f'{D}/{tag}.rays')
    subprocess.check_call([f'{D}/sdf',f'{D}/{tag}.txt',f'{D}/{tag}.rays',f'{D}/{tag}.hits'])
    return np.fromfile(f'{D}/{tag}.hits','<f4').reshape(-1,10)
