"""격리실 감염 의료인(infectedMedic): 회녹색 두건과 긁힌 얼굴 가리개, 핏줄 모양 얼룩이 번진 두꺼운 방호복과 앞치마, 검은 장갑 한 짝. 배를 감싸 쥐고 비틀거리다 한 손을 뻗어 붙든다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
from mob_patient import hand,armw
HC=V(0,1.538,.058);HS=1.20
def skeleton():
    human(hip=.90,spine=1.02,chest=1.17,neck=1.375,head=1.418,sx=.190,sy=1.350,sz=-.015,el=(.285,1.095,-.030),wr=(.345,.865,.020),tx=.095,ty=.87,kn=(.115,.485,.030),an=(.125,.100,-.020),toe=.175,palm=.070,fingers=True)
    ring(10,1.00,.178,.155,.46,(.060,.105),K=80.,C=8.,g=.5)
G=Grid((-.46,-.01,-.32),(.46,1.50,.34),.0058);H=Grid((-.22,1.29,-.23),(.22,1.76,.26),.0046)
def shape():
    g=G;h=H;p_=lambda x,y,z:HC+V(x,y,z)*HS
    # 두건: 주름진 천, 얼굴 자리는 비움
    h.cone('hood',p_(0,.030,-.018),p_(0,.0301,-.018),.108*HS,.108*HS,.02,(.98,1.0,1.12),wr(.007,7,.6,.4));h.cone('hood',p_(0,.010,-.026),p_(0,-.090,-.040),.102*HS,.094*HS,.05,(1.02,1,1.05),wr(.009,9,1.7,.7));h.cone('hood',(0,1.435,-.020),(0,1.345,-.026),.118,.150,.05,(1.12,1,1),wr(.011,11,.4,.5));h.cone('hood',(-.05,1.40,-.115),(.05,1.40,-.115),.050,.050,.04,(1,1,1),wr(.008,14,.9,.6))
    h.cone('hood',p_(0,.018,.150),p_(0,-.050,.150),.074*HS,.066*HS,.004,(1.02,1,1),cut=True)
    h.ball('face',p_(0,-.008,.012),.086*HS,.01,(.93,1.10,1.02))
    # 얼굴 가리개: 앞으로 굽은 판과 테, 마스크
    def shield(x,y,z,t):
        X,Y,Z=(x-HC[0])/HS,(y-HC[1])/HS,(z-HC[2])/HS;r=np.sqrt((X/1.02)**2+(Z+.004-.10*(-Y))**2);return np.maximum(np.maximum(np.maximum(np.abs(r-.126)-t,np.abs(Y+.006)-.050),.055-Z),np.abs(X)-.080)*HS
    h.add('vis',p_(-.12,-.09,.03),p_(.12,.08,.16),lambda x,y,z:shield(x,y,z,.0045),.001)
    for y in (.047,-.058):
        P=[p_(np.sin(a)*.128,y,np.cos(a)*.126-.004+(.10*(-y))) for a in np.linspace(-.76,.76,9)];h.tube('rim',P,[.0078]*9,.002)
    for s in (1,-1):h.cone('rim',p_(s*.088,.047,.088),p_(s*.088,-.058,.098),.0075,.0075,.004)
    h.cone('mask',p_(0,-.052,.082),p_(0,-.096,.050),.050*HS,.034*HS,.02,(1.05,1,1),lambda t,a:.005*np.sin(t*16))
    h.F['all']=np.min([h.F[k] for k in('hood','face','rim','mask','vis')],0)
    # 방호복: 두껍고 구김진 몸통
    g.cone('gown',(0,1.290,-.018),(0,1.08,-.002),.150,.160,.05,(1.14,1,.95),wr(.010,11,.7,.7));g.cone('gown',(-.132,1.325,-.020),(.132,1.325,-.020),.068,.068,.05);g.cone('gown',(0,1.09,-.002),(0,.98,.0),.160,.168,.05,(1.12,1,.96),wr(.010,12,1.9,.6));g.cone('gown',(0,1.30,-.045),(0,1.400,-.038),.105,.080,.05,(1.1,1,1))
    g.cone('neckin',(0,1.30,.0),(0,1.44,.004),.098,.074,.02,(1.1,1,1))
    for n,s in (('L',1),('R',-1)):
        a,e,w,t,k,c=(J[q+n][1] for q in ('ua','fa','ha','th','si','ft'));T=TOE[n];d=nz(w-e);u_=nz(e-a)
        g.cone('sleeve',a+V(-s*.010,-.010,0),e,.076,.070,.05,fold=wr(.011,17,1.3+s,1.));g.cone('sleeve',e,e*.42+w*.58,.070,.076,.03,fold=wr(.011,17,2.4+s,.9));g.cone('sleeve',e*.42+w*.58,e*.20+w*.80,.076,.044,.02,fold=wr(.007,20,.4+s,.9));g.cyl('sleeve',e*.22+w*.78,e*.02+w*.98,.0415,.0400,rd=.004,sm=.010,hollow=.006)
        hand(g,n,s,w,d,1.12);g.cone('ha'+n,e*.3+w*.7,w+d*.02,.030,.031,.01)
        g.cone('pant',t+V(0,.02,0),k,.094,.078,.05,(1,1,1.06),wr(.009,15,.5+s,1.));g.cone('pant',k,k*.48+c*.52,.078,.084,.04,(1,1,1.06),wr(.011,15,1.4+s,.9));g.cone('pant',k*.48+c*.52,k*.36+c*.64,.082,.054,.02)
        g.cone('wrap',k*.44+c*.56,c+V(0,.01,0),.0560,.0500,.01,(1,1,1.08),lambda t,a:.0045*np.sin(t*34+a))
        g.cone('ft'+n,c+V(0,-.002,0),c+V(0,-.040,0),.0560,.0580,.02,(1,1,1.12));g.cone('ft'+n,c+V(0,-.045,-.030),T+V(0,.030,-.055),.054,.050,.03,(1.04,1,1));g.cone('ft'+n,T+V(0,.034,-.070),T+V(0,.022,-.018),.055,.048,.03,(1.10,.95,1));o=.5*(c+T);g.slab('ft'+n,V(o[0],.012,o[2]-.006),np.eye(3),(.0560,.012,.142),.005,ch=.035,sm=.002);g.cyl('ft'+n,c+V(0,.018,0),c+V(0,-.004,0),.0600,rd=.006,sq=(1,1.10))
    g.cone('pant',(-.03,.93,-.004),(.03,.93,-.004),.112,.112,.05,(1.1,1,.95))
    for n in 'LR':g.F['arm'+n]=np.min([g.F[k+n] for k in('ha','k1','k2','tb')]+[g.F['sleeve']],0)
    g.F['all']=np.min([g.F[k] for k in('gown','sleeve','pant','neckin','wrap','ftL','ftR')],0)
    p=lambda k,t,b,kind='cloth',gg=g,**z:part(gg,k if isinstance(k,list) else [k],t,b,kind,id=k if isinstance(k,str) else k[0],**z)
    p(['gown','sleeve','pant'],4300,gownw,ao='all');p('neckin',160,'neck','hood',ao='all');p('hood',1500,hw,'hood',h,ao='all',den=1.2);p('face',200,'head','dark',h,ao='all');p('vis',260,'head','vis',h,ao='all',den=1.8);p('rim',330,'head','dark',h,ao='all');p('mask',240,'head','mask',h,ao='all',den=1.5)
    for n in 'LR':
        gl='white' if n=='L' else 'black';p('ft'+n,520,lambda P,n=n:boot(P,n),'boot',ao='all')
        for k,t in (('ha',360),('k1',260),('k2',250),('tb',130)):p(k+n,t,k+n,gl,ao='arm'+n,den=1.05)
    p('wrap',420,lambda P:wbody(P),'wrap',ao='all')
    # 앞치마: 가슴판, 어깨끈, 등에서 엇갈린 끈
    Y=np.linspace(1.300,1.030,7);plate(g,['gown'],[[(x*(.080+.052*np.clip((1.300-y)/.12,0,1)**.6+.010*np.sin(y*40)),y-.012*(1-x*x)*(y>1.28)) for x in (1,.6,.2,-.2,-.6,-1)] for y in Y],lambda A:wbody(A,.04,ARM),'bib',3,off=.010,th=.012)
    for s in (1,-1):
        for zs,A_,B_ in ((1,(.088,1.280),(.128,1.395)),(-1,(.118,1.395),(-.120,1.060))):
            nn=nz(V(B_[1]-A_[1],-(B_[0]-A_[0])));plate(g,['gown','sleeve'],[[(s*(A_[0]*(1-t)+B_[0]*t+nn[0]*.024*u),A_[1]*(1-t)+B_[1]*t+nn[1]*.024*u) for u in((1,0,-1) if s>0 else (-1,0,1))] for t in np.linspace(0,1,8 if zs<0 else 4)],lambda A:wbody(A,.04,ARM),'strap',7+s+zs,off=.010+.004*(s>0),th=.010,zs=zs)
    a,e=J['uaR'][1],J['faR'][1];o=nz(V(-1,.2,.15));leaf([a*.86+e*.14+o*.070,a*.62+e*.38+o*.082,a*.42+e*.58+o*.080],[.036,.040,.036],o,lambda t:{'uaR':1.},'bib',31,fold=.30,th=.006,nu=2,jag=.18)   # 팔에 덧댄 조각
    # 자락: 뒤와 옆의 방호복, 앞을 덮는 앞치마
    drape(g,['gown','pant'],0,2*np.pi,34,7,1.050,lambda u:.600+.016*np.sin(u*2*np.pi*3+1),.010,lambda u:.17,'tail',21,ns=10,seg0=.47,L0=.50,wav=.014,th=.014,jag=.02,over=.60,den=1.05)
    drape(g,['gown','pant'],-1.18,1.18,14,7,1.060,lambda u:.545+.010*np.sin(u*6),.034,lambda u:.20,'apron',22,ns=10,seg0=.47,L0=.50,wav=.012,th=.017,jag=.0,over=.60,den=1.15)
ARM=[k+n for k in('ua','fa','ha') for n in 'LR']
def gownw(P):
    a=[k+n for k in('fa','ha') for n in 'LR'];f=np.clip((np.minimum(G.at('gown',P),G.at('pant',P))-G.at('sleeve',P))/.030+.35,0,1)[:,None];return top4(wbody(P)*f+wbody(P,skip=a+['uaL','uaR'])*(1-f))
def hw(P):
    t=np.clip((P[:,1]-1.385)/.075,0,1);t=t*t*(3-2*t);b=np.clip((1.395-P[:,1])/.05,0,1);W=np.zeros((len(P),len(NAMES)));W[:,IX['head']]=t;W[:,IX['neck']]=(1-t)*(1-b);W[:,IX['chest']]=(1-t)*b;return W
def boot(P,n):
    W=np.zeros((len(P),len(NAMES)));t=np.clip((P[:,1]-.100)/.05,0,1);t=t*t*(3-2*t);W[:,IX['si'+n]]=t;W[:,IX['ft'+n]]=1-t;return W
WH=V(214,206,186)
def cl(q,base,f0,f1,f2,cv,cw,ao,red=1.):
    """때 묻은 흰 천: 갈라져 번지는 검은 핏줄과 주홍 얼룩"""
    m=len(q);w=noise3(q*V(1,.4,1),70,3);c=mixc(np.tile(base,(m,1)),base*V(.70,.69,.66),np.clip(.30+f0*.8+.3*f1,0,1)*.6);c=mixc(c,(238,232,214),np.clip(cv*1.2+cw*.10+.2*f2-.05,0,1)*.5)
    v=np.minimum(np.abs(noise3(q+.02*f1[:,None],11,5)+.45*noise3(q,27,2)),1.6*np.abs(noise3(q,23,9)+.4*noise3(q,50,4)));z=np.clip(fbm(q,4,12)*1.7+.25,0,1);r=np.clip(1-v/.17,0,1)*z
    c=mixc(c,(172,74,48),np.clip(1-v/.42+.5*f1,0,1)*np.clip(fbm(q,7,15)*2.2-.35,0,1)*.85*red);c=mixc(c,(52,44,42),r*.72*red);c=mixc(c,(120,112,98),np.clip(ao*1.1-.25+.25*f1,0,1)*.5);
    if red>.9:   # 게임 크기에서도 읽히는 큰 얼룩 셋: 가슴, 앞자락, 왼 소매
        for a,R in (((-.035,1.165,.17),.085),((.085,.760,.24),.120),((.330,.980,.0),.070),((-.150,.800,-.16),.100)):
            r=np.linalg.norm((q-V(*a))*V(1,.72,.6),axis=1)/R+.55*f1+.40*noise3(q,30,8);c=mixc(c,(150,50,34),np.clip((1.05-r)/.22,0,1)*.80);c=mixc(c,(74,26,24),np.clip((.62-r)/.30,0,1)*.80)
    return c*(1+.05*w)[:,None]
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k in('tail','apron','bib','strap'):
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,5,2),fbm(q,14,1),fbm(q,50,4);c=cl(q,WH*(1.05 if k!='tail' else .92),f0,f1,f2,0*f1,0*f1,.05+0*f1,.35 if k=='strap' else 1.);sh=.92+.26*np.clip(n@V(-.45,.45,.75),-.5,1);inn=I>=p['half'];e=np.clip((abs(u)-.90)/.06,0,1);s=1+0*u
        if k in('tail','apron'):
            a=np.arctan2(q[:,0],q[:,2]);fd=np.sin(a*(8 if k=='tail' else 5)+1.6*np.sin(t*2.4+a*2)+1.1*f0);s=(1+.20*fd*np.clip(t*1.8,.2,1))*np.clip(.62+t*1.1,0,1);e=np.maximum(e*(k=='apron'),np.clip((t-.93)/.05,0,1));c=mixc(c,(96,80,68),np.clip((t-.78)/.22+.6*f1-.25,0,1)*.45)
        else:e=np.maximum(e,np.maximum(np.clip((t-.95)/.04,0,1),np.clip((.05-t)/.04,0,1))*(k=='bib'))
        c=mixc(c,(118,108,98),e*.45);return c*np.where(inn,.72,1.)[:,None]*(s*sh)[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,14,1),fbm(Q,55,4);x,y,z=q.T;X,Y,Z=((q-HC)/HS).T
    if k=='hood':
        c=mixc(np.tile(V(112,120,112),(m,1)),(66,72,70),np.clip(.4+f0*.8+.4*f1,0,1)*.65);c=mixc(c,(168,172,158),np.clip(cv*1.5+cw*.2+.25*f2-.05,0,1)*.6);c=mixc(c,(42,42,42),np.clip(ao*1.2-.25,0,1)*.6);return finish(c,N,n,ao,cv,cw,1.25)
    if k=='dark':return finish(mixc(np.tile(V(62,62,62),(m,1)),(126,124,116),np.clip(cv*1.3+.2*f2,0,1)*.45),N,n,ao*(1.6 if p['id']=='face' else .8),cv,cw,1.)
    if k=='vis':
        c=mixc(np.tile(V(176,180,176),(m,1)),(74,76,78),np.clip((Y+.010)/.045+.35*f1,0,1)*.85);sc=np.abs(noise3(q*V(3,.25,1),60,6));c=mixc(c,(232,232,224),np.clip(1-sc/.12,0,1)*.55);c=mixc(c,(238,238,230),np.exp(-((X*1.0+Y*.9+.030)/.011)**2)*.7+np.exp(-((X+Y*.9+.055)/.005)**2)*.5);c=mixc(c,(150,58,42),np.clip(fbm(q,16,9)*2.4-1.1,0,1)*.6);return c*np.clip(.86+.3*(n@V(-.4,.5,.75)),.5,1.2)[:,None]
    if k=='mask':
        c=mixc(np.tile(V(196,192,178),(m,1)),(140,136,124),np.clip(.4+f1,0,1)*.5);c=c*(1-.28*(np.sin(Y*330)>.55))[:,None];c=mixc(c,(158,66,48),np.clip(fbm(Q,14,6)*2-.8,0,1)*.6);return finish(c,N,n,ao*.7,cv,cw,1.)
    if k in('white','black'):
        b=V(196,190,174) if k=='white' else V(66,64,64);c=mixc(np.tile(b,(m,1)),b*.62,np.clip(.35+f1*.8,0,1)*.6);c=mixc(c,b*1.2+20,np.clip(cv*1.3+.2*f2,0,1)*.45)
        if k=='white':c=mixc(c,(158,66,46),np.clip(fbm(Q,12,3)*2-.7,0,1)*.65)
        return finish(c,N,n,ao*.9,cv,cw,1.2)
    if k=='boot':
        c=mixc(np.tile(V(122,124,122),(m,1)),(78,80,80),np.clip(.4+f1*.9,0,1)*.6);c=mixc(c,(190,190,182),np.clip(cv*1.4+.25*f2,0,1)*.5);c=mixc(c,(52,50,50),np.clip((.026-y)/.004,0,1)*.7);return finish(c,N,n,ao,cv,cw,1.1)
    if k=='wrap':
        a=np.arctan2(x-np.sign(x)*.12,z);c=cl(Q,WH*.92,f0,f1,f2,cv,cw,ao,.4);ln=np.minimum(np.abs((y*26+a*.9)%1-.5),np.abs((y*26-a*.9)%1-.5));return finish(mixc(c,(70,64,58),np.clip(1-ln/.10,0,1)*.6),N,n,ao,cv,cw,1.1)
    ao=ao*.66;return finish(cl(Q,WH,f0,f1,f2,cv,cw,ao),N,n,ao,cv,cw,1.2)
# ── 동작
ST=dict(hip=(0,-.066,-.045),hipR=(12,-14,0),spine=(14,-2,0),chest=(18,-4,0),neck=(2,0,0),head=(-30,8,2),fL=(.020,0,.200,0,8),fR=(-.020,0,-.200,0,20),aL=(.200,-.190,.400),aR=(-.055,-.300,.245),poL=(.9,-.4,-.7),poR=(-1,-.1,-.5),hL=(-22,-10,0),hR=(0,70,0),kL=(20,24,10),kR=(34,30,16),kn=.18,shL=(0,0,0),shR=(0,0,0))
B=lambda p,a,w:np.exp(-((p-a)/w)**2)
def idle(t):
    """배를 움켜쥔 채 헐떡이다가 두 번 콜록거리며 몸을 접는다"""
    p=t/3.2;c1,c2=B(p,.54,.030),B(p,.65,.034);c=c1+.8*c2;w=B(p,.60,.13);tr=np.sin(2*np.pi*p*24)*(.35+w)
    return plus(ST,hip=(.012*S_(p),-.012*w-.010*c,.004*S_(p,.2)),hipR=(3*w,0,S_(p)),spine=(2*S_(3*p)*(1-w)+6*w+4*c,0,0),chest=(2.6*S_(3*p,-.06)*(1-w)+8*w+9*c,-4*w,1.2*S_(p)),head=(3*S_(3*p,-.12)*(1-w)+8*w+10*c,5*S_(p,.1)*(1-w),3*S_(p)),aL=(-.030*w,-.050*w+.012*S_(3*p,-.1)+.002*tr,-.060*w),aR=(.010*w,.004*tr,-.012*w),kL=(20*w+3*tr,24*w,10*w),kR=(14*w,16*w,8*w),shL=(0,.014*c,.010*c),shR=(0,.014*c,.010*c))
WT=1.12
def walk(t):
    p=t/WT;b=dict(ST);b.update(fL=np.add(foot(p,.215,.60,.060,16,34,8,.012),(.012,0,.0,0,0)),fR=np.add(foot(p+.5,.205,.63,.038,8,38,16,-.020),(-.020,0,.0,0,0)))
    b.update(hip=(.044*S_(p,-.03),-.076-.024*C_(2*p,-.08),-.02+.014*S_(2*p,.1)),hipR=(15+2*S_(2*p,.05),-11*C_(p,-.02),6*S_(p,-.04)),spine=(16+2*S_(2*p,-.05),4*C_(p,-.06),-5*S_(p,-.06)),chest=(21+3.5*S_(2*p,-.12),10*C_(p,-.10),-7*S_(p,-.09)),head=(-33-4*S_(2*p,-.22),-7*C_(p,-.16),7*S_(p,-.2)),
      aL=(.210,-.200+.022*C_(2*p,.1),.395-.050*C_(p,-.1)),aR=(-.055,-.300+.006*C_(2*p,.1),.245),hL=(-22+12*C_(p,-.2),-10,0),kL=(18+10*S_(p,-.1),22,10));return b
AT=track([(0,dict(ST,set=0)),
 (.11,dict(hip=(.010,-.098,-.085),hipR=(14,14,0),spine=(16,5,0),chest=(20,9,1),head=(-20,-24,0),aL=(.215,-.170,.230),kL=(34,40,18),gL=0,wL=(.30,1.12,.12),fL=(.020,.02,.200,-4,8),fR=(-.020,0,-.200,0,24))),
 (.24,dict(hip=(.022,-.066,-.180),hipR=(-2,30,-2),spine=(0,12,0),chest=(-4,24,5),neck=(-2,0,0),head=(-6,-64,-3),gL=1,wL=(.34,1.36,-.26),hL=(-40,-20,0),poL=(.8,.1,-1),kL=(-8,-4,-6),aR=(-.075,-.250,.265),fL=(.020,.060,.170,-14,6),fR=(-.020,0,-.200,0,32),shL=(0,.028,-.030))),
 (.40,dict(hip=(.024,-.070,-.205),hipR=(-4,34,-2),chest=(-7,27,6),head=(-5,-72,-4),wL=(.33,1.40,-.32),kL=(-12,-8,-8),fL=(.020,.080,.190,-16,6))),
 (.455,dict(hip=(.008,-.090,.060),hipR=(13,2,0),spine=(12,0,0),chest=(14,2,1),head=(-22,-6,0),wL=(.25,1.34,.42),hL=(-20,-30,0),kL=(-8,0,-8),fL=(.020,.030,.45,-10,8),fR=(-.020,0,-.200,16,30),poL=(1,-.1,-.5))),
 (.50,dict(hip=(.0,-.125,.235),hipR=(16,-27,1),spine=(13,-11,0),chest=(14,-28,-3),neck=(3,0,0),head=(-30,58,3),gL=1,wL=(.05,1.22,1.36),hL=(-28,-20,0),kL=(-10,0,-10),shL=(0,.010,.115),shR=(0,0,-.02),aR=(-.090,-.300,.220),fL=(.020,0,.47,0,8),fR=(-.020,0,-.200,38,28))),
 (.535,dict(hip=(.0,-.132,.250),chest=(16,-30,-3),wL=(.04,1.20,1.38),kL=(20,30,14))),
 # 옷깃을 움켜쥐고 매달리듯 끌어내린다
 (.66,dict(hip=(.0,-.150,.215),hipR=(20,-18,1),spine=(19,-6,0),chest=(20,-16,-2),head=(-28,32,8),wL=(.03,.96,.92),hL=(10,-10,0),kL=(66,76,36),shL=(0,0,.05),fL=(.020,0,.47,0,8),fR=(-.020,0,-.200,34,26))),
 (.72,dict(set=.0)),(.83,dict(set=.7,hip=(.0,-.110,.070),hipR=(14,-10,0),spine=(16,0,0),chest=(21,0,0),neck=(2,0,0),head=(-20,12,3),gL=0,wL=(.20,.95,.55),aL=(.205,-.210,.375),hL=(-16,-10,0),kL=(30,36,16),fL=(.020,.045,.34,4,8),fR=(-.020,0,-.200,6,22),shL=ST['shL'],shR=ST['shR'],poL=ST['poL'],aR=ST['aR'])),(.92,dict(set=1.)),(1.,dict(ST,gL=0,wL=(.2,.98,.40),set=1.))],1.)
HT=track([(0,ST),(.05,dict(hip=(.010,-.070,-.135),hipR=(-2,-2,3),spine=(-2,4,3),chest=(-8,10,7),neck=(-6,0,0),head=(-26,-12,-14),aL=(.32,-.14,.32),aR=(-.24,-.24,.28),kL=(0,4,0),kR=(6,8,2),fL=(.020,0,.200,-8,8))),(.14,dict(hip=(0,-.105,-.090),hipR=(16,-14,0),spine=(18,0,0),chest=(26,-2,-4),head=(0,10,10),aL=(.17,-.26,.32),aR=(-.05,-.30,.24),kL=(40,46,20),kR=(44,44,20),fL=(.020,0,.200,0,8))),(.27,dict(hip=(0,-.080,-.060),chest=(20,-3,0),head=(-12,8,3))),(.44,ST)],.44)
DT=track([(0,ST),(.10,dict(hip=(.010,-.070,-.130),hipR=(-3,-4,3),spine=(-3,3,3),chest=(-10,8,7),neck=(-7,0,0),head=(-24,-8,-12),aL=(.34,-.12,.30),aR=(-.28,-.20,.26),kL=(0,4,0),kR=(6,8,2),fL=(.020,0,.200,-8,8),limp=0)),
 (.34,dict(hip=(-.010,-.270,-.070),hipR=(10,-4,3),spine=(16,0,2),chest=(24,0,3),neck=(6,0,0),head=(6,4,8),aL=(.15,-.30,.28),aR=(-.06,-.30,.24),kL=(30,36,14),kR=(34,34,16),fL=(.02,0,.10,20,8),fR=(-.02,0,-.20,44,14),limp=.15)),
 (.52,dict(hip=(-.012,-.450,-.030),hipR=(9,0,3),spine=(16,0,1),chest=(24,0,2),head=(8,4,-4),fL=(.03,0,-.33,63,8),fR=(-.03,0,-.38,63,10))),
 (.74,dict(hip=(-.010,-.455,.0),hipR=(16,-2,5),spine=(17,0,5),chest=(26,0,7),neck=(8,0,0),head=(12,8,10),aL=(.24,-.30,.26),limp=.4)),
 (1.00,dict(hip=(.040,-.665,.14),hipR=(62,-12,20),spine=(12,-4,11),chest=(9,-4,9),neck=(2,0,0),head=(-14,28,14),aL=(.30,-.04,.32),aR=(-.12,-.20,.24),fL=(.03,0,-.52,74,8),fR=(-.03,0,-.60,74,10),kL=(18,22,8),limp=.7)),
 (1.10,dict(hip=(.040,-.645,.145),hipR=(64,-12,20),chest=(6,-4,9),head=(-18,32,16))),(1.24,dict(hip=(.040,-.668,.15),hipR=(66,-12,20),chest=(8,-4,9),head=(-12,36,18),kL=(24,30,12))),(1.6,dict(kL=(40,48,22),kR=(42,42,18),limp=.7))],1.6)
def clips():
    OPT.update(sole=((-.100,.162),(-.100,-.072),(-.084,.190)),leg=.115,floor=.02,shin=(.130,.100),follow=.85,web=1.25,vmax=4.5)
    return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.60,1.12,.80)
