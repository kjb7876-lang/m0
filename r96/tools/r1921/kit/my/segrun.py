"""나누기 실행기. seg.py 에는 씨앗 줄만 적고 끝에 `ALL=dict(S=S,F=F,…)` 와 `if __name__=='__main__':run(ALL,ART,OUT)` 만 둔다."""
import sys,os;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4']
from gcut import *
def art_of(A,v,mn=60):
    a=load(A+v+'.png');al=a[...,3].copy();al[al<24]=0;n,m,st,_=cv2.connectedComponentsWithStats((al>60).astype(np.uint8));z=st[:,4].copy();z[0]=0;k=np.isin(m,np.where(z>=mn)[0]);k=cv2.dilate(k.astype(np.uint8),np.ones((5,5)))>0;a[...,3]=np.where(k,al,0);return a
def _go(q):
    import time
    v,P,A,O,z=q;t=time.time();a=art_of(A,v);n,l=split(a,P);l=tidy(l,len(n));np.savez(O+f'/{v}_lab.npz',n=n,l=l);b=np.argwhere(l>=0);y0,x0=b.min(0);y1,x1=b.max(0);c=(max(x0-10,0),max(y0-10,0),x1+10,y1+10);w=c[2]-c[0]
    s=paint(a,l,O+f'/{v}_seg.jpg',n,parts=P,crop=c,z=min(z,1800/w));miss=[x for i,x in enumerate(n) if (l==i).sum()<60];return v,O+f'/{v}_seg.jpg',s,round(time.time()-t,1),('조각이 비었음: '+str(miss)) if miss else ''
def run(ALL,ART,OUT,z=1.25):
    os.makedirs(OUT,exist_ok=True);from multiprocessing import Pool
    vs=[v for v in sys.argv[1:] if v in ALL] or list(ALL)
    with Pool(min(len(vs),int(os.environ.get('NP','3')))) as p:
        for r in p.imap(_go,[(v,ALL[v],ART,OUT,z) for v in vs]):print(*r)
