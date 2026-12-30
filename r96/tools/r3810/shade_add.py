"""python shade_add.py <glb 이름(확장자 없이)[=세기]> …: 새로 지은 모델의 굴곡 그늘을 mob-shade.bin 에 더한다(있으면 갈아 끼운다). 저장소 맨 위에서, sync 로 runtime-text 의 표가 맞은 뒤에 돌린다.
원화에 잔주름 그늘이 이미 그려져 있으니 세기는 옅게(기본 .26) — 겨드랑이·자락 밑처럼 큰 덩어리의 그늘만 보탠다."""
import sys,os,json,struct,subprocess,tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
sys.path.insert(0,'r96/tools/r2793')
from ao import shade
F='r96/runtime-text/assets/r2822/mob-shade.bin'
def one(a):
    d,m,k=a;n=m['c'];b=open(f"{d}/{m['id']}.bin",'rb').read();P=np.frombuffer(b,'<f4',n*3).reshape(-1,3);N=np.frombuffer(b,'<f4',n*3,n*12).reshape(-1,3);T=np.frombuffer(b,'<u4',m['t'],n*24).reshape(-1,3).astype(int)
    P=P*(1.75/np.ptp(P[:,1]));N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6);s=np.round(shade(P,N,T,k)*255).astype(np.uint8);return m['f'],s
if __name__=='__main__':
    want=dict((x.split('=')+['.26'])[:2] for x in sys.argv[1:]);d=tempfile.mkdtemp();subprocess.run(['node','r96/tools/r2793/shade-dump.cjs',d],check=True,stdout=subprocess.DEVNULL)
    L=[m for m in json.load(open(d+'/list.json')) if m['id'] in want];assert len(L)==len(want),[m['id'] for m in L]
    with ProcessPoolExecutor(2) as ex:R=list(ex.map(one,[(d,m,float(want[m['id']])) for m in L]))
    b=open(F,'rb').read();h=struct.unpack('<I',b[:4])[0];ix=json.loads(b[4:4+h]);D=b[4+h:];M={f:(D[o:o+c],g) for f,(o,c,g) in ix.items()}
    for f,s in R:M[f]=(s.tobytes(),1.12);print(f,len(s),np.round(np.quantile(s/255,[.05,.25,.5,.98]),2))
    N={};B=b''
    for f,(s,g) in M.items():N[f]=[len(B),len(s),g];B+=s
    j=json.dumps(N,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(F,'wb').write(struct.pack('<I',len(j))+j+B);print(len(N),'모델')
