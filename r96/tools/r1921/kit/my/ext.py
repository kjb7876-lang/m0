"""원화 조각 자동 다듬기 — 겹침 순서만 적으면 관절 속이 저절로 메워진다.
한 조각이 다른 조각 밑으로 들어가는 자리는, 위에 덮인 조각의 번호 그림 안쪽으로 d 칸을 이어 같은 원화 결로 채운다. 덮은 조각이 움직여도 틈이 생기지 않는다.
보스마다 적는 것: PX(원화마다 1m 의 칸 수), ORDER(원화마다 앞→뒤 순서), OPT(조각마다 볼록함·잇는 길이), EDIT(어긋난 조각만)"""
import sys,os;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4']
from piece import *
import hashlib,pickle,time
cv2.setNumThreads(1)
class Ext:
    def __init__(s,SG,OUT,PX,ORDER,OPT,EDIT=None,base=None,skip=(),tag='e3'):
        s.SG=SG;s.OUT=OUT;s.PX=PX;s.OR=ORDER;s.OPT=OPT;s.EDIT=EDIT or {};s.base=base or {};s.skip=set(skip);s.tag=tag;s.P={};s.L={};os.makedirs(OUT+'/cache',exist_ok=True)
    def pic(s,v):
        if v not in s.P:s.P[v]=s.SG.art(v)
        return s.P[v]
    def lab(s,v):
        if v not in s.L:z=np.load(s.OUT+f'/{v}_lab.npz');s.L[v]=([str(x) for x in z['n']],z['l'])
        return s.L[v]
    def own(s,v,n):
        a,l=s.lab(v);return l==a.index(n)
    def names(s,v):return [n for n in s.lab(v)[0] if n in s.OR[v] and f'{n}_{v}' not in s.skip]
    def region(s,v,n,d,over=None,op=5):
        """n 을 덮은 조각들 안쪽으로 d 칸까지 이은 자리"""
        O=s.OR[v];a,l=s.lab(v);up=[a.index(q) for q in (O[:O.index(n)] if over is None else over) if q in a];own=l==a.index(n);z=np.isin(l,up)&(edt(~own)<=d)
        if not z.any():return []
        z=z|(own&(edt(own)<=6));z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(op,op)));z=cv2.GaussianBlur(z.astype(np.float32),(0,0),2.)>.5;c,_=cv2.findContours(z.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        return [[tuple(map(float,q[0])) for q in k[::7]] for k in c if len(k)>42]
    def opt(s,v,n):
        o=dict(R=46,D=.06,d=34,dark=.6,open=1,q=1,inner=1,sat0=1.,desat=.06);o.update(s.base);o.update(s.OPT.get(n,{}));o.update(s.OPT.get((v,n),{}));o.update(s.EDIT.get((v,n),{}));return o
    def get(s,v,n):
        k=s.PX[v]/300.;o=s.opt(v,n);a=s.pic(v);own=s.own(v,n);d=o.pop('d')*k;over=o.pop('over',None);op=o.pop('op',5);U=s.region(v,n,d,over,op) if d>0 else [];U+=[list(map(tuple,P)) for P in o.pop('under',())];lk=o.pop('like',None);g=o.pop('gain',None);cut=o.pop('cut',());sole=o.pop('sole',0);take=o.pop('take',());o['R']=o['R']*k;o.setdefault('fade',24*k+6)
        for q in take:own=own|s.own(v,q)
        for P in cut:own=own&(poly(P,own.shape)<.5)
        if lk:
            q=lambda x,m:cv2.cvtColor(np.clip(x[m][:,:3],0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(np.float32);A,Bq=q(a,own),q(s.pic(lk[0]),s.own(*lk));ink=lambda z:z[z[:,0]>30];m0,s0,m1,s1=ink(A).mean(0),ink(A).std(0),ink(Bq).mean(0),ink(Bq).std(0);w=np.clip((A[:,:1]-12)/24,0,1);N=(A-m0)*np.clip(s1/np.maximum(s0,1),.7,1.7)+m1;N=A*(1-w)+N*w;a=a.copy();a[own,:3]=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0]
        if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
        if sole:   # 원화 발바닥이 자로 자른 듯 평평하다: 양 끝 모서리를 둥글게 깎고 가운데를 살짝 내려 그린다
            ys,xs=np.where(own);yb=np.percentile(ys,99.7);m=ys>yb-9*k;x0,x1=xs[m].min(),xs[m].max();X9=np.arange(own.shape[1]);u=np.clip((X9-x0)/max(x1-x0,1),0,1);g=(4*u*(1-u))**.5;E9=yb+(sole*k)*g-17*k*(1-g)**1.5;Y9=np.arange(own.shape[0])[:,None];own=own&((Y9<=E9[None])|(Y9<yb-22*k));t=np.linspace(.03,.97,25);xx=x0+(x1-x0)*t
            U=U+[[(xx[0],E9[int(xx[0])]-9*k)]+[(x,E9[int(x)]) for x in xx]+[(xx[-1],E9[int(xx[-1])]-9*k)]]
        # 조각 둘레만 잘라서 셈한다(결 메우기가 그림 전체를 훑지 않게): 값은 같고 열 배쯤 빠르다
        ys,xs=np.where(own);B=[xs.min(),ys.min(),xs.max(),ys.max()]
        for P in U+list(o.get('add',()))+list(o.get('fillp',())):q=np.array(P,float);B=[min(B[0],q[:,0].min()),min(B[1],q[:,1].min()),max(B[2],q[:,0].max()),max(B[3],q[:,1].max())]
        if o.get('qsrc'):
            for P in o['qsrc']:q=np.array(P,float);B=[min(B[0],q[:,0].min()),min(B[1],q[:,1].min()),max(B[2],q[:,0].max()),max(B[3],q[:,1].max())]
        g9=24;H,W=own.shape;x0,y0=max(int(B[0])-g9,0),max(int(B[1])-g9,0);x1,y1=min(int(B[2])+g9,W),min(int(B[3])+g9,H);sh=lambda L:[[(x-x0,y-y0) for x,y in P] for P in L]
        for q in ('add','fillp','qsrc','drop','seam','keep'):
            if o.get(q):o[q]=sh(o[q])
        if o.get('caps'):o['caps']=[(x-x0,y-y0,r) for x,y,r in o['caps']]
        p=make(a[y0:y1,x0:x1],own[y0:y1,x0:x1],PX=s.PX[v],name=f'{n}_{v}',under=sh(U),**o);p['x0']+=x0;p['y0']+=y0
        if not o.get('keep'):   # 덮은 조각들 사이로 조금씩 새어 나온 외딴 부스러기는 버린다
            A=p['im'][...,3]>60;c,m,st,_=cv2.connectedComponentsWithStats(A.astype(np.uint8),connectivity=8)
            if c>2:z=st[1:,4];w=np.array([0]+[1 if z[i]>=max(z)*.16 else 0 for i in range(len(z))]);p['im'][...,3]=np.where((w[m]>0)|~A,p['im'][...,3],0)*np.where(w[m]>0,1,cv2.dilate((w[m]>0).astype(np.uint8),np.ones((5,5),np.uint8)))
        return p
    def one(s,q):
        v,n=q;f0=s.OUT+f'/{v}_lab.npz';st=os.stat(f0);h=hashlib.md5(repr((s.tag,v,n,sorted((str(a),repr(b)) for a,b in s.opt(v,n).items()),s.PX[v],s.OR[v],s.SG.ALL[v],hashlib.md5(open(f0,'rb').read()).hexdigest(),os.path.getsize(s.SG.A+v+'.png'),os.path.getmtime(s.SG.A+v+'.png'))).encode()).hexdigest();f=s.OUT+f'/cache/{n}_{v}_{h[:12]}.pkl'
        if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
        p=s.get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
    def all(s,vs=None):
        from multiprocessing import Pool
        global _X;_X=s;Q=[(v,n) for v in (vs or s.OR) for n in s.names(v)]
        with Pool(int(os.environ.get('NP','4'))) as p:return dict(p.imap(_go,Q,chunksize=1))
def _go(q):return _X.one(q)
