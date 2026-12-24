import numpy as np; from PIL import Image; import dien, px8
from px8 import make,META,D
P=dien.PAD
for n in ('thu','hong','chay'):
    b=make(n); a=np.asarray(b); r=np.where((a[...,3]>128).any(1))[0]; g,hs,S_=META[n]; l,t,_,_=P[n]; dm=0
    # mặt (da trong đầu) và số 7: khác biệt màu lớn nhất so với bản không hào quang
    for f in range(8):
        F=np.asarray(Image.open(f'{D}/d8_{n}_{f}.png')).astype(int)[t:t+120,l:l+84]; dif=np.abs(F[...,:3]-a[...,:3]).max(-1); s7=max(dif[q] for q in S_); fm=np.zeros_like(hs); yy,xx=np.where(hs); fm[yy.min()+14:yy.min()+32,xx.min()+9:xx.min()+27]=True; dm=max(dm,s7,np.percentile(dif[fm&hs],98))
    print(n,'cao',r[-1]-r[0]+1,'| mặt và số 7 đổi màu tối đa',int(dm),'/255')
for n,fn in (('thu',px8.R.thu),('hong',px8.R.hong),('chay',px8.chay)):
    b,J=fn(); print(n,{k:[round(float(x.l),1) for x in v] for k,v in J.items()})
