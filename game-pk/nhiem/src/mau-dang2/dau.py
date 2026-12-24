# đầu lấy đúng đầu dạng 1 (từng pixel), chỉ đổi màu tóc sang bạc và kính xanh; phóng đôi có bo nét để cùng độ mịn với thân
import numpy as np; from PIL import Image
S='/tmp/claude-0/s/165211421353/scratchpad/'
sh=np.asarray(Image.open(S+'sheet.png').convert('RGBA')).astype(int)
h1=sh[171:207,119:151].copy()            # U1head: đầu dáng đứng dạng 1
z=sh[119:170,0:60]; z2=z[15:51,21:53]     # cùng vùng đó trong đầu dạng 2 (có gai)
HAIR=np.array([[int(c[i:i+2],16) for i in (1,3,5)] for c in '#262a42 #434a69 #626b8d #838dae #a3adcb #c0c9e2 #dbe1f1 #f3f6fd'.split()])
def one(form1=True):
    a=h1.copy(); r,g,b,al=[a[...,i] for i in range(4)]; L=(.3*r+.59*g+.11*b); sat=(a[...,:3].max(-1)-a[...,:3].min(-1))
    yy,xx=np.mgrid[:36,:32]; hair=(al>0)&(sat<34)&~((yy>=17)&(xx>=9)&(xx<=27)&(yy<=25))&~((yy>28)&(xx>8)); hair|=(al>0)&(yy<9); hair|=(al>0)&(yy>=17)&(yy<=18)&((xx>=26)|(xx<=10))&(sat<46)
    return a,hair,L,sat
if __name__=='__main__':
    a,hair,L,sat=one(); A=np.zeros((36*12,32*12*4+60,3),np.uint8)+45
    def put(img,i,msk=None):
        for y in range(36):
            for x in range(32):
                if img[y,x,3]>0: A[y*12:y*12+12,i*(32*12+20)+x*12:i*(32*12+20)+x*12+12]=img[y,x,:3]
    put(h1,0); put(z2,1); m=h1.copy(); m[hair,:3]=(0,255,0); put(m,2)
    n=h1.copy(); n[...,:3]=np.where(hair[...,None],0,n[...,:3]); put(n,3); Image.fromarray(A).save(S+'ve/dau_so.png'); print(L[hair].min(),L[hair].max(),np.percentile(L[hair],[5,25,50,75,95]))
