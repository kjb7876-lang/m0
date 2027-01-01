"""금고 장부감시자의 네 공격(R4464). 몸짓은 '빚을 거두는 금고': 무겁게 당겨 잠그고, 한 번에 밀어 연다
chop 장부 내려찍기 · sweep 저울추를 등 뒤 바닥에 길게 끌었다 앞으로 쓸어 올리기 · twin 금고문 밀치기 다음 내려찍기 · crush 몸을 잠갔다 뛰어올라 추를 돌려 내리꽂기
  python3 duel.py 나갈.json : 조각·뼈대는 /tmp/b2/25 것 그대로 쓰고 동작만 굽는다"""
import sys,json,os,math;sys.path[:0]=['/tmp/b2/lib','/tmp/b2/25']
import importlib.util
from eng import *
import numpy as np
S_=math.sin
def main(out):
    c=conf(25);D=pieces(c);b=Build(c);_s=importlib.util.spec_from_file_location('mo25',c.DIR+'/mo.py');M=importlib.util.module_from_spec(_s);_s.loader.exec_module(M)
    M.rig(b);b.art(D,M.scale,M.LIFT,getattr(M,'SAT',1.));b.suits(getattr(M,'SKIP',()));M.plates(b)
    from cmo import Kin
    K=Kin(b.C,[],painted=True);R=M.Rig(K);C={};X={};only=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None
    from own import bump
    T=55/30;HIT=26/30;F3=lambda t:round(t*30)/30
    def shiver(*W):      # 무게를 버티는 떨림
        def ex(t,st,v):
            k=sum(q[4]*bump(t,*q[:4]) for q in W)
            if k:st['hips'][0]+=.004*k*S_(t*78);st['wpn'][0]+=.0025*k*S_(t*78);st['wpn'][2]+=math.radians(.8*k)*S_(t*63+1);st['head'][0]+=math.radians(1.3*k)*S_(t*70)
        return ex
    def put(n,T,segs,L,bd,ex=None,wh=None,gw=None,**m):
        if only and n not in only:return
        G=dict(M.HIDE);G.update(gw or {});C[n],X[n]=M.play(R,T,segs,L,ex,wh=wh,gw=G,bend=M.fan(bd),lag=m.pop('lag',.6),**m)
    kw=dict(snap=.74,hit=HIT)
    exec(open(os.path.dirname(os.path.abspath(__file__))+'/duel_moves.py').read(),dict(globals(),**locals()))
    # 게임은 치기 한두 장면 앞에서 .7667 칸까지 미리 감는다: 그 칸을 당긴 자세에 가깝게 눌러 둔다
    for n,(t,tr) in C.items():
        if n.startswith('crush') or 22 in X[n].get('cut',[]):continue
        for k,(p,q) in tr.items():
            if p is not None:p[23]=p[22]*.86+p[23]*.14
            a,b_=q[22],q[23] if q[22]@q[23]>=0 else -q[23];z=a*.86+b_*.14;q[23]=z/np.linalg.norm(z)*(1 if q[24]@z>=0 else -1)
    for x in X.values():      # 그림이 바뀌는 때를 칸 안으로 조금 당겨, 새 자세가 옛 그림에 한 장면 비치지 않게
        for q in x['vis']:
            if round(q[0]*30)-1 in x.get('cut',[]):q[0]=round((round(q[0]*30)-.33)/30,4)
    def join(J,A,B):
        if A not in C or B not in C:return
        (ta,ra),(tb,rb)=C.pop(A),C.pop(B);na,nb=len(ta),len(tb);tr={}
        for k in {*ra,*rb}:
            r0=K.R.J[k]-K.R.J[K.R.P[k]];g=lambda r,n:(r[k][0] if k in r and r[k][0] is not None else np.tile(r0,(n,1)),r[k][1] if k in r else np.tile([0,0,0,1.],(n,1)));pa,qa=g(ra,na);pb,qb=g(rb,nb);qb=-qb if qa[-1]@qb[0]<0 else qb;tr[k]=(np.vstack([pa,pb]),np.vstack([qa,qb]))
        C[J]=(np.arange(na+nb)/30,tr);a,b_=X[A],X[B];d=na/30
        X[J]=dict(cut=[*a.get('cut',[]),na-1,*[q+na for q in b_.get('cut',[])]],vis=[*a['vis'],*[[round(max((na-.75)/30,q[0]+d),4),*q[1:]] for q in b_['vis']]],pin=[round(a[k],4) for k in('snap','hit')]+[round(b_[k]+d,4) for k in('snap','hit')]);a.update(of=J,at=[0,na-1]);b_.update(of=J,at=[na,na+nb-1])
    for v in '' if os.environ.get('NOJOIN') else 'SFB':join('duel'+v,'sweep'+v,'crush'+v)
    ix={n:i for i,n in enumerate(M.CHAINS)}
    for x in X.values():
        if 'bend' in x:x['bend']={str(ix[k]):q for k,q in x['bend'].items()}
    J=dict(clips={n:dict(t=[round(float(q),5) for q in t],tr={k:[None if p is None else np.round(p,5).tolist(),np.round(q,6).tolist()] for k,(p,q) in tr.items()}) for n,(t,tr) in C.items()},meta=X)
    json.dump(J,open(out,'w'),default=lambda o:o.tolist() if hasattr(o,'tolist') else float(o));print(len(C),os.path.getsize(out))
main(sys.argv[1])
