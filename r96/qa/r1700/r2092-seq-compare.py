# R2092 r2092-seq.mjs 가 남긴 두 기록을 화면마다 견준다: (가 쪽 화면, 나 쪽 화면, 시각 차이, 영웅 자리 차이, 다른 픽셀 %, 가장 큰 차이)
import json,os,sys,numpy as np
OUT=os.environ.get('OUT','/tmp/sq')
for a,b in [p.split(',') for p in sys.argv[1:]]:
    A,B=(json.load(open(f'{OUT}/sq.{k}.json')) for k in (a,b));o=[]
    for i,(p,q) in enumerate(zip(A,B)):
        f=lambda k:np.frombuffer(open(f'{OUT}/sq.{k}.{i}','rb').read(),np.uint8).reshape(p['H'],p['W'],4)[:,:,:3].astype(int)
        d=np.abs(f(a)-f(b)).max(2);o.append((p['part'],q['part'],round(abs(p['t']-q['t']),4),round(abs(p['x']-q['x']),4),round(float((d>6).mean()*100),3),int(d.max())))
    print(a,b,o)
