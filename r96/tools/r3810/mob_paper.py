"""종이 형상(relief246): 빳빳한 종이를 접어 만든 유령. 접은 종이 삿갓, 비틀어 감은 몸, 한쪽은 붉게 바랜 종이 날개, 다른 쪽은 부채처럼 접힌 큰 날개. 때릴 때 접힌 부채가 두 배로 펼쳐진다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
WL,WR=V(.055,1.045,.030),V(-.050,1.030,.015);NL_,NR=5,4;L1,L2=.47,.40;SL,SR=23.,25.
def skeleton():
    human(hip=.76,spine=.86,chest=.98,neck=1.22,head=1.30,sx=.10,sy=1.05,sz=0.,el=(.20,.90,0),wr=(.24,.78,.05),tx=.05,ty=.72,kn=(.05,.45,.02),an=(.05,.12,0),toe=.06)
    chain('rb','hips',[(0,.72,0),(-.01,.55,-.02),(-.035,.40,-.06),(-.105,.27,-.13),(-.215,.205,-.185),(-.330,.175,-.160),(-.385,.105,-.060)],K=150.,C=11.,g=.12,vmax=4.)
    for i in range(NL_):J[f'f{i}']=('chest',WL.copy());J[f'o{i}']=(f'f{i}',WL+rz((i-2)*SL)@V(L1,0,0))
    for i in range(NR):J[f'g{i}']=('chest',WR.copy())
    chain('ba','chest',[(-.06,1.02,-.07),(-.12,.82,-.17),(-.17,.62,-.24)],K=60.,C=6.,g=.5,vmax=3.5);chain('bb','chest',[(.05,1.02,-.08),(.07,.80,-.18),(.08,.58,-.25)],K=60.,C=6.,g=.5,vmax=3.5)
G=Grid((-.10,.60,-.10),(.10,1.40,.12),.0060)
def rz(d):c,s=np.cos(np.radians(d)),np.sin(np.radians(d));return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
R0=np.random.default_rng(7)
def facet(P,bone,kind,sd,out,torn=(),den=1.,jag=.010,n=9,sub=0):
    """평평한 종이 한 면. torn 에 든 변은 찢긴 가장자리. out 은 겉이 향하는 쪽"""
    P=[np.asarray(p,float) for p in P];c0=np.mean(P,0);nn=nz(sum(np.cross(P[i]-c0,P[(i+1)%len(P)]-c0) for i in range(len(P))));r=np.random.default_rng(sd)
    if nn@np.asarray(out,float)<0:P=P[::-1];m_=len(P);torn=tuple((m_-2-i)%m_ for i in torn);nn=-nn
    Q=[];E=[]
    for i,p in enumerate(P):
        q=P[(i+1)%len(P)];Q.append(p)
        if i in torn:
            o=nz(np.cross(nn,q-p));k=max(3,int(n*np.linalg.norm(q-p)/.25))
            for j in range(1,k):t=(j+r.uniform(-.25,.25))/k;Q.append(p+(q-p)*t+o*r.uniform(-1,.25)*jag)
        E.append((p,q,i in torn))
    sub=sub or (2 if np.linalg.norm(np.cross(P[1]-P[0],P[2]-P[0]))>.055 else 1);Q=np.array(Q);m=len(Q);A=np.vstack([Q,Q.mean(0)[None]]);T=[(i,(i+1)%m,m) for i in range(m)];T=np.array(T)
    for _ in range(sub):   # 잘게 나눠 종이가 살짝 배부르게 휜다(변은 그대로라 이웃 면과 틈이 안 생김)
        ed={};N_=[];A=list(A)
        def md(i,j):
            k_=(min(i,j),max(i,j))
            if k_ not in ed:ed[k_]=len(A);A.append((A[i]+A[j])/2)
            return ed[k_]
        for a_,b_,c_ in T:ab,bc,ca=md(a_,b_),md(b_,c_),md(c_,a_);N_+=[(a_,ab,ca),(ab,b_,bc),(ca,bc,c_),(ab,bc,ca)]
        T=np.array(N_);A=np.array(A)
    dd=np.min([np.linalg.norm(A-p-np.clip((A-p)@(q-p)/((q-p)@(q-p)),0,1)[:,None]*(q-p),axis=1) for p,q,_ in E],0);A=A+nn*(np.minimum(dd,.05)*.16*r.uniform(.4,1.))[:,None];m=len(A)-1
    W=np.array([wv(b) for b in (bone(A) if callable(bone) else [bone]*len(A))]);X=nz(P[1]-P[0]);Y=np.cross(nn,X);uv=np.stack([(A-A[0])@X,(A-A[0])@Y],1);th_=nn*(np.minimum(dd/.012,1)*.0045)[:,None];A2=np.vstack([A+th_,A-th_]);T2=np.vstack([T,T[:,[0,2,1]]+m+1])
    PARTS.append(dict(P=A2,T=T2,W=np.vstack([W,W]),kind=kind,lu=np.vstack([uv,uv]),uvw=np.vstack([uv,uv]),seed=sd,den=den,half=len(T),E=E,n=nn))
def wv(b):
    w=np.zeros(len(NAMES))
    for k,x in (b if isinstance(b,dict) else {b:1.}).items():w[IX[k]]+=x
    return w
CC=lambda y:V(np.interp(y,[.27,.40,.55,.72,1.],[-.105,-.035,-.010,0,0]),y,np.interp(y,[.27,.40,.55,.72,1.],[-.13,-.06,-.02,0,0]))
def spine_w(A):
    o=[]
    for p in A:
        y=p[1]
        ks=[(1.25,'neck'),(1.05,'chest'),(.88,'spine'),(.74,'hips'),(.60,'rb0'),(.46,'rb1'),(.33,'rb2'),(.25,'rb3')]
        if y>=ks[0][0]:o.append({'neck':1.});continue
        if y<=ks[-1][0]:o.append({'rb3':1.});continue
        for (a,ka),(b,kb) in zip(ks,ks[1:]):
            if b<=y<=a:f=(y-b)/(a-b);o.append({ka:f,kb:1-f});break
    return o
def shape():
    # 속에서 받치는 가는 심(틈이 비어 보이지 않게)
    G.cone('core',(0,1.32,.03),(0,1.10,0),.030,.046,.01);G.cone('core',(0,1.10,0),(0,.70,0),.046,.055,.01);G.F['all']=G.F['core'];part(G,['core'],160,lambda P_:np.array([wv(b) for b in spine_w(P_)]),'core',.6,id='core',ao='core')
    # 삿갓: 여섯 귀퉁이가 처진 접은 종이
    ap=V(0,1.545,.005);cs=[V(.0,1.400,.235),V(.330,1.315,.075),V(.225,1.345,-.190),V(-.03,1.370,-.255),V(-.245,1.335,-.175),V(-.330,1.315,.085)];mid=[V(.165,1.408,.165),V(.265,1.375,-.060),V(.105,1.385,-.225),V(-.140,1.385,-.220),V(-.270,1.375,-.045),V(-.165,1.408,.170)]
    for i in range(6):
        a,b,m=cs[i],cs[(i+1)%6],mid[i];facet([ap,a,m],'head','pale',10+i,a+m-2*ap+V(0,1.2,0),(1,),1.3);facet([ap,m,b],'head','pale',20+i,m+b-2*ap+V(0,1.2,0),(1,),1.3)
        ia=V(0,1.375,.02)+(a-ap)*V(.12,0,.12);ib=V(0,1.375,.02)+(b-ap)*V(.12,0,.12);facet([a,m,ia],'head','dark',30+i,(0,-1,0));facet([m,b,ib,ia],'head','dark',40+i,(0,-1,0))
    # 얼굴: 뒤집힌 세모로 접은 종이와 그 뒤의 어두운 깃
    f=[V(-.085,1.385,.095),V(0,1.400,.150),V(.085,1.385,.095),V(0,1.195,.135)];facet([f[0],f[1],f[3]],'head','pale',50,(-.5,.1,1),(),1.5);facet([f[1],f[2],f[3]],'head','pale',51,(.5,.1,1),(),1.5)
    for s in(1,-1):facet([V(s*.105,1.385,.060),V(s*.030,1.180,.085),V(s*.015,1.370,.075)],'head','dark',52+s,(s*.2,0,1));facet([V(s*.105,1.385,.060),V(s*.085,1.200,-.035),V(s*.030,1.180,.085)],'head','dark',55+s,(s,0,.3));facet([V(s*.105,1.385,.060),V(0,1.370,-.090),V(s*.0,1.170,-.070),V(s*.085,1.200,-.035)][:4],'head','mid',58+s,(s*.6,0,-1))
    # 몸통: 비틀어 감은 접은 띠. 아래 단이 위 단 밑으로 들어간다
    def wrap(y0,y1,r0,r1,tw,k,sd,zig,kinds,n0=0.,sq=.82,tilt=0.):
        A=[];B=[]
        for i in range(k):
            a=2*np.pi*i/k+n0;b=a+np.radians(tw);A.append(CC(y0)+V(np.sin(a)*r0,tilt*np.sin(a),np.cos(a)*r0*sq));y=y1+(zig if i%2 else -zig)+tilt*1.6*np.sin(b);q=CC(max(y,.27));B.append(V(q[0],y,q[2])+V(np.sin(b)*r1*(1.12 if i%2==0 else .92),0,np.cos(b)*r1*sq*(1.12 if i%2==0 else .92)))
        for i in range(k):
            j=(i+1)%k;c=CC((y0+y1)/2);o=lambda *p:np.mean(p,0)*V(1,0,1)-c*V(1,0,1)+V(0,.15,0);facet([A[i],B[i],B[j]],spine_w,kinds[(i*2)%len(kinds)],sd+i,o(A[i],B[i],B[j]),(1,),1.1);facet([A[i],B[j],A[j]],spine_w,kinds[(i*2+1)%len(kinds)],sd+20+i,o(A[i],B[j],A[j]),(),1.1)
    wrap(1.235,1.085,.050,.150,34,6,100,.030,('pale','mid','pale','pale','mid'),.3,.85,.014)
    wrap(1.120,.945,.088,.150,42,6,150,.034,('mid','pale','pale','mid'),.9,.80,-.022)
    wrap(1.000,.790,.095,.178,46,6,200,.040,('pale','pale','mid'),.2,.84,.030)
    wrap(.860,.620,.110,.200,48,6,250,.050,('pale','mid','pale','pale'),1.0,.86,-.030)
    wrap(.700,.450,.115,.168,52,6,300,.050,('mid','pale','pale'),.4,.88,.030)
    wrap(.520,.330,.090,.110,56,5,350,.040,('pale','mid','pale'),.8,.9,-.015)
    # 앞섶: 가슴에서 엇갈려 내려오는 두 띠
    for s,z,sd in ((1,.012,400),(-1,.0,410)):
        P=[V(s*.085,1.215,.055+z),V(s*.130,1.170,.070+z),V(-s*.030,.985,.150+z),V(-s*.075,1.010,.135+z)];facet(P,'chest','pale',sd,(0,.1,1),(),1.3);facet([P[3],P[2],V(-s*.060,.830,.175+z),V(-s*.125,.870,.150+z)],lambda A:spine_w(A),'pale' if s>0 else 'mid',sd+1,(0,.1,1),(2,),1.2)
    facet([V(.02,1.0,.160),V(.115,.930,.160),V(.030,.600,.225),V(-.050,.640,.215)],spine_w,'pale',420,(0,.1,1),(2,),1.2);facet([V(.115,.930,.160),V(.165,.830,.130),V(.130,.590,.170),V(.030,.600,.225)],spine_w,'mid',421,(.6,.1,1),(2,),1.2)
    # 꼬리: 가늘어지며 말려 올라간 종이 띠
    K=[J[f'rb{i}'][1] for i in range(2,6)]+[V(-.385,.105,-.060),V(-.375,.055,.045)]
    t=np.linspace(0,1,14);C=np.array([cr(K,x*5) for x in t])
    def tb(x):f=x*5+2;j=int(min(f,5));h=min(f-j,1.);return {f'rb{min(j,5)}':1-h,f'rb{min(j+1,5)}':h} if j<5 else {'rb5':1.}
    leaf(C,np.interp(t,[0,.25,.6,1],[.085,.105,.070,.004]),V(-.25,.80,.55),tb,'tail',500,fold=.42,th=.004,jag=.05,den=1.1);leaf(C[:9]+V(.02,-.035,-.01),np.interp(t[:9],[0,.3,.62],[.070,.085,.006]),V(-.1,.35,.9),lambda x:tb(x*.62),'taild',501,fold=.40,th=.004,jag=.05,den=1.)
    # 날개: 뼈마다 한 폭. 묶을 때는 활짝 편 모습
    tz=np.tan(np.radians(SL/2))
    for i in range(NL_):
        M=rz((i-2)*SL);k='pale' if i!=1 else 'mid'
        w=lambda x:x*tz*1.04+.010
        for s in(1,-1):   # 가운데가 솟은 두 면
            p=lambda x,y,z=0:WL+M@V(x,y,z);ed=[L1+L2-.02*(i%2)-(.045 if s>0 else .0)*(i%2)]
            facet([p(0,0,.004),p(L1,0,0),p(L1,s*w(L1),0),p(0,s*.010,0)],f'f{i}',k,520+i*4+s,(0,0,1),(),1.);facet([p(L1,0,0),p(ed[0],0,.026),p(ed[0]-.030,s*w(ed[0]-.03),0),p(L1,s*w(L1),0)],f'o{i}',k,560+i*4+s,(0,0,1),(1,),1.,.016)
    tz=np.tan(np.radians(SR/2))
    for i in range(NR):
        M=rz(180+(i-1.5)*SR);k=('red','red','dark','pale')[i];Lg=(.47,.52,.49,.44)[i];w=lambda x:x*tz*1.06+.010
        for s in(1,-1):p=lambda x,y,z=0:WR+M@V(x,y,z);facet([p(0,0,.004),p(Lg,0,.026),p(Lg-.035,s*w(Lg-.035),0),p(0,s*.010,0)],f'g{i}',k,600+i*4+s,(0,0,1),(1,),1.,.016)
    # 등에서 늘어진 바랜 종잇조각
    for nm,wd_,k in (('ba',.095,'tail'),('bb',.080,'taild')):
        A,B=J[nm+'0'][1],J[nm+'1'][1];E=B+(B-A)*V(.8,1,.6);t=np.linspace(0,1,6);C=np.array([cr([A,B,E],x*2) for x in t]);leaf(C,wd_*np.array([.35,.75,1.,1.,.72,.05]),V(-.3 if nm=='ba' else .3,.3,-1),lambda x,nm=nm:{nm+'0':1-np.clip((x-.35)/.3,0,1),nm+'1':np.clip((x-.35)/.3,0,1)},k,640+len(nm)+(nm=='bb'),fold=.35,jag=.10,th=.004,den=1.)
TC=dict(pale=V(208,199,186),mid=V(172,163,152),dark=V(108,102,98),red=V(150,108,92),tail=V(196,187,175),taild=V(124,117,111),core=V(46,42,42))
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);b=TC[k]
    if k=='core':return np.tile(b,(m,1))
    f0,f1,f2=fbm(q,5,p['seed']%9),fbm(q,18,2),fbm(q,70,4);c=mixc(np.tile(b,(m,1)),b*V(.78,.77,.78),np.clip(.30+f0+f1*.4,0,1)*.55);c=mixc(c,(150,128,104),np.clip(f1*1.5+f0*.5-.55,0,1)*.35);c=c*(1+.05*f2)[:,None]
    r=np.random.default_rng(p['seed']);back=I>=p['half']
    if 'E' in p:
        d=np.full(m,9.);dt=np.full(m,9.)
        for a,e,t in p['E']:
            u=e-a;h=np.clip((q-a)@u/(u@u),0,1);x=np.linalg.norm(q-a-h[:,None]*u,axis=1);d=np.minimum(d,x)
            if t:dt=np.minimum(dt,x)
        nn=p['n'];sh=np.clip(.86+.16*nn[1]+.10*nn[2]+.07*r.uniform(-1,1)+.05*nn[0],.66,1.10)   # 면마다 다른 밝기: 접힌 결이 멀리서도 읽힌다
        c=c*np.where(back,sh*.84,sh)[:,None];c=mixc(c,(236,229,216),np.clip(1-np.abs(d-.006)/.006,0,1)*.42*(~back));c=mixc(c,(66,60,58),np.clip(1-d/.0035,0,1)*.70);c=mixc(c,(62,76,86),np.clip(1-dt/.014,0,1)**1.4*.72)
        cen=np.mean([a for a,_,_ in p['E']],0);g=np.clip(((q-cen)@V(0,1,0))/.12,-1,1);c=c*(1-.13*g)[:,None]   # 위쪽은 위 단의 그늘
        A=[a for a,_,_ in p['E']]
        for _ in range(2):i,j=r.choice(len(A),2,replace=False);a=A[i]*r.uniform(.3,.7)+A[(i+1)%len(A)]*.5;a=(A[i]+A[(i+1)%len(A)])*.5+0*a;e=(A[j]+A[(j+1)%len(A)])*.5;u=e-a;L=u@u+1e-9;h=np.clip((q-a)@u/L,0,1);x=np.linalg.norm(q-a-h[:,None]*u,axis=1);c=mixc(c,(92,86,82),np.clip(1-x/.0022,0,1)*.42*(fbm(q,30,j)>-.1));c=mixc(c,(232,226,214),np.clip(1-np.abs(x-.0045)/.003,0,1)*.22)
    else:
        u,t=lu[:,0],lu[:,1];c=c*np.where(u>0,1.02,.78)[:,None];c=mixc(c,(66,60,58),np.clip(1-np.abs(u)/.05,0,1)*.45);c=mixc(c,(62,76,86),np.clip((np.abs(u)-.86)/.12,0,1)*.6);c=c*np.where(back,.80,1.)[:,None];c=c*np.interp(t,[0,.25],[.72,1.])[:,None]
    return c
# ── 동작. vL/vR = 날개 축이 향하는 각(높이, 옆, 뒤틀기), sL/sR = 폭 사이 각, un = 부채가 펼쳐진 정도(0 접힘~1 활짝), ac = 주름 깊이
ST=dict(hip=(0,.025,0),hipR=(5,-6,0),spine=(3,4,-2),chest=(3,4,3),neck=(2,0,0),head=(0,8,-2),aL=(.2,-.3,.1),aR=(-.2,-.3,.1),vL=(-30,64,-14),vR=(-32,-108,12),sL=19.,sR=21.,un=.0,ac=16.)
def idle(t):
    """종이가 바람에 들리듯 오르내리고, 접힌 날개가 숨 쉬듯 벌어졌다 오므라든다"""
    p=t/3.2;return plus(ST,hip=(.018*S_(p,.1),.034*S_(p),0),hipR=(2.0*S_(p,-.1),3*S_(p,.05),2.2*S_(p,.1)),chest=(2.4*S_(p,-.16),3*S_(p,-.10),-2*S_(p)),head=(2*S_(p,-.2),11*S_(p,-.25),3*S_(p,-.2)),vL=(7*S_(p,-.12),5*S_(p,-.05),4*S_(p,-.2)),vR=(8*S_(p,-.16),-5*S_(p,-.05),-4*S_(p,-.2)),sL=3.*S_(p,-.2),sR=3.*S_(p,-.24),un=0.,ac=5*S_(p,-.1))
WT=1.10
def walk(t):
    """날개를 뒤로 저으며 앞으로 기울어 미끄러진다. 한 번 저을 때마다 몸이 솟고 꼬리가 뒤로 끌린다"""
    p=t/WT;b=dict(ST);b.update(hip=(.022*S_(p),.055+.045*S_(p,-.06),.0),hipR=(20+4*S_(p,-.1),-6+5*S_(p,.1),4*S_(p,-.04)),spine=(6,4,-2),chest=(6+4*S_(p,-.2),4+5*S_(p,.05),3),head=(-20-5*S_(p,-.2),6,-2),vL=(-16-28*S_(p,.02),82+16*C_(p,.02),-20+10*S_(p)),vR=(-18-28*S_(p,.0),-112-12*C_(p,.02),16-10*S_(p)),sL=20.+3*S_(p,-.2),sR=21.+3*S_(p,-.2),un=0.,ac=18.-8*S_(p,-.1));return b
AT=track([(0,dict(ST)),
 (.12,dict(hip=(.0,-.020,-.030),hipR=(9,6,0),chest=(8,10,2),head=(-6,-8,0),vL=(-34,84,-10),vR=(-26,-96,8),sL=13.,un=0.,ac=26.)),
 # 접은 부채를 몸 뒤로 감아 당긴다
 (.28,dict(hip=(.0,.050,-.130),hipR=(-8,30,3),spine=(-5,14,-2),chest=(-10,22,4),head=(6,-50,0),vL=(-10,150,10),vR=(6,-62,0),sL=7.,sR=16.,un=0.,ac=34.)),
 (.40,dict(hip=(.0,.065,-.175),hipR=(-11,36,3),spine=(-6,16,-2),chest=(-13,26,4),head=(8,-60,0),vL=(-4,164,14),vR=(10,-54,0),sL=5.,sR=16.,un=0.,ac=38.)),
 (.455,dict(hip=(.0,.020,.040),hipR=(6,4,0),spine=(2,2,0),chest=(4,2,0),head=(-8,-6,0),vL=(-4,84,4),vR=(-4,-84,6),sL=12.,un=.45,ac=22.)),
 # 앞으로 후려치며 부채가 두 배로 활짝 펼쳐진다
 (.50,dict(hip=(.0,-.020,.180),hipR=(17,-20,-3),spine=(7,-10,0),chest=(9,-16,-2),head=(-24,38,0),vL=(-20,4,-4),vR=(-24,-140,16),sL=23.,sR=23.,un=1.,ac=9.)),
 (.55,dict(hip=(.0,-.032,.198),hipR=(19,-23,-3),chest=(10,-19,-2),head=(-25,44,0),vL=(-24,-3,-6),vR=(-26,-146,16),sL=24.,un=1.,ac=6.)),
 (.68,dict(hip=(.0,-.015,.175),hipR=(16,-18,-2),spine=(7,-9,0),chest=(9,-14,-2),head=(-22,34,0),vL=(-26,2,-8),vR=(-24,-138,14),sL=23.,sR=23.,un=1.,ac=8.)),
 (.84,dict(hip=(.0,.010,.060),hipR=(9,-8,0),spine=(4,2,-1),chest=(5,0,2),head=(-6,10,0),vL=(-28,44,-14),vR=(-20,-116,12),sL=17.,un=.18,ac=22.)),
 (.92,dict(un=0.)),(1.,dict(ST))],1.)
HT=track([(0,ST),(.05,dict(hip=(.0,.040,-.110),hipR=(-14,12,5),spine=(-6,6,-2),chest=(-14,14,6),head=(-20,14,8),vL=(20,40,10),vR=(14,-70,-10),sL=25.,sR=26.,ac=4.)),(.14,dict(hip=(.0,-.010,-.075),hipR=(11,-8,-2),chest=(13,-6,-2),head=(12,0,-6),vL=(-24,78,-22),vR=(-34,-120,18),sL=14.,sR=15.,ac=28.)),(.27,dict(hip=(0,.015,-.025),chest=(4,2,2),vL=(-20,62,-12),vR=(-28,-106,10),sL=20.,sR=22.,ac=14.)),(.44,ST)],.44)
# 힘이 빠진 종이처럼 좌우로 한 번 너울지다 바닥에 납작하게 내려앉는다
DT=track([(0,dict(ST)),(.10,dict(hip=(.0,.080,-.090),hipR=(-14,12,6),spine=(-6,4,1),chest=(-15,12,6),head=(-22,12,10),vL=(30,44,14),vR=(28,-74,-14),sL=25.,sR=26.,un=.3,ac=4.)),
 (.34,dict(hip=(.05,-.080,-.030),hipR=(14,-6,-10),spine=(8,0,-3),chest=(14,-4,-6),head=(14,0,-12),vL=(26,72,-10),vR=(12,-104,14),sL=22.,sR=24.,un=.5,ac=8.)),
 (.55,dict(hip=(-.03,-.280,.02),hipR=(34,4,8),spine=(12,0,2),chest=(18,2,4),head=(6,4,-10),vL=(22,60,-30),vR=(20,-92,34),sL=22.,sR=24.,un=.6,ac=6.)),
 (.80,dict(hip=(.02,-.440,.12),hipR=(66,0,-5),spine=(10,0,0),chest=(12,0,-2),head=(-8,10,-14),vL=(16,54,-66),vR=(14,-78,68),sL=23.,sR=25.,un=.6,ac=5.)),
 (.98,dict(hip=(.03,-.530,.17),hipR=(84,-4,-4),spine=(3,0,0),chest=(3,0,-2),head=(-8,18,-14),vL=(4,52,-90),vR=(4,-70,90),sL=23.,sR=25.,un=.6,ac=3.)),
 (1.12,dict(hip=(.03,-.512,.175),vL=(10,52,-86),vR=(10,-70,86))),(1.28,dict(hip=(.03,-.534,.18),hipR=(86,-4,-4),vL=(3,52,-91),vR=(3,-70,91))),(1.6,dict(head=(-9,20,-15)))],1.6)
def clips():
    OPT.update(sole=((-.12,.06),(-.12,-.05)),leg=.0,floor=.045)
    def base(v,s):
        e,y,r=np.radians(np.asarray(v,float));d=V(np.cos(e)*np.sin(y),np.sin(e),np.cos(e)*np.cos(y));u=nz(V(0,1,0)-d*d[1]);X=d if s>0 else -d;u=Ro.from_rotvec(d*r*s).as_matrix()@u;return np.stack([X,u,np.cross(X,u)],1)
    def post(G,T,q):
        for tag,w,n,s,S0 in (('f',WL,NL_,1,SL),('g',WR,NR,-1,SR)):
            M=base(q['vL' if s>0 else 'vR'],s);o=T['chest']+G['chest']@(w-RP['chest']);sp=float(q['sL' if s>0 else 'sR'])-S0
            for i in range(n):
                k=i-(n-1)/2;ax=rz(k*S0)@V(1,0,0);Gi=M@rz(k*sp)@Ro.from_rotvec(ax*np.radians(float(q['ac'])*(1 if i%2 else -1))).as_matrix();G[f'{tag}{i}']=Gi;T[f'{tag}{i}']=o
                if s>0:
                    h=rz(k*S0)@V(0,1,0);a=np.radians((1-float(q['un']))*(166-5*i))*(-1);G[f'o{i}']=Gi@Ro.from_rotvec(h*a).as_matrix();T[f'o{i}']=o+Gi@(RP[f'o{i}']-RP[f'f{i}'])
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.95,1.06)
