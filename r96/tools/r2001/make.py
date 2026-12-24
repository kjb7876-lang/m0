"""몹 하나 짓기: python make.py <몹 모듈> [--static]   → $OUT/<몹>/raw.glb. SAT·CON 은 게임 화면에서 2D 와 재서 맞춘 채도·명암"""
import sys,os,importlib,time;HERE=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[HERE,HERE+'/mobs']
from hull import *;import moves
nm=sys.argv[1];t0=time.time();m=importlib.import_module(nm);OUT=os.environ.get('OUT','/tmp/w/o')+'/'+nm;os.makedirs(OUT,exist_ok=True)
P,N,F=m.M.mesh();img,D=atlas(m.M,getattr(m,'SIZE',(1024,1024)));Image.fromarray(img).save(OUT+'/atlas.png');img=untone(img)
SAT,CON,MID,GAIN=(tuple(getattr(m,'TONE',(1.,1.,88.)))+(1.,))[:4];GAIN=float(os.environ.get('GAIN',GAIN));SAT=float(os.environ.get('SAT',SAT));CON=float(os.environ.get('CON',CON));MID=float(os.environ.get('MID',MID))
g=img.astype(np.float32);l=(g@np.array([.3,.59,.11],np.float32))[...,None];g=l+(g-l)*SAT;l=g.mean(2,keepdims=True);g=g*((np.clip(((l-MID)*CON+MID)*GAIN,3,250))/(l+1e-3));q=g.mean(2,keepdims=True);g=q+(g-q)*np.clip(q/22,0,1)
if hasattr(m,'hot'):k=m.hot(img.astype(np.float32))[...,None];g=g*(1-k)+img*k
img=np.clip(g,0,255).astype(np.uint8);clips=None
if '--static' not in sys.argv:
    W=[q for p in m.M.parts for q in p['W']];WM=moves.wmat(m.R,W);clips=m.clips(P,WM)
    for n,(t,o) in clips.items():
        lo=[moves.skin(m.R,(t,o),i,P,WM)[:,1].min() for i in range(0,len(t),2)];print(n.ljust(7),'길이',round(float(t[-1]),2),'바닥',round(min(lo),3),'~',round(max(lo),3),end=' | ')
    print()
    Ed=np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),axis=1),axis=0);tg=np.concatenate([[p['tag']]*len(p['P']) for p in m.M.parts])[Ed[:,0]]
    ln=lambda Q:np.linalg.norm(Q[Ed[:,0]]-Q[Ed[:,1]],axis=1);L0=ln(P);Hh=np.ptp(P,axis=0).max()   # 늘어남(R1339 기준: slab ≤ .6 %, p99.9 ≤ .05)
    for n,(t,o) in clips.items():
        T=len(t)-1;T=T//2 if n=='Death' else T;d=[];sl=[]
        for s in range(8):L=ln(moves.skin(m.R,(t,o),int(round(T*s/7)),P,WM));e=(L-L0)/Hh;d.append(e);sl.append((e>.01)&(L>2*L0))
        d=np.array(d);sl=np.array(sl);q=np.quantile(d,.999);bad=(d>.02).any(0)|sl.any(0);u,c=np.unique(tg[bad],return_counts=True);print(n.ljust(7),'slab%',round(100*sl.mean(),2),'p99.9',round(float(q),3),dict(zip(u.tolist(),c.tolist())),end=' | ')
    print()
print(write_glb(OUT+'/raw.glb',m.R,m.M,P,N,F,img,clips),'삼각형',len(F),'화소/m',round(D),'초',round(time.time()-t0,1),'키',round(float(np.ptp(P[:,1])),2),'너비',round(float(np.ptp(P[:,0])),2),'앞뒤',round(float(np.ptp(P[:,2])),2),'아래',round(float(P[:,1].min()),2))
