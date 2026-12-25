"""카드 인형의 동작 짜기 — 원화에 그려진 자세(보기마다) + 조종값의 차이. 모두 '오른쪽을 보는' 카드 평면에서.
각도는 + 가 반시계(머리가 뒤로). 날개는 + 가 끝이 들리는 쪽, 쓸기(sweep)는 + 가 몸 뒤로 접히는 쪽이라 좌우를 같은 값으로 적는다."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/kn4']
from mo import *
from card import R2,wrap
class Kin:
    def __init__(s,C,wings,wk=.35,painted=False):
        s.C=C;s.R=C.R;s.wings=wings;s.wk=wk;s.base={};ch={b for c in C.pc.values() for b in c};s.bn=[n for n in s.R.order if n not in ch]
        s.painted=painted;s.pa_={};s.sg={}
        for v in C.pt:
            o={};s.pa_[v]={};s.sg[v]={}
            for n in s.bn:
                a,p=C.mat(v,n);pa=s.R.P[n]
                if pa is None:o[n]=(a,p);continue
                ap,op=C.mat(v,pa);o[n]=(wrap(a-ap),R2(-ap)@(p-op));s.pa_[v][n]=(ap,a)
            if painted:   # 원화마다 그려진 날개·다리 자세를 바탕으로 삼고, 몸 바깥으로 뻗은 쪽을 보고 '들기'의 방향을 정한다
                for w in wings:
                    b=[x for x in 'abc' if w+x in s.bn];a0,p0=C.mat(v,w+'a');a1,p1=C.mat(v,w+b[-1]);d=p1+R2(a1)@(s.R.T[w+b[-1]][:2]-s.R.J[w+b[-1]][:2])-p0;s.sg[v][w]=1 if d[0]>0 else -1
            s.base[v]=o
    def solve(s,v,c):
        """c: {뼈: 더할 각도(도) 또는 (각도, 옆으로 돌림, 앞으로 숙임)}, 'x','y' 엉덩이 옮김, 날개이름: (들기, 끝 들기, 쓸기, 뿌리 옮김x, y)"""
        B=s.base[v];R=s.R;W={};P={};Lq={};Lp={}
        for n in s.bn:
            pa=R.P[n];a,p=B[n]
            if pa is None:W[n]=np.eye(3);P[n]=np.r_[p,0.];Lq[n]=np.eye(3);Lp[n]=P[n];continue
            z=R.J[n][2]-R.J[pa][2];w=n[:-1] if n[:-1] in s.wings else None;q=(s.sg[v][w] if s.painted else 1 if w[-1]=='L' else -1) if w else 0
            if w and n[-1]=='a':   # 날개 뿌리: 몸이 기운 만큼의 일부만 따라 기운다
                g=c.get(w,(0,0,0,0,0));th=math.atan2(W[pa][1,0],W[pa][0,0]);ap,ab=s.pa_[v][n] if s.painted else (0.,0.);Rw=Rz(math.degrees(wrap(th-ap))*s.wk)@Ry(q*g[2])@Rz(math.degrees(ab)+q*g[0]);l=W[pa].T@Rw;o=np.r_[p,z]+W[pa].T@np.array([(g[3] if len(g)>3 else 0),(g[4] if len(g)>4 else 0),0.])
            elif w:g=c.get(w,(0,0,0,0,0));l=Rz(math.degrees(a)+q*g[1]);o=np.r_[p,z]
            else:
                d=np.atleast_1d(np.asarray(c.get(n,0.),float));l=Rz(math.degrees(a)+d[0])
                if len(d)>1:l=Ry(d[1])@Rx(d[2] if len(d)>2 else 0)@l
                o=np.r_[p,z]
                if n=='hips':o=o+np.array([float(np.ravel(c.get('x',0.))[0]),float(np.ravel(c.get('y',0.))[0]),0.])
                if n=='halo' and 'hal' in c:h=np.ravel(c['hal']);o=o+W[pa].T@np.array([h[0],h[1],0.])
            if '@'+n in c:h=np.ravel(c['@'+n]);o=o+np.array([h[0],h[1],0.])      # 떠다니는 조각(인장, 파편)은 자리도 직접 옮긴다(부모 자리 기준 m)
            Lq[n]=l;Lp[n]=o;W[n]=W[pa]@l;P[n]=P[pa]+W[pa]@o
        return Lq,Lp,W,P
LAG={'0':4.6,'1':3.6,'2':9.}
def bake(K,dur,segs,fn,loop=False,fps=30,lag=True,base=None):
    """segs: [(시작, 원화, [보일 묶음])]. fn(t,i) → 조종값. 원화를 바꾸는 순간은 두 장 사이에서 끊는다"""
    N=int(round(dur*fps))+1;T=np.arange(N)/fps;ix=[max(i for i,g in enumerate(segs) if t>=g[0]-1e-6) for t in T];ov=4
    fine=np.arange((N-1)*ov+1)/(fps*ov);si=[max(i for i,g in enumerate(segs) if t>=g[0]-1e-6) for t in fine];CC=[{k:np.atleast_1d(np.asarray(v,float)).copy() for k,v in fn(t,i).items()} for t,i in zip(fine,si)];dt=1/(fps*ov)
    if lag:
        for w in (K.wings if lag is True else lag):   # 날개는 용수철로 한 박자 늦게, 끝은 더 늦게
            a=np.array([np.r_[c.get(w,np.zeros(5)),np.zeros(5)][:5] for c in CC])
            b9=np.array([np.r_[base[segs[i][1]].get(w,np.zeros(5)),np.zeros(5)][:5] for i in si]) if base else 0.   # 원화마다 다른 날개 자리는 늦추지 않는다: 원화를 바꾸는 순간 바로 제자리에 있어야 칼날처럼 서는 장면이 없다
            a=a-b9
            for j in range(5):
                f=LAG[str(min(j,2))];col=a[:,j:j+1]
                if loop:y=spring(col[:-1],dt,f,.75,0,True)[:,0];a[:,j]=np.r_[y,y[0]]
                else:a[:,j]=spring(col,dt,f,.75)[:,0]
            for c,q in zip(CC,a+b9):c[w]=q
    out={n:([],[]) for n in K.bn if K.R.P[n] is not None};cut=[i for i in range(N-1) if ix[i]!=ix[i+1]]
    for k in range(N):
        Lq,Lp,W,P=K.solve(segs[ix[k]][1],CC[k*ov])
        for n in out:out[n][0].append(Lp[n]);q=m2q(Lq[n]);o=out[n][1];o.append(-q if o and q@o[-1]<0 else q)
    tr={}
    for n,(p,q) in out.items():
        p=np.array(p);q=np.array(q);r=K.R.J[n]-K.R.J[K.R.P[n]];tp=np.abs(p-r).max()>1e-4;tq=np.abs(q-np.array([0,0,0,1])).max()>1e-4
        if tp or tq:tr[n]=(p if tp else None,q)
    return (T,tr),dict(cut=cut,vis=[[math.floor(g[0]*1000+1e-6)/1000,g[2],g[1]] for g in segs])
def keyed(keys):
    names=set().union(*[k[1].keys() for k in keys]);tr={n:[(t,v[n]) for t,v in keys if n in v] for n in names}
    return lambda t:{n:track(k,t).copy() for n,k in tr.items()}
