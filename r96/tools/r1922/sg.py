"""나누기 실행기(69번): segrun 과 같되, 씨앗으로 나눈 뒤 다각형으로 못박을 자리(FORCE)를 덮어쓴다. FORCE[보기]=[(이름, 다각형[, 이 이름들 위에만]), …] 적은 차례대로"""
import sys,os,time;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4']
from gcut import *
from segrun import art_of
def mask(P,shape):m=np.zeros(shape,np.uint8);cv2.fillPoly(m,[np.round(np.array(P,float)*16).astype(np.int32)],1,cv2.LINE_8,4);return m>0
def _go(q):
    v,P,A,O,z,FO=q;t=time.time();a=art_of(A,v);n,l=split(a,P)
    for f in FO:
        nm,Q=f[0],f[1];
        if nm not in n:n=list(n)+[nm]
        k=mask(Q,l.shape)&(l>=0)
        if len(f)>2 and f[2]:k&=np.isin(l,[n.index(x) for x in f[2] if x in n])
        l=np.where(k,n.index(nm),l)
    l=tidy(l,len(n));np.savez(O+f'/{v}_lab.npz',n=n,l=l);b=np.argwhere(l>=0);y0,x0=b.min(0);y1,x1=b.max(0);c=(max(x0-10,0),max(y0-10,0),x1+10,y1+10);w=c[2]-c[0]
    pp={k:P.get(k) or [([tuple(np.mean(np.array(next(f[1] for f in FO if f[0]==k)),0))],2)] for k in n};s=paint(a,l,O+f'/{v}_seg.jpg',n,parts=pp,crop=c,z=min(z,1800/w));miss=[x for i,x in enumerate(n) if (l==i).sum()<60];return v,O+f'/{v}_seg.jpg',s,round(time.time()-t,1),('조각이 비었음: '+str(miss)) if miss else ''
def run(ALL,FORCE,ART,OUT,z=1.6):
    os.makedirs(OUT,exist_ok=True);from multiprocessing import Pool
    vs=[v for v in sys.argv[1:] if v in ALL] or list(ALL)
    with Pool(min(len(vs),int(os.environ.get('NP','2')))) as p:
        for r in p.imap(_go,[(v,ALL[v],ART,OUT,z,FORCE.get(v,[])) for v in vs]):print(*r)
