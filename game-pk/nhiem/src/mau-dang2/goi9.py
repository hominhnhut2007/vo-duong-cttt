# Gói mảnh dạng 2 vào bảng hình trong rig.js: giữ nguyên mọi mảnh dạng 1, bỏ bộ mảnh Z cũ, thêm khung 36 góc và phần dáng thủ cắt từ mẫu bản 8
import sys,os,re,io,json,base64; import numpy as np; from PIL import Image; import px8; from px8 import *
RIG=sys.argv[1]; SRC=sys.argv[2]            # rig.js cần ghi, bảng hình gốc (atlas0.png + sheet0.json nằm cùng chỗ)
at=np.asarray(Image.open(SRC+'/atlas0.png').convert('RGBA')); SH=json.load(open(SRC+'/sheet0.json')); P={k:(at[y:y+h,x:x+w],px,py) for k,(x,y,w,h,px,py) in SH.items() if not k.startswith('Z')}
im=np.asarray(make('thu')).astype(float); g=META['thu'][0]; yy,xx=np.mgrid[:HH,:WW]
def cat(M,pv,grow,only=(0,)):                  # cắt một khúc theo nhóm, nới vài pixel xuống dưới lớp áo cho khỏi hở khi thở
    a=np.where(M[...,None],im,0); on=M.copy(); ar=np.isin(g,only)
    for _ in range(grow):
        o2=on.copy(); a2=a.copy()
        for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
            s=shift(on.astype(float),dy,dx)>0; k=s&~o2&ar; a2[k]=shift(a,dy,dx)[k]; o2|=k
        on,a=o2,a2
    ys,xs=np.where(on); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; return np.round(a[y0:y1,x0:x1]).astype(np.uint8),pv[0]-x0,pv[1]-y0
P['Nl']=cat(g==1,(CX,69),4); P['Nr']=cat(g==2,(CX,69),4); P['Nf']=cat((g==3)|((g==9)&(xx<47)),(CX-14,46),0); P['Nb']=cat((g==5)|((g==9)&(xx>=47)),(CX+11,45),3); P['Ng']=cat((g==1)&(yy>=CY-9),(CX-18,CY-7),0)
def mat(a,hurt=0):                             # ba nét mặt: thường/quyết tâm (mẫu), trúng đòn (nhắm mắt, nghiến răng)
    a=a.copy()
    def p(y,xs,c):
        for x in xs: a[y,x]=(*h2(c),255)
    if hurt:
        p(20,range(13,18),'#c29c7a'); p(20,range(22,25),'#c29c7a'); p(19,range(12,18),'#c29c7a'); p(19,range(21,25),'#c29c7a'); p(20,range(12,17),'#1b1518'); p(19,(17,),'#1b1518'); p(20,range(23,26),'#1b1518'); p(19,(22,),'#1b1518'); p(21,range(13,17),'#b08565')
        p(26,range(17,21),'#4a1a1e'); p(27,range(17,21),'#d8d0c0'); p(28,range(17,21),'#5a2a2c'); p(29,range(17,21),'#4a1a1e'); p(27,(16,21),'#a9785d'); p(28,(16,21),'#a9785d'); p(29,(16,21),'#b58a6e'); p(30,range(17,21),'#b58a6e')    # há miệng đau, như dạng 1
    return np.clip(np.round(a),0,255).astype(np.uint8)
hd=head(); P['Nh']=(mat(hd),14,35); P['Nu']=(mat(hd,1),14,35)
for k in ('dui','ong','giay','bap','cang','than','so','son'):
    for i in range(36): z=np.load(f'{D}/m9_{k}_{i}.npz'); P[f'{k}{i}']=(z['im'],*[int(v) for v in z['pv']])
WA=420; o=sorted(P,key=lambda k:(-P[k][0].shape[0],-P[k][0].shape[1])); x=y=rh=0; S={}; sh=np.zeros((900,WA,4),np.uint8)
for k in o:
    a,px,py=P[k]; h,w=a.shape[:2]
    if x+w>WA: x=0; y+=rh; rh=0
    sh[y:y+h,x:x+w]=a; S[k]=[int(v) for v in (x,y,w,h,px,py)]; x+=w; rh=max(rh,h)
sh=sh[:y+rh]; sh[sh[...,3]==0]=0; b=io.BytesIO(); I=Image.fromarray(sh); print('màu',len(np.unique(sh.reshape(-1,4),axis=0))); I.save(b,'PNG',optimize=True); print(sh.shape,len(b.getvalue()))
s=open(RIG,encoding='utf8').read(); fr={k:[S[f'{k}{i}'] for i in range(36)] for k in ('dui','ong','giay','bap','cang','than','so','son')}; base={k:v for k,v in S.items() if not re.match(r'(dui|ong|giay|bap|cang|than|son|so)\d+$',k)}
j=lambda v:json.dumps(v,separators=(', ',': ')).replace('"',''); c=lambda v:json.dumps(v,separators=(',',':')).replace('"','')
s,n1=re.subn(r'const SHEET = \{.*?\};',lambda m:'const SHEET = '+j(base)+';',s,count=1,flags=re.S); s,n2=re.subn(r"IMG\.src = 'data:image/png;base64,[^']+'",lambda m:"IMG.src = 'data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()+"'",s,1)
f=c(fr); new='const KHUC = '+f+'; // dạng 2: mỗi khúc 36 khung, khung i là góc i*10 (xem dang2.js)'
s,n3=re.subn(r'const KHUC = .*',lambda m:new,s,1)
if not n3: s=re.sub(r'(const SHEET = .*\n)',lambda m:m.group(1)+new+'\n',s,1)
open(RIG,'w',encoding='utf8').write(s); print(n1,n2,n3,len(s)//1024,'KB')
