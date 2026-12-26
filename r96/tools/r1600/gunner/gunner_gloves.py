# R2907: gunner_gloves.cjs 가 부른다. 손가락 자리의 살색만 장갑 색으로 바꾸고(밝고 어두운 결은 남김) GLB 안의 색 그림 하나만 갈아 끼운다
import sys,json,struct,io
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
src,uvf,out=sys.argv[1:4];g=open(src,'rb').read();n=struct.unpack('<I',g[12:16])[0];j=json.loads(g[20:20+n]);bin_=g[28+n:]
nb=next(x for x in j['nodes'] if x.get('name')=='gunner-body-r1600');mt=j['materials'][j['meshes'][nb['mesh']]['primitives'][0]['material']]
im=j['textures'][mt['pbrMetallicRoughness']['baseColorTexture']['index']]['extensions']['EXT_texture_webp']['source'];bv=j['images'][im]['bufferView'];v=j['bufferViews'][bv];o=v.get('byteOffset',0)
A=Image.open(io.BytesIO(bin_[o:o+v['byteLength']])).convert('RGB');W,H=A.size;a=np.asarray(A).astype(np.float32)/255
def cover(ts):
    m=Image.new('L',(W,H));d=ImageDraw.Draw(m)
    for t in ts:d.polygon([(p[0]*W,p[1]*H) for p in t],fill=255,outline=255)
    return m
u=json.load(open(uvf));own=cover(u['finger']);oth=np.asarray(cover(u['other']))>0;m=own
for _ in range(6):m=m.filter(ImageFilter.MaxFilter(9))  # 조각 사이의 빈칸(24칸)까지: 작게 그릴 때 옛 살색이 이음매로 번지지 않게
m=(np.asarray(m)>0)&(~oth|(np.asarray(own)>0))
r,gg,b=a[...,0],a[...,1],a[...,2];skin=np.clip((r-b-.045)/.05,0,1)*m;glove=m&(r-b<.02)&(a.mean(2)<.45)
lum=a.mean(2);base=np.median(a[glove],0);mid=np.median(lum[skin>.9]);k=np.clip(lum/mid,.35,1.25)[...,None]
new=np.clip(base*(.35+.95*k**2.2),0,1);w=skin[...,None];c=a*(1-w)+new*w
buf=io.BytesIO();Image.fromarray((c*255+.5).astype(np.uint8)).save(buf,'WEBP',quality=88,method=6);nw=buf.getvalue()
back=np.asarray(Image.open(io.BytesIO(nw)).convert('RGB')).astype(np.float32)/255;far=skin<.01;print('살색 칸',int((skin>.5).sum()),'장갑 색',base.round(3).tolist(),'그림',v['byteLength'],'→',len(nw),'다른 자리의 차이(평균, 1/255)',round(float(np.abs(back-a)[far].mean()*255),2))
# 그림이 든 자리만 갈아 끼우고 뒤의 자리들을 민다
parts=sorted(((x.get('byteOffset',0),i) for i,x in enumerate(j['bufferViews']) if x.get('buffer',0)==0),key=lambda t:t[0]);blob=bytearray();pos=[]
ext=lambda x:x.get('extensions',{}).get('EXT_meshopt_compression')
for i,x in enumerate(j['bufferViews']):
    e=ext(x);s=e if e else x
    if e is None and x.get('buffer',0)!=0:continue
    q=nw if i==bv else bin_[s.get('byteOffset',0):s.get('byteOffset',0)+s['byteLength']]
    while len(blob)%4:blob.append(0)
    s['byteOffset']=len(blob);s['byteLength']=len(q);blob+=q
while len(blob)%4:blob.append(0)
j['buffers'][0]['byteLength']=len(blob);h=json.dumps(j,ensure_ascii=False,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(h)+len(blob))+struct.pack('<II',len(h),0x4E4F534A)+h+struct.pack('<II',len(blob),0x004E4942)+bytes(blob));print('크기',len(g),'→',28+len(h)+len(blob))
