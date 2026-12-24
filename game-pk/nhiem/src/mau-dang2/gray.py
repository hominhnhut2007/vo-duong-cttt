import sys; from pose import *; from PIL import Image
def view(yaw,pitch): return rotx(-pitch)@roty(-yaw)   # hàng = trục camera trong toạ độ người
def rays(R,x0,x1,y0,y1,s):
    w,h=int((x1-x0)*s),int((y1-y0)*s); X,Y=np.meshgrid(x0+(np.arange(w)+.5)/s,y1-(np.arange(h)+.5)/s)
    o=np.stack([X,Y,np.full_like(X,130)],-1).reshape(-1,3)@R+0; d=np.tile(V(0,0,-1)@R,(w*h,1)); return np.concatenate([o,d],1),w,h
if __name__=='__main__':
    b,J=globals()[sys.argv[1]](); yaw=float(sys.argv[2]); R=view(yaw,7)
    r,w,h=rays(R,-62,62,-6,172,4.5); H=run(b.L,r,'g').reshape(h,w,10); hit=H[...,9]>=0
    N=H[...,3:6]@R.T; L=nz(V(-.5,.62,.6)); d=np.clip(N@L*.6+.4,0,1); v=(d*.95+.1)*np.clip(1-H[...,6]*1.5,.15,1)
    im=np.where(hit,v*235,45).clip(0,255).astype(np.uint8); Image.fromarray(im).save(f'{D}/gray_{sys.argv[1]}.png'); print(w,h,hit.mean())
