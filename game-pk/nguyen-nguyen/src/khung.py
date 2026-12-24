import json,re,math
R='../../'; s=open('../manh.js',encoding='utf8').read(); F=json.loads(re.search(r'const FORMS = (\{.*?\});\n',s).group(1)); K=.44
def rig(k):
    f=F[k]; J=f['J']; P=J['pel']; L=lambda a,b:round(math.dist(J[a],J[b])/K,1); at=lambda q:[round((q[0]-P[0])/K,1),round((q[1]-P[1])/K,1)]
    hx=round((J['hipF'][0]-P[0])/K,1); hb=round((J['hipB'][0]-P[0])/K,1); hy=round((J['hipF'][1]-P[1])/K,1); so=round((f['FY']-J['ankF'][1])/K,1); tl=[L('hipB','kneeB'),L('kneeB','ankB')]; tr=[L('hipF','kneeF'),L('kneeF','ankF')]; n=J['neck']
    return f"tube({{ k: {K}, hx: {hx}, hxB: {hb}, hy: {hy}, R: {tr}, L: {tl}, sF: {at(J['shF'])+[L('shF','elF'),L('elF','wrF')]}, sB: {at(J['shB'])+[L('shB','elB'),L('foB0','foB1')]}, hd: {at(n)+[72 if k!='2' else 76]}, hip: p => p.air ? {-round((f['FY']-P[1]+2)/K,1)} : -(cut4(p, {tl[0]}, {tl[1]}, {tr[0]}, {tr[1]}) + {round(so+hy,1)}) }})"
p=R+'shared/khung-xuong.js'; t=open(p,encoding='utf8').read(); t,n=re.subn(r"  nguyen: .*\n(?:    : .*\n)?","  nguyen: f => f === 2 ? "+rig('2').replace('\\','')+"\n    : "+rig('1').replace('\\','')+", // đo theo rig cắt từ ảnh mẫu\n",t,1); print(n); open(p,'w',encoding='utf8').write(t)
