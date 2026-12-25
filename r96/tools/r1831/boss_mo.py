"""대수문장 02 동작. 의식처럼 느리고 꼿꼿하다가 칠 때만 뱀처럼 낮고 길게.
자세는 pz() 로 적는다: 팔과 지팡이는 화면에서 가리키는 방향(도, 오른쪽 0 · 위 90)을 그대로 적으면 몸이 기운 만큼은 저절로 뺀다.
지팡이는 두 가지로 쥔다: 땅에 짚기 pl=(무게, 땅 x, 땅 y) 는 물미가 그 자리에 붙고 손이 자루를 타고 미끄러지며, sl 은 손 안에서 자루가 앞뒤로 미끄러지는 길이다(찌를 때 뱀처럼 길어진다).
광배는 따로 도는 뼈: hal=(화면 기울기, 눕힘, 돌기, 옮김 x, y), hdrop=(무게, x, y, 기울기, 눕힘, 돌기) 이면 머리에서 떨어져 세계의 그 자리에 있다."""
from paths31 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
from hum import *
from joints import V as JV,C18,CV
HIT=.86;REL=.98;ZH=.235;T18=math.tan(rad(18));GROW=['wpn','chest','halo','gA','gB','gC','gD']
VIS=dict(S=[1,11],W=[2,11],SR=[3,11],K=[3,11],SA=[4,11],F=[5,11],FR=[6,11],FA=[7],B=[8,11,12],BR=[9,11,12],BA=[10,12])
TILT=dict(S=-22,W=-22,SR=-31,K=-24,SA=-27,F=0,FR=0,FA=0,B=-8,BR=-10,BA=3)      # 원화마다 광배가 기운 만큼
def dr(v,a,b):p,q=JV[v][a] if isinstance(a,str) else a,JV[v][b] if isinstance(b,str) else b;return deg(math.atan2(-(q[1]-p[1])/C18,q[0]-p[0]))
PD={v:{**{'up'+s:dr(v,'sh'+s,'el'+s) for s in 'RL'},**{'fo'+s:dr(v,'el'+s,'wr'+s) for s in 'RL'},'w':dr(v,*JV[v]['wpn'])} for v in JV}      # 원화에 그려진 팔·지팡이의 방향
def pz(v,x=0.,y=0.,b=(0,0,0),nk=0.,hd=0.,R=None,L=None,w=None,sk=0.,fR=(0,0,0,0),fL=(0,0,0,0),hR=0.,hL=0.,g=.7,tl=None,tz=None,ty=0.,cy=0.,pl=None,sl=0.,lg=None,hal=(0,0,0,0,0),**k):
    t=float(sum(b));o=dict(x=x,y=y,hips=b[0],spine=b[1],chest=b[2],neck=nk,head=hd-t-nk,sk=sk,footR=tuple(np.r_[fR,np.zeros(4)][:4]),footL=tuple(np.r_[fL,np.zeros(4)][:4]))
    for s,q in(('R',R),('L',L)):
        if q is None:u=-t*g;f=0.
        else:u=q[0]-PD[v]['up'+s]-t;f=q[1]-PD[v]['fo'+s]-t-u
        o['arm'+s]=u;o['fore'+s]=f;o['hand'+s]=dict(R=hR,L=hL)[s]
    o['wpn']=(0. if w is None else w-PD[v]['w']-t-o['armR']-o['foreR']-o['handR'])
    if tl:
        m=sum(tl.get(a,0.) for a in('hips','spine','chest'))
        for a in('armR','armL'):
            if a not in tl and m:tl={**tl,a:-m*.92}
        for a,d in tl.items():o[a]=(o[a],0.,d)
    for a in('hips','spine','chest','head','armR','foreR','wpn','armL','foreL'):
        if not isinstance(o[a],tuple):o[a]=(o[a],0.,0.)
    if ty:o['hips']=(o['hips'][0],ty,o['hips'][2])
    if cy:o['chest']=(o['chest'][0],cy,o['chest'][2])
    for a in('foreR','wpn','armR','armL','foreL'):o['tz_'+a]=(tz or {}).get(a,0.)
    G=GP[v];o['pl']=(0.,G[0],G[1]) if pl is None else ((1.,G[0],G[1]) if pl is True else pl);o['sl']=sl;o['lg']=(0.,-.35) if lg is None else lg;o['hal']=tuple(np.r_[hal,np.zeros(5)][:5]);o['pinR']=(0,0,0,0);o['drop']=(0,0,0,0);o['hdrop']=(0,0,0,0,0,0);o.update(k);return o
def gp(v):
    """원화에서 지팡이 물미가 닿는 땅의 자리(m)"""
    j=JV[v];P=j['PX'];a=rad(PD[v]['w']);p=((j['wpn'][0][0]-j['cx'])/P,(j['gy']-j['wpn'][0][1])/(P*C18));t=(p[1]-.015)/max(S_(a),.2);return (p[0]-C_(a)*t,.015)
GP={v:gp(v) for v in JV};TIP=[0.,0.,0.];LEN=[1.507]
class KinK(Kin):
    def __init__(s,C):
        super().__init__(C,[]);global RIG;R=C.R;RIG[0]=R;d=(R.T['wpn']-R.J['wpn'])[:2];s.d0=d/np.linalg.norm(d);s.a0=math.atan2(s.d0[1],s.d0[0]);a,_=C.mat('C','wpn');f=C.V['C'];q=R2(-a)@(f((841,113))-f((718,354)));TIP[:]=[float(q[0]),float(q[1]),0.];LEN[0]=float(np.linalg.norm(f((651,933))-f((718,354))))
        s.l0={};s.hp={v:C.mat(v,'halo')[1] for v in C.pt if v in JV}
    def solve(s,v,c):
        B=s.base[v];R=s.R;W={};P={};Lq={};Lp={};fl=lambda n,k=0,d=0.:float(np.ravel(c[n])[k]) if n in c else d
        for n in s.bn:
            pa=R.P[n];a,p=B[n]
            if pa is None:W[n]=np.eye(3);P[n]=np.r_[p,0.];Lq[n]=np.eye(3);Lp[n]=P[n];continue
            d=np.atleast_1d(np.asarray(c.get(n,0.) if n!='tk' else np.clip(.36*fl('hal'),-6.5,6.5),float));l=Rz(deg(a)+d[0]);o=np.r_[p,R.J[n][2]-R.J[pa][2]]
            if n=='halo':
                h=np.r_[np.ravel(c.get('hal',np.zeros(5))),np.zeros(5)][:5];hw=W['head'];h0=C_BASE[v][0];th=deg(wrap(zang(hw)-h0));Wh=Rz(TILT[v]+th+h[0])@Rx(-84+h[1])@Rz(h[2]);Ph=P['head']+hw@np.r_[p,0.]+np.array([h[3],h[4]+KZ*ZH*T18,KZ*ZH]);q=np.r_[np.ravel(c.get('hdrop',np.zeros(6))),np.zeros(6)][:6]
                if q[0]>1e-3:Wh=Rz(q[3])@Rx(q[4])@Rz(q[5]) if q[0]>.999 else m_slerp(Wh,Rz(q[3])@Rx(q[4])@Rz(q[5]),q[0]);Ph=Ph*(1-q[0])+np.array([q[1],q[2]+KZ*ZH*T18,KZ*ZH])*q[0]
                W[n]=Wh;P[n]=Ph;Lq[n]=hw.T@Wh;Lp[n]=hw.T@(Ph-P['head']);continue
            if len(d)>1:l=Ry(d[1])@Rx(d[2] if len(d)>2 else 0)@l
            if n=='hips':o=o+np.array([fl('x'),fl('y'),0.])
            z=fl('tz_'+n)
            if abs(z)>.01:
                u=(W[pa]@l)@(R.T[n]-R.J[n]);u=u/max(np.linalg.norm(u),1e-9);k=np.cross(u,[0,0,1.]);q=np.linalg.norm(k)
                if q>1e-3:k/=q;t=rad(z);X=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);l=W[pa].T@(np.eye(3)+math.sin(t)*X+(1-math.cos(t))*(X@X))@W[pa]@l
            Lq[n]=l;Lp[n]=o;W[n]=W[pa]@l;P[n]=P[pa]+W[pa]@o
        h='handR';k=fl('sl');WP,PP=W['wpn'],P['wpn'].copy();PP=PP+WP@np.r_[s.d0*k,0.];q=np.r_[np.ravel(c.get('pl',np.zeros(3))),np.zeros(3)][:3]
        if q[0]>1e-3:      # 땅에 짚기: 물미는 땅의 한 점, 자루는 손을 지난다
            u=P['wpn'][:2]-q[1:3];u=u/max(np.linalg.norm(u),1e-6);an=math.atan2(u[1],u[0]);W1=Rz(deg(an-s.a0));P1=np.r_[q[1:3]+u*LEN[0],P['wpn'][2]];a0=zang(WP)
            if q[0]>.999:WP,PP=W1,P1
            else:WP=Rz(deg(a0+wrap(zang(W1)-a0)*q[0]));PP=PP*(1-q[0])+P1*q[0]
        q=np.ravel(c.get('drop',(0,0,0,0)))
        if q[0]>1e-3:A=Rz(q[3]-deg(s.a0));a0=zang(WP);WP=Rz(deg(a0+wrap(zang(A)-a0)*q[0]));PP=PP*(1-q[0])+np.array([q[1],q[2],PP[2]])*q[0]
        W['wpn']=WP;P['wpn']=PP;Lq['wpn']=W[h].T@WP;Lp['wpn']=W[h].T@(PP-P[h]);return Lq,Lp,W,P
    def lift0(s,v,n):
        """판을 앞으로 내놓은 깊이만큼 위로 올려 둔 몫(뼈의 쉬는 자세에서)"""
        k=(v,n)
        if k not in s.l0:a=s.C.mat('C' if n=='wpn' else 'SR' if v=='K' else v,n)[0];q=R2(-a)@np.array([0,LZ[v][n]*T18]);s.l0[k]=np.array([q[0],q[1],LZ[v][n]])
        return s.l0[k]
    def flat(s,v,W,P,vis=False):
        """판마다 깊이가 다르다: (1) 뼈가 보는 쪽으로 꺾일 때 관절이 벌어지지 않게 판의 평면에서 잇고, (2) 팔·지팡이가 크게 돌아도 올려 둔 몫이 딸려 돌지 않게 되돌리고, (3) 카드가 옆으로 도는 만큼 어긋나지 않게 실제 깊이는 납작하게 모은다(가림 차례는 쉬는 자세의 깊이로만 정해진다). vis: 화면에 보이는 관절 자리"""
        z=LZ[v];O=P;P=dict(P);Q={};R=s.R;e=lambda d:np.array([0.,0.,d*KZ]);side=v in SIDE
        for n in s.bn:
            if n not in z:continue
            pa=R.P[n]
            if side:Q[n]=O[n]+e(z[n])
            elif n=='wpn':Q[n]=O[n]+(Q[pa]-O[pa] if pa in Q else 0.)*np.array([1,1,0])+e(z[n])
            elif pa in Q:o=W[pa].T@(O[n]-O[pa]);Q[n]=Q[pa]+W[pa]@o+(W['hips'] if n[:2] in('sh','ft') else W[pa])@e(z[n]-z[pa])
            else:Q[n]=O[n]+W[pa]@e(z[n])
            u=z[n]*KZ*T18
            if vis:P[n]=np.array([Q[n][0],Q[n][1]+u-Q[n][2]*T18,0.])
            else:P[n]=Q[n]+np.array([0.,u,0.])-W[n]@s.lift0(v,n)
        return P
    def local(s,W,P):return {n:P[n].copy() if s.R.P[n] is None else W[s.R.P[n]].T@(P[n]-P[s.R.P[n]]) for n in s.bn}
def m_slerp(A,B_,t):
    M=A.T@B_;an=math.acos(max(-1,min(1,(np.trace(M)-1)/2)))
    if an<1e-5:return B_
    k=np.array([M[2,1]-M[1,2],M[0,2]-M[2,0],M[1,0]-M[0,1]])/(2*math.sin(an)) if math.sin(an)>1e-4 else np.array([1.,0,0]);X=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);a=an*t;return A@(np.eye(3)+math.sin(a)*X+(1-math.cos(a))*X@X)
C_BASE={};RIG=[None];LZ={};KZ=.28;SIDE=('S','W','SR','SA','K')
def bz(Z,w=.285):return {**{b+s:Z[p+s] for s in 'RL' for b,p in(('arm','arm'),('fore','fore'),('hand','hand'),('th','th'),('sh','shin'),('ft','foot')) if p+s in Z},'wpn':w,'sp':.262}
Z0=dict(armR=-.14,foreR=-.08,shinL=-.075,footL=-.065,shinR=-.06,footR=-.05,foreL=.055,handL=.06,armL=.078,handR=.315);F9=dict(shinR=-.075,footR=-.07,shinL=-.05,footL=-.045,armR=.035,foreR=.045,handL=.045,foreL=.05,armL=.065,handR=.315)
LZ.update({v:bz(Z0) for v in('S','W')});LZ['SR']=LZ['K']=bz({**Z0,'armR':-.06,'foreR':-.045,'thR':-.045,'shinR':-.075,'footR':-.065,'shinL':-.118,'footL':-.10});LZ['SA']=bz({**Z0,'armL':-.05,'foreL':-.06,'handL':-.045,'armR':.075,'foreR':.055,'thR':-.045,'shinR':-.075,'footR':-.065,'shinL':-.145,'footL':-.14})
LZ.update({v:bz(F9) for v in('F','FR','B')});LZ['BR']=bz({**F9,'thR':-.045});LZ['BA']=bz(F9,-.135);LZ['FA']=bz({**F9,'armR':.14,'foreR':.16})
def sc(p):return np.array([p[0],p[1]-p[2]*T18])
def ang(W,n):R=RIG[0];v=sc(W[n]@(R.T[n]-R.J[n]));return math.atan2(v[1],v[0])
def reach(H,v,c,s,tgt,W,P,flip=False):
    a,f,h='arm'+s,'fore'+s,'hand'+s;S,E,T=(P[n][:2] for n in(a,f,h));l1=np.hypot(*(E-S));l2=np.hypot(*(T-E));u,w=E-S,T-E;sg=1 if u[0]*w[1]-u[1]*w[0]<0 else -1;sg=-sg if flip else sg;d1,d2=two(S,tgt,l1,l2,sg);da=wrap(d1-math.atan2(u[1],u[0]));db=wrap(d2-math.atan2(w[1],w[0]))
    for n,x in((a,da),(f,db-da),(h,-db)):q=np.atleast_1d(np.asarray(c.get(n,0.),float)).copy();q[0]+=deg(x);c[n]=q
def grip(H,v,c):
    """빈손으로 자루를 잡는다: lg=(무게, 쥔 자리에서 자루를 따라 잰 거리)"""
    q=np.ravel(c.get('lg',(0.,0.)))
    if q[0]<.01:return c
    _,_,W,P=H.K.solve(v,c);u=W['wpn']@np.r_[H.K.d0,0.];T=P['wpn'][:2]+u[:2]*q[1];hd=W['handL']@(RIG[0].T['handL']-RIG[0].J['handL']);T=T-hd[:2]*.45;p0=P['handL'][:2];w=smooth(q[0]);reach(H,v,c,'L',p0*(1-w)+T*w,W,P);return c
def play(H,segs,parts,extra=None,win=None):
    Q=[keyed(p) for p in parts];V=[g[1] for g in segs];win=win or {}
    def raw(t,i):
        c={k:np.atleast_1d(np.asarray(x,float)).copy() for k,x in Q[i](t).items()}
        if extra:c=add(c,extra(t,i))
        return c
    def st(i,c):_,_,W,P=H.K.solve(V[i],c);return W,H.K.flat(V[i],W,P,True)
    J=[]
    for k in range(len(segs)-1):
        tc=segs[k+1][0];(WA,PA),(WB_,PB)=st(k,grip(H,V[k],H.legs(V[k],raw(tc,k)))),st(k+1,grip(H,V[k+1],H.legs(V[k+1],raw(tc,k+1))));d=lambda n:sc(PA[n])-sc(PB[n]);ln=lambda P:math.atan2(*(sc(P['head'])-sc(P['hips']))[::-1])
        J.append(dict(t=tc,hip=d('hips'),lean=deg(wrap(ln(PA)-ln(PB))),ft={s:np.r_[d('ft'+s),deg(wrap(ang(WA,'ft'+s)-ang(WB_,'ft'+s)))] for s in 'RL'},wr={s:d('hand'+s) for s in 'RL'},a={n:deg(wrap(ang(WA,n)-ang(WB_,n))) for n in('head','handR','handL','wpn')},win=win.get(k,(.055,.085,.5))))
    return _wrap(H,segs,V,raw,st,J)
def _wrap(H,segs,V,raw,st,J):
    sag=H.sag
    def fn(t,i):
        c=raw(t,i);M=[]
        if i<len(J):
            q=J[i];a,b,s=q['win'];w=smooth((t-(q['t']-a))/a)
            if w>0:M.append((q,-s*w,V[i] in sag,V[i+1] in sag))
        if i>0:
            q=J[i-1];a,b,s=q['win'];w=1-smooth((t-q['t'])/b)
            if w>0:M.append((q,(1-s)*w,V[i] in sag,V[i-1] in sag))
        if not M:return grip(H,V[i],H.legs(V[i],c))
        W0,P0=st(i,grip(H,V[i],H.legs(V[i],raw(t,i))));T={s:P0['hand'+s][:2].copy() for s in 'RL'};A={n:deg(ang(W0,n)) for n in('head','handR','handL','wpn')};pin=float(np.ravel(c['pl'])[0])>.5
        def plus(n,x,j=0):
            q=np.atleast_1d(np.asarray(c.get(n,0.),float)).copy()
            if len(q)<=j:q=np.r_[q,np.zeros(j+1-len(q))]
            q[j]+=x;c[n]=q
        for q,w,me,ot in M:
            plus('x',q['hip'][0]*w);plus('y',q['hip'][1]*w);plus('spine',q['lean']*w*.5);plus('chest',q['lean']*w*.5)
            for s in 'RL':
                T[s]=T[s]+q['wr'][s]*w;fw=w if me==ot else 0. if me else math.copysign(min(1.,abs(w)/max(1e-6,(q['win'][2] if w<0 else 1-q['win'][2]))),w)
                for j_ in range(3):plus('foot'+s,q['ft'][s][j_]*fw,j_)
            for n in A:A[n]+=q['a'][n]*w
        c=H.legs(V[i],c)
        for s in 'RL':W,P=st(i,c);reach(H,V[i],c,s,T[s],W,P)
        W,P=st(i,c)
        for n in('head','handR','handL'):plus(n,deg(wrap(rad(A[n])-ang(W,n))))
        if not pin:W,P=st(i,c);plus('wpn',deg(wrap(rad(A['wpn'])-ang(W,'wpn'))))
        return c
    return fn
# ================= 자락 물결 =================
NS=dict(c0=3,c1=3,c2=3,c3=3,md=1,hz=3,sl=2,cp=2);CI={n:i for i,n in enumerate(NS)};LAGS=dict(c0=2.0,c1=1.2,c2=.3,c3=1.0,hz=1.6,sl=.6,cp=.8,md=0.);AMP=dict(c0=3.6,c1=3.2,c2=5.,c3=6.,hz=3.,sl=5.,cp=3.)
def flow(T,k=1.,pers=2.,step=.14,keys={},damp=None,only=None):
    """사슬마다 뿌리에서 끝으로 옮아가는 느린 물결 + 동작이 시키는 큰 휨(keys: 사슬 → [(시각, 마디마다 도)])"""
    n=max(4,int(round(T/step)));ts=sorted({round(T*i/n,3) for i in range(n+1)}|{round(t,3) for q in keys.values() for t,*_ in q});o={}
    for c in set(AMP)|set(keys):
        a=AMP.get(c,0.)*k;m=NS[c];rows=[]
        for t in ts:
            w=PI2*pers*t/T;d=damp(t) if damp else 1.;q=np.r_[np.ravel(track([(x[0],np.asarray(x[1],float)) for x in keys[c]],t)),np.zeros(m)][:m] if c in keys else np.zeros(m);rows.append([t]+[round(float(d*a*(.55+.32*j)*(S_(w-LAGS[c]-1.05*j)+.35*S_(2*w-1.7*LAGS[c]-1.4*j+1))+q[j]),1) for j in range(m)])
        o[str(CI[c])]=rows
    return o
def glow(T,a,b,base=.86):
    """약물 심의 크기(차오름). a, b: [(시각, 배율)]"""
    a,b=([[round(t,3),round(k,3)] for t,k in q] for q in(a,b));return dict(gA=a,gB=b,gC=a,gD=b)
# ================= 서 있기: 지팡이를 짚고 숨 쉰다. 광배는 아주 천천히 돌고 약이 출렁인다 =================
TI=6.0
def idle(H,v):
    N=pz(v,pl=True,fR=(-.02,.05,0,-.20) if v=='F' else (.02,.05,0,-.16) if v=='B' else (0,0,0,0));m=1. if v=='S' else -1. if v=='F' else 1.
    def f(t,i):
        a=PI2*t/TI;b=2*a;c=dict(y=-.012+.013*S_(b-1.2),x=.014*S_(a))
        c.update(hips=(.6*S_(a-.2),0,0),spine=(.7*S_(b-1.5),0,0),chest=(1.3*S_(b-1.9)+.5*S_(a-.5),0,0),neck=-.5*S_(b-2.1),head=(2.6*S_(a-1.3)-.8*S_(b-2.3),0,0),armR=(-.6*S_(b-2.),0,0),foreR=(-.8*S_(b-2.5),0,0),armL=(1.4*S_(b-2.1)+1.2*S_(a-.8),0,0),foreL=(1.8*S_(b-2.6)-1.*S_(a-1.5),0,0),handL=3.*S_(b-3.1),sk=.5*S_(a-1.),hal=(1.6*S_(a-2.0)+.8*S_(b-2.9),2.2*S_(a-2.6),60*t/TI,0,.006*S_(b-2.9)))
        return H.legs(v,add(N,c))
    return f
# ================= 걷기: 지팡이를 한 걸음마다 한 번 짚는 행렬 걸음 =================
TW,VW=1.50,.92
STP=.12      # 지팡이를 짚는 때(한 바퀴의 몫)
def cane(p,st=.62):
    """지팡이 물미의 한 걸음: 짚고 뒤로 흐르다 들려 앞으로"""
    a=(p-STP)%1.
    if a<st:return 1-2*a/st,0.
    u=(a-st)/(1-st);return -1+2*u*u*(3-2*u),S_(PI2/2*u**.9)
def walk(H,v,TW,A,side=True,lift=.15,bob=.03,heavy=1.,up=None,ST=.60):
    """공용 hum.walk 를 이 보스용으로 고친 것: 뜨는 발이 땅을 뒤로 밀며 떨어지고 뒤로 받으며 닿아(양 끝 빠르기를 딛는 발에 맞춤) 땅 곁에서 미끄러지지 않는다"""
    m=-2.*(1-ST)/ST*.85
    def gait2(p):
        p%=1.
        if p<ST:u=p/ST;return 1-2*u,0.,(1-min(1,u/.14))*.45-.6*max(0,(u-.72)/.28)**1.5
        u=(p-ST)/(1-ST);h=(2*u**3-3*u*u+1)*-1+(u**3-2*u*u+u)*m+(-2*u**3+3*u*u)+(u**3-u*u)*m;l=math.sin(math.pi*u)**.62
        return h,l,-.6*(1-u)**1.4+.45*max(0,(u-.55)/.45)
    def f(t,i):
        p=t/TW;a=PI2*p;c={}
        for x,o in(('R',0.),('L',.5)):
            s,l,r=gait2(p+o)
            if side:c['foot'+x]=(up['c'+x]+A*s,lift*l+up.get('y'+x,0.),(10 if r>0 else 26)*r)
            else:c['foot'+x]=(up.get('c'+x,0.),lift*1.05*l+up.get('y'+x,0.),(12 if r>0 else 30)*r,A*s)
        b=2*a;c['y']=-.035-bob*C_(b-.5);c['x']=(.012*S_(b-.4) if side else .034*S_(a-.35))*heavy
        return c
    return f
def walk9(H,v):
    side=v=='W';A=VW*TW*.6/2*(1. if side else .80);N=pz(v);up=dict(cR=-.30,cL=.55,yR=-.045,yL=-.06) if side else dict(cR=-.02 if v=='F' else .02,cL=.02 if v=='F' else -.02);w=walk(H,v,TW,A,side,.115 if side else .20,.022 if side else .034,.8 if side else 1.1,up);g=1. if v=='F' else -1.;G=GP[v]
    def f(t,i):
        p=t/TW;a=PI2*p;b=2*a;c=w(t,i);s,l=cane(p);k9=math.exp(-(((p-STP+.5)%1.-.5-.03)/.045)**2);lag=math.exp(-(((p-STP+.5)%1.-.5-.10)/.06)**2)-.6*math.exp(-(((p-STP+.5)%1.-.5-.22)/.07)**2)      # k9: 짚는 순간, lag: 광배가 뒤늦게 흔들린다
        c['y']=c['y']-.010*k9
        if side:
            hx=C_(a-PI2*STP-.35);q=dict(hips=(-1.2+1.0*S_(b-.9),0,0),spine=(-.8,0,0),chest=(-1.0-1.3*S_(b-1.5)-.9*k9,0,0),neck=.5,head=(1.6+1.1*S_(b-1.9)+.8*k9,0,0),armR=(10*hx,0,0),foreR=(6*hx-4*l,0,0),armL=(-13*C_(a-.3),0,0),foreL=(-7*C_(a-.8)+3,0,0),handL=-6*C_(a-1.4),sk=-1.+1.6*S_(b-1.2),pl=(1.,G[0]+.05+.34*s,G[1]+.085*l),hal=(3.4*lag+1.2*S_(b-2.6),-4.*lag,60*p,0,-.008*lag))
        else:
            hx=C_(a-PI2*STP);q=dict(hips=(3.0*S_(a-.3),0,0),spine=(-1.8*S_(a-.3),0,0),chest=(-2.8*S_(a-.6),0,0),neck=0,head=(1.8*S_(a-1.),0,0),armR=(1.5*S_(a-.4),0,g*9*hx),foreR=(1.5*S_(a-.9),0,g*5*hx),armL=(2.5*S_(a-.4),0,-g*20*C_(a-.25)),foreL=(2.5*S_(a-.9),0,-g*9*C_(a-.7)-g*7),handL=3*S_(a-1.5),sk=1.6*S_(a-.8),pl=(1.,G[0]+.012*S_(a),G[1]-g*.085*s+.11*l),hal=(2.8*S_(a-1.4)+1.6*lag,-5.*lag,60*p,0,-.008*lag))
        c=add(add({n:x for n,x in N.items() if n not in('footR','footL','x','y','pl')},c),q);return H.legs(v,c)
    return f
def cover(H,f):
    """앞자락 사슬(c0)이 무릎·정강이보다 앞에 오도록 뿌리 마디를 젖힐 각도. 천이 늦게 따라오는 만큼(.10초) 먼저 민다"""
    C=H.K.C;q=[C.pt['W'][f'c0{i}'] for i in range(3)];p=[q[0][0],q[1][0],q[2][0],q[2][1]];N=24;o=[]
    for k in range(N):
        _,_,W,P=H.K.solve('W',f(TW*k/N,0));h=C.mat('W','hips')[1];d=P['hips'][:2]-h;best=17.
        T=[(P[a][:2]*(1-u)+P[b][:2]*u,r) for a,b in(('shR','ftR'),('shL','ftL')) for u,r in((0.,.085),(.3,.06))]
        for a in np.arange(0,17,.5):
            w=[a,a*.95,a*.6];x=[p[0]+d]
            for i in range(3):x.append(x[-1]+R2(rad(w[i]))@(p[i+1]-p[i]))
            ok=all(np.interp(-t[1],[-c[1] for c in x],[c[0] for c in x])>=t[0]+r for t,r in T if x[-1][1]<t[1]<x[0][1])
            if ok:best=a;break
        o.append(best)
    o=np.array(o);o=np.maximum(o,np.maximum(np.roll(o,1),np.roll(o,-1))*.9);o=np.convolve(np.r_[o[-2:],o,o[:2]],[.1,.2,.4,.2,.1],'valid');return np.roll(o,-int(round(.10/TW*N)))
def wbend(v,H=None):
    """내딛는 다리가 앞자락을 밀고, 뒤로 간 다리가 뒷자락을 끈다"""
    side=v=='W';o={n:[] for n in('c0','c1','c2','c3','md','sl','hz')};cv=cover(H,walk9(H,'W')) if side else None
    if side:print('앞자락 젖힘',np.round(cv[::3],1))
    for k in range(13):
        p=k/12;t=round(p*TW,4);sR,lR,_=gait(p-.03,.6);sL,lL,_=gait(p+.47,.6);fw,bk=max(sR,sL,0),min(sR,sL,0);kk=math.exp(-(((p-STP+.5)%1.-.5-.05)/.07)**2);a=PI2*p
        if side:g=cv[(2*k)%24];o['c0'].append((t,(g,-.05*g-1,-.35*g-2)));o['c1'].append((t,(.45*g+2*bk,.05*g,-.1*g)));o['c2'].append((t,(5*bk,4*bk+3*S_(2*a-1.6),5*S_(2*a-2.6))));o['c3'].append((t,(4*bk+2*S_(2*a-.8),4*S_(2*a-1.9),6*S_(2*a-2.9))));o['md'].append((t,(9*S_(2*a-1.2)+8*kk,)));o['sl'].append((t,(5*C_(a-1.2),6*C_(a-2.))));o['hz'].append((t,(3*S_(2*a-1.),4*S_(2*a-1.8),5*S_(2*a-2.6))))
        else:o['c0'].append((t,(3*S_(a-.8),3*S_(a-1.5),4*S_(a-2.2))));o['c1'].append((t,(3*S_(a-.6),3*S_(a-1.3),3*S_(a-2.))));o['c2'].append((t,(-2+3*S_(a-1.),4*S_(a-1.8),5*S_(a-2.6))));o['c3'].append((t,(1+1.6*S_(a-1.),2.4*S_(a-1.8),3.4*S_(a-2.6))));o['md'].append((t,(11*S_(a-1.1),)));o['sl'].append((t,(5*S_(a-1.2),6*S_(a-2.))));o['hz'].append((t,(3*S_(a-1.),4*S_(a-1.8),5*S_(a-2.6))))
    for q in o.values():q[-1]=(q[-1][0],q[0][1])
    return {str(CI[n]):[[t,*(round(float(x),2) for x in r)] for t,r in q] for n,q in o.items()}
tl=lambda a,b_,c_:dict(spine=a,chest=b_,head=c_,armR=0.,armL=0.)
SH=.088      # 찌르는 원화를 앞으로 옮겨 놓는 거리(뒷발이 그 자리에 남는다)
# ================= ① 찌르기: 지팡이를 뒤로 길게 당겨 낮게 앉았다가, 앞발 깊이 내디디며 자루가 손 안에서 미끄러져 뱀처럼 길어진다 =================
def atk1(H,v):
    T=2.0;o=1.36
    if v=='S':
        q=lambda **k:pz('S',**k);m=lambda **k:pz('SR',**k);r=lambda **k:pz('SA',**k);s1=.215;segs=[(0,'S',VIS['S']),(s1,'SR',VIS['SR']),(.785,'SA',VIS['SA']),(o,'S',VIS['S'])]
        a=[(0,q(pl=True)),(.09,q(x=.03,y=-.035,b=(-2,-1,-2),hd=-3,pl=True,hal=(-3,0,0))),(s1,q(x=-.02,y=-.08,b=(1,1,2),hd=-2,R=(-118,58),w=98,sk=2,L=(-74,-52),hal=(5,0,0)))]
        a2=[(s1,m(x=.05,y=.12,b=(9,5,9),hd=6,R=(172,156),w=82,L=(-60,-20),sl=.12,hal=(5,0,0))),(.36,m(x=-.03,y=.01,b=(1,1,1),hd=1,R=(180,163),w=71,sl=.20,hal=(-4,4,0))),(.47,m(x=-.075,y=-.045,b=(-1,-1,-1),hd=-2,R=(183,166),w=68,sl=.24,L=(-70,8),hal=(1,0,0))),
            (.64,m(x=-.10,y=-.065,b=(-2,-1,-2),hd=-3,R=(184,167),w=67,sl=.25,L=(-69,11),hal=(0,0,0))),(.73,m(x=-.135,y=-.09,b=(-1,0,0),hd=-2,R=(188,170),w=62,sl=.20,L=(-65,18),fR=(.02,.03,-6),hal=(4,0,0))),(.785,m(x=.05,y=-.05,b=(-6,-3,-4),hd=-3,R=(196,172),w=40,sl=-.14,L=(-80,-30),fR=(.20,.07,10),fL=(0,.015,-14),hal=(-6,0,0)))]
        b=[(.785,r(x=-0.140,y=.045,b=(4,3,6),hd=3,R=(-40,24),w=24,L=(200,214),sl=-.34,fR=(-.12,.08,12),fL=(SH-0.18,.02,-8),hal=(6,0,0))),(.822,r(x=-0.080,y=.0,b=(0,0,1),hd=1,R=(-22,0),w=6,sl=-.16,fR=(SH-0.18-.03,.03,8),fL=(SH-0.18,.01,-4),hal=(8,0,0))),
           (.86,r(x=-0.030,y=-.09,b=(-4,-3,-5),hd=-2,R=(-22,-13),w=-8,L=(196,204),sl=.06,fR=(SH-0.18,0,0),fL=(SH-0.18,0,0),hal=(3,0,0))),(.94,r(x=0.000,y=-.12,b=(-6,-4,-7),hd=-1,R=(-21,-15),w=-11,L=(192,198),sl=.13,sk=-2,fR=(SH-0.18,0,0),fL=(SH-0.18,0,0),hal=(-7,3,0))),
           (1.04,r(x=-0.010,y=-.105,b=(-5,-3,-6),hd=0,R=(-22,-15),w=-10,L=(194,201),sl=.10,fR=(SH-0.18,0,0),fL=(SH-0.18,0,0),hal=(2,0,0))),(1.18,r(x=-0.012,y=-.105,b=(-5,-3,-6),hd=0,R=(-22,-15),w=-10,L=(195,202),sl=.09,fR=(SH-0.18,0,0),fL=(SH-0.18,0,0),hal=(0,0,0))),
           (o,r(x=-0.050,y=.015,b=(3,2,5),hd=2,R=(-46,26),w=40,L=(214,226),sl=-.20,fR=(-.02,.05,8),fL=(SH-0.18+.05,.02,-6),hal=(4,0,0)))]
        c=[(o,q(x=.02,y=-.07,b=(-2,-1,-2),hd=0,R=(-98,30),w=74,L=(-104,-96),sk=-1,hal=(4,0,0))),(o+.16,q(x=-.035,y=-.035,b=(2,1,2),hd=2,R=(-78,34),w=88,sl=.03,L=(-98,-90),hal=(-3,0,0))),(o+.27,q(x=.0,y=-.028,b=(0,0,-1),hd=-1,pl=(1.,GP['S'][0],GP['S'][1]),hal=(3,-3,0))),(o+.42,q(x=.0,y=-.004,b=(.4,.3,.5),hd=1,pl=True,hal=(-1,0,0))),(T,q(pl=True))]
        bd=flow(T,.7,1.5,keys=dict(c2=[(0,(0,0,0)),(.30,(-6,-4,-2)),(.72,(4,3,2)),(.84,(-10,-9,-8)),(.98,(9,9,10)),(1.2,(2,3,4)),(1.5,(-6,-5,-4)),(T,(0,0,0))],c3=[(0,(0,0,0)),(.30,(-7,-6,-4)),(.72,(5,4,3)),(.84,(-12,-11,-10)),(1.0,(11,12,12)),(1.22,(2,3,4)),(1.5,(-7,-6,-5)),(T,(0,0,0))],md=[(0,(0,)),(.3,(14,)),(.6,(-4,)),(.80,(-26,)),(.96,(24,)),(1.12,(-10,)),(1.3,(4,)),(T,(0,))],hz=[(0,(0,0,0)),(.30,(8,8,6)),(.7,(-3,-3,-3)),(.83,(-14,-14,-12)),(1.0,(12,12,10)),(1.2,(-3,-3,-3)),(T,(0,0,0))],c0=[(0,(0,0,0)),(.7,(0,0,0)),(.80,(6,5,4)),(.95,(-7,-6,-4)),(1.15,(0,0,0)),(T,(0,0,0))]))
        return T,segs,play(H,segs,[a,a2,b,c],win={0:(.07,.10,.5),1:(.05,.06,.5),2:(.08,.12,.5)}),dict(snap=.72,hit=HIT,bend=bd,grow=glow(T,[(0,.86),(.5,.95),(.80,1.),(1.1,.92),(T,.86)],[(0,.86),(.6,.95),(.84,1.),(1.1,.92),(T,.86)]))
    F=v=='F';M,W=('FR','FA') if F else ('BR','BA');q=lambda **k:pz(v,**k);m=lambda **k:pz(M,**k);r=lambda **k:pz(W,**k);s1=.215;segs=[(0,v,VIS[v]),(s1,M,VIS[M]),(.785,W,VIS[W]),(o,v,VIS[v])];g=1 if F else -1
    a=[(0,q(pl=True)),(.09,q(y=-.04,b=(-g,0,-g),hd=0,pl=True,hal=(0,4,0))),(s1,q(x=-.02,y=-.05,b=(2,1,2),hd=0,R=(-40,50),w=80,tl=tl(3*g,4*g,0),hal=(3,0,0)))]
    if F:
        a2=[(s1,m(y=.09,b=(-1,0,-2),hd=0,w=74,hal=(3,0,0))),(.36,m(y=.0,b=(1,.5,1),hd=0,w=58,hal=(-3,0,0))),(.47,m(x=.01,y=-.05,b=(1,1,2),hd=0,w=52,sl=-.04,L=(-110,-96),hal=(0,-3,0))),(.64,m(x=.015,y=-.07,b=(1,1,2.5),hd=0,w=50,sl=-.06,L=(-112,-100),hal=(0,0,0))),(.73,m(x=.025,y=-.10,b=(2,1,4),hd=1,w=47,sl=-.10,L=(-116,-106),fL=(0,.02,0),hal=(3,0,0))),(.785,m(x=-.02,y=-.03,b=(-1,-1,-2),hd=0,w=52,sl=-.08,L=(-100,-90),fL=(0,.08,0),hal=(-4,0,0)))]
        b=[(.785,r(x=.0,y=.10,b=(2,1,3),hd=1,w=14,sl=-.30,tl=tl(0,0,0),fL=(0,.08,0),hal=(-3,0,0))),(.822,r(x=-.005,y=.03,b=(0,0,0),hd=0,w=-34,sl=-.12,tl=tl(4,5,-3),fL=(0,.03,0),hal=(0,4,0))),(.86,r(x=-.12,y=-.09,b=(-2,-1,-3),hd=-1,w=-62,sl=.04,tl=tl(8,11,-8),hal=(3,-4,0))),(.94,r(x=-.14,y=-.125,b=(-3,-2,-4),hd=-1,w=-72,sl=.09,tl=tl(10,14,-10),hal=(-4,-6,0))),(1.04,r(x=-.135,y=-.10,b=(-2,-1,-3),hd=-1,w=-69,sl=.07,tl=tl(8,12,-8),hal=(1,0,0))),(1.18,r(x=-.135,y=-.10,b=(-2,-1,-3),hd=-1,w=-70,sl=.06,tl=tl(8,12,-8),hal=(0,0,0))),(o,r(x=.0,y=.05,b=(1,0,2),hd=0,w=6,sl=-.18,tl=tl(1,2,0),fL=(0,.04,0),hal=(3,0,0)))]
        c=[(o,q(x=.0,y=-.07,b=(-1,0,-2),hd=0,R=(-58,40),w=72,tl=tl(2,3,0),hal=(3,0,0))),(o+.16,q(x=.01,y=-.03,b=(.5,.5,1),hd=0,w=90,sl=.05,hal=(-3,0,0))),(o+.27,q(y=-.025,pl=True,hal=(2,-3,0))),(o+.42,q(y=-.004,pl=True,hal=(-1,0,0))),(T,q(pl=True))]
        gr=dict(wpn=[[0,1],[.7849,1],[.785,.70],[.822,.86],[.86,1.06],[.92,1.14],[1.0,1.10],[1.18,1.08],[1.3599,.72],[o,1],[T,1]],chest=[[0,1],[.70,.975],[.785,1],[.86,1.05],[.95,1.065],[1.18,1.05],[o,1],[T,1]])
    else:
        a2=[(s1,m(y=.09,b=(1,0,2),hd=0,w=78,hal=(3,0,0))),(.36,m(y=.0,b=(-1,0,-1),hd=0,w=66,hal=(-3,0,0))),(.47,m(x=-.02,y=-.05,b=(-1,-1,-2),hd=0,w=62,sl=-.04,hal=(0,-3,0))),(.64,m(x=-.025,y=-.07,b=(-1,-1,-2),hd=0,w=60,sl=-.07,hal=(0,0,0))),(.73,m(x=-.04,y=-.10,b=(0,-1,-1),hd=0,w=58,sl=-.12,fR=(0,.02,0),hal=(3,0,0))),(.785,m(x=.02,y=-.02,b=(-3,-2,-3),hd=0,w=60,sl=-.12,fR=(.02,.07,0),hal=(-4,0,0)))]
        b=[(.785,r(x=-.02,y=.02,b=(1,1,2),hd=0,R=(14,38),w=60,sl=-.34,tl=tl(0,0,0),fR=(.02,.06,0),hal=(-3,0,0))),(.822,r(x=.01,y=.015,b=(0,0,0),hd=0,R=(26,42),w=60,sl=-.14,tl=tl(-4,-5,3),fR=(0,.03,0),hal=(0,4,0))),(.86,r(x=.045,y=.0,b=(-2,-1,-2),hd=0,R=(34,45),w=60,sl=.05,tl=tl(-8,-10,6),hal=(3,3,0))),(.94,r(x=.055,y=.0,b=(-3,-1,-3),hd=0,R=(36,46),w=60,sl=.12,tl=tl(-10,-12,8),hal=(-4,4,0))),(1.04,r(x=.05,y=-.005,b=(-2,-1,-2),hd=0,w=60,sl=.09,tl=tl(-8,-10,6),hal=(1,0,0))),(1.18,r(x=.05,y=-.005,b=(-2,-1,-2),hd=0,w=60,sl=.08,tl=tl(-8,-10,6),hal=(0,0,0))),(o,r(x=.0,y=.02,b=(0,0,0),hd=0,R=(-8,34),w=70,sl=-.16,tl=tl(-1,-1,0),fR=(0,.03,0),hal=(3,0,0)))]
        c=[(o,q(x=.0,y=-.06,b=(1,0,2),hd=0,R=(-40,36),w=78,tl=tl(-2,-3,0),hal=(3,0,0))),(o+.16,q(x=-.01,y=-.03,b=(-.5,0,-1),hd=0,w=88,sl=.05,hal=(-3,0,0))),(o+.27,q(y=-.025,pl=True,hal=(2,3,0))),(o+.42,q(y=-.004,pl=True,hal=(-1,0,0))),(T,q(pl=True))]
        gr=dict(wpn=[[0,1],[.7849,1],[.785,.96],[.86,.88],[.95,.86],[1.18,.88],[1.3599,.96],[o,1],[T,1]],chest=[[0,1],[.72,1.02],[.785,1],[.86,.97],[.95,.96],[1.18,.97],[o,1],[T,1]])
    gr.update(glow(T,[(0,.86),(.5,.95),(.80,1.),(1.1,.92),(T,.86)],[(0,.86),(.6,.95),(.84,1.),(1.1,.92),(T,.86)]));o9=lambda k:[(0,(0,0,0)),(.45,(-3*k,-2*k,-1*k)),(.76,(4*k,3*k,2*k)),(.92,(-9*k,-8*k,-7*k)),(1.12,(3*k,3*k,3*k)),(T,(0,0,0))]
    return T,segs,play(H,segs,[a,a2,b,c],win={0:(.07,.10,.5),1:(.05,.06,.5),2:(.08,.12,.5)}),dict(snap=.72,hit=HIT,grow=gr,bend=flow(T,.7,1.5,keys=dict(c2=o9(1.),c3=o9(-1.),md=[(0,(0,)),(.3,(9,)),(.6,(-3,)),(.82,(-14,)),(.98,(14,)),(1.2,(-5,)),(T,(0,))])))
# ================= ② 후려 긋기: 두 손으로 머리 위 높이 감아 올렸다가, 갈고리로 비스듬히 내려 긋는다 =================
def slam(H,v):
    T=2.15;o=1.44;two_=lambda w,s=-.36:dict(lg=(w,s))
    if v=='S':
        q=lambda **k:pz('S',**k);r=lambda **k:pz('SA',**k);segs=[(0,'S',VIS['S']),(.785,'SA',VIS['SA']),(o,'S',VIS['S'])]
        a=[(0,q(pl=True)),(.10,q(x=.03,y=-.05,b=(-3,-2,-3),hd=-4,pl=True,hal=(-4,0,0))),(.24,q(x=-.02,y=-.02,b=(1,1,2),hd=2,R=(-18,58),w=92,sl=.0,L=(-52,-4),hal=(5,0,0),**two_(.35))),(.38,q(x=-.06,y=.02,b=(5,3,6),hd=5,R=(52,84),w=120,sl=.06,L=(-20,14),hal=(3,0,0),**two_(1.))),
           (.50,q(x=-.075,y=.03,b=(6,4,7),hd=5,R=(60,90),w=134,sl=.08,L=(-10,16),hal=(-3,0,0),**two_(1.))),(.64,q(x=-.085,y=.035,b=(6.5,4,7.5),hd=5,R=(62,92),w=138,sl=.08,L=(-10,16),hal=(0,0,0),**two_(1.))),(.73,q(x=-.105,y=.045,b=(8,5,9),hd=6,R=(66,97),w=146,sl=.08,L=(-6,20),sk=1,hal=(4,0,0),**two_(1.))),(.785,q(x=.05,y=.0,b=(-3,-1,0),hd=0,R=(56,80),w=112,sl=.04,L=(-30,0),sk=3,hal=(-7,0,0),**two_(.8)))]
        b=[(.785,r(x=-0.140,y=.17,b=(6,4,9),hd=4,R=(56,74),w=96,L=(-52,-16),sl=.0,sk=4,fR=(-.14,.10,12),fL=(SH-0.18,.02,-8),hal=(8,0,0))),(.822,r(x=-0.100,y=.06,b=(1,1,2),hd=0,R=(26,34),w=50,L=(-96,-70),sl=.02,sk=3,fR=(SH-0.18-.03,.03,6),fL=(SH-0.18,0,0),hal=(8,0,0))),(.86,r(x=0.020,y=-.05,b=(-6,-4,-6),hd=-5,R=(-8,-12),w=-3,L=(-150,-140),sl=.05,fR=(SH-0.18,0,0),fL=(SH-0.18,0,0),hal=(4,0,0))),
           (.94,r(x=0.055,y=-.115,b=(-9,-6,-10),hd=-7,R=(-28,-34),w=-34,L=(188,196),sl=.05,sk=-3,fR=(SH-0.18,0,0),fL=(SH-0.18,0,0),hal=(-9,4,0))),(1.04,r(x=0.045,y=-.095,b=(-8,-5,-8),hd=-5,R=(-25,-30),w=-29,L=(190,199),sl=.04,sk=-1,fR=(SH-0.18,0,0),fL=(SH-0.18,0,0),hal=(3,0,0))),(1.24,r(x=0.042,y=-.095,b=(-8,-5,-8),hd=-4,R=(-25,-30),w=-30,L=(191,200),sl=.04,fR=(SH-0.18,0,0),fL=(SH-0.18,0,0),hal=(0,0,0))),
           (o,r(x=-0.050,y=.01,b=(2,1,3),hd=1,R=(-52,10),w=26,L=(212,224),sl=-.06,sk=2,fR=(-.02,.05,8),fL=(SH-0.18+.05,.02,-6),hal=(4,0,0)))]
        c=[(o,q(x=.02,y=-.08,b=(-3,-2,-3),hd=-1,R=(-100,22),w=66,L=(-102,-94),sk=-1,hal=(4,0,0))),(o+.17,q(x=-.035,y=-.035,b=(2,1,2),hd=2,R=(-78,34),w=88,sl=.03,hal=(-3,0,0))),(o+.29,q(y=-.028,b=(0,0,-1),hd=-1,pl=True,hal=(3,-3,0))),(o+.46,q(y=-.004,b=(.4,.3,.5),hd=1,pl=True,hal=(-1,0,0))),(T,q(pl=True))]
        K9=dict(c2=[(0,(0,0,0)),(.38,(-5,-4,-3)),(.72,(3,3,3)),(.84,(-11,-10,-9)),(1.0,(9,10,10)),(1.25,(1,2,3)),(1.55,(-6,-5,-4)),(T,(0,0,0))],c3=[(0,(0,0,0)),(.38,(-6,-5,-4)),(.72,(4,3,3)),(.84,(-13,-12,-11)),(1.0,(11,12,12)),(1.25,(1,2,3)),(1.55,(-7,-6,-5)),(T,(0,0,0))],md=[(0,(0,)),(.3,(-8,)),(.55,(5,)),(.80,(-24,)),(.98,(24,)),(1.15,(-10,)),(1.35,(4,)),(T,(0,))],hz=[(0,(0,0,0)),(.36,(-8,-8,-6)),(.7,(3,3,3)),(.84,(-13,-13,-11)),(1.0,(12,12,10)),(1.25,(-3,-3,-3)),(T,(0,0,0))],sl=[(0,(0,0)),(.4,(24,14)),(.7,(16,8)),(.785,(0,0)),(.9,(10,8)),(T,(0,0))])
        return T,segs,play(H,segs,[a,b,c],win={0:(.05,.06,.5),1:(.08,.12,.5)}),dict(snap=.72,hit=HIT,bend=flow(T,.7,1.5,keys=K9),grow=glow(T,[(0,.86),(.5,.95),(.80,1.),(1.1,.92),(T,.86)],[(0,.86),(.6,.95),(.84,1.),(1.1,.92),(T,.86)]))
    F=v=='F';W='FA' if F else 'BA';q=lambda **k:pz(v,**k);r=lambda **k:pz(W,**k);segs=[(0,v,VIS[v]),(.785,W,VIS[W]),(o,v,VIS[v])];g=1 if F else -1
    a=[(0,q(pl=True)),(.10,q(y=-.05,b=(-1,0,-2),hd=0,pl=True,hal=(0,4,0))),(.24,q(x=-.01,y=-.02,b=(1,0,1),hd=0,R=(0,66),w=90,hal=(4,0,0),**two_(.3,-.45))),(.38,q(x=-.02,y=.02,b=(2,1,3),hd=1,R=(52,104),w=112,sl=.06,L=(-20,70),hal=(-2,0,0),**two_(1.,-.50))),(.50,q(x=-.025,y=.03,b=(3,2,4),hd=1,R=(58,112),w=124,sl=.08,L=(-10,74),hal=(0,0,0),**two_(1.,-.50))),(.64,q(x=-.03,y=.035,b=(3,2,5),hd=1,R=(60,114),w=127,sl=.08,L=(-10,74),hal=(0,0,0),**two_(1.,-.50))),
       (.73,q(x=-.04,y=.05,b=(4,3,6),hd=2,R=(64,118),w=134,sl=.08,L=(-6,78),hal=(3,0,0),**two_(1.,-.50))),(.785,q(x=.0,y=.0,b=(0,0,0),hd=0,R=(50,92),w=104,L=(-60,0),hal=(-4,0,0),**two_(.6,-.45)))]
    if F:
        b=[(.785,r(x=.0,y=.14,b=(3,2,5),hd=2,R=(60,40),w=96,sl=-.10,tl=tl(-3,-3,2),fL=(0,.08,0),hal=(-3,0,0))),(.822,r(x=.0,y=.05,b=(1,0,1),hd=0,R=(20,30),w=36,sl=-.02,tl=tl(3,4,-3),fL=(0,.02,0),hal=(0,4,0))),(.86,r(x=-.12,y=-.08,b=(-2,-1,-3),hd=-1,w=-56,sl=.03,tl=tl(9,12,-9),hal=(4,-5,0))),(.94,r(x=-.13,y=-.125,b=(-3,-2,-5),hd=-1,w=-66,sl=.05,tl=tl(12,16,-12),hal=(-6,-7,0))),(1.04,r(x=-.125,y=-.10,b=(-2,-2,-4),hd=-1,w=-61,sl=.04,tl=tl(10,14,-10),hal=(2,0,0))),(1.24,r(x=-.125,y=-.10,b=(-2,-2,-4),hd=-1,w=-62,sl=.04,tl=tl(10,14,-10),hal=(0,0,0))),(o,r(x=.0,y=.04,b=(1,0,2),hd=0,w=16,sl=-.12,tl=tl(1,2,0),fL=(0,.04,0),hal=(3,0,0)))]
        gr=dict(wpn=[[0,1],[.7849,1],[.785,.74],[.822,.88],[.86,1.06],[.92,1.14],[1.0,1.10],[1.24,1.08],[1.4399,.72],[o,1],[T,1]],chest=[[0,1],[.72,.985],[.785,1],[.86,1.05],[.95,1.07],[1.24,1.055],[o,1],[T,1]])
    else:
        b=[(.785,r(x=-.01,y=.06,b=(-1,0,-1),hd=0,R=(66,80),w=112,sl=-.02,tl=tl(2,3,0),fR=(.02,.06,0),hal=(-3,0,0))),(.822,r(x=.02,y=.02,b=(-2,-1,-2),hd=0,R=(44,58),w=74,sl=.0,tl=tl(-4,-5,3),fR=(0,.02,0),hal=(0,4,0))),(.86,r(x=.055,y=-.035,b=(-4,-2,-5),hd=-1,R=(20,14),w=26,sl=.03,tl=tl(-10,-13,8),hal=(4,4,0))),(.94,r(x=.07,y=-.07,b=(-5,-3,-7),hd=-2,R=(8,-2),w=0,sl=.05,tl=tl(-13,-16,10),hal=(-6,5,0))),(1.04,r(x=.065,y=-.055,b=(-4,-3,-6),hd=-1,R=(11,2),w=6,sl=.04,tl=tl(-11,-14,9),hal=(2,0,0))),(1.24,r(x=.065,y=-.055,b=(-4,-3,-6),hd=-1,R=(11,2),w=5,sl=.04,tl=tl(-11,-14,9),hal=(0,0,0))),(o,r(x=.0,y=.02,b=(0,0,0),hd=0,R=(-10,30),w=56,sl=-.04,tl=tl(-1,-1,0),fR=(0,.03,0),hal=(3,0,0)))]
        gr=dict(wpn=[[0,1],[.7849,1],[.785,.97],[.86,.90],[.95,.88],[1.24,.90],[1.4399,.97],[o,1],[T,1]],chest=[[0,1],[.72,1.015],[.785,1],[.86,.97],[.95,.96],[1.24,.97],[o,1],[T,1]])
    c=[(o,q(x=.0,y=-.08,b=(-g,0,-2*g),hd=0,R=(-52,36),w=70,tl=tl(2*g,3*g,0),hal=(3,0,0))),(o+.17,q(x=.0,y=-.03,b=(.5*g,.5*g,g),hd=0,w=90,sl=.05,hal=(-3,0,0))),(o+.29,q(y=-.025,pl=True,hal=(2,-3*g,0))),(o+.46,q(y=-.004,pl=True,hal=(-1,0,0))),(T,q(pl=True))]
    gr.update(glow(T,[(0,.86),(.5,.95),(.80,1.),(1.1,.92),(T,.86)],[(0,.86),(.6,.95),(.84,1.),(1.1,.92),(T,.86)]));o9=lambda k:[(0,(0,0,0)),(.45,(-3*k,-2*k,-1*k)),(.76,(4*k,3*k,2*k)),(.92,(-9*k,-8*k,-7*k)),(1.12,(3*k,3*k,3*k)),(T,(0,0,0))]
    return T,segs,play(H,segs,[a,b,c],win={0:(.05,.06,.5),1:(.09,.12,.5)}),dict(snap=.72,hit=HIT,grow=gr,bend=flow(T,.7,1.5,keys=dict(c2=o9(1.),c3=o9(-1.),md=[(0,(0,)),(.3,(9,)),(.6,(-3,)),(.82,(-14,)),(.98,(14,)),(1.2,(-5,)),(T,(0,))])))
# ================= ③ 시전: 지팡이를 땅에 찍어 세우고 빈손을 들어 올린다. 유리통이 차례로 밝아지고 광배가 빨리 돈다 =================
def cast(H,v):
    T=2.45;q=lambda **k:pz(v,**k);segs=[(0,v,VIS[v])];g=1 if v=='F' else -1;G=GP[v];up_=lambda h:(1.,G[0],G[1]+h);g9=1. if v=='S' else 0.
    if v=='S':U0,U1,U2,U3=(-58,24),(-12,62),(0,70),(-6,14)
    else:U0,U1,U2,U3=(-120,-160),(-158,112),(-164,100),(-150,84)
    z9=lambda a,b:dict(tz=dict(armL=a,foreL=b)) if v=='F' else {}
    a=[(0,q(pl=True)),(.12,q(y=.012,b=(1,.5,1),hd=1,pl=up_(.05),hal=(0,0,0))),(.22,q(y=.02,b=(1.5,1,1.5),hd=2,pl=up_(.12),hal=(3,0,0))),(.29,q(y=-.05,b=(-2,-1,-2),hd=-4,pl=True,sk=1,hal=(-6,-4,10))),(.38,q(y=-.02,b=(0,0,0),hd=-2,pl=True,L=U0,hal=(4,0,30))),(.58,q(y=.012,b=(1.5,1,2.5),hd=4,pl=True,L=U1,hL=4,hal=(-2,10,140,-.015*g9,.035))),(.76,q(y=.02,b=(2,1.5,3),hd=6,pl=True,L=U2,hL=8,hal=(0,20,280,-.03*g9,.07))),(.90,q(x=-.015,y=.026,b=(3,2,4),hd=7,pl=True,L=(U2[0]-4,U2[1]+8) if v=='S' else (U2[0]-4,U2[1]-6),hL=12,hal=(2,27,400,-.04*g9,.10))),
       (REL,q(x=.02,y=-.03,b=(-3,-2,-4),hd=-5,pl=True,L=U3,hL=-10,sk=-1,tl=None if v=='S' else tl(5*g,7*g,-2*g),hal=(-6,18,480,-.03*g9,.085),**z9(18,28))),(1.06,q(x=.028,y=-.045,b=(-4,-2.5,-5),hd=-6,pl=True,L=(U3[0]-3,U3[1]-8),hL=-14,sk=-1,tl=None if v=='S' else tl(6*g,9*g,-3*g),hal=(4,24,560,-.035*g9,.095),**z9(22,32))),(1.18,q(x=.022,y=-.03,b=(-3,-2,-4),hd=-4,pl=True,L=(U3[0]-1,U3[1]-4),hL=-8,tl=None if v=='S' else tl(4*g,6*g,-2*g),hal=(-2,22,640,-.03*g9,.085),**z9(18,26))),(1.46,q(x=.018,y=-.026,b=(-2.5,-2,-3.5),hd=-3,pl=True,L=(U3[0]-3,U3[1]-8),hL=-6,tl=None if v=='S' else tl(3*g,5*g,-2*g),hal=(0,16,730,-.02*g9,.06),**z9(14,20))),
       (1.86,q(x=.0,y=-.004,b=(.6,.4,.8),hd=1,pl=True,L=(-84,-60) if v=='S' else (PD[v]['upL']-6,PD[v]['foL']-18),hal=(2,0,770))),(2.14,q(x=.0,y=-.012,b=(-.4,0,-.4),hd=0,pl=True,hal=(-1,0,778))),(T,q(pl=True,hal=(0,0,780)))]
    def ex(t,i):
        k=smooth((t-.42)/.2)*(1-smooth((t-.93)/.05))*.6+smooth((t-REL-.01)/.03)*(1-smooth((t-1.40)/.25));return dict(x=.003*k*S_(t*78),head=(.7*k*S_(t*66),0,0),chest=(.4*k*S_(t*74+1),0,0),handL=2.2*k*S_(t*58+2))
    A=[(0,.86),(.29,.80),(.42,1.),(.98,1.12),(1.15,1.04),(1.6,.94),(T,.86)];B_=[(0,.86),(.52,.78),(.66,1.),(.98,1.12),(1.2,1.04),(1.7,.94),(T,.86)]
    o9=lambda k:[(0,(0,0,0)),(.27,(4*k,3*k,2*k)),(.36,(-6*k,-6*k,-4*k)),(.60,(-11*k,-11*k,-9*k)),(.90,(-15*k,-14*k,-12*k)),(1.03,(-4*k,3*k,8*k)),(1.14,(-10*k,-7*k,-4*k)),(1.45,(-7*k,-6*k,-5*k)),(1.9,(3*k,3*k,3*k)),(T,(0,0,0))]
    return T,segs,play(H,segs,[a],ex),dict(snap=.90,hit=REL,grow={**glow(T,A,B_),'halo':[[0,1],[.36,1],[.60,1.10],[.90,1.24],[1.0,1.34],[1.12,1.22],[1.46,1.12],[1.86,1],[T,1]]},bend=flow(T,1.1,3.,keys=dict(c2=o9(1.),c3=o9(1.1) if v=='S' else o9(-.62),md=[(0,(0,)),(.24,(-5,)),(.36,(9,)),(.55,(-6,)),(.8,(3,)),(1.03,(16,)),(1.2,(-9,)),(1.4,(5,)),(T,(0,))])))
# ================= 맞음: 광배가 먼저 기울고 몸이 뒤따라 꺾인다 =================
def hit(H,v):
    q=lambda **k:pz(v,**k);segs=[(0,v,VIS[v])]
    if v=='S':a=[(0,q(pl=True)),(.045,q(x=-.01,y=0,b=(1,1,3),hd=9,pl=True,hal=(19,8,0,-.03,.012))),(.11,q(x=-.075,y=-.02,b=(6,4,9),hd=21,L=(-52,-10),pl=True,sk=-3,hal=(9,3,0,-.01,.0))),(.20,q(x=-.07,y=-.065,b=(2,1,2),hd=3,L=(-74,-40),pl=True,sk=2,hal=(-15,-6,0,.01,-.01))),(.34,q(x=-.02,y=-.045,b=(-4,-2,-4),hd=-9,L=(-100,-92),pl=True,sk=1,hal=(9,4,0))),(.48,q(x=.0,y=-.012,b=(.6,.4,1),hd=2,pl=True,hal=(-4,0,0))),(.62,q(pl=True))]
    else:
        g=1 if v=='F' else -1;Ul,Fl=PD[v]['upL'],PD[v]['foL'];a=[(0,q(pl=True)),(.045,q(x=-.01*g,y=0,b=(1*g,1*g,2*g),hd=5*g,pl=True,tl=tl(-4*g,-6*g,-10*g),hal=(17*g,12*g,0,-.02*g,.012))),(.11,q(x=-.055*g,y=-.03,b=(4*g,3*g,6*g),hd=12*g,L=(Ul-24*g,Fl-40*g),pl=True,sk=-2*g,tl=tl(-9*g,-13*g,-14*g),hal=(9*g,4*g,0))),(.20,q(x=-.05*g,y=-.08,b=(1*g,1*g,2*g),hd=-3*g,L=(Ul-12*g,Fl-18*g),pl=True,tl=tl(5*g,8*g,12*g),hal=(-13*g,-6*g,0))),(.34,q(x=-.01*g,y=-.045,b=(-2*g,-1*g,-2*g),hd=-4*g,pl=True,tl=tl(4*g,5*g,-2*g),hal=(7*g,0,0))),(.48,q(y=-.012,pl=True,hal=(-3*g,0,0))),(.62,q(pl=True))]
    m=[(0,(0,)),(.10,(-24,)),(.24,(20,)),(.40,(-9,)),(.62,(0,))]
    return .62,segs,play(H,segs,[a]),dict(grow=glow(.62,[(0,.86),(.08,.55),(.3,.98),(.62,.86)],[(0,.86),(.12,.60),(.36,.98),(.62,.86)]),bend={str(CI['md']):[[t,*x] for t,x in m],str(CI['hz']):[[0,0,0,0],[.11,-12,-12,-10],[.26,9,9,8],[.44,-3,-3,-3],[.62,0,0,0]]})
# ================= 쓰러짐: 약의 빛이 꺼지고, 지팡이에 매달려 무릎 꿇고, 광배가 떨어져 구르다 눕고, 옷이 그 위로 무너진다 =================
def death(H,v):
    T=3.1;s2=.60;u=lambda **k:pz('K',**k);g=1 if v=='F' else -1;segs=[(0,v,VIS[v]),(s2,'K',VIS['K'])];q=lambda **k:pz(v,**k);GK=GP['K'];yw=0. if v=='S' else -28.*g;Lw=LEN[0]
    if v=='S':a=[(0,q(pl=True)),(.05,q(x=-.015,b=(1,1,4),hd=12,pl=True,hal=(20,8,0,-.03,.01))),(.13,q(x=-.085,y=-.02,b=(7,5,11),hd=25,L=(-44,0),pl=True,sk=-3,hal=(8,3,0))),(.27,q(x=-.075,y=-.075,b=(1,0,0),hd=0,L=(-64,-22),pl=True,sk=2,hal=(-13,-5,0))),(.42,q(x=-.015,y=-.10,b=(-4,-3,-5),hd=-9,L=(-80,-44),pl=True,hal=(7,4,0))),(s2,q(x=.0,y=-.30,b=(-9,-6,-9),hd=-15,L=(-74,-34),pl=True,sk=-2,hal=(-1,8,0)))]
    else:
        F=v=='F';Ul,Fl=PD[v]['upL'],PD[v]['foL'];a=[(0,q(pl=True)),(.05,q(x=-.01*g,b=(1*g,1*g,2*g),hd=6*g,pl=True,tl=tl(-5*g,-7*g,-12*g),hal=(18*g,12*g,0))),(.13,q(x=-.05*g,y=-.03,b=(4*g,3*g,7*g),hd=13*g,L=(Ul-24*g,Fl-40*g),pl=True,tl=tl(-9*g,-13*g,-13*g),hal=(8*g,3*g,0))),(.27,q(x=-.02*g,y=-.10,b=(1*g,0,1*g),hd=-2*g,ty=g*6,L=(Ul-10*g,Fl-14*g),pl=True,tl=tl(4*g,7*g,9*g),hal=(-12*g,-5,0))),(.42,q(x=.0,y=-.10,b=(-1,-1,-2),hd=-3,ty=g*(15 if F else 10),pl=True,tl=tl(3*g,4*g,4*g),hal=(6*g,0,0))),(s2,q(x=.03,y=-.29,b=(-5,-3,-6),hd=-8,ty=g*(28 if F else 22),pl=True,tl=tl(2*g,3*g,3*g),hal=(-3,0,0)))]
    # 지팡이가 넘어지는 자리: 물미를 땅에 둔 채 앞으로 눕는다
    fall=lambda a,dx=0.:dict(drop=(1.,GK[0]+dx+C_(rad(a))*Lw,GK[1]+max(.045,S_(rad(a))*Lw+.03),a));k0=dict(drop=(0.,GK[0]+C_(rad(84))*Lw,GK[1]+S_(rad(84))*Lw,84));hx,hy=K_HALO()
    LK=(-76,-34);hd_=lambda w,x,y,tz,tx,sp:dict(hdrop=(w,x,y,tz,tx,sp))
    b=[(s2,u(x=-.02,y=.24,b=(8,5,8),hd=8,ty=yw,pl=True,L=LK,sk=3,hal=(4,8,0),**k0)),(.72,u(x=.0,y=-.01,hd=0,pl=True,L=LK,ty=yw*.15,hal=(4,18,0),**k0)),(.80,u(x=.025,y=-.07,b=(-5,-4,-6),hd=-14,pl=True,L=LK,sk=-2,hal=(2,28,0),**k0)),(.94,u(x=.01,y=.004,b=(1,1,1),hd=-3,pl=True,L=LK,hal=(16,24,0),**k0)),
       (1.10,u(x=.012,y=-.02,b=(-1,-1,-2),hd=-9,pl=True,L=LK,hal=(2,24,0,.02,0),**{**k0,**hd_(0.,hx+.05,hy+.02,-30,-62,0)})),(1.20,u(x=.012,y=-.028,b=(-2,-2,-3),hd=-13,pl=True,L=LK,**{**k0,**hd_(1.,hx+.10,hy+.03,-46,-58,20)})),(1.32,u(x=.015,y=-.02,b=(-2,-1,-3),hd=-12,pl=True,L=LK,**{**k0,**hd_(1.,hx+.30,hy-.28,-78,-52,60)})),
       (1.45,u(x=.02,y=-.03,b=(-3,-2,-4),hd=-15,pl=True,L=LK,**{**k0,**hd_(1.,hx+.42,.245,-90,-30,95)})),(1.54,u(x=.035,y=-.05,b=(-4,-3,-5),hd=-18,pl=(1.,GK[0],GK[1]),L=LK,**{**k0,**hd_(1.,hx+.52,.35,-90,-26,130)})),(1.64,u(x=.06,y=-.085,b=(-7,-6,-8),hd=-30,pl=(0.,GK[0],GK[1]),R=(-40,-20),L=(-46,-24),**{**fall(72),**hd_(1.,hx+.64,.243,-90,-24,190)})),
       (1.80,u(x=.13,y=-.20,b=(-16,-14,-17),hd=-54,R=(-60,-40),L=(-52,-20),sk=3,fL=(-.05,0,4),**{**fall(38),**hd_(1.,hx+.80,.243,-90,-26,270)})),(1.92,u(x=.18,y=-.345,b=(-26,-23,-26),hd=-82,R=(-72,-44),L=(-44,-14),sk=2,fL=(-.10,0,8),fR=(.05,0,0),**{**fall(1),**hd_(1.,hx+.90,.236,-86,-34,330)})),(2.02,u(x=.18,y=-.315,b=(-24,-21,-24),hd=-75,R=(-68,-38),L=(-48,-18),sk=-1,fL=(-.10,0,8),fR=(.05,0,0),**{**fall(6),**hd_(1.,hx+.965,.19,-60,-52,372)})),
       (2.16,u(x=.19,y=-.362,b=(-27,-24,-27),hd=-86,R=(-70,-40),L=(-42,-12),fL=(-.10,0,8),fR=(.05,0,0),**{**fall(0),**hd_(1.,hx+1.0,.09,-22,-74,404)})),(2.30,u(x=.192,y=-.368,b=(-28,-24.5,-28),hd=-88,R=(-70,-40),L=(-41,-11),fL=(-.10,0,8),fR=(.05,0,0),**{**fall(0),**hd_(1.,hx+1.01,.06,8,-88,424)})),(2.44,u(x=.193,y=-.371,b=(-28.5,-25,-28.5),hd=-89,R=(-69,-39),L=(-40,-10),fL=(-.10,0,8),fR=(.05,0,0),**{**fall(0),**hd_(1.,hx+1.015,.045,-4,-80,436)})),(2.6,u(x=.193,y=-.372,b=(-28.5,-25,-28.5),hd=-89,R=(-69,-39),L=(-40,-10),fL=(-.10,0,8),fR=(.05,0,0),**{**fall(0),**hd_(1.,hx+1.015,.04,0,-83,440)})),(T,u(x=.193,y=-.373,b=(-28.5,-25,-28.5),hd=-89.5,R=(-69,-39),L=(-40,-10),fL=(-.10,0,8),fR=(.05,0,0),**{**fall(0),**hd_(1.,hx+1.015,.04,0,-83,440)}))]
    def ex(t,i):
        k=smooth((t-.95)/.2)*(1-smooth((t-1.56)/.06));return dict(x=.003*k*S_(t*70),chest=(.6*k*S_(t*61+1),0,0),head=(.9*k*S_(t*53),0,0))
    A=[(0,.86),(.06,1.05),(.2,.6),(.34,.8),(.5,.35),(.62,.5),(.86,.02),(T,.02)];B_=[(0,.86),(.1,1.),(.26,.5),(.4,.7),(.62,.25),(.76,.4),(1.05,.02),(T,.02)]
    ks=dict(c0=[(0,(0,0,0)),(1.6,(0,0,0)),(1.90,(20,14,8)),(2.05,(15,10,6)),(T,(24,15,8))],c1=[(0,(0,0,0)),(1.6,(0,0,0)),(1.90,(-12,-15,-10)),(2.05,(-9,-11,-8)),(T,(-15,-17,-12))],c2=[(0,(0,0,0)),(.14,(-8,-7,-5)),(.62,(0,0,0)),(.78,(-9,-8,-6)),(1.4,(0,0,0)),(1.88,(-16,-10,-6)),(2.05,(-10,-6,-2)),(T,(-13,-8,-3))],c3=[(0,(0,0,0)),(.14,(-9,-8,-6)),(.62,(0,0,0)),(.78,(-12,-10,-8)),(1.4,(0,0,0)),(1.86,(-26,-14,-8)),(2.05,(-14,-8,-3)),(T,(-18,-10,-4))],md=[(0,(0,)),(.14,(-24,)),(.32,(16,)),(.62,(0,)),(.80,(20,)),(1.0,(-10,)),(1.4,(0,)),(T,(0,))])
    return T,segs,play(H,segs,[a,b],ex,win={0:(.09,.11,.5)}),dict(grow=glow(T,A,B_),bend=flow(T,.5,2.,keys=ks,damp=lambda t:1-.75*smooth((t-1.9)/.6)))
def K_HALO():j=JV['K'];return (j['halo'][0]-j['cx'])/j['PX'],(j['gy']-j['halo'][1])/(j['PX']*C18)
def bake1(K,dur,segs,fn,fps=30):
    N=int(round(dur*fps))+1;T=np.arange(N)/fps;ix=[max(i for i,g in enumerate(segs) if t>=g[0]-1e-6) for t in T];out={n:([],[]) for n in K.bn if K.R.P[n] is not None};cut=[i for i in range(N-1) if ix[i]!=ix[i+1]]
    for k in range(N):
        v=segs[ix[k]][1];Lq,Lp,W,P=K.solve(v,fn(T[k],ix[k]))
        Lp=K.local(W,K.flat(v,W,P))
        for n in out:out[n][0].append(Lp[n]);q=m2q(Lq[n]);o=out[n][1];o.append(-q if o and q@o[-1]<0 else q)
    tr={}
    for n,(p,q) in out.items():
        p=np.array(p);q=np.array(q);r=K.R.J[n]-K.R.J[K.R.P[n]];tp=np.abs(p-r).max()>1e-4;tq=np.abs(q-np.array([0,0,0,1])).max()>1e-4
        if tp or tq:tr[n]=(p if tp else None,q)
    return (T,tr),dict(cut=cut,vis=[[round(g[0],3),g[2],g[1]] for g in segs])
def all_clips(K,only=None):
    for v in JV:C_BASE[v]=(K.C.mat(v,'head')[0],)
    H=Hum(K,dict(F=1,B=-1));out={};meta={};GL=lambda T:glow(T,[(T*i/8,.86+.10*S_(PI2*i/4)) for i in range(9)],[(T*i/8,.86+.10*S_(PI2*i/4-1.4)) for i in range(9)])
    for v in 'SFB':
        for n,(dur,fn,m,vv) in dict(idle=(TI,idle(H,v),dict(bend=flow(TI,1.),grow=GL(TI)),v),walk=(TW,walk9(H,'W' if v=='S' else v),dict(speed=VW,bend=wbend('W' if v=='S' else v,H),grow=GL(TW)),'W' if v=='S' else v)).items():
            c,x=bake1(K,dur,[(0,vv,VIS[vv])],fn,fps=15 if n=='idle' else 30);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n,f in dict(atk1=atk1,atk2=slam,cast=cast,hit=hit,death=death).items():
            dur,segs,fn,m=f(H,v);c,x=bake1(K,dur,segs,fn);out[n+v]=c;meta[n+v]=dict(**m,**x)
    return out,meta
