"""R3760 동작 다섯. 참고 동작에서는 원리만 쟀다(당길 때 몸을 뒤로 눕혔다가 크게 앞으로 접음, 골반이 가슴보다 먼저 돎,
닿는 순간 손이 가장 빠름, 치고 나서 무기 무게에 끌려 늦게 일어남). 자세와 시각은 모두 새로 썼다.
몽둥이가 갈 길을 먼저 정하고 두 팔이 그것을 따라간다. 끈·자락·꽃잎은 용수철로 뒤따른다."""
from model import *
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as Ro
E_=lambda x,y,z:Ro.from_euler('YXZ',[y,x,z],degrees=True).as_matrix()   # x 숙임, y 돌림, z 기울임
def al(a,b):
    a,b=nz(a),nz(b);c=np.cross(a,b);d=a@b
    if d<-.9999:return Ro.from_rotvec(np.pi*nz(np.cross(a,V(.3,.8,.5)))).as_matrix()
    K_=np.array([[0,-c[2],c[1]],[c[2],0,-c[0]],[-c[1],c[0],0]]);return np.eye(3)+K_+K_@K_/(1+d)
def ik(a,c,l1,l2,pole):
    d=c-a;L_=np.linalg.norm(d);m=(l1+l2)*.995
    if L_>m:d=d*m/L_;L_=m
    u=d/L_;x=(l1*l1-l2*l2+L_*L_)/(2*L_);h=np.sqrt(max(0,l1*l1-x*x));p=nz(pole-u*(pole@u));return a+u*x+p*h,a+d
RP={n:J[n][1] for n in NAMES};PA={n:J[n][0] for n in NAMES}
def pose(q):
    """q → 뼈마다 (전체 회전, 자리)"""
    G={};T={};g=lambda k,d=(0,0,0):np.asarray(q.get(k,d),float)
    G['root']=np.eye(3);T['root']=V(0,0,0);G['hips']=E_(*g('hipR'));T['hips']=RP['hips']+g('hip')
    for b,p in (('spine','hips'),('chest','spine'),('neck','chest'),('head','neck')):G[b]=G[p]@E_(*g(b));T[b]=T[p]+G[p]@(RP[b]-RP[p])
    for n,s in (('L',1),('R',-1)):
        h=T['hips']+G['hips']@(RP['th'+n]-RP['hips']);f=g('f'+n,(0,0,0,0,0));an=V(s*.125+f[0],.095+f[1],-.02+f[2]);Rf=E_(f[3],f[4]*s,0)
        # 발끝으로 설 때 바닥 밑으로 들어가지 않게
        low=min((Rf@v)[1] for v in (V(0,-.090,.17),V(0,-.092,-.055)));an[1]=max(an[1],-low+.002);l1,l2=(np.linalg.norm(RP[b+n]-RP[a+n]) for a,b in (('th','si'),('si','ft')))
        k,an2=ik(h,an,l1,l2,G['hips']@V(s*.25,0,1)*.4+Rf@V(s*.1,0,1)*.6);G['th'+n]=al(G['hips']@(RP['si'+n]-RP['th'+n]),k-h)@G['hips'];T['th'+n]=h;G['si'+n]=al(G['th'+n]@(RP['ft'+n]-RP['si'+n]),an2-k)@G['th'+n];T['si'+n]=k;G['ft'+n]=Rf;T['ft'+n]=an2
    wp=g('wp',(-.3,.8,.1));th,ya=g('wd',(-120,0));t=np.radians(th);y=np.radians(ya);wd=V(np.cos(t)*np.sin(y),np.sin(t),np.cos(t)*np.cos(y))   # 몽둥이 끝이 향하는 쪽
    for n,s in (('R',-1),('L',1)):
        a=T['chest']+G['chest']@(RP['ua'+n]+V(*g('sh'+n))-RP['chest']);l1,l2=(np.linalg.norm(RP[b+n]-RP[a_+n]) for a_,b in (('ua','fa'),('fa','ha')));lh=np.linalg.norm(HAND[n]-RP['ha'+n]);w=1. if n=='R' else float(q.get('grip',0))
        free=T['chest']+G['chest']@(g('aL',(.27,-.52,.10))) if n=='L' else None;tg=wp if n=='R' else (wp+wd*q.get('lo',-.17))*w+free*(1-w)
        po=G['chest']@V(*(q.get('po'+n,(s*.8,-.35,-.55))));wr_=tg-nz(tg-a)*lh*.9
        e,wr_=ik(a,wr_,l1,l2,po);G['ua'+n]=al(G['chest']@(RP['fa'+n]-RP['ua'+n]),e-a)@G['chest'];T['ua'+n]=a;G['fa'+n]=al(G['ua'+n]@(RP['ha'+n]-RP['fa'+n]),wr_-e)@G['ua'+n];T['fa'+n]=e;hd=nz(tg-wr_) if np.linalg.norm(tg-wr_)>.03 else nz(wr_-e)
        Gh=al(G['fa'+n]@(HAND[n]-RP['ha'+n]),hd)@G['fa'+n]
        if n=='L':
            Gh=Gh@E_(*g('hL'))
        if w>.5 or n=='R':   # 주먹의 구멍(손 옆 방향)을 자루에 맞춘다
            ax=V(0,0,1.)-nz(HAND[n]-RP['ha'+n])*nz(HAND[n]-RP['ha'+n])[2];cur=Gh@nz(ax);tgt=wd if cur@wd>0 else -wd;k=(w-.5)*2 if n=='L' else 1.;r=Ro.from_matrix(al(cur,tgt)).as_rotvec()*k*.85;Gh=Ro.from_rotvec(r).as_matrix()@Gh
        G['ha'+n]=Gh;T['ha'+n]=wr_
        if n=='R':T['wp']=wr_+Gh@(HAND['R']-RP['haR'])
    ro=np.radians(q.get('wr',0));X_=nz(np.cross(V(0,1,0) if abs(wd[1])<.98 else V(0,0,1),wd));Y_=-wd;Z_=np.cross(X_,Y_);M=np.stack([X_,Y_,Z_],1);G['wp']=M@Ro.from_euler('y',ro).as_matrix()
    pt_=g('pet',(0,0,0,0));hG=G['head']
    for k_,a,x in (('pU',(-1,0,0),0),('pL',(0,1,0),1),('pD',(1,0,0),2),('pR',(0,-1,0),3)):G[k_]=hG@Ro.from_rotvec(np.radians(pt_[x])*-V(*a)).as_matrix();T[k_]=T['head']+hG@(RP[k_]-RP['head'])
    return G,T
# 사슬 물리
KP={'sk':(70.,7.5,.45),'c':(95.,6.0,.32)}
def simulate(fn,D,loop,fps=60,warm=2,grav=1.,floor=True,pin=None):
    n=int(round(D*fps));dt=1/fps;sub=4;S={};out=[]
    lens={nm:[np.linalg.norm((RP.get(f'{nm}{i+1}') if i+1<k else e)-RP[f'{nm}{i}']) for i in range(k)] for nm,k,e in CH}
    N0=n*warm if loop else 24;prev=None
    for f in range(-N0,n+1):
        t=(f*dt)%D if loop else max(0,f*dt)
        if loop and f==n:t=0.
        q_=fn(t);G_,T_=pose(q_);limp=float(q_.get('limp',0))
        for nm,k,e in CH:
            K_,C_,gv=KP['sk' if nm[0]=='s' else 'c'];K_,gv=(K_*(1-.97*limp),gv+(1-gv)*limp) if nm[0]=='c' else (K_,gv);b=PA[f'{nm}0'];pts=[RP[f'{nm}{i}'] for i in range(k)]+[e];rest=np.array([T_[b]+G_[b]@(p-RP[b]) for p in pts])
            if nm[0]=='s':   # 자락은 골반이 아니라 땅을 향해 늘어진다
                o=rest[0];rest=o+(rest-o)*.55+(np.array(pts)-pts[0])*.45
            if nm not in S:S[nm]=[rest.copy(),np.zeros_like(rest),rest.copy()]
            P,Vv,R0_=S[nm]
            for s_ in range(sub):
                u=(s_+1)/sub;R_=R0_*(1-u)+rest*u;h=dt/sub;P[0]=R_[0];Vv[1:]+=h*((R_[1:]-P[1:])*K_/np.arange(1,k+1)[:,None]**.5-Vv[1:]*C_+V(0,-9.8*gv,0));Q=P.copy();P[1:]+=Vv[1:]*h
                if nm[0]=='s':   # 허벅지가 자락을 밀어낸다
                    for m in 'LR':
                        a,b_=T_['th'+m],T_['si'+m];b2=b_*1.12-a*.12
                        for i in range(1,k+1):
                            u_=b2-a;tt=np.clip(((P[i]-a)@u_)/(u_@u_),0,1);d=P[i]-a-u_*tt;l=np.linalg.norm(d);r=.098-.012*tt
                            if l<r:P[i]+=d/max(l,1e-6)*(r-l)
                for i in range(1,k+1):d=P[i]-P[i-1];P[i]=P[i-1]+d*lens[nm][i-1]/np.linalg.norm(d)
                P[1:,1]=np.maximum(P[1:,1],.022+(.07*min(1,limp*1.4) if nm[0]=='s' else 0));Vv[1:]=(P[1:]-Q[1:])/h
            S[nm][2]=rest.copy()
            for i in range(k):
                a=np.asarray(pts[i+1])-pts[i];G_[f'{nm}{i}']=al(G_[b]@a,P[i+1]-P[i])@G_[b];T_[f'{nm}{i}']=P[i].copy()
        if f>=0:out.append((G_,T_))
    return out
def track(keys,D,loop=False):
    """keys: [(때, {값})…]. 빠진 값은 앞 자세(첫 줄)를 잇는다"""
    base={};K_=[]
    names=sorted({k for _,d in keys for k in d});cur=dict(keys[0][1])
    f={}
    for n in names:
        ts=[t for t,d in keys if n in d];vs=[np.atleast_1d(np.asarray(d[n],float)) for t,d in keys if n in d]
        if ts[0]>0:ts=[0.]+ts;vs=[vs[0]]+vs
        if ts[-1]<D:ts=ts+[D];vs=vs+[vs[-1]]
        f[n]=PchipInterpolator(ts,np.array(vs),axis=0)
    return lambda t:{n:(v:=f[n](min(t,D)),float(v[0]) if len(v)==1 else v)[1] for n in names}
S_=lambda p,a=0:np.sin(2*np.pi*(p+a));C_=lambda p,a=0:np.cos(2*np.pi*(p+a))
ST=dict(hip=(-.015,-.070,-.045),hipR=(10,-10,1.5),spine=(12,2,-1),chest=(15,5,-2),neck=(2,0,0),head=(-31,4,5),fL=(.02,0,.12,0,10),fR=(-.02,0,-.12,0,14),wp=(-.33,.72,-.05),wd=(-144,-8),wr=0,grip=0,aL=(.250,-.545,.130),shR=(0,-.015,0),shL=(0,-.01,.01),hL=(0,0,0),pet=(0,0,0,0),lo=-.17,poR=(-.8,-.35,-.55),poL=(.8,-.35,-.55))
def plus(b,**k):
    d=dict(b)
    for n,v in k.items():d[n]=np.asarray(d[n],float)+np.asarray(v,float)
    return d
def idle(t):
    p=t/3.2;tw=np.exp(-((p-.62)/.025)**2)-.6*np.exp(-((p-.68)/.03)**2)   # 숨, 그리고 한 번 툭 꺾이는 꽃머리
    return plus(ST,hip=(.008*S_(p),.010*S_(p,.05),0),hipR=(0,0,1.2*S_(p)),chest=(2.4*S_(p,-.06),0,-1.0*S_(p)),spine=(1.2*S_(p,0),0,0),neck=(1.5*S_(p,-.12),0,3*tw),head=(2.2*S_(p,-.18)+2*tw,3*S_(p,.3),13*tw+2*S_(p,.1)),shR=(0,.008*S_(p,-.1),0),shL=(0,.010*S_(p,-.1),0),aL=(0,.012*S_(p,-.15),.012*S_(p,-.2)),wp=(0,.006*S_(p,-.08),0),hL=(6*S_(p,.2),0,0),pet=(3*S_(p,-.2),3*S_(p,.1),3*S_(p,.3),3*S_(p,.5)))
WT=1.10;STEP=.215
def foot(p,s):
    """p 0 = 뒤꿈치가 닿음. .62 까지 디딤(같은 빠르기로 뒤로), 나머지는 끌듯이 넘김"""
    p%=1;d=.62;z0,z1=STEP,-STEP
    if p<d:
        u=p/d;pit=-14*(1-min(1,u/.16))+(34*max(0,(u-.72)/.28)**1.6);return (0,0,z0+(z1-z0)*u,pit,8)
    u=(p-d)/(1-d);e=u*u*(3-2*u);return (-.012*np.sin(np.pi*u),.075*np.sin(np.pi*u)**1.2*(1.25-.5*u),z1+(z0-z1)*e,34*(1-u)**1.5-14*u**3+8*np.sin(np.pi*u),8)
def walk(t):
    p=t/WT;lame=.5+.5*S_(p,.10);b=dict(ST)
    b.update(fL=np.add(foot(p,1),(.005,0,.02,0,0)),fR=np.add(foot(p+.5,-1),(-.005,0,-.02,0,4)))
    drag=.03*S_(p,.62)
    b.update(hip=(-.030*S_(p,-.06)*-1,-.085-.034*C_(2*p,-.07)-.012*lame,-.02+.012*S_(2*p,.1)),hipR=(9+3*S_(2*p,.05),-9*C_(p,-.02)-4,4.5*S_(p,-.03)),spine=(12+2*S_(2*p,-.05),5*C_(p,-.06),-3*S_(p,-.05)),chest=(16+3.5*S_(2*p,-.10),13*C_(p,-.10)+3,-5*S_(p,-.08)),neck=(2+3*S_(2*p,-.17),-3*C_(p,-.16),2*S_(p,-.15)),head=(-32+6*S_(2*p,-.24),-9*C_(p,-.20),9*S_(p,-.20)),
      wp=(-.335-.012*S_(p),.728+.022*S_(2*p,.1),-.09-drag),wd=(-146+3*S_(p,.3)+1.5*S_(2*p),-8+5*S_(p,.1)),wr=10*S_(p,.2),aL=(.235+.02*S_(p),-.53+.02*C_(2*p),.13-.17*C_(p,-.06)),hL=(-10*C_(p,-.14),0,0),shL=(0,.012*S_(2*p,-.2),-.02*C_(p)),pet=tuple(5*S_(2*p,-.32+.08*i) for i in range(4)))
    return b
# 공격 1.0초, 닿는 순간 .50. 몽둥이 각도: 뒤로 끌던 것(-144 = 216)이 등 뒤로 넘어가 머리 위를 지나 앞바닥까지
AT=track([(0,ST),
 (.10,dict(hip=(-.02,-.130,.010),hipR=(17,-16,2),spine=(16,-3,-1),chest=(20,-8,-4),neck=(8,0,0),head=(-34,14,3),wp=(-.315,.72,-.02),wd=(-150,-10),grip=0,fL=(.02,0,.12,0,10),aL=(.10,-.47,.28),pet=(-6,-6,-6,-6))),
 (.20,dict(hip=(-.045,-.075,-.045),hipR=(4,-26,1),spine=(2,-10,-2),chest=(0,-20,-4),neck=(0,4,0),head=(-4,24,0),wp=(-.235,1.10,.16),wd=(-196,-8),grip=1,fL=(.02,0,.12,0,10),lo=.17)),
 (.31,dict(hip=(-.060,-.045,-.125),hipR=(-10,-34,-2),spine=(-10,-12,-2),chest=(-13,-18,-2),neck=(-3,6,0),head=(10,32,-6),wp=(-.12,1.62,.02),wd=(-214,-4),fL=(.02,.085,.13,16,10),fR=(-.02,0,-.12,0,30),shR=(.01,.05,0),shL=(-.01,.05,.01),lo=.17,poR=(-.95,.1,.2),poL=(.95,.1,.3),pet=(10,8,-8,8))),
 (.405,dict(hip=(-.050,-.055,-.130),hipR=(-13,-32,-3),spine=(-13,-10,-2),chest=(-17,-16,-1),neck=(-5,6,0),head=(15,30,-9),wp=(-.085,1.68,-.10),wd=(-222,-2),fL=(.02,.120,.24,10,8),wr=0,pet=(12,9,-10,9))),
 (.450,dict(hip=(-.010,-.080,.030),hipR=(4,-12,-1),spine=(0,-4,0),chest=(-6,-10,0),neck=(4,2,0),head=(2,14,-4),wp=(-.05,1.72,.28),wd=(-268,-1),fL=(.02,.015,.40,-12,6),fR=(-.02,0,-.12,10,28),shR=(.01,.05,.02),shL=(-.01,.05,.03),pet=(-14,-8,14,-8))),
 (.50,dict(hip=(.0,-.150,.165),hipR=(24,8,0),spine=(18,5,0),chest=(20,12,1),neck=(6,-2,0),head=(-40,-10,2),wp=(-.02,1.06,.78),wd=(-368,0),fL=(.02,0,.40,0,6),fR=(-.02,0,-.12,28,24),shR=(0,.01,.05),shL=(0,.01,.05),poR=(-.8,-.35,-.1),poL=(.8,-.35,-.1),pet=(-26,-16,20,-16))),
 (.545,dict(hip=(.0,-.225,.205),hipR=(33,11,0),spine=(24,6,0),chest=(27,14,1),neck=(9,-2,0),head=(-48,-12,2),wp=(-.02,.695,.72),wd=(-398,0),fR=(-.02,0,-.12,34,24),pet=(-10,-6,10,-6))),
 (.60,dict(hip=(.0,-.215,.200),hipR=(31,10,0),spine=(23,6,0),chest=(25,13,1),neck=(9,-2,0),head=(-42,-9,4),wp=(-.02,.705,.72),wd=(-396,0),pet=(12,8,-6,8))),
 (.70,dict(hip=(-.005,-.205,.165),hipR=(28,6,0),spine=(21,5,0),chest=(24,10,0),neck=(8,0,0),head=(-40,-3,8),wp=(-.05,.705,.66),wd=(-397,-2),grip=1,fL=(.02,0,.40,0,6),fR=(-.02,0,-.12,26,20),pet=(0,0,0,0))),
 (.83,dict(hip=(-.015,-.120,.03),hipR=(17,-6,1),spine=(16,2,0),chest=(20,2,-1),neck=(7,0,0),head=(-36,4,8),wp=(-.36,.70,.30),wd=(-396,-82),grip=0,lo=.17,fL=(.02,.040,.26,8,8),fR=(-.02,0,-.12,6,16),aL=(.24,-.48,.22))),
 (.92,dict(wp=(-.38,.72,.06),wd=(-395,-142))),
 (1.,dict(ST,wd=(-396,-188),grip=0,lo=-.17))],1.)
HT=track([(0,ST),(.05,dict(hip=(.01,-.085,-.120),hipR=(-6,4,4),spine=(-6,8,3),chest=(-14,14,6),neck=(-10,-4,2),head=(-26,-14,-14),wp=(-.36,.78,-.02),wd=(-138,-14),aL=(.34,-.36,.26),fL=(.02,0,.12,-8,10),shL=(0,.04,.03),shR=(0,.03,.02),pet=(22,18,14,18))),
 (.14,dict(hip=(.0,-.105,-.115),hipR=(2,0,3),spine=(4,5,1),chest=(2,9,3),neck=(2,0,0),head=(-8,-6,-10),aL=(.31,-.43,.22),wd=(-141,-11),pet=(-10,-8,-6,-8))),(.26,dict(hip=(-.012,-.085,-.06),hipR=(11,-8,2),chest=(17,6,-1),head=(-33,3,7),fL=(.02,0,.12,0,10),pet=(4,3,2,3))),(.44,ST)],.44)
DT=track([(0,dict(ST,limp=0)),(.10,dict(hip=(.01,-.080,-.115),hipR=(-7,2,3),spine=(-8,4,2),chest=(-17,8,4),neck=(-12,0,0),head=(-24,-10,-12),wp=(-.36,.78,-.02),wd=(-136,-12),aL=(.33,-.34,.27),fL=(.02,0,.12,0,10),fR=(-.02,0,-.12,0,14),pet=(24,20,16,20))),
 (.34,dict(hip=(-.01,-.300,-.02),hipR=(12,-5,-3),spine=(16,0,-2),chest=(20,0,-4),neck=(12,0,0),head=(12,4,10),wp=(-.33,.44,.05),wd=(-168,18),aL=(.22,-.55,.14),fL=(.02,0,.10,12,10),fR=(-.02,0,-.20,48,10),pet=(-8,-6,4,-6))),
 (.50,dict(limp=.75,hip=(-.01,-.490,.03),hipR=(10,-4,2),spine=(12,0,2),chest=(12,0,5),neck=(8,0,0),head=(4,8,16),wp=(-.34,.22,.16),wd=(-183,34),aL=(.20,-.56,.12),fL=(.02,0,-.33,62,8),fR=(-.02,0,-.36,64,8))),
 (.70,dict(hip=(-.01,-.480,.05),hipR=(14,-3,0),spine=(16,0,0),chest=(20,0,2),neck=(14,0,0),head=(16,4,8),wp=(-.36,.20,.24),wd=(-187,46),aL=(.18,-.54,.18),pet=(0,0,8,0))),
 (.98,dict(limp=1,hip=(-.01,-.675,.16),hipR=(66,-2,2),spine=(14,0,3),chest=(8,0,4),neck=(-4,0,0),head=(-14,16,8),wp=(-.46,.16,.50),wd=(-189,78),aL=(.24,.10,.11),fL=(.03,0,-.62,72,8),fR=(-.03,0,-.66,74,8),poL=(.9,.1,-.2),pet=(-20,-14,10,-14))),
 (1.10,dict(hip=(-.01,-.655,.165),hipR=(68,-2,2),spine=(12,0,3),chest=(5,0,4),neck=(-6,0,0),head=(-20,20,10),pet=(26,20,30,22))),
 (1.24,dict(wr=88,wp=(-.46,.10,.50),wd=(-181,78),hip=(-.01,-.683,.17),hipR=(70,-2,2),spine=(12,0,3),chest=(6,0,4),neck=(-3,0,0),head=(-14,24,12),pet=(36,30,40,34))),(1.6,dict(pet=(44,38,48,42)))],1.6)
CLIPS=[('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
def bake_clips():
    out=[]
    for nm,fn,D,loop,fps in CLIPS:
        fr=simulate(fn,D,loop,fps=60)
        if fps==30:fr=fr[::2]
        if loop:fr[-1]=fr[0]
        ts=np.linspace(0,D,len(fr));tr={}
        for n in NAMES:
            r=[];t=[]
            for G_,T_ in fr:
                p=PA[n]
                if p is None:r.append(np.eye(3));t.append(T_[n]);continue
                r.append(G_[p].T@G_[n]);t.append(G_[p].T@(T_[n]-T_[p]))
            t=np.array(t);rest=RP[n]-(RP[PA[n]] if PA[n] else 0);tr[n]=(Ro.from_matrix(np.array(r)).as_quat(),t if np.abs(t-rest).max()>1e-3 else None)
        out.append((nm,ts,tr))
    return out
