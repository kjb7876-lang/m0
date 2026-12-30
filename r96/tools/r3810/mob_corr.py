"""기계화 제8단계 자비 교정관(relief175): 흰 마름모 투구, 가지창 관과 붉은 띠, 주름 잡힌 쇠 망토, 왼어깨의 여덟 모 바퀴, 오른팔 끝에 이어진 두 갈래 망치. 바퀴가 한 칸씩 딸깍이다가, 망치를 어깨 뒤로 넘겨 바닥까지 내리찍는다."""
from core import *
from anim import *
from core import _two
from bake import fbm,mixc,field,finish,noise3
HC=V(0,1.590,.125);WC=V(.335,1.500,-.060);WA=nz(V(.80,.10,.52));WR=.150
RB=((-.150,1.785),(-.095,1.800),(.095,1.800),(.150,1.785));WB=((.20,-.055),(-.02,-.15),(-.20,-.06))
def skeleton():
    human(hip=1.00,spine=1.10,chest=1.23,neck=1.470,head=1.520,sx=.215,sy=1.435,sz=-.020,el=(.385,1.165,-.050),wr=(.490,.930,.020),tx=.115,ty=.965,kn=(.180,.530,.045),an=(.225,.120,-.030),toe=.200,palm=.060,fingers=False);weapon()
    J['wh']=('chest',WC.copy())
    for i,(x,y) in enumerate(RB):chain(f'rb{i}_','head',[(x,y,.030),(x*1.04,y-.085,.020),(x*1.06,y-.170,.010)],'free',K=150.,C=12.,g=.7)
    for i,(z,y) in enumerate(((.095,-.115),(-.005,-.150),(-.105,-.115))):b=WC+V(.02,y,z);chain(f'wb{i}_','chest',[b,b+V(.01,-.085,0),b+V(.015,-.170,0)],'free',K=140.,C=12.,g=.8)
    ring(8,1.055,.150,.130,.62,(.035,.070),K=60.,C=6.5,g=.55)
    for n,s in (('L',1),('R',-1)):J['ta'+n]=('hips',V(s*.135,1.030,.020))
G=Grid((-.56,-.01,-.34),(.56,1.62,.38),.0062);H=Grid((-.22,1.44,-.12),(.22,1.98,.28),.0044);K=Grid((-.12,-.66,-.25),(.12,.12,.25),.0048);WG=Grid((.13,1.29,-.28),(.54,1.71,.16),.0048)
KT=((.105,.012),(.040,.079),(-.020,.066),(-.160,.004))   # 투구 테두리: (높이, 반폭)
def kite(x,y,z):
    X,Y,Z_=np.abs(x-HC[0]),y-HC[1],z-HC[2]+.0;w=np.interp(Y,[-.160,-.020,.040,.105],[.004,.066,.079,.012]);f=.086-.62*X-.42*np.maximum(Y-.030,0)-.10*np.maximum(.030-Y,0);return np.maximum(np.maximum((X-w)*.82,(Z_-f)*.80),np.maximum(-.035-Z_-.05*Y,np.abs(Y+.0275)-.1330))
def pl(f,nu,nv,W,sd,a0,a1,kind='mant',th=.011,den=1.):
    """주름 잡힌 쇠 망토 한 층: f(각, 길이, 줄 번호) -> 자리, 바깥"""
    A=[];O=[];uv=[];uw=[]
    for side in (1,-1):
        for it in range(nv+1):
            for i in range(nu+1):a=a0+(a1-a0)*i/nu;t=it/nv;p_,o=f(a,t,i);e=0 if i in(0,nu) or it==nv else 1;A.append(p_+(o*th*max(e,.25) if side>0 else 0));O.append(o);uv.append((i/2,t));uw.append((i*.04,t*.28))
    A=np.array(A,float);_two(A,nv+1,nu+1,W(A),np.array(uv,float),np.array(uw),kind,sd,den,np.array(O))
def shape():
    g=G;h=H;q=K;w_=WG;Z=(0,0,1)
    # 투구: 앞으로 접힌 흰 마름모, 세로 틈 셋
    h.add('kite',HC-V(.09,.17,.05),HC+V(.09,.12,.10),kite,.002)
    for x,y0,y1 in ((0,-.070,.0),(-.024,-.056,.006),(.024,-.056,.006)):h.slab('kite',HC+V(x,(y0+y1)/2,.075),np.eye(3),(.0062,(y1-y0)/2,.030),.003,cut=True)
    h.cyl('helm',(0,1.45,.015),(0,1.710,.020),.074,.066,rd=.012,n=8);h.cone('helm',(0,1.53,.055),(0,1.65,.055),.060,.060,.02)
    for y in (1.685,1.725):h.cyl('helm',(0,y-.010,.022),(0,y+.010,.022),.078,rd=.004,n=8)
    h.cyl('helm',(0,1.715,.022),(0,1.785,.024),.050,.040,rd=.006,n=8);h.slab('helm',(0,1.785,.062),np.eye(3),(.024,.040,.010),.006,(.4,0))
    A=np.linspace(-1,1,13);P=[V(x*.160,1.825-.042*x*x,.030) for x in A];h.tube('helm',P,[.0135]*13,.003,m=3)
    for x,l in ((0,.085),(-.085,.055),(.085,.055),(-.152,.050),(.152,.050)):y=1.825-.042*(x/.16)**2;h.cyl('helm',(x,y-.02,.030),(x,y+l*.45,.030),.0095,rd=.003);h.ball('helm',(x,y+l*.45,.030),.0150,.002);h.cone('helm',(x,y+l*.45,.030),(x,y+l,.030),.0125,.0020,.002)
    h.F['all']=np.minimum(h.F['kite'],h.F['helm'])
    # 몸통: 잘록한 허리에 드러난 관, 넓은 가슴
    g.cone('trunk',(0,1.38,-.025),(0,1.24,.0),.140,.115,.05,(1.30,1,1));g.cone('trunk',(-.17,1.430,-.022),(.17,1.430,-.022),.070,.070,.05);g.cone('trunk',(0,1.24,.0),(0,1.06,0),.112,.112,.04,(1.12,1,1))
    for i in range(5):y=1.245-.034*i;g.lathe('trunk',V(0,y,0),[(-.012,.112),(0,.122-.0015*i),(.012,.112)],sq=(1.13,1.),sm=.004)
    for s in (1,-1):g.tube('trunk',[V(s*.075,1.27,.095),V(s*.092,1.19,.098),V(s*.070,1.10,.112)],[.0165]*3,.004)
    g.lathe('belt',V(0,1.060,0),[(-.030,.150),(-.024,.156),(.024,.156),(.030,.150)],sq=(1.12,.96),sm=.004);g.add('belt',V(-.09,1.0,.12),V(.09,1.12,.19),lambda x,y,z:np.maximum((np.abs(x)*.62+np.abs(y-1.055)-.066)*.8,np.abs(z-.150+.12*np.abs(x))-.024),.003);g.add('belt',V(-.05,1.02,.16),V(.05,1.09,.20),lambda x,y,z:np.maximum((np.abs(x)*.62+np.abs(y-1.055)-.040)*.8,np.abs(z-.176+.12*np.abs(x))-.008),.003)
    g.cone('trunk',(-.05,1.01,0),(.05,1.01,0),.108,.108,.04,(1.1,1,.95))
    for n,s in (('L',1),('R',-1)):
        a,e,w,t,k,c=(J[q_+n][1] for q_ in ('ua','fa','ha','th','si','ft'));T=TOE[n];m=lambda x,y,z:V(s*x,y,z);u=nz(k-t);v=nz(c-k)
        # 옆구리 판 둘
        o=J['ta'+n][1];R=frame((s*-.36,1,-.02),(s*.80,0,.60));g.slab('ta'+n,o+m(.065,-.085,.045),R,(.082,.098,.012),.006,(-.16,0),bow=.32);g.slab('ta'+n,o+m(.045,-.015,.035),R,(.074,.036,.014),.006,(-.10,0),bow=.32)
        # 다리: 여덟 모 넓적다리 통, 둥근 무릎, 각진 정강이받이, 드러난 발목
        g.cone('th'+n,t+V(0,.03,0),k,.082,.056,.03);g.cyl('th'+n,t*.62+k*.38,t*.16+k*.84,.090,.078,n=8,rd=.006,fr=Z);g.cyl('th'+n,t*.22+k*.78,t*.14+k*.86,.086,n=8,rd=.004,fr=Z)
        g.cyl('si'+n,k+m(-.066,0,0),k+m(.066,0,0),.052,rd=.006);g.ball('si'+n,k+V(0,.0,.030),.066,.004,(1,1.12,1));g.cyl('si'+n,k+m(.060,0,0),k+m(.082,0,0),.032,n=6,rd=.003)
        g.add('si'+n,k-.12,k+.12,lambda x,y,z:np.maximum(np.maximum(np.abs(x-k[0])*.80+(z-k[2])*.60-.074,np.abs(y-k[1])*.72+(z-k[2])*.60-.080),-(z-k[2]-.030)),.004)
        g.cyl('si'+n,k*.86+c*.14,k*.56+c*.44,.060,.076,n=8,rd=.006,fr=Z,sq=(1,1.12));g.cyl('si'+n,k*.56+c*.44,k*.12+c*.88,.076,.050,n=8,rd=.006,fr=Z,sq=(1,1.12));g.slab('si'+n,k*.50+c*.50+V(0,0,.072),frame(-v,(0,0,1)),(.022,.125,.014),.005,(-.2,0),ch=.01);g.cyl('si'+n,k*.16+c*.84,k*.08+c*.92,.060,n=8,rd=.004,fr=Z)
        f='ft'+n;g.cyl(f,c+m(-.056,0,0),c+m(.056,0,0),.040,rd=.005);g.cone(f,c+V(0,-.02,-.01),c+V(0,-.055,.0),.044,.050,.02);o=(T-c)*V(1,0,1);
        g.add(f,c-V(.10,.13,.10),T+V(.10,.10,.09),lambda x,y,z:np.maximum(np.maximum(np.abs(x-c[0])-np.interp(z-c[2],[-.07,.05,.13,.205],[.054,.066,.056,.016]),(y-np.interp(z-c[2],[-.07,.0,.08,.235],[.075,.088,.070,.020])+.55*np.maximum(np.abs(x-c[0])-.018,0))*.85),np.maximum(np.abs(z-c[2]-.0685)-.1365,.004-y)),.004)
        for z in (.055,.105,.155):hh=np.interp(z,[.0,.08,.235],[.088,.070,.020]);ww=np.interp(z,[.05,.13,.235],[.064,.054,.010]);g.add(f,V(c[0]-.07,0,c[2]+z-.01),V(c[0]+.07,.10,c[2]+z+.01),lambda x,y,zz:np.maximum(np.maximum(np.abs(x-c[0])-ww-.004,(y-hh-.007+.55*np.maximum(np.abs(x-c[0])-.018,0))*.85),np.maximum(np.abs(zz-c[2]-z)-.008,.004-y)),.002)
        for x in (-.026,.026):g.cyl(f,c+m(x,.045,-.030),c+m(x,-.03,-.046),.0115,rd=.003)
    # 오른팔: 굵은 통판, 마디 진 팔꿈치와 손목. 왼팔은 바퀴가 대신한다
    a,e,w=(J[q_+'R'][1] for q_ in('ua','fa','ha'));d1,d2=nz(e-a),nz(w-e)
    g.cone('uaR',a,e,.066,.054,.02);g.cyl('uaR',a+d1*.085,a+d1*.225,.094,.086,n=8,rd=.007,fr=Z)
    for t in (.095,.215):g.cyl('uaR',a+d1*(t-.012),a+d1*(t+.012),.100-.05*(t-.09),n=8,rd=.004,fr=Z)
    g.cyl('faR',e+V(-.062,0,0),e+V(.062,0,0),.050,rd=.006);g.cyl('faR',e+V(-.080,0,0),e+V(-.055,0,0),.030,n=6,rd=.003);g.cone('faR',e,w,.046,.042,.02)
    for t0,t1,r0,r1 in ((.22,.46,.064,.068),(.50,.66,.058,.056),(.72,.98,.062,.054)):g.cyl('faR',e*(1-t0)+w*t0,e*(1-t1)+w*t1,r0,r1,n=8,rd=.005,fr=Z)
    g.ball('haR',w+d2*.02,.052,.004);g.cyl('haR',w+d2*.03,w+d2*.075,.044,.050,n=8,rd=.005,fr=Z)
    # 두 갈래 자루와 망치: 자루 -y, 머리 길이 = z
    q.ball('wp',V(0,.0,0),.050,.004);q.cyl('wp',(0,.03,0),(0,-.075,0),.044,.036,n=8,rd=.004,fr=(0,0,1))
    for s in (1,-1):
        q.slab('wp',V(0,-.112,s*.040),frame((0,1,-s*.95),(0,s*.95,1)),(.026,.055,.022),.005);q.slab('wp',V(0,-.275,s*.079),np.eye(3),(.024,.145,.022),.005);q.cyl('wp',V(-.032,-.150,s*.079),V(.032,-.150,s*.079),.013,n=6,rd=.002);q.slab('wp',V(0,-.395,s*.079),np.eye(3),(.033,.030,.032),.005)
    C=V(0,-.490,0);q.slab('wp',C,np.eye(3),(.074,.072,.150),.008,ch=.0)
    for s in (1,-1):q.slab('wp',C+V(0,0,s*.178),np.eye(3),(.094,.094,.038),.010);q.slab('wp',C+V(0,0,s*.135),np.eye(3),(.084,.084,.010),.004)
    for s in (1,-1):q.slab('wp',C+V(s*.076,.0,0),np.eye(3),(.007,.050,.088),.004);q.slab('wp',C+V(s*.083,0,0),np.eye(3),(.006,.036,.072),.002,cut=True);[q.slab('wp',C+V(s*.082,-.056,z),np.eye(3),(.012,.016,.018),.004) for z in (-.045,.045)]
    q.F['all']=q.F['wp']
    # 왼어깨 바퀴: 여덟 모 테 둘, 살 여덟, 굴대
    X_=nz(np.cross(V(0,1,0),WA));Y_=np.cross(WA,X_);ang=[2*np.pi*(i+.5)/8 for i in range(9)];pt=lambda a,r,d:WC+(X_*np.cos(a)+Y_*np.sin(a))*r+WA*d
    for i in range(8):
        for d in (.042,-.042):w_.cone('wheel',pt(ang[i],WR,d),pt(ang[i+1],WR,d),.0135,.0135,.002);w_.cone('wheel',pt(ang[i],WR-.01,d),pt(ang[i],.02,d*.6),.0085,.0110,.002)
        w_.cone('wheel',pt(ang[i],WR,.042),pt(ang[i],WR,-.042),.0145,.0145,.002);w_.slab('wheel',(pt(ang[i],WR,0)+pt(ang[i+1],WR,0))/2,np.stack([Y_*np.cos((ang[i]+ang[i+1])/2)-X_*np.sin((ang[i]+ang[i+1])/2),X_*np.cos((ang[i]+ang[i+1])/2)+Y_*np.sin((ang[i]+ang[i+1])/2),WA],1)@np.diag([1,1,1.]),(.050,.006,.038),.002)
    w_.cyl('wheel',WC-WA*.050,WC+WA*.058,.032,n=8,rd=.005);w_.ball('wheel',WC+WA*.058,.018,.002);w_.F['all']=w_.F['wheel']
    g.cone('axle',WC-WA*.13+V(-.02,-.05,0),WC-WA*.03,.052,.030,.01);g.cyl('axle',WC-WA*.075,WC-WA*.055,.058,n=8,rd=.004)
    arm=lambda k_:k_ in('uaR','faR','haR');g.F['arm']=np.min([g.F[k_] for k_ in('uaR','faR','haR')],0);g.F['all']=np.min([g.F[k_] for k_ in list(g.F) if not arm(k_) and k_!='arm'],0)
    p=lambda k_,t,b,kind='iron',gg=g,**z:part(gg,[k_],t,b,kind,**{**dict(hard=36,ao='arm' if arm(k_) else 'all',id=k_),**z})
    p('kite',300,'head','kite',h,hard=16,ao='kite',den=1.9);p('helm',1050,'head','brz',h,ao='all',den=1.);p('trunk',900,lambda P:wbody(P,.02,ARM),'dark',hard=70);p('belt',330,'hips','brz',den=1.1);p('axle',130,'chest','dark')
    for n in 'LR':p('ta'+n,260,lambda P,n=n:one(P,'ta'+n));p('th'+n,360,lambda P,n=n:one(P,'th'+n));p('si'+n,660,'si'+n);p('ft'+n,460,'ft'+n)
    p('uaR',360,'uaR');p('faR',520,'faR');p('haR',150,'haR');p('wheel',1500,'wh','brz',w_,den=.95);part(K,['wp'],900,'wp','fork',1.2,hard=36,ao='all',id='wp',off=HAND['R'])
    # 주름 망토 두 층: 앞이 갈라지고 아래로 뾰족
    r_=np.random.default_rng(4)
    def tier(y0,r0,L,rx,rz,gap,nu,sd,am):
        J_=1+r_.uniform(-.04,.04,nu+1);a0,a1=gap,2*np.pi-gap
        def f(a,t,i):
            sn,cs=np.sin(a),np.cos(a);fr=max(0,cs);RX,RZ=r0[0]*(1-t**.72)+rx*t**.72,r0[1]*(1-t**.72)+rz*t**.72;ed=1 if i%2 else 0;L_=L*J_[i]*(1+.24*fr**2-.05*(1-ed));dn=t**1.25;cx=(abs(sn)**2.4+abs(cs)**2.4)**(-1/2.4);o=nz(V(sn/RX,.45,cs/RZ));p_=V(sn*cx*RX,y0-L_*dn,cs*cx*RZ-.012+.022*fr);return p_+o*((am if ed else -am*.35)*min(1,t*2)),o
        pl(f,nu,4,lambda A:top4(wbody(A,.045,('faR','haR','faL','haL','uaL'))*.40+one(A,'chest')*.60),sd,a0,a1)
    tier(1.450,(.215,.150),.270,.375,.250,.50,20,61,.030);tier(1.560,(.090,.092),.285,.375,.245,.17,20,62,.034)
    # 붉은 띠: 관의 넷, 바퀴의 셋. 허리의 천은 앞 두 갈래와 뒤 두 갈래
    b2=lambda a_:(lambda t:{a_+'0':1-np.clip(t*2-.5,0,1),a_+'1':np.clip(t*2-.5,0,1)})
    for i,(x,y) in enumerate(RB):leaf([(x,y+.010,.032),(x*1.02,y-.04,.028),(x*1.05,y-.09,.020),(x*1.05,y-.135,.014),(x*1.07,y-.185,.010)],[.014,.018,.019,.020,.012],V(np.sign(x)*.3,0,1),b2(f'rb{i}_'),'red',71+i,fold=.25,th=.005,nu=1,jag=.25,den=1.)
    for i,(z,y) in enumerate(((.095,-.115),(-.005,-.150),(-.105,-.115))):b=WC+V(.02,y,z);leaf([b+V(0,.012,0),b+V(.004,-.045,0),b+V(.010,-.095,0),b+V(.014,-.150,0),b+V(.015,-.195,0)],[.016,.021,.022,.022,.012],V(1,0,.35),b2(f'wb{i}_'),'red',81+i,fold=.25,th=.005,nu=1,jag=.25,den=1.)
    for i,(a0,a1,L) in enumerate(((-.62,.02,.60),(.06,.66,.50),(np.pi-.62,np.pi-.03,.56),(np.pi+.03,np.pi+.62,.62))):
        drape(g,['trunk','belt'],a0,a1,9,7,1.045,lambda u,L=L,i=i:L*(1-.22*abs(2*u-1)**1.5+.05*np.sin(u*21+i)),.016,lambda u:.13,'tab',91+i,ns=8,seg0=.47,L0=.62,wav=.010,th=.007,jag=.07,den=1.2)
ARM=[k+n for k in('ua','fa','ha') for n in 'LR']
IR=V(150,126,116)
def cross(X,Y,s):
    """위가 짧고 아래가 긴 정십자"""
    b=lambda x,y,w,h:np.maximum(np.abs(X-x*s)-w*s,np.abs(Y-y*s)-h*s);d=np.minimum(b(0,-.012,.0080,.060),b(0,.012,.036,.0080))
    for x,y in ((-.034,.010),(.034,.010),(0,.043)):d=np.minimum(d,np.abs(X-x*s)+np.abs(Y-y*s)-.011*s)
    return d
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);sd=p.get('seed',0)
    if k in('red','tab','mant'):
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,6,2),fbm(q,17,1),fbm(q,60,4);inn=np.where(I>=p['half'],.42,1.)[:,None]
        if k=='mant':
            e=np.abs(u-np.round(u));c=mixc(np.tile(IR*1.06,(m,1)),IR*.58,np.clip(.25+f0*.6+.5*f1,0,1)*.6);c=c*(1-.55*np.clip(1-e/.12,0,1))[:,None]*(1+.16*np.where(np.floor(u*2)%2>0,1,-1))[:,None];c=c*(.70+.42*np.clip(t*1.5,0,1))[:,None];c=mixc(c,(218,198,184),np.clip((t-.93)/.02,0,1)*.65+np.clip(f2-.5,0,1)*.4)
            c=mixc(c,(64,48,46),np.clip(1-abs(t-.905)/.012,0,1)*.7);c=mixc(c,(142,44,44),np.clip(fbm(q*V(1,.45,1),19,6)*2.2-1.25,0,1)*.75);rv=np.hypot((e-.27)*.06,(t-.855)*.26);c=mixc(c,(66,50,48),np.clip((.006-rv)/.002,0,1)*.8);return c*inn
        b=V(158,32,48);c=mixc(np.tile(b,(m,1)),(78,14,30),np.clip(.35+f0*.6+.35*f1,0,1)*.65);s=np.sin(u*(6 if k=='tab' else 4)+1.3*np.sin(t*4+u)+sd);c=c*(1+.28*s)[:,None]*(.72+.36*np.clip(t*2,0,1))[:,None];c=mixc(c,(204,84,84),np.clip((abs(u)-.9)/.08,0,1)*.35+np.clip((t-.95)/.04,0,1)*.4)
        if k=='tab':c=mixc(c,(206,160,92),np.clip(-cross(u*.066,q[:,1]-.660,1.30)/.002,0,1)*np.clip(1.15-.7*f1,0,1)*.9)
        else:c=mixc(c,(206,150,92),np.clip((t-.62)/.2,0,1)*np.clip(f1*2.-.5,0,1)*.5)
        return c*inn
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,16,1),fbm(Q,55,4);x,y,z=q.T
    if k=='kite':
        c=mixc(np.tile(V(232,218,204),(m,1)),(168,146,134),np.clip(.15+f1*.8+.3*f0,0,1)*.5);X,Y,Z_=x,y-HC[1],z-HC[2]
        for x0,y0,y1 in ((0,-.070,.0),(-.024,-.056,.006),(.024,-.056,.006)):c=mixc(c,(16,12,16),np.clip(1.3-np.maximum(np.abs(X-x0)-.0062,np.maximum(y0-Y,Y-y1))/.0022,0,1)*(Z_>.0))
        c=mixc(c,(250,242,232),np.clip(cv*1.4,0,1)*.6);c=mixc(c,(120,92,84),np.clip((np.abs(X)/np.interp(Y,[-.160,-.020,.040,.105],[.004,.066,.079,.012])-.90)/.06,0,1)*.6);return finish(c,N,n,ao*.3,cv*.4,cw,.7,.5)
    base=dict(iron=IR,brz=IR*V(.90,.82,.76),dark=V(74,58,58),fork=IR*V(.98,.95,.93))[k];c=mixc(np.tile(base,(m,1)),base*.52,np.clip(.25+f0*.6+f1*.4,0,1)*.55);c=mixc(c,(222,202,188),np.clip(cv*1.5+cw*.05+.12*f2-.28,0,1)*.60);c=mixc(c,(42,26,32),np.clip(ao*1.35-.22+.2*f1,0,1)*.75);c=mixc(c,(142,46,44),np.clip(fbm(Q*V(1,.5,1),19,6)*2.2-1.02,0,1)*.65)
    if k=='fork':
        o=q-HAND['R']-V(0,-.490,0) if False else q-V(0,-.490,0);X,Y,Z_=o.T;b=(np.abs(Y)<.036)&(np.abs(Z_)<.072)&(np.abs(X)>.066);dm=np.abs(Y)*1.5+np.abs(Z_);c=mixc(c,(172,98,66),b*(np.exp(-((dm-.045)/.006)**2)+np.exp(-((dm-.018)/.006)**2)).clip(0,1)*.85)
    return finish(c,N,n,ao,cv,cw,1.05,.8)
# ── 동작. wq = 바퀴가 돈 각(도), t2L/t2R = 옆구리 판이 넓적다리를 따라가는 몫
ST=dict(hip=(0,-.060,-.010),hipR=(6,-16,0),spine=(7,-2,0),chest=(9,-4,2),neck=(6,0,0),head=(-10,20,0),fL=(.030,0,.150,0,18),fR=(-.030,0,-.120,0,26),aL=(.27,-.40,.10),aR=(-.390,-.395,.215),wd=(-46,-44),wr=48,poR=(-.9,-.1,-.7),kn=.40,wq=0)
def step(p,n):   # 딸깍이는 회전: 한 칸은 여덟에 하나
    x=p*n;i=np.floor(x);f=x-i;e=np.clip((f-.72)/.16,0,1);e=e*e*(3-2*e);return (i+e+.06*np.exp(-((f-.90)/.03)**2))*45.
def idle(t):
    p=t/3.2;tick=sum(np.exp(-((((p*8)%1)-.86)/.05)**2) for _ in (0,));return plus(ST,hip=(.012*S_(p),.010*S_(p,.1),0),hipR=(0,1.5*S_(p),1.2*S_(p)),spine=(1.6*S_(p,-.04),0,0),chest=(2*S_(p,-.08)-1.2*tick,2*S_(p,-.1),1.5*S_(p)-1.5*tick),head=(2*S_(p,-.18),5*S_(p,.1),0),aR=(0,.012*S_(p,-.15),0),wd=(1.5*S_(p,-.2),3*S_(p,-.1)),wq=step(p,8))
WT=1.24
def walk(t):
    """망치를 끌 듯 늘어뜨리고 무겁게 디딘다. 발이 닿을 때마다 바퀴가 한 칸 돈다"""
    p=t/WT;b=dict(ST);b.update(fL=np.add(foot(p,.255,.62,.085,14,34,12,.016),(.020,0,.01,0,0)),fR=np.add(foot(p+.5,.255,.62,.085,14,34,12,-.016),(-.020,0,.01,0,0)))
    b.update(hip=(.040*S_(p,-.03),-.085-.026*C_(2*p,-.08),.0+.014*S_(2*p,.1)),hipR=(9+2*S_(2*p,.05),-11*C_(p,-.02),5*S_(p,-.04)),spine=(10+2*S_(2*p,-.05),4*C_(p,-.06),-4*S_(p,-.06)),chest=(12+3*S_(2*p,-.12),10*C_(p,-.10),-5*S_(p,-.09)),neck=(7,0,0),head=(-19-4*S_(2*p,-.22),-5*C_(p,-.16),5*S_(p,-.22)),aR=(-.390,-.390+.02*C_(2*p,.1),.210+.100*C_(p,-.10)),wd=(-46+8*C_(p,-.18),-24+10*C_(p,-.16)),wq=45*np.clip(.5+1.1*np.sin(2*np.pi*p+.3)*1.6,0,1));return b
AT=track([(0,ST),
 (.12,dict(hip=(-.012,-.090,-.050),hipR=(8,-24,0),spine=(8,-6,0),chest=(9,-12,-2),head=(-12,34,0),aR=(-.42,-.22,-.02),wd=(-14,-70),wr=20,gR=0,wR=(-.52,1.30,-.10),wq=45,fL=(.030,.02,.13,-4,18),fR=(-.030,0,-.120,0,32))),
 (.25,dict(hip=(-.020,-.050,-.130),hipR=(-4,-36,2),spine=(-5,-10,0),chest=(-10,-18,-6),neck=(-2,0,0),head=(4,52,4),gR=1,wR=(-.44,1.86,-.24),poR=(-.9,.3,-.5),wd=(118,-10),wr=0,wq=180,shR=(0,.045,-.02),fL=(.030,.070,.06,-10,14),fR=(-.030,0,-.120,0,40))),
 (.40,dict(hip=(-.022,-.040,-.155),hipR=(-7,-39,2),spine=(-7,-12,0),chest=(-13,-21,-7),head=(8,58,4),wR=(-.43,1.92,-.31),wd=(142,-10),wq=330,shR=(0,.050,-.025),fL=(.030,.085,.08,-12,12))),
 (.455,dict(hip=(-.008,-.060,.060),hipR=(12,-6,0),spine=(10,0,0),chest=(14,-2,-2),neck=(4,0,0),head=(-14,10,0),wR=(-.34,1.82,.38),wd=(48,-4),shR=(0,.02,.03),fL=(.030,.035,.44,-8,12),fR=(-.030,0,-.150,18,34))),
 (.50,dict(hip=(.0,-.150,.240),hipR=(19,16,0),spine=(14,6,0),chest=(17,12,2),neck=(8,0,0),head=(-32,-28,0),wR=(-.16,1.06,.98),wd=(-20,4),wr=0,poR=(-1,.0,-.2),wq=360,shR=(0,.0,.09),fL=(.030,0,.54,0,14),fR=(-.030,0,-.170,44,20))),
 (.585,dict(hip=(.0,-.245,.262),hipR=(24,16,0),spine=(18,6,0),chest=(25,13,2),head=(-42,-28,0),wR=(-.18,.60,.84),wd=(-54,4),wq=360)),
 (.66,dict(hip=(.0,-.235,.245),hipR=(23,15,0),spine=(18,6,0),chest=(24,12,2),head=(-42,-26,0),wR=(-.18,.605,.82),wd=(-53,4),wr=0,fL=(.030,0,.54,0,14),fR=(-.030,0,-.170,40,20))),
 (.82,dict(hip=(0,-.130,.100),hipR=(13,-4,0),spine=(12,0,0),chest=(15,2,2),neck=(6,0,0),head=(-20,8,0),gR=0,aR=(-.320,-.420,.230),wR=(-.34,.80,.46),wd=(-66,-12),wr=30,poR=ST['poR'],shR=(0,0,.02),fL=(.030,.055,.32,6,16),fR=(-.030,0,-.120,8,28))),(1.,dict(ST,gR=0,wR=(-.4,.8,.2),shR=(0,0,0),wq=360))],1.)
HT=track([(0,dict(ST,shR=(0,0,0))),(.05,dict(hip=(.010,-.070,-.095),hipR=(-3,-10,3),spine=(-3,3,2),chest=(-9,8,5),neck=(-5,0,0),head=(-24,2,-10),aR=(-.42,-.36,.18),wd=(-52,-44),wq=-24,fL=(.030,0,.150,-7,18))),(.14,dict(hip=(0,-.100,-.065),hipR=(10,-17,0),spine=(12,-2,0),chest=(17,-5,-2),neck=(9,0,0),head=(4,20,6),aR=(-.36,-.42,.18),wd=(-58,-34),wq=8,fL=(.030,0,.150,0,18))),(.27,dict(hip=(0,-.075,-.028),chest=(11,-4,2),head=(-11,21,1),wq=0)),(.44,ST)],.44)
DT=track([(0,dict(ST,gR=0,shR=(0,0,0))),(.10,dict(hip=(.008,-.060,-.090),hipR=(-6,-8,3),spine=(-5,3,2),chest=(-13,8,5),neck=(-7,0,0),head=(-26,-4,-10),aR=(-.44,-.32,.16),wd=(-46,-50),wq=-60,fL=(.030,0,.150,-8,18),gR=0,wR=(-.46,.60,.30))),
 (.34,dict(hip=(-.010,-.340,-.020),hipR=(12,-4,4),spine=(14,2,2),chest=(20,2,4),neck=(10,0,0),head=(14,0,10),aR=(-.34,-.42,.24),wd=(-36,-26),wr=20,wq=60,fL=(.030,0,.05,22,14),fR=(-.030,0,-.18,46,20),gR=.8,wR=(-.46,.54,.36))),
 (.52,dict(hip=(-.012,-.530,.01),hipR=(8,-2,2),spine=(12,0,0),chest=(17,0,2),head=(10,0,-4),gR=1,wR=(-.46,.47,.42),wd=(-28,-14),wr=0,fL=(.04,0,-.32,62,12),fR=(-.04,0,-.38,62,14),wq=45)),
 (.76,dict(hip=(-.012,-.528,.04),hipR=(15,-2,2),spine=(15,0,0),chest=(22,0,0),neck=(12,0,0),head=(18,4,2),wR=(-.46,.41,.46),wd=(-26,-12))),
 (1.02,dict(hip=(-.01,-.790,.20),hipR=(70,-4,4),spine=(6,0,2),chest=(4,0,2),neck=(-6,0,0),head=(-8,18,6),wR=(-.50,.185,.84),wd=(-6,-10),fL=(.04,0,-.62,74,12),fR=(-.04,0,-.67,74,12),wq=90)),
 (1.12,dict(hip=(-.01,-.798,.205),hipR=(72,-4,4),chest=(1,0,2),head=(-13,20,8),wq=130)),(1.26,dict(hip=(-.01,-.795,.21),hipR=(73,-4,4),chest=(3,0,2),head=(-8,24,10),wR=(-.50,.180,.84),wq=160)),(1.6,dict(wq=180))],1.6)
def clips():
    OPT.update(sole=((-.115,.205),(-.115,-.095)),leg=.105,floor=.03,shin=(.115,.105),follow=.9,vmax=5.)
    def post(G,T,q):
        G['wh']=G['chest']@Ro.from_rotvec(WA*np.radians(float(q.get('wq',0)))).as_matrix();T['wh']=T['chest']+G['chest']@(RP['wh']-RP['chest'])
        for n in 'LR':G['ta'+n]=half(G['hips'],G['th'+n],.55);T['ta'+n]=T['hips']+G['hips']@(RP['ta'+n]-RP['hips'])
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.52,1.02,.90)
