"""보스 하나의 표(뼈·사슬·깊이·무게)만 받아 카드 인형을 짓는다. 조각은 ext.py, 동작은 보스마다 boss_mo.py.
B=Boss(폴더, JV, D, PAR, JB, CHN) → B.pack(scale) → B.suit(보기, Z, W …) → B.save(MO, 사슬 성질 …)"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4']
from card import *
from cmo import Kin
import pickle,os,io,time,json
r4=lambda a:[round(float(x),4) for x in a]
def lift(im,g=.90,top=1.4,warm=None,fn=None):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);c=c*k[...,None]
    if fn:c=fn(c)
    o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
class Boss:
    def __init__(s,OUT,JV,D,PAR,JB,CHN,rest='S',atlas=(2048,2048),extra=(),alias={}):
        s.OUT=OUT;s.JV=dict(JV);s.D=dict(D);s.t0=time.time();s.PAR=PAR;s.CHN=CHN;s.JB=JB
        s.VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()}
        for a,b in alias.items():s.VW[a]=s.VW[b];s.JV[a]=JV[b]
        s.at=Atlas(*atlas,3);s.C=C=Card(s.VW,s.at,rest);s.R=C.R;s.SLOT={v:i+1 for i,v in enumerate(JV)};s.VIS={v:[i] for v,i in s.SLOT.items()};s.rest=rest
        s.R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt[rest]['root']=(np.zeros(2),np.array([0,.2]));b0=JB(JV[rest])
        for n,p in PAR.items():C.bone(n,*b0[n],p)
        for n,(p,k) in CHN.items():C.chain(n,JV[rest][n],p,seg=k)
        for v,j in JV.items():
            if v==rest:continue
            C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));o=JB(j);o.update({n:j[n] for n in CHN if n in j});C.paint(v,**{n:o[n] for n in (*PAR,*CHN) if n in o})
        for a,b in alias.items():C.pt[a]=dict(C.pt[b])
    def pack(s,scale,feathers={},lift=lift,**k):
        s.FE=feathers
        for n,(c,m,h) in feathers.items():s.at.put(n,c.astype(np.uint8),m)
        def used(m):   # 선반 쌓기 셈만 먼저 해서 2048 안에 드는 가장 큰 배율을 고른다
            S=[(max(4,round(p['im'].shape[0]*scale(n)*m)),max(4,round(p['im'].shape[1]*scale(n)*m))) for n,p in s.D.items()]+[c.shape[:2] for c,_,_ in feathers.values()];x=y=sh=0;q=s.at.pad
            for h,w in sorted(S,key=lambda i:-i[0]):
                if x+w+2*q>s.at.W:x=0;y+=sh;sh=0
                x+=w+2*q;sh=max(sh,h+2*q)
            return y+sh
        m=1.
        while used(m)>s.at.H-4:m*=.985
        s.fit=m;print('그림 배율',round(m,3));s.C.put(s.D,lambda n:scale(n)*m);s.at.pack();H=int(math.ceil((s.at.used+4)/64)*64);s.at.im=s.at.im[:H];s.at.H=H;s.at.im=lift(s.at.im,**k);print('그림판',s.at.W,s.at.H)
        if H>2048:raise SystemExit('그림판이 2048 을 넘음: scale 을 줄일 것')
    def P(s,n,v,z,W,src=None,mir=False,cx=None,name=None,gs=20,**k):
        """조각 n 을 v 묶음에. src 다른 원화에서 빌림, mir 좌우 거울(몸 가운데 cx 로 접음)"""
        sv=src or v;q=f'{n}_{sv}'
        if q not in s.D:return False
        o=dict(gs=gs*s.JV[sv]['PX']/300+2,name=name or f'{n}_{v}')
        if mir:p=s.D[q];c=s.JV[sv]['cx'] if cx is None else cx;o.update(flip=True,off=(2*c-2*p['x0']-p['im'].shape[1],0))
        o.update(k)
        if sv!=v and isinstance(W,dict) and len(W)==1:   # 빌린 조각: 깊이만큼 올려 둔 몫(눈높이 18도)이 뼈가 도는 각도에 끌려가지 않게 미리 되돌린다
            b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(s.C.mat(sv,b)[0]-s.C.mat(v,b)[0])@L-L;w=s.VW[sv];f=o.get('off',(0,0));o['off']=(f[0]+d[0]*w.PX,f[1]-d[1]*w.PY)
        s.C.plate(q,sv,s.SLOT[v],z,W,**o);return True
    def suit(s,v,Z,W,skip=(),src={},tint={},opt={}):
        """한 원화의 몸 한 벌. Z {조각:깊이}, W {조각:(무게, 덧붙일 설정)}"""
        for n,z in Z.items():
            if n in skip:continue
            w=W[n];w,k=w if isinstance(w,tuple) else (w,{});k=dict(k);k.update(opt.get(n,{}));w=w(s.C) if callable(w) else w
            if n in tint:k['tint']=tint[n]
            s.P(n,v,z,w,src=src.get(n),**k)
    def info(s):print('꼭짓점',s.C.M.n,'면',sum(len(f) for f in s.C.M.F),'뼈',len(s.R.order),round(time.time()-s.t0,1),'초')
    def save(s,MO,CH,X=None,wings=(),painted=False,kick=(),keep='^(hips|th|sh|ft)',wind=None,reach=(),ti=.72):
        C=s.C;R=s.R;s.info();os.makedirs(s.OUT+'/out',exist_ok=True)
        for t in C.M.TI:t[:,:3]=np.clip(t[:,:3]*ti,0,1)
        P9,N,U,T,W,F=C.M.arrays();C.M.SET=np.concatenate(C.M.slot);C.M.GLOW=np.zeros(len(P9));json.dump(C.M.tag,open(s.OUT+'/tags.json','w'));K=Kin(C,list(wings),painted=painted);clips,meta=MO.all_clips(K,s.VIS);print('동작',len(clips),round(time.time()-s.t0,1),'초')
        ch=[dict(b=C.pc[n],**q) for n,q in CH]
        E=dict(clips=meta,chains=ch,tails={n:r4(R.T[n]-R.J[n]) for c in ch for n in c['b']},rings=[dict(c=[0,1,2],k=.4,max=1.3,min=.5,open=1)] if len(ch)>2 else [],cols=[],
            kick={n:[0,q,0,w,z] for n,q,w,z in kick},card=dict(rest={v:C.rests(v,ch) for v in s.VIS},keep=keep,aim=.42,wind=wind or dict(idle=.6,walk=1.1,death=.15,burst=1.7)),paint=dict(puppet=1,card=1),
            feathers=[[*r4([*s.at.uv(n,0.,0.),*s.at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in s.FE.items()],reach={n:r4(R.T[n]-R.J[n]) for n in reach});E.update(X or {})
        b=io.BytesIO();Image.fromarray(s.at.im).save(b,'PNG',compress_level=1);Image.fromarray(s.at.im).save(s.OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(s.OUT+'/rig.pkl','wb'))
        print(glb(s.OUT+'/out/root.glb',R,C.M,b.getvalue(),clips,E),round(time.time()-s.t0,1),'초')
def chip(D,n,box=None,z=1.,h=.4,grow=.12):
    """조각 하나를 튀는 부스러기 그림으로"""
    p=D[n];a=p['im'].astype(np.float32).copy()
    if box:x0,y0,x1,y1=box;a=a[max(0,y0-p['y0']):y1-p['y0'],max(0,x0-p['x0']):x1-p['x0']].copy()
    a[...,:3]*=a[...,3:]/255;a=cv2.resize(a,None,fx=z,fy=z,interpolation=cv2.INTER_AREA if z<1 else cv2.INTER_CUBIC);A=np.clip(a[...,3]/255,0,1);return np.clip(a[...,:3]/np.maximum(A[...,None],.02),0,255),A,h
