"""GLB 의 색 그림만 밝힌다: python texgain.py 넣을.glb 나올.glb 배율 [어두운 끝 들기 0~1]"""
import sys,json,struct,io,numpy as np
from PIL import Image
a,o,g,l=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]) if len(sys.argv)>4 else 0
b=open(a,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[20+n+8:]
out=bytearray();ims={im['bufferView']:im for im in j['images']}
for i,v in enumerate(j['bufferViews']):
    ext=v.get('extensions',{}).get('EXT_meshopt_compression');h=ext or v
    if h.get('buffer',0)!=0:continue
    s=h.get('byteOffset',0);d=B[s:s+h['byteLength']]
    if i in ims:
        im=Image.open(io.BytesIO(d)).convert('RGB');x=np.asarray(im,np.float32)/255;x=1-(1-np.clip(x*g,0,1))*(1) if not l else np.clip(x*g,0,1)**(1-l);q=io.BytesIO();Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).save(q,'WEBP',quality=88,method=6);d=q.getvalue();ims[i]['mimeType']='image/webp';print(im.size)
    while len(out)%8:out.append(0)
    h['byteOffset']=len(out);h['byteLength']=len(d);out+=d
while len(out)%4:out.append(0)
j['buffers'][0]['byteLength']=len(out);t=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();t+=b' '*(-len(t)%4)
open(o,'wb').write(b'glTF'+struct.pack('<II',2,28+len(t)+len(out))+struct.pack('<I',len(t))+b'JSON'+t+struct.pack('<I',len(out))+b'BIN\0'+bytes(out))
