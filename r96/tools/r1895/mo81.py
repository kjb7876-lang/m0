"""동작 틀 — 원화들의 자세 사이를 잇는다. 열쇠 한 줄 = (시각, {그림: 몫}, 덧값).
 몫: 그 순간의 자세가 어느 원화를 얼마나 닮았나(합이 1이 아니어도 저절로 맞춤, 음수면 반대쪽으로 넘김). 원화를 바꿔 끼우는 앞뒤 칸이 같은 자세라 튀지 않는다.
 덧값: 각도(도, + 반시계 = 머리가 뒤로), x·y 엉덩이 옮김(m), footR/footL (dx,dy,발 돌림,앞으로 내민 거리), free 다리를 땅에서 떼는 정도, aimW (몫, 무기가 가리킬 각도)"""
import math,numpy as np
from cmo import *
from card import R2,wrap
from card import EL as EL9
S_,C_=math.sin,math.cos;PI2=2*math.pi;deg=math.degrees;rad=math.radians
LEAD=dict(hips=.045,x=.03,y=.03,spine=.035,chest=.022,neck=0.,head=-.012,armR=.012,foreR=.004,handR=0.,wpn=0.,armL=-.018,foreL=-.032,handL=-.05)
def add(a,b):
    o={k:np.atleast_1d(np.asarray(v,float)).copy() for k,v in a.items()}
    for k,v in b.items():
        v=np.atleast_1d(np.asarray(v,float))
        if k in o:n=max(len(o[k]),len(v));x=np.zeros(n);x[:len(o[k])]+=o[k];x[:len(v)]+=v;o[k]=x
        else:o[k]=v.copy()
    return o
def soft(x,L):
    a=abs(x);k=.7*L
    return x if a<=k else math.copysign(k+.3*L*math.tanh((a-k)/(.3*L)),x)
def zang(M):return math.atan2(M[1,0],M[0,0])
def two(H,A,l1,l2,sg):
    d=A-H;L=float(np.hypot(*d));L=min(max(L,abs(l1-l2)+1e-3),(l1+l2)*.9995);b=math.atan2(d[1],d[0]);q=math.acos(max(-1,min(1,(l1*l1+L*L-l2*l2)/(2*l1*L))));a1=b+sg*q;K=H+l1*np.array([C_(a1),S_(a1)]);E=H+L*np.array([C_(b),S_(b)]);e=E-K;return a1,math.atan2(e[1],e[0])
def gait(a,st=.6):
    a=a%1.
    if a<st:u=a/st;return 1-2*u,0.,(1-min(1,u/.16))*.8-max(0,(u-.72)/.28)**1.5
    u=(a-st)/(1-st);e=u*u*(3-2*u);return -1+2*e,S_(math.pi*u**.82)**1.2,-(1-u)**1.4+.8*max(0,(u-.55)/.45)
class Kin9:
    """cmo.Kin 에서 날개를 뺀 것. 조종값 'M' {뼈: 세계 회전}: 앞뒤로 접는 다리처럼 부모와 상관없이 화면에서의 방향을 바로 정할 때"""
    def __init__(s,C):
        s.C=C;s.R=C.R;s.wings=[];ch={b for c in C.pc.values() for b in c};s.bn=[n for n in s.R.order if n not in ch];s.base={}
        for v in C.pt:
            o={}
            for n in s.bn:
                a,p=C.mat(v,n);pa=s.R.P[n]
                if pa is None:o[n]=(a,p);continue
                ap,op=C.mat(v,pa);o[n]=(wrap(a-ap),R2(-ap)@(p-op))
            s.base[v]=o
        s.z={n:s.R.J[n][2]-s.R.J[s.R.P[n]][2] for n in s.bn if s.R.P[n] is not None}
    def solve(s,v,c):
        B=s.base[v];W={};P={};Lq={};Lp={};M=c.get('M') or {}
        for n in s.bn:
            pa=s.R.P[n];a,p=B[n]
            if pa is None:W[n]=np.eye(3);P[n]=np.r_[p,0.];Lq[n]=np.eye(3);Lp[n]=P[n];continue
            d=np.atleast_1d(np.asarray(c.get(n,0.),float));o=np.r_[p,s.z[n]]
            if n in M:l=W[pa].T@M[n]
            else:
                l=Rz(math.degrees(a)+d[0])
                if len(d)>1:l=Ry(d[1])@Rx(d[2] if len(d)>2 else 0)@l
            if n=='hips':o=o+np.array([float(np.ravel(c.get('x',0.))[0]),float(np.ravel(c.get('y',0.))[0]),0.])
            Lq[n]=l;Lp[n]=o;W[n]=W[pa]@l;P[n]=P[pa]+W[pa]@o
        return Lq,Lp,W,P
class Mo:
    def __init__(s,B,C,K,slots):
        s.B=B;s.C=C;s.K=K;s.slots=slots;s.A={};s.P={};s.F={};s.legb={};s.rest={};s.lead={**LEAD,**B.o('LEAD',{})}
        s.lim=dict(B.o('LIM',{}));s.sag=B.o('SAG',dict(F=1,B=-1));s.cutv={v for v in B.V if len(B.split(v)[0])>1}
        s.pa={n:K.R.P[n] for n in K.bn if K.R.P[n] is not None}
        for v in B.V:
            o={n:deg(C.mat(v,n)[0]) for n in s.pa}
            s.A[v]=o;h=K.base[v]['hips'][1];s.P[v]=np.array([float(h[0]),float(h[1])]);q={}
            for n,(a,b,c) in dict(R=('thR','shR','ftR'),L=('thL','shL','ftL'),aR=('armR','foreR','handR'),aL=('armL','foreL','handL')).items():
                if c in K.base[v] and c in C.pt[v]:p1,p2=np.asarray(K.base[v][b][1],float),np.asarray(K.base[v][c][1],float);q[n]=(a,b,c,float(np.hypot(*p1)),math.atan2(p1[1],p1[0]),float(np.hypot(*p2)),math.atan2(p2[1],p2[0]))
            s.legb[v]=q;W0,P0=s.base(v);s.F[v]={x:P0['ft'+x][:2].copy() for x in 'RL' if x in q}
        s.vis=lambda v:[s.slots[v]]
    def limit(s,v,n):
        """원화 v 를 보일 때 뼈 n 이 그려진 자세에서 얼마나 벗어나도 되나(도). 몸통은 부모에게, 팔과 무기는 가슴에 견준 값"""
        for k in ((v,n),n):
            if k in s.lim:return s.lim[k]
        q=n[:4].rstrip('RL')
        if v in s.cutv and f"arm{n[-1]}" in s.B.split(v)[0] or v in s.cutv and q=='wpn':return 175.
        if v in s.cutv:return dict(neck=30.,head=34.,hips=40.,arm=16.,fore=20.,hand=24.).get(q,24.)
        return dict(arm=10.,fore=10.,hand=10.,wpn=10.,head=16.,neck=10.,hips=11.,spine=9.,ches=11.).get(q,14.)   # 팔·손·무기가 같은 한도에서 멈춰 한 덩어리로 돈다(무기가 손목에서 휘지 않게)
    def rigid(s,v,w):
        """무기가 팔이나 온몸 조각에 붙어 그려진 원화인가(따로 자른 무기는 쥔 자리에서 통째로 돈다)"""
        return w not in s.B.split(v)[0] and ('W' if w=='wpn' else 'W2') in s.B.J[v] and not s.B.o('LOOSE',0)
    def base(s,v):
        if v not in s.rest:_,_,W,P=s.K.solve(v,{});s.rest[v]=(W,P)
        return s.rest[v]
    # ---- 다리
    def chain(s,v,c,k,tgt,rot,w,W,P):
        a,b,e,l1,f1,l2,f2=s.legb[v][k];B=s.K.base[v];pa=s.K.R.P[a];W0,P0=s.base(v);A=P0[e][:2]+np.asarray(tgt,float)[:2];H=P[a][:2];k1=P0[b][:2]-P0[a][:2];k2=P0[e][:2]-P0[b][:2];cr=k1[0]*k2[1]-k1[1]*k2[0];sg=1 if v[0]=='S' and k in 'RL' else -1 if cr>0 else 1   # 옆모습의 무릎은 늘 앞(오른쪽)으로 굽는다
        kn=s.B.o('KNEE',{}).get((v,k))
        if kn:sg=kn
        if k in 'RL' and np.ravel(c.get('flip'+k,0.))[0]>.5:sg=-sg
        d1,d2=two(H,A,l1,l2,sg);t1=d1-f1;t2=d2-f2;tp=zang(W[pa]);te=zang(W0[e])+rad(rot);o={a:deg(wrap(t1-tp-B[a][0])),b:deg(wrap(t2-t1-B[b][0])),e:deg(wrap(te-t2-B[e][0]))}
        for n,x in o.items():q=np.atleast_1d(np.asarray(c.get(n,0.),float)).copy();q[0]=q[0]*(1-w)+x*w if n!=e or k[0]!='a' else q[0]+x*w;c[n]=q
    def legs(s,v,c):
        c={k:np.atleast_1d(np.asarray(x,float)).copy() for k,x in c.items() if k!='M'};w=float(np.ravel(c.get('free',0.))[0])
        if w<.999 and ('R' in s.legb[v] or 'L' in s.legb[v]):
            _,_,W,P=s.K.solve(v,c);W0,P0=s.base(v)
            for x in 'RL':
                if x not in s.legb[v]:continue
                f=np.r_[c.get('foot'+x,np.zeros(4)),np.zeros(4)][:4]
                if v in s.sag:
                    a,b,e,l1,f1,l2,f2=s.legb[v][x];g=s.sag[v];h=P[a][1]-(P0[e][1]+f[1]);k1=abs(P0[a][1]-P0[b][1]);k2=abs(P0[b][1]-P0[e][1]);d1,d2=two(np.zeros(2),np.array([f[3],-h]),k1,k2,1.);u1=d1+math.pi/2;u2=d2+math.pi/2;dx=f[0]-(P[a][0]-P0[a][0])*1.
                    dz=max(-14.,min(14.,deg(math.atan2(dx,k1+k2))));M=c.setdefault('M',{});M[a]=Rx(-g*deg(u1))@Rz(deg(zang(W0[a]))+dz);M[b]=Rx(-g*deg(u2))@Rz(deg(zang(W0[b]))+dz);M[e]=Rx(-g*f[2])@Rz(deg(zang(W0[e])))
                else:s.chain(v,c,x,f[:2],f[2],1.-w,W,P)
        if 'wpn' in s.K.bn and s.B.o('TIPY',.03) is not None and not ('aimW' in c and np.ravel(c['aimW'])[0]>.5):   # 무기 끝이 땅속으로 들어가면 가까운 쪽으로 들어 올린다
            _,_,W,P=s.K.solve(v,c);r=s.K.R.T['wpn'][:2]-s.K.R.J['wpn'][:2];L=float(np.hypot(*r));a9=zang(W['wpn'])+math.atan2(r[1],r[0]);h=P['wpn'][1];m9=s.B.o('TIPY',.03)
            if h+L*S_(a9)<m9 and h>m9-L:b9=math.asin(max(-1,min(1,(m9-h)/L)));b9=b9 if C_(a9)>=0 else math.pi-b9;k9='handR' if s.rigid(v,'wpn') and 'handR' in s.K.bn else 'wpn';c[k9]=np.r_[c.get(k9,np.zeros(1))[0]+deg(wrap(b9-a9))]
        if 'aimW' in c and 'wpn' in s.K.bn:
            q=np.r_[c['aimW'],0][:2]
            if q[0]>1e-3:_,_,W,P=s.K.solve(v,c);r=s.K.R.T['wpn'][:2]-s.K.R.J['wpn'][:2];cur=zang(W['wpn'])+math.atan2(r[1],r[0]);k9='handR' if s.rigid(v,'wpn') and 'handR' in s.K.bn else 'wpn';c[k9]=np.r_[c.get(k9,np.zeros(1))[0]+q[0]*deg(wrap(rad(q[1])-cur))]
        if v in s.B.o('GRIP',()) and 'aL' in s.legb[v] and 'wpn' in s.K.bn:   # 두 손으로 쥔 무기: 왼손은 자루에서 원화에 그려진 자리를 따라가고 팔꿈치는 거기에 맞춰 굽는다
            _,_,W,P=s.K.solve(v,c);W0,P0=s.base(v);r=W['wpn']@W0['wpn'].T;t=P['wpn']+r@(P0['handL']-P0['wpn']);c['handL']=np.zeros(1);s.chain(v,c,'aL',t[:2]-P0['handL'][:2],deg(zang(r)),1.,W,P)
        return c
    # ---- 자세 섞기
    def tl(s,keys,segs):
        """열쇠와 토막 → (자세 자, 덧값 자). 원화에서 원화로 갈 때 뼈가 도는 쪽: 처음(선 자세 → 준비)은 관절이 덜 꺾이는 쪽, 그다음은 허공에서 가까운 쪽"""
        tw=s.B.o('TURN',{});val=[dict(s.A[segs[0][1]])];od=[n for n in s.K.bn if n in s.pa]
        for i in range(1,len(segs)):
            p,u=segs[i-1][1],segs[i][1];pv=val[-1];o={}
            for n in od:
                d=(s.A[u][n]-pv[n]+180)%360-180
                if i==1 and s.pa[n] in o:dp=o[s.pa[n]]-pv[s.pa[n]];d=dp+(d-dp+180)%360-180
                o[n]=pv[n]+d+360*tw.get((p,u),{}).get(n,0)
            val.append(o)
        T9=[g[0] for g in segs]+[1e9]
        def ins(v,t):
            q=[(max(T9[i]-t,t-T9[i+1],0),i) for i in range(len(segs)) if segs[i][1]==v]
            if not q:raise KeyError(f'{v} 는 토막에 없음')
            return min(q)[1]
        nm=set().union(*[set(k[2]) for k in keys]);Q=[];E=[]
        for t,w,e in keys:
            z=sum(w.values());I={v:val[ins(v,t)] for v in w};d={n:sum(k*I[v][n] for v,k in w.items())/z for n in od};p=sum(k*s.P[v] for v,k in w.items())/z;d['x'],d['y']=p
            for x in 'RL':
                if all(x in s.F[v] for v in w):d['f'+x]=sum(k*s.F[v][x] for v,k in w.items())/z
            for n,a9 in e.get('dir',{}).items():   # 허공에서 가리킬 방향(도, 0 오른쪽 90 위): 앞 열쇠에서 가까운 쪽으로 돌린다. (방향, 더 돌릴 바퀴) 로 적을 수도 있다
                if n in d:a9,m9=a9 if np.ndim(a9) else (a9,0);r=s.K.R.T[n][:2]-s.K.R.J[n][:2];g=a9-deg(math.atan2(r[1],r[0]));p9=Q[-1][1][n] if Q else 0.;d[n]=p9+(g-p9+180)%360-180+360*m9
            for n in s.B.o('NEAR',()):   # 방향을 적지 않은 열쇠에서도 앞 열쇠에서 가까운 쪽으로 돈다(한 바퀴 넘게 휘두른 무기가 거꾸로 풀리지 않게)
                if n in d and Q and n not in e.get('dir',{}):d[n]=Q[-1][1][n]+(d[n]-Q[-1][1][n]+180)%360-180
            if s.B.o('HANDDIR',1):   # 아래팔의 방향을 정하면 손도 같은 만큼 따라 돈다(손목이 굳은 채 무기를 쥔다)
                for x in 'RL':
                    f9,h9='fore'+x,'hand'+x
                    if f9 in e.get('dir',{}) and h9 not in e['dir'] and h9 in d and f9 in d:d[h9]=d[f9]+sum(k*((s.A[v][h9]-s.A[v][f9]+180)%360-180) for v,k in w.items())/z
            Q.append((t,d));E.append((t,{n:e.get(n,0.) if np.ndim(e.get(n,0.)) else (e.get(n,0.),) for n in nm}))
        nm.discard('dir');L={n:max(len(x[n]) for _,x in E) for n in nm};E=[(t,{n:np.r_[np.array(x[n],float),np.zeros(L[n]-len(x[n]))] for n in nm}) for t,x in E];tr={n:[(t,d[n]) for t,d in Q if n in d] for n in set().union(*[set(d) for _,d in Q])}
        G=lambda t:{n:track(k,t+s.lead.get(n,0.)) for n,k in tr.items()};return G,keyed(E)
    def ctl(s,v,G,E,Gv=None):
        c={};D={};A=s.A[v]
        for n in s.K.bn:
            if n not in s.pa:continue
            p=s.pa[n];dv=float(G[n][0])-A[n];dv-=360*round(dv/360);arm=n[:3] in('arm','for','han','wpn');b='chest' if arm else p;r=dv-D.get(b,0.);r-=360*round(r/360);D[n]=D.get(b,0.)+soft(r,s.limit(v,n));e=E.get(n,np.zeros(1));x=D[n]-D.get(p,0.)+float(e[0]);c[n]=np.r_[x,e[1:]] if len(e)>1 else np.array([x])
        for w9,h9,f9 in (('wpn','handR','foreR'),('wpn2','handL','foreL')):   # 쥔 손과 무기는 한 덩어리: 따로 자른 무기가 아니면 손이 무기만큼 돌고 손목에서만 굽는다
            if w9 in D and h9 in D and s.rigid(v,w9):
                L=s.B.o('WRIST',62.);r=D[w9]-D[f9];r-=360*round(r/360);t=D[f9]+soft(r,L if v in s.cutv else 9.);dh=t-D[h9]
                e=E.get(h9,np.zeros(1));c[h9]=np.r_[t-D[f9]+float(e[0]),e[1:]];e=E.get(w9,np.zeros(1));c[w9]=np.r_[float(e[0]),e[1:]];D[h9]=D[w9]=t
        q=.30 if v in s.cutv else .20;ex=E.get('x',np.zeros(1))[0];ey=E.get('y',np.zeros(1))[0];c['x']=np.array([soft(float(G['x'][0])-s.P[v][0],q)+ex]);c['y']=np.array([soft(float(G['y'][0])-s.P[v][1],q)+ey])
        for x in 'RL':
            if x in s.F[v]:
                f=np.zeros(4);q=.45 if v in s.cutv else .17
                if 'f'+x in G:d=G['f'+x]-s.F[v][x];f[0]=soft(float(d[0]),q);f[1]=soft(float(d[1]),.12)+(.055*min(1.,Gv[x]/1.4) if Gv else 0.)
                e=np.r_[E.get('foot'+x,np.zeros(1)),np.zeros(4)][:4];c['foot'+x]=f+e
        for n in('flipR','flipL','free','aimW'):
            if n in E:c[n]=E[n]
        return c
    def play(s,segs,keys,extra=None):
        """segs [(시작, 그림)]"""
        G,E=s.tl(keys,segs)
        def f(t,i):
            v=segs[i][1];a,b=G(t+.02),G(t-.02);Gv={x:float(np.hypot(*(a['f'+x]-b['f'+x])))/.04 for x in 'RL' if 'f'+x in a};c=s.ctl(v,G(t),E(t),Gv)
            if extra:c=add(c,extra(t,v))
            return s.legs(v,c)
        return [(t,v,s.vis(v)) for t,v in segs],f
    # ---- 바닥
    def verts(s,v):
        if not hasattr(s,'_v'):s._v={}
        if v not in s._v:
            M=s.C.M;P=np.vstack(M.P);W=M.W;SL=np.concatenate(M.slot);ix=np.where(SL==s.slots[v])[0];s._v[v]=(P[ix],[W[i] for i in ix])
        return s._v[v]
    def low(s,v,c,q=1.5):
        """이 조종값일 때 몸의 가장 낮은 자리(사슬은 부모를 그대로 따른다고 보고)"""
        c=s.legs(v,c);Lq,Lp,W,P=s.K.solve(v,c);R=s.K.R;X,w=s.verts(v);ch={}
        def tf(n):
            if n in W:return W[n],P[n]
            if n not in ch:p=R.P[n];Wp,Pp=tf(p);ap,op=s.C.mat(v,p);a,o=s.C.mat(v,n);l=R2(-ap)@(o-op);r=np.eye(3);r[:2,:2]=R2(wrap(a-ap));ch[n]=(Wp@r,Pp+Wp@np.array([l[0],l[1],0.]))
            return ch[n]
        Y=np.zeros(len(X))
        for i,x in enumerate(w):
            for b,k in x.items():A,o=tf(b);Y[i]+=k*(o[1]+(A@(X[i]-R.J[b]))[1])
        return float(np.percentile(Y,q))
def bake1(K,dur,segs,fn,loop=False,fps=30):
    """cmo.bake 와 같은 모양으로 굽되 칸마다 한 번만 셈한다"""
    N=int(round(dur*fps))+1;T=np.arange(N)/fps;ix=[max(i for i,g in enumerate(segs) if t>=g[0]-1e-6) for t in T];out={n:([],[]) for n in K.bn if K.R.P[n] is not None};cut=[i for i in range(N-1) if ix[i]!=ix[i+1]];C0=None
    for k in range(N):
        c=fn(float(T[k]),ix[k])
        if loop and k==0:C0=c
        if loop and k==N-1:c=C0
        Lq,Lp,W,P=K.solve(segs[ix[k]][1],c);cm=getattr(K,'comp',{}).get(segs[ix[k]][1])
        if cm:   # 층 깊이만큼 화면에서 내려앉는 것을 뼈의 자리로 올린다(bk.py 의 COMP)
            z9={}
            for n in K.bn:
                pa=K.R.P[n];z0=z9.get(pa,0.);z9[n]=cm.get(n,z0)
                if pa is not None and z9[n]!=z0:Lp[n]=Lp[n]+W[pa].T@np.array([0.,(z9[n]-z0)*math.tan(EL9),0.])
        gr=getattr(K,'grip',{}).get(segs[ix[k]][1])
        if gr and 'wpn' in Lp:   # 팔과 무기의 각이 원화와 많이 다르면 주먹을 팔 보호대 끝으로 옮긴다(bk.py 의 GRIP)
            an=lambda n:deg(math.atan2(W[n][1,0],W[n][0,0]));u=min(1.,abs((an('handR')-an('wpn')-gr[1]+180)%360-180)/50.);u=u*u*(3-2*u);Lp['wpn']=Lp['wpn']+np.r_[gr[0]*u,0.]
        for n in out:out[n][0].append(Lp[n]);q=m2q(Lq[n]);o=out[n][1];o.append(-q if o and q@o[-1]<0 else q)
    tr={}
    for n,(p,q) in out.items():
        p=np.array(p);q=np.array(q);r=K.R.J[n]-K.R.J[K.R.P[n]];tp=np.abs(p-r).max()>1e-4;tr[n]=(p if tp else None,q)
    return (T,tr),dict(cut=cut,vis=[[round(g[0],3),g[2],g[1]] for g in segs])
_J={}
def _run(a):
    n,v=a;K,G=_J['K'],_J['G'];dur,segs,fn,m=G[n](v);lp=n in('idle','walk');c,x=bake1(K,dur,segs,fn,loop=lp,fps=15 if n=='idle' else 30);return n+v,c,(dict(loop=True,vis=x['vis'],**m) if lp else dict(**m,**x))
def run(M,K,G):
    """G {이름: v → (길이, 토막, 함수, 뜻)} 를 보기 셋으로 모두 굽는다"""
    from multiprocessing import get_context
    _J.update(K=K,G=G);R=[(n,v) for v in 'SFB' for n in G]
    with get_context('fork').Pool(4) as p:o=p.map(_run,R,chunksize=1)
    return {k:c for k,c,_ in o},{k:m for k,_,m in o}
