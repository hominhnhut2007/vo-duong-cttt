from body import *
def hand_hip(tips):
    def h(b,HA,W,f,q):
        # bàn tay chống hông: mu bàn tay hướng ra trước, 4 ngón ôm hông
        kn=[V(q*18.6,98.6,9.0),V(q*18.4,96.3,9.2),V(q*18.6,94.0,9.0),V(q*19.2,91.9,8.4)]
        b.G(.25)
        b.C(HA,W,(kn[1]+W)/2,2.9,3.0,2); b.E(HA,(kn[1]*.62+W*.38),(3.2,3.9,2.2),2.2,rotz(0)@roty(q*22))
        for i,(k,t) in enumerate(zip(kn,tips)):
            t=V(*t)*V(q,1,1); m=(k+t)/2+V(0,.1,.75)
            b.C(HA,k,m,1.35,1.22,.7); b.C(HA,m,t,1.22,1.0,.5)
    return h
def fist(aim,palm,g=1.13):
    def h(b,HA,W,f,q):
        y=nz(aim); n=nz(palm-y*(palm@y)); s=np.cross(y,n)   # y: hướng bàn tay, n: lòng bàn tay
        M=np.array([s,y,n]); th=1 if s@V(q,0,0)>0 else -1; b.G(.5)       # th: phía ngón cái (gần người xem)
        b.C(HA,W,W+y*3,2.8,3.1,2); b.E(HA,W+y*5.2*g-n*.4,(4.1*g,4.7*g,2.7*g),1.6,M); b.E(HA,W+y*6.4*g+n*1.6*g,(4.0*g,3.0*g,2.4*g),1.0,M)
        for i in range(4):
            x=(i-1.5)*2.05*g; k=W+y*(8.7-.3*abs(i-1.4))*g+s*x-n*.4
            b.C(HA,k,k+n*3.0*g-y*.5,1.4*g,1.35*g,.25); b.C(HA,k+n*3.2*g-y*.7,k+n*3.0*g-y*4.0*g,1.3*g,1.2*g,.25)
        b.C(HA,W+y*2.6+s*th*3.4*g+n*1.0,W+y*4.0*g+s*th*3.3*g+n*3.6*g,1.6*g,1.4*g,.5); b.C(HA,W+y*4.0*g+s*th*3.3*g+n*3.6*g,W+y*3.9*g-s*th*1.4*g+n*4.4*g,1.35*g,1.15*g,.3)
    return h
def standA():
    b=B(); torso(b); J={}
    for q,arms,legs in ((-1,(UAR,FAR,HAR),(THR,SHR,FTR)),(1,(UAL,FAL,HAL),(THL,SHL,FTL))):
        J['leg',q]=leg(b,q,V(q*8.6,91,-1),V(q*15.2,50,1.5),V(q*20.0,9,-2.5),V(q*27.5,2.7,13.5),legs)
        tips=[(8.6,95.6,10.6),(8.2,92.8,10.8),(8.8,90.2,10.6),(10.4,88.2,10.0)]
        J['arm',q]=arm(b,q,V(q*21.6,144.6,-2),V(q*41.5,117.5,-7),V(q*24.6,100.6,5.2),hand_hip(tips),arms)
    return b,J

def standB():
    b=B(); torso(b); J={}
    for q,arms,legs,El,Wr,aim in ((-1,(UAR,FAR,HAR),(THR,SHR,FTR),V(-34.5,117.8,9),V(-28.5,140.5,20.5),V(.30,.95,.05)),(1,(UAL,FAL,HAL),(THL,SHL,FTL),V(33.0,117.5,11.5),V(25.5,139,23.5),V(-.30,.95,.02))):
        J['leg',q]=leg(b,q,V(q*8.6,91,-1),V(q*19.0,51,5.5),V(q*25.0,9,-3.0),V(q*33,2.7,12.5),legs)
        J['arm',q]=arm(b,q,V(q*21.6,144.2,-1),El,Wr,fist(aim,V(-q*.50,.05,.86)),arms)
    return b,J
