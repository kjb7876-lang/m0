"""깎은 몸(hull)에 다리 없는 몹의 뼈와 다섯 동작을 단다. 쓰기: python fl.py <이름> <원화 폴더> <출력 앞말> [값=…]
kind F = 떠 있는 몸(아래는 끌리는 자락), P = 바닥에 앉은 몸(밑동은 두고 윗몸이 덮친다).
bend 등뼈가 휘는 정도(돌·쇠는 .3), side 옆자락·날개가 움직이는 정도, hy 떠 있는 몸의 골반 높이, twist 칠 때 몸을 트는 각, fall 쓰러짐(top 엎어짐 / sink 주저앉아 무너짐), seed 흔들림의 위상·쓰러지는 쪽"""
import sys,os,time;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),'/tmp/w/kit']
import hull
from hull import *
from core import Core,S_,f6,rot
sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def rig(P,kind,hy,side,full=0):
    lo,hi=P.min(0),P.max(0);H=hi[1]-lo[1];Y=lambda f:lo[1]+f*H
    def c(f):   # 그 높이 언저리의 가운데
        m=np.abs(P[:,1]-Y(f))<.07*H;q=P[m] if m.any() else P;return V((q[:,0].min()+q[:,0].max())/2,Y(f),(q[:,2].min()+q[:,2].max())/2)
    R=Rig();R.add('root',V(0,0,0),V(0,.1,0))
    up=np.linspace(hy,1,5) if kind=='F' else np.r_[0,np.linspace(.24,1,4)]
    nm=['hips','s1','s2','hd'];f=up[:-1]
    for i,n in enumerate(nm):R.add(n,c(f[i]),c(up[i+1]),'root' if i==0 else nm[i-1])
    tl=[]
    if kind=='F':
        g=np.linspace(hy,0,4)
        for i in range(3):tl.append('t%d'%i);R.add('t%d'%i,c(g[i]),c(g[i+1]),'hips' if i==0 else 't%d'%(i-1))
    # 높이에 따른 무게
    y=(P[:,1]-lo[1])/H;W={}
    b=np.r_[f[1:],2.];w=np.ones(len(P));bw=(up[-1]-up[1])/6 if kind=='F' else .11
    acc=np.zeros((len(P),4));k=np.ones(len(P))
    for i in range(4):
        n_=sm(b[i]-bw,b[i]+bw,y) if i<3 else np.zeros(len(P));acc[:,i]=k*(1-n_);k=k*n_
    for i,n in enumerate(nm):W[n]=acc[:,i]
    if tl:
        g=np.linspace(hy,0,4);bt=hy/7;k=np.ones(len(P));T=[]
        for i in range(3):n_=sm(g[i]+bt,g[i]-bt,y);T.append(n_)
        w0=1-T[0];W['hips']=W['hips']*w0
        for i in range(3):W['t%d'%i]=T[i]*(1-(T[i+1] if i<2 else 0))
    if side:
        cx=np.interp(y,np.linspace(0,1,9),[c(q)[0] for q in np.linspace(0,1,9)]);d=P[:,0]-cx;hw=np.percentile(np.abs(d),96);j=.42*hw;ym=.62
        for s_,n in ((1,'aL'),(-1,'aR')):
            q=sm(.40*hw,.95*hw,d*s_)*(np.ones(len(y)) if full else sm(.18,.42,y))*(.97 if full else .85);o=c(ym);par='s1';R.add(n,V(o[0]+s_*j,Y(ym),o[2]),V(o[0]+s_*hw,Y(ym),o[2]),par)
            for a in W:
                if a not in('aL','aR'):W[a]=W[a]*(1-q)
            W[n]=q
    t=sum(W.values());names=list(W);M_=np.stack([W[n]/t for n in names],1)
    ws=[]
    for r in M_:
        ix=np.argsort(-r)[:4];ix=[i for i in ix if r[i]>.01];s_=sum(r[i] for i in ix);ws.append({names[i]:float(r[i]/s_) for i in ix})
    return R,ws,H
def slime(h):
    """덩이 등에서 돋은 더듬이 아홉"""
    from asm import Asm
    a=Asm();F=h.raw[0];B=[];lag={};dead={};P=h.top
    for i,(g,q,s,l) in enumerate(((8,.10,1,1.12),(70,.24,-1,.95),(125,.30,1,.80),(170,.16,-1,1.05),(215,.30,1,.86),(262,.22,-1,1.),(300,.40,1,.72),(345,.42,-1,.78),(45,.44,1,.70))):
        t=np.radians(g);d=V(np.sin(t),0,np.cos(t));n=V(d[2],0,-d[0]);b=d*q;m=np.hypot(P[:,0]-b[0],P[:,2]-b[2])<.09;y=(P[m][:,1].max() if m.any() else .8)-.06
        w=[b+V(0,y,0),b+d*.05+n*.05*s+V(0,y+.17*l,0),b+d*.03-n*.03*s+V(0,y+.33*l,0),b+d*.14-n*.05*s+V(0,y+.47*l,0),b+d*.30+n*.02*s+V(0,y+.49*l,0),b+d*.40+n*.05*s+V(0,y+.42*l,0)];px=[(v[0],488-v[1]*KG,v[2]) for v in w]
        a.rod(F,[(222,300),(230,262),(218,218),(196,186)],[9,8,7,5],px,[11,8.5,7,5.5,4,1],'e%da'%i,n=17,m=7,w=300,h=40)
        k=len(a.P[-1]);z=a.P[-1][:,1];u=sm(y+.20*l,y+.34*l,z);r=np.hypot(a.P[-1][:,0]-b[0],a.P[-1][:,2]-b[2]);u=np.maximum(u,sm(.12,.2,r));a.W[-k:]=[{'e%da'%i:float(1-x),'e%db'%i:float(x)} for x in u]
        B+=[('e%da'%i,w[0],w[2],'hd' if q<.25 else 's2'),('e%db'%i,w[2],w[-1],'e%da'%i)];lag['e%da'%i]=(2.2+.1*(i%4),.30,.5,34,26);lag['e%db'%i]=(1.8+.1*(i%3),.28,.6,48,36);dead['e%da'%i]=(62*d[2],0,-62*d[0],0,0,0);dead['e%db'%i]=(34*d[2],0,-34*d[0],0,0,0)
    return a,B,lag,dead
def drill(h):
    """떠 있는 기사의 도끼, 밧줄 치마, 사슬, 추"""
    from asm import Asm,SIDE,ry
    a=Asm();F,S,_=h.raw;z=lambda p:(p-h.cs)/KG;B=[];lag={};dead={};Y=lambda p:(488-p)/KG
    import arms;a.cf,a.g0,a.cell=h.cf,0.,0;zz=z(238)
    class Q:J={'armR':V(0,0,zz),'foreR':V(0,0,0)};T={}
    arms.build(a,h.folder.split('/')[-1],h.folder,hull.art,Q,1.);B+=[('armR',Q.J['armR'],Q.J['foreR'],'s2'),('foreR',Q.J['foreR'],Q.T['foreR'],'armR')]
    dead['armR']=(-30,0,-24,0,0,0);dead['foreR']=(-14,0,0,0,0,0);h.exk={.13:{'armR':(-30,0,-6),'foreR':(-20,0,0)},.32:{'armR':(-150,0,-16),'foreR':(-46,0,0)},.42:{'armR':(-162,0,-18),'foreR':(-56,0,0)},.50:{'armR':(-92,0,6),'foreR':(-6,0,0)},.58:{'armR':(-70,0,8),'foreR':(-4,0,0)},.74:{'armR':(-34,0,0),'foreR':(-10,0,0)},.88:{'armR':(-8,0,0),'foreR':(-6,0,0)},1.:{'armR':(0,0,0),'foreR':(0,0,0)}}
    c=z(248);B.append(('ba',V(0,Y(296),c),V(0,Y(400),c),'hips'));lag['ba']=(1.7,.30,.45,26,22);dead['ba']=(66,0,20,0,.10,0)
    a.rod(F,[(262,300),(262,385)],[6,6],[(0,286,c),(0,340,c),(0,392,c)],[6,4.5,5.5],'ba',n=8,m=8,w=160,h=30)
    a.rod(F,[(262,388),(262,434)],[20,20],[(0,388,c),(0,396,c),(0,410,c),(0,424,c),(0,434,c)],[4,13,18,20.5,21,20.5,18,12,3],'ba',n=16,m=14,w=120,h=120)
    for i in range(11):
        g=2*np.pi*i/11+.2;q=V(np.sin(g)*.19,0,np.cos(g)*.16+c);n='k%d'%(i%4);l=(44,60,36,70)[i%4]
        if i<4:B.append((n,V(np.sin(g)*.17,Y(292),np.cos(g)*.14+c),V(np.sin(g)*.24,Y(350),np.cos(g)*.2+c),'hips'));lag[n]=(2.1+.15*i,.32,.5,32,28);dead[n]=(0,0,0,0,.24,0)
        a.rod(F,[(232,268),(230,300),(226,335)],[9,8,5],[(q[0]*.92,270,q[2]),(q[0]*1.08,270+l*.5,q[2]*1.05),(q[0]*1.2,270+l,q[2]*1.1)],[13,11,3],n,n=7,m=7,flat=.45,side=(np.cos(g),0,-np.sin(g)),w=110,h=40)
        if i%2==0:a.rod(F,[(284,312),(277,350),(291,398)],[5,5,5],[(q[0]*1.1,290,q[2]),(q[0]*1.22,330,q[2]*1.1),(q[0]*1.18,360+l*.35,q[2]*1.1)],[4,3.4,2.4],n,n=9,m=5,w=160,h=20)
    return a,B,lag,dead
def arch(h):
    """머리 위 쇠 아치와 매달린 추(무명 검흔)"""
    from asm import Asm
    a=Asm();F=h.raw[0];X=lambda x:(x-254)/KG;z=.02;B=[('ar',V(0,(488-196)/KG,z),V(0,(488-140)/KG,z),'hd')];lag={'ar':(2.2,.30,.5,22,18)};dead={}
    a.rod(F,[(203,178),(225,156),(254,147),(283,156),(306,178)],[5]*5,[(X(x),y,z) for x,y in ((192,186),(197,176),(206,170),(225,154),(254,146),(283,154),(302,170),(311,176),(316,186))],[3,4,4.5,5,5.5,5,4.5,4,3],'ar',n=26,m=7,w=300,h=30)
    a.rod(F,[(254,196),(254,150),(254,124)],[5,5,3],[(0,206,z),(0,170,z),(0,150,z),(0,140,z),(0,120,z)],[5,3.6,4.5,5,.8],'ar',n=14,m=7,w=160,h=26)
    for i,x in enumerate((198,311)):
        n='l%d'%i;B.append((n,V(X(x),(488-184)/KG,z),V(X(x),(488-228)/KG,z),'ar'));lag[n]=(1.7,.30,.5,30,24)
        a.rod(F,[(x,184),(x,230)],[9,9],[(X(x),182,z),(X(x),200,z),(X(x),208,z),(X(x),219,z),(X(x),234,z)],[2,2,7,9.5,.8],n,n=14,m=8,w=120,h=40)
    for i,x in enumerate((214,229,243,266,280,295)):
        y=146+((x-254)/40)**2*13;a.rod(F,[(254,160),(254,190)],[3,3],[(X(x),y,z),(X(x),y+13,z),(X(x),y+(30,24,20)[i%3],z)],[2.2,1.9,.5],'ar',n=5,m=5,w=60,h=14)
    return a,B,lag,dead
def twigs(h):
    """신호등 몸에서 뻗은 마른 두 팔"""
    from asm import Asm
    a=Asm();F=h.raw[0];X=lambda x:(x-258)/KG;Y=lambda y:(488-y)/KG;B=[];lag={};dead={}
    for i,(s_,W_) in enumerate(((1,((216,232),(204,262),(190,292),(170,326),(163,350),(160,374),(166,392),(174,392))),(-1,((300,232),(308,262),(322,290),(344,310),(354,328),(352,342),(343,343))))):
        zs=[.03,.05,.09,.15,.20,.24,.27,.28][:len(W_)];q=[(X(x),y,z) for (x,y),z in zip(W_,zs)];u,l='w%da'%i,'w%db'%i;p=[V(x,Y(y),z) for x,y,z in q]
        a.rod(F,W_,[6]*len(W_),q,[7,6.2,5.4,4.8,4.4,4,3,1][-len(W_):] if s_>0 else [7,6,5.2,4.6,4.2,3,1],u,n=20,m=7,w=300,h=26)
        P=a.P[-1];k=len(P);t=sm(Y(306),Y(278),P[:,1]);a.W[-k:]=[{u:float(v),l:float(1-v)} for v in t]
        B+=[(u,p[0],p[2],'s1'),(l,p[2],p[-1],u)];lag[u]=(3.4,.4,.25,14,12);lag[l]=(3.,.36,.3,18,16)
    h.ext={'w0a':1.6,'w1a':1.6}
    return a,B,lag,dead
def lamp(h):
    """앞으로 내민 등불(명령 파동 1)"""
    from asm import Asm
    a=Asm();F=h.raw[0];x=(322-256)/KG;y=lambda p:(488-p)/KG;z=.46;B=[('lp',V(x,y(272),z),V(x,y(350),z),'aL')];lag={'lp':(1.7,.30,.5,30,24)};dead={'lp':(70,0,0,0,.30,0)}
    a.rod(F,[(330,276),(330,354)],[17,17],[(x,270,z),(x,280,z),(x,290,z),(x,298,z),(x,318,z),(x,338,z),(x,346,z),(x,356,z)],[2,5,13,18,17,18,13,2],'lp',n=22,m=12,w=200,h=110)
    a.rod(F,[(312,300),(322,268)],[10,10],[(x-.10,302,z-.26),(x-.05,284,z-.10),(x,266,z)],[13,10,7],'aL',n=9,m=8,w=120,h=60)
    return a,B,lag,dead
LIMB={   # 떠 있는 몹의 팔·창: front·side = 그림에서 지울 자리(뒷그림은 거울), z = 어깨의 옆그림 x, at·path… 는 arms.ARMS 와 같은 뜻, 각도 = 치켜들 때·닿는 순간(앞으로가 -, 위로 선 창은 앞으로가 +)
 '03-shadow-without-white':dict(front=[(304,120,512,402)],side=[(312,120,512,345),(320,345,512,405)],z=322,rods=[('spR','atk',[(250,354),(300,349),(350,347),(400,349),(450,353),(492,352)],[4,5.5,6.5,6,4,.8],(312,352),1,1.12,-14,26)],dead=(-22,0,8,0,0,0),late=2.1,shade=.55),
 '25-applause-stand-afterimage':dict(front=[(0,262,216,402),(326,262,512,402)],side=[(312,296,512,402),(205,326,252,402)],z=268,rods=[(n,'atk',[(246,300),(272,304),(298,302),(322,294)],[12,17,15,12],(x,250),-1,1.26,-14,-98) for n,x in (('spR',214),('spL',330))],hand=((316,250,404,306),9),dead=(-86,0,0,0,.24,-.12),clap=16,wide=62,rest=(-44,14,9)),
}
def limb(h):
    from asm import Asm
    from arms import nz as _n
    k=h.folder.split('/')[-1];q=LIMB[k];a=Asm();A=hull.art(h.folder,'atk_side6',3);A=(A[0],A[1]*q.get('shade',1.));B=[];dead={};X=lambda x:(x-h.cf)/KG;z=(q['z']-h.cs)/KG;ks={t:{} for t in (.13,.32,.42,.50,.58,.74,.88,1.)}
    for n,_,p,r,at,vy,sc,up,hit in q['rods']:
        s_=1 if n=='spL' else -1;p=np.array(p,float);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]*sc/KG;S=V(X(at[0]),(488-at[1])/KG,z);d=nz(V(s_*q.get('out',.10),vy,.06)[None])[0];E=S+d*l[-1]
        pts=[S+d*v for v in l];rr=[v*sc for v in r]
        if vy>0:pts=[S-d*.34,*pts];p=np.vstack([p[0]+(p[0]-p[1])*.0,p]);rr=[rr[0]*.5,*rr]   # 창 자루 밑동
        a.rod(A,[tuple(v) for v in p[(1 if vy>0 else 0):]],r,[(v[0],488-v[1]*KG,v[2]) for v in pts],rr,n,n=22,m=12,side=(-s_*1.,0,0),flat=.9,w=280,h=70)
        if 'hand' in q:
            b,T=q['hand'];u=nz((p[-1]-p[-2])[None])[0];u=V(u[0],-u[1],0);v=V(-u[1],u[0],0);f=nz((V(0,0,1)-d*d[2])[None])[0];M=np.outer(d,u)+np.outer(f,v)+np.outer(np.cross(d,f),V(0,0,1));a.slab(A,b,T,n,E,M=M*sc,R=T*1.1,step=2.,tri=700,piv=tuple(p[-1]))
        B.append((n,S,E,q.get('bone','s2')));y=s_*-1.;kk=(lambda x,z_=0.:(x,0,z_));c_=q.get('clap',12 if len(q['rods'])>1 else 0)*s_
        for t,v in ((.13,.2),(.32,.92),(.42,1.)):ks[t][n]=kk(up*v,q.get('wide',0)*s_*v)
        for t,v in ((.50,1.),(.58,.98),(.74,q.get('late',.92)),(.88,.5)) if vy>0 else ((.50,1.),(.58,.98),(.74,.4),(.88,.08)):ks[t][n]=kk(hit*v,c_*v)
        if 'rest' in q:u,w_,k_=q['rest'];h.exi=dict(getattr(h,'exi',{}));h.exi[n]=(lambda p,u=u,w_=w_*s_,k_=k_*s_:(u+4*S_(2*p,.2),-w_-k_*S_(4*p),0))   # 서 있을 때 가슴 앞에서 천천히 손뼉
        if 'rest' in q:ks[.0]=ks.get(.0,{});r0=h.exi[n](0.);ks[.0][n]=r0;h.exr=dict(getattr(h,'exr',{}));h.exr[n]=r0;ks[.88][n]=r0
        ks[1.][n]=ks[.0][n] if 'rest' in q else (0,0,0);dead[n]=q.get('dead',(-34,0,-20*s_,0,0,0)) if vy<0 else q.get('dead',(60,0,20*s_,0,0,0))
    h.exk=ks;return a,B,{},dead
MASK=dict(drill=[(0,226,222,340)])   # 앞그림에서 지울 팔(뒷그림은 거울)
EX=dict(slime=slime,drill=drill,arch=arch,twigs=twigs,lamp=lamp,limb=limb)
CUT=dict(arch=dict(top=([(0,440),(150,400),(190,240),(236,196),(254,188),(272,196),(320,240),(360,400),(512,440)],)*3),
 slime=dict(top=([(0,440),(85,430),(130,348),(200,322),(240,298),(320,302),(370,350),(400,420),(512,440)],[(0,440),(90,425),(130,338),(200,304),(270,290),(340,312),(390,345),(410,420),(512,440)],[(0,440),(90,430),(150,332),(230,309),(260,298),(300,309),(350,332),(400,400),(512,440)])),
 drill=dict(low=([(0,262),(183,262),(184,312),(205,312),(212,305),(240,303),(290,303),(310,318),(512,318)],[(0,262),(194,262),(202,290),(215,306),(230,306),(240,300),(290,300),(512,300)],[(0,316),(180,316),(230,300),(300,300),(314,285),(326,302),(350,302),(512,302)])))
def clips(R,H,kind,bend,side,twist,fall,seed,reach=1.,sag=.66,droop=0,exl={},exd={},ext={},pit=1.,lim=99.,yl=.3,rl=1.,exk={},exi={},exr={}):
    def kz(K):   # 서 있는 손 자세(rest)가 있으면 그 자세에서 시작해 그 자세로 끝난다
        if not exr:return c.keyed(K)
        e=K[-1][0];z={**{n:(0,0,0) for _,d in K for n in d},**exr};return c.keyed([(0.,z)]+K[1:-1]+[(e,z)],hold=True)
    kd=lambda L:[(t,{**d,**exk.get(t,{})}) for t,d in ([(0.,{})] if 0. in exk else [])+L]
    ph=(seed*.37)%1;sg=1 if seed%2 else -1;b=bend;L=R.J;A=lambda x,y,z:{'aL':(x,y,z),'aR':(x,-y,-z)} if side else {}
    tl=[n for n in ('t0','t1','t2') if n in L];lag={}
    tk=min(1.,lim/26)   # 넓은 자락은 조금만 꺾어도 겉이 안으로 뒤집힌다
    for i,n in enumerate(tl):lag[n]=((2.8,2.3,1.9)[i],.34,(.55,.45,.35)[i]*b*tk,(60,45,40)[i]*b*tk,min((38,32,30)[i],lim*.6))
    if side:lag['aL']=lag['aR']=(3.4,.35,.30,18,14)
    lag.update(exl);c=Core(R,lag=lag);sp=lambda a,y=0.,r=0.:{'s1':(a*b,y*b,r*b),'s2':(a*1.1*b,y*b,r*b),'hd':(a*.9*b,y*b,r*b)}
    T=lambda a,r=0.:{n:(a*k*((.35+.65*b)*tk if n in tl else 1),0,r*k*(tk if n in tl else 1)) for n,k in [*zip(tl,(.8,1.,1.2)),*ext.items()]}
    F=kind=='F';IT=3.;WT=1.2 if F else 1.0
    def idle(t):
        p=t/IT+ph;return c.add({'hips':(1.6*S_(p,.1),3*S_(p,.3),(1.6 if F else .5)*S_(p,.05),.012*S_(p,.2) if F else 0,.028*S_(p) if F else 0,0),**{n:(3.2*b*S_(p,.12+.09*i),3*b*S_(p,.2+.1*i),2.2*b*S_(p,.05+.1*i)) for i,n in enumerate(('s1','s2','hd'))},**{n:(4.5*b*tk*S_(p,.25+.14*i),0,5*b*tk*S_(p,.1+.14*i)) for i,n in enumerate(tl)},**A(2*S_(p,.2),3*S_(p,.3),side*7*S_(p,.15)),**{n:f(t/IT) for n,f in exi.items()}})
    def walk(t):
        p=t/WT+ph
        if F:return c.add({'hips':(9+2.5*S_(p,.12),3.5*S_(p,.3),3*S_(p,.05),.016*S_(p,.1),.040*S_(p),.02*S_(p,.3)),**{n:(2.2*b+3.4*b*S_(p,.15+.1*i),2.5*b*S_(p,.4),-2*b*S_(p,.1*i)) for i,n in enumerate(('s1','s2','hd'))},**{n:((5+7*b*S_(p,.25+.17*i))*tk,0,6*b*tk*S_(p,.1+.17*i)) for i,n in enumerate(tl)},**A(-4,5*S_(p,.3),side*(6+11*S_(p,.2)))})
        u=max(0.,S_(p));return c.add({'hips':(5*S_(p,.10),5*S_(p*1,.25),2.4*S_(p,.0),0,.035*u,.055*S_(p,.05)),**{n:(4*b+7*b*S_(p,.22+.10*i),2.5*b*S_(p,.4),-2.5*b*S_(p,.05+.1*i)) for i,n in enumerate(('s1','s2','hd'))},**A(3*S_(p,.3),4*S_(p,.3),side*7*S_(p,.3))})
    q=reach
    if F:
        atk=kz(kd([(.13,{'hips':(5,-.3*twist*sg,0,0,-.01,.03),**sp(3),**T(-4)}),
         (.32,{'hips':(-15,-1*twist*sg,3*sg,0,.075,-.17*q),**sp(-11,-.2*twist*sg),**T(12),**A(-6,-16*side,side*20)}),(.42,{'hips':(-19,-1.15*twist*sg,4*sg,0,.09,-.21*q),**sp(-13,-.25*twist*sg),**T(15),**A(-8,-20*side,side*25)}),
         (.50,{'hips':(30*pit,.9*twist*sg,-3*sg,0,.0,.33*q),**sp(12*pit,.25*twist*sg),**T(-10),**A(8,26*side,-side*14)}),(.58,{'hips':(33*pit,1.05*twist*sg,-4*sg,0,-.02,.345*q),**sp(12.5*pit,.28*twist*sg),**T(-14),**A(10,30*side,-side*18)}),
         (.74,{'hips':(16,.4*twist*sg,0,0,-.01,.16*q),**sp(4),**T(-4),**A(3,10*side,-side*4)}),(.88,{'hips':(-4,0,0,0,.012,.01),**sp(-3),**T(3)}),(1.,{})]))
    else:
        atk=kz(kd([(.13,{'hips':(2,-.2*twist*sg,0,0,0,.02),**sp(5)}),(.32,{'hips':(-5,-.6*twist*sg,2*sg,0,0,-.10*q),**sp(-15,-.25*twist*sg),**A(-5,-14*side,side*16)}),(.42,{'hips':(-6,-.7*twist*sg,2*sg,0,0,-.12*q),**sp(-18,-.3*twist*sg),**A(-6,-18*side,side*20)}),
         (.50,{'hips':(8,.5*twist*sg,-2*sg,0,.02,.22*q),**sp(24*pit,.3*twist*sg),**A(8,24*side,-side*12)}),(.58,{'hips':(9,.55*twist*sg,-2*sg,0,.0,.23*q),**sp(25*pit,.31*twist*sg),**A(9,27*side,-side*15)}),(.74,{'hips':(4,.2*twist*sg,0,0,0,.10*q),**sp(9),**A(3,8*side,0)}),(.88,{'hips':(-1,0,0,0,0,.0),**sp(-4)}),(1.,{})]))
    ex_=lambda u:{n:tuple(x*u for x in v) for n,v in exr.items()};E0=[(0.,ex_(1.))] if exr else []
    dkz=lambda K,hold:c.keyed(([(0.,{**{n:(0,0,0) for _,d in K for n in d},**exr})] if exr else [])+K,hold=hold)
    hit=kz(E0+[(.06,{**ex_(.5),'hips':(-13 if F else -5,8*sg,6*sg if F else 2*sg,.02*sg,.02 if F else 0,-.13 if F else -.07),**sp(-10,4*sg,3*sg),**T(12),**A(-8,-12*side,side*14)}),(.16,{'hips':(-9 if F else -3,5*sg,3*sg if F else 1*sg,.01*sg,.01 if F else 0,-.10 if F else -.05),**sp(-5,2*sg),**T(4),**A(-4,-6*side,side*8)}),(.30,{**ex_(.9),'hips':(3,0,0,0,0,.01),**sp(3),**T(-3)}),(.44,ex_(1.))])
    h=L['hips'][1];sg2=sg
    if fall=='top':
        d=-h-.25;tw=16*sg;dn=lambda u:{n:tuple(x*u for x in v) for n,v in exd.items()}
        death=dkz([(.12,{**ex_(.8),'hips':(-12,6*sg,5*sg,.01,.045 if F else 0,-.09),**sp(-9,3*sg,3*sg),**T(10),**A(-10,-14*side,side*22)}),(.32,{**dn(.4),'hips':(10,tw*.4,6*sg,0,-.04,-.05),**sp(14,0,4*sg),**T(4),**A(4,8*side,-side*18)}),
         (.62,{**dn(.9),'hips':(58,tw*.8,9*sg,0,d*.75,.04),**sp(13,3*sg,4*sg),**T(-4,5*sg),**A(6,10*side,side*12)}),(.76,{**dn(1.),'hips':(80,tw,10*sg,0,d,.08),**sp(5,4*sg,4*sg),**T(4,8*sg),**A(0,0,side*4)}),(.88,{**dn(1.),'hips':(76,tw,10*sg,0,d,.08),**sp(3,4*sg,4*sg),**T(2,8*sg),**A(0,0,side*6)}),
         (1.05,{**dn(1.),'hips':(82,tw,10*sg,0,d,.09),**sp(4,5*sg,5*sg),**T(5,9*sg),**A(0,0,0)}),(1.6,{**dn(1.),'hips':(83,tw,10*sg,0,d,.09),**sp(4,5*sg,5*sg),**T(6,10*sg),**A(0,0,0)})],hold=True)
    else:
        bt=1. if F else .3;S1,S2,S3=[np.linalg.norm(L[a]-L[z]) for a,z in (('hips','s1'),('s1','s2'),('s2','hd'))];k=sag;dn=lambda u,a,r,pf=(droop if droop else .7 if F else .35):{'s1':(a*pf,3*sg,r*rl*sg,0,-S1*k*u,0),'s2':(a*1.2*pf,3*sg,r*rl*sg,0,-S2*k*u,0),'hd':(a*1.5*pf,5*sg,r*1.4*rl*sg,0,-S3*k*u,0),**{n:(0,0,(4+4*i)*rl*u*sg,0,np.linalg.norm(R.T[n]-L[n])*.55*u,0) for i,n in enumerate(tl)},**{n:tuple(x*u for x in v) for n,v in exd.items()}};d=-h-.3 if F else 0;ax=.25*(S2+S3*.6)*k if F else min((S2+S3*.6)*k*.5,yl*.75-S1*k);Ad=lambda x,y,z,u=1.:{n:(*v,0,-ax*u,0) for n,v in A(x,y,z).items()}
        death=dkz([(.12,{**ex_(.8),'hips':(-7,5*sg,3*sg,0,.03 if F else 0,-.06),**sp(-9,3*sg,3*sg),**A(-8,-10*side,side*16)}),(.34,{'hips':(4,4*sg,2*sg,0,-.05 if F else 0,-.03),**dn(.25,7,2),**Ad(2,4*side,-side*8,.25)}),
         (.66,{'hips':(9*bt,8*sg,4*bt*rl*sg,0,d*.8,.02),**dn(.88,11,4),**Ad(4,6*side,-side*18,.88)}),(.78,{'hips':(11*bt,9*sg,5*bt*rl*sg,0,d,.03),**dn(1.,13,5),**Ad(4,6*side,-side*22)}),(.92,{'hips':(10*bt,9*sg,5*bt*rl*sg,0,d,.03),**dn(.94,11,5),**Ad(4,6*side,-side*20)}),(1.12,{'hips':(12*bt,10*sg,5*bt*rl*sg,0,d,.03),**dn(1.03,14,6),**Ad(4,6*side,-side*24)}),(1.6,{'hips':(12*bt,10*sg,5*bt*rl*sg,0,d,.03),**dn(1.05,15,6),**Ad(4,6*side,-side*25)})],hold=True)
    c.CL=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',death,1.6,False)];return c
def make(folder,out,kind='F',hy=.42,bend=1.,side=.6,twist=8.,fall='top',seed=1,reach=1.,sag=.66,droop=0,pit=1.,rl=1.,SAT=1.3,CON=1.35,GAIN=1.1,CR=1.,tri=12000,ex='',**hk):
    T0=time.time();a=None;exl={};exd={}
    if ex:   # 더듬이·도끼처럼 가는 것은 그림에서 지우고 깎은 뒤 따로 달아 준다
        from quad import carve
        raw=[hull.art(folder,q,0) for q in ('walk_down4','walk_side6','walk_up4')]
        if ex=='limb':
            for b in LIMB[folder.split('/')[-1]]['side']:raw[1][0][b[1]:b[3],b[0]:b[2]]=False
        for b in (LIMB[folder.split('/')[-1]]['front'] if ex=='limb' else MASK.get(ex,())):raw[0][0][b[1]:b[3],b[0]:b[2]]=False;raw[2][0][b[1]:b[3],512-b[2]:512-b[0]]=False
        c_=CUT.get(ex,{});q=iter([carve(r,c_.get('low',(None,)*3)[i],c_.get('top',(None,)*3)[i]) for i,r in enumerate(raw)]);old=hull.art;hull.art=lambda *z:next(q)
        try:h=Hull(folder,**hk)
        finally:hull.art=old
        h.raw=raw
    else:h=Hull(folder,**hk)
    P,N,F,im,uv=h.build(tri=tri)
    if ex:h.top=P;h.folder=folder;a,Bx,exl,exd=EX[ex](h);nb=len(P);AP,AN,AF=np.vstack(a.P),np.vstack(a.N),np.vstack(a.F)
    y0=min(P[:,1].min(),AP[:,1].min()) if a else P[:,1].min();dy=0.
    if kind=='P':dy=-y0;P=P+V(0,dy,0)   # 앉은 몸은 바닥에 붙인다(원화는 살짝 떠 있다)
    else:dy=np.clip(y0,.07,.13)-y0;P=P+V(0,dy,0)   # 떠 있는 몸은 흔들려도 바닥에 닿지 않고, 2D 보다 높이 뜨지도 않게
    R,ws,H=rig(P,kind,hy,side,ex=='drill')
    if a:
        for n,p,q,pa in Bx:R.add(n,p+V(0,dy,0),q+V(0,dy,0),pa)
        ai,au=a.pack(im.shape[1],256);k=im.shape[0]/(im.shape[0]+256);uv=np.vstack([uv*V(1,k,0)[:2],au*V(1,1-k,0)[:2]+V(0,k,0)[:2]]);im=np.vstack([im,ai]);P=np.vstack([P,AP+V(0,dy,0)]);N=np.vstack([N,AN]);F=np.vstack([F,AF+nb]);ws+=a.W;H=float(P[:,1].max())
    lim=99.;q=[p[1] for p,w in zip(P,ws) if w.get('aL',0)+w.get('aR',0)>.5];yl=float(np.percentile(q,8)) if q else .3
    if kind=='F':m=P[:nb if a else None];q=m[m[:,1]<hy*H];q=q if len(q)>9 else m;lim=float(np.degrees(.8*hy*H/3/max(.05,np.percentile(np.hypot(q[:,0]-np.median(q[:,0]),q[:,2]-np.median(q[:,2])),95))))
    class M:parts=[{'P':P[:,None],'UV':uv,'W':[[w] for w in ws],'tag':'body'}]
    c=clips(R,H,kind,bend,side,twist,fall,seed,reach,sag,droop,exl,exd,getattr(h,'ext',{}),pit,lim,yl,rl,getattr(h,'exk',{}),getattr(h,'exi',{}),getattr(h,'exr',{}));c.ground(M,lo=-.012,clips=('Idle','Walk','Attack','Hit','Death'));res={}
    g0=c.gnd
    for n,f,d,lp in c.CL:
        c.gnd=(*g0[:2],.032 if kind=='F' and lp else g0[2],*g0[3:])   # 떠 있는 몸은 쉴 때와 걸을 때 바닥에서 떨어져 있다
        c.bake(n,f,d,lp);Ps,Ws=c.LOG[n];c.LIFT[n]=c._lift(n,Ps,Ws,lp);res[n]=c.bake(n,f,d,lp)
    Image.fromarray(im).save(out+'.png');print(os.path.basename(out),write_glb(out+'.glb',R,M,P,N,F,tone(im,SAT,CON,GAIN,CR),res),'높이',round(H,2),'앞',P[:,2].max().round(2),round(time.time()-T0,1),'초')
if __name__=='__main__':
    k={};[k.__setitem__(a.split('=')[0],eval(a.split('=')[1],{}) if a.split('=')[1][0] in '(-.0123456789' else a.split('=')[1]) for a in sys.argv[3:]];make(sys.argv[1],sys.argv[2],**k)
