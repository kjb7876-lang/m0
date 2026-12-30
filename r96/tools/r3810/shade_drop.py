"""python shade_drop.py: 표(mob-3d-hf-r1410.js)에서 빠진 옛 모델의 그늘을 mob-shade.bin 에서 덜어 낸다. 저장소 맨 위에서 돌린다."""
import struct,json
S=open('r96/client-source/mob-3d-hf-r1410.js').read();F='r96/runtime-text/assets/r2822/mob-shade.bin';b=open(F,'rb').read();h=struct.unpack('<I',b[:4])[0];ix=json.loads(b[4:4+h]);D=b[4+h:];o=0;N={};B=b''
for f,(a,c,g) in ix.items():
    if f"glb:'{f}'" not in S:print('뺌',f);continue
    N[f]=[o,c,g];B+=D[a:a+c];o+=c
j=json.dumps(N,separators=(',',':')).encode();open(F,'wb').write(struct.pack('<I',len(j))+j+B)
