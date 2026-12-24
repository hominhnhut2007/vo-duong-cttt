from PIL import Image; import numpy as np
from scipy import ndimage as nd
a=np.asarray(Image.open('mau.png').convert('RGB')).astype(float)
P=3.1373
def phase(ax):
    d=np.abs(np.diff(a.sum(2),axis=ax)).sum(1-ax); d=d-np.convolve(d,np.ones(9)/9,'same'); k=np.arange(len(d)); z=(d*np.exp(-2j*np.pi*k/P)).sum(); return (np.angle(z)/(-2*np.pi)*P)%P+1
px,py=phase(1),phase(0); print('pha',px,py)
W=int((a.shape[1]-px)/P); H=int((a.shape[0]-py)/P)
o=np.zeros((H,W,3))
for j in range(H):
    for i in range(W):
        cx=px+(i+.5)*P-.5; cy=py+(j+.5)*P-.5; x=int(round(cx)); y=int(round(cy)); x=min(max(x,1),a.shape[1]-2); y=min(max(y,1),a.shape[0]-2)
        w=a[y-1:y+2,x-1:x+2].reshape(-1,3); o[j,i]=np.median(np.vstack([w,a[y,x][None],a[y,x][None]]),0)
Image.fromarray(o.astype(np.uint8)).save('nat.png'); print(W,H)
