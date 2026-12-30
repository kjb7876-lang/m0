"""빗속 횡단보도의 기억 잔향(relief159): 비에 젖은 신호등 머리, 어깨에 엉킨 전선, 검은 빗줄기 몸, 몸을 휘감은 횡단보도 흰 띠, 꼬인 전선 끝의 갈고리 두 팔. 두 갈고리를 벌렸다가 걸어 끌어당긴다. 쓰러지면 띠가 풀리고 신호등이 옆으로 넘어진다."""
from core import *
from anim import *
from ghost import *
from bake import fbm,mixc,field,finish,noise3
HB=V(0,1.530,.035);HH=V(.150,.308,.136)
LY=(1.722,1.530,1.336);LZ=HB[2]+HH[2]
TL_=[V(.02,.600,.05),V(.075,.460,.07),V(-.050,.320,.04),V(.055,.190,.02),V(-.03,.070,.04)]
def skeleton():
    human(hip=.84,spine=.94,chest=1.04,neck=1.200,head=1.250,sx=.185,sy=1.130,sz=.0,el=(.375,.900,.040),wr=(.470,.640,.170),tx=.05,ty=.78,kn=(.06,.58,.06),an=(.06,.40,-.02),toe=.10,palm=.150)
    ring3(10,.880,.185,.170,.80,out=-.05)
    for c in CH:c[3]['lay']=1
    chain('tl','hips',TL_,'free',K=110.,C=9.,g=.02,floor=.04,lay=1)
    for i,(b,d,L) in enumerate(RB_):
        b=V(*b);d=nz(V(*d));chain(f'rb{i}_','chest' if b[1]>.95 else 'hips',[b,b+d*L*.34+V(0,.01,0),b+d*L*.68,b+d*L+V(0,-.03,0)],'free',K=56.,C=8.,g=.16,floor=.045)
RB_=[((-.20,1.00,-.10),(-.72,-.45,-.45),.46),((-.20,.72,-.12),(-.70,-.50,-.45),.44),((.16,1.10,-.18),(.45,-.05,-.90),.52)]
G=Grid((-.36,.40,-.34),(.36,1.36,.36),.0062);H=Grid((-.20,1.18,-.16),(.20,1.88,.32),.0050)
AG={n:Grid((min(.12*s,.66*s),.40,-.10),(max(.12*s,.66*s),1.20,.44),.0052) for n,s in(('L',1),('R',-1))}
def shape():
    g=G;h=H
    # 신호등: 각진 통, 테, 눈썹 달린 등 셋
    I3=np.eye(3);h.slab('box',HB,I3,HH,.010);h.slab('box',HB+V(0,HH[1]-.004,0),I3,(HH[0]+.012,.014,HH[2]+.012),.004);h.slab('box',HB-V(0,HH[1]-.010,0),I3,(HH[0]+.006,.012,HH[2]+.006),.004)
    h.slab('box',(0,HB[1]-.005,LZ+.004),I3,(HH[0]-.016,HH[1]-.030,.02),.004,cut=True)
    for s in(1,-1):h.slab('box',(s*(HH[0]+.004),HB[1],-.02),I3,(.010,HH[1]-.05,.016),.003)
    for i,y in enumerate(LY):
        a=V(0,y,LZ-.030);h.cyl('box',a,a+V(0,0,.032),.100,rd=.004,hollow=.016)
        # 챙: 위쪽 반만 남은 둥근 통, 끝이 비스듬히 잘림
        def vis(x,Y,z,y=y):
            r=np.hypot(x,Y-y);d=np.abs(r-.100)-.0070;z0=LZ-.02;l=np.clip(.62+.62*(Y-y)/.10,0,1);return np.maximum(np.maximum(d,z0-z),z-(LZ+.005+.115*l))
        h.add('vis',V(-.112,y-.112,LZ-.03),V(.112,y+.112,LZ+.125),vis,.002)
        h.cone('lens',a+V(0,0,-.010),a+V(0,0,-.009),.092,.092,.001,(1,1,.34))
    x_,y_,z_=np.meshgrid(*h.ax,indexing='ij',sparse=True);h.F['box']=h.F['box']+.0022*np.sin(x_*31+y_*17+1)*np.sin(y_*23-z_*29)*np.sin(z_*27+x_*13+2)   # 찌그러진 자국(너른 평면이 면 줄이기에서 뒤집히지 않게도 한다)
    h.cyl('box',(0,1.235,-.01),(0,1.165,-.01),.052,rd=.004);h.F['all']=np.min([h.F[k] for k in('box','vis','lens')],0)
    # 속몸
    g.cone('core',(0,1.15,-.02),(0,.88,-.02),.130,.125,.05,(1.15,1,1));g.cone('core',(0,.88,-.02),(0,.70,-.01),.118,.022,.05,(1.06,1,1));g.cone('core',(-.16,1.125,-.01),(.16,1.125,-.01),.060,.060,.05)
    # 어깨에 엉킨 전선: 고리마다 크기와 기울기가 다르다
    r=np.random.default_rng(5)
    for i in range(20):
        sd=1 if i%2 else -1;c=V(sd*r.uniform(.07,.20),r.uniform(1.03,1.22),r.uniform(-.13,.05));rx,ry=r.uniform(.11,.18),r.uniform(.07,.13);tl=r.uniform(-.9,.9);yw=r.uniform(-.7,.7);M=E_(np.degrees(tl)*.6+60*(i%3==0),np.degrees(yw),r.uniform(-30,30));n=11;P=[c+M@V(np.sin(v)*rx,np.cos(v)*ry,.045*np.sin(2*v+i)) for v in np.linspace(0,2*np.pi*r.uniform(.72,1.),n)];g.tube('cab',P,[r.uniform(.012,.019)]*n,.002,m=2)
    for s in(1,-1):   # 통에서 어깨로 늘어진 굵은 줄
        for k in range(3):a=V(s*(.10+.02*k),1.33-.05*k,-.06+.05*k);b=V(s*(.19+.03*k),1.10-.02*k,-.03+.03*k);g.tube('cab',[a,a+V(s*.10,.01,-.02),b+V(s*.05,.07,0),b,V(s*.10,.98,.10-.05*k)],[.014]*5,.003,m=5)
    g.F['all']=np.min([g.F[k] for k in g.F],0)
    # 두 팔: 꼬인 전선 두 가닥, 매듭, 갈고리
    for n,s in(('L',1),('R',-1)):
        ar=AG[n];a,e,w=(J[k+n][1] for k in('ua','fa','ha'));d=nz(w-e);z=nz(V(0,0,1.)-d*d[2])
        for bn,p0,p1,r0,r1 in(('ua',a,e,.026,.021),('fa',e,w,.021,.018)):
            u=nz(p1-p0);x=nz(np.cross(u,V(0,0,1.)));y=np.cross(u,x);L=np.linalg.norm(p1-p0);N=9
            for q in(0,np.pi*2/3,np.pi*4/3):P=[p0+u*L*t+(x*np.cos(q+t*7.5)+y*np.sin(q+t*7.5))*(r0+(r1-r0)*t)*.78 for t in np.linspace(-.03,1.03,N)];ar.tube(bn,P,[(r0+(r1-r0)*t)*.80 for t in np.linspace(0,1,N)],.002,m=2)
        for bn,c,u,R in(('fa',e,nz(w-a),.027),('fa',e*.45+w*.55,d,.024),('ha',w,d,.024),('ha',w+d*.035,d,.022)):
            for k in(-1,0,1):ar.cyl(bn,c+u*(k*.011-.005),c+u*(k*.011+.005),R*1.15,rd=.004,sm=.002)
        ar.tube('ha',[w-d*.01,w+d*.06,w+d*.125+V(0,0,-.01),w+d*.190+z*.018,w+d*.205+z*.070,w+d*.160+z*.112,w+d*.105+z*.118],[.021,.023,.025,.024,.020,.013,.004],.003,m=5)
        ar.F['arm']=np.min([ar.F[k] for k in('ua','fa','ha')],0);[ar.F.__setitem__(k+n,ar.F.pop(k)) for k in('ua','fa','ha')]
    p=lambda k,t,b,kind,gg=g,**z:part(gg,[k],t,b,kind,id=k,**{**dict(ao='all'),**z})
    bd=lambda P:wbody(P,.05,tuple(ARM)+('head','neck','thL','thR','siL','siR','ftL','ftR'))
    p('core',300,bd,'inner',den=.3);p('box',1300,'head','box',h,hard=36,den=1.2);p('vis',620,'head','box',h,hard=36,den=1.1);p('lens',300,'head','lens',h,den=2.6);p('cab',3900,bd,'wire',den=.8)
    for n in 'LR':
        for k,t in(('ua',420),('fa',520),('ha',420)):p(k+n,t,k+n,'rust',AG[n],ao='arm',den=.9)
    zz=nz(V(-.25,0,-.95))
    body=[(1.20,.135,.120),(1.10,.225,.190),(.95,.225,.205),(.75,.195,.185),(.5,.150,.150),(.25,.095,.100)]
    # 빗줄기 몸: 길고 가는 갈래로 찢긴 검은 겹
    def tier(y0,y1,e,nu,nv,sd,am,per,W,lean):
        tt=teeth(nu,sd,am,per);Y=[-b[0] for b in body]
        def f(a,t,i):
            y=y0-(y0-y1)*tt[i]*t;rx=np.interp(-y,Y,[b[1]+e for b in body]);rz=np.interp(-y,Y,[b[2]+e for b in body]);s=np.sin(a*9+sd+3*t);sn,cs=np.sin(a),np.cos(a);o=nz(V(sn/rx,.18,cs/rz));q=1-.10*t*(i%2);return V(sn*rx*q,y,cs*rz*q-.01)+V(o[0],0,o[2])*.016*s*np.clip(t*2,.2,1)+zz*lean*t*t*(1+.3*s),o
        cloth(f,nu,nv,W,sd,'rainy',1.,.007)
    rs=lambda P:rw(P,skip=('head',)+tuple(ARM),up=.36)
    tier(.86,.36,-.010,38,7,41,.42,4,rs,.08);tier(1.02,.52,.012,38,6,42,.42,3,rs,.09);tier(1.20,.78,.030,36,6,43,.38,3,bd,.05)
    # 횡단보도 흰 띠: 몸을 비스듬히 감고 끝이 풀려 나부낀다
    def wrap(y0,a0,sp,dy,wd,sd,rbi,ex=.050):
        n=15;C=[];O=[];Y=[-b[0] for b in body]
        for t in np.linspace(0,1,n):a=a0+sp*t;y=y0-dy*t+.012*np.sin(t*9+sd);rx=np.interp(-y,Y,[b[1]+ex for b in body]);rz=np.interp(-y,Y,[b[2]+ex for b in body]);C.append(V(np.sin(a)*rx,y,np.cos(a)*rz-.01));O.append(nz(V(np.sin(a),.25,np.cos(a))))
        leaf(C,wd*np.clip(np.linspace(.45,1.6,n),0,1),np.array(O),lambda t:{'chest':1.},'zebra',sd,fold=.10,th=.007,nu=1,jag=.10,den=1.1);q=PARTS[-1];q['W']=(rs if y0<1.0 else lambda P:top4(bd(P)*np.clip((P[:,1]-.80)/.2,0,1)[:,None]+rs(P)*(1-np.clip((P[:,1]-.80)/.2,0,1))[:,None]))(q['P'])
    wrap(1.085,1.15,-4.0,.20,.052,61,0);wrap(.800,1.35,-4.1,.24,.060,62,1)
    for i,(b,dd,L) in enumerate(RB_):   # 풀린 끝
        b=V(*b);dd=nz(V(*dd));n=9;t=np.linspace(0,1,n);sd=nz(np.cross(dd,V(0,1,0)));CC=[b-dd*.07*(1-x)+dd*L*x+V(0,.010+.045*np.sin(x*6.2+i*1.7)*x-.04*x*x,0)+sd*.045*np.sin(x*5+i)*x for x in t];NN=[nz(V(0,1,0)*np.cos(x*2.6+i)+sd*np.sin(x*2.6+i)) for x in t]
        def B(t,i=i):x=t*3;return {f'rb{i}_0':np.clip(1.5-x,0,1),f'rb{i}_1':np.clip(min(x-.5,2.5-x),0,1),f'rb{i}_2':np.clip(x-1.5,0,1)}
        leaf(CC,(.056,.060,.046)[i]*np.array([1.,1.,1.,.98,.95,.86,.70,.44,.05]),np.array(NN),B,'zebra',70+i,fold=.12,th=.007,nu=1,jag=.14,den=1.)
    n=17;t=np.linspace(0,1,n);K_=np.array(TL_);CC=[cr(K_,x*4) for x in t];NN=[nz(V(np.sin(x*4.6+.2),.15,np.cos(x*4.6+.2))) for x in t]
    def B(t):x=np.clip(t*4,0,4)-.5;j=int(np.clip(np.floor(x),0,2));f=np.clip(x-j,0,1);return {f'tl{j}':1-f,f'tl{j+1}':f}
    leaf(CC,.062*np.interp(t,[0,.12,.6,.85,1],[.6,1,.95,.55,.05]),np.array(NN),B,'zebra',80,fold=.10,th=.007,nu=1,jag=.10,den=1.1)
    # 어깨에 걸린 흰 표지 조각과 매달린 관
    leaf([V(-.13,1.235,.12),V(-.175,1.20,.10),V(-.205,1.145,.095),V(-.215,1.075,.10)],[.030,.034,.034,.030],V(-.55,.3,.8),lambda t:{'chest':1.},'zebra',90,fold=.1,th=.007,nu=1,jag=.12,den=1.2)
ARM=[k+n for k in('ua','fa','ha') for n in 'LR']
def man(X,Y):
    """걷는 사람 표지: 0 아래면 사람 안"""
    s=lambda a,b,r:seg(np.stack([X,Y],1),V(*a),V(*b))-r
    return np.minimum.reduce([np.hypot(X-.002,Y-.047)-.0115,s((.0,.026),(-.002,-.006),.0098),s((-.002,-.006),(.018,-.030),.0068),s((.018,-.030),(.020,-.052),.0062),s((-.002,-.006),(-.016,-.030),.0068),s((-.016,-.030),(-.030,-.050),.0062),s((.0,.026),(.022,.006),.0055),s((.0,.026),(-.022,.004),.0055)])
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);sd=p.get('seed',0)
    if 'half' in p:
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,5,2),fbm(q,16,1),fbm(q,58,4);inn=np.where(I>=p['half'],.80 if k=='zebra' else .40,1.)[:,None]
        if k=='zebra':   # 벗겨진 노면 칠
            c=mixc(np.tile(V(214,208,196),(m,1)),(158,150,140),np.clip(.18+f1*.9,0,1)*.6);w=np.clip((f0*1.1+f1*.9+.35*f2-.30)/.10,0,1);c=mixc(c,(72,68,66),w*.85);c=mixc(c,(60,54,50),np.clip((np.abs(u)-.90)/.08,0,1)*.6);return c*(.92+.22*np.clip(n@V(-.45,.6,.6),-.6,1))[:,None]*inn
        c=mixc(np.tile(V(78,77,77),(m,1)),(36,35,37),np.clip(.35+f0*.6+.3*f1,0,1)*.65);a=(u+1)*np.pi;s=np.sin(a*20+3*np.sin(t*2+a*2)+1.2*f0);c=c*(1+.36*s)[:,None]*(.62+.5*np.clip(t*1.3,0,1))[:,None];r=np.abs(((a*7.6+.15*np.sin(t*7+a*9))%1)-.5);c=mixc(c,(168,174,178),np.clip(1-r/.045,0,1)*np.clip(np.sin(t*17+np.floor(a*7.6)*2.4)*1.4-.2,0,1)*.75);return c*inn
    if k in('rust','wire') and p['id'][-1] in'LR':g=p['g']
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,16,1),fbm(Q,56,4);x,y,z=q.T
    if k=='lens':
        i=np.argmin([abs(y-v) for v in LY],0);Y=y-np.array(LY)[i];X=x;r=np.hypot(X,Y);c=mixc(np.tile(V(52,54,54),(m,1)),(24,25,27),np.clip(.3+f1+.4*np.cos(X*260)*np.cos(Y*260),0,1)*.6);c=mixc(c,(150,154,150),np.exp(-(np.hypot(X+.026,Y-.030)/.016)**2)*.5)
        gl=mixc(np.tile(V(34,176,48),(m,1)),(74,236,78),np.exp(-(r/.062)**2));d=man(X*.76,Y*.76+.002);gl=mixc(gl,(150,255,120),np.exp(-(np.maximum(d,0)/.007)**2)*.7);gl=mixc(gl,(255,255,226),np.clip((.0015-d)/.002,0,1));gl=mixc(gl,(20,110,30),np.clip((r-.086)/.006,0,1));return np.where((i==2)[:,None],np.minimum(gl*1.16,255),c*.8)
    if k=='box':
        c=mixc(np.tile(V(98,92,84),(m,1)),(50,46,44),np.clip(.35+f0*.8+.3*f1,0,1)*.65);dr=np.clip(noise3(Q*V(1.,.10,1.),62,5)*.9-.15,0,1);c=mixc(c,(136,84,48),np.clip(f0*1.2+f1*.9-.25+.5*dr,0,1)*.62);c=mixc(c,(38,30,27),dr*.35);c=mixc(c,(190,176,154),np.clip(cv*1.4+.15*f2-.02,0,1)*.6);top=np.clip((N[:,1]-.6)/.3,0,1);c=mixc(c,(178,172,162),top*np.clip(.5+f1,0,1)*(.12 if p['id']=='vis' else .45));c=mixc(c,(16,14,14),np.clip(ao*1.3-.25,0,1)*.8)
        if p['id']=='vis':c=mixc(c*.70,(112,62,36),np.clip(.35+f0+f1*.6,0,1)*.6)   # 챙은 녹슨 어두운 쇠
        gg=np.exp(-(np.hypot(x,(y-LY[2])*.80)/.118)**2)*np.clip((z-LZ+.03)/.03,0,1);out=np.clip((n[:,0]*x+n[:,1]*(y-LY[2]))/np.maximum(np.hypot(x,y-LY[2]),1e-3)*2,0,1);c=mixc(c,(84,232,84),np.clip(gg*.80,0,.8)*(1-.55*out*(p['id']=='vis')));return finish(c,N,n,ao*.8,cv,cw,1.1)
    if k=='rust':
        s=np.sin(Q[:,1]*230+3*f0);c=mixc(np.tile(V(74,59,49),(m,1)),(32,27,25),np.clip(.32+f1*.8+.12*s,0,1)*.65);c=mixc(c,(132,108,86),np.clip(cv*1.4+.1*f2,0,1)*.55);c=mixc(c,(22,18,17),np.clip(ao*1.2-.3,0,1)*.7);return finish(c,N,n,ao*.8,cv,cw,1.1)
    if k=='wire':
        c=mixc(np.tile(V(92,88,84),(m,1)),(44,42,42),np.clip(.32+f1*.8,0,1)*.6);c=mixc(c,(126,88,58),np.clip(f0*1.5-.2,0,1)*.45);c=mixc(c,(176,170,160),np.clip(cv*1.2,0,1)*.45);c=mixc(c,(12,12,13),np.clip(ao*1.3-.25,0,1)*.85);return finish(c,N,n,ao,cv,cw,1.1)
    c=np.tile(V(26,26,28),(m,1));return finish(c,N,n,ao*.5,cv*.3,cw,1.)
# ── 동작. hd = 신호등이 떨어져 눕는 자리(세상)와 몫
L0=dict(fL=(0,0,.0,0,0),fR=(0,0,.0,0,0))
ST=dict(L0,hip=(0,.075,0),hipR=(5,-4,0),spine=(4,-2,0),chest=(5,-2,0),neck=(2,0,0),head=(-4,4,9),aL=(.335,-.440,.330),aR=(-.36,-.50,.22),poL=(.9,-.1,-.5),poR=(-.9,-.1,-.5),hL=(0,0,0),hR=(0,0,0),shL=(0,0,.0),shR=(0,0,0),kn=.1,hd=(0,0,0,0),hr=(0,0))
def tick(p,a,w=.02):
    """신호가 바뀌듯 딱 꺾이는 움직임"""
    return 1/(1+np.exp(-((p-a)%1)/w*1.))*np.exp(-(((p-a)%1)/.16)**2) if (p-a)%1<.6 else 0.
def idle(t):
    p=t/3.2;k=tick(p,.30)-.8*tick(p,.62);return plus(ST,hip=(.016*S_(p,.1),.028*S_(p),.010*S_(2*p)),hipR=(2*S_(p,-.1),3*S_(p,.2),2.5*S_(p,.05)),spine=(1.5*S_(p,-.15),0,-1.5*S_(p)),chest=(1.5*S_(p,-.2),2*S_(p,.1),0),head=(1.5*S_(p,-.3),4*S_(p,-.1)+8*k,2*S_(p,-.15)-9*k),aL=(.016*S_(p,.3),.020*S_(p,-.2),.040*S_(p,-.1)),aR=(-.016*S_(p,.1),.020*S_(p,.25),.045*S_(p,.35)))
WT=1.20
def walk(t):
    p=t/WT;return plus(ST,hip=(.020*S_(p),.026*S_(2*p),.03),hipR=(16+3*S_(2*p,-.1),5*S_(p,.02),5*S_(p)),spine=(5+2*S_(2*p,-.15),-3*S_(p),-3*S_(p)),chest=(5+2*S_(2*p,-.2),-3*S_(p,-.05),0),head=(-15-3*S_(2*p,-.28),3*S_(p,-.1),5*S_(p,-.2)),aL=(.02,.03+.020*S_(2*p,-.2),-.02+.10*S_(p,-.1)),aR=(-.02,.03+.020*S_(2*p,.2),-.02-.10*S_(p,-.1)))
AT=track([(0,dict(ST,set=0,gL=0,gR=0,wL=(.42,.70,.45),wR=(-.44,.70,.35))),
 # 두 갈고리를 활짝 벌려 들고 신호등을 젖힌다
 (.13,dict(hip=(-.01,.060,-.08),hipR=(-6,-10,0),spine=(-3,-4,0),chest=(-5,-5,0),head=(-4,12,4),gL=.5,wL=(.62,1.10,.24),gR=.5,wR=(-.62,1.16,.10))),
 (.27,dict(hip=(-.02,.120,-.18),hipR=(-14,-16,3),spine=(-8,-6,0),chest=(-12,-8,-2),neck=(-3,0,0),head=(-3,20,-6),gL=1,wL=(.72,1.46,.02),gR=1,wR=(-.66,1.58,-.16))),
 (.40,dict(hip=(-.02,.135,-.21),hipR=(-17,-18,3),chest=(-15,-9,-2),head=(-1,23,-9),wL=(.74,1.50,-.02),wR=(-.67,1.64,-.21))),
 (.455,dict(hip=(0,.0,.10),hipR=(18,-6,0),spine=(9,0,0),chest=(10,0,0),head=(-4,8,0),wL=(.52,1.18,.80),wR=(-.52,1.26,.74))),
 # 양쪽에서 감아 걸고
 (.50,dict(hip=(0,-.13,.42),hipR=(20,-12,0),spine=(7,-6,0),chest=(8,-8,0),neck=(2,0,0),head=(-20,-4,-7),wL=(.20,.80,1.44),wR=(-.16,.86,1.46),shL=(0,.0,.09),shR=(0,0,.10))),
 (.56,dict(hip=(0,-.14,.43),hipR=(24,-10,0),chest=(10,-6,0),head=(-22,-2,-5),wL=(.06,.74,1.40),wR=(-.05,.78,1.42))),
 # 끌어당긴다
 (.68,dict(hip=(0,-.05,.10),hipR=(12,-6,0),spine=(4,-3,0),chest=(4,-4,0),head=(-10,8,-6),wL=(.13,.72,.82),wR=(-.13,.78,.84),gL=1,gR=1)),
 (.70,dict(set=0)),(.85,dict(set=.6,hip=(0,.05,.0),hipR=(6,-4,0),spine=(4,-2,0),chest=(5,-2,0),neck=(3,0,0),head=(-6,5,4),gL=.3,gR=.3,wL=(.40,.76,.50),wR=(-.42,.76,.42),shL=ST['shL'],shR=ST['shR'])),(.93,dict(set=1.)),(1.,dict(ST,set=1.,gL=0,gR=0,wL=(.42,.70,.45),wR=(-.44,.70,.35)))],1.)
HT=track([(0,ST),(.05,dict(hip=(.015,.040,-.130),hipR=(-13,6,4),spine=(-6,4,2),chest=(-8,8,3),neck=(-4,0,0),head=(-13,-14,-16),aL=(.44,-.22,.30),aR=(-.46,-.26,.22))),(.14,dict(hip=(0,-.010,-.090),hipR=(11,-8,-2),spine=(9,-2,0),chest=(11,-4,0),head=(7,14,20),aL=(.30,-.46,.36),aR=(-.32,-.50,.28))),(.27,dict(hip=(0,.022,-.035),chest=(7,-3,0),head=(-8,7,2))),(.44,ST)],.44)
HD=.150
def death():
    return track([(0,dict(ST,limp=0,gL=0,gR=0)),(.10,dict(hip=(.01,.080,-.110),hipR=(-13,8,4),spine=(-7,4,2),chest=(-9,8,3),neck=(-4,0,0),head=(-13,-12,-14),aL=(.50,-.08,.30),aR=(-.50,-.12,.22),limp=0,gL=0,gR=0,wL=(.58,.95,.30),wR=(-.56,.95,.20),hd=(0,1.50,-.10,0),hr=(-14,-10))),
     (.32,dict(hip=(0,-.110,-.02),hipR=(10,2,2),spine=(10,0,0),chest=(12,0,2),neck=(6,0,0),head=(8,6,14),gL=.6,gR=.6,wL=(.52,.50,.52),wR=(-.52,.50,.44),limp=.55,hd=(.06,1.22,.16,0),hr=(8,20))),
     (.50,dict(hip=(0,-.365,.02),hipR=(28,0,3),spine=(13,0,0),chest=(15,0,2),limp=.95,gL=1,gR=1,wL=(.50,.16,.74),wR=(-.52,.16,.62),hd=(.16,.60,.34,1),hr=(6,58))),
     (.61,dict(hip=(0,-.520,.03),hipR=(40,0,4),limp=1.,hd=(.20,HD,.44,1),hr=(2,92))),(.69,dict(hd=(.215,HD+.045,.47,1),hr=(1,84))),(.76,dict(hip=(0,-.560,.05),hipR=(50,0,4),wL=(.50,.075,.90),wR=(-.52,.075,.78),hd=(.22,HD,.49,1),hr=(0,91))),
     (.95,dict(hip=(0,-.580,.06),hipR=(58,0,4),spine=(9,0,0),chest=(9,0,2),limp=1.,hd=(.22,HD,.50,1),hr=(0,90))),(1.6,dict(hipR=(61,0,4),wL=(.50,.070,.92),wR=(-.52,.070,.80),limp=1.))],1.6)
def clips():
    OPT.update(sole=((0,0),),leg=.02,floor=.035,vmax=3.5)
    def post(G,T,q):
        hd=np.asarray(q.get('hd',(0,0,0,0)),float);w=np.clip(hd[3],0,1)
        if w>0:r=np.asarray(q['hr'],float);R=E_(r[0],0,r[1]);c=T['head']+G['head']@(HB-RP['head']);c=c*(1-w)+hd[:3]*w;G['head']=half(G['head'],R,w);T['head']=c-G['head']@(HB-RP['head'])
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',death(),1.6,False,60)]
TONE=(.85,1.12)
