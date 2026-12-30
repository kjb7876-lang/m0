"""흑장미 귀막은 신도(deafCultist): 두 손으로 귀를 틀어막은 젊은 사내. 팔꿈치를 치켜든 채 해진 긴 외투를 끌고 걷다가, 몸을 젖혔다가 머리로 들이받는다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
from manhead import manhead,face_paint
def skeleton():
    human(hip=.92,spine=1.03,chest=1.16,neck=1.385,head=1.450,sx=.185,sy=1.340,sz=-.020,el=(.352,1.640,-.092),wr=(.158,1.580,-.002),tx=.092,ty=.89,kn=(.112,.500,.028),an=(.122,.100,-.022),toe=.176,palm=.075)
    ring(12,1.050,.165,.135,.60,(.085,.170),K=62.,C=7.,g=.5)
    chain('sf','chest',[(-.052,1.375,.105),(-.062,1.27,.150),(-.070,1.15,.152)],K=55.,C=5.,g=.8);chain('sa','hips',[(.060,1.000,.130),(.066,.88,.155),(.070,.75,.160)],K=50.,C=5.,g=.8);chain('sb','hips',[(.088,.995,.118),(.112,.87,.140),(.130,.70,.140)],K=44.,C=4.6,g=.8)
G=Grid((-.48,-.01,-.30),(.48,1.78,.30),.0060);H=Grid((-.15,1.36,-.14),(.15,1.74,.19),.0040);A=Grid((-.44,1.42,-.18),(.44,1.74,.12),.0044)
HC=V(0,1.565,.042);HS=1.0
lap=lambda y:.058+.050*np.clip((1.34-y)/.34,0,1)
def shape():
    g=G;h=H;Z=(0,0,1);manhead(h,HC,HS,k='face',gaunt=.35,stern=1.8,wide=.98);h.cone('face',(0,1.38,-.004),(0,1.505,.012),.056,.052,.014)
    # 헝클어진 머리: 가마에서 흘러내리는 다발
    h.ball('hair',HC+V(0,.040,-.022),.088,.004,(.99,1.,1.12));h.add('hair',HC+V(-.12,-.12,.0),HC+V(.12,.06,.2),lambda x,y,z:np.maximum((HC[2]+.030)-z,y-(HC[1]+.075)),.01,cut=True)
    r_=np.random.default_rng(8);cw=HC+V(.012,.122,-.030);ce=HC+V(0,.036,-.018)
    for i in range(105):
        a=2*np.pi*i*.61803+r_.uniform(-.15,.15);fr=np.cos(a);L=(.80 if fr>.45 else (1.02 if fr>-.1 else 1.42))*r_.uniform(.62,1.12);P=[];st=r_.uniform(.0,.45);am=r_.uniform(-.6,.6);lift=r_.uniform(.0,.05)
        for t in np.linspace(st,1,5):
            e=np.pi/2-L*t*1.55;aa=a+am*t;o=V(np.sin(aa)*np.cos(e),np.sin(e),np.cos(aa)*np.cos(e));P.append(ce+o*V(.093,.096,.106)*(1.0+lift*4*t)+V(0,.0,0)+o*((.006+.028*(lift>.03))*t*t)+V(0,.012*np.sin(i*2.1)*t,0))
        R_=np.array([.012,.0155,.0135,.0085,.0020])*r_.uniform(.85,1.2)
        for x in range(4):h.cone('hair',P[x],P[x+1],R_[x],R_[x+1],.003)
    h.F['all']=np.minimum(h.F['face'],h.F['hair'])
    # 속옷(어두운 셔츠)과 앞이 트인 외투
    g.cone('shirt',(0,1.30,.0),(0,1.06,.012),.112,.106,.05,(1.12,1,.92),wr(.007,17,.9,.8));g.cone('shirt',(0,1.06,.012),(0,.955,.006),.106,.118,.03,(1.10,1,.94),wr(.008,20,2.1,.5));g.cone('shirt',(0,1.34,-.01),(0,1.42,-.004),.070,.058,.03)
    g.cone('coat',(0,1.290,-.020),(0,1.06,.0),.138,.128,.05,(1.14,1,.92),wr(.010,16,.7,.9));g.cone('coat',(-.125,1.318,-.028),(.125,1.318,-.028),.074,.074,.05);g.cone('coat',(0,1.06,.0),(0,1.03,0),.126,.122,.03,(1.13,1,.94));g.cone('coat',(0,1.34,-.050),(0,1.425,-.036),.094,.084,.05,(1.1,1,1))
    g.add('coat',V(-.12,1.0,.02),V(.12,1.50,.22),lambda x,y,z:np.maximum(np.abs(x)-lap(y),.035-z),.003,cut=True)
    for s in (1,-1):   # 깃
        plate(g,['coat','shirt'],[[(s*(lap(y)-.004+(.000+.052*np.clip((y-1.10)/.16,0,1)*(1-.35*np.clip((y-1.31)/.07,0,1)))*u),y+.014*u) for u in (0,.5,1)] for y in np.linspace(1.10,1.375,7)],'chest','lapel',3+s,off=.010,th=.010)
    # 목도리: 두 겹으로 두른 천
    for i,(y,r,tl) in enumerate(((1.424,.070,.25),(1.392,.088,.38))):
        AA=np.linspace(0,2*np.pi,17);P=[V(np.sin(a)*r*1.08,y-tl*.10*np.cos(a)+.006*np.sin(3*a+i),np.cos(a)*r*.98+.012) for a in AA]
        for k_ in (0,1):
            for a_,b_ in zip(P,P[1:]):g.cone('scarf',a_*V(1,1,1)+V(0,-.017*k_,0)+(a_-V(0,a_[1],.012))*.10*k_,b_+V(0,-.017*k_,0)+(b_-V(0,b_[1],.012))*.10*k_,.0215,.0215,.004,)
    g.ball('scarf',V(-.045,1.384,.100),.028,.012)
    r=.0;T_=lambda y,rr:[V(np.sin(a)*rr*1.10,y+.010*np.sin(a+.6),np.cos(a)*rr*.95+.004) for a in np.linspace(0,2*np.pi,17)]
    for y in (1.012,.992):
        P=T_(y,.128)
        for a_,b_ in zip(P,P[1:]):g.cone('sash',a_,b_,.0150,.0150,.004)
    g.ball('sash',V(.066,1.000,.136),.024,.01,(1,1.2,.8))
    q=A
    for n,s in (('L',1),('R',-1)):
        a,e,w,t,k,c=(J[p_+n][1] for p_ in ('ua','fa','ha','th','si','ft'));T=TOE[n];m=lambda x,y,z:V(s*x,y,z);d=nz(w-e)
        # 품이 넓은 소매: 어깨에서 팔꿈치로 치솟고 겨드랑이 쪽으로 처짐
        g.cone('sleeve',a+m(-.02,-.03,0),e,.082,.066,.05,fold=wr(.0125,22,1.3+s,.9));g.cone('sleeve',a+m(.050,.020,-.012),e+m(.012,-.075,-.004),.066,.054,.04,fold=wr(.012,20,.4+s,.6));g.cone('sleeve',e,e+m(.004,.030,-.016),.058,.040,.02);cu=e*.52+w*.48;g.cone('sleeve',e,cu-d*.012,.066,.056,.03,fold=wr(.010,22,2.4+s,.4))
        g.cyl('sleeve',cu-d*.045,cu+d*.004,.060,.058,rd=.004,sm=.010,hollow=.012)
        # 검은 쇠 힘줄과 귀를 덮은 손
        q.cone('tn'+n,e*.62+w*.38,w,.017,.013,.004);x1=nz(np.cross(d,V(0,0,1)));x2=np.cross(d,x1);pc=V(s*.101,1.552,.024)
        for i in range(6):
            b=2*np.pi*(i+.5)/6;o=x1*np.cos(b)+x2*np.sin(b);p0=cu-d*.030+o*.040;p1=w*.55+cu*.45+o*.036;p2=w+o*.024+d*.004;p3=pc+V(s*.010,.018-.012*(i%3),.032-.016*i)+0*o
            for a_,b_ in ((p0,p1),(p1,p2),(p2,p3)):q.cone('tn'+n,a_,b_,.0062,.0056,.001)
            for x_ in (p1,p2):q.ball('tn'+n,x_,.0098,.001)
        q.cone('ha'+n,w+d*.012,pc,.022,.026,.02);q.cone('ha'+n,pc+V(0,.012,.004),pc+V(-s*.004,-.030,.012),.033,.035,.02,(.70,1,1.12))
        for i in range(4):
            z0=.054-.0215*i;b0,b1,b2=V(s*.110,1.532,.006+z0),V(s*.106,1.494-.004*abs(i-1.5),.018+z0),V(s*.084,1.472+.004*i,.022+z0*.95);q.cone('ha'+n,b0,b1,.0118,.0108,.004);q.ball('ha'+n,b1,.0116,.003);q.cone('ha'+n,b1,b2,.0106,.0082,.002);q.ball('ha'+n,b0,.0125,.004)
        q.cone('ha'+n,V(s*.104,1.560,.050),V(s*.096,1.556,.084),.0130,.0115,.008);q.cone('ha'+n,V(s*.096,1.556,.084),V(s*.080,1.540,.106),.0112,.0080,.002)
        # 헐렁한 바지, 건빵주머니, 군화
        g.cone('pant',t+V(0,.03,0),k,.098,.080,.05,(1,1,1.06),wr(.0115,19,.5+s,1.));g.cone('pant',k,k*.38+c*.62,.080,.078,.04,(1,1,1.08),wr(.0110,12,1.4+s,.95));g.ball('pant',k+V(0,.0,.026),.062,.03);g.cone('pant',k*.38+c*.62,k*.30+c*.70,.080,.062,.01,(1,1,1.05))
        pk=t*.55+k*.45+m(.072,0,.018);g.slab('pant',pk,frame(t-k,(s,0,.55)),(.046,.060,.022),.010,sm=.010);g.slab('pant',pk+nz(t-k)*.050+m(.006,0,.003),frame(t-k,(s,0,.55)),(.050,.016,.023),.006,sm=.003)
        g.cyl('wrap',k*.34+c*.66,k*.22+c*.78,.066,.064,rd=.008,sq=(1,1.06));g.cyl('wrap',k*.25+c*.75,k*.16+c*.84,.063,.060,rd=.006,sq=(1,1.06))
        g.cyl('ft'+n,k*.26+c*.74,c+V(0,-.01,0),.0580,.0560,rd=.006,sq=(1,1.10));g.cone('ft'+n,c+V(0,-.040,-.030),T+V(0,.030,-.055),.056,.050,.03,(1.04,1,1));g.cone('ft'+n,T+V(0,.034,-.070),T+V(0,.024,-.018),.055,.046,.03,(1.10,.98,1));o=.5*(c+T)
        g.slab('ft'+n,V(o[0],.015,o[2]-.004),np.eye(3),(.0580,.015,.142),.004,ch=.03,sm=.002);g.slab('ft'+n,(c[0],.0,c[2]+.052),np.eye(3),(.08,.012,.018),.002,cut=True)
        for z in np.linspace(-.10,.12,6):g.slab('ft'+n,V(o[0],.004,o[2]+z),np.eye(3),(.08,.010,.0075),.002,cut=True)
        for i in range(5):y=c+V(0,.052-.022*i,.052+.017*i);g.cone('ft'+n,y-V(.024,.004*(i%2),0),y+V(.024,.004*(i%2),0),.0056,.0056,.002)
    g.cone('pant',(-.03,.955,0),(.03,.945,0),.104,.104,.05,(1.1,1,.95));g.cone('pant',(-.03,.88,-.02),(.03,.88,-.02),.096,.096,.05)
    for n in 'LR':A.F['a'+n]=np.minimum(A.F['tn'+n],A.F['ha'+n])
    g.F['all']=np.min([g.F[k] for k in ('coat','shirt','sleeve','scarf','sash','pant','wrap','ftL','ftR')],0)
    p=lambda k,t,b,kind='cloth',gg=g,**z:part(gg,k if isinstance(k,list) else [k],t,b,kind,id=k if isinstance(k,str) else k[0],**z)
    p(['coat','shirt','sleeve','pant'],4100,bodyw,ao='all');p('face',1350,hw,'face',h,ao='all',den=1.8);p('hair',1650,'head','hair',h,ao='all',den=.9);p('scarf',420,lambda P:wbody(P,skip=('uaL','uaR','faL','faR','haL','haR')),'scarf',ao='all');p('sash',180,'hips','scarf',ao='all')
    p('wrap',220,lambda P:np.where((P[:,0]>0)[:,None],one(P,'siL'),one(P,'siR')),'scarf',ao='all')
    for n in 'LR':p('ft'+n,520,lambda P,n=n:boot(P,n),'boot',ao='all');p('tn'+n,520,'fa'+n,'metal',A,ao='a'+n,den=.8);p('ha'+n,430,'ha'+n,'skin',A,ao='a'+n,den=1.1)
    # 해진 외투 자락
    r2=np.random.default_rng(5);drape(g,['coat','pant','sash'],.50,2*np.pi-.50,34,8,1.055,lambda u:.60+.05*np.sin(u*np.pi)+.035*np.sin(u*2*np.pi*5+.7)+.03*np.sin(u*2*np.pi*11),.016,lambda u:.27+.05*np.cos((u-.5)*2*np.pi),'tail',11,ns=12,seg0=.47,L0=.60,wav=.017,th=.007,den=.95,jag=.13,over=.86)
    def st(name,P,w,sd,L):
        n_=8;t=np.linspace(0,1,n_);C=np.array([cr(P,x*(len(P)-1)) for x in t]);W=w*np.array([.75,.95,1.,1.05,1.0,1.1,.85,.25])
        leaf(C,W,V(0,0,1),lambda x:{name+'0':1-np.clip((x-.38)/.24,0,1),name+'1':np.clip((x-.38)/.24,0,1)},'rag',sd,fold=.25,th=.006,nu=1,jag=.16)
    st('sf',[V(-.050,1.372,.118),V(-.062,1.27,.158),V(-.070,1.15,.160)],.026,41,.2);st('sa',[V(.060,1.004,.150),V(.066,.88,.166),V(.070,.75,.172)],.021,42,.2);st('sb',[V(.084,.998,.142),V(.112,.87,.156),V(.130,.68,.156)],.024,43,.3)
    # 셔츠의 해진 밑단
    drape(g,['shirt','pant'],-.95,.95,14,2,.985,lambda u:.075+.02*np.sin(u*25),.008,lambda u:.10,'hem',31,ns=12,seg0=.47,L0=.60,wav=.004,th=.004,jag=.16,den=1.,over=.80)
def bodyw(P):
    f=np.clip((np.minimum(G.at('coat',P),np.minimum(G.at('shirt',P),G.at('pant',P)))-G.at('sleeve',P))/.040+.45,0,1)[:,None];return top4(wbody(P,.022,skip=('haL','haR'))*f+wbody(P,skip=('uaL','uaR','faL','faR','haL','haR'))*(1-f))
def hw(P):
    t=np.clip((P[:,1]-1.415)/.070,0,1);t=t*t*(3-2*t);W=np.zeros((len(P),len(NAMES)));W[:,IX['head']]=t;W[:,IX['neck']]=1-t;return W
def boot(P,n):
    W=np.zeros((len(P),len(NAMES)));t=np.clip((P[:,1]-.110)/.05,0,1);t=t*t*(3-2*t);W[:,IX['si'+n]]=t;W[:,IX['ft'+n]]=1-t;return W
CT,SH,PT,SF=V(97,83,75),V(70,60,57),V(82,73,67),V(98,83,74)
def cl(q,base,f0,f1,f2,cv,cw,ao,vein=.5):
    """낡은 천: 얼룩, 핏줄처럼 번진 밝은 금, 닳은 접힘"""
    m=len(q);w=noise3(q*V(1,.4,1),85,3);c=mixc(np.tile(base,(m,1)),base*V(.55,.53,.54),np.clip(.40+f0*.7+.35*f1,0,1)*.65);v=np.abs(noise3(q*V(1,.55,1),19,6)+.35*noise3(q,48,2));c=mixc(c,base*1.60+10,np.clip(1-v/.055,0,1)*vein);c=mixc(c,(112,72,68),np.clip(fbm(q,8,8)*1.6-.6,0,1)*.32);c=mixc(c,base*1.7+14,np.clip(cv*1.3+cw*.10+.18*f2-.08,0,1)*.50);c=mixc(c,(24,19,20),np.clip(ao*1.15-.22+.25*f1,0,1)*.62);return c*(1+.07*w)[:,None]
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k in('tail','lapel','rag','hem'):
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,5,2),fbm(q,14,1),fbm(q,50,4);sh=.95+.24*np.clip(n@V(-.45,.45,.75),-.5,1);c=cl(q,dict(tail=CT,lapel=CT*1.12,rag=SF*1.05,hem=SH*1.25)[k],f0,f1,f2,0*f1,0*f1,.05+0*f1)
        if k=='tail':
            a=np.arctan2(q[:,0],q[:,2]);r=np.sin(a*11+1.4*f0+t*1.6);c=mixc(c,(34,27,28),np.clip(-r-.25,0,1)*.55);c=mixc(c,(152,128,118),np.clip(r-.55,0,1)*.45);c=mixc(c,(112,76,76),np.clip(t*1.9-1.05+.4*f1,0,1)*.55);c=c*np.where(I>=p['half'],.46,1.)[:,None]*(np.clip(.70+t*1.3,0,1)*sh)[:,None];return mixc(c,(28,20,21),np.clip((t-.955)/.02,0,1)*.6)
        e=np.maximum(np.clip((abs(u)-.84)/.08,0,1),np.clip((t-.94)/.04,0,1));return mixc(c*sh[:,None]*(1 if k!='rag' else (.8+.25*np.clip(t*3,0,1)+.12*np.sin(u*7+f0))[:,None]),(26,20,20),e*(.85 if k=='lapel' else .5))
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,14,1),fbm(Q,55,4);x,y,z=q.T
    if k=='metal':c=mixc(np.tile(V(56,50,52),(m,1)),(26,23,26),np.clip(.4+f1,0,1)*.6);return finish(mixc(c,(150,140,138),np.clip(cv*1.3+.2*f2-.10,0,1)*.65),N,n,ao,cv,cw,1.1,1.)
    if k=='scarf':return finish(cl(Q,SF,f0,f1,f2,cv,cw,ao),N,n,ao,cv,cw,1.15)
    if k=='hair':
        s=noise3(Q*V(1,.35,1),75,5)+.6*noise3(Q*V(1,.4,1),150,2);c=mixc(np.tile(V(92,70,54),(m,1)),(36,26,22),np.clip(.45+s*.55-cv*.6,0,1)*.8);c=mixc(c,(168,134,104),np.clip(s*.6+cv*1.1-.40,0,1)*.6);return finish(c,N,n,ao,cv,cw,1.2)
    if k=='boot':
        c=mixc(np.tile(V(88,72,62),(m,1)),(48,39,35),np.clip(.4+f1*.9,0,1)*.6);c=mixc(c,(160,136,114),np.clip(cv*1.3+.25*f2-.1,0,1)*.45);c=mixc(c,(112,94,80),(y<.030)*.7);c=mixc(c,(26,21,20),np.exp(-((y-.031)/.004)**2)*.8);return finish(c,N,n,ao,cv,cw,1.1)
    if k in('skin','face'):
        c=mixc(np.tile(V(196,160,142),(m,1)),(150,112,100),np.clip(.38+f1*.8+f0*.3,0,1)*.55);c=mixc(c,(232,204,186),np.clip(cv*1.1+cw*.10+.14*f2,0,1)*.40)
        if k=='face':
            X,Y,Z_=((q-HC)/HS).T;c=mixc(c,(70,48,44),np.clip((Y-.052)/.012,0,1)*(Z_>.02)*.75);ax=abs(X);bw=np.exp(-(((ax-.032)/.021)**4+((Y-.0215-.28*(ax-.030))/.0052)**2))*(Z_>.04);c=face_paint(c,q,HC,HS,n,dark=(70,46,42),iris=(110,74,46),mix=mixc);c=mixc(c,(60,40,36),np.exp(-(((ax-.030)/.021)**2+((Y-.007)/.0085)**2))*(Z_>.04)*.55);c=mixc(c,(48,33,28),bw*.9)
            sg=np.maximum(abs(X),abs(Y-.040)*1.0);sg=np.exp(-((sg-.0085)/.0018)**2)+np.exp(-((np.hypot(X,Y-.040)-.0035)/.0015)**2);c=mixc(c,(92,44,40),np.clip(sg,0,1)*(Z_>.05)*.85)   # 이마의 낙인
            c=mixc(c,(150,116,104),np.clip((-Y-.05)/.04,0,1)*.35);ns=np.exp(-((X/.026)**2+((Y+.028)/.024)**2))*(Z_>.06);return finish(c,N,n,ao*(.55-.35*ns),np.maximum(cv,-.35)*(1-.75*ns),cw*(1-.6*ns),.7,0.)
        c=mixc(c*.90,(92,62,56),np.clip(-cv*1.0+ao*.4-.15,0,1)*.6);return finish(c,N,n,ao*.8,cv,cw,1.)
    D=np.stack([np.minimum(g.at('coat',Q),g.at('sleeve',Q)),g.at('shirt',Q),g.at('pant',Q)],1);i=D.argmin(1);c=np.choose(i[:,None],[cl(Q,CT,f0,f1,f2,cv,cw,ao),cl(Q,SH,f0,f1,f2,cv,cw,ao,.25),cl(Q,PT,f0,f1,f2,cv,cw,ao,.40)])
    c=mixc(c,(24,18,18),(i==0)*(z>0)*(y<1.36)*(y>1.0)*np.clip(1.2-abs(abs(x)-lap(y)-.002)/.005,0,1)*.8);return finish(c,N,n,ao,cv,cw,1.15)
# ── 동작
def hold(q):
    """손을 머리 옆 귀에 붙여 둔다: 가슴 기준 자리를 목·머리 회전에서 구한다. hh 1 = 틀어막음, 0 = 풀림"""
    w=float(q.get('hh',1.));g=lambda k:E_(*np.asarray(q.get(k,(0,0,0)),float));q=dict(q)
    for n in 'LR':
        p=(RP['neck']-RP['chest'])+g('neck')@((RP['head']-RP['neck'])+g('head')@(HAND[n]-RP['head']));q['a'+n]=p*w+np.asarray(q.get('a'+n,p),float)*(1-w)
    return q
PL,PR=V(.95,1.0,-.42),V(-.95,1.0,-.42)
ST=dict(hip=(0,-.050,-.020),hipR=(9,-10,0),spine=(10,2,0),chest=(12,6,0),neck=(10,0,0),head=(-16,3,0),fL=(.018,0,.115,0,10),fR=(-.018,0,-.115,0,20),poL=PL,poR=PR,hh=1.,kn=.25)
B=lambda p,a,w:np.exp(-((p-a)/w)**2)
def idle(t):
    """귀를 더 세게 누르며 고개를 젓는다"""
    p=t/3.2;k=B(p,.60,.12);sh=k*np.sin((p-.60)*2*np.pi*11);return hold(plus(ST,hip=(.008*S_(p),.008*S_(2*p,.05)-.022*k,0),hipR=(2*k,0,.8*S_(p)),spine=(1.2*S_(2*p,0)+4*k,0,0),chest=(1.8*S_(2*p,-.06)+5*k,2*sh,-1.*S_(p)),neck=(4*k,3*sh,0),head=(1.6*S_(2*p,-.18)+4*k,8*sh,3*S_(p,.2)),poL=(.10*S_(2*p,-.1)-.25*k,.0,.25*k),poR=(-.10*S_(2*p,-.1)+.25*k,0,.25*k)))
WT=1.06
def walk(t):
    p=t/WT;b=dict(ST);b.update(fL=np.add(foot(p,.240,.60,.130,20,38,9,-.012),(.012,0,.01,0,0)),fR=np.add(foot(p+.5,.240,.60,.130,20,38,9,.012),(-.012,0,.01,0,0)))
    b.update(hip=(.022*S_(p,-.03),-.066-.022*C_(2*p,-.08),.008*S_(2*p,.1)),hipR=(11,-10*C_(p,-.02),3.4*S_(p,-.04)),spine=(12+2*S_(2*p,-.05),4*C_(p,-.06),-2*S_(p,-.06)),chest=(14+3*S_(2*p,-.12),12*C_(p,-.10),-4*S_(p,-.09)),neck=(11,0,0),head=(-19-3.5*S_(2*p,-.22),-7*C_(p,-.16),3*S_(p,-.2)),poL=PL+V(.10*S_(2*p,-.2),0,.22*C_(p,-.1)),poR=PR+V(-.10*S_(2*p,-.2),0,-.22*C_(p,-.1)));return hold(b)
AT_=track([(0,ST),
 (.12,dict(hip=(0,-.150,-.080),hipR=(14,-8,0),spine=(14,0,0),chest=(20,3,0),neck=(12,0,0),head=(-10,2,4),fL=(.018,0,.115,0,10),fR=(-.018,0,-.115,4,20),poL=(1.,.75,-.1),poR=(-1.,.75,-.1))),
 (.26,dict(hip=(0,-.045,-.215),hipR=(-9,-6,0),spine=(-10,0,0),chest=(-18,0,0),neck=(-8,0,0),head=(-16,0,8),fL=(.018,.12,.08,6,8),fR=(-.018,0,-.13,0,24),poL=(1.0,1.15,-.9),poR=(-1.0,1.15,-.9))),
 (.40,dict(hip=(0,-.040,-.245),hipR=(-11,-6,0),spine=(-12,0,0),chest=(-21,0,0),neck=(-9,0,0),head=(-17,0,11),fL=(.018,.17,.06,10,8),poL=(1.0,1.2,-1.),poR=(-1.0,1.2,-1.))),
 (.455,dict(hip=(0,-.120,.070),hipR=(16,-3,0),spine=(10,0,0),chest=(8,0,0),neck=(4,0,0),head=(-8,0,4),fL=(.018,.05,.43,-10,8),fR=(-.018,0,-.13,18,24))),
 (.50,dict(hip=(0,-.215,.300),hipR=(32,4,0),spine=(20,2,0),chest=(20,2,0),neck=(14,0,0),head=(-22,0,-3),fL=(.018,0,.52,0,8),fR=(-.018,0,-.13,46,22),poL=(1.,.85,-.55),poR=(-1.,.85,-.55))),
 (.54,dict(hip=(0,-.228,.318),hipR=(34,4,0),chest=(23,2,0),head=(-20,0,-4))),
 (.68,dict(hip=(0,-.205,.285),hipR=(31,3,0),spine=(19,2,0),chest=(21,2,0),neck=(13,0,0),head=(-22,0,-2),fL=(.018,0,.52,0,8),fR=(-.018,0,-.13,42,22))),
 (.85,dict(hip=(0,-.095,.060),hipR=(14,-6,0),spine=(12,1,0),chest=(15,4,0),neck=(11,0,0),head=(-18,2,0),fL=(.018,.06,.28,4,9),fR=(-.018,0,-.115,8,20),poL=PL,poR=PR)),(.95,dict(fL=(.018,0,.122,0,10))),(1.,ST)],1.)
HT_=track([(0,ST),(.05,dict(hip=(.008,-.058,-.115),hipR=(-4,2,2),spine=(-3,4,1),chest=(-9,11,5),neck=(-4,0,0),head=(-18,-10,-12),fL=(.018,0,.115,-9,10),poL=(1.,1.1,-.8),poR=(-1.,1.1,-.8))),(.14,dict(hip=(0,-.085,-.075),hipR=(12,-7,0),spine=(13,2,0),chest=(20,2,-3),neck=(13,0,0),head=(-4,6,8),fL=(.018,0,.115,0,10),poL=(1.,.7,-.2),poR=(-1.,.7,-.2))),(.27,dict(hip=(0,-.058,-.032),chest=(14,5,0),head=(-13,3,1))),(.44,ST)],.44)
DT_=track([(0,dict(ST,limp=0,aL=(.13,.36,.10),aR=(-.13,.36,.10))),(.10,dict(limp=0,hh=1,hip=(0,-.060,-.095),hipR=(-6,-4,-3),spine=(-6,0,0),chest=(-14,0,-4),neck=(-8,0,0),head=(-20,0,10),fL=(.018,0,.115,-8,10))),
 (.34,dict(limp=.28,hh=.9,hip=(.015,-.270,-.040),hipR=(10,-8,-3),spine=(14,0,-2),chest=(20,0,-3),neck=(12,0,0),head=(6,4,-8),fL=(.02,0,.05,30,10),fR=(-.018,0,-.13,24,18))),
 (.50,dict(limp=.28,hh=.35,hip=(.010,-.470,.02),hipR=(6,-4,0),spine=(10,0,0),chest=(10,0,0),neck=(4,0,0),head=(-10,2,4),fL=(.02,0,-.34,64,10),fR=(-.02,0,-.34,64,10),aL=(.30,-.02,.30),aR=(-.30,-.06,.28),poL=(1,.1,-.6),poR=(-1,.1,-.6))),
 (.72,dict(hh=0.,hip=(.010,-.470,.050),hipR=(14,-2,0),spine=(15,0,0),chest=(18,0,0),neck=(12,0,0),head=(14,-3,-2),aL=(.29,-.40,.24),aR=(-.29,-.42,.22),poL=(1,-.2,-.5),poR=(-1,-.2,-.5))),
 (.98,dict(hip=(.02,-.715,.21),hipR=(68,3,-3),spine=(8,0,-2),chest=(5,0,-3),neck=(-4,0,0),head=(-12,-24,-6),aL=(.46,.10,.13),aR=(-.44,.14,.12),poL=(1,.3,-.3),poR=(-1,.3,-.3),fL=(.02,0,-.58,74,10),fR=(-.02,0,-.57,74,10))),
 (1.08,dict(hip=(.02,-.695,.215),hipR=(70,3,-3),chest=(2,0,-3),head=(-18,-28,-8))),(1.22,dict(hip=(.02,-.722,.22),hipR=(72,3,-3),chest=(4,0,-3),head=(-11,-34,-10))),(1.6,dict(hh=0.))],1.6)
def clips():
    OPT.update(sole=((-.098,.178),(-.098,-.075),(-.080,.195)),leg=.105,floor=.05,shin=(.190,.170),follow=.8,vmax=6.,part=.14,web=1.6)
    def post(G_,T,q):
        w=float(q.get('hh',1.));hd=G_['head']
        for n in 'LR':G_['ha'+n]=half(G_['ha'+n],hd,w);T['ha'+n]=T['ha'+n]*(1-w)+(T['head']+hd@(RP['ha'+n]-RP['head']))*w
    OPT['post']=post;f=lambda T:(lambda t:hold(T(t)));return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',f(AT_),1.,False,60),('Hit',f(HT_),.44,False,60),('Death',f(DT_),1.6,False,60)]
TONE=(.68,1.02)
