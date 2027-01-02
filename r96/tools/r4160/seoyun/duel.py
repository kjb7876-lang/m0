"""붉은 하이힐의 서윤의 네 공격(R4463). 몸짓은 줄에 매달린 인형: 등 뒤의 실이 당기면 팔다리가 늦게 끌려가며 버티고, 실이 풀리는 순간 온몸이 쏟아져 나간다
chop 손가방 내려치기 · sweep 한 바퀴 돌며 손가방 휘두르기 · twin 뒤로 당겨졌다 굽으로 차기 · crush 실에 들려 떠올랐다 굽으로 내리찍기
  python3 duel.py 나갈.json : 조각·뼈대는 /tmp/b2/24 것 그대로 쓰고 동작만 굽는다"""
import sys,json,os,math;sys.path[:0]=['/tmp/b2/lib','/tmp/b2/pup','/tmp/b2/24']
import importlib.util
from eng import *
import numpy as np
S_=math.sin
def main(out):
    c=conf(24);D=pieces(c);b=Build(c);s=importlib.util.spec_from_file_location('mo24',c.DIR+'/mo.py');M=importlib.util.module_from_spec(s);s.loader.exec_module(M)
    if hasattr(M,'rig'):M.rig(b)
    b.art(D,M.scale,M.LIFT,M.SAT);b.suits(getattr(M,'SKIP',()))
    if hasattr(M,'plates'):M.plates(b)
    from cmo import Kin
    from hum import Hum
    from own import bump
    K=Kin(b.C,getattr(M,'WINGS',[]),painted=True);H=Hum(K,M.SAG);M.K=K;C={};X={};only=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None
    T=55/30;HIT=26/30;F3=lambda t:round(t*30)/30-.0105;AR9=('armL','foreL','handL','armR','foreR','handR');LIM=dict(armR=12,foreR=24,handR=28);bends,seat=M.bends,M.seat;OFF=[[0,.001],[1,.001]]
    def shiver(*W):      # 실이 팽팽할 때의 떨림
        def fn(t,i):
            k=sum(q[4]*bump(t,*q[:4]) for q in W);return {} if not k else {'x':np.array([.004*k*S_(t*78)]),'chest':np.array([.6*k*S_(t*66+2)]),'head':np.array([1.1*k*S_(t*71)])}
        return fn
    def press(bd,W,k=1.):      # 뒷자락이 들려 갈라지지 않게 눌러 준다: W=[(시각, 세기)…]
        for g,S in((dict(k0=(9,10,8),k1=(10,11,9),k2=(10,12,10),k3=(14,16,13)),W),(dict(k5=(-10,-11,-8),k4=(-8,-9,-7)),W)):
            for n,q in g.items():bd[n]=sorted([r for r in bd[n] if not S[0][0]-.04<r[0]<S[-1][0]+.04]+[[round(t,3),*[round(a*x*k,1) for x in q]] for t,a in S],key=lambda r:r[0])
    def put(n,T,segs,bd=None,ex=None,grow=None,**m):
        if only and n not in only:return
        G=dict(rs=OFF,rt=OFF);G.update(grow or {});C[n],X[n]=M.go(K,H,T,segs,ex,bend=bd or {},grow=G,**m)
    kw=dict(snap=.74,hit=HIT)
    exec(open(os.path.dirname(os.path.abspath(__file__))+'/'+os.environ.get('MV','duel_moves.py')).read(),dict(globals(),**locals()))
    # 게임은 치기 한두 장면 앞에서 .7667 칸까지 미리 감는다: 그 칸을 당긴 자세에 가깝게 눌러 둔다
    for n,(t,tr) in C.items():
        if n.startswith(('crush','t')) or 22 in X[n].get('cut',[]):continue
        for k,(p,q) in tr.items():
            if p is not None:p[23]=p[22]*.8+p[23]*.2
            a,b_=q[22],q[23] if q[22]@q[23]>=0 else -q[23];z=a*.8+b_*.2;q[23]=z/np.linalg.norm(z)*(1 if q[24]@z>=0 else -1)
    # 앞모습: 내려친 가방이 부푼 치마 뒤로 묻히지 않게, 닿는 순간부터 거둘 때까지 가방 든 팔을 카메라 쪽으로 더 내민다
    qv=lambda q,v:v+2*q[3]*np.cross(q[:3],v)+2*np.cross(q[:3],np.cross(q[:3],v));qm=lambda a,b_:np.array([*(a[3]*b_[:3]+b_[3]*a[:3]+np.cross(a[:3],b_[:3])),a[3]*b_[3]-a[:3]@b_[:3]])
    for n,(a0,a1,a2_,a3_) in dict(atk2F=(.78,HIT,1.42,1.62),crushF=(1.60,1.70,2.85,3.1)).items():
        if n not in C:continue
        t,tr=C[n];P_=K.R.P;nm={k:k for k in tr}
        for k,dz,dy in(('armL',.05,.03),('foreL',.08,.06),('handL',.11,.09)):
            p,q=tr.get(k,(None,np.tile([0,0,0,1.],(len(t),1))));p=np.tile(K.R.J[k]-K.R.J[P_[k]],(len(t),1)) if p is None else p.copy()
            for i,tt in enumerate(t):
                w=float(np.interp(tt,[a0,a1,a2_,a3_],[0,1,1,0]))
                if not w:continue
                Q=np.array([0,0,0,1.]);g=P_[k];ch=[]
                while g is not None and g!=-1 and g in K.R.J:ch.append(g);g=P_.get(g) if hasattr(P_,'get') else None
                for g in ch[::-1]:
                    if g in tr:Q=qm(Q,tr[g][1][i])
                p[i]+=qv(np.array([*-Q[:3],Q[3]]),np.array([0,dy*w*(2.2 if n=='crushF' else 1),dz*w]))
            tr[k]=(p,q)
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
