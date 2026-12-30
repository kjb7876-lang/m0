"""시간수문장 35(gate35): 금빛 첨탑 관과 부리 같은 이마 가리개를 쓴 유령. 가장자리가 금빛으로 닳은 천이 겹겹이 몸을 덮고, 옆구리마다 쇠사슬 고리가 늘어져 흔들린다. 몸을 젖혔다가 부리를 앞세워 내리꽂듯 들이받는다."""
from snake import link
from core import *
from core import _two as _two_
from anim import *
from bake import fbm,mixc,field,finish,noise3
PF=[(.15,.004),(.26,.080),(.40,.185),(.56,.265),(.76,.290),(.95,.265),(1.12,.215),(1.26,.145),(1.38,.100),(1.45,.045)]
RY=lambda y:float(np.interp(y,[a for a,_ in PF],[b for _,b in PF]))
NS=8
LP=[(s*.20,y0,s*rx,dy) for s in(1,-1) for y0,rx,dy in((1.06,.50,-.19),(.70,.49,-.19))]
def skeleton():
    human(hip=.76,spine=.90,chest=1.04,neck=1.20,head=1.27,sx=.10,sy=1.05,sz=0.,el=(.20,.90,0),wr=(.24,.78,.05),tx=.05,ty=.72,kn=(.05,.45,.02),an=(.05,.12,0),toe=.06)
    for i in range(NS):
        a=2*np.pi*(i+.5)/NS;o=V(np.sin(a),0,np.cos(a));chain(f'sk{i}_','hips',[o*.20+V(0,.70,0),o*.27+V(0,.48,0),o*.21+V(0,.27,0)],K=85.,C=8.,g=.10,vmax=3.5)
    chain('tp','hips',[(0,.46,0),(0,.30,-.01),(0,.14,-.02)],K=80.,C=8.,g=.10,vmax=3.5)
    for i,(x,y,X,dy) in enumerate(LP):chain(f'lp{i}_','chest' if y>.9 else 'hips',[(x,y,0),(X,y+dy,0)],K=70.,C=4.,g=.45,vmax=4.)
    chain('fc','hips',[(0,.70,.27),(0,.555,.345)],K=70.,C=4.,g=.45,vmax=4.)
def sw(P):
    """세로 등뼈와 아래 자락의 무게"""
    o=[]
    for p in np.atleast_2d(P):
        y=p[1];w=np.zeros(len(NAMES));ks=[(1.30,'head'),(1.16,'neck'),(1.04,'chest'),(.92,'spine'),(.74,'hips')]
        if y>=1.30:w[IX['head']]=1
        elif y>=.74:
            for (a,ka),(b,kb) in zip(ks,ks[1:]):
                if b<=y<=a:f=(y-b)/(a-b);w[IX[ka]]+=f;w[IX[kb]]+=1-f;break
        else:
            r=np.hypot(p[0],p[2]);h=np.clip((.74-y)/.16,0,1);k=np.clip((.56-y)/.22,0,1);c=np.clip(1-r/.10,0,1);w[IX['hips']]=1-h;a=(np.arctan2(p[0],p[2])/(2*np.pi)*NS-.5)%NS;j=int(a);q=a-j
            for jj,x in((j,1-q),((j+1)%NS,q)):w[IX[f'sk{jj}_0']]+=h*(1-c)*x*(1-k);w[IX[f'sk{jj}_1']]+=h*(1-c)*x*k
            w[IX['tp0']]+=h*c*(1-k);w[IX['tp1']]+=h*c*k
        o.append(w)
    return top4(np.array(o))
G=G2=None
def shape():
    global G,G2
    G=g=Grid((-.36,.10,-.36),(.36,1.52,.36),.0085)
    g.lathe('core',V(0,0,0),PF,fold=lambda a,h:.014*np.sin(a*9+h*7)+.008*np.sin(a*17+2-h*11));g.F['all']=g.F['core'];part(g,['core'],420,sw,'core',.7)
    # 겹겹의 해진 천: 위 단이 아래 단을 덮는다
    r=np.random.default_rng(5)
    for k,(y0,n,l,fl,pt) in enumerate(((1.36,4,.25,.085,.085),(1.20,5,.30,.135,.105),(1.02,5,.32,.165,.120),(.84,6,.33,.160,.120),(.66,5,.32,.115,.110),(.49,4,.27,.050,.090))):
        for i in range(n):   # 박쥐 날개처럼 끝이 갈고리로 휘고 사이가 파인 천 한 폭
            a0=2*np.pi*(i+(.5 if k%2 else 0)+.13*k)/n;hw=np.pi/n*1.13;U=np.linspace(-1,1,9);T=np.linspace(0,1,6);j_=r.uniform(.80,1.20,9);A=[];W=[];uv=[];uw=[];O=[];yj=r.uniform(-.055,.055)*(k>0);lj=r.uniform(.86,1.16);fj=r.uniform(.80,1.22)
            pk=np.array([.75,.10,.42,.05,1.,.05,.42,.10,.75])*j_   # 폭마다 가운데 큰 끝, 둘레 작은 끝
            for sd in(1,-1):
                for it,t in enumerate(T):
                    for iu,u in enumerate(U):
                        aa=a0+u*hw+.05*np.sin(u*7+i)*t;d=l*lj*t*(1-.10*abs(u))+pt*pk[iu]*t**2.6;y=y0+yj-d+.055*pk[iu]*max(0,t-.72)/.28;q=RY(max(y0-l*t,.16))*(1 if y0>.6 else (1-.35*t))+.012+fl*fj*(.30*t+.70*t**2.1)*(.62+.50*pk[iu])+.026*np.cos(u*np.pi*4)*t**.7;o=V(np.sin(aa),0,np.cos(aa));e=0 if it==5 or iu in(0,8) else 1
                        A.append(o*(q+(.006*e if sd>0 else -.003*e))+V(0,y,0));W.append(None);uv.append((u,t));uw.append((u*hw*(q+.05),d));O.append(o+V(0,.25,0))
            A=np.array(A);W=sw(A*V(1,1,1));_two_(A,6,9,W,np.array(uv),np.array(uw),'cloth',100+k*20+i,1.25,np.array(O));PARTS[-1]['pk']=pk
    CP=np.concatenate([q_['P'] for q_ in PARTS if q_['kind']=='cloth']);CA=np.arctan2(CP[:,0],CP[:,2]);CR=np.hypot(CP[:,0],CP[:,2])
    def out(a,y,wa=.42,wy=.075):   # 그 자리에서 천 겉이 나온 만큼
        m=(np.abs((CA-a+np.pi)%(2*np.pi)-np.pi)<wa)&(np.abs(CP[:,1]-y)<wy);return float(np.quantile(CR[m],.86)) if m.any() else RY(y)
    # 금 세공: 관·이마 가리개(머리), 가슴 격자, 어깨 뿔
    G2=h=Grid((-.36,.62,-.30),(.36,1.92,.50),.0068);p=lambda x,y,z:V(x,y,z);hd=[];ch=[]
    def spire(k_,b,t,r0,kn=3):
        b,t=np.array(b,float),np.array(t,float);u=t-b;h.cone(k_,b,t,r0,.0015,.004)
        for i in range(kn):x=.16+.22*i;h.cone(k_,b+u*(x-.012),b+u*(x+.012),r0*(1.12-.20*i),r0*(1.12-.20*i),.004)
    spire('crown',(0,1.40,.02),(0,1.87,.0),.040,4)
    for s in(1,-1):spire('crown',(s*.050,1.43,.03),(s*.058,1.64,.02),.017,3);spire('crown',(s*.030,1.42,-.05),(s*.034,1.60,-.06),.015,3);h.tube('crown',[p(s*.052,1.50,.03),p(s*.030,1.585,.02),p(0,1.64,.01)],[.009,.008,.007],.004)
    for i in range(12):
        a=2*np.pi*(i+.5)/12;rx,rz=.128,.120;H_=(.235,.17,.145,.16,.13,.12)[min(i,11-i)];b=(np.sin(a)*rx,1.345-.03*np.cos(a)*-1,np.cos(a)*rz);spire('crown',b,(b[0]*1.12,b[1]+H_,b[2]*1.12),.0135,2)
        c=2*np.pi*(i+1.5)/12;q=(np.sin(c)*rx,1.345+.03*np.cos(c),np.cos(c)*rz);m=((b[0]+q[0])*.52,(b[1]+q[1])/2+.062,(b[2]+q[2])*.52);h.tube('crown',[b,m,q],[.010,.008,.010],.004);h.cone('crown',b,q,.013,.013,.005)
        t_=(np.sin(c)*.055,1.445,np.cos(c)*.055);h.cone('crown',q,t_,.009,.007,.006)
    TP=p(0,1.045,.440)   # 부리 끝
    for s in(1,-1):
        for (a,b,c_,r0) in (((.150,1.335,-.02),(.140,1.255,.16),(.070,1.150,.315),.0145),((.095,1.385,.085),(.100,1.300,.200),(.052,1.175,.325),.0125),((.140,1.225,.05),(.125,1.170,.18),(.062,1.100,.315),.0115)):h.tube('visor',[p(s*a[0],*a[1:]),p(s*b[0],*b[1:]),p(s*c_[0],*c_[1:]),TP],[r0,r0*1.05,r0*.95,.004],.008)
        for (a,b) in (((.118,1.345,.03),(.132,1.235,.12)),((.118,1.310,.13),(.112,1.190,.205)),((.088,1.235,.255),(.088,1.140,.260))):h.cone('visor',p(s*a[0],*a[1:]),p(s*b[0],*b[1:]),.0085,.0085,.006)
    for s in(1,-1):
        for (a,b,c_) in (((0,1.330,.245),(.040,1.262,.262),(.086,1.215,.245)),((0,1.255,.318),(.034,1.190,.322),(.066,1.140,.312)),((0,1.405,.150),(.050,1.330,.185),(.104,1.290,.175)),((.128,1.285,.055),(.140,1.235,.085),(.132,1.190,.150))):h.tube('visor',[p(s*a[0],*a[1:]),p(s*b[0],*b[1:]),p(s*c_[0],*c_[1:])],[.0085,.010,.0075],.006)
    h.tube('visor',[p(0,1.450,.055),p(0,1.375,.185),p(0,1.235,.330),TP],[.016,.018,.015,.003],.010)
    h.F['shade']=np.full(h.n,.12,np.float32);h.cone('shade',p(0,1.315,.02),p(0,1.215,.17),.118,.096,.02,(1.05,1.,1));h.cone('shade',p(0,1.215,.17),p(0,1.075,.395),.096,.012,.03,(1.02,.9,1))
    YS=np.linspace(1.22,.56,12);ZS=np.array([out(0,y,.45,.06) for y in YS]);ZS=np.convolve(np.r_[ZS[0],ZS,ZS[-1]],[.25,.5,.25],'valid')+.016;ZS=np.maximum.accumulate(ZS*np.linspace(1,1.02,12))
    fz=lambda x,y:float(np.interp(-y,-YS,ZS))-1.35*x*x-.10*abs(x)
    wd=lambda y:float(np.interp(y,[.56,.70,.90,1.10,1.22],[.004,.046,.082,.112,.120]))   # 앞자락 금 격자 폭: 아래로 갈수록 좁아지는 긴 판
    for s in(1,-1):
        for w_,r0 in((1.,.0125),(.50,.0085)):h.tube('lat',[p(s*wd(y)*w_,y,fz(wd(y)*w_,y)) for y in np.linspace(1.20,.60 if w_==1. else .72,9)],[r0]*8+[.004],.005)
        for i,y in enumerate(np.linspace(1.12,.70,6)):
            w_=wd(y);h.tube('lat',[p(s*w_*1.16,y+.022,fz(w_*1.1,y)+.004),p(s*w_*.55,y-.032,fz(w_*.55,y-.03)+.012),p(0,y-.085,fz(0,y-.08)+.016)],[.004,.0125,.011],.006)
            if i<5:h.tube('lat',[p(0,y-.010,fz(0,y)+.012),p(s*w_*.48,y-.050,fz(w_*.48,y-.05)+.008),p(s*w_*.92,y-.090,fz(w_*.9,y-.09)+.002)],[.007,.0085,.007],.005)
            if i%2==0:h.cone('lat',p(s*w_*1.05,y+.01,fz(w_,y)),p(s*(w_+.050),y+.030,fz(w_+.04,y+.03)-.004),.011,.002,.006)
    h.tube('lat',[p(0,y,fz(0,y)+.012) for y in np.linspace(1.22,.545,9)],[.013]*7+[.010,.002],.006)
    HN=[]
    for s in(1,-1):
        for (b,m_,t_,r0,nm) in (((.150,1.20,.09),(.225,1.29,.11),(.215,1.47,.10),.026,'chest'),((.205,1.13,-.03),(.300,1.185,-.03),(.305,1.340,-.03),.024,'chest'),((.140,1.22,-.12),(.200,1.30,-.15),(.195,1.45,-.165),.022,'chest')):
            h.tube('horn',[p(s*b[0],*b[1:]),p(s*m_[0],*m_[1:]),p(s*t_[0],*t_[1:])],[r0,r0*.72,.002],.006);c=p(s*m_[0],*m_[1:]);h.cone('horn',c+V(0,.02,0),c+V(0,.045,0),r0*1.05,r0*.95,.004);h.cone('horn',p(s*b[0],*b[1:]),p(s*(b[0]+.075),b[1]-.045,b[2]),r0*.9,.003,.01);h.cone('horn',c,c+V(s*.055,-.012,0),r0*.6,.002,.008)
    for k_ in('crown','visor','lat','horn','shade'):pass
    h.F['all']=np.min([h.F[k_] for k_ in ('crown','visor','lat','horn')],0)
    part(h,['crown'],1600,'head','gold',1.3);part(h,['visor'],1150,'head','gold',1.5);part(h,['shade'],200,'head','shade',.8);part(h,['lat'],1500,lambda P:sw(P*V(1,1,1)),'gold',1.2);part(h,['horn'],520,'chest','horn',1.1)
    # 사슬 고리
    ff=lambda x,y:max(out(0,y,.5,.08),fz(0,y))+.030-abs(x)*.25
    def run(C,wf,sd,t0=.012):
        d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];n=int(d[-1]/.064);Q=np.array([[np.interp(x,d,C[:,j]) for j in range(3)] for x in np.linspace(0,d[-1],n+1)])
        for i in range(n):
            c=(Q[i]+Q[i+1])/2;y=nz(Q[i+1]-Q[i]);up=nz(np.cross(y,V(.13,.97,.2)));up=nz(np.cross(up,y)) if i%2 else up;link(c,np.stack([up,y,np.cross(up,y)],1),.0285,.0480,.0118,(lambda A,w=wf(i/(n-1)):np.tile(w,(len(A),1))),'iron',sd+i,n=6,m=4)
    for i,(x,y,X,dy) in enumerate(LP):
        s=np.sign(x);af,ab=.72,2.42;rf,rb=out(af,y,.3)+.012,out(ab,y,.3)+.012;P=[V(s*np.sin(af)*rf,y,np.cos(af)*rf),V(s*np.sin(af+.34)*(rf+.06),y+dy*.85,np.cos(af+.34)*(rf+.06)),V(X*.95,y+dy*1.05,.10),V(X*1.06,y+dy*.35,-.02),V(X*.95,y+.035,-.13),V(s*np.sin(ab-.3)*(rb+.05),y+.035,np.cos(ab-.3)*(rb+.05)),V(s*np.sin(ab)*rb,y,np.cos(ab)*rb)];C=np.array([cr(P,u) for u in np.linspace(0,6,60)]);b=IX['chest' if y>.9 else 'hips'];j=IX[f'lp{i}_0']
        def wf(u,b=b,j=j):w=np.zeros(len(NAMES));q=np.clip(min(u,1-u)/.16,0,1);w[j]=q;w[b]=1-q;return w
        run(C,wf,500+i*40)
        for z in(.215,-.205):
            for q_ in((0,1,0),(1,-.2,0),(-1,-.2,0)):pass
    rf=out(.72,.70,.3)+.012;P=[V(-np.sin(.72)*rf,.70,np.cos(.72)*rf),V(-.125,.585,ff(.125,.585)),V(0,.535,ff(0,.535)),V(.125,.585,ff(.125,.585)),V(np.sin(.72)*rf,.70,np.cos(.72)*rf)];C=np.array([cr(P,u) for u in np.linspace(0,4,50)])
    def wf(u):w=np.zeros(len(NAMES));q=np.clip(min(u,1-u)/.2,0,1);w[IX['fc0']]=q;w[IX['hips']]=1-q;return w
    run(C,wf,700)
    # 사슬을 문 쇠 장식
    g3=Grid((-.42,.60,-.44),(.42,1.18,.46),.0095);globals()['G3']=g3
    for s in(1,-1):
        for y,a_ in((1.07,.72),(.71,.72),(1.07,2.42),(.71,2.42)):
            o=V(s*np.sin(a_),0,np.cos(a_));c=o*(out(a_,y,.3)+.004)+V(0,y,0);g3.cone('cl',c-o*.02,c+o*.020,.030,.020,.004)
            for d in(V(0,1.3,0),V(s*1.,.1,0),V(-s*1.,.1,0),V(0,-.7,0)):g3.cone('cl',c+o*.010,c+o*.004+d*.062,.016,.002,.006)
    g3.F['all']=g3.F['cl'];part(g3,['cl'],440,sw,'clasp',1.)
TC=dict(cl=V(82,72,60),cd=V(36,32,31),edge=V(128,100,54),gold=V(86,65,30),goldh=V(154,122,66),goldd=V(42,31,17),iron=V(112,98,84),ironh=V(176,160,138))
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);f0,f1=fbm(q,5,1),fbm(q,18,2);l=np.clip(n@V(-.42,.80,.43),-.6,1)
    if k=='iron':return mixc(np.tile(TC['iron'],(m,1)),TC['ironh'],np.clip(.15+f1+n[:,1]*.5,0,1)*.8)*(.58+.62*l)[:,None]
    if k=='cloth':
        u,t=lu[:,0],lu[:,1];au=np.abs(u);b=mixc(np.tile(TC['cl'],(m,1)),TC['cd'],np.clip(.42-f0*1.1-t*.22,0,1));r=np.sin(u*np.pi*4+np.pi+f1*1.8)+.35*np.sin(u*31+f1*3);b=b*(1-.34*np.clip(r,0,1)*np.clip(t*2,.3,1))[:,None]*(1+.14*np.clip(-r,0,1))[:,None]
        ed=np.clip(np.maximum((au-.93)/.05*(t>.5),(t-.93)/.06)+f1*.7-.12,0,1)*np.clip(t*3-.3,0,1);b=mixc(b,TC['edge'],ed*.85);b=b*np.interp(t,[0,.16,.45,1],[.34,.62,.98,1.10])[:,None]*(.74+.48*np.clip(l,-.3,1))[:,None];return b*np.where(I>=p['half'],.42,1.)[:,None]
    g=G if k=='core' else G3 if k=='clasp' else G2
    q2,N,ao,cv,cw=field(g,q,n,key='shade' if k=='shade' else 'all')
    if k=='core':b=mixc(np.tile(TC['cd'],(m,1)),TC['cl'],np.clip(.25+f0,0,1)*.6);b=mixc(b,TC['edge'],np.clip(1-np.abs(q[:,0])/.012,0,1)*(q[:,2]<0)*.7);return finish(b,N,n,ao,cv,cw,1.,.4)
    if k=='shade':b=mixc(np.tile(V(40,33,26),(m,1)),TC['goldd'],np.clip(.3+f0*.8,0,1)*.6);b=mixc(b,TC['gold'],np.clip(1-np.abs(np.sin(q2[:,2]*52+np.abs(q2[:,0])*46))/.22,0,1)*.7);return finish(b,N,n,ao*.5,cv,cw,1.,.3)
    base=TC['gold'] if k=='gold' else V(118,98,62);b=mixc(np.tile(base,(m,1)),TC['goldd'],np.clip(.30-f0-f1*.6+ao*.7,0,1)*.8);b=mixc(b,TC['goldh'],np.clip(cv*1.4+cw*.3+.30,0,1)*.8);return finish(b,N,n,ao*.7,cv,cw,1.1,.6)
# ── 동작
ST=dict(hip=(0,.02,0),hipR=(5,0,0),spine=(3,0,0),chest=(2,0,0),neck=(0,0,0),head=(-4,0,0))
def idle(t):
    """종탑처럼 느리게 흔들리며 떠 있고, 사슬이 반 박자 늦게 따라 흔들린다"""
    p=t/3.2;return plus(ST,hip=(.022*S_(p,.1),.036*S_(p),0),hipR=(1.6*S_(p,-.1),4*S_(p,.05),3.4*S_(p,.1)),spine=(1.2*S_(p,-.15),0,1.6*S_(p,-.02)),chest=(1.4*S_(p,-.2),3*S_(p,-.10),1.6*S_(p,-.1)),head=(2.4*S_(p,-.25),7*S_(p,-.25),-2*S_(p,-.1)))
WT=1.16
def walk(t):
    """앞으로 기운 채 파도를 타듯 솟았다 가라앉으며 나아간다"""
    p=t/WT;b=dict(ST);b.update(hip=(.030*S_(p),.050+.040*S_(2*p,-.06),.02*S_(2*p,.2)),hipR=(19+4*S_(2*p,-.12),6*S_(p,.1),7*S_(p,-.04)),spine=(5+2*S_(2*p,-.2),0,-3*S_(p,-.1)),chest=(3+2.5*S_(2*p,-.25),5*S_(p,.02),-3*S_(p,-.16)),neck=(-7,0,0),head=(-13-4*S_(2*p,-.25),-6*S_(p,0.),2*S_(p,-.2)));return b
AT=track([(0,ST),(.14,dict(hip=(0,-.015,-.04),hipR=(12,6,0),spine=(6,0,0),chest=(6,4,0),head=(6,0,0))),
 (.30,dict(hip=(0,.120,-.190),hipR=(-20,10,-3),spine=(-8,3,0),chest=(-9,5,0),neck=(-3,0,0),head=(10,4,0))),(.40,dict(hip=(0,.150,-.245),hipR=(-25,12,-3),spine=(-10,3,0),chest=(-11,6,0),neck=(-4,0,0),head=(12,4,0))),
 (.455,dict(hip=(0,.150,.060),hipR=(24,2,0),spine=(4,0,0),chest=(3,0,0),neck=(-8,0,0),head=(-8,0,0))),
 (.50,dict(hip=(0,.105,.420),hipR=(52,-5,3),spine=(11,0,0),chest=(9,-3,0),neck=(-20,0,0),head=(-34,0,0))),(.55,dict(hip=(0,.075,.455),hipR=(55,-6,4),spine=(12,0,0),chest=(10,-3,0),neck=(-20,0,0),head=(-31,0,2))),
 (.68,dict(hip=(0,.070,.390),hipR=(46,-5,3),spine=(9,0,0),chest=(8,-2,0),neck=(-17,0,0),head=(-27,0,2))),(.84,dict(hip=(0,.055,.120),hipR=(14,0,0),spine=(3,0,0),chest=(2,0,0),neck=(-4,0,0),head=(-8,0,0))),(1.,ST)],1.)
HT=track([(0,ST),(.05,dict(hip=(0,.045,-.120),hipR=(-15,14,8),spine=(-6,4,3),chest=(-9,6,4),head=(-12,14,8))),(.14,dict(hip=(0,.0,-.085),hipR=(13,-8,-5),spine=(5,0,-2),chest=(7,-4,-3),head=(14,-6,-5))),(.27,dict(hip=(0,.03,-.03),hipR=(2,3,2),chest=(0,2,1),head=(-6,2,1))),(.44,ST)],.44)
DT=track([(0,dict(ST,limp=0.)),(.12,dict(hip=(0,.100,-.100),hipR=(-15,10,5),spine=(-6,0,2),chest=(-10,4,3),head=(-14,10,6),limp=0.)),(.40,dict(hip=(.02,-.06,-.02),hipR=(12,8,-14),spine=(8,0,-4),chest=(12,0,-6),head=(18,-6,-8),limp=.2)),
 (.66,dict(hip=(.03,-.215,.10),hipR=(44,10,-22),spine=(10,0,-4),chest=(12,0,-5),neck=(-2,0,0),head=(8,-8,-10),limp=.7)),(.90,dict(hip=(.04,-.325,.22),hipR=(76,12,-20),spine=(6,0,-2),chest=(4,0,-3),neck=(-8,0,0),head=(-14,-10,-12),limp=1.)),
 (1.02,dict(hip=(.04,-.300,.225),hipR=(73,12,-20),head=(-10,-10,-12))),(1.16,dict(hip=(.04,-.325,.23),hipR=(76.5,12,-21),head=(-14,-10,-13))),(1.6,dict(head=(-15,-10,-14),limp=1.))],1.6)
def clips():
    OPT.update(sole=((-.12,.06),(-.12,-.05)),leg=.0,floor=.035);return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(1.,1.06)
