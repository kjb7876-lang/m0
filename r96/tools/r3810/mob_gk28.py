"""시간수문장 28(gate28): 얼음빛 큰 비늘을 두른 굵은 똬리. 겹겹의 뾰족한 비늘 투구를 쓴 머리, 몸을 따라 너덜거리는 청동빛 막, 곁에 솟은 갈고리 사슬. 똬리를 조였다가 머리를 들이받듯 뻗어 문다."""
from snake import *
from bake import fbm,mixc,field,finish,noise3
NK=[(.20,.68,.10),(.10,.80,-.08),(-.04,.95,-.16),(-.06,1.06,-.06),(0,1.085,.09)]
TL=[(-.62,.82,.36),(-.56,.66,.40),(-.62,.48,.34),(-.66,.32,.20)]
UP=.15
def path(k=1.,nk=NK,tl=TL,sp=0.,z=0.,flat=0.):
    a=loop(.47*k,.215,-80+sp,-420+sp,9,(0,z),y1=.330-.05*flat,r1=.43*k);b=loop(.37*k,.405-.045*flat,-452+sp,-700+sp,7,(0,z),r1=.22*k,y1=.585+UP-(.08+UP/2.6)*flat)
    return [V(*p) for p in tl]+a+b+[V(*p)+V(0,UP*(1-flat/2.6),0) for p in nk]
def rest():
    """묶는 자세: 뒤로 곧게 뻗었다가 넉넉하게 휘어 올라오는 길. 목 끝(머리가 붙는 곳)은 쉬는 자세와 같다"""
    return [V(.08,.23,z) for z in(-4.6,-3.4,-2.4,-1.7,-1.25)]+[V(.08,.27,-.90),V(.07,.41,-.60),V(.03,.68,-.43),V(-.02,.97,-.30)]+[V(*p)+V(0,UP,0) for p in NK[-2:]]
def fit(**k):return fitk(S,lambda s:path(s,**k),LN)
RD=lambda f:float(np.interp(f,[0,.04,.10,.18,.30,.42,.56,.68,.78,.88,.95,1.],[.125,.140,.165,.178,.186,.186,.200,.205,.170,.110,.055,.010]))
S=None;LN=0
def skeleton():
    global S,LN
    human(hip=.76,spine=.86,chest=.98,neck=1.22,head=1.30,sx=.10,sy=1.05,sz=0.,el=(.20,.90,0),wr=(.24,.78,.05),tx=.05,ty=.72,kn=(.05,.45,.02),an=(.05,.12,0),toe=.06)
    S=Snake(path(),26,RD,rest=rest());LN=S.len(S.dense(path(),6));J['jw']=('hd',J['hd'][1]+V(0,-.07,.04))
    b=min(range(8,23),key=lambda i:np.linalg.norm(S.XI[i]-V(.38,.52,-.06)));CN0[:]=[b,*CNP];CNP[:]=[S.rel(p,b) for p in CNP];chain('cn',f's{b}',CNP,K=170.,C=10.,g=.10,vmax=6.,lay=1,tip=(35.,0.,-118.))
CN0=[]
CNP=[(.42,.64,-.02),(.56,.80,.02),(.61,1.00,.03),(.575,1.20,.04),(.46,1.31,.05)]
sect=lambda f,a:(1.04,.94)
G=None
def shape():
    global G
    S.tie();S.tube(104,20,'body',1,sect,den=.72);H=J['hd'][1]
    # 몸을 따라 너덜거리는 막
    fin(S,.05,.34,.45,lambda x:.095*(.6+.4*np.sin(np.pi*x)),'fin',11,n=26,lay=.7,sect=sect);fin(S,.10,.46,-.70,lambda x:.095*np.sin(np.pi*(x*.9+.05))+.03,'fin',12,n=32,lay=.6,sect=sect);fin(S,.36,.80,1.25,lambda x:.17*abs(np.sin(np.pi*(x*3.6+.1)))+.004,'fin',13,n=44,lay=1.15,sect=sect,wf=12.);fin(S,.40,.72,.25,lambda x:.13*abs(np.sin(np.pi*(x*2.7+.45)))+.004,'fin',15,n=34,lay=.9,sect=sect,wf=10.);fin(S,.45,.93,-1.10,lambda x:.11*abs(np.sin(np.pi*(x*4.3+.2)))+.004,'fin',14,n=36,lay=.5,sect=sect,wf=11.)
    # 목과 둘째 똬리를 겹겹이 덮는 해진 막(원화의 층층 망토)
    for i,(f0,f1,a_,h_) in enumerate(((.045,.20,1.35,.15),(.06,.22,-1.35,.15),(.13,.27,1.45,.16),(.14,.28,-1.45,.14),(.24,.36,1.05,.13))):fin(S,f0,f1,a_,lambda x,h_=h_,i=i:h_*(.35+.65*abs(np.sin(np.pi*(x*2.3+.2+.3*i)))),'fin',40+i,n=22,lay=1.1 if a_>0 else -1.1,sect=sect,wave=.25,wf=10.)
    # 목덜미와 꼬리 끝의 뾰족한 비늘
    for i,f in enumerate(np.linspace(.03,.20,5)):
        for j,a in enumerate((0,1.05,-1.05) if i%2==0 else (.55,-.55,1.5,-1.5)):S.blade(f,a,.23,.095,.085,'ice',100+i*5+j,lift=.55,fold=.55,sect=sect,n=6,den=1.5,prof=(.72,1.,1.,.80,.50,.02),th=.010)
    for i,f in enumerate((.90,.935,.965)):
        for j,a in enumerate((0,1.6,-1.6,3.1)):S.blade(f,a+.5*(i%2),.20,.060,.070,'ice',140+i*4+j,lift=.7,fold=.5,sect=sect,n=6,den=1.1,th=.008)
    # 갈고리 사슬
    t=np.linspace(0,3.55,9);P=np.array([cr([V(*p) for p in CNP],x) for x in t])
    for i in range(8):
        c=(P[i]+P[i+1])/2;y=nz(P[i+1]-P[i]);x=nz(np.cross(y,V(0,0,1) if i%2 else V(1,.2,0)));k=min(3,int((t[i]+t[i+1])/2));link(c,np.stack([x,y,np.cross(x,y)],1),.045,.080,.0195,f'cn{k}','iron',170+i)
    # 머리
    G=g=Grid(H+V(-.24,-.21,-.20),H+V(.62,.30,.42),.0062);p=lambda x,y,z:H+V(x,y,z)
    g.cone('skull',p(0,.02,-.10),p(0,.035,.08),.125,.128,.01,(1.12,.92,1));g.cone('skull',p(0,.035,.08),p(0,-.040,.315),.115,.045,.04,(1.12,.78,1));g.cone('skull',p(0,-.010,.315),p(0,-.060,.352),.030,.012,.02)   # 부리
    for s in (1,-1):
        g.cone('skull',p(s*.095,-.03,.0),p(s*.085,-.045,.13),.055,.040,.03);g.cone('skull',p(s*.05,.085,.06),p(s*.108,.040,.215),.026,.015,.014);g.cone('skull',p(s*.092,.012,.190),p(s*.094,.006,.165),.018,.018,.006,cut=True);g.cone('eye',p(s*.086,.014,.166),p(s*.084,.011,.196),.021,.021,.004);g.cone('fang',p(s*.040,-.062,.272),p(s*.038,-.130,.285),.013,.002,.003)
    g.slab('skull',p(0,-.112,.18),np.eye(3),(.10,.040,.20),.01,cut=True,sm=.012)
    g.cone('jaw',p(0,-.092,.03),p(0,-.105,.13),.080,.070,.01,(1.12,.50,1));g.cone('jaw',p(0,-.105,.13),p(0,-.098,.288),.070,.034,.02,(1.12,.44,1));g.cone('gut',p(0,-.072,.04),p(0,-.078,.25),.070,.040,.01,(1.1,.30,1))
    # 사슬 끝 갈고리
    e=V(*CN0[-1]);Q_=np.array([S.rel(e+V(*d),CN0[0]) for d in ((.055,-.03,-.01),(-.01,.045,0),(-.10,.050,.01),(-.165,-.02,.015),(-.165,-.10,.02))]);g5=Grid(Q_.min(0)-.06,Q_.max(0)+.06,.0062);globals()['G5']=g5;g5.tube('hook',list(Q_),[.028,.037,.033,.024,.005],.006,tw=.10);g5.F['all']=g5.F['hook'];part(g5,['hook'],420,'cn3','hook',1.)
    g.F['all']=np.min([g.F[k] for k in ('skull','jaw')],0)
    part(g,['skull'],1300,'hd','skull',2.);part(g,['jaw'],500,'jw','skull',1.2);part(g,['gut'],120,'hd','gut',.6);part(g,['eye'],100,'hd','eye',.8);part(g,['fang'],100,'hd','fang',.6)
    # 비늘 투구: 이마에서 뒤로 갈수록 커지는 겹
    rows=[(.300,.030,(0,),.130,.050),(.235,.052,(.75,-.75),.140,.056),(.205,.066,(0,1.45,-1.45),.175,.074),(.140,.092,(.62,-.62),.190,.086),(.085,.108,(0,1.20,-1.20),.215,.100),(.020,.122,(.60,-.60,1.72,-1.72),.230,.104),(-.040,.130,(0,1.12,-1.12),.250,.116),(-.090,.126,(.56,-.56,1.65,-1.65),.235,.105)]
    n_=0
    for z0,r0,an,l,w_ in rows:
        for a in an:d=V(np.sin(a)*1.12,np.cos(a)*.95,0);r_=np.linspace(.02,.20,120)[:,None];o_=p(0,.0,z0);h_=np.where(g.at('skull',o_+d*r_)<0)[0];b=o_+d*(r_[h_[-1],0] if len(h_) else r0);t=np.linspace(0,1,6)[:,None];leaf(b+d*((-.012+.052*t+.040*t*t)*(l/.2)+t*l*float(np.interp(z0,[.02,.10,.16,.30],[0,.28,.52,.40])))+V(0,0,-1)*t*l,np.interp(t[:,0],[0,.25,.5,.75,1],[.70,1.,.86,.48,.01])*w_,nz(d+V(0,0,.4)),lambda x:{'hd':1.},'ice',200+n_,fold=.62,th=.012,nu=1,jag=.03,den=1.9);n_+=1
TC=dict(moss=V(50,70,78),deep=V(20,38,54),ice=V(66,108,128),pale=V(134,160,170),brz=V(104,84,56),brzh=V(172,146,100),mem=V(82,74,56),memd=V(40,38,32),iron=V(132,98,68))
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);f0,f1=fbm(q,4,1),fbm(q,16,2);l=np.clip(n@V(-.42,.80,.43),-.6,1)
    if k=='eye':return np.tile(V(255,206,96),(m,1))
    if k=='gut':return np.tile(V(52,22,24),(m,1))
    if k=='fang':return np.tile(V(216,206,182),(m,1))
    if k=='iron':return mixc(np.tile(TC['iron'],(m,1)),(214,164,108),np.clip(.25+f1+n[:,1]*.4,0,1)*.7)*(.80+.45*l)[:,None]
    if k=='body':
        a,s=lu[:,0],lu[:,1];h,t,e=scales(a,s,None,n=8,ln=.165);fr=1-s/S.L;g_=np.linspace(.3,.85,60);fc=g_[np.argmax(S.at(S.CI,g_)[0]@V(-.35,0,1))];fz=np.clip(1.5-np.abs(fr-fc)/.085,0,1);b=mixc(np.tile(TC['ice'],(m,1)),TC['deep'],np.clip(.30-f0*1.3+(h-.5)*.5,0,1)*.85);b=mixc(b,TC['moss'],np.clip(.82-fz*1.1+f0*.5,0,.85));b=mixc(b,TC['pale'],np.clip((t-.30)*1.2,0,1)*np.clip(e*1.5,0,1)*np.clip(.10+fz*.55+n[:,1]*.30+f0*.6,0,1)*.85);b=mixc(b,TC['pale']*1.12,fz*np.clip(.55+f0*.8,0,1)*.75)
        ck=np.clip(1-np.abs(fbm(q,22,5))/.05,0,1);b=mixc(b,TC['deep'],ck*.35);b=b*np.interp(t,[0,.16,.45,1],[.40,.78,1.04,1.12])[:,None]*(.70+.56*h)[:,None];b=mixc(b,TC['brz'],np.clip(1-e/.26,0,1)*.75);b=mixc(b,(18,18,20),np.clip(1-e/.17,0,1)*.88);return b*(.62+.54*l)[:,None]*(1-.42*S.occ(a,s))[:,None]
    if k=='ice':
        u,t=lu[:,0],lu[:,1];b=mixc(np.tile(TC['ice'],(m,1)),TC['pale'],np.clip(.15+t*.55+(u>0)*.35+f0*.6,0,1));b=b*np.where(u>0,1.06,.68)[:,None];b=mixc(b,(206,214,206),np.clip(1-np.abs(u)/.07,0,1)*.6);b=mixc(b,TC['deep'],np.clip((np.abs(u)-.84)/.12,0,1)*.65);b=mixc(b,TC['deep'],np.clip(1-np.abs(fbm(q,26,5))/.05,0,1)*.4);b=b*np.interp(t,[0,.2,.5,1],[.45,.78,1.,1.1])[:,None]*(.70+.44*l)[:,None];return b*np.where(I>=p['half'],.45,1.)[:,None]
    if k=='fin':
        u,x=lu[:,0],lu[:,1];b=mixc(np.tile(TC['memd'],(m,1)),TC['mem'],np.clip(.25+u*.9+f0*.6,0,1));b=mixc(b,TC['brzh'],np.clip((u-.84)/.16,0,1)*.45);r=np.sin(x*150+f1*4);b=b*(1-.28*np.clip(r,0,1))[:,None];return b*(.70+.45*np.abs(l))[:,None]
    q2,N,ao,cv,cw=field(G5 if k=='hook' else G,q,n)
    if k=='hook':b=mixc(np.tile(TC['iron'],(m,1)),TC['brzh'],np.clip(.3+f1+cv,0,1)*.6);return finish(b,N,n,ao,cv,cw,1.,.6)
    x=q2-J['hd'][1];b=mixc(np.tile(TC['ice'],(m,1)),TC['deep'],np.clip(.42-f0-f1*.5,0,1));h,t,e=scales(np.arctan2(x[:,0],x[:,1]+.02)/np.pi,x[:,2],None,n=9,ln=.058);b=b*np.interp(t,[0,.2,1],[.66,.95,1.16])[:,None];b=mixc(b,(20,22,24),np.clip(1-e/.2,0,1)*.55);b=mixc(b,TC['pale'],np.clip(cv*1.3+cw*.2+.2,0,1)*.7);b=mixc(b,TC['brzh'],np.clip(1-np.abs(x[:,1]+.066)/.008,0,1)*(x[:,2]>.06)*.5);ey=np.clip(1.25-np.linalg.norm((x-V(0,.012,.18))*V(0,1,1)+0,axis=1)/.10,0,1);mz=np.clip((x[:,2]-.08)/.12,0,1);w=np.maximum(ey,mz*.8);b=mixc(b,TC['pale']*1.05,w*(.55+f0*.5).clip(0,1));return finish(b,N,n,ao*(1-.65*w),cv,cw,1.1,1-.6*w)
def sway(t,A,base=NK):
    return [V(*p_)+V(.038*S_(t,-.07*i),.022*S_(2*t,-.05*i-.1),.032*S_(t,.25-.07*i))*A*[0,.2,.6,.9,1.][i] for i,p_ in enumerate(base)]
def tail(t,A,tl=TL):return [V(*p_)+V(.04*S_(2*t,-.10*(3-i)),.025*S_(t,.1*i),.04*S_(t,-.12*(3-i)+.2))*A*[1.,.55,.2,0][i] for i,p_ in enumerate(tl)]
def idle(t):
    """무거운 똬리가 천천히 조였다 풀리고, 투구 쓴 머리가 고개를 끄덕이며 겨눈다"""
    p=t/3.2;return dict(P=fit(nk=[x+V(0,.018*S_(p),0) for x in sway(p,1.)],tl=tail(p,1.),sp=3*S_(p,.1)).ravel(),hd=(15+4*S_(p,-.2),10*S_(p,-.18),3*S_(p,-.1)),jw=3+4*max(0,S_(p,.3))**4)
WT=1.20
def walk(t):
    """굵은 몸을 크게 굽이치며 밀고 나간다"""
    p=t/WT;nk=[(.02,.40,.20),(0,.60,.10),(-.01,.80,.04),(0,.94,.14),(0,.975,.29)];nk=[V(*q_)+V(.04*S_(p,.15-.08*i),.016*S_(2*p,-.05*i),0) for i,q_ in enumerate(nk)]
    return dict(P=slither(S,p,nk,.236,A=.27,lam=1.08,back=2.7,w0=.5),hd=(13+3*S_(2*p,-.1),-7*S_(p,-.25),5*S_(p,-.2)),jw=5.)
A0=lambda **k:dict(P=fit(**k).ravel())
def clips():
    S.tie()
    def post(G_,T_,q):S.post(G_,T_,q);G_['jw']=G_['hd']@E_(float(q.get('jw',4.)),0,0);T_['jw']=T_['hd']+G_['hd']@(RP['jw']-RP['hd'])
    OPT['post']=post;B=idle(0);R=dict(B)
    n1=[(.20,.62,.06),(.14,.78,-.14),(.0,.98,-.27),(-.02,1.13,-.22),(0,1.18,-.08)];n2=[(.20,.61,.02),(.16,.80,-.20),(.03,1.03,-.36),(0,1.20,-.32),(0,1.26,-.18)]
    n3=[(.18,.60,.12),(.12,.74,.02),(.03,.90,.10),(0,.98,.28),(0,.98,.45)];n4=[(.14,.60,.24),(.08,.70,.33),(.02,.80,.50),(0,.84,.72),(0,.83,.92)];n5=[(.14,.59,.25),(.08,.68,.35),(.02,.76,.53),(0,.79,.76),(0,.77,.96)];n6=[(.18,.61,.15),(.10,.74,.06),(0,.89,.10),(0,.98,.24),(0,.99,.40)]
    AT=track([(0,R),(.16,dict(A0(nk=n1,sp=8),hd=(22,0,0),jw=6.)),(.33,dict(A0(nk=n2,sp=15,z=-.055),hd=(28,0,0),jw=16.)),(.40,dict(A0(nk=n2,sp=17,z=-.065),hd=(26,0,0),jw=26.)),(.455,dict(A0(nk=n3,sp=2,z=.03),hd=(6,0,0),jw=48.)),(.50,dict(A0(nk=n4,sp=-9,z=.07),hd=(4,0,0),jw=46.)),(.545,dict(A0(nk=n5,sp=-11,z=.08),hd=(12,0,0),jw=10.)),(.66,dict(A0(nk=n4,sp=-9,z=.07),hd=(14,-8,-10),jw=6.)),(.82,dict(A0(nk=n6,sp=-3,z=.02),hd=(16,-3,-3),jw=5.)),(1.,R)],1.)
    h1=[(.18,.62,.04),(.10,.77,-.18),(-.08,.92,-.30),(-.14,1.05,-.22),(-.08,1.12,-.08)];h2=[(.19,.61,.08),(.08,.74,-.10),(-.10,.86,-.18),(-.14,.95,-.06),(-.06,.97,.09)]
    HT=track([(0,R),(.06,dict(A0(nk=h1,z=-.05,sp=5),hd=(-18,-12,-14),jw=30.)),(.16,dict(A0(nk=h2,z=-.035),hd=(24,8,8),jw=12.)),(.29,dict(A0(),hd=(12,2,2),jw=6.)),(.44,R)],.44)
    d1=[(.18,.62,.04),(.12,.79,-.16),(.0,.98,-.28),(0,1.12,-.22),(.02,1.20,-.09)];d2=[(.18,.59,.14),(.04,.72,.04),(-.16,.84,.04),(-.28,.88,.18),(-.30,.84,.33)];d3=[(.18,.55,.22),(.02,.62,.26),(-.18,.62,.32),(-.34,.54,.44),(-.40,.44,.58)];d4=[(.18,.52,.26),(.02,.54,.36),(-.17,.44,.46),(-.32,.29,.58),(-.38,.21,.72)]
    t1=[(-.80,.56,.42),(-.74,.46,.40),(-.70,.34,.30),(-.66,.27,.18)];t2=[(-1.0,.07,.40),(-.92,.09,.34),(-.80,.15,.25),(-.68,.215,.15)]
    DT=track([(0,R),(.12,dict(A0(nk=d1),hd=(-24,10,6),jw=40.,limp=0.)),(.38,dict(A0(nk=d2,flat=.3),hd=(20,-6,-10),jw=26.,limp=.55)),(.62,dict(A0(nk=d3,tl=t1,flat=1.2),hd=(16,-4,-22),jw=18.,limp=1.)),(.84,dict(A0(nk=d4,tl=t2,flat=2.6),hd=(8,0,-34),jw=22.,limp=1.)),(.94,dict(A0(nk=[V(*x)+V(0,.018*i/4,0) for i,x in enumerate(d4)],tl=t2,flat=2.5),hd=(-2,0,-32),jw=17.)),(1.08,dict(A0(nk=d4,tl=t2,flat=2.6),hd=(8,3,-36),jw=15.)),(1.6,dict(hd=(8,4,-37),jw=13.,limp=1.))],1.6)
    return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.90,1.12,1.10)
