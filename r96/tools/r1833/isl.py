from paths33 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
src=open(HERE9+'/root.py').read();i=src.index("def lift(im");exec(src[:i])
for n,p in sorted(D.items()):
    a=p['im'][...,3].astype(np.float32);s=scale(n) if n[:3]!='crL' else .8;b=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)>95;k,L=cv2.connectedComponents(b.astype(np.uint8),connectivity=8);t=np.bincount(L.ravel());t[0]=0
    q=[(int(t[j]),[int(z/s+o) for z,o in zip(np.argwhere(L==j).mean(0)[::-1],(p['x0'],p['y0']))]) for j in np.argsort(-t)[1:] if t[j]>1]
    if q:print(n,int(t.max()),q[:6])
