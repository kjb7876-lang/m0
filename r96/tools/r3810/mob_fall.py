"""반복된 추락의 인과 잔향(relief167): 기와지붕을 갓처럼 쓴 흰 탈, 허공에 매달린 계단 등뼈, 바람에 찢긴 초록 장옷, 연기 꼬리. 떠올랐다가 곤두박질치며 긴 손으로 내리긋는다. 쓰러질 때는 한 번 떠올랐다 그대로 떨어져 지붕이 바닥에 내려앉는다."""
from core import *
from core import _two
from anim import *
from ghost import *
from bake import fbm,mixc,field,finish,noise3
RC=V(0,1.40,.0);FC=V(0,1.265,.175)
ST_=[((-.17,1.16,-.10),(-.86,-.02,-.50),.62,.095),((-.20,.98,-.16),(-.80,-.24,-.55),.66,.120),((.06,1.10,-.18),(-.12,-.02,-1.),.58,.105),((-.10,.86,-.22),(-.42,-.30,-.86),.62,.125),((.19,.88,-.20),(.40,-.32,-.86),.56,.110),((-.26,.72,-.12),(-.80,-.50,-.36),.48,.115)]
def skeleton():
    human(hip=.86,spine=.97,chest=1.08,neck=1.255,head=1.320,sx=.165,sy=1.165,sz=.0,el=(.330,.985,.060),wr=(.480,.875,.240),tx=.05,ty=.80,kn=(.06,.60,.06),an=(.06,.42,-.02),toe=.10,palm=.095,fingers=True)
    ring3(10,.900,.215,.200,.66,out=.26)
    J['wn']=('chest',V(0,1.05,-.10));J['wh']=('hips',V(0,.72,-.10))
    for i,(b,d,L,w) in enumerate(ST_):b=V(*b);d=nz(V(*d));chain(f'st{i}_','wn' if b[1]>.9 else 'wh',[b,b+d*L*.34+V(0,.012,0),b+d*L*.68,b+d*L+V(0,-.03,0)],'free',K=62.,C=8.5,g=.12,floor=.05)
    chain('tl','hips',TL_,'free',K=70.,C=7.,g=.10,floor=.045)
    w=J['haL'][1];e=J['faL'][1];q=e*.30+w*.70;chain('sl','faL',[q+V(.0,-.05,-.03),q+V(.01,-.16,-.06),q+V(.02,-.27,-.08)],'free',K=50.,C=5.,g=.9,floor=.05)
TL_=[V(0,.640,-.02),V(.065,.500,.00),V(-.055,.350,.03),V(.050,.215,.00),V(-.005,.085,.03)]
G=Grid((-.36,.40,-.34),(.36,1.34,.36),.0060);H=Grid((-.52,1.05,-.52),(.52,1.88,.52),.0060);A_=Grid((.20,.62,-.05),(.80,1.10,.56),.0050);TG=Grid((-.18,.02,-.14),(.20,.76,.16),.0050)
STEP=[(1.110,.120,'chest',.012),(1.015,.115,'chest',-.014),(.915,.120,'spine',.010),(.805,.118,'hips',-.012),(.690,.112,'hips',.006),(.575,.090,'hips',-.004)]
# 지붕 물매: 꼭대기에서 처마까지, 처마 끝이 들린다
RF=lambda t:(.050+.335*t,1.735-.330*t+.115*t*t)
def shape():
    g=G;h=H;ar=A_;c=TG
    # 지붕: 우묵한 갓 바닥 + 둥근 기와줄 + 줄마다 이음테 + 처마 끝 막새
    cor=lambda a:np.abs(np.sin(2*a))**5;sq=lambda a:(1/np.maximum(np.abs(np.cos(a)),np.abs(np.sin(a))))**.62;lift=lambda a,r:.075*cor(a)*np.clip(r/.385,0,1.1)**2.5
    tt=np.linspace(0,1.03,30);RR=np.array([RF(t)[0] for t in tt]);RY_=np.array([RF(t)[1] for t in tt])
    def tile(x,y,z):
        a=np.arctan2(x,z);r=np.hypot(x,z)/sq(a);d=y-lift(a,r)-np.interp(r,RR,RY_);return np.maximum(np.maximum(d,-d-.026)*.80,(r-.385)*.9)
    h.add('roof',V(-.47,1.36,-.47),V(.47,1.76,.47),tile,.002)
    AN=[np.pi/4+k*np.pi/2 for k in range(4)]+[k*np.pi/2+x for k in range(4) for x in(-.56,-.19,.19,.56)]
    for i,a in enumerate(AN):
        o=V(np.sin(a),0,np.cos(a));hip=i<4;gone=i in(9,16);T1=.60 if i==9 else .78 if i==16 else 1.05 if hip else 1.0;n=8;P=[]
        for k in range(n+1):t=(.02 if hip else .16)+(T1-(.02 if hip else .16))*k/n;r,y=RF(t);P.append(o*r*sq(a)+V(0,y+lift(a,r)+(.016 if hip else .006),0))
        for k in range(n):
            f=(1.0+.12*(k%2))*(1.28 if hip else 1.);u=lambda q:.0265*f*(.55+.45*q);h.cone('roof',P[k],P[k+1],u(k/n),u((k+1)/n)*1.06,.003)
        d=nz(P[-1]-P[-2])
        if not gone:h.cyl('cap',P[-1]-d*.010,P[-1]+d*.014,.043 if hip else .036,rd=.005);h.cyl('cap',P[-1]+d*.008,P[-1]+d*.03,.026 if hip else .021,cut=True,rd=.003)
    # 용마루 꼭대기: 연꽃 새긴 둥근 판과 받침
    h.slab('fin',(0,1.735,0),np.eye(3),(.056,.030,.052),.010);h.cyl('fin',(0,1.800,-.030),(0,1.800,.034),.074,rd=.010);h.cyl('fin',(0,1.800,.026),(0,1.800,.05),.050,cut=True,rd=.004);h.ball('fin',(0,1.800,.030),.015,.003)
    for k in range(6):a=2*np.pi*k/6;h.ball('fin',V(np.sin(a)*.029,1.800+np.cos(a)*.029,.028),.0135,.003,(1,1,.7))
    for s in(1,-1):h.ball('fin',(s*.040,1.733,.040),.024,.006)
    # 공포(받침 나무): 어긋나게 쌓인 각목, 문설주 둘
    for y,hw,hd,th in ((1.445,.235,.215,.022),(1.400,.190,.175,.022),(1.355,.150,.140,.020)):
        h.slab('wood',(0,y,hd-.03),np.eye(3),(hw,th,.028),.004);h.slab('wood',(0,y,-hd+.03),np.eye(3),(hw,th,.028),.004)
        for s in(1,-1):h.slab('wood',(s*(hw-.05),y+.012,0),np.eye(3),(.028,th*.9,hd+.02),.004)
    for s in(1,-1):h.slab('wood',(s*.112,1.255,.105),np.eye(3),(.024,.125,.030),.004);h.slab('wood',(s*.118,1.165,.115),np.eye(3),(.040,.024,.042),.004)
    h.slab('wood',(0,1.27,-.01),np.eye(3),(.105,.105,.075),.01)
    # 흰 탈
    def mask(x,y,z):
        X,Y,Z_=x-FC[0],y-FC[1],z-FC[2]+.050;w=np.interp(Y,[-.12,-.085,-.04,.02,.07,.105,.12],[.006,.034,.057,.068,.064,.040,.004]);d=np.sqrt((X/np.maximum(w,.004))**2+(Z_/.066)**2)-1;o=d*np.minimum(w,.05)*.8;o=np.maximum(o,-Z_-.01);o=np.maximum(o,np.abs(Y)-.122)
        nose=np.sqrt((X/.011)**2+((Y+.012)/.034)**2+((Z_-.060)/.016)**2)-1;o=np.minimum(o,nose*.010);
        for s in(1,-1):e=np.sqrt(((X-s*.026)/.018)**2+((Y-.016-s*0+.18*np.abs(X-s*.026))/.0065)**2+((Z_-.062)/.03)**2)-1;o=np.maximum(o,-e*.0055)
        m=np.sqrt((X/.014)**2+((Y+.062)/.0035)**2+((Z_-.052)/.03)**2)-1;return np.maximum(o,-m*.0035)
    h.add('face',FC-V(.08,.13,.07),FC+V(.08,.13,.05),mask,.001)
    h.F['all']=np.min([h.F[k] for k in('roof','cap','fin','wood','face')],0)
    # 등뼈: 계단 여섯과 그 뒤 기둥
    for i,(y,w,b,x) in enumerate(STEP):
        k=f's{i}';zc=.135-.012*i;g.slab(k,(x,y,zc),np.eye(3),(w,.0235,.100),.004);g.slab(k,(x,y-.048,.050),np.eye(3),(w*.80,.034,.045),.004);r_=np.random.default_rng(i)
        for _ in range(4):q=V(x+r_.choice([-1,1])*w,y+r_.uniform(-.02,.02),zc+r_.uniform(-.09,.10));g.cone(k,q,q+V(0,.001,0),*[r_.uniform(.010,.020)]*2,.003,cut=True)
    g.cone('core',(0,1.18,-.05),(0,.90,-.05),.120,.140,.05,(1.15,1,1));g.cone('core',(0,.90,-.05),(0,.62,-.04),.140,.085,.05,(1.06,1,1));g.cone('core',(-.13,1.165,-.02),(.13,1.165,-.02),.060,.060,.05);g.cone('core',(0,1.16,-.03),(0,1.30,.0),.085,.090,.04)
    g.F['all']=np.min([g.F[k] for k in g.F],0)
    ar.cone('slv',J['uaL'][1],J['faL'][1],.056,.050,.03);claw(ar,'L',1,1.15,1.62);ar.F['arm']=np.min([ar.F[k] for k in ar.F],0)
    # 연기 꼬리
    P=[V(0,.74,-.03)]+TL_;c.tube('tail',P,[.092,.078,.058,.044,.028,.007],.012,m=8);c.F['all']=c.F['tail']
    p=lambda k,t,b,kind='cloth',gg=g,**z:part(gg,[k],t,b,kind,id=k,**{**dict(ao='all'),**z})
    p('core',380,lambda P:wbody(P,.045,tuple(ARM)+('head','thL','thR','siL','siR','ftL','ftR')),'inner',den=.3)
    p('roof',3300,'head','tile',h,hard=42,den=1.1);p('cap',620,'head','cap',h,hard=42,den=1.5);p('fin',620,'head','cap',h,hard=46,den=1.6);p('wood',620,'head','wood',h,hard=36);p('face',760,'head','mask',h,den=2.4)
    for i,(y,w,b,x) in enumerate(STEP):p(f's{i}',130,b,'wood',hard=36,den=1.1)
    for k,t in (('ha',300),('k1',250),('k2',260),('tb',130)):p(k+'L',t,k+'L','skin',ar,ao='arm',den=1.1)
    def tw(P):
        K_=np.array(TL_);W=np.zeros((len(P),len(NAMES)));y=K_[:,1];u=np.interp(-P[:,1],-y,np.arange(5.));N=['hips','tl0','tl1','tl2','tl3']
        x=np.clip(u+.5,0,4)
        x=np.where(P[:,1]>y[0]+.07,0,x)
        for i in range(len(P)):j=min(int(x[i]),3);f=x[i]-j;W[i,IX[N[j]]]+=1-f;W[i,IX[N[j+1]]]+=f
        return top4(W)
    p('tail',620,tw,'smoke',c,den=.9)
    zz=nz(V(-.35,0,-.9))
    # 앞이 열린 장옷 세 겹: 계단 등뼈가 앞에 드러난다
    def sheet(y0,y1,R,nu,nv,sd,am,per,fold,nf,lean,W,op,kind='cloth',th=.008):
        tt=teeth(nu+1,sd,am,per);Y=[r[0] for r in R];A=[];O=[];uv=[];uw=[]
        for side in(1,-1):
            for it in range(nv+1):
                t=it/nv
                for i in range(nu+1):
                    u=i/nu;a=op+(2*np.pi-2*op)*u;y=y0-(y0-y1)*tt[i]*t;rx=np.interp(-y,[-v for v in Y],[r[1] for r in R]);rz=np.interp(-y,[-v for v in Y],[r[2] for r in R]);s=np.sin(a*nf+sd+1.3*np.sin(a*2+sd)+3.0*t);w=fold*np.clip(t*1.3,.12,1)*(s-.35*np.cos(2*(a*nf+sd)+t));sn,cs=np.sin(a),np.cos(a);o=nz(V(sn/rx,.18,cs/rz));e=min(1,min(i,nu-i));A.append(V(sn*rx,y,cs*rz-.03)+V(o[0],0,o[2])*(w+(th*e*(1 if it<nv else 0) if side>0 else 0))+zz*lean*t*t*(1+.3*s));O.append(o);uv.append((2*u-1,t));uw.append((a*.25,t*.5))
        A=np.array(A,float);_two(A,nv+1,nu+1,W(A),np.array(uv),np.array(uw),kind,sd,1.,np.array(O))
    rs=lambda P:rw(P,skip=('head',)+tuple(ARM),up=.40);ch=lambda P:wbody(P,.10,('head','neck')+tuple(ARM)+('thL','thR','siL','siR','ftL','ftR'))
    sheet(1.00,.33,[(1.0,.200,.185),(.80,.265,.245),(.5,.335,.32),(.2,.40,.38)],34,8,41,.24,4,.042,5,.10,rs,.92)
    sheet(1.13,.52,[(1.13,.205,.185),(.95,.275,.245),(.7,.335,.31),(.4,.40,.38)],34,7,42,.24,3,.044,5,.12,rs,.98)
    sheet(1.245,.86,[(1.245,.150,.135),(1.16,.245,.205),(1.0,.300,.265),(.7,.36,.34)],32,5,43,.22,3,.034,5,.08,ch,.80)
    # 깃: 받침 나무 밑으로 접힌 천
    for lay,(yb,yt,rb,rt,sd) in enumerate(((1.205,1.300,.170,.235,51),)):
        tt=teeth(30,sd,.22,2)
        def f(a,t,i):s=np.sin(a*5+1.2*np.sin(a*2));fr=np.clip(np.cos(a),0,1)**2;r=rb+(rt-rb)*t**.8+.016*t*s;y=yb+(yt-yb)*t*(1+.10*s)*tt[i]*(1-1.25*fr);o=nz(V(np.sin(a),-.7,np.cos(a)));return V(np.sin(a)*r,y-.05*fr,np.cos(a)*r*(1-.20*fr)-.02),o
        cloth(f,30,4,ch,sd,'cloth',1.,.008)
    # 왼소매
    a,e,w=(J[k][1] for k in('uaL','faL','haL'));d=nz(w-a)
    for lay,(u,L0,R,fl,sd) in enumerate(((a*.80+e*.20,.215,.105,.050,61),(e*.95+w*.05,.150,.068,.045,62))):
        z=nz(V(0,1.,0)-d*d[1]);x=np.cross(d,z);nu=20;tt=teeth(nu,sd,.18,2)
        def f(an,t,i,u=u,L0=L0,R=R,fl=fl,tt=tt,x=x,z=z):o=x*np.sin(an)+z*np.cos(an);low=np.clip(-o[1]*1.2,0,1);return u+o*(R*min(1,.7+t)+fl*t*t+.012*np.sin(an*4+sd)*t)+d*L0*tt[i]*t*(1-.45*low)+V(0,-1,-.15)*(.22 if lay else .26)*low*t**1.4*tt[i],o
        def W(P,lay=lay,u=u):
            W=wbody(P,.08,('head','hips','spine'));l=np.clip((u[1]-.05-P[:,1])/.46,0,1);k=np.clip(l*1.6-.5,0,1);W=W*(1-l)[:,None];W[:,IX['sl0']]+=l*(1-k);W[:,IX['sl1']]+=l*k;return top4(W)
        cloth(f,nu,5,W,sd,'cloth',1.,.007)
    for i,(b,dd,L,wd) in enumerate(ST_):
        b=V(*b);dd=nz(V(*dd));n=8;t=np.linspace(0,1,n);sd=np.cross(dd,V(0,1,0));CC=[b-dd*.05*(1-x)+dd*L*x+V(0,.012+.050*np.sin(x*5.8+i*1.7)*x-.05*x*x,0)+sd*.050*np.sin(x*4+i)*x for x in t];prof=np.array([1.,1.05,1.,.92,.86,.70,.42,.05])
        def B(t,i=i):x=t*3;return {f'st{i}_0':np.clip(1.5-x,0,1),f'st{i}_1':np.clip(min(x-.5,2.5-x),0,1),f'st{i}_2':np.clip(x-1.5,0,1)}
        leaf(CC,wd*prof,nz(V(dd[0]*.3,1,dd[2]*.3)),B,'cloth',70+i,fold=.30,th=.007,nu=2,jag=.20,den=1.)
ARM=[k+n for k in('ua','fa','ha') for n in 'LR']
GR=V(104,117,98)
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);sd=p.get('seed',0)
    if 'half' in p:
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,5,2),fbm(q,15,1),fbm(q,58,4);inn=np.where(I>=p['half'],.42,1.)[:,None]
        c=mixc(np.tile(GR,(m,1)),GR*V(.42,.44,.44),np.clip(.28+f0*.6+.4*f1,0,1)*.65);a=(u+1)*np.pi if sd<60 else u*.35+sd;s=np.sin(a*13+2.4*np.sin(t*3+a*2)+1.4*f0);c=c*(1+.28*s*np.clip(t*2,.25,1))[:,None]*(.58+.52*np.clip(t*1.4,0,1))[:,None]
        e=np.clip((t-.93)/.03,0,1) if sd<65 else np.maximum(np.clip((abs(u)-.86)/.08,0,1),np.clip((t-.92)/.05,0,1));c=mixc(c,(158,172,140),e*np.clip(.75+.6*f1,0,1)*.6);c=mixc(c,(150,160,136),np.clip(f2*1.3-.62,0,1)*.6);c=mixc(c,(38,44,36),np.clip(f1*1.8-.95,0,1)*.7);return c*inn*(.90+.25*np.clip(n@V(-.45,.5,.7),-.5,1))[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,14,1),fbm(Q,52,4);x,y,z=q.T
    if k in('tile','cap'):
        c=mixc(np.tile(V(112,116,104) if k=='tile' else V(138,130,114),(m,1)),(58,62,56),np.clip(.32+f0*.7+.35*f1,0,1)*.65);c=mixc(c,(92,112,80),np.clip(f0*1.5+.2,0,1)*.40);c=mixc(c,(188,184,164),np.clip(cv*1.3+.15*f2,0,1)*.55);c=mixc(c,(34,36,32),np.clip(ao*1.2-.35,0,1)*.6)
        if k=='tile':c=c*np.where(N[:,1]<-.2,.35,1.)[:,None]
        return finish(c,N,n,ao*.62,cv,cw,1.)
    if k=='wood':
        s=np.sin(Q[:,1]*150+6*noise3(Q*V(1.,6,1.),6,2));c=mixc(np.tile(V(134,116,96),(m,1)),(66,55,47),np.clip(.35+f0*.6+.3*f1+.12*s,0,1)*.65);c=mixc(c,(192,174,146),np.clip(cv*1.3+.12*f2,0,1)*.5);c=mixc(c,(22,18,16),np.clip(ao*1.3-.25,0,1)*.8);return finish(c,N,n,ao,cv,cw,1.1)
    if k=='mask':
        X,Y=x-FC[0],y-FC[1];c=mixc(np.tile(V(236,230,216),(m,1)),(186,174,156),np.clip(.18+f1*.7,0,1)*.5);v=np.abs(noise3(Q,26,3)+.4*noise3(Q,60,1));c=mixc(c,(120,104,92),np.clip(1-v/.035,0,1)*.45)
        for s in(1,-1):e=np.sqrt(((X-s*.026)/.0205)**2+((Y-.016+.18*np.abs(X-s*.026))/.0085)**2);c=mixc(c,(10,8,8),np.clip((1.05-e)/.25,0,1));c=mixc(c,(150,132,118),np.exp(-((e-1.7)/.6)**2)*.45)
        c=mixc(c,(34,24,24),np.clip(1.1-np.sqrt((X/.015)**2+((Y+.062)/.0042)**2),0,1));c=mixc(c,(150,136,122),np.clip((abs(X)-.045)/.022,0,1)*.5);return finish(c,N,n,ao*.35,cv*.4,cw*.3,.6,.4)
    if k=='skin':
        c=mixc(np.tile(V(206,192,172),(m,1)),(132,114,98),np.clip(.26+f1*.8,0,1)*.55);c=mixc(c,(230,216,196),np.clip(cv*1.3+.15*f2,0,1)*.45);c=mixc(c,(92,78,68),np.clip(ao*1.3-.3,0,1)*.6);return finish(c,N,n,ao*.8,cv,cw,1.1)
    if k=='smoke':
        t=np.clip((.72-y)/.66,0,1);s=np.sin(np.arctan2(x,z)*3+y*46+3*f0);c=mixc(np.tile(V(70,88,70),(m,1)),(176,188,164),np.clip(t*1.5-.05+.18*s+.2*f1,0,1));return c*(.86+.24*np.clip(n@V(-.45,.6,.6),-.6,1))[:,None]
    c=mixc(np.tile(V(48,54,46),(m,1)),(28,30,27),np.clip(.4+f1*.8,0,1)*.6);return finish(c,N,n,ao*.6,cv*.4,cw,1.)
# ── 동작. wv = 바람 띠의 (들림, 돌림), hd = 지붕이 떨어지는 자리(세상)와 몫
L0=dict(fL=(0,0,.0,0,0),fR=(0,0,.0,0,0))
ST=dict(L0,hip=(0,.085,0),hipR=(5,-6,0),spine=(4,-2,0),chest=(5,-3,0),neck=(2,0,0),head=(-6,6,3),aL=(.330,-.200,.255),aR=(-.24,-.34,.10),poL=(.9,-.6,-.4),hL=(-14,0,0),kL=(18,26,8),shL=(0,0,.02),shR=(0,0,0),kn=.1,wv=(0,0),hd=(0,0,0,0),hr=(0,0))
def idle(t):
    """떠 있다가 뚝 떨어지고 다시 떠오르기를 되풀이한다"""
    p=t/3.2;dr=lambda a:np.interp((p-a)%1,[0,.10,.16,.24,.45,1.],[0,-.4,-1.,-.86,-.2,0.]);d=dr(.50);return plus(ST,hip=(.014*S_(p,.1),.018*S_(p)+.050*d,.008*S_(2*p)),hipR=(2*S_(p,-.1),3*S_(p,.2),2.5*S_(p,.05)),spine=(1.5*S_(p,-.15),0,-1.5*S_(p)),chest=(1.5*S_(p,-.2),2*S_(p,.1),0),head=(2*S_(p,-.3)+4*dr(.55),6*S_(p,-.1),5*S_(p,-.15)),aL=(.012*S_(p,.3),.020*S_(p,-.2)-.03*dr(.56),.018*S_(p,-.1)),hL=(6*S_(p,-.35),0,0),kL=(8*S_(2*p,-.2),14*S_(2*p,-.25),6*S_(2*p,-.2)),wv=(7*S_(2*p)+4*S_(p,.3)-16*d,9*S_(p,-.2)))
WT=1.20
def walk(t):
    p=t/WT;return plus(ST,hip=(.020*S_(p),.026*S_(2*p),.03),hipR=(16+3*S_(2*p,-.1),5*S_(p,.02),5*S_(p)),spine=(5+2*S_(2*p,-.15),-3*S_(p),-3*S_(p)),chest=(5+2*S_(2*p,-.2),-3*S_(p,-.05),0),head=(-17-3*S_(2*p,-.28),3*S_(p,-.1),5*S_(p,-.2)),aL=(.01,.05+.020*S_(2*p,-.2),.05+.030*S_(p,-.1)),hL=(8*S_(2*p,-.3),0,0),kL=(6*S_(p),8*S_(p,-.1),4*S_(p)),wv=(8+9*S_(2*p),7*S_(p,-.2)))
AT=track([(0,dict(ST,set=0)),
 # 떠오른다: 지붕을 젖히고 손을 머리 위로
 (.14,dict(hip=(-.01,.130,-.06),hipR=(-6,-14,0),spine=(-3,-5,0),chest=(-5,-7,0),head=(-8,18,2),aL=(.30,.18,.30),hL=(-30,0,0),kL=(20,30,10),wv=(-26,-8),gL=.4,wL=(.36,1.36,.40))),
 (.28,dict(hip=(-.02,.285,-.15),hipR=(-13,-24,3),spine=(-8,-8,0),chest=(-12,-11,-3),neck=(-3,0,0),head=(-6,34,4),aL=(.26,.36,.10),hL=(-42,0,0),kL=(8,18,-6),wv=(-44,-12),gL=1,wL=(.40,1.86,.16))),
 (.40,dict(hip=(-.02,.310,-.17),hipR=(-15,-27,3),chest=(-14,-13,-3),head=(-4,38,5),wL=(.41,1.92,.10),wv=(-50,-13))),
 (.455,dict(hip=(0,.17,.12),hipR=(18,-8,0),spine=(9,0,0),chest=(10,0,0),head=(0,14,0),gL=1,wL=(.26,1.72,.82),hL=(-20,0,0),kL=(4,8,-14),wv=(30,0),shL=(0,.02,.06))),
 # 곤두박질: 지붕째 앞으로 쏠리며 긴 손이 위에서 아래로 긋는다
 (.50,dict(hip=(0,-.02,.44),hipR=(23,-18,0),spine=(8,-10,0),chest=(9,-26,0),neck=(2,0,0),head=(-20,34,0),wL=(.08,1.15,1.80),hL=(4,0,0),kL=(-2,6,-20),wv=(50,4),shL=(0,.0,.20),poL=(1,-.1,-.1))),
 (.57,dict(hip=(0,-.09,.45),hipR=(30,-15,0),chest=(13,-24,0),head=(-24,30,0),wL=(.0,.78,1.62),kL=(26,40,12),hL=(24,0,0),wv=(36,4))),
 (.68,dict(hip=(0,-.06,.32),hipR=(42,-8,0),spine=(12,-6,0),chest=(14,-12,0),head=(-22,18,0),wL=(.02,.62,1.06),kL=(34,50,22),hL=(18,0,0),wv=(8,6),gL=1)),
 (.70,dict(set=0)),(.85,dict(set=.6,hip=(0,.0,.10),hipR=(17,-2,0),spine=(7,-2,0),chest=(8,-4,0),neck=(3,0,0),head=(-14,10,2),gL=0,aL=(.290,-.14,.39),wL=(.24,.92,.62),hL=(-4,0,0),kL=(24,32,12),wv=(12,2),shL=ST['shL'],poL=ST['poL'])),(.93,dict(set=1.)),(1.,dict(ST,set=1.,gL=0,wL=(.3,1.0,.45)))],1.)
HT=track([(0,ST),(.05,dict(hip=(.015,.045,-.130),hipR=(-13,6,4),spine=(-6,4,2),chest=(-8,8,3),neck=(-4,0,0),head=(-14,-12,-15),aL=(.36,.02,.34),kL=(0,8,-20),wv=(-30,10))),(.14,dict(hip=(0,-.005,-.090),hipR=(11,-8,-2),spine=(9,-2,0),chest=(11,-4,0),head=(8,14,14),aL=(.27,-.20,.34),kL=(24,34,10),wv=(18,-6))),(.27,dict(hip=(0,.030,-.035),chest=(7,-3,0),head=(-8,7,-2),wv=(-4,0))),(.44,ST)],.44)
HY=.40
def death():
    return track([(0,dict(ST,limp=0,gL=0)),(.10,dict(hip=(.01,.110,-.110),hipR=(-13,8,4),spine=(-7,4,2),chest=(-9,8,3),neck=(-4,0,0),head=(-14,-10,-12),aL=(.38,.12,.30),kL=(-4,4,-24),wv=(-30,8),limp=0,gL=0,wL=(.46,1.10,.40),hd=(0,1.50,-.10,0),hr=(-14,0))),
     (.26,dict(hip=(.0,.120,-.08),hipR=(-4,4,3),spine=(-2,2,1),chest=(-2,4,2),head=(2,0,-4),limp=.1,wv=(-46,4),gL=.4,wL=(.46,1.00,.50),hd=(0,1.50,-.04,0),hr=(0,0))),
     (.42,dict(gL=1,wL=(.50,.48,.72),hL=(-30,0,0),hip=(0,-.270,.0),hipR=(18,0,2),spine=(12,0,0),chest=(14,0,2),neck=(6,0,0),limp=.35,wv=(-50,0),aL=(.30,-.16,.36),kL=(6,10,0),hd=(.0,.90,.18,1),hr=(12,4))),
     (.54,dict(wL=(.50,.20,.84),hL=(-52,0,0),hip=(0,-.490,.02),hipR=(36,0,3),spine=(14,0,0),chest=(16,0,2),limp=.6,hd=(.02,HY,.34,1),hr=(20,7),wv=(0,0))),
     (.62,dict(hip=(0,-.545,.03),hipR=(42,0,4),limp=1.,hd=(.025,HY+.075,.37,1),hr=(9,2))),(.72,dict(wL=(.48,.150,1.00),hL=(-22,0,0),hip=(0,-.585,.05),hipR=(50,0,4),spine=(12,0,0),chest=(12,0,2),hd=(.03,HY,.40,1),hr=(24,9))),
     (.82,dict(hd=(.03,HY+.018,.41,1),hr=(20,7))),(.92,dict(wL=(.48,.135,1.03),hip=(0,-.605,.06),hipR=(60,0,4),spine=(8,0,0),chest=(8,0,2),hd=(.03,HY,.42,1),hr=(25,9),aL=(.34,-.02,.40),kL=(4,4,-6))),
     (1.6,dict(hipR=(64,0,4),kL=(10,16,4),limp=1.))],1.6)
def clips():
    OPT.update(sole=((0,0),),leg=.02,floor=.035,vmax=float(__import__("os").environ.get("VM","3.5")))
    def post(G,T,q):
        a,b=np.asarray(q.get('wv',(0,0)),float);l=float(q.get('limp',0))
        for j,pa,s in (('wn','chest',1.),('wh','hips',.6)):T[j]=T[pa]+G[pa]@(RP[j]-RP[pa]);yaw=half(np.eye(3),G['hips'],.5);G[j]=yaw@E_(a*s-10*l,b*s,0)
        hd=np.asarray(q.get('hd',(0,0,0,0)),float);w=np.clip(hd[3],0,1)
        if w>0:r=np.asarray(q['hr'],float);R=E_(r[0],0,r[1]);c=T['head']+G['head']@(RC-RP['head']);c=c*(1-w)+hd[:3]*w;G['head']=half(G['head'],R,w);T['head']=c-G['head']@(RC-RP['head'])
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,30),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',death(),1.6,False,30)]
TONE=(.75,1.14,.90)
