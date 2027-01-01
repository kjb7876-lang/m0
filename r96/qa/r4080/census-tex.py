# census.mjs 가 색을 견줄 수 있게, GLB 안의 바탕 그림을 256x256 날 바이트(RGB)로 풀어 둔다. 쓰기: python3 census-tex.py 자산폴더 나올폴더 [이름 정규식]
import sys,os,json,struct,io,re
from PIL import Image
A,O,F=sys.argv[1],sys.argv[2],re.compile(sys.argv[3] if len(sys.argv)>3 else '.');os.makedirs(O,exist_ok=True);n=bad=0
for d,_,fs in os.walk(A):
    for f in fs:
        p=os.path.join(d,f);r=os.path.relpath(p,A)
        if not f.endswith('.glb') or not F.search(r):continue
        b=open(p,'rb').read();k=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+k]);B=b[20+k+8:];out={}
        for mi,m in enumerate(j.get('materials',[])):
            pb=m.get('pbrMetallicRoughness',{});t=pb.get('baseColorTexture');fac=pb.get('baseColorFactor',[1,1,1,1])
            if t is None:t=m.get('emissiveTexture')
            if t is None:continue
            tx=j['textures'][t['index']];s=tx.get('source',tx.get('extensions',{}).get('EXT_texture_webp',{}).get('source'))
            try:
                im=j['images'][s];v=j['bufferViews'][im['bufferView']];o=v.get('byteOffset',0);I=Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB').resize((256,256),Image.BILINEAR)
                fn=r.replace('/','__')+'.%d.rgb'%mi;open(os.path.join(O,fn),'wb').write(I.tobytes());n+=1
            except Exception as e:bad+=1;print(r,mi,str(e)[:80])
print('그림',n,'못 푼 것',bad)
