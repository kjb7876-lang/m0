"""이미 지은 몹 모델 모두에 굴곡 그늘(R2822): python shade-all.py <shade-dump 자리> <나갈 .bin>
모델 파일은 그대로 두고, 점마다 한 바이트의 그늘만 한 파일에 모은다. 앞머리 = 길이(4바이트) + JSON {모델:[시작, 점 수, 밝기 되돌림]}"""
import json,struct,sys,os
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ao import shade
D,OUT=sys.argv[1:3]
KEEP={'눈가린 신도','쓰러진 수호병','얼굴 없는 학생',   # 사용자가 지금 모델 그대로 두라고 한 몹(12-27)
      '거미줄에 묶인 수호병'}   # 원래 검은 다리가 더 묻힌다(심사 권고)
def one(m):
    n=m['c'];b=open(f"{D}/{m['id']}.bin",'rb').read();P=np.frombuffer(b,'<f4',n*3).reshape(-1,3)*.85;N=np.frombuffer(b,'<f4',n*3,n*12).reshape(-1,3);F=np.frombuffer(b,'<u4',m['t'],n*24).reshape(-1,3).astype(int)
    N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6);g=np.asarray(Image.open(f"{D}/{m['id']}.webp").convert('L').resize((256,256)),float);l=float(np.median(g[g>12])) if (g>12).any() else 60.
    k=float(np.interp(l,[35,105],[.28,.66]));s=shade(P,N,F,k)
    h=float(np.quantile(g[g>12],.95)) if (g>12).any() else 200.   # 밝은 데가 이미 밝은 몹은 그대로, 어두운 몹만 조금 되돌려 밝힌다(흰 데가 날아가지 않게)
    return m['f'],np.round(s*255).astype(np.uint8),round(1+.16*float(np.clip((205-h)/85,0,1)),3),round(l),round(k,2)
if __name__=='__main__':
    L=[m for m in json.load(open(D+'/list.json')) if m.get('n') not in KEEP]
    with ProcessPoolExecutor(4) as ex:R=list(ex.map(one,L,chunksize=4))
    ix={};b=b''
    for f,s,g,l,k in R:ix[f]=[len(b),len(s),g];b+=s.tobytes()
    j=json.dumps(ix,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(OUT,'wb').write(struct.pack('<I',len(j))+j+b);G=[r[2] for r in R];print(len(R),'모델',len(b)+len(j)+4,'바이트, 밝기 되돌림',min(G),np.median(G),max(G))
