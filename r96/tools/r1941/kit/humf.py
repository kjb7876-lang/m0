"""영웅 몸(쇄골·손가락·어깨판·팔꿈치·무릎 보조 뼈가 있는 몸)을 Hum 의 조종값으로 움직인다. 팔이 올라가면 쇄골이 따라가고, 손은 손끝이 가리키는 쪽과 손바닥 방향으로 겨눈다."""
import sys;sys.path[:0]=['/tmp/h3','/tmp/kn4']
from hb import *
import hum as _H
from mo import Rx,Ry,Rz,E,m2q,q2m,slerp,fromto,powr,frame,ik2,track,spring
I3=np.eye(3);SX={'R':-1.,'L':1.};D2=math.pi/180
NEW=('hR','hL','gR','gL','cl')
_H.KEYS=tuple(_H.KEYS)+tuple(k for k in NEW if k not in _H.KEYS);_H.N_.update(hR=4,hL=4,gR=4,gL=4,cl=4)
def axr(ax,a):
    ax=nz(ax);c,s=math.cos(a*D2),math.sin(a*D2);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)*c+s*K+(1-c)*np.outer(ax,ax)
def aim(p,y):   # 올림 p(+위), 돌림 y(0 앞, 90 바깥)
    return V(math.cos(p*D2)*math.sin(y*D2),math.sin(p*D2),math.cos(p*D2)*math.cos(y*D2))
class HumF(Hum):
    """덤 조종값: h? = (세기, 손끝 올림, 바깥 돌림, 바깥 기울기), g? = (쥠 0~1, 벌림°, 갈퀴 0~1, 엄지), cl = (오른 쇄골 올림, 앞으로, 왼 쇄골 올림, 앞으로)"""
    def __init__(s,R,**k):
        super().__init__(R,**k);J=s.J;s.HF={};s.pre={}
        for q in 'RL':
            h=J['hand'+q]
            if 'md1'+q not in R.P:continue
            fd=nz(J['md1'+q]-h);ac=nz((J['ix1'+q]-J['pk1'+q])-fd*((J['ix1'+q]-J['pk1'+q])@fd));pn=nz(np.cross(fd,ac));bend=(R.T['md2'+q]-J['md2'+q])/np.linalg.norm(R.T['md2'+q]-J['md2'+q])-fd;pn=pn if pn@bend>0 else -pn;s.HF[q]=(fd,pn,ac)
    def hand(s,q,o):
        """(세기, 손끝 올림, 바깥 돌림, 바깥 기울기): 0 = 손끝 앞·손바닥 아래, 올림 90 = 손끝 위·손바닥 앞"""
        fd,pn,_=s.HF[q];return Ry(SX[q]*o[2])@Rz(-SX[q]*o[3])@Rx(-o[1])@frame(V(0,0,1),V(0,-1,0))@frame(fd,pn).T
    def fingers(s,q,g,fk):
        if q not in s.HF:return
        fd,pn,ac=s.HF[q];J=s.J
        for n,sp in (('ix',1.),('md',.28),('rg',-.42),('pk',-1.25)):
            b1,b2=n+'1'+q,n+'2'+q;f1=nz(J[b2]-J[b1]);ax=nz(np.cross(f1,pn));sg=1 if np.cross(pn,f1)@ac*1.>0 else -1
            a1=-16+92*g[0]+18*g[2];a2=-10+88*g[0]+44*g[2];S=axr(pn,g[1]*sp*(1 if np.cross(pn,fd)@ac>0 else -1));fk(b1,S@axr(ax,a1));f2=nz(s.R.T[b2]-J[b2]);fk(b2,axr(nz(np.cross(f2,pn)),a2))
        b1,b2='tb1'+q,'tb2'+q;f1=nz(J[b2]-J[b1]);ax=nz(np.cross(f1,-ac*.6+pn*.8));fk(b1,axr(pn,-(g[3]-.3*g[0]*40)*(1 if np.cross(pn,f1)@ac<0 else -1)*.0)@axr(ax,-14+44*g[0]-g[3]));fk(b2,axr(ax,-6+46*g[0]+20*g[2]))
    def solve(s,c,y=None):
        J=s.J;R=s.R;W={'root':I3};P={'root':J['root'].copy()};q=y or {}
        def fk(n,Rl=I3,Rw=None,p=None):
            pa=R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]) if p is None else p;W[n]=W[pa]@Rl if Rw is None else Rw
        fk('hips',Rw=E(*c['hipR']),p=J['hips']+c['hip']);fk('spine',E(*c['spi']));fk('chest',E(*c['che']));hd=E(*c['hed'])
        if 'neck' in R.P:fk('neck',powr(hd,.45));fk('head',W['neck'].T@W['chest']@hd)
        else:fk('head',hd)
        for n in s.spr:
            if R.P[n] in P:v=q.get(n,(0,0));fk(n,E(v[0],0,v[1]))
        for ki,k in enumerate('RL'):
            a,f,h=['%s%s'%(b,k) for b in ('arm','fore','hand')];o=c['a'+k];m=V(SX[k],1,1);T=P['chest']+W['chest']@(J[h]+o[:3]*m-J['chest'])
            if 'cla'+k in R.P:
                S0=P['chest']+W['chest']@(J[a]-J['chest']);d=W['chest'].T@nz(T-S0);el=math.degrees(math.asin(np.clip(d[1],-1,1)));up=float(np.interp(el,[-60,-15,30,80],[0,4,15,30]))+c['cl'][ki*2];fw=float(np.clip(d[2]*22,-20,16))+c['cl'][ki*2+1];fk('cla'+k,Ry(-SX[k]*fw)@Rz(SX[k]*up));pa=W['cla'+k];S=P['cla'+k]+pa@(J[a]-J['cla'+k])
            else:S=P['chest']+W['chest']@(J[a]-J['chest'])
            la,lb=np.linalg.norm(J[f]-J[a]),np.linalg.norm(J[h]-J[f]);u=nz(J[h]-J[a]);v=J[f]-J[a];p0=v-u*(v@u);p0=nz(p0) if np.linalg.norm(p0)>.004 else V(0,0,-1)
            # 팔꿈치는 아래·뒤·바깥을 가리킨다(조종값으로 더 벌리거나 든다)
            pole=W['chest']@V(SX[k]*(.42+o[3]),-1.+o[4],-.50);K,T,ov=ik2(S,T,la,lb,pole);q0=nz(np.cross(u,p0));q1=nz(np.cross(nz(T-S),pole));P[a]=S;W[a]=frame(nz(K-S),q1)@frame(nz(v),q0).T;P[f]=K;W[f]=frame(nz(T-K),q1)@frame(nz(J[h]-J[f]),q0).T;P[h]=T;W[h]=W[f]@E(o[5],0,0)
            hh=c['h'+k]
            if hh[0]>1e-4 and k in s.HF:W[h]=slerp(W[h],s.hand(k,hh),float(np.clip(hh[0],0,1)))
            if ov>.004:s.warn['팔'+k]=max(s.warn.get('팔'+k,0),ov)
            s.fingers(k,c['g'+k],fk)
            if 'pa'+k in R.P:fk('pa'+k,powr(W['cla'+k].T@W[a],.34))
            if 'elb'+k in R.P:P['elb'+k]=K;W['elb'+k]=W[a]@powr(W[a].T@W[f],.5)
            if k=='R' and 'sp' in R.P:
                g=c['sp'];Rs=Ry(c['hipR'][1]*g[3]+g[2])@Rz(g[1])@Rx(g[0]);W['handR']=Rs@s.pre.get('grip',I3);P['sp']=P['handR']+W['handR']@(J['sp']-J['handR']);W['sp']=Rs
            f=c['l'+k];th,si,ft=['%s%s'%(b,k) for b in ('th','si','ft')];S=P['hips']+W['hips']@(J[th]-J['hips']);tip=R.T[ft]+f[:3]*m;Rf=Ry(f[4]*SX[k])@Rx(f[3])
            if f[3]<0:hl=J[ft]*V(1,0,1)-V(0,0,.05);A=hl+f[:3]*m+Rf@(J[ft]-hl)
            else:A=tip+Rf@(J[ft]-R.T[ft])
            a,b=np.linalg.norm(J[si]-J[th]),np.linalg.norm(J[ft]-J[si]);u=nz(J[ft]-J[th]);v=J[si]-J[th];p0=v-u*(v@u);p0=nz(p0*V(0,0,1)+V(0,0,.02));pole=nz(p0*.4+(W['hips']@p0)*.6+V(SX[k]*f[5],0,.2));K,T,ov=ik2(S,A,a,b,pole)
            if ov>.004:s.warn['발'+k]=max(s.warn.get('발'+k,0),ov)
            q0=nz(np.cross(u,p0));q1=nz(np.cross(nz(T-S),pole));P[th]=S;W[th]=frame(nz(K-S),q1)@frame(nz(v),q0).T;P[si]=K;W[si]=frame(nz(T-K),q1)@frame(nz(J[ft]-J[si]),q0).T;P[ft]=T;W[ft]=Rf
            if 'kne'+k in R.P:P['kne'+k]=K;W['kne'+k]=W[th]@powr(W[th].T@W[si],.5)
            if 'toe'+k in R.P:fk('toe'+k,Rx(-max(0.,f[3])*.85))
        if s.xf:s.xf(s,c,P,W,fk,q)
        for n in R.order:
            if n not in P:fk(n)
        s.P,s.W=P,W;return P,W
    def drive(s,c):s.solve(c);return {n:[0.,0.] for n in s.spr}
def ribbon(R,names,ts,P,W,hand,pull,loop,seg=.15,sub=8,damp=2.2,floor=.012,wob=(.0,3.),stiff=0.,ph=0.):
    """손목에 묶인 끈: 뒤에서 당기는 힘(pull(t) = 가속도 벡터)을 받는 사슬. 손의 실제 길을 따라 풀어 뼈 돌기로 굽는다"""
    n=len(names);T=ts[-1];M=(len(ts)-1)*sub+1;q=np.linspace(0,T,M);h=q[1]-q[0];J=R.J;an=np.array([p[hand]+w[hand]@(J[names[0]]-J[hand]) for p,w in zip(P,W)])
    from scipy.interpolate import CubicSpline as CS
    A=CS(ts,an)(q);d0=[nz(R.T[b]-J[b]) for b in names];X=np.array([A[0]+sum((d0[i]*seg for i in range(j+1)),V(0,0,0)) for j in range(n)]);Xp=X.copy();g=V(0,-9.8,0);rec=None
    def step(k,a,a1,x,xp,t):
        f=g+pull(t);sd=nz(np.cross(f,V(0,1,.01)) if np.linalg.norm(np.cross(f,V(0,1,.01)))>1e-3 else V(1,0,0));F=np.array([f+sd*wob[0]*math.sin(TAU*wob[1]*t+ph-1.1*j)+np.cross(nz(f),sd)*wob[0]*.6*math.sin(TAU*wob[1]*1.31*t+ph*2-.9*j) for j in range(n)]);v=(x-xp)*(1-damp*h);xn=x+v+F*h*h
        for _ in range(10):
            pv=a1
            for j in range(n):
                d=xn[j]-pv;l=np.linalg.norm(d)+1e-9;e=d*(1-seg/l)
                if j==0:xn[0]-=e
                else:xn[j]-=e*.5;xn[j-1]+=e*.5
                pv=xn[j]
        pv=a1
        for j in range(n):xn[j]=pv+nz(xn[j]-pv)*seg;xn[j][1]=max(xn[j][1],floor);pv=xn[j]
        return xn,x
    for _ in range(int(1.2/h)):X,Xp=step(0,A[0],A[0],X.copy(),Xp,0.)
    for ps in range(4 if loop else 1):
        rec=[X.copy()]
        for k in range(1,M):X,Xp=step(k,A[k-1],A[k],X.copy(),Xp,q[k]);rec.append(X.copy())
        if loop:s9=rec[0]*1
    rec=np.array(rec)
    if loop:e=rec[0]-rec[-1];rec=rec+e[None]*np.linspace(0,1,M)[:,None,None]
    out={b:[] for b in names};ch=[]
    for i in range(len(ts)):
        k=i*sub;pv=A[k];Wp=W[i][hand]
        for j,b in enumerate(names):d=nz(rec[k][j]-pv);w=fromto(Wp@d0[j],d)@Wp;out[b].append(m2q(Wp.T@w));Wp=w;pv=pv+d*seg
    r={}
    for b,v in out.items():
        for i in range(1,len(v)):
            if v[i]@v[i-1]<0:v[i]=-v[i]
        r[b]=(None,np.array(v))
    return r,rec[::sub]
