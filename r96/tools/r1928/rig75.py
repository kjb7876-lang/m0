"""rig.py 의 Boss 에 세 가지(72번에서 가져옴)를 더한다: 또렷한 원본(hi)을 그림판에 싣기, 묶음 바꿔 끼우기 대신 크기 0 으로 숨기는 뼈(grow), 스스로 빛나는 조각(glow)"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b75']
from rig import *
class Boss75(Boss):
    def pack(s,scale,feathers={},lift=lift,**k):
        D0=s.D;put0=s.at.put
        def put(n,rgb,al):
            p=D0.get(n)
            if p is not None and 'hi' in p:
                h,w=rgb.shape[:2];a=p['hi'].copy();a[...,:3]*=a[...,3:]/255;a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA if h<a.shape[0] else cv2.INTER_CUBIC);a[...,:3]/=np.maximum(a[...,3:]/255,1e-3);a=np.clip(a,0,255);rgb,al=a[...,:3].astype(np.uint8),a[...,3]/255.
            return put0(n,rgb,al)
        s.at.put=put;super().pack(scale,feathers,lift=lift,**k);s.at.put=put0
    def save(s,MO,CH,X=None,wings=(),painted=False,kick=(),keep='^(hips|th|sh|ft)',wind=None,reach=(),ti=.72,grow=(),glow={}):
        C=s.C;R=s.R;s.info();os.makedirs(s.OUT+'/out',exist_ok=True)
        for t in C.M.TI:t[:,:3]=np.clip(t[:,:3]*ti,0,1)
        P9,N,U,T,W,F=C.M.arrays();C.M.SET=np.concatenate(C.M.slot);G=np.zeros(len(P9))
        for nm,i0,i1 in C.M.tag:
            for q,g in glow.items():
                if nm.startswith(q):G[i0:i1]=g
        C.M.GLOW=G;json.dump(C.M.tag,open(s.OUT+'/tags.json','w'));K=MO.kin(C) if hasattr(MO,'kin') else Kin(C,list(wings),painted=painted);clips,meta=MO.all_clips(K,s.VIS);print('동작',len(clips),round(time.time()-s.t0,1),'초')
        ch=[dict(b=C.pc[n],**q) for n,q in CH]
        E=dict(clips=meta,chains=ch,tails={n:r4(R.T[n]-R.J[n]) for c in ch for n in c['b']},rings=[dict(c=[0,1,2],k=.4,max=1.3,min=.5,open=1)] if len(ch)>2 else [],cols=[],
            kick={n:[0,q,0,w,z] for n,q,w,z in kick},card=dict(rest={v:C.rests(v,ch) for v in s.VIS},keep=keep,aim=.42,wind=wind or dict(idle=.6,walk=1.1,death=.15,burst=1.7),grow=list(grow)),paint=dict(puppet=1,card=1),
            feathers=[[*r4([*s.at.uv(n,0.,0.),*s.at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in s.FE.items()],reach={n:r4(R.T[n]-R.J[n]) for n in reach});E.update(X or {})
        b=io.BytesIO();Image.fromarray(s.at.im).save(b,'PNG',compress_level=1);Image.fromarray(s.at.im).save(s.OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(s.OUT+'/rig.pkl','wb'))
        print(glb(s.OUT+'/out/root.glb',R,C.M,b.getvalue(),clips,E),round(time.time()-s.t0,1),'초')
