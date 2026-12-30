"""시간수문장 30(gate30): 용 머리를 한 옥빛 뱀. 뒤로 휘날리는 갈기 촉수, 똬리를 감은 해진 가죽 천, 등 뒤에서 머리 위로 휘어 올라온 금빛 아치 꼬리. 목을 활처럼 당겼다가 길게 찔러 문다."""
from snake import *
from core import _two as _two_
from bake import fbm,mixc,field,finish,noise3
NK=[(.16,.46,.12),(.07,.66,-.04),(-.03,.88,-.12),(-.04,1.07,-.10),(-.01,1.20,.01),(0,1.215,.14)]
TL=[(-.47,.80,.34),(-.40,.88,.28),(-.36,.99,.24),(-.46,1.07,.22),(-.60,1.01,.20),(-.66,.84,.18),(-.62,.62,.16),(-.58,.40,.14)]
AR=[(.31,.37,-.17),(.52,.82,-.24),(.555,1.15,-.20),(.44,1.47,-.12),(.17,1.665,-.02),(-.14,1.63,.06),(-.30,1.47,.10)]
def path(k=1.,nk=NK,tl=TL,sp=0.,z=0.,flat=0.):
    a=loop(.40*k,.205,-84+sp,-420+sp,9,(0,z),y1=.20);b=loop(.27*k,.25,-452+sp,-690+sp,6,(0,z),r1=.23*k,y1=.38-.05*flat)
    return [V(*p) for p in tl]+a+b+[V(*p) for p in nk]
def fit(**k):return fitk(S,lambda s:path(s,**k),LN)
RD=lambda f:float(np.interp(f,[0,.04,.10,.20,.32,.46,.58,.68,.78,.88,.95,1.],[.068,.078,.098,.126,.150,.162,.166,.150,.105,.066,.042,.012]))
S=None;LN=0
def skeleton():
    global S,LN
    human(hip=.76,spine=.86,chest=.98,neck=1.22,head=1.30,sx=.10,sy=1.05,sz=0.,el=(.20,.90,0),wr=(.24,.78,.05),tx=.05,ty=.72,kn=(.05,.45,.02),an=(.05,.12,0),toe=.06)
    S=Snake(path(),30,RD,up0=.55,rest=straight(NK,.20,3.4));LN=S.len(S.dense(path(),6));H=J['hd'][1];J['jw']=('hd',H+V(0,-.035,.02))
    P=[V(*p) for p in AR]
    for i in range(6):J[f'ar{i}']=('root' if i==0 else f'ar{i-1}',P[i].copy())
    for s,n in ((1,'L'),(-1,'R')):
        for j,(a,l,u) in enumerate(((.45,.36,.10),(1.15,.40,.0),(1.9,.34,-.08))):
            b=H+V(s*.060*np.sin(a),.050*np.cos(a),-.041);chain(f'mn{n}{j}','hd',[b,b+V(s*.10*np.sin(a),.09*np.cos(a)+.02,-l*.33),b+V(s*.17*np.sin(a),.12*np.cos(a)+u*.5,-l*.72),b+V(s*.20*np.sin(a),.10*np.cos(a)+u+.04,-l*1.05)],K=120.,C=8.,g=.12,vmax=3.)
sect=lambda f,a:(1.03,.96)
G=G2=None;SK=[]
def shape():
    global G,G2
    S.tie();S.tube(118,18,'body',1,sect,den=.72);H=J['hd'][1]
    for i,f in enumerate(np.linspace(.03,.30,10)):
        S.blade(f,0,.17,.055,.060,'mane',100+i,lift=.6,fold=.45,sect=sect,n=6,den=1.3)
        for s in(1,-1):S.blade(f+.012,s*.75,.17,.052,.052,'mane',112+i*2+(s>0),lift=.55,fold=.45,sect=sect,n=6,den=1.2,lean=s*.2)
    # 똬리를 감은 해진 천: 비스듬히 두른 띠와 늘어진 자락
    r=np.random.default_rng(4)
    fin(S,.17,.40,1.15,lambda x:.16*np.sin(np.pi*(x*.86+.07))+.03,'cloth',21,n=30,lay=1.0,wave=.18,rag=.45,sect=sect,wf=8.,th=.006);fin(S,.20,.42,-1.1,lambda x:.13*np.sin(np.pi*(x*.86+.07))+.03,'cloth',22,n=26,lay=-.9,wave=.2,rag=.45,sect=sect,wf=9.,th=.006)
    for f0,tw,wd in ((.40,1.2,.10),(.47,-1.1,.085),(.55,1.1,.095),(.62,-1.2,.080),(.695,1.1,.065),(.76,-1.,.05)):   # 몸통을 비스듬히 감는 띠
        nn=22;A=[];W=[];uv=[];uw=[];O=[];an=np.linspace(-np.pi,np.pi,nn+1)
        for sd in(1,-1):
            for i,a in enumerate(an):
                for u in(-1,-.33,.33,1):
                    f=f0+tw*.020*np.sin(a+.6)+u*wd*.5/S.L*(1+.35*np.sin(a*3+f0*50));c,F=S.fr(f);on=F[:,0]*np.sin(a)*1.03+F[:,1]*np.cos(a)*.96;A.append(c+on*(S.rad(f)+(.013 if sd>0 else -.004)*(1 if abs(u)<1 else .35)));W.append(S.bw(f));uv.append((u,i/nn));uw.append((u*wd*.5,a*S.rad(f)));O.append(on)
        _two_(np.array(A),nn+1,4,np.array(W),np.array(uv),np.array(uw),'strap',int(f0*100),1.,np.array(O))
    for i,(f,a,l) in enumerate(((.50,1.75,.17),(.545,2.0,.20),(.585,1.8,.15),(.63,2.1,.20),(.67,1.9,.17),(.46,-1.8,.13),(.735,1.9,.13),(.52,1.5,.12))):   # 밑에서 흐트러지는 자락
        c,F=S.fr(f);on=nz(F[:,0]*np.sin(a)+F[:,1]*np.cos(a));b=c+on*S.rad(f)*.98;hz=nz(on*V(1,0,1));C=np.array([b+hz*(l*1.0*x)+V(0,-.07*np.sin(x*2.2)*min(1,(b[1]-.04)/.10),0)+F[:,2]*.05*np.sin(x*5+i) for x in np.linspace(0,1,7)]);C[:,1]=np.maximum(C[:,1],.045);w=S.bw(f);leaf(C,np.array([.045,.050,.042,.045,.030,.020,.003])*1.15,V(0,1,0),lambda x,w=w:{NAMES[k]:w[k] for k in np.where(w>0)[0]},'cloth',300+i,fold=.3,th=.005,jag=.25,den=1.)
    # 머리
    G=g=Grid(H+V(-.17,-.16,-.16),H+V(.17,.20,.40),.0050);p=lambda x,y,z:H+V(x,y,z)
    g.cone('skull',p(0,.0,-.07),p(0,.018,.07),.070,.076,.01,(1.05,.95,1));g.cone('skull',p(0,.018,.07),p(0,-.010,.235),.070,.036,.03,(1.02,.82,1));g.cone('skull',p(0,-.012,.235),p(0,-.022,.325),.036,.024,.02,(1.05,.80,1));g.cone('skull',p(0,.010,.312),p(0,.030,.330),.012,.006,.010)
    for s in(1,-1):
        g.cone('skull',p(s*.052,-.016,.0),p(s*.048,-.020,.08),.036,.028,.02);g.cone('skull',p(s*.022,.060,.150),p(s*.070,.052,.03),.011,.017,.012);g.cone('skull',p(s*.070,.052,.03),p(s*.088,.078,-.09),.016,.004,.012)   # 눈썹뼈가 뿔처럼 뒤로 빠진다
        g.cone('skull',p(s*.056,.026,.105),p(s*.058,.022,.090),.015,.015,.005,cut=True);g.cone('eye',p(s*.050,.026,.092),p(s*.048,.024,.106),.0150,.0150,.003);g.cone('skull',p(s*.024,-.004,.330),p(s*.020,-.004,.312),.007,.005,.003,cut=True);g.cone('fang',p(s*.024,-.030,.285),p(s*.023,-.082,.296),.010,.0015,.003);g.cone('fang',p(s*.032,-.030,.225),p(s*.031,-.058,.230),.007,.0015,.003)
        g.tube('skull',[p(s*.045,-.020,.255),p(s*.070,-.040,.20),p(s*.082,-.030,.12),p(s*.105,.010,.04),p(s*.120,.055,.02)],[.006,.010,.010,.008,.003],.006)   # 볼을 따라 말린 뿔수염
    g.slab('skull',p(0,-.068,.16),np.eye(3),(.09,.030,.20),.01,cut=True,sm=.010)
    g.cone('jaw',p(0,-.050,.0),p(0,-.058,.10),.046,.042,.01,(1.05,.50,1));g.cone('jaw',p(0,-.058,.10),p(0,-.050,.290),.042,.022,.02,(1.02,.46,1));g.cone('jaw',p(0,-.062,.27),p(0,-.105,.262),.012,.003,.012);g.cone('gut',p(0,-.036,.02),p(0,-.040,.255),.044,.026,.01,(1.05,.30,1));g.F['all']=np.min([g.F[k] for k in ('skull','jaw')],0)
    part(g,['skull'],1700,'hd','skull',2.2);part(g,['jaw'],460,'jw','skull',1.2);part(g,['gut'],110,'hd','gut',.6);part(g,['eye'],100,'hd','eye',.8);part(g,['fang'],150,'hd','fang',.6)
    # 갈기 촉수
    for s,n in ((1,'L'),(-1,'R')):
        for j in range(3):
            c=[x for x in CH if x[0]==f'mn{n}{j}'][0];Q=[J[f'mn{n}{j}{i}'][1] for i in range(3)]+[c[2]];t=np.linspace(0,3,9);C=np.array([cr(Q,x) for x in t])
            def w(x,n=n,j=j):y=x*3;i=min(int(y),2);h=y-i;return {f'mn{n}{j}{i}':1-h*.5,f'mn{n}{j}{min(i+1,2)}':h*.5} if i<2 else {f'mn{n}{j}2':1.}
            leaf(C,np.array([.032,.040,.038,.032,.028,.024,.020,.014,.002])*1.15,nz(V(s*.6,.8,.1)),w,'mane',400+j+(s>0)*5,fold=.45,th=.007,jag=.05,den=1.5)
    for i,(a,l) in enumerate(((0,.26),(.75,.24),(-.75,.24),(1.5,.22),(-1.5,.22))):   # 뿌리를 덮는 짧은 갈기
        d=V(np.sin(a),np.cos(a),0);t=np.linspace(0,1,7)[:,None];C=p(0,0,-.01)+d*V(.066,.068,0)+d*(-.01+.10*t+.03*np.sin(t*5))+V(0,0,-1)*t*l;leaf(C,np.array([.030,.044,.042,.034,.026,.015,.002]),nz(d+V(0,0,.3)),lambda x:{'hd':1.},'mane',420+i,fold=.45,th=.008,jag=.05,den=1.5)
    # 금빛 아치: 두 가닥 골조와 마디 쇠테
    G2=h_=Grid((-.42,.28,-.36),(.68,1.80,.26),.0076);P=[V(*x) for x in AR];n=60;t=np.linspace(0,6,n+1);C=np.array([cr(P,x) for x in t]);T_=nz(np.gradient(C,axis=0));B=nz(np.cross(T_,V(0,0,1.)));wd=np.interp(t,[0,.6,3,4.6,6],[.030,.044,.046,.036,.004])
    for i in range(n):
        for s in(1,-1):h_.cone('arc',C[i]+B[i]*s*wd[i],C[i+1]+B[i+1]*s*wd[i+1],.0135 if t[i]<5 else .013*(6-t[i])+.002,.0135 if t[i+1]<5 else .013*(6-t[i+1])+.002,.004)
        if t[i]>4.4:h_.cone('arc',C[i],C[i+1],wd[i]*.8,wd[i+1]*.8,.01)
        if i%5==2 and t[i]<4.6:h_.cone('arc',C[i]-B[i]*wd[i],C[i+2]+B[i+2]*wd[i+2],.009,.009,.004);h_.cone('arc',C[i]+B[i]*wd[i],C[i+2]-B[i+2]*wd[i+2],.009,.009,.004)
    for x in(.35,1.5,2.75,3.9):
        i=int(x*10);h_.cyl('arc',C[i]-T_[i]*.030,C[i]+T_[i]*.030,wd[i]+.026,sm=.006,rd=.008,fr=(0,0,1),sq=(1,.62))
        for s in(1,-1):h_.cyl('arc',C[i]+s*T_[i]*.030-T_[i]*.007,C[i]+s*T_[i]*.030+T_[i]*.007,wd[i]+.034,sm=.003,rd=.004,fr=(0,0,1),sq=(1,.68))
    h_.tube('arc',[C[-1],C[-1]+V(-.075,-.10,.02),C[-1]+V(-.07,-.21,.03),C[-1]+V(-.01,-.25,.03)],[.010,.022,.014,.003],.01);h_.F['all']=h_.F['arc']
    def aw(Q):
        o=np.zeros((len(Q),len(NAMES)));d=((Q[:,None]-C[None])**2).sum(-1).argmin(1);y=np.clip(t[d]-.5,0,5);i=np.minimum(y.astype(int),4);f=y-i;f=f*f*(3-2*f);k=np.arange(len(Q))
        o[k,[IX[f'ar{a}'] for a in i]]=1-f;o[k,[IX[f'ar{a+1}'] for a in i]]+=f;return o
    part(h_,['arc'],2100,aw,'arc',1.3)
TC=dict(deep=V(24,46,46),jade=V(70,112,108),pale=V(140,176,162),brz=V(112,86,50),gold=V(120,92,50),goldh=V(172,142,90),cloth=V(74,60,48),clothd=V(36,30,28),edge=V(140,112,76))
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);f0,f1=fbm(q,4,1),fbm(q,16,2);l=np.clip(n@V(-.42,.80,.43),-.6,1)
    if k=='eye':return np.tile(V(255,206,110),(m,1))
    if k=='gut':return np.tile(V(60,24,24),(m,1))
    if k=='fang':return np.tile(V(222,212,186),(m,1))
    if k=='body':
        a,s=lu[:,0],lu[:,1];fr=1-s/S.L;h,t,e=scales(a,s,None,n=9,ln=.140);b=mixc(np.tile(TC['jade'],(m,1)),TC['deep'],np.clip(.34-f0*1.2+(h-.5)*.5,0,1)*.85);b=mixc(b,TC['pale'],np.clip((t-.30)*1.2,0,1)*np.clip(e*1.5,0,1)*np.clip(.36+n[:,1]*.40+f0*.5,0,1)*.7);g=np.clip(1-fr/.30,0,1);b=mixc(b,TC['gold'],g*.55*np.clip((t-.2)*1.6,0,1))
        b=b*np.interp(t,[0,.16,.45,1],[.44,.80,1.04,1.12])[:,None]*(.72+.52*h)[:,None];b=mixc(b,TC['brz'],np.clip(1-e/.24,0,1)*(.35+.4*g));b=mixc(b,(18,20,18),np.clip(1-e/.17,0,1)*.88);sc=np.abs(((s/.070)%1)-.5)*2;be=mixc(np.tile(V(126,118,92),(m,1)),(44,40,34),np.clip((sc-.70)/.25,0,1)*.85);b=mixc(b,be,np.clip((np.abs(a)-.76)/.03,0,1)*np.clip((.42-fr)/.05,0,1));return b*(.64+.54*l)[:,None]*(1-.72*S.occ(a,s))[:,None]
    if k=='mane':
        u,t=lu[:,0],lu[:,1];b=mixc(np.tile(V(72,72,58),(m,1)),TC['gold'],np.clip(.25+t*.6+f0*.6,0,1));b=mixc(b,TC['goldh'],np.clip(1-np.abs(u)/.12,0,1)*.45+np.clip((np.abs(u)-.75)/.2,0,1)*.45);b=b*(1-.2*np.clip(np.sin(u*14+t*4),0,1))[:,None]*np.interp(t,[0,.2,.6,1],[.5,.82,1.,1.1])[:,None]*(.72+.44*l)[:,None];return b*np.where(I>=p['half'],.5,1.)[:,None]
    if k in('cloth','strap'):
        u,x=lu[:,0],lu[:,1];b=mixc(np.tile(TC['cloth'],(m,1)),TC['clothd'],np.clip(.35-f0*1.2-f1*.4,0,1));ed=np.abs(u) if k=='strap' or p['seed']>=300 else u;b=mixc(b,TC['edge'],np.clip((ed-.78)/.18,0,1)*.65);r=np.sin((x*70 if k=='cloth' else u*7+f1*2)+f1*4);b=b*(1-.24*np.clip(r,0,1))[:,None]*(.74+.46*np.maximum(l,-l*.4))[:,None];return b*np.where(I>=p['half'],.55,1.)[:,None]
    if k=='arc':
        q2,N,ao,cv,cw=field(G2,q,n);b=mixc(np.tile(TC['brz'],(m,1)),TC['gold'],np.clip(.55+f0+f1*.5,0,1));b=mixc(b,TC['goldh'],np.clip(cv*1.3+.15,0,1)*.75);b=mixc(b,(58,70,58),np.clip(f1*1.6-.2+ao*.6,0,1)*.45);return finish(b,N,n,ao,cv,cw,1.1,1.)
    q2,N,ao,cv,cw=field(G,q,n);x=q2-J['hd'][1];b=mixc(np.tile(TC['jade'],(m,1)),TC['gold'],np.clip(.45+f0+x[:,1]*3,0,1));b=mixc(b,TC['goldh'],np.clip(cv*1.3+cw*.25+.25,0,1)*.75);b=mixc(b,(96,50,34),np.clip(1-np.abs(x[:,1]+.040)/.007,0,1)*(x[:,2]>.05)*.7);w=np.clip(1.3-np.abs(x[:,2]-.13)/.16,0,1);b=mixc(b,TC['goldh']*1.08,w*(.55+f0*.5).clip(0,1));return finish(b,N,n,ao*(1-.7*w),cv,cw,1.15,1-.6*w)
def sway(t,A,base=NK):return [V(*p_)+V(.046*S_(t,-.07*i),.024*S_(2*t,-.05*i-.1),.034*S_(t,.25-.07*i))*A*[0,.12,.42,.78,.96,1.][i] for i,p_ in enumerate(base)]
def tail(t,A,tl=TL):return [V(*p_)+V(.03*S_(2*t,-.08*(7-i)),.022*S_(t,.1*i),.03*S_(t,-.10*(7-i)+.2))*A*[1.,1,.9,.75,.55,.35,.15,0][i] for i,p_ in enumerate(tl)]
def idle(t):
    """머리를 천천히 저으며 살피고, 금빛 꼬리 아치가 반 박자 늦게 흔들린다"""
    p=t/3.2;return dict(P=fit(nk=sway(p,1.),tl=tail(p,1.),sp=2*S_(p,.1)).ravel(),hd=(17+3*S_(p,-.2),12*S_(p,-.18),4*S_(p,-.1)),jw=3+4*max(0,S_(p,.3))**4,ar=(2.0*S_(p,-.22),0,2.4*S_(p,-.15),1.6*S_(p,-.3)),ay=.012*S_(p,-.1),az=0.,ax=0.)
WT=1.14
def walk(t):
    """몸을 물결처럼 굽이치며 미끄러진다. 금빛 꼬리는 등 뒤에 높이 든다"""
    p=t/WT;nk=[(.02,.34,.18),(.0,.54,.10),(-.01,.75,.01),(-.01,.93,.03),(0,1.04,.15),(0,1.05,.29)];nk=[V(*q_)+V(.045*S_(p,.15-.08*i),.014*S_(2*p,-.05*i),0) for i,q_ in enumerate(nk)]
    return dict(P=slither(S,p,nk,.200,A=.40,lam=.72,back=2.8),hd=(14+3*S_(2*p,-.1),-7*S_(p,-.25),5*S_(p,-.2)),jw=5.,ar=(6+2*S_(2*p,-.1),0,5*S_(p,-.1),4*S_(p,-.25)),ay=-.10+.02*S_(2*p),az=-.04,ax=-.10+.05*S_(p,-.05))
A0=lambda **k:dict(P=fit(**k).ravel())
def clips():
    S.tie()
    def post(G_,T_,q):
        S.post(G_,T_,q);G_['jw']=G_['hd']@E_(float(q.get('jw',4.)),0,0);T_['jw']=T_['hd']+G_['hd']@(RP['jw']-RP['hd'])
        a=np.asarray(q.get('ar',(0,0,0,0)),float);G_['ar0']=E_(a[0],a[1],a[2]);T_['ar0']=RP['ar0']+V(float(q.get('ax',0)),float(q.get('ay',0)),float(q.get('az',0)))
        for i in range(1,6):G_[f'ar{i}']=G_[f'ar{i-1}']@E_(a[0]*.35*float(q.get('sg',1.)),0,a[3]*.9);T_[f'ar{i}']=T_[f'ar{i-1}']+G_[f'ar{i-1}']@(RP[f'ar{i}']-RP[f'ar{i-1}'])
    OPT['post']=post;B=idle(0);R=dict(B)
    n1=[(.16,.45,.10),(.10,.65,-.10),(.02,.86,-.24),(-.01,1.08,-.27),(-.01,1.25,-.17),(0,1.28,-.04)];n2=[(.16,.44,.07),(.12,.65,-.16),(.05,.88,-.33),(.01,1.13,-.38),(0,1.33,-.28),(0,1.36,-.15)]
    n3=[(.15,.45,.14),(.11,.62,.02),(.04,.82,.01),(0,.99,.14),(0,1.05,.34),(0,1.02,.50)];n4=[(.13,.44,.21),(.08,.58,.22),(.03,.73,.32),(0,.85,.50),(0,.90,.73),(0,.89,.90)];n5=[(.13,.44,.22),(.08,.56,.24),(.03,.70,.35),(0,.81,.53),(0,.85,.76),(0,.835,.93)];n6=[(.15,.45,.16),(.09,.63,.06),(0,.82,.04),(-.02,.98,.12),(0,1.07,.28),(0,1.06,.42)]
    AT=track([(0,R),(.16,dict(A0(nk=n1,sp=6),hd=(20,0,0),jw=8.,ar=(-8,0,-2,-2))),(.33,dict(A0(nk=n2,sp=11,z=-.055),hd=(26,0,0),jw=18.,ar=(-15,0,-3,-4))),(.40,dict(A0(nk=n2,sp=12,z=-.065),hd=(24,0,0),jw=28.,ar=(-17,0,-3,-4),az=0.)),(.455,dict(A0(nk=n3,sp=2,z=.02),hd=(4,0,0),jw=50.,ar=(2,0,0,0))),(.50,dict(A0(nk=n4,sp=-8,z=.04),hd=(3,0,0),jw=48.,ar=(16,0,2,3),az=.04)),(.545,dict(A0(nk=n5,sp=-9,z=.04),hd=(11,0,0),jw=12.,ar=(19,0,2,4),az=.04)),(.66,dict(A0(nk=n4,sp=-7,z=.03),hd=(14,8,10),jw=8.,ar=(13,0,1,2))),(.82,dict(A0(nk=n6,sp=-2,z=.01),hd=(16,3,3),jw=6.,ar=(4,0,0,0))),(1.,R)],1.)
    h1=[(.15,.44,.06),(.07,.64,-.15),(-.06,.84,-.28),(-.11,1.02,-.29),(-.07,1.16,-.18),(-.03,1.20,-.05)];h2=[(.16,.45,.10),(.06,.63,-.07),(-.08,.81,-.15),(-.12,.98,-.11),(-.06,1.09,.0),(-.01,1.09,.13)]
    HT=track([(0,R),(.06,dict(A0(nk=h1,z=-.04,sp=4),hd=(-20,-14,-14),jw=34.,ar=(-10,0,-8,-3),az=-.04)),(.16,dict(A0(nk=h2,z=-.03),hd=(26,8,8),jw=14.,ar=(7,0,4,3))),(.29,dict(A0(),hd=(12,2,2),jw=6.,ar=(-3,0,-2,-1))),(.44,R)],.44)
    d1=[(.15,.45,.06),(.09,.66,-.14),(0,.90,-.27),(0,1.12,-.27),(.01,1.29,-.15),(.02,1.34,-.02)];d2=[(.14,.44,.14),(.03,.61,.04),(-.13,.77,.0),(-.25,.90,.06),(-.29,.93,.20),(-.29,.89,.34)];d3=[(.13,.42,.22),(-.03,.50,.24),(-.21,.53,.26),(-.37,.49,.34),(-.46,.40,.47),(-.49,.30,.60)];d4=[(.13,.39,.25),(-.04,.42,.33),(-.22,.33,.40),(-.38,.20,.48),(-.49,.125,.60),(-.54,.105,.74)]
    t1=[(-.66,.62,.44),(-.60,.67,.38),(-.56,.74,.32),(-.62,.78,.27),(-.72,.70,.24),(-.74,.56,.21),(-.68,.42,.17),(-.62,.28,.14)];t2=[(-.98,.06,.62),(-.90,.06,.60),(-.84,.06,.54),(-.84,.07,.46),(-.86,.08,.38),(-.82,.10,.30),(-.74,.14,.22),(-.64,.17,.15)]
    DT=track([(0,R),(.12,dict(A0(nk=d1),hd=(-26,10,6),jw=44.,sg=1.,ar=(-10,0,-4,-3),limp=0.)),(.38,dict(A0(nk=d2,flat=.3),hd=(22,-6,-12),jw=28.,ar=(-14,0,-6,-3),sg=.6,limp=.15)),(.62,dict(A0(nk=d3,tl=t1,flat=.9),hd=(16,-4,-30),jw=20.,ar=(-50,0,-8,-2),sg=.1,ay=-.08,limp=.7)),(.84,dict(A0(nk=d4,tl=t2,flat=1.6),hd=(6,0,-46),jw=24.,ar=(-86,0,-8,-1),sg=0.,ay=-.225,ax=.02,az=-.06,limp=1.)),(.94,dict(A0(nk=[V(*x)+V(0,.02*i/5,0) for i,x in enumerate(d4)],tl=t2,flat=1.6),hd=(-4,0,-44),jw=18.,ar=(-81,0,-8,-1),ay=-.22)),(1.08,dict(A0(nk=d4,tl=t2,flat=1.6),hd=(6,3,-49),jw=16.,ar=(-86.5,0,-8,-1),ay=-.225)),(1.6,dict(hd=(6,4,-50),jw=14.,limp=1.))],1.6)
    return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.86,1.10,1.10)
