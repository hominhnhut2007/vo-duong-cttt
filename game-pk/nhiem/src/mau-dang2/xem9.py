import sys; import numpy as np; from PIL import Image
n,h,k,ids=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),[int(v) for v in sys.argv[4].split(',')]; c=h//2*k; per=1880//(h*k); W=Image.new('RGB',(per*h*k,h*k*(-(-len(ids)//per))),(90,96,120))
for j,i in enumerate(ids):
    z=np.load(f'm9_{n}_{i}.npz'); im=Image.fromarray(z['im']); pv=z['pv']; im=im.resize((im.width*k,im.height*k),0); W.paste(im,(j%per*h*k+c-int(pv[0])*k,j//per*h*k+c-int(pv[1])*k),im)
W.save(f'../g/x_{n}.png'); print(W.size)
