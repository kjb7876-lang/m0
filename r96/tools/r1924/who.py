"""who.py clip t span cy cx cell out.png [조각,조각…] : 그 순간의 그림을 조각마다 색을 달리해 그린다(투명 검사까지 한다). 조각을 적으면 그 조각의 삼각형 그물도 그린다"""
import sys
s=open('/tmp/b71/pick.py').read();i=s.index("for q in pts:")
out=sys.argv[7];sel=sys.argv[8].split(',') if len(sys.argv)>8 else [];sys.argv=sys.argv[:7]
exec(compile(s[:i],'pick','exec'))
from PIL import Image,ImageDraw
UVs=acc(pr['attributes']['TEXCOORD_0']).astype(float)
im=g['images'][0];bv=g['bufferViews'][im['bufferView']];raw=bn[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
I=np.array(Image.open(io.BytesIO(raw)).convert('RGBA'));H0,W0=I.shape[:2]
Z=np.full((cell,cell),-1e9);O=np.zeros((cell,cell,3),np.uint8)+np.array([70,70,80],np.uint8);IDm=np.full((cell,cell),-1)
for t3 in f:
    p=np.stack([U[t3],Vv[t3]],1);x0,y0=np.floor(p.min(0)).astype(int);x1,y1=np.ceil(p.max(0)).astype(int);x0=max(x0,0);y0=max(y0,0);x1=min(x1,cell-1);y1=min(y1,cell-1)
    if x0>x1 or y0>y1:continue
    X9,Y9=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);d=(p[1,0]-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(p[1,1]-p[0,1])
    if abs(d)<1e-9:continue
    u=((X9-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(Y9-p[0,1]))/d;v=((p[1,0]-p[0,0])*(Y9-p[0,1])-(X9-p[0,0])*(p[1,1]-p[0,1]))/d;m=(u>=0)&(v>=0)&(u+v<=1)
    if not m.any():continue
    uv=UVs[t3[0]]*(1-u-v)[...,None]+UVs[t3[1]]*u[...,None]+UVs[t3[2]]*v[...,None];tx=np.clip((uv[...,0]*W0).astype(int),0,W0-1);ty=np.clip((uv[...,1]*H0).astype(int),0,H0-1);c9=I[ty,tx];de=dep[t3[0]]*(1-u-v)+dep[t3[1]]*u+dep[t3[2]]*v
    m&=(c9[...,3]>=128)&(de>Z[y0:y1+1,x0:x1+1])
    k=int(np.searchsorted(st,t3[0],side='right')-1)
    Z[y0:y1+1,x0:x1+1][m]=de[m];O[y0:y1+1,x0:x1+1][m]=c9[...,:3][m];IDm[y0:y1+1,x0:x1+1][m]=k
rng=np.random.RandomState(3);ids=[k for k in np.unique(IDm) if k>=0];pal={k:rng.randint(60,255,3) for k in ids};A2=O.copy()
for k in ids:A2[IDm==k]=(.45*O[IDm==k]+.55*pal[k]).astype(np.uint8)
J2=Image.fromarray(np.hstack([O,A2]));D9=ImageDraw.Draw(J2)
for k in ids:
    y,x9=np.nonzero(IDm==k);j=np.argmin(abs(y-np.median(y))+abs(x9-np.median(x9)));D9.text((cell+x9[j]-14,y[j]-5),str(tag[k][0] if isinstance(tag[k],tuple) else tag[k]),fill=(255,255,255),stroke_width=1,stroke_fill=(0,0,0))
for t3 in f:
    k=int(np.searchsorted(st,t3[0],side='right')-1);nm=str(tag[k][0] if isinstance(tag[k],tuple) else tag[k])
    if nm in sel:p=[(U[j],Vv[j]) for j in t3];D9.line(p+[p[0]],fill=(255,60,160))
J2.save(out);print(J2.size)
