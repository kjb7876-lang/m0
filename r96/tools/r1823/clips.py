# ================= 조종값 =================
def mix(a,b):
    o=dict(a)
    for k,v in b.items():
        if k in o and k[0] not in '@F~':o[k]=(np.asarray(o[k],float)+np.asarray(v,float)) if np.ndim(v) or np.ndim(o[k]) else o[k]+v
        else:o[k]=v
    return o
H0=dict(S=dict(y=-.030,hips=-2,spine=-3,chest=-5,neck=-5,head=9,armR=5,foreR=9,handR=-3,armL=3,foreL=5,handL=3),
        F=dict(y=-.030,thips=(0,2),tspine=(0,5),tchest=(0,9),tneck=(0,12),thead=(0,5),armR=-3,foreR=3,armL=3,foreL=-4),
        B=dict(y=-.030,thips=(0,-2),tspine=(0,-5),tchest=(0,-8),tneck=(0,-12),thead=(0,-9),armR=3,foreR=-3,armL=-3,foreL=3))
FAM=dict(S='S',SR='S',SA='S',ST='S',SH='S',H='S',F='F',FR='F',FO='F',FA='F',B='B',BR='B',BA='B')
sq=lambda x,k=2.2:math.tanh(k*S_(x))/math.tanh(k)      # 멈췄다 옮겨 가는 물결
def pl(t,t0,w,T):d=(t-t0+T/2)%T-T/2;return math.exp(-(d/w)**2)
# ================= 서 있기: 5.2초 고리. 숙여 들여다보다 고개를 갸웃한다. 메스 끝이 떨리고, 등 뒤의 팔은 넷이 다 딴짓을 한다 =================
TI=5.2
def win(t,a,b,c_,d):return smooth((t-a)/(b-a))*(1-smooth((t-c_)/(d-c_)))
def idle_arms(v,t,k=1.):
    a=PI2*t/TI;j=lambda n,p:S_(n*a+p);f=v!='S'
    # 집게: 치켜들었다 두 번 콕콕 집고, 나중에 사마귀처럼 접는다. 톱: 낮게 늘어뜨려 켜다가 안으로 만다. 맨손: 머리 거울을 고쳐 맞춘다. 넷째: 접고 있다가 불쑥 뻗어 앞을 더듬는다
    p=pl(t,1.16,.085,TI)+pl(t,1.45,.085,TI);u=win(t,.45,.95,1.6,2.15);fo=win(t,3.35,3.85,4.35,5.0)
    A=(60+6*sq(a+.4)+2*j(3,1.)+15*u-20*p+12*fo,-10+7*j(2,-.4)+3*j(3,.2)+20*u-4*p-50*fo,-34+9*j(2,-1.3)+4*j(5,.6)+26*u-46*p-52*fo)
    w=win(t,.35,.7,2.2,2.6);cu=win(t,2.6,3.2,4.0,4.75)
    B=(8+5*sq(a+2.6)+2*j(2,.7)+8*w*S_(7.6*t)-10*cu,-44+7*sq(2*a+1.1)+2*j(3,2.)-15*w*S_(7.6*t-.5)-34*cu,-66+6*sq(3*a+.4,1.6)+4*j(2,.2)+11*w*S_(7.6*t-1.1)-38*cu)
    e=smooth((t-2.75)/.42)*(1-smooth((t-4.02)/.5));tap=S_((t-3.2)*11)*e;q=win(t,1.3,1.75,2.0,2.5)
    C=(48+9*sq(a+4.4)+3*j(2,2.4)+14*q,-14+9*j(2,2.2)+4*j(3,.9)-44*q,-58+11*j(3,.3)+6*j(4,1.7)-48*q)
    if v!='B':G9=(-6,74,140) if v=='S' else (6,98,166);C=tuple(x+(y-x)*e+k9*tap for x,y,k9 in zip(C,G9,(1.,3.,9.)))      # 맨손이 머리 거울 테를 짚고 까딱까딱 고쳐 맞춘다
    r=win(t,1.75,2.3,3.0,3.6);g=win(t,4.1,4.4,4.6,4.95);D=(-6+5*sq(a+5.6)+2*j(3,2.2)+26*r+12*g,-46+8*sq(2*a+3.6)+3*j(5,.4)+46*r-22*g,-88+9*j(2,.9)+5*j(6,2.2)+70*r+16*r*S_(9.5*t)-34*g)
    if f:B=(B[0]-2,B[1]+2,B[2]);D=(D[0]+2,D[1]+2,D[2]+8)
    return dict(A=A,B=B,C=C,D=D)
def idle_body(v,t):
    a=PI2*t/TI;b=2*a;L=(.5-.5*C_(a-.75))**1.5;tr=S_(41*a)*.6+S_(47*a+1.)*.5;w=S_(a+.3)
    if v=='S':
        d=dict(x=.020*w+.022*L,y=-.012*S_(b-.4)-.020*L,hips=-1.6*L+.7*w,spine=1.1*S_(b-1.1)-2.2*L,chest=1.5*S_(b-1.5)-4.4*L,neck=-.8*S_(b-1.8)-2.6*L,head=-1.0*S_(b-2.1)+5.*sq(a-2.2,1.6)-3.*L,armR=-1.6*S_(b-1.8)+4*L-1.2*w,foreR=-1.4*S_(b-2.3)+15*L,handR=2*S_(b-2.8)-6*L+.7*tr,wpn=1.9*tr*(.35+L)+5*L,
            armL=1.6*S_(b-1.9)-2.4*S_(a-1.),foreL=2.2*S_(b-2.4)-2.8*S_(a-1.5)+3*L,handL=4*S_(b-2.9)-4*S_(a-2.),sway=1.0*S_(a-.5))
    else:
        g=1 if v=='F' else -1
        d=dict(x=.028*w,y=-.012*S_(b-.4)-.018*L,hips=1.1*w,spine=-1.0*w,chest=-1.3*S_(a-.1)+.4*S_(b-1.5),head=5.5*sq(a-2.2,1.6)*g-1.0*w,thips=(0,g*1.*L),tspine=(0,g*(3*L+1.2*S_(b-1.2))),tchest=(0,g*(5*L+1.8*S_(b-1.5))),tneck=(0,g*3*L),
            armR=g*(-1.6*S_(b-1.8)-1.5*S_(a-.6)),foreR=g*(-1.8*S_(b-2.3)-2.*L),handR=g*(2*S_(b-2.8))+.7*tr,wpn=1.8*tr*(.4+L),armL=g*(1.6*S_(b-1.9)-1.6*S_(a-.8)),foreL=g*(2.2*S_(b-2.4)),handL=g*4*S_(b-2.9),sway=1.1*S_(a-.5))
    return mix(H0[v],d)
def loop(G,T,v,body,arms,fps=30):
    def ev(t,_):return G.ev(*G.clip([(0,v,body(t%T))]),0.)
    return bake(G,T,[(0,v)],ev,lambda t:arms(t%T),True,fps)
# ================= 걷기: 발을 질질 끄는 느린 걸음. 두 팔은 축 늘어져 흔들리고, 등 뒤의 팔이 앞을 더듬는다 =================
TW,VW=1.28,1.16
def walk_body(v,t):
    a=PI2*t/TW;b=2*a;p=t/TW;A=VW*TW*.62/2;S=v=='S';g=1 if v!='B' else -1;f={}
    for x,o in(('R',0.),('L',.5)):
        s,l,r=gait(p+o,.62);dr=.8 if x=='R' else 1.      # 오른발은 더 낮게 끈다
        if S:f['F'+x]=((-.045 if x=='R' else .055)+A*.92*s,.125*l*dr,(14*r if r<0 else 7*r)*dr)
        else:f['F'+x]=((-.17 if (x=='R')==(v=='F') else .17)*(.86),.105*l*dr,(24*r if r<0 else 10*r)*dr,A*.92*s*g if v=='B' else A*.92*s)
    if S:d=dict(x=.012*S_(b-.4)+.03,y=-.010-.024*C_(b-.7),hips=-1.5+1.5*S_(b-.9),spine=-1+1.*S_(b-1.2),chest=-2-2.4*S_(b-1.5)+2.2*S_(a-.4),neck=0,head=1.5+2.6*S_(b-2.)+2*S_(a-1.2),armR=2-10*C_(a-.45),foreR=4-9*C_(a-1.1),handR=-6*C_(a-1.7),wpn=2+5*C_(a-2.3),armL=1+12*C_(a-.45),foreL=3+11*C_(a-1.1),handL=12*C_(a-1.7),sway=2.2*S_(b-1.6))
    else:
        w=S_(a-.35)*g      # 디딘 발 쪽으로 몸이 실리고, 어깨는 반대로 돈다
        d=dict(x=-.050*w,y=-.030-.028*C_(b-.7),hips=-4.4*w,spine=3.0*w,chest=6.0*S_(a-.65)*g,neck=-1.5*S_(a-.9)*g,head=-4.6*S_(a-1.)*g,tchest=(0,g*(3+3*S_(b-1.4))),thead=(0,g*3*S_(b-1.9)),oarmR=(.012*C_(a),.022*C_(a-.3)),oarmL=(.012*C_(a),-.022*C_(a-.3)),
            armR=g*(-3-8*S_(a-.8)),foreR=g*(3-9*S_(a-1.3)),handR=g*-7*S_(a-1.8),wpn=5*S_(a-2.3),armL=g*(3-8*S_(a-.8)),foreL=g*(-3-9*S_(a-1.3)),handL=g*-9*S_(a-1.8),sway=2.6*S_(a-1.3)*g)
    return {**mix(H0[v],d),**f}
def walk_arms(v,t):
    a=PI2*t/TW;j=lambda n,p:S_(n*a+p)
    if v=='S':return dict(A=(78+9*j(1,.2)+3*j(2,1.),24+15*j(1,-.7)+5*j(2,.3),-4+20*j(1,-1.5)),B=(-2+8*j(1,2.6),-40+11*j(1,1.8),-64+13*j(1,1.)+4*j(2,.4)),
        C=(34+15*j(1,3.6)+3*j(2,.2),4+22*j(1,2.8)+5*j(2,1.4),-26+26*j(1,2.)),D=(-14+14*j(1,.6),-10+22*j(1,-.2)+4*j(2,2.),-34+28*j(1,-1.)))
    return dict(A=(60+11*j(1,.2),4+16*j(1,-.7)+4*j(2,.3),-28+20*j(1,-1.5)),B=(4+11*j(1,3.0),-30+16*j(1,2.2),-58+17*j(1,1.4)),C=(58+11*j(1,3.4),2+16*j(1,2.5)+4*j(2,1.),-36+22*j(1,1.7)),D=(2+11*j(1,6.1),-32+17*j(1,5.3),-66+20*j(1,4.5)))
# ================= 등 뒤의 팔: 열쇠 → 마디마다 한 박자씩 늦는 용수철 =================
def armf(v,T,keys,f=(8.5,7.,5.6),z=.55,live=lambda t:1.):
    I=idle_arms(v,0.);full=[];last=dict(I)
    for t,d in keys:last={**last,**d};full.append((t,np.concatenate([last[c] for c in 'ABCD'])))
    n=int(round(T*120))+1;tt=np.arange(n)/120.;Y=np.array([track(full,t) for t in tt])
    for j in range(3):Y[:,j::3]=spring(Y[:,j::3],1/120,f[j],z)
    def g(t):
        i=min(int(t*120),n-2);u=t*120-i;y=Y[i]*(1-u)+Y[i+1]*u;k=live(t);e=PI2*t;w=np.array([2.2*S_(e*1.1+.3),3.*S_(e*1.7+1.),4.*S_(e*2.3+.2),2.*S_(e*.9+2.),3.*S_(e*1.5+3.),4.*S_(e*2.1+1.),2.2*S_(e*1.2+4.),3.2*S_(e*1.9+5.),4.6*S_(e*2.6+2.),2.*S_(e*1.+5.4),3.*S_(e*1.6+.8),4.6*S_(e*2.4+3.6)]);w0=np.array([2.2*S_(.3),3.*S_(1.),4.*S_(.2),2.*S_(2.),3.*S_(3.),4.*S_(1.),2.2*S_(4.),3.2*S_(5.),4.6*S_(2.),2.*S_(5.4),3.*S_(.8),4.6*S_(3.6)]);y=y+w*k*smooth(t/.3)*smooth((T-t)/.3);return {c:tuple(y[3*i:3*i+3]) for i,c in enumerate('ABCD')}
    return g
LAG=dict(hips=-.025,spine=-.015,chest=-.005,neck=.015,head=.03,armR=0.,foreR=.012,handR=.02,wpn=.028,armL=.02,foreL=.035,handL=.05)
def act(G,v0,T,segs,keys,ak,extra=None,lag=LAG,live=lambda t:.6,fps=30,**m):
    """ak 의 값: 세 각도(바깥=0, 위=90) 또는 dict(to=세상 자리, h=손 방향, el=팔꿈치 쪽)"""
    K,lift=G.clip(keys)
    def ev(t,v):
        e=1-smooth((t-T+.12)/.12);E=G.ev(K,lift,t,{k:x*smooth(t/.1)*e for k,x in lag.items()})
        if extra:
            for n,x in extra(t).items():E[n]=E[n]+np.asarray(x,float)
        return E
    pv=dict(idle_arms(FAM[v0],0.));ak2=[]
    for t,d in ak:
        o={}
        for c,x in d.items():
            if isinstance(x,dict):u=[w for a,w in segs if t>=a-1e-6][-1];x=reach(G,c,u,ev(t,u),x['to'],x['h'],x['el'],pv[c])
            o[c]=pv[c]=x
        ak2.append((t,o))
    af=armf(FAM[v0],T,ak2,live=live);c,x=bake(G,T,segs,ev,af,fps=fps);return c,{**m,**x}
shake=lambda t,a,b,k=1.:smooth((t-a)/.12)*(1-smooth((t-b)/.05))*k
def near(y,arm,lean,L,body=(0,0,0,0,0),tilt=(-32,-42),x=0.,fR=None,fL=None,**k):
    """앞에서 닿는 순간(FA): 두 팔은 화면에서 본 방향으로 바로 적고(메스 든 팔 네 마디, 맨손 팔 세 마디), tilt 만큼 보는 쪽으로 내민다. 몸통은 보는 쪽으로 숙인다"""
    B5=('hips','spine','chest','neck','head')
    d=dict(x=x,y=y,tarmR=(0,tilt[0]),tforeR=(0,tilt[1]),**dict(zip(B5,body)),**{'t'+n:(0,a) for n,a in zip(B5,lean)},**{'@'+n:a for n,a in zip(('armR','foreR','handR','wpn','armL','foreL','handL'),(*arm,*L))},**k)
    if fR:d['fR']=fR
    if fL:d['fL']=fL
    return d
def far(y,arm,L,lean,body=(0,0,0,0,0),x=0.,fR=None,fL=None,dip=-.05,tilt=(0,0),**k):
    """뒤에서 본 닿는 순간(BA): 먼 쪽으로 뻗는 것은 화면 위로 간다. 두 팔은 화면에서 본 방향(오른쪽 0, 위 90)으로 바로 적는다. 고개는 어깨 너머로 묻힌다"""
    B5=('hips','spine','chest','neck','head')
    d=dict(x=x,y=y,ohead=(0,dip),tarmR=(0,tilt[0]),tforeR=(0,tilt[1]),**dict(zip(B5,body)),**{'t'+n:(0,-a) for n,a in zip(B5,lean)},**{'@'+n:a for n,a in zip(('armR','foreR','handR','wpn','armL','foreL','handL'),(*arm,*L))},**k)
    if fR:d['fR']=fR
    if fL:d['fL']=fL
    return d
# ================= ① 파고들어 긋기: 몸을 낮춰 뒤로 감았다가 미끄러지듯 파고들며 메스를 긋는다. 등 뒤의 팔이 .05초씩 어긋나 뒤따라 꽂힌다 =================
def atk1(G,v):
    T=1.86;h=H0[v]
    if v=='S':
        segs=[(0,'S'),(.28,'SR'),(.815,'SA'),(1.42,'S')]
        K=[(0,'S',h),(.10,'S',mix(h,dict(x=.03,y=-.05,hips=-2,spine=-2,chest=-4,head=3,armR=2,foreR=-6,handR=-6,armL=5,foreL=6))),
           (.36,'SR',dict(sx=-.17,y=-.02,FR=(-.70,),FL=(.33,),chest=2,head=2,armR=6,foreR=-2,handR=0,wpn=0)),
           (.54,'SR',dict(sx=-.21,y=-.055,FR=(-.70,),FL=(.33,),hips=2,spine=2,chest=4,neck=-2,head=-2,armR=-6,foreR=-8,handR=-6,wpn=-10,armL=6,foreL=8,handL=8)),
           (.715,'SR',dict(sx=-.225,y=-.075,FR=(-.70,),FL=(.33,),hips=2,spine=2,chest=5,neck=-2,head=-3,armR=-9,foreR=-12,handR=-8,wpn=-14,armL=8,foreL=10,handL=8)),
           (.86,'SA',dict(sx=-0.08,y=-.03,FR=(-0.60,),FL=(0.34,),hips=-2,spine=-2,chest=-5,neck=0,head=8,armR=14,foreR=12,handR=8,wpn=12,armL=-10,foreL=-8,lift=.05)),
           (.96,'SA',dict(sx=-0.03,y=-.075,FR=(-0.54,),FL=(0.34,),hips=-3,spine=-3,chest=-8,neck=1,head=12,armR=28,foreR=27,handR=20,wpn=15,armL=-18,foreL=-16,handL=-10,lift=.0)),
           (1.16,'SA',dict(sx=-0.04,y=-.055,FR=(-0.52,),FL=(0.34,),hips=-2,spine=-2,chest=-6,neck=1,head=10,armR=24,foreR=23,handR=16,wpn=11,armL=-14,foreL=-12,handL=-6,lift=.0)),
           (1.54,'S',mix(h,dict(x=.02,y=-.045,hips=1,chest=2,head=-2,armR=-4,foreR=2,armL=2,FL=(.19,),FR=(-.175,)))),(T,'S',h)]
        AK=[(0,{}),(.12,dict(A=(50,-30,-60),B=(2,-60,-86),C=(40,-40,-90),D=(-14,-60,-110))),
            (.40,dict(A=(84,140,176),B=(36,64,40),C=(82,112,74),D=(8,46,20))),(.72,dict(A=(80,146,186),B=(42,74,54),C=(90,122,94),D=(18,62,38))),
            (.80,dict(A=(100,150,182))),(.89,dict(A=(158,206,216),B=(30,40,0))),(.935,dict(C=(24,-14,-34),B=(-120,-130,-150))),(.98,dict(A=(156,204,214),B=(-176,-176,-172),D=(26,64,44))),(1.03,dict(D=(8,-10,-16),C=(20,-18,-38))),
            (1.16,dict(A=(150,196,206),B=(-172,-170,-166),C=(24,-14,-30),D=(4,-14,-22))),(1.30,dict(A=(118,150,150),D=(4,-14,-22))),(1.42,dict(B=(-90,-110,-120),C=(48,10,-20))),(1.56,dict(A=(66,0,-20),B=(-10,-60,-90),C=(56,-4,-40),D=(-10,-46,-70))),(T,idle_arms(v,0.))]
        return act(G,v,T,segs,K,AK,lambda t:{'a.wpn':2.*shake(t,.45,.72)*S_(t*62),'a.handL':2.*shake(t,.45,.72)*S_(t*55+1)},snap=.72,hit=HIT)
    F=v=='F';g=1 if F else -1;R_,A_=('FR','FA') if F else ('BR','BA');segs=[(0,v),(.235,R_),(.815,A_),(1.40,v)]
    if F:
        K=[(0,v,h),(.10,v,mix(h,dict(y=-.055,x=.02,chest=2,head=-2,armR=5,armL=-5))),
           (.36,R_,dict(x=-.03,y=-.02,hips=2,chest=4,head=-4,armR=8,foreR=14,handR=6,wpn=10,armL=-8,foreL=-8,tchest=(0,-5),fR=(-.03,0,0,-.12),fL=(.03,0,0,.06))),
           (.54,R_,dict(x=-.055,y=.0,hips=3,spine=2,chest=6,neck=-2,head=-7,armR=-3,foreR=-4,handR=-6,wpn=-10,armL=-14,foreL=-12,tchest=(0,-9),fR=(-.03,0,0,-.14),fL=(.03,0,0,.06))),
           (.715,R_,dict(x=-.06,y=.0,hips=3,spine=2,chest=7,neck=-2,head=-8,armR=-6,foreR=-8,handR=-8,wpn=-16,armL=-16,foreL=-14,tchest=(0,-11),fR=(-.03,0,0,-.14),fL=(.03,0,0,.06))),
           (.86,A_,near(y=-.15,x=-.03,body=(-5,-4,-9,1,6),lean=(9,22,33,28,8),arm=(-72,-82,-84,-80),L=(-46,-24,-30),fR=(-.03,0,0,-.20),fL=(.04,0,0,.46),lift=.06)),
           (.95,A_,near(y=-.205,x=-.03,body=(-6,-5,-12,1,9),lean=(11,26,39,33,9),arm=(-67,-74,-72,-62),L=(-20,14,6),fR=(-.03,0,0,-.20),fL=(.04,0,0,.46))),
           (1.16,A_,near(y=-.185,x=-.03,body=(-5,-4,-10,1,8),lean=(10,24,36,31,8),arm=(-68,-75,-74,-65),L=(-26,4,-4),fR=(-.03,0,0,-.20),fL=(.04,0,0,.46))),
           (1.32,A_,near(y=-.10,x=.03,body=(-2,-2,-4,0,3),lean=(5,14,22,18,5),arm=(-78,-74,-72,-48),L=(-62,-48,-58),fR=(-.02,0,0,-.12),fL=(.03,0,0,.24))),
           (1.54,v,mix(h,dict(y=-.03,x=-.01,chest=2,head=-3,armR=-4,armL=3))),(T,v,h)]
    else:
        K=[(0,v,h),(.10,v,mix(h,dict(y=-.055,x=-.02,chest=-2,head=2,armR=-5,armL=5))),
           (.36,R_,dict(x=.03,y=-.02,hips=-2,chest=-4,head=4,armR=-6,foreR=-10,wpn=-8,armL=-6,foreL=-8,tchest=(0,4),fR=(.05,0,0,.10),fL=(-.05,0,0,-.06))),
           (.54,R_,dict(x=.045,y=.0,hips=-3,spine=-2,chest=-6,head=6,armR=4,foreR=6,handR=4,wpn=8,armL=-12,foreL=-12,tchest=(0,7),fR=(.05,0,0,.12),fL=(-.05,0,0,-.06))),
           (.715,R_,dict(x=.05,y=.0,hips=-3,spine=-2,chest=-7,head=7,armR=6,foreR=8,handR=6,wpn=12,armL=-14,foreL=-14,tchest=(0,8),fR=(.05,0,0,.12),fL=(-.05,0,0,-.06))),
           (.86,A_,far(y=-.10,x=.06,body=(-4,-5,-11,-3,-6),lean=(12,28,42,36,14),arm=(12,24,30,28),L=(-122,-104,-104),fR=(.06,0,0,.22),fL=(-.05,0,0,-.52),lift=.06)),
           (.905,A_,far(y=-.13,x=.03,body=(-1,-1,-2,0,-2),lean=(13,30,45,39,15),arm=(62,88,92,80),L=(-136,-120,-118),fR=(.06,0,0,.22),fL=(-.05,0,0,-.52),tilt=(-44,-48))),
           (.96,A_,far(y=-.145,x=.0,body=(3,4,8,2,5),lean=(14,32,48,41,16),arm=(122,154,160,162),L=(-152,-142,-140),fR=(.06,0,0,.22),fL=(-.05,0,0,-.52),tilt=(-24,-10))),
           (1.03,A_,far(y=-.14,x=-.005,body=(3,5,10,2,6),lean=(14,32,48,41,16),arm=(132,170,178,182),L=(-158,-148,-146),fR=(.06,0,0,.22),fL=(-.05,0,0,-.52),tilt=(-20,0))),
           (1.18,A_,far(y=-.12,x=.0,body=(3,4,8,2,5),lean=(13,30,45,38,15),arm=(126,162,170,174),L=(-152,-142,-140),fR=(.06,0,0,.22),fL=(-.05,0,0,-.52),tilt=(-20,0))),
           (1.32,A_,far(y=-.06,x=.01,body=(1,1,2,0,1),lean=(6,15,23,19,8),arm=(40,70,76,60),L=(-126,-114,-110),fR=(.03,0,0,.12),fL=(-.03,0,0,-.26),dip=-.02,tilt=(-40,-40))),
           (1.54,v,mix(h,dict(y=-.03,x=.01,chest=-2,head=3,armR=4,armL=-3))),(T,v,h)]
    up=dict(A=(84,66,48),B=(30,52,30),C=(84,64,46),D=(28,50,26));up2=dict(A=(90,78,62),B=(36,62,44),C=(90,76,60),D=(34,60,40))
    if F:st=dict(A=dict(to=(-.30,.40),h=-82,el=(-1,.7)),C=dict(to=(.16,.34),h=-98,el=(1,.7)),B=dict(to=(-.58,.52),h=-70,el=(-1,.35)),D=dict(to=(.60,.44),h=-108,el=(1,.35)))
    else:st=dict(A=dict(to=(.78,2.20),h=50,el=(-1,1)),C=dict(to=(.10,2.24),h=44,el=(-1,.6)),B=dict(to=(1.06,1.76),h=28,el=(1,-1)),D=dict(to=(-.20,2.10),h=56,el=(-1,.3)))
    AK=[(0,{}),(.12,dict(A=(50,-26,-56),B=(0,-56,-84),C=(44,-34,-84),D=(-10,-56,-100))),(.40,up),(.74,up2),(.81,dict(A=up2['A'])),(.90,dict(A=st['A'],B=up2['B'])),(.95,dict(C=st['C'],B=up2['B'])),(1.0,dict(B=st['B'],D=up2['D'])),(1.05,dict(D=st['D'])),(1.18,dict(A=st['A'],C=st['C'])),(1.32,dict(A=(66,0,-30),B=st['B'],D=st['D'])),(1.42,dict(C=(62,0,-30))),(1.58,dict(B=(4,-40,-66),D=(0,-40,-66))),(T,idle_arms(v,0.))]
    return act(G,v,T,segs,K,AK,lambda t:{'a.wpn':2.*shake(t,.45,.72)*S_(t*62)},snap=.72,hit=HIT)
# ================= ② 모아 찌르기: 여섯 팔을 활짝 폈다가 한꺼번에 앞으로 모아 꿰뚫는다 =================
def atk2(G,v):
    T=2.06;h=H0[v]
    if v=='S':
        segs=[(0,'S'),(.265,'SH'),(.815,'ST'),(1.50,'S')]
        K=[(0,'S',h),(.13,'S',mix(h,dict(x=.02,y=-.075,hips=-3,spine=-4,chest=-7,neck=-2,head=2,armR=14,foreR=26,handR=6,armL=10,foreL=22,handL=10))),
           (.42,'SH',dict(sx=-.08,y=.05,FR=(-.42,),FL=(.30,),hips=3,spine=3,chest=5,neck=2,head=4,armR=8,foreR=10,wpn=10,armL=8,foreL=8)),
           (.60,'SH',dict(sx=-.13,y=.06,FR=(-.42,),FL=(.30,),hips=5,spine=4,chest=9,neck=3,head=5,armR=-6,foreR=-8,handR=-6,wpn=-12,armL=22,foreL=20,handL=14)),
           (.725,'SH',dict(sx=-.14,y=.045,FR=(-.42,),FL=(.30,),hips=5,spine=4,chest=10,neck=3,head=4,armR=-9,foreR=-12,handR=-8,wpn=-16,armL=26,foreL=24,handL=16)),
           (.86,'ST',{**dict(sx=-0.10,y=-.065,FR=(-0.56,),FL=(0.32,),hips=-4,spine=-3,chest=-8,neck=1,head=8,armR=-15,foreR=-14,handR=-2,wpn=-8,lift=.05),'@armL':-44,'@foreL':-28,'@handL':-30}),
           (.95,'ST',{**dict(sx=-0.04,y=-.095,FR=(-0.52,),FL=(0.32,),hips=-5,spine=-4,chest=-10,neck=1,head=11,armR=-11,foreR=-12,handR=2,wpn=-3,lift=0.),'@armL':-40,'@foreL':-24,'@handL':-26}),
           (1.22,'ST',{**dict(sx=-0.05,y=-.08,FR=(-0.52,),FL=(0.32,),hips=-4,spine=-3,chest=-9,neck=1,head=10,armR=-13,foreR=-13,handR=0,wpn=-6,lift=0.),'@armL':-44,'@foreL':-28,'@handL':-30}),
           (1.70,'S',mix(h,dict(x=.02,y=-.045,hips=1,chest=2,head=-2,armR=-4,foreR=2,armL=2,FL=(.19,),FR=(-.175,)))),(T,'S',h)]
        AK=[(0,{}),(.14,dict(A=(40,-70,-120),B=(-20,-80,-120),C=(30,-70,-120),D=(-30,-80,-130))),
            (.44,dict(A=(74,62,50),B=(20,8,-4),C=(74,60,46),D=(18,6,-6))),(.73,dict(A=(82,72,64),B=(28,18,8),C=(82,72,62),D=(26,16,8))),(.77,dict(A=(92,86,80),B=(20,6,-10))),
            (.86,dict(A=(158,196,202),B=(-176,-184,-182),C=(12,-10,-18),D=(2,-2,-6))),(.96,dict(A=(162,190,194),B=(-178,-180,-178),C=(8,-6,-10),D=(0,0,-2))),
            (1.22,dict(A=(156,186,190),B=(-174,-174,-172),C=(12,-6,-12),D=(-2,-4,-8))),(1.42,dict(A=(112,130,120),B=(-96,-108,-116),C=(40,4,-24),D=(-8,-24,-44))),(1.66,dict(A=(66,-2,-24),B=(-6,-56,-84),C=(56,-6,-46),D=(-8,-46,-76))),(T,idle_arms(v,0.))]
        return act(G,v,T,segs,K,AK,lambda t:{'a.wpn':2.*shake(t,.5,.73)*S_(t*62),'a.handL':3.*shake(t,.5,.73)*S_(t*55+1)},snap=.73,hit=HIT)
    F=v=='F'
    if F:
        segs=[(0,v),(.25,'FO'),(.815,'FA'),(1.46,v)]
        K=[(0,v,h),(.13,v,mix(h,dict(y=-.08,tchest=(0,6),armR=10,foreR=14,armL=-10,foreL=-14))),
           (.42,'FO',dict(y=.0,armR=8,foreR=8,armL=-8,foreL=-8,tchest=(0,-6),thead=(0,-6),fR=(-.07,0,0,-.05),fL=(.07,0,0,-.05))),
           (.60,'FO',dict(y=.02,armR=-14,foreR=-16,handR=-10,wpn=-14,armL=14,foreL=16,handL=12,tspine=(0,-6),tchest=(0,-12),thead=(0,-10),fR=(-.07,0,0,-.05),fL=(.07,0,0,-.05))),
           (.725,'FO',dict(y=.015,armR=-18,foreR=-20,handR=-12,wpn=-18,armL=18,foreL=20,handL=14,tspine=(0,-7),tchest=(0,-13),thead=(0,-11),fR=(-.07,0,0,-.05),fL=(.07,0,0,-.05))),
           (.86,'FA',near(y=-.15,x=.02,body=(0,0,0,0,0),lean=(10,24,36,30,8),arm=(-62,-82,-84,-88),L=(-84,-146,-136),fR=(-.06,0,0,-.18),fL=(.06,0,0,.46),lift=.06)),
           (.96,'FA',near(y=-.215,x=.02,body=(0,0,0,0,0),lean=(12,28,42,35,9),arm=(-58,-80,-84,-90),L=(-88,-154,-144),fR=(-.06,0,0,-.18),fL=(.06,0,0,.46))),
           (1.22,'FA',near(y=-.195,x=.02,body=(0,0,0,0,0),lean=(11,26,39,33,8),arm=(-60,-81,-84,-89),L=(-86,-150,-140),fR=(-.06,0,0,-.18),fL=(.06,0,0,.46))),
           (1.38,'FA',near(y=-.10,x=.01,body=(0,0,0,0,0),lean=(5,14,22,18,5),arm=(-80,-76,-74,-52),L=(-82,-92,-90),fR=(-.03,0,0,-.10),fL=(.04,0,0,.24))),
           (1.70,v,mix(h,dict(y=-.03,head=-3))),(T,v,h)]
        st=dict(A=dict(to=(-.12,.34),h=-74,el=(-1,.7)),B=dict(to=(-.26,.44),h=-52,el=(-1,.4)),C=dict(to=(.16,.34),h=-106,el=(1,.7)),D=dict(to=(.30,.44),h=-128,el=(1,.4)))
    else:
        segs=[(0,v),(.25,'BR'),(.815,'BA'),(1.46,v)]
        K=[(0,v,h),(.13,v,mix(h,dict(y=-.08,armR=-8,foreR=-10,armL=8,foreL=10))),
           (.42,'BR',dict(y=.0,armR=-8,foreR=-22,wpn=-20,armL=-20,foreL=-30,tchest=(0,5),fR=(.06,0,0,.04),fL=(-.06,0,0,.04))),
           (.60,'BR',dict(y=.02,armR=6,foreR=-10,handR=6,wpn=-10,armL=-40,foreL=-50,handL=-20,tchest=(0,9),thead=(0,6),fR=(.06,0,0,.04),fL=(-.06,0,0,.04))),
           (.725,'BR',dict(y=.015,armR=9,foreR=-8,handR=8,wpn=-8,armL=-46,foreL=-56,handL=-24,tchest=(0,10),thead=(0,7),fR=(.06,0,0,.04),fL=(-.06,0,0,.04))),
           (.86,'BA',far(y=-.10,x=.08,body=(-5,-6,-12,-3,-4),lean=(11,25,37,32,13),arm=(30,40,42,38),L=(-140,-128,-124),fR=(.10,0,0,.26),fL=(-.02,0,0,-.52),lift=.06)),
           (.96,'BA',far(y=-.15,x=.13,body=(-7,-8,-16,-4,-5),lean=(13,29,43,37,15),arm=(37,44,45,43),L=(-150,-142,-138),fR=(.10,0,0,.26),fL=(-.02,0,0,-.52))),
           (1.22,'BA',far(y=-.13,x=.12,body=(-6,-7,-14,-4,-5),lean=(12,27,40,34,14),arm=(34,41,43,40),L=(-146,-137,-133),fR=(.10,0,0,.26),fL=(-.02,0,0,-.52))),
           (1.38,'BA',far(y=-.06,x=.04,body=(-2,-2,-4,0,0),lean=(6,15,23,19,8),arm=(-10,30,34,22),L=(-126,-114,-110),fR=(.05,0,0,.14),fL=(-.01,0,0,-.26),dip=-.02)),
           (1.70,v,mix(h,dict(y=-.03,head=3))),(T,v,h)]
        st=dict(A=dict(to=(.92,2.22),h=46,el=(-1,1)),B=dict(to=(1.20,1.74),h=24,el=(1,-1)),C=dict(to=(.60,2.10),h=48,el=(-.8,1)),D=dict(to=(.34,2.00),h=52,el=(-1,.8)))
    AK=[(0,{}),(.14,dict(A=(40,-70,-120),B=(-20,-80,-120),C=(40,-70,-120),D=(-20,-80,-130))),(.44,dict(A=(68,52,40),B=(14,4,-8),C=(68,52,38),D=(14,4,-8))),(.735,dict(A=(80,70,62),B=(26,18,8),C=(80,70,60),D=(26,18,8))),(.86,st),(1.22,st),(1.44,dict(A=(70,0,-30),B=(10,-30,-50),C=(68,0,-34),D=(8,-30,-56))),(T,idle_arms(v,0.))]
    return act(G,v,T,segs,K,AK,lambda t:{'a.wpn':2.*shake(t,.5,.73)*S_(t*62)},snap=.73,hit=HIT)
# ================= ③ 부채: 몸을 젖히며 등 뒤의 팔을 하나씩 부채처럼 편다. 멈춘다. 딱, 닫힌다 =================
def cast(G,v):
    T=2.34;h=H0[v];fan=dict(A=(84,82,80),B=(44,40,36),C=(84,82,80),D=(44,40,36))
    if v=='S':
        segs=[(0,'S'),(.30,'H'),(.95,'SA'),(1.62,'S')]
        K=[(0,'S',h),(.18,'S',mix(h,dict(y=-.06,hips=-3,spine=-3,chest=-6,neck=-3,head=-4,armR=8,foreR=18,armL=6,foreL=16,handL=8))),
           (.46,'H',dict(sx=.0,y=-.01,FR=(-.30,),FL=(.27,),hips=1,chest=1,armR=4,foreR=10,handR=6,wpn=10,armL=6,foreL=6)),
           (.70,'H',dict(sx=-.03,y=.015,FR=(-.30,),FL=(.27,),hips=3,spine=3,chest=5,neck=3,head=5,armR=-8,foreR=6,handR=6,wpn=16,armL=20,foreL=24,handL=16)),
           (.90,'H',dict(sx=-.035,y=.02,FR=(-.30,),FL=(.27,),hips=3,spine=3,chest=6,neck=3,head=6,armR=-10,foreR=6,handR=6,wpn=18,armL=22,foreL=28,handL=18)),
           (REL,'SA',dict(sx=.12,y=-.02,FR=(-.30,),FL=(.50,),hips=1,spine=2,chest=1,neck=2,head=3,armR=26,foreR=34,handR=16,wpn=30,armL=-6,foreL=20,handL=20,lift=.03)),
           (1.07,'SA',dict(sx=.15,y=-.06,FR=(-.30,),FL=(.50,),hips=0,spine=1,chest=-1,neck=1,head=6,armR=32,foreR=40,handR=18,wpn=36,armL=-8,foreL=26,handL=26)),
           (1.38,'SA',dict(sx=.14,y=-.045,FR=(-.30,),FL=(.50,),hips=1,spine=2,chest=1,neck=2,head=5,armR=28,foreR=36,handR=16,wpn=32,armL=-6,foreL=22,handL=22)),
           (1.86,'S',mix(h,dict(x=.01,y=-.04,hips=1,chest=2,head=-2,armR=-3,foreR=2,FL=(.18,),FR=(-.18,)))),(T,'S',h)]
        cl=dict(A=dict(to=(1.20,1.36),h=-38,el=(0,1)),B=dict(to=(1.14,1.14),h=12,el=(0,-1)),C=dict(to=(1.0,1.46),h=-56,el=(0,1)),D=dict(to=(.92,1.08),h=40,el=(0,-1)))
    elif v=='F':
        segs=[(0,v),(.30,'FO'),(.95,'FA'),(1.60,v)]
        K=[(0,v,h),(.18,v,mix(h,dict(y=-.06,tchest=(0,6),armR=6,foreR=12,armL=-6,foreL=-12))),
           (.46,'FO',dict(y=-.01,armR=16,foreR=10,wpn=20,armL=-12,foreL=-6,tchest=(0,-5))),(.70,'FO',dict(y=.015,chest=2,head=-5,armR=0,foreR=-6,wpn=10,armL=4,foreL=8,handL=8,tspine=(0,-6),tchest=(0,-12),thead=(0,-12))),
           (.90,'FO',dict(y=.02,chest=2,head=-6,armR=-2,foreR=-8,wpn=8,armL=6,foreL=10,handL=10,tspine=(0,-7),tchest=(0,-13),thead=(0,-13))),
           (REL,'FA',near(y=-.10,body=(0,0,-3,0,3),lean=(6,14,22,18,4),arm=(-86,10,14,46),L=(-84,-176,-184),fL=(.02,0,0,.24),lift=.03)),
           (1.07,'FA',near(y=-.145,body=(0,0,-4,0,4),lean=(8,18,27,22,5),arm=(-82,18,24,56),L=(-86,-188,-196),fL=(.02,0,0,.24))),
           (1.38,'FA',near(y=-.125,body=(0,0,-3,0,3),lean=(7,16,25,20,5),arm=(-83,15,21,52),L=(-85,-182,-190),fL=(.02,0,0,.24))),
           (1.86,v,mix(h,dict(y=-.03,head=-3))),(T,v,h)]
        cl=dict(A=dict(to=(-.05,1.02),h=-58,el=(-1,.8)),B=dict(to=(-.04,.86),h=-22,el=(-1,0)),C=dict(to=(.05,1.08),h=-124,el=(1,.8)),D=dict(to=(.07,.98),h=-160,el=(1,0)))
    else:
        segs=[(0,v),(.30,'BR'),(.95,'BA'),(1.60,v)]
        K=[(0,v,h),(.18,v,mix(h,dict(y=-.06,armR=-6,foreR=-10,armL=6,foreL=10))),
           (.46,'BR',dict(y=-.01,armR=-22,foreR=-40,wpn=-50,armL=-4,foreL=-10,tchest=(0,5))),(.70,'BR',dict(y=.015,chest=-2,head=5,armR=-12,foreR=-28,wpn=-40,armL=-18,foreL=-26,handL=-12,tspine=(0,5),tchest=(0,11),thead=(0,12))),
           (.90,'BR',dict(y=.02,chest=-2,head=6,armR=-10,foreR=-26,wpn=-38,armL=-20,foreL=-28,handL=-14,tspine=(0,6),tchest=(0,12),thead=(0,13))),
           (REL,'BA',far(y=-.07,x=.0,body=(0,1,2,0,2),lean=(6,15,24,20,8),arm=(24,112,128,146),L=(-128,-96,-92),fL=(-.02,0,0,-.24),dip=-.02,lift=.03)),
           (1.07,'BA',far(y=-.11,x=.0,body=(0,1,3,0,3),lean=(8,19,30,26,10),arm=(20,118,136,154),L=(-134,-104,-100),fL=(-.02,0,0,-.24),dip=-.03)),
           (1.38,'BA',far(y=-.095,x=.0,body=(0,1,2,0,2),lean=(7,17,27,23,9),arm=(22,115,132,150),L=(-131,-100,-96),fL=(-.02,0,0,-.24),dip=-.03)),
           (1.53,'BA',far(y=-.05,x=.0,body=(0,0,0,0,0),lean=(3,8,13,11,4),arm=(-22,22,28,14),L=(-118,-106,-102),fL=(-.01,0,0,-.10),dip=-.01)),
           (1.86,v,mix(h,dict(y=-.03,head=3))),(T,v,h)]
        cl=dict(A=dict(to=(.20,2.14),h=128,el=(1,.6)),B=dict(to=(.36,1.90),h=150,el=(1,.2)),C=dict(to=(-.20,2.10),h=52,el=(-1,.6)),D=dict(to=(-.34,1.88),h=30,el=(-1,.2)))
    AK=[(0,{}),(.18,dict(A=(44,-64,-110),B=(-16,-76,-118),C=(40,-64,-116),D=(-24,-78,-126))),(.30,dict(B=(-10,-70,-110))),(.42,dict(A=(88,78,64),C=(30,-60,-110))),(.52,dict(C=(88,78,64),B=(-6,-60,-100))),(.62,dict(A=fan['A'],B=(48,34,18),D=(-10,-60,-110))),(.72,dict(C=fan['C'],D=(48,34,18),B=fan['B'])),(.80,fan),(.93,fan),(.995,cl),(1.38,cl),(1.60,dict(A=(80,20,0),B=(-8,-60,-96),C=(66,0,-36),D=(-6,-56,-94))),(T,idle_arms(v,0.))]
    if v=='S':AK[-2]=(1.60,dict(A=(90,60,30),B=(-70,-110,-140),C=(60,-20,-60),D=(-14,-70,-110)))
    return act(G,v,T,segs,K,AK,lambda t:{'a.chest':1.*shake(t,.62,.93)*S_(t*66),'a.head':1.4*shake(t,.62,.93)*S_(t*58),'a.wpn':2.4*shake(t,.5,.93)*S_(t*62)},live=lambda t:.35+1.2*shake(t,.6,.93),snap=.92,hit=REL)
# ================= 맞음: 휘청이고, 등 뒤의 팔이 거미 다리처럼 움츠러든다 =================
def hit(G,v):
    T=.62;h=H0[v];S=v=='S';g=1 if v!='B' else -1;cu=dict(A=(58,-70,-128),B=(4,-96,-150),C=(56,-74,-138),D=(0,-100,-156))
    if S:K=[(0,v,h),(.055,v,mix(h,dict(x=-.07,y=-.02,hips=5,spine=5,chest=11,neck=5,head=12,armR=-14,foreR=-12,wpn=-8,armL=18,foreL=12,handL=-10,sway=-4))),(.17,v,mix(h,dict(x=-.10,y=-.085,hips=3,spine=3,chest=5,neck=0,head=0,armR=-6,foreR=8,wpn=6,armL=8,foreL=14,handL=8,sway=4,fR=(-.05,)))),(.38,v,mix(h,dict(x=-.03,y=-.05,hips=-2,spine=-1,chest=-4,head=-5,armR=4,foreR=5,armL=-3,foreL=3,sway=1,fR=(-.05,)))),(T,v,h)]
    else:K=[(0,v,h),(.055,v,mix(h,dict(x=.04,y=-.02,hips=3,spine=3,chest=6,head=9,armR=-g*12,foreR=-g*12,armL=g*14,foreL=g*12,tchest=(0,-g*14),thead=(0,-g*16),sway=-4))),(.17,v,mix(h,dict(x=.055,y=-.085,hips=2,spine=2,chest=3,head=0,armR=-g*5,foreR=g*8,armL=g*6,foreL=-g*8,tchest=(0,-g*4),sway=4))),(.38,v,mix(h,dict(x=.015,y=-.05,chest=-2,head=-4,sway=1))),(T,v,h)]
    AK=[(0,{}),(.03,dict(A=(92,60,30),B=(30,20,0),C=(92,60,30),D=(30,20,0))),(.12,cu),(.24,cu),(.38,dict(A=(60,-40,-80),D=(0,-70,-120))),(.50,dict(B=(4,-60,-90),C=(50,-30,-80))),(T,idle_arms(v,0.))]
    return act(G,v,T,[(0,v)],K,AK,live=lambda t:.4)
# ================= 쓰러짐: 비틀거리다 무릎이 꺾이고, 앞으로 엎어진다. 등 뒤의 팔은 죽은 거미처럼 안으로 말린다 =================
def death(G,v):
    T=3.0;h=H0[v]
    curl=dict(A=(96,-70,-150),B=(58,-86,-176),C=(80,-100,-190),D=(36,-120,-210))
    if 1:
        segs=dict(S=[(0,'S'),(.62,'S')],F=[(0,'F'),(.30,'S')],B=[(0,'B'),(.335,'S')])[v]
        DX=-.26;KN=dict(FR=(-.40+DX,-.095,-78),FL=(-.22+DX,-.12,-140))     # 무릎 꿇은 두 발
        KD=dict(FR=(-.40+DX,-.09,-88),FL=(-.30+DX,-.13,-150));LY=lambda k:{'@armR':-58+k,'@foreR':-20+k*.6,'@handR':-12+k*.4,'@wpn':-4+k*.4,'@armL':-8+k,'@foreL':4+k*.6,'@handL':-6+k*.3}      # 엎어진 두 발과 두 팔
        K=[(0,v,h)]
        if v=='S':K+=[(.07,'S',mix(h,dict(x=-.08,y=-.01,hips=6,spine=5,chest=12,neck=5,head=14,armR=-18,foreR=-14,wpn=-10,armL=22,foreL=14,handL=-8,sway=-4))),
              (.30,'S',mix(h,dict(x=-.20,y=-.07,hips=5,spine=4,chest=7,neck=1,head=2,armR=-10,foreR=8,wpn=8,armL=14,foreL=18,handL=10,sway=4,fR=(-.24,))))]
        elif v=='B':K+=[(.07,'B',mix(h,dict(x=-.03,y=-.01,hips=-4,spine=-3,chest=-8,head=-12,armR=14,foreR=12,armL=-18,foreL=-14,tchest=(0,14),thead=(0,14)))),
              (.24,'B',mix(h,dict(x=-.10,y=-.055,hips=5,spine=5,chest=9,neck=3,head=8,armR=20,foreR=26,handR=10,wpn=14,armL=-8,foreL=-20,handL=-10,tchest=(0,-6),thead=(0,-4),sway=4,fR=(-.05,0,0,.05),fL=(-.06,0,0,-.05)))),
              (.42,'S',mix(h,dict(x=-.21,y=-.085,hips=5,spine=4,chest=5,neck=1,head=1,armR=-6,foreR=8,wpn=8,armL=12,foreL=16,handL=10,sway=3,fR=(-.24,))))]
        else:K+=[(.07,'F',mix(h,dict(x=.04,y=-.01,hips=4,spine=3,chest=8,head=12,armR=-14,foreR=-12,armL=18,foreL=14,tchest=(0,-14),thead=(0,-16)))),(.40,'S',mix(h,dict(x=-.20,y=-.08,hips=5,spine=4,chest=6,neck=1,head=2,armR=-8,foreR=8,wpn=8,armL=12,foreL=16,handL=10,sway=3,fR=(-.24,))))]
        K+=[(.52,'S',mix(h,dict(x=-.26,y=-.17,hips=0,spine=-2,chest=-5,head=-7,armR=2,foreR=6,armL=6,foreL=10,FR=(-.52,),FL=(-.04,)))),
            (.76,'S',mix(h,dict(x=0.020+DX,y=-.52,hips=-6,spine=-6,chest=-14,neck=-6,head=-12,armR=14,foreR=4,handR=6,wpn=-10,armL=10,foreL=4,handL=6,**KN,lift=.0))),
            (.90,'S',mix(h,dict(x=0.030+DX,y=-.50,hips=-2,spine=-2,chest=-4,neck=-3,head=-10,armR=4,foreR=-2,handR=2,wpn=-6,armL=2,foreL=-2,handL=0,**KN,lift=.0))),
            (1.12,'S',mix(h,dict(x=0.040+DX,y=-.50,hips=0,spine=2,chest=3,neck=-2,head=-4,armR=-4,foreR=-6,armL=-6,foreL=-6,**KN,lift=.0))),
            (1.32,'S',mix(h,dict(x=0.120+DX,y=-.50,hips=-16,spine=-9,chest=-14,neck=-4,head=-6,armR=16,foreR=10,armL=20,foreL=14,**KN,lift=.0))),
            (1.55,'S',{**mix(h,dict(x=0.400+DX,y=-.72,hips=-70,spine=-11,chest=-9,neck=6,head=8,lie=1,sway=-46,**KD,lift=.0)),**LY(0)}),
            (1.65,'S',{**mix(h,dict(x=0.415+DX,y=-.70,hips=-68,spine=-9,chest=-5,neck=10,head=14,lie=1,sway=-50,**KD,lift=.0)),**LY(8)}),
            (1.84,'S',{**mix(h,dict(x=0.420+DX,y=-.745,hips=-73,spine=-12,chest=-9,neck=4,head=3,lie=1,sway=-54,**KD,lift=.0)),**LY(0)}),
            (T,'S',{**mix(h,dict(x=0.425+DX,y=-.76,hips=-75,spine=-12,chest=-10,neck=3,head=0,lie=1,sway=-56,**KD,lift=.0)),**LY(-1)})]
        AK=[(0,{}),(.05,dict(A=(92,70,50),B=(34,20,0),C=(90,64,40),D=(30,16,-6))),(.20,dict(A=(60,-60,-110),B=(10,-90,-130),C=(56,-70,-120),D=(4,-96,-140))),(.44,dict(A=(80,20,-10),B=(18,-30,-60),C=(70,10,-30),D=(10,-36,-70))),(.78,dict(A=(66,-30,-60),B=(-6,-60,-100),C=(52,-34,-80),D=(-20,-70,-120))),
            (1.10,dict(A=(96,40,10),B=(40,0,-30),C=(86,40,0),D=(30,0,-40))),(1.50,dict(A=(118,90,70),B=(80,60,40),C=(110,80,50),D=(70,50,20))),(1.62,dict(A=(100,40,0),B=(62,10,-20),C=(92,30,-20),D=(50,0,-40))),(1.84,dict(A=(112,30,-40),B=(74,0,-70),C=(100,10,-70),D=(60,-30,-110))),(2.10,dict(A=(106,-30,-110),B=(66,-50,-140),C=(92,-60,-150),D=(46,-84,-170))),(2.42,curl),(2.56,dict(A=(96,-62,-130),C=(80,-92,-168))),(2.72,curl),(T,curl)]
    return act(G,v,T,segs,K,AK,live=lambda t:.5*(1-smooth((t-1.7)/.5)))
def all_clips(C,CH,RS,only=None):
    G=Eng(C,CH,RS);out={};meta={};go=lambda n:only is None or n in only
    for v in 'SFB':
        if go('idle'+v):c,m=loop(G,TI,v,lambda t:idle_body(v,t),lambda t:idle_arms(v,t));out['idle'+v]=c;meta['idle'+v]=dict(loop=True,**m)
        if go('walk'+v):c,m=loop(G,TW,v,lambda t:walk_body(v,t),lambda t:walk_arms(v,t));out['walk'+v]=c;meta['walk'+v]=dict(loop=True,speed=VW,**m)
        for n,f in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            if go(n+v):c,m=f(G,v);out[n+v]=c;meta[n+v]=m
    return out,meta
