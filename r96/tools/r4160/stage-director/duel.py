"""심장빛 무대감독의 네 공격(R4462). 몸짓은 줄에 매달린 인형: 먼저 지휘봉처럼 가리키고, 사슬에 매단 심장등이 그 줄을 따라 날아간다
chop 커튼콜 내리찍기 · sweep 등불 하나를 바닥에 끌었다 크게 휘돌리기 · twin 한 팔로 가리킨 채 등불을 길게 던지기 · crush 막 속으로 움츠렸다 줄에 끌려 떠올라 두 등불을 내리꽂기
  python3 duel.py 나갈.json : 조각·뼈대는 /tmp/b2/23 것 그대로 쓰고 동작만 굽는다"""
import sys,json,os,math;sys.path[:0]=['/tmp/b2/lib','/tmp/b2/23']
import importlib.util
from eng import *
import numpy as np
S_=math.sin
def main(out):
    c=conf(23);D=pieces(c);b=Build(c);import types
    M=types.ModuleType('mo23');M.__file__=c.DIR+'/mo.py';t=open(M.__file__).read()
    # 길게 던질 때: 사슬이 토막을 다 편 길이를 넘으면 토막 사이를 고르게 벌리고 그만큼 토막을 키워 끊겨 보이지 않게 한다
    for a,b_ in (('z=min(i*LK*.985,max(0.,tot-LK))','z=min(i*max(LK*.985,(tot-LK)/(NS-1)),max(0.,tot-LK))'),('if np.abs(sc-1).max()>.004:','st9=np.maximum(1.,(Lk*1.03-LK)/(NS-1)/(LK*.985))\n        if np.abs(sc-1).max()>.004 or st9.max()>1.01:'),("z=sc[k] if nm=='ln' else 1+(sc[k]-1)*(.75-.12*int(nm[1]))","z=sc[k] if nm=='ln' else max(st9[k],1+(sc[k]-1)*(.75-.12*int(nm[1])))")):
        assert t.count(a)==1,a;t=t.replace(a,b_)
    exec(compile(t,M.__file__,'exec'),M.__dict__)
    M.rig(b);b.art(D,M.scale,M.LIFT,M.SAT);b.suits(getattr(M,'SKIP',()));M.plates(b)
    from cmo import Kin
    K=Kin(b.C,[],painted=True);R=M.Pup(K);bends=M.bends;C={};X={};only=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None
    T=55/30;HIT=26/30;n9=(0,'n',None);F3=lambda t:round(t*30)/30
    from acts_own import swing_of,thin
    M.swing=swing_of(M)
    def fl(L,k=1.,v='S'):
        if v=='S':return bends(rA=[(t,a*k) for t,a,o in L],rC=[(t,a*k*.9+o) for t,a,o in L],c0=[(t,a*.55*k-o*.6) for t,a,o in L],c1=[(t,a*.35*k) for t,a,o in L],c2=[(t,a*.55*k+o*.6) for t,a,o in L])
        return bends(rA=[(t,a*k-o) for t,a,o in L],rC=[(t,a*k+o) for t,a,o in L],c0=[(t,a*.4*k-o*.6) for t,a,o in L],c1=[(t,a*.3*k) for t,a,o in L],c2=[(t,a*.4*k+o*.6) for t,a,o in L])
    def put(n,T,segs,L,ar,ln,bd,ex=None,**m):
        if only and n not in only:return
        kw={k:m.pop(k) for k in('fk','sw','who','frm') if k in m};c_,x=M.make9(R,T,segs,M.poses(R,L,ex,lag=m.pop('lag',.6)),arms=ar,ln=ln,bend=bd,**kw,**m);x['grow']={k:thin(v) for k,v in x['grow'].items()};C[n]=c_;X[n]=x
    def shiver(*W):      # 줄이 팽팽할 때의 떨림
        def fn(t,st,i):
            k=sum(q[4]*bump(t,*q[:4]) for q in W)
            if k:st['hips'][0]+=.004*k*S_(t*78);st['chest'][0]+=math.radians(.6*k)*S_(t*66+2);st['head'][0]+=math.radians(1.1*k)*S_(t*71)
        return fn
    from own import bump
    kw=dict(snap=.74,hit=HIT)
    exec(open(os.path.dirname(os.path.abspath(__file__))+'/duel_moves.py').read(),dict(globals(),**locals()))
    # 게임은 치기 한두 장면 앞에서 .7667 칸까지 미리 감는다: 그 칸을 당긴 자세에 가깝게 눌러 둔다
    for n,(t,tr) in C.items():
        if n.startswith('crush') or 22 in X[n]['cut']:continue
        for k,(p,q) in tr.items():
            if p is not None:p[23]=p[22]*.86+p[23]*.14
            a,b_=q[22],q[23] if q[22]@q[23]>=0 else -q[23];z=a*.86+b_*.14;q[23]=z/np.linalg.norm(z)*(1 if q[24]@z>=0 else -1)
    # 앞모습: 머리 뒤의 무대 고리는 가슴이 아니라 머리를 따라간다(몸을 숙여 치면 고리만 위에 남아 머리와 떨어져 보였다)
    qm=lambda a,b_:np.stack([a[:,3]*b_[:,0]+a[:,0]*b_[:,3]+a[:,1]*b_[:,2]-a[:,2]*b_[:,1],a[:,3]*b_[:,1]-a[:,0]*b_[:,2]+a[:,1]*b_[:,3]+a[:,2]*b_[:,0],a[:,3]*b_[:,2]+a[:,0]*b_[:,1]-a[:,1]*b_[:,0]+a[:,2]*b_[:,3],a[:,3]*b_[:,3]-a[:,0]*b_[:,0]-a[:,1]*b_[:,1]-a[:,2]*b_[:,2]],1)
    def rv(q,v):u=q[:,:3];v=np.broadcast_to(v,u.shape);t_=2*np.cross(u,v);return v+q[:,3:]*t_+np.cross(u,t_)
    off=lambda k:K.R.J[k]-K.R.J[K.R.P[k]]
    for n,(t,tr) in C.items():
        if not n.endswith('F') or 'frm' not in tr:continue
        m_=len(t);g9_=lambda k:(tr[k][0] if k in tr and tr[k][0] is not None else np.tile(off(k),(m_,1)),tr[k][1] if k in tr else np.tile([0,0,0,1.],(m_,1)))
        (pn,qn),(ph,qh),(pf,qf)=g9_('neck'),g9_('head'),g9_('frm');h=pn+rv(qn,ph);qt=qm(qn,qh);r0=off('frm')-off('neck')-off('head');w=h+rv(qt,r0);tr['frm']=(w+.4*(pf-off('frm')),qm(qt,qf))
    # 팔만 바꿔 끼우는 때도 잔상이 깔리게 이름을 번갈아 적는다
    for x in X.values():
        w=x['vis']
        for i in range(1,len(w)):
            if w[i][2]==w[i-1][2]:w[i]=[*w[i][:2],w[i][2]+'~']
    def join(J,A,B):
        if A not in C or B not in C:return
        (ta,ra),(tb,rb)=C.pop(A),C.pop(B);na,nb=len(ta),len(tb);tr={}
        for k in {*ra,*rb}:
            r0=K.R.J[k]-K.R.J[K.R.P[k]];g=lambda r,n:(r[k][0] if k in r and r[k][0] is not None else np.tile(r0,(n,1)),r[k][1] if k in r else np.tile([0,0,0,1.],(n,1)));pa,qa=g(ra,na);pb,qb=g(rb,nb);qb=-qb if qa[-1]@qb[0]<0 else qb;tr[k]=(np.vstack([pa,pb]),np.vstack([qa,qb]))
        C[J]=(np.arange(na+nb)/30,tr);a,b_=X[A],X[B];d=na/30
        X[J]=dict(cut=[*a['cut'],na-1,*[q+na for q in b_['cut']]],vis=[*a['vis'],*[[round(max((na-.75)/30,q[0]+d),4),*q[1:]] for q in b_['vis']]],pin=[round(a[k],4) for k in('snap','hit')]+[round(b_[k]+d,4) for k in('snap','hit')]);a.update(of=J,at=[0,na-1]);b_.update(of=J,at=[na,na+nb-1])
    for v in '' if os.environ.get('NOJOIN') else 'SFB':join('duel'+v,'sweep'+v,'crush'+v)
    ix={n:i for i,n in enumerate(M.CHAINS)}
    for x in X.values():
        if 'bend' in x:x['bend']={str(ix[k]):q for k,q in x['bend'].items()}
    J=dict(clips={n:dict(t=[round(float(q),5) for q in t],tr={k:[None if p is None else np.round(p,5).tolist(),np.round(q,6).tolist()] for k,(p,q) in tr.items()}) for n,(t,tr) in C.items()},meta=X)
    json.dump(J,open(out,'w'),default=lambda o:o.tolist() if hasattr(o,'tolist') else float(o));print(len(C),os.path.getsize(out))
main(sys.argv[1])
