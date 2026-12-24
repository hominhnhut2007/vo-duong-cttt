# va cho dai nuoc / kiem che; ra 3 anh nguoi sach f1,f2,f3.png (toa do nhu nat.png) va kiem.png
from tach import *; 
A={}
for k,m in((1,m1),(2,m2),(3,m3)): A[k]=np.dstack([N,m*255]).astype(int)
def setp(A,m,c): A[m,:3]=c; A[m,3]=255
def shoe(A,P,c=(26,24,34)): # mui giay toi mau trung nen
    q=pg(P)&(A[...,3]==0); setp(A,q,c)
shoe(A[1],[(33,154.5),(38,150),(52,150),(52,155),(33,155)]); shoe(A[1],[(104,150),(119,150),(124,154.5),(124,155),(104,155)])
shoe(A[3],[(384,154.5),(390,150),(403,150),(403,155),(384,155)]); shoe(A[3],[(458,150),(472,150),(477,154.5),(477,155),(458,155)])
# vien duoi va tren giay
for k,xs in((1,((31,52),(104,125))),(3,((383,403),(458,478)))):
    a=A[k]
    for x0,x1 in xs:
        q=pg([(x0,157),(x1,157),(x1,158),(x0,158)]); setp(a,q,(8,8,14))
# bo diem mau nen sot lai quanh quan
for k in(1,3):
    a=A[k]; r,g,b=(a[...,i] for i in range(3)); ed=(a[...,3]>0)&nd.binary_dilation(a[...,3]==0,iterations=2)&(Y>126)&(Y<147); q=ed&(g>95)&(b>r+6); a[q,3]=0
    ed=(a[...,3]>0)&nd.binary_dilation(a[...,3]==0,iterations=2)&(Y<72)&(X<412)&(b>r+4)&(g>90)&(X>380 if k==3 else X<0); a[ed,3]=0
# ---- dang 1: dai nuoc tren ao
a=A[1]; r,g,b=(a[...,i] for i in range(3)); body=pg([(60,88),(91,88),(91,108),(60,108)])&(a[...,3]>0); arm=pg([(90,80),(104,80),(104,100),(90,100)])&(a[...,3]>0)
q=(body|arm)&(g-r>=11)&(r+g+b>260)&~pg([(66,75),(88,75),(88,82),(77,92),(72,90)]); q|=body&(Y>=90)&(Y<=99)
def ao(x,y):
    if x<62: return (146,150,182)
    if x<64: return (196,201,222)
    if x>=88: return (164,169,196)
    if x>=86: return (204,209,226)
    return (226,231,243)
for y,x in zip(*np.where(q&body)):
    c=ao(x,y)
    if 69<=x<=75: c={69:(120,126,156),70:(34,40,58),71:(196,136,100),72:(232,180,134),73:(236,186,140),74:(176,116,86),75:(30,36,54)}[x] if y<107 else c
    if 90<=y<=92 and 70<=x<=75: c=(30,36,54) if x in(70,71,75) else (120,84,70)
    a[y,x,:3]=c
for P in(((78,104),(84,100),(87,97)),((64,96),(66,101),(68,104))): # nep gap
    im=Image.new('1',(W,H)); ImageDraw.Draw(im).line(P,fill=1); a[np.asarray(im),:3]=(168,174,202)
for y,x in zip(*np.where(q&arm&~body)): a[y,x,:3]=(226,231,243) if y<93 else (170,175,204)
# ---- dang 3
a=A[3]; r,g,b=(a[...,i] for i in range(3)); band=pg([(419,100),(426,102),(436,99),(445,93),(452,86),(456,81),(464,86),(464,90),(457,95.6),(449,103),(440,107.6),(430,110),(419,110)])&(a[...,3]>0)&~(Y>=109); q=band&((r-b>9)|(r+g+b>690))&~((X>456)&(Y>90)&(r-b>40)&(X>459))
for y,x in zip(*np.where(q)):
    c=(206,204,202)
    if x<421: c=(140,138,146)
    elif x<423: c=(178,176,178)
    elif 446<=x<449: c=(172,170,174)
    elif x>=449: c=(204,202,200) if y<92 else (150,148,154)
    if 431<=x<=432 and y>92: c=(152,78,44) if x==431 else (112,50,28)
    a[y,x,:3]=c
for P in(((437,92),(437,98),(444,98),(444,92),(438,92)),((425,96),(428,103)),((449,84),(450,94),(449,100)),((444,106),(447,101))):
    im=Image.new('1',(W,H)); ImageDraw.Draw(im).line(P,fill=1); z=np.asarray(im)&(a[...,3]>0); a[z,:3]=(156,154,158)
a=A[3]; r,g,b=(a[...,i] for i in range(3)); a[(a[...,3]>0)&(Y<62)&(g>r+4)&(X>424)&nd.binary_dilation(a[...,3]==0,iterations=6),3]=0
for k in(1,3): # kin day giay
    a=A[k]; q=(a[...,3]==0)&(Y>=154)&(Y<=156)&np.roll(a[...,3]>0,1,0)&(np.roll(a[...,3]>0,-1,0)|np.roll(a[...,3]>0,-2,0)); setp(a,q,(20,20,30))
    for _ in range(1): # diem sang ho ra nen thi them vien toi ben ngoai
        L=(a[...,:3].sum(2)>330)&(a[...,3]>0); q=(a[...,3]==0)&nd.binary_dilation(L,[[0,1,0],[1,1,1],[0,1,0]])&(Y<155); D=nd.distance_transform_edt(~L,return_indices=True)[1]; c=a[D[0],D[1],:3]; skin=(c[...,0]-c[...,2]>50); setp(a,q&skin,(70,34,24)); setp(a,q&~skin,(58,60,84))
# ---- gon mau: bot nhieu anh nen
def quant(a,n):
    m=a[...,3]>0; px=a[m][:,:3]; im=Image.fromarray(px.astype(np.uint8)[None]); p=im.quantize(n,method=Image.MEDIANCUT,kmeans=3,dither=0).convert('RGB'); a[m,:3]=np.asarray(p)[0]
for k in A: quant(A[k],150 if k!=2 else 80); Image.fromarray(A[k].astype(np.uint8)).save(f'f{k}.png')
