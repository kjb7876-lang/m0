"""두 발 몹 공용: 뼈대(rig), 손·구두 조각, 몸 풀이(IK)와 동작 굽기. 앞 +Z, 오른쪽 -X.
자세는 모두 BASE(그 몹의 선 자세)에 더하는 값으로 적는다. 공격은 1.0초, 닿는 순간은 정확히 .50."""
import math,numpy as np
from lib import *
from mo import *
from art import *
I3=np.eye(3);TAU=2*math.pi;S_=lambda p,k=0.:math.sin(TAU*(p-k));C_=lambda p,k=0.:math.cos(TAU*(p-k));SX={'R':-1,'L':1};MR=lambda p,s:np.asarray(p,float)*V(SX[s],1,1)
def rig(hips=.92,spine=1.02,chest=1.18,neck=1.46,top=1.75,sh=(.215,1.40,0),el=(.275,1.08,-.02),wr=(.30,.86,.06),th=(.10,.90,0),kn=(.115,.50,.03),an=(.12,.115,-.02),toe=(.135,0,.17),z=0.,arms=None,wings=None,skirt=None,cape=None,weapon=None,shield=None,extra=(),whand='R'):
    """arms={'R':(어깨,팔꿈치,손목)…} 오른쪽 기준 값은 +X 로 적고 자동으로 뒤집는다"""
    R=Rig();A=R.add;A('root',V(0,0,0),V(0,.1,0));A('hips',V(0,hips,z),V(0,spine,z),'root');A('spine',V(0,spine,z),V(0,chest,z),'hips');A('chest',V(0,chest,z),V(0,neck,z),'spine');A('head',V(0,neck,z),V(0,top,z),'chest');R.AR={};R.LG={}
    for s in 'RL':
        a,e,w=[MR(p,s) for p in ((arms or {}).get(s) or (sh,el,wr))];R.AR[s]=(a,e,w);A('arm'+s,a,e,'chest');A('fore'+s,e,w,'arm'+s);A('hand'+s,w,w+nz(w-e)*.1,'fore'+s)
        h,k,c,t=[MR(p,s) for p in (th,kn,an,toe)];R.LG[s]=(h,k,c,t);A('th'+s,h,k,'hips');A('si'+s,k,c,'th'+s);A('ft'+s,c,t,'si'+s)
    if weapon is not None:R.whand=whand;p=V(*weapon) if len(np.atleast_1d(weapon))==3 else R.AR[whand][2]+nz(R.AR[whand][2]-R.AR[whand][1])*.06;A('sp',p,p+Y*.3,'hand'+whand)
    if shield is not None:A('sh',V(*shield),V(*shield)-Y*.3,'foreL')
    if wings:
        for s in 'RL':A('w0'+s,MR(wings[0],s),MR(wings[1],s),'chest');A('w1'+s,MR(wings[1],s),MR(wings[2],s),'w0'+s)
    if skirt:y0,y1,zf,zb=skirt;A('skF',V(0,y0,zf),V(0,y1,zf*1.4),'hips');A('skB',V(0,y0,zb),V(0,y1,zb*1.4),'hips')
    if cape:a,b,c=[V(*p) for p in cape];A('ca0',a,b,'chest');A('ca1',b,c,'ca0')
    for n,a,b,p in extra:A(n,V(*a),V(*b),p)
    return R
# ---------- 무게 ----------
def w_arm(s,a=.10,b=.26):return lambda t:ramp(t,[(a,'chest'),(b,'arm'+s),(.46,'arm'+s),(.60,'fore'+s)])
def w_leg(s):return lambda t:ramp(t,[(.02,'hips'),(.18,'th'+s),(.42,'th'+s),(.58,'si'+s),(.93,'si'+s),(1.,'ft'+s)])
def w_shin(R,s,b=.075):
    """다리 무게를 자리로 잰다(치마 밑에서 허벅지 중간부터 시작하는 다리에도 맞음). b = 무릎에서 섞이는 폭의 반"""
    h,k,c=R.LG[s][:3];u=nz(k-h);v=nz(c-k);m=nz(u+v)
    def f(p,i=0,j=0):
        a=float(smooth(((p-h)@u+.05)/.12));q=float(smooth(((p-k)@m+b)/(2*b)));e=float(smooth(((p-c)@v+.035)/.06));return {'hips':1-a,'th'+s:a*(1-q),'si'+s:a*q*(1-e),'ft'+s:a*q*e}
    return f
def w_slv(R,s,b=.065,top=.10):
    """팔·소매 무게를 자리로 잰다. top = 어깨 관절보다 이만큼 위에서부터 팔을 따르기 시작"""
    a,e,w=R.AR[s];u=nz(e-a);v=nz(w-e);m=nz(u+v)
    def f(p,i=0,j=0):
        k=float(smooth(((p-a)@u+top)/(top+.06)));q=float(smooth(((p-e)@m+b)/(2*b)));return {'chest':1-k,'arm'+s:k*(1-q),'fore'+s:k*q}
    return f
def w_torso(R):
    h,s,c=[R.J[n][1] for n in ('hips','spine','chest')];return lambda p,i,j:ramp(p[1],[(h,'hips'),(s,'hips'),((s+c)/2+.01,'spine'),(c+.04,'chest')])
def w_skirt(R,y0,y1,sk=.35):
    """허리 아래는 두 다리를 따라가되 가운데로 갈수록 반씩 섞이고, 앞뒤 자락 뼈가 늦게 따라온다"""
    kn=R.J['siR'][1]
    def f(p,i=0,j=0):
        y=p[1];k=float(smooth((y0-y)/max(.10,(y0-y1)*.75)));l=float(smooth(p[0]/.36+.5));d=float(smooth((kn+.06-y)/.30));fz=float(smooth((p[2]-R.J['hips'][2])/.30+.5));o={'hips':1-k}
        for s,w in (('L',l),('R',1-l)):o['th'+s]=k*(1-sk)*w*(1-.55*d);o['si'+s]=k*(1-sk)*w*.55*d
        o['skF']=k*sk*fz;o['skB']=k*sk*(1-fz);return o
    return f
# ---------- 조각 ----------
def boot(M,R,s,views,w=.055,h=.10,back=.07,g=1.,ao=.45,sole=.02,toe=.02,size=1.,name=None,dens=1.4,blunt=0.):
    """구두: 뒤꿈치 → 코. views 는 옆 띠 'S'(뒤→앞)와 위에서 본 띠 'F'(발목→코)"""
    c,t=R.LG[s][2:];f=nz((t-c)*V(1,0,1));gd=V(c[0],0,c[2]);L=np.linalg.norm((t-c)*V(1,0,1))+toe;q=np.linspace(0,1,6);H=(np.array([.62,1.,.98,.66,.46,.20])*(1-blunt)+blunt*np.array([.70,1.,.98,.72,.62,.40]))*h;D=(np.array([.72,.92,.98,1.,.88,.45])*(1-blunt)+blunt*np.array([.80,.94,.98,1.04,1.,.72]))*w
    C=[gd-f*back*(1-k)+f*(L*k)+Y*(H[i]*.5+.004) for i,k in enumerate(q)];limb(M,C,views,{'ft'+s:1.},front=Y,nu=14,nv=11,g=g,ao=ao,tag='boot',dens=dens,wide=D*size,deep=H*.5*size,cap=(.012,.012),sq=.8,pw=2.)
def fist(M,R,s,A,name,st,c=None,ax=Y,r=.036,g=1.,k=1.,rod=.016):
    """막대(ax 방향)를 쥔 주먹. st = 손 그림의 띠(손목→손끝)"""
    a,e,w=R.AR[s];c=R.J['sp'] if c is None else np.asarray(c,float);H={'hand'+s:1.};d=nz(w-e);ax=nz(ax);o=nz((c-w)-ax*((c-w)@ax)+1e-6);sd=nz(np.cross(ax,o));V1={'S':(A,name,st)}
    limb(M,[w-d*.03,w*.45+c*.55-o*.012,c+o*.004],V1,H,front=nz(np.cross(d,sd)) if abs(d@sd)<.9 else ax,nu=10,nv=6,g=g,wide=np.array([.032,.040,.034])*k,deep=np.array([.030,.044,.040])*k,tag='hand',dens=1.6,cap=(0,.008))
    S0=band(st,[.55,.75,.95],200)[0]
    for i in range(4):
        u=(1.5-i)*.021*k;P=[c+ax*(u-.002*j)+(o*math.cos(t)+sd*math.sin(t))*q for j,(t,q) in enumerate(((2.5,.036*k),(1.5,.040*k),(.4,.040*k),(-.7,.036*k),(-1.7,.030*k)))];tb(M,P,[.011*k,.0125*k,.0125*k,.0115*k,.008*k],H,A,name,S0[1]+[(i-1.5)*3,0],S0[2]+[(i-1.5)*3,0],g*(1.10-.05*(i%2)))
    tb(M,[w*.4+c*.6+ax*.030*k-sd*.02,c+ax*.034*k-sd*.034*k,c+ax*.030*k-o*.0+sd*.0-sd*.036*k+o*.02,c+ax*.020*k+o*.040*k-sd*.012],[.013*k,.0135*k,.0125*k,.008*k],H,A,name,S0[0],S0[1],g*1.08)
def tb(M,P,r,W,A,name,p0,p1,g=1.,nu=7,nv=8,tag='finger',tip=1.,hw=5.,dens=1.6,up=None,ao=.5,flat=1.):
    """원화의 한 줄(p0→p1, 반폭 hw)을 감은 작은 관: 손가락·끈·가시"""
    tube(M,P,r,W if callable(W) else (lambda t,W=W:W),Paint('leg1'),nu=nu,nv=nv,tag=tag,tip=tip,dens=dens,up=up,flat=flat);p=M.parts[-1];n,m=p['P'].shape[:2];a=np.asarray(p0,float);b=np.asarray(p1,float);d=nz(b-a);x=np.array([-d[1],d[0]]);u=1-np.abs(np.linspace(-1,1,m));u=u*2-1
    G=(a+np.outer(np.linspace(0,1,n),b-a))[:,None]+u[None,:,None]*x*hw;p['paint']=art([(A,name,G,np.ones((n,m)))],g,ao)
def palm(M,R,s,A,name,st,g=1.,k=1.,spread=.35,curl=.25,n=None,dr=None,claw=0.):
    """편 손. n = 손등 쪽, dr = 손가락 쪽"""
    a,e,w=R.AR[s];d=nz(w-e) if dr is None else nz(dr);n=nz(np.cross(d,X*SX[s]))*SX[s] if n is None else nz(n);n=nz(n-d*(n@d));sd=nz(np.cross(n,d));H={'hand'+s:1.};V1={'S':(A,name,st)}
    limb(M,[w-d*.03,w+d*.03,w+d*.085],V1,H,front=n,nu=10,nv=6,g=g,wide=np.array([.026,.040,.036])*k,deep=np.array([.024,.020,.014])*k,tag='hand',dens=1.6,cap=(0,.006));S0=band(st,[.5,.75,1.],200)[0]
    for i in range(4):
        u=(i-1.5)/1.5;L=(.078-.012*abs(u)-.006*(i==3))*k*(1+claw);b=w+d*.080*k+sd*u*.028*k;d1=nz(d+sd*u*spread*.5);d2=nz(d1-n*curl*1.6);tb(M,[b,b+d1*L*.45+n*.004,b+d1*L*.45+d2*L*.55],[.0118*k,.0108*k,.0055*k],H,A,name,S0[1],S0[2],g*(1.08-.05*(i%2)))
    tb(M,[w+d*.02+sd*.026*k,w+d*.055*k+sd*.054*k-n*.006,w+d*.090*k+sd*.062*k-n*.02],[.0135*k,.0115*k,.006*k],H,A,name,S0[0],S0[1],g*1.05)
# ---------- 몸 풀이 ----------
KEYS=('hip','hipR','spi','che','hed','w','cp','sp','sh','aR','aL','lR','lL','x');N_={'aR':6,'aL':6,'lR':6,'lL':6,'sp':5,'sh':3,'x':6}
full=lambda k,v:(lambda v:np.r_[v,np.zeros(N_.get(k,3)-len(v))])(np.atleast_1d(np.array(v,float)))
class Hum:
    """base = 선 자세(더할 값), spr = 늘어지는 뼈 {이름:(부모, 따라가는 정도, 빠르기, 감쇠, 한계[, 1 = 쓰러져서도 끝까지 늘어짐])}, reach = 무기의 (위, 아래) 길이, xf(self,c,P,W,fk) = 덤 뼈"""
    def __init__(s,R,base={},spr={},reach=(1.,.3),xf=None,shield_free=False,wing=(.35,34)):
        s.R=R;s.J=R.J;s.warn={};s.spr=dict(spr);s.reach=reach;s.xf=xf;s.sf=shield_free;s.wing=wing;s.BASE={k:np.zeros(N_.get(k,3)) for k in KEYS};s.BASE.update({k:full(k,v) for k,v in base.items()});s.LOG={};s.LIFT={}
        if 'skF' in R.P:s.spr.setdefault('skF',('hips',.7,3.2,.5,45));s.spr.setdefault('skB',('hips',.7,2.7,.46,50))
        if 'ca0' in R.P:s.spr.setdefault('ca0',('chest',.85,2.6,.45,70));s.spr.setdefault('ca1',('chest',.35,2.1,.40,45))
        s.WG=[a+k for a in ('w0','w1') for k in 'RL'] if 'w0R' in R.P else []
    def mk(s,**k):o={a:v.copy() for a,v in s.BASE.items()};[o.__setitem__(a,o[a]+full(a,v)) for a,v in k.items()];return o
    def keyed(s,K,hold=False):
        """[(시각, {값})…] 더할 값. 처음은 0, hold 가 아니면 끝도 0"""
        K=[(t,{a:full(a,v) for a,v in d.items()}) for t,d in K];used={a for _,d in K for a in d};z={a:np.zeros(N_.get(a,3)) for a in used};K=[(0,{**z,**(K[0][1] if K[0][0]==0 else {})})]+[k for k in K if k[0]>0]
        if not hold:e=K[-1];K[-1]=(e[0],{**z,**e[1]})
        T={a:[(t,d[a]) for t,d in K if a in d] for a in used};return lambda t:s.mk(**{a:track(v,t) for a,v in T.items()})
    def toward(s,k,d,dr,e=.985,tail=()):
        """열쇠 d 의 자세에서 팔 k 를 세상 방향 dr(바깥, 위, 앞)로 곧게 뻗는 값. e = 팔 길이에 견준 뻗음"""
        c=s.mk(**d);J=s.J;G=(E(*c['hipR'])@E(*c['spi'])@E(*c['che'])).T;a,f,h=[J[b+k] for b in ('arm','fore','hand')];m=V(SX[k],1,1);L=np.linalg.norm(f-a)+np.linalg.norm(h-f);return np.r_[(a-h+G@(nz(V(*dr)*m)*L*e))*m-s.BASE['a'+k][:3],np.array(tail,float)]
    def solve(s,c,y=None):
        J=s.J;R=s.R;W={'root':I3};P={'root':J['root'].copy()};q=y or {}
        def fk(n,Rl=I3,Rw=None,p=None):
            pa=R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]) if p is None else p;W[n]=W[pa]@Rl if Rw is None else Rw
        fk('hips',Rw=E(*c['hipR']),p=J['hips']+c['hip']);fk('spine',E(*c['spi']));fk('chest',E(*c['che']));fk('head',E(*c['hed']))
        if s.WG:
            fl=s.wing[1]*float(smooth(np.clip((c['hipR'][0]-30)/50,0,1)))
            for k in 'RL':a=q.get('w0'+k,c['w']);b=q.get('w1'+k,c['w']);m=SX[k];fk('w0'+k,Ry(-m*(a[0]*s.wing[0]*(1-fl/60)+fl))@Rx(a[1])@Rz(m*a[0]));fk('w1'+k,E(b[2]+b[1]*.3,0,m*b[0]*.45))
        for n in s.spr:
            if R.P[n] in P and n not in ('ca1',):v=q.get(n,(0,0));fk(n,E(v[0],0,v[1]))
        if 'ca1' in R.P:v=q.get('ca1',(0,0));fk('ca1',E(v[0],0,v[1]))
        for k in 'RL':
            a,f,h=['%s%s'%(b,k) for b in ('arm','fore','hand')];o=c['a'+k];m=V(SX[k],1,1);S=P['chest']+W['chest']@(J[a]-J['chest']);T=P['chest']+W['chest']@(J[h]+o[:3]*m-J['chest']);la,lb=np.linalg.norm(J[f]-J[a]),np.linalg.norm(J[h]-J[f]);u=nz(J[h]-J[a]);v=J[f]-J[a];p0=v-u*(v@u);p0=nz(p0) if np.linalg.norm(p0)>.004 else V(0,0,-1);pole=nz(W['chest']@(p0+V(SX[k]*o[3],o[4],0)))
            K,T,ov=ik2(S,T,la,lb,pole);q0=nz(np.cross(u,p0));q1=nz(np.cross(nz(T-S),pole));P[a]=S;W[a]=frame(nz(K-S),q1)@frame(nz(v),q0).T;P[f]=K;W[f]=frame(nz(T-K),q1)@frame(nz(J[h]-J[f]),q0).T;P[h]=T;W[h]=W[f]@E(o[5],0,0)
            if ov>.004:s.warn['팔'+k]=max(s.warn.get('팔'+k,0),ov)
            if k==getattr(R,'whand','R') and 'sp' in R.P:   # 무기: 앞으로 눕히는 각(0 = 세움, 90 = 앞을 겨눔, 180 = 아래), 옆 기울기, 돌기, 몸 돌기를 따르는 정도, 미끄러뜨림
                g=c['sp'];Rs=Ry(c['hipR'][1]*g[3]+g[2])@Rz(g[1])@Rx(g[0]);W['hand'+k]=Rs;P['sp']=P['hand'+k]+Rs@(J['sp']-J['hand'+k])+Rs@V(0,g[4],0);W['sp']=Rs;r=Rs[1,1];low=P['sp'][1]-max(r*s.reach[1],-r*s.reach[0])-.018
                if low<0 and s.reach[0]:P['sp']=P['sp']+V(0,-low,0)*float(smooth(-low/.05+.5));
            if k=='L' and 'sh' in R.P:
                g=c['sh'];Rs=Ry(g[1])@Rx(g[0])@Rz(g[2]);W['sh']=(Rs if s.sf else W['chest']@Rs);P['sh']=P['foreL']+W['foreL']@(J['sh']-J['foreL'])
            f=c['l'+k];th,si,ft=['%s%s'%(b,k) for b in ('th','si','ft')];S=P['hips']+W['hips']@(J[th]-J['hips']);tip=R.T[ft]+f[:3]*m;Rf=Ry(f[4]*SX[k])@Rx(f[3])
            if f[3]<0:hl=J[ft]*V(1,0,1)-V(0,0,.05);A=hl+f[:3]*m+Rf@(J[ft]-hl)
            else:A=tip+Rf@(J[ft]-R.T[ft])
            a,b=np.linalg.norm(J[si]-J[th]),np.linalg.norm(J[ft]-J[si]);u=nz(J[ft]-J[th]);v=J[si]-J[th];p0=nz(v-u*(v@u));pole=nz(p0*.4+(W['hips']@p0)*.6+V(SX[k]*f[5],0,.2));K,T,ov=ik2(S,A,a,b,pole)
            if ov>.004:s.warn['발'+k]=max(s.warn.get('발'+k,0),ov)
            q0=nz(np.cross(u,p0));q1=nz(np.cross(nz(T-S),pole));P[th]=S;W[th]=frame(nz(K-S),q1)@frame(nz(v),q0).T;P[si]=K;W[si]=frame(nz(T-K),q1)@frame(nz(J[ft]-J[si]),q0).T;P[ft]=T;W[ft]=Rf
        for n in s.spr:   # 손·팔에 달린 늘어지는 뼈
            if n not in P:v=q.get(n,(0,0));fk(n,E(v[0],0,v[1]))
        if s.xf:s.xf(s,c,P,W,fk,q)
        for n in R.order:
            if n not in P:fk(n)
        s.P,s.W=P,W;return P,W
    def drive(s,c):
        """늘어지는 뼈가 가고 싶어 하는 각도: 몸이 기울면 아래로 늘어지고, 앞자락은 앞다리가 뒷자락은 뒷다리가 밀어낸다"""
        P,W=s.solve(c);o={n:np.array(c['w'],float) for n in s.WG};lie=float(smooth(np.clip((abs(c['hipR'][2])+abs(c['hipR'][0])-40)/35,0,1)));t=[]
        for k in 'RL':d=W['hips'].T@(P['si'+k]-P['th'+k]);t.append(math.degrees(math.atan2(d[2],-d[1])))
        for n,(pa,k,_,_,lim,*fr) in s.spr.items():
            g=W[pa].T@V(0,-1,0);px=math.degrees(math.atan2(g[2],-g[1]));pz=math.degrees(math.atan2(g[0],-g[1]));kk=k*(1-.85*lie*(not fr));a=[-px*kk+(c['cp'][0] if n in ('skB','ca0') else c['cp'][1]*.6 if n=='ca1' else c['cp'][1] if n!='skF' else 0),pz*kk+c['cp'][2]*.5]
            if n=='skF':a[0]=min(a[0],-max(0,max(t)-20)*.8)
            if n=='skB':a[0]=max(a[0],max(0,4-min(t))*.75)
            o[n]=[float(np.clip(a[0],-lim,lim)),float(np.clip(a[1],-lim*.7,lim*.7))]
        return o
    def bake(s,fn,dur,loop,name='',fps=30,ov=4):
        B=s;N=int(round(dur*fps))+1;Mn=(N-1)*ov+1;ts=np.linspace(0,dur,Mn);dt=dur/(Mn-1);C=[{a:full(a,v) for a,v in fn(t).items()} for t in ts];D=[B.drive(c) for c in C];Y_={};SP=[(n,3.0 if n[1]=='0' else 2.4,.42) for n in s.WG]+[(n,v[2],v[3]) for n,v in s.spr.items()]
        for n,f,z in SP:
            a=np.array([d[n] for d in D],float);y=spring(a[:-1] if loop else a,dt,f,z,0,loop);y=np.vstack([y,y[:1]]) if loop else y
            if not loop and name!='Death':k=smooth((ts-(dur-.14))/.14)[:,None];y=y*(1-k)+a*k
            Y_[n]=y
        if name in s.LIFT:
            for c,q in zip(C,np.interp(ts,np.linspace(0,dur,len(s.LIFT[name])),s.LIFT[name])):c['hip']=c['hip']+V(0,q,0)
        Ps=[];Ws=[]
        for i,c in enumerate(C):P,W=B.solve(c,{n:Y_[n][i] for n in Y_});Ps.append(P);Ws.append(W)
        out={};S=range(0,Mn,ov);J=B.J
        for n in B.R.order:
            if n=='root':out[n]=(None,np.tile(V(0,0,0,1),(N,1)));continue
            pa=B.R.P[n];Q=[m2q(Ws[i][pa].T@Ws[i][n]) for i in S];Tr=np.array([Ws[i][pa].T@(Ps[i][n]-Ps[i][pa]) for i in S])
            for i in range(1,N):
                if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
            out[n]=(Tr if np.abs(Tr-(J[n]-J[pa])).max()>1e-4 else None,np.array(Q))
        return (np.linspace(0,dur,N),out),[Ps[i] for i in S],[Ws[i] for i in S]
    def author(s,CLIP,verbose=True):
        out={}
        for n,f,d,lp in CLIP:
            s.warn={};c,P,W=s.bake(f,d,lp,n);out[n]=c;s.LOG[n]=(P,W);qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get)
            if verbose:print(n.ljust(7),'한 칸 최대',k,round(qv[k]),'도 | 이음',round(float(max(np.abs(q[0]-q[-1]).max() for _,q in c[1].values())),4),'| 넘침',{a:round(float(v),3) for a,v in s.warn.items()})
        return out
    def stance(s,fr,y,z,zf,zb=None,lean=10,yaw=0,roll=0,hf=0,hb=16,wide=.02,e=.985,**d):
        """발을 세상 자리에 놓은 자세: fr = 앞발, y·z = 엉덩이 높이와 앞뒤, zf·zb = 앞·뒷발이 원래 자리에서 옮긴 거리(zb 없으면 뒷다리를 곧게 뻗는 자리), lean·yaw = 몸을 숙인·돌린 각(세상 기준)"""
        b=s.BASE;J=s.J;bk='L' if fr=='R' else 'R';t,k,c=[J[n+bk] for n in ('th','si','ft')];L=(np.linalg.norm(k-t)+np.linalg.norm(c-k))*e;f=math.radians(hb);T=s.R.T['ft'+bk];an=T+Rx(hb)@(c-T);hy=y+(t[1]-J['hips'][1])-an[1]
        if zb is None:zb=z-math.sqrt(max(.01,L*L-hy*hy))-(an[2]-t[2])
        o=dict(hip=V(0,y-J['hips'][1]-b['hip'][1],z-b['hip'][2]),hipR=V(lean-b['hipR'][0],yaw-b['hipR'][1],roll-b['hipR'][2]));o['l'+fr]=V(wide-b['l'+fr][0],-b['l'+fr][1],zf-b['l'+fr][2],hf-b['l'+fr][3]);o['l'+bk]=V(wide-b['l'+bk][0],-b['l'+bk][1],zb-b['l'+bk][2],hb-b['l'+bk][3]);o.update(d);return o
    # ---------- 공용 동작(몹마다 배율과 덧붙임을 달리한다) ----------
    def idle(s,T=3.0,br=1.,sway=1.,head=1.,wing=0.,add=None):
        def f(t):
            p=t/T;o=dict(hip=V(.007*S_(p)*sway,-.004*br+.007*br*S_(2*p,.1),0),hipR=V(.7*br*S_(2*p,.2),1.6*sway*S_(p,.1),.7*sway*S_(p,.05)),spi=V(1.1*br*S_(2*p,.18),0,0),che=V(1.8*br*S_(2*p,.24),.8*sway*S_(p,.15),-.6*sway*S_(p,.1)),hed=V(1.8*br*S_(2*p,.42),6*head*S_(p,.15),3*head*S_(p,.35)),w=V(wing*S_(p,.25)+wing*.3,-wing*.4*S_(p,.33),wing*.7*S_(p,.42)),aL=V(0,.008*br*S_(2*p,.3),.006*S_(2*p,.3)),aR=V(.002,.006*br*S_(2*p,.32),.004*S_(p)),sp=V(1.8*S_(p,.2),1.2*S_(p,.05)),sh=V(1.2*S_(p,.25),0,0),cp=V(2*S_(p,.4),3*S_(p,.45),0))
            if add:
                for a,v in add(p).items():o[a]=full(a,o.get(a,0*full(a,0)))+full(a,v)
            return s.mk(**o)
        return f,T
    def walk(s,T=1.05,am=.21,lift=.085,duty=.60,drop=.03,bob=.018,lean=4.,twist=8.,roll=2.8,arm=.055,wing=0.,cape=9.,base_leg=True,toe=30.,add=None,limp=0.):
        """두 발 걸음. 선 자세의 앞뒤로 벌린 발은 걸음에서는 가운데로 모은다"""
        z0={k:s.BASE['l'+k].copy() for k in 'RL'}
        def step(p,k):
            p%=1.
            if p<duty:u=p/duty;v=[-.01,0,am-2*am*u,toe*float(smooth((u-.62)/.38))-12*float(1-smooth(u/.16))]
            else:u=(p-duty)/(1-duty);v=[-.01+.015*math.sin(math.pi*u),lift*(1-limp*(k=='R'))*math.sin(math.pi*u**.9),-am+2*am*float(smooth(u)),float(np.interp(u,[0,.25,.6,1],[toe,toe,2,-12]))]
            b=z0[k];return np.r_[V(v[0]-b[0]*.4,v[1]-b[1],v[2]-b[2]),v[3]-b[3],0,0]
        def f(t):
            p=t/T;b=S_(2*p,.02);o=dict(lR=step(p,'R'),lL=step(p+.5,'L'),hip=V(-.022*S_(p,-.05),-drop+bob*b,.008*S_(2*p,.2)),hipR=V(lean+1.2*S_(2*p,.1),-twist*C_(p),roll*S_(p,-.05)),spi=V(1.5*S_(2*p,.18),twist*.6*C_(p),-roll*.45*S_(p)),che=V(1+1.6*S_(2*p,.25),twist*.9*C_(p),-roll*.55*S_(p,.05)),hed=V(-lean*.8+2.5*S_(2*p,.4),-twist*.5*C_(p,.03),-1.5*S_(p,.1)),
                w=V(wing*(.6+S_(2*p,.38)),wing*.5*(.6+S_(2*p,.45)),wing*.7*S_(2*p,.55)),aR=V(0,.010*b,-arm*C_(p,.02)),aL=V(0,.010*b,arm*C_(p,.02)),sp=V(3*S_(2*p,.3)+arm*60*C_(p,.05),1.5*S_(p)),sh=V(2*S_(2*p,.3),0,1.5*S_(p)),cp=V(cape+cape*.5*S_(2*p,.35),cape*.7+cape*.6*S_(2*p,.5),2*S_(p,.2)))
            if add:
                for a,v in add(p).items():o[a]=full(a,o.get(a,0*full(a,0)))+full(a,v)
            return s.mk(**o)
        return f,T
    def hit(s,T=.44,k=1.,add={}):
        a=lambda t:add.get(t,{})
        return s.keyed([(.06,{**dict(hip=V(.02,-.012,-.060)*k,hipR=V(-9,10,3)*k,spi=V(-7,4,0)*k,che=V(-7,6,3)*k,hed=V(-11,8,6)*k,w=V(18,-8,-8),cp=V(-10,14,0),aR=V(.02,.03,.05),sp=V(-14,-5),sh=V(-8,0,-4),aL=V(.05,.05,.07),lR=V(0,0,-.02,8)),**a(.06)}),
            (.15,{**dict(hip=V(.02,-.050,-.062)*k,hipR=V(-3,7,2)*k,spi=V(-1,3,0),che=V(3,4,2)*k,hed=V(11,4,4)*k,w=V(-8,6,6),cp=V(8,-8,0),aR=V(.01,.0,.01),sp=V(-4,-2),sh=V(3,0,0),aL=V(.03,.02,.03),lR=V(0,0,-.02,10)),**a(.15)}),
            (.29,{**dict(hip=V(.004,-.020,-.016),hipR=V(1,1,0),che=V(1.5,0,0),hed=V(2,0,0),w=V(4,-2,-2),lR=V(0,0,-.02,3)),**a(.29)}),(T,{})]),T
    def die_front(s,T=1.6,sp=(88,-60,0),yaw=2.,add={}):
        """무릎이 꺾여 주저앉고, 앞으로 엎어진다"""
        h=s.J['hips'][1]+s.BASE['hip'][1];bh=s.BASE['hipR'][0];k=h/.79;b=s.BASE;zR,zL=-b['lR'][2],-b['lL'][2];L=lambda y,z,f:(V(.01,y-b['lR'][1],zR+z,f-b['lR'][3],2,.2),V(.01,y-b['lL'][1],zL+z+.05,f-6-b['lL'][3],2,.2));lp=lambda a:dict(zip(('lR','lL'),L(*a)));w0=b['sp'];ws=lambda q,r,v:V(q,r,v,0,0)-np.r_[w0[:3],0,0]
        sb,cb,hb=b['spi'][0],b['che'][0],b['hed'][0];kd=1.-.18
        K=[(.12,dict(hip=V(.01,-.01,-.055),hipR=V(-9,6,2),spi=V(-5,2,0),che=V(-9,4,2),hed=V(-18,6,8),w=V(30,-12,-10),cp=V(-8,10,0),aR=V(.02,.04,.04),aL=V(.06,.06,.08),sp=V(-10,-6),sh=V(-8,0,-6))),
           (.36,dict(hip=V(0,-.19*k,-.02),hipR=V(6-bh,2,-2),spi=V(6-sb,0,0),che=V(8-cb,0,0),hed=V(16-hb,-4,8),w=V(10,8,8),aR=V(.03,-.02,.03),aL=V(.03,-.02,.04),sp=ws(w0[0]*.5+sp[0]*.5,sp[1]*.2,0),sh=V(10,0,6),lR=L(0,-.06,34)[0],lL=L(0,-.03,24)[1])),
           (.58,dict(hip=V(0,-.40*k,0),hipR=V(14-bh,yaw,-3),spi=V(9-sb,0,0),che=V(12-cb,0,0),hed=V(22-hb,-6,10),w=V(4,14,12),aR=V(.05,-.10,.05),aL=V(.05,-.12,.04),sp=ws(sp[0]*.8,sp[1]*.4,sp[2]*.4),sh=V(20,0,8),**lp((.02,-.45,72)))),
           (.70,dict(hip=V(0,-.415*k,.02),hipR=V(20-bh,yaw,-3),spi=V(12-sb,0,0),che=V(14-cb,0,0),hed=V(20-hb,-6,10),**lp((.02,-.55,74)))),
           (.90,dict(hip=V(0,-.56*k,.16),hipR=V(68-bh,yaw,-3),spi=V(9-sb,0,0),che=V(6-cb,0,0),hed=V(-6-hb,-14,10),w=V(20,4,4),aR=V(.12,.14,.06,.4),aL=V(.16,.14,.02,.4),sp=ws(sp[0]*.95,sp[1]*.8,sp[2]*.8),sh=V(-10,0,14),**lp((.03,-.68,78)))),
           (1.00,dict(hip=V(0,-(h-.19),.22),hipR=V(92-bh,yaw,-3),spi=V(1-sb,0,0),che=V(-3-cb,0,0),hed=V(-18-hb,-34,8),w=V(40,-10,-10),aR=V(.18,.26,-.06,.5),aL=V(.22,.22,-.06,.5),sp=ws(*sp),sh=V(-20,0,18),**lp((.03,-.72,80)))),
           (1.10,dict(hip=V(0,-(h-.205),.22),hipR=V(89-bh,yaw,-3),w=V(30,2,4))),
           (1.24,dict(hip=V(0,-(h-.185),.22),hipR=V(93-bh,yaw,-3),spi=V(1-sb,0,0),che=V(-3-cb,0,0),hed=V(-16-hb,-40,8),w=V(36,-6,-6),aR=V(.18,.26,-.06,.5),aL=V(.22,.22,-.06,.5),sp=ws(*sp),sh=V(-20,0,18),**lp((.03,-.72,80))))]
        K=[(t,{**d,**add.get(t,{})}) for t,d in K];K.append((T,dict(K[-1][1])));return s.keyed(K,True),T
    def die_back(s,T=1.6,sp=(100,50,0),yaw=-6.,add={}):
        """뒤로 밀려 무릎이 풀리고, 엉덩방아를 찧은 뒤 등으로 눕는다"""
        b=s.BASE;h=s.J['hips'][1]+b['hip'][1];bh,sb,cb,hb=[b[k][0] for k in ('hipR','spi','che','hed')];zR,zL=-b['lR'][2],-b['lL'][2];w0=b['sp'];ws=lambda q,r,v:V(q,r,v,0,0)-np.r_[w0[:3],0,0];LR=lambda y,z,f:V(.03,y-b['lR'][1],zR+z,f-b['lR'][3],10,.3);LL=lambda y,z,f:V(.03,y-b['lL'][1],zL+z,f-b['lL'][3],12,.3)
        K=[(.12,dict(hip=V(.01,-.02,-.08),hipR=V(-12,6,3),spi=V(-6,2,0),che=V(-10,4,2),hed=V(-14,6,8),w=V(30,-12,-10),cp=V(-10,12,0),aR=V(.04,.06,.10),aL=V(.06,.08,.12),sp=V(-16,-8),sh=V(-12,0,-8))),
           (.38,dict(hip=V(0,-.22*h,-.16),hipR=V(-6-bh,yaw,3),spi=V(6-sb,0,0),che=V(10-cb,0,0),hed=V(18-hb,0,6),aR=V(.08,.02,.10),aL=V(.08,.02,.12),sp=ws(sp[0]*.7+w0[0]*.3,sp[1]*.4,0),sh=V(-6,0,-6),lR=LR(0,-.02,0),lL=LL(0,.10,-6))),
           (.62,dict(hip=V(0,-(h-.17),-.30),hipR=V(-26-bh,yaw,4),spi=V(10-sb,0,0),che=V(14-cb,0,0),hed=V(22-hb,0,4),w=V(20,14,8),aR=V(.14,-.10,-.04),aL=V(.14,-.10,.02),sp=ws(sp[0],sp[1]*.8,sp[2]),sh=V(-20,0,-10),lR=LR(0,.14,-10),lL=LL(0,.26,-16))),
           (.72,dict(hip=V(0,-(h-.18),-.31),hipR=V(-34-bh,yaw,4),hed=V(26-hb,0,4))),
           (.94,dict(hip=V(0,-(h-.15),-.34),hipR=V(-86-bh,yaw,3),spi=V(-2-sb,0,0),che=V(-4-cb,0,0),hed=V(4-hb,14,4),w=V(44,-10,-6),aR=V(.22,-.04,-.04,.4),aL=V(.24,-.02,.0,.4),sp=ws(*sp),sh=V(-70,0,-10),lR=LR(0,.20,-6),lL=LL(0,.38,-30))),
           (1.04,dict(hip=V(0,-(h-.165),-.34),hipR=V(-82-bh,yaw,3),hed=V(12-hb,16,4))),
           (1.18,dict(hip=V(0,-(h-.15),-.34),hipR=V(-88-bh,yaw,3),spi=V(-2-sb,0,0),che=V(-3-cb,0,0),hed=V(2-hb,24,4),w=V(48,-10,-6),aR=V(.24,-.04,-.04,.4),aL=V(.26,-.02,.0,.4),sp=ws(*sp),sh=V(-74,0,-10),lR=LR(0,.24,-8),lL=LL(0,.44,-40)))]
        K=[(t,{**d,**add.get(t,{})}) for t,d in K];K.append((T,dict(K[-1][1])));return s.keyed(K,True),T
def strap(M,P,hw,out,W,A,name,st,g=1.,nv=14,nu=3,thick=.007,tag='ribbon',dens=1.2,wave=.0,gb=.7):
    """납작한 끈·띠 자락. P = 3D 가운데 줄, hw = 반폭 목록(m), out = 겉면 쪽(벡터나 점마다), st = 원화 띠"""
    t=np.linspace(0,1,nv);C=cat(np.asarray(P,float),t*(len(P)-1));T=nz(np.gradient(C,axis=0));o=np.asarray(out,float);o=np.tile(o,(nv,1)) if o.ndim==1 else cat(o,t*(len(o)-1));o=nz(o-T*(o*T).sum(1)[:,None]);x=np.cross(T,o);w=np.interp(t,np.linspace(0,1,len(hw)),hw);u=np.linspace(-1,1,nu);b=band(st,t,200)
    Q=C[:,None]+x[:,None]*(u[None,:]*w[:,None])[...,None]+o[:,None]*(wave*np.sin(t*9)[:,None]*(1-np.abs(u))[None])[...,None];G=b[0][:,None]+b[1][:,None]*(u[None,:,None]*b[2][:,None,None]*.9);f=W if callable(W) and W.__code__.co_argcount==3 else (lambda p,i,j:W(t[i])) if callable(W) else W
    return quad(M,G,Q,f,A,name,o[:,None],g=g,thick=thick,gb=gb,tag=tag,dens=dens)
