import pickle,json,io,base64,numpy as np; from PIL import Image
PIE,J,FX,FY=pickle.load(open('parts.pkl','rb')); W=512; out={}
for q in (PIE,J,FX,FY): q.pop(3,None) # dạng 3 đã bỏ
allc=[]
# bỏ mẩu rời lơ lửng quanh mảnh (tính chung lớp viền E)
from scipy.ndimage import label
for k in PIE:
    for n in [n for n in PIE[k] if not n.endswith('E')]:
        o=PIE[k][n]; e=PIE[k].get(n+'E'); m=o[...,3]>0
        if e is not None: m=m|(e[...,3]>0)
        L,c=label(m,np.ones((3,3)))
        if c<2: continue
        z=np.bincount(L.ravel())[1:]; bad=np.isin(L,[i+1 for i in range(c) if z[i]<max(16,z.max()*.06)])
        if bad.any(): print(k,n,z.tolist())
        o[...,3][bad]=0
        if e is not None: e[...,3][bad]=0
for k in PIE:
    for n,o in PIE[k].items():
        ys,xs=np.where(o[...,3]>0)
        if len(xs)==0: continue
        x0,y0=xs.min(),ys.min(); c=o[y0:ys.max()+1,x0:xs.max()+1].astype(np.uint8).copy(); c[c[...,3]==0]=0; allc.append((k,n,int(x0),int(y0),c))
seen={}
for _,_,_,_,c in allc: seen.setdefault((c.shape,c.tobytes()),c)
x=y=0; rh=0; pos={}
for h,c in sorted(seen.items(),key=lambda q:-q[1].shape[0]):
    if x+c.shape[1]+1>W: x=0; y+=rh+1; rh=0
    pos[h]=(x,y); x+=c.shape[1]+1; rh=max(rh,c.shape[0])
S=np.zeros((y+rh,W,4),np.uint8)
for h,(x,y) in pos.items(): c=seen[h]; S[y:y+c.shape[0],x:x+c.shape[1]]=c
F={str(k):{'FX':FX[k],'FY':FY[k],'J':{a:[round(float(v),1) for v in b] for a,b in J[k].items()},'tab':{}} for k in PIE}
for k,n,x0,y0,c in allc: F[str(k)]['tab'][n]=[*pos[(c.shape,c.tobytes())],c.shape[1],c.shape[0],x0,y0]
b=io.BytesIO(); Image.fromarray(S).save(b,'PNG'); Image.fromarray(S).save('to_manh.png')
open('../manh.js','w',encoding='utf8').write('/* Mảnh hình hai dạng của Nguyên Nguyễn, cắt đúng từng pixel từ ảnh mẫu (src/mau.png), do src/dong_goi.py sinh ra, đừng sửa tay.\n * tab: tên -> [x, y, rộng, cao trong tờ mảnh, chỗ trong ảnh mẫu x, y]; đuôi E là lớp viền. J: khớp trong ảnh mẫu. FX, FY: điểm chạm đất. */\nconst FORMS = '+json.dumps(F,separators=(',',':'))+";\nconst IMG0 = new Image(); IMG0.src = 'data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()+"';\n"); print(S.shape,len(b.getvalue()))
