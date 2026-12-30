"""다시 일으켜 세워진 도전자(reRaised): 쇠 가면과 누빈 검은 도포, 팔을 따라 당겨진 구릿빛 줄, 어깨 위로 솟은 두 고리. 줄에 매달린 듯 어깨부터 들리며 걷고, 팔이 뒤로 확 당겨졌다가 곧은 주먹을 꽂는다. 쓰러질 때는 줄이 풀린다."""
from core import *
from anim import *
from core import _two
from bake import fbm,mixc,field,finish,noise3
HC=V(0,1.602,.036)
def skeleton():
    human(hip=.93,spine=1.05,chest=1.19,neck=1.430,head=1.490,sx=.205,sy=1.385,sz=-.015,el=(.335,1.130,-.045),wr=(.415,.895,.030),tx=.100,ty=.90,kn=(.130,.500,.030),an=(.135,.095,-.020),toe=.180,palm=.085,fingers=False)
    for n,s in (('L',1),('R',-1)):J['hk'+n]=('chest',V(s*.165,1.445,-.045))
    ring(12,1.035,.165,.140,.66,(.075,.155),K=65.,C=7.,g=.5)
    chain('sa','hips',[(-.045,1.040,.165),(-.055,.930,.200),(-.065,.800,.215)],'free',K=170.,C=15.,g=.8);chain('sb','hips',[(-.010,1.040,.170),(.0,.960,.200),(.005,.875,.210)],'free',K=170.,C=15.,g=.8)
    chain('ha_','head',[(0,1.63,-.075),(0,1.54,-.125),(0,1.44,-.150)],'free',K=80.,C=7.,g=.4)
G=Grid((-.60,-.01,-.32),(.60,1.62,.34),.0058);H=Grid((-.16,1.42,-.16),(.16,1.78,.20),.0042);K=Grid((-.30,1.40,-.22),(.30,1.92,.14),.0046)
def loc(x,y,z):return x-HC[0],y-HC[1],z-HC[2]
def mw(t):return np.interp(t,[0,.06,.18,.45,.62,.80,.93,1.],[.020,.052,.073,.079,.073,.052,.031,.011])
def mask(x,y,z):
    X,Y,Z_=loc(x,y,z);t=np.clip((.092-Y)/.205,0,1);w=mw(t);d=.072+.018*np.exp(-((t-.55)/.30)**2);q=np.sqrt((X/w)**2+(np.clip(Z_,0,1)/d)**2);r=.0055*(np.abs(X)<.0065)*(Y<.045)+.0060*np.exp(-((Y-.030-.10*X*X/.06)/.0075)**2);slit=.012*np.exp(-((Y-.006)/.0062)**4)*(np.abs(X)<.052)*(np.abs(X)>.0)
    return np.maximum(np.maximum((q-1)*np.minimum(w,d)*.8-r+slit,np.abs(Y+.0105)-.1025),.002-Z_)
def hair(x,y,z):
    X,Y,Z_=loc(x,y,z);an=np.arctan2(X,Z_+.012);r=np.sqrt(X**2+((Z_+.016)/1.10)**2);R=np.interp(Y,[-.13,-.09,-.04,.02,.07,.105,.126,.132],[.072,.086,.093,.096,.086,.060,.026,.002]);fo=.0055*np.sin(an*9+2.2*np.sin(Y*14+an))+.003*np.sin(an*21+Y*25);d=(r-R-fo*np.clip((.13-Y)/.08,0,1))*.8;t=np.clip((.092-Y)/.205,0,1);cut=np.minimum(.004+mw(t)-np.abs(X),Z_-.006);cut=np.where(Y>.082+.018*np.sin(X*70),-.05,cut);return np.maximum(np.maximum(d,np.abs(Y)-.133),np.minimum(cut,.05))
def torn(n,sd,am):r=np.random.default_rng(sd);return np.where(np.arange(n)%2,1-am*r.uniform(.2,1.2,n),1+am*r.uniform(.1,1.,n))
def cloth(f,nu,nv,W,sd,kind='quilt',den=1.,th=.007):
    A=[];O=[];uv=[];uw=[]
    for side in (1,-1):
        for it in range(nv+1):
            for i in range(nu+1):a=2*np.pi*(i%nu)/nu;t=it/nv;p_,o=f(a,t,i%nu);A.append(p_+(o*th*(1 if it<nv else 0) if side>0 else 0));O.append(o);uv.append((2*i/nu-1,t));uw.append((2*np.pi*i/nu*.10,t*.20))
    A=np.array(A,float);_two(A,nv+1,nu+1,W(A),np.array(uv),np.array(uw),kind,sd,den,np.array(O))
def fist(g,n,s):
    w=J['ha'+n][1];d=nz(w-J['fa'+n][1]);z=nz(V(0,0,1.)-d*d[2]);xo=np.cross(d,z);xo=nz(xo*np.sign(xo[0])*s);f='fi'+n;R=np.stack([np.cross(d,z),d,z],1);C=w+d*.070
    g.cone(f,w-d*.03,w+d*.03,.036,.038,.01);g.slab(f,C,R,(.034,.048,.048),.018,(0,-.06),sm=.012)
    for i in range(4):
        q=C+d*(.044-.004*abs(i-1.4))+z*(.0375-.0250*i);a=q+xo*.026;b=q+d*.012-xo*.012;c=q-d*.028-xo*.034;g.cone(f,a-d*.02,a,.0125,.0145,.004);g.cone(f,a,b,.0145,.0140,.004);g.cone(f,b,c,.0140,.0120,.004)
    g.cone(f,C-d*.030+z*.040-xo*.01,C+d*.016+z*.056-xo*.026,.0160,.0140,.006);g.cone(f,C+d*.016+z*.056-xo*.026,C+d*.036+z*.030-xo*.044,.0140,.0115,.004)
WRP=[]
def shape():
    g=G;h=H;k_=K;WRP.clear()
    h.add('mask',HC-.12,HC+.14,mask,.002);h.add('hair',HC-.15,HC+.15,hair,.002);h.cone('neck',(0,1.40,-.010),(0,1.55,.012),.062,.056,.02);h.F['all']=np.min([h.F[k] for k in('mask','hair','neck')],0)
    # 몸통: 넓은 어깨, 졸라맨 허리
    g.cone('body',(0,1.330,-.020),(0,1.14,.0),.150,.118,.05,(1.26,1,.94),wr(.004,16,.5,.8));g.cone('body',(-.150,1.375,-.020),(.150,1.375,-.020),.076,.076,.06);g.cone('body',(0,1.14,0),(0,1.00,0),.118,.130,.04,(1.14,1,.96));g.cone('body',(0,1.36,-.028),(0,1.44,-.010),.095,.074,.05)
    for s in (1,-1):g.cone('body',(s*.055,1.305,.075),(s*.120,1.320,.055),.056,.058,.04)
    g.cone('body',(-.04,.95,0),(.04,.95,0),.120,.120,.05,(1.08,1,.96));g.F['trunk']=g.F['body'].copy()
    # 높은 깃: 앞이 벌어짐
    g.add('collar',V(-.13,1.40,-.13),V(.13,1.56,.16),lambda x,y,z:np.maximum(np.maximum(np.abs(np.hypot(x/1.02,(z-.004))-(.082+.13*np.clip(y-1.43,-.05,.12)))-.0075,np.abs(y-1.472+.16*z)-.052),z-.050-(np.abs(x)-.022)*1.5)*.88,.002)
    # 허리: 구릿빛 줄 여러 가닥과 매듭
    r_=np.random.default_rng(5)
    for i in range(6):
        y=1.085-.014*i;P=[]
        for a in np.linspace(0,2*np.pi,25):yy=y+.012*np.sin(a*(1+i%2)+i*1.9);rr=g.surf(['trunk'],yy,a);P.append(V(np.sin(a)*(rr+.010),yy,np.cos(a)*(rr+.010)))
        g.tube('belt',P,[.0098]*25,.002,m=3)
    kz=g.surf(['trunk'],1.05,0)
    for a,b in ((V(-.070,1.060,kz+.018),V(.010,1.030,kz+.034)),(V(.005,1.066,kz+.030),V(-.060,1.030,kz+.024)),(V(-.030,1.070,kz+.034),V(-.030,1.026,kz+.034))):g.cone('belt',a,b,.017,.017,.004)
    for n,s in (('L',1),('R',-1)):
        a,e,w,t,k,c=(J[q+n][1] for q in ('ua','fa','ha','th','si','ft'));T=TOE[n];m=lambda x,y,z:V(s*x,y,z)
        g.cone('body',a,e,.078,.064,.04,fold=wr(.006,22,1.1+s,.9));g.cone('body',e,e*.35+w*.65,.062,.050,.03,fold=wr(.006,22,2.+s,.2));g.cone('body',e*.4+w*.6,w,.046,.042,.02);fist(g,n,s)
        # 부푼 바지(무릎까지)와 엇갈려 감은 종아리
        g.cone('body',t+V(0,.02,0),k,.112,.092,.05,(1,1,1.08),wr(.010,20,.5+s,1.));g.cone('body',k,k*.70+c*.30,.096,.074,.03,(1,1,1.08),wr(.010,20,1.4+s,.2));g.cone('body',k*.72+c*.28,c+V(0,.01,0),.070,.048,.02,(1,1,1.10));f='ft'+n
        for sg in (1,-1):
            P=[];u=nz(c-k);x=nz(np.cross(u,(0,0,1.)));y=np.cross(u,x)
            for i in range(41):q=i/40;v=.30+.66*q;an=sg*q*2*np.pi*2.6+.5;R=np.interp(v,[.28,1.],[.073,.051]);P.append(k+(c-k)*v+(x*np.sin(an)+y*np.cos(an)*1.10)*R)
            g.tube('lace',P,[.0088]*41,.002,m=2)
        for v in (.27,.97):
            u=nz(c-k);x=nz(np.cross(u,(0,0,1.)));y=np.cross(u,x);R=np.interp(v,[.28,1.],[.083,.053])
            for o in (-.010,.010):P=[k+(c-k)*v+u*o+(x*np.sin(q)+y*np.cos(q)*1.10)*R for q in np.linspace(0,2*np.pi,13)];g.tube('lace',P,[.0098]*13,.002,m=3)
        g.cone(f,c+V(0,.030,0),c+V(0,-.03,0),.052,.056,.02);g.cone(f,c+V(0,-.036,-.032),T+V(0,.020,-.060),.052,.044,.03,(1.04,1,1));g.cone(f,T+V(0,.022,-.075),T+V(0,.014,-.010),.046,.030,.03,(1.10,.9,1));g.slab(f,V(.5*(c[0]+T[0]),.010,.5*(c[2]+T[2])),np.eye(3),(.045,.014,.134),.006,sm=.014);g.plane(f,p=V(0,.003,0),n=(0,-1,0),sm=.006)
        g.cone('lace',c+m(-.046,-.010,.030),c+m(.046,-.030,.040),.0100,.0100,.002);g.cone('lace',c+m(.046,-.010,.030),c+m(-.046,-.030,.040),.0100,.0100,.002)
    p=lambda k,t,b,kind='quilt',gg=g,**z:part(gg,k if isinstance(k,list) else [k],t,b,kind,id=k if isinstance(k,str) else k[0],**z)
    g.F['all']=np.min([g.F[k] for k in('body','ftL','ftR')],0);g.F['fist']=np.minimum(np.minimum(g.F['fiL'],g.F['fiR']),g.F['body'])
    p('body',3300,lambda P:wbody(P,.020),'body',ao='all');p('mask',560,'head','mask',h,ao='all',den=1.7);p('hair',620,'head','hair',h,ao='all');p('neck',90,'neck','hair',h,ao='all',den=.6);p('collar',300,'chest','collar',ao='all',den=1.1)
    p('belt',720,lambda P:wbody(P,.03,ARM),'copper',ao='belt',den=.8)
    p('lace',1500,lambda P:wbody(P,.020),'copper',ao='all',den=.65)
    for n in 'LR':p('fi'+n,560,'ha'+n,'fist',ao='fist',den=1.15);p('ft'+n,340,lambda P,n=n:boot(P,n),'shoe',ao='all')
    # 어깨: 가죽 끈판, 가슴의 V 줄, 매듭단추
    for zs in (1,-1):
        for s in (1,-1):
            Y=np.linspace(0,1,7);A_,B_=V(s*.185,1.395),V(s*(.075 if zs>0 else .055),1.075);nn=nz(V(B_[1]-A_[1],-(B_[0]-A_[0])));plate(g,['trunk'],[[tuple(A_*(1-t)+B_*t+nn*.0105*u*s) for u in(1,-1)][::1] for t in Y],lambda A:wbody(A,.03,ARM),'strap',11+s+zs,off=.008,th=.009,zs=zs,cu=1.)
            A_,B_=V(s*.120,1.430),V(s*.150,1.325);nn=nz(V(B_[1]-A_[1],-(B_[0]-A_[0])));plate(g,['trunk'],[[tuple(A_*(1-t)+B_*t+nn*.032*u*s) for u in(1,.33,-.33,-1)] for t in np.linspace(0,1,4)],lambda A:wbody(A,.03,ARM),'pad',21+s+zs,off=.014,th=.014,zs=zs)
    for s in (1,-1):k_.slab('pad',V(s*.140,1.452,-.022),frame((s*-.25,1,0),(0,0,1)),(.034,.010,.095),.005)
    for i,y in enumerate((1.335,1.280,1.225,1.170,)):
        z=g.surf(['trunk'],y,0)+.010
        for s in (1,-1):P=[V(s*.004,y,z+.004),V(s*.026,y+.008,z+.002),V(s*.044,y+.004,z-.004),V(s*.052,y-.004,z-.010)];g.tube('knot',P,[.0085,.0068,.0068,.0085],.002,m=3)
        g.ball('knot',V(0,y,z+.006),.0115,.003)
    p('knot',300,lambda P:wbody(P,.03,ARM),'copper',ao='knot',den=.8)
    # 어깨 위 두 고리: 구릿빛 살대 셋과 매듭
    for n,s in (('L',1),('R',-1)):
        ap=V(s*.225,1.745,-.040);f='hk'+n;b0=[V(s*.135,1.455,.040),V(s*.150,1.455,-.090),V(s*.250,1.425,-.040)]
        for b in b0:
            mid=b*.45+ap*.55;k_.cone(f,b,ap,.0080,.0065,.001);k_.ball(f,mid,.0135,.002,(1,.8,1));k_.ball(f,b,.0150,.003)
        k_.ball(f,ap,.0200,.004);P=[ap+V(np.sin(a)*.036,.052+np.cos(a)*.036,0) for a in np.linspace(0,2*np.pi,17)];k_.tube(f,P,[.0085]*17,.001,m=2);k_.F['all']=k_.F[f] if 'all' not in k_.F else np.minimum(k_.F['all'],k_.F[f]);p(f,430,f,'bone',k_,ao='all',den=.9)
    p('pad',160,'chest','pad2',k_,ao='pad',hard=34)
    # 팔을 따라 당겨진 줄 셋과 손목을 감은 줄
    for n,s in (('L',1),('R',-1)):
        a,e,w=(J[q+n][1] for q in('ua','fa','ha'));d1,d2=nz(e-a),nz(w-e)
        for j,(ph) in enumerate((-.55,.0,.55)):
            def off(d,r):x=nz(np.cross(d,(0,0,1.)))*(-s if np.cross(d,(0,0,1.))[0]*s<0 else 1);x=x*np.sign(x[0])*s;z=np.cross(d,x);z=z*np.sign(z[2]);return (x*np.cos(ph)+z*np.sin(ph))*r
            g.tube('cord',[a+off(d1,.092)+V(0,.03,0),a*.5+e*.5+off(d1,.089),e+off(nz(d1+d2),.080),e*.5+w*.5+off(d2,.066),w+off(d2,.050)],[.0076]*5,.001,m=5)
        x=nz(np.cross(d2,(0,0,1.)));y=np.cross(d2,x)
        for i in range(5):c=w-d2*(.004+.0165*i);P=[c+(x*np.sin(q)+y*np.cos(q))*(.047+.0006*i)+d2*.004*np.sin(q+i) for q in np.linspace(0,2*np.pi,13)];g.tube('cord',P,[.0086]*13,.001,m=2)
    p('cord',1100,lambda P:wbody(P,.020),'copper',ao='cord',den=.7)
    # 찢긴 소매 두 겹
    for n,s in (('L',1),('R',-1)):
        a,e,w=(J[q+n][1] for q in('ua','fa','ha'));d1,d2=nz(e-a),nz(w-e)
        for lay,(u,d,R,L0,fl) in enumerate(((a+V(0,.030,0)-V(s*.02,0,0),nz(d1+V(s*.25,0,0)),.088,.145,.030),(e*.72+w*.28,d2,.068,.120,.052))):
            z=nz(V(0,0,1.)-d*d[2]);x=np.cross(d,z);nu=18;tt=torn(nu,30+lay+3*(s>0),.20)
            def f(an,t,i,u=u,d=d,R=R,L0=L0,fl=fl,x=x,z=z,tt=tt,lay=lay):o=x*np.sin(an)+z*np.cos(an);L=L0*tt[i]*(1+.35*np.clip(-o[1]*1.2+.1,0,1)*lay);return u+o*(R*min(1,.55+1.5*t if not lay else .85+t)+fl*t*t+.005*np.sin(an*5+lay)*t)+d*L*t,o
            cloth(f,nu,4,(lambda A:wbody(A,.030)) if not lay else (lambda A:wbody(A,.018)),60+lay+2*(s>0))
    # 도포 자락: 앞이 트이고 옆·뒤가 길다. 밑단은 갈가리
    def L(u):a=.20+(2*np.pi-.40)*u;return .50+.13*(1-np.cos(a))*.5+.050*np.sin(u*2*np.pi*4+.7)+.030*np.sin(u*2*np.pi*9)
    drape(g,['trunk'],.20,2*np.pi-.20,46,7,1.045,L,.016,lambda u:.42,'quilt',41,ns=12,seg0=.47,L0=.66,wav=.012,th=.008,jag=.12,over=.86,den=1.1)
    drape(g,['trunk'],.75,2*np.pi-.75,34,4,1.060,lambda u:.30+.06*np.sin(u*2*np.pi*3+2)+.03*np.sin(u*2*np.pi*8),.026,lambda u:.50,'quilt',42,ns=12,seg0=.47,L0=.66,wav=.012,th=.008,jag=.16,over=.86,den=1.)
    b2=lambda a,b:(lambda t:{a+'0':1-min(1,t*1.6),a+'1':min(1,t*1.6)})
    leaf([(-.040,1.045,kz+.034),(-.050,.985,kz+.052),(-.060,.920,kz+.058),(-.066,.860,kz+.060),(-.074,.790,kz+.056),(-.080,.735,kz+.050)],[.016,.030,.036,.038,.034,.010],V(0,.1,1),b2('sa',''),'sash',51,fold=.18,th=.006,nu=2,jag=.25);leaf([(-.018,1.045,kz+.034),(-.004,.985,kz+.056),(.006,.925,kz+.060),(.012,.870,kz+.056),(.016,.830,kz+.052)],[.014,.024,.028,.026,.008],V(.1,.1,1),b2('sb',''),'sash',52,fold=.18,th=.006,nu=2,jag=.25)
    r_=np.random.default_rng(8)
    for i in range(13):
        a=np.radians(np.linspace(78,282,13)[i]);o=V(np.sin(a),0,np.cos(a));b=HC+V(o[0]*.092,-.045+r_.uniform(-.02,.03),-.016+o[2]*.100);l=r_.uniform(.085,.150)*(1.0 if abs(a-np.pi)<1.2 else .75);sd=V(o[2],0,-o[0])*r_.uniform(-.02,.02)
        leaf([b+V(0,l*.25,0)-o*.006,b,b-V(0,l*.5,0)+o*.012+sd*.4,b-V(0,l,0)+o*.020+sd],[.014,.022,.018,.003],o,(lambda t:{'head':1-.8*t,'ha_0':.8*t}) if abs(a-np.pi)<1.3 else (lambda t:{'head':1.}),'lock',70+i,fold=.4,th=.006,nu=1,jag=.15)
ARM=[k+n for k in('ua','fa','ha') for n in 'LR']
def boot(P,n):
    W=np.zeros((len(P),len(NAMES)));t=np.clip((P[:,1]-.105)/.05,0,1);t=t*t*(3-2*t);W[:,IX['si'+n]]=t;W[:,IX['ft'+n]]=1-t;return W
CU=V(206,104,66);SL=V(82,83,92)
def quilt(c,a,b,f1):
    """누빔: 비스듬히 엇갈린 바느질 골과 볼록한 칸"""
    u,v=(a+b)%1,(a-b)%1;e=np.minimum(np.minimum(u,1-u),np.minimum(v,1-v));c=c*(.80+.42*np.clip(e*2.6,0,1))[:,None];return mixc(c,(22,21,25),np.clip(1-e/.075,0,1)*np.clip(.75+.6*f1,.2,1)*.85)
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);sd=p.get('seed',0)
    if k in('quilt','strap','pad','sash','lock') and 'half' in p:
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,6,2),fbm(q,17,1),fbm(q,60,4);inn=np.where(I>=p['half'],.42,1.)
        if k=='lock':return mixc(np.tile(V(46,41,42),(m,1)),(20,18,20),np.clip(.5+np.sin(u*9+sd+3*f1),0,1)*.7)*inn[:,None]
        if k=='strap':c=mixc(np.tile(CU,(m,1)),(84,40,30),np.clip(.35+f1*.9,0,1)*.6);return c*(1-.45*np.clip((abs(u)-.6)/.4,0,1))[:,None]
        if k=='pad':c=mixc(np.tile(V(92,88,90),(m,1)),(48,45,48),np.clip(.4+f1*.8,0,1)*.6);e=np.maximum(abs(u),abs(t*2-1));return mixc(c,CU,np.clip((e-.74)/.08,0,1)*.9)
        if k=='sash':c=mixc(np.tile(V(168,146,124),(m,1)),(88,70,60),np.clip(.35+f0*.6+.5*np.sin(u*7+f1*3)*.6,0,1)*.7);c=mixc(c,CU,np.clip((abs(u)-.80)/.12,0,1)*.7+np.clip((t-.88)/.08,0,1)*.7);return c*inn[:,None]
        big=sd in(41,42);c=mixc(np.tile(SL,(m,1)),SL*.55,np.clip(.35+f0*.7+.4*f1,0,1)*.6);nU,nT=(13.,4.6 if sd==41 else 2.6) if big else (4.,1.6);c=quilt(c,u*nU*.5,t*nT,f1)
        vv=np.sin((u*(23 if big else 7)+sd)+1.6*np.sin(t*4+u*5)+1.5*f0);c=c*(1+.26*vv*np.clip(t*1.6,.2,1))[:,None]*(.74+.42*t)[:,None];c=mixc(c,(150,146,146),np.clip(cvx(vv)*.5+f2*.4-.35,0,1)*.45)
        e=np.clip((t-(.925 if big else .86)+.03*f1)/.022,0,1)
        if sd==41:e=np.maximum(e,np.clip((abs(u)-.972)/.008,0,1))
        c=mixc(c,CU*(1+.25*f1)[:,None],e*.95);c=mixc(c,CU*.8,np.clip(f1*1.6-.86,0,1)*.7);return c*inn[:,None]*(.90+.25*np.clip(n@V(-.45,.45,.75),-.5,1))[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,15,1),fbm(Q,55,4);x,y,z=q.T
    if k=='copper':tw=np.sin((x*.8+y*1.4+z)*300);c=mixc(np.tile(CU,(m,1)),(92,42,32),np.clip(.32+f1*.7-.35*tw,0,1)*.6);c=mixc(c,(246,158,112),np.clip(cv*1.1,0,1)*.45);return finish(c,N,n,ao*.8,cv,cw,1.)
    if k=='bone':c=mixc(np.tile(V(196,150,124),(m,1)),(120,64,46),np.clip(.35+f1*.8,0,1)*.6);c=mixc(c,(44,30,28),np.clip(1-abs(y-1.745)/.022,0,1)*.85);c=mixc(c,(226,192,166),np.clip((y-1.78)/.02,0,1)*.6);return finish(c,N,n,ao*.6,cv,cw,.9)
    if k=='pad2':return finish(mixc(np.tile(V(92,88,90),(m,1)),CU,np.clip(cv*2,0,1)*.7),N,n,ao*.6,cv,cw,1.)
    if k=='mask':
        X,Y,Z_=loc(x,y,z);c=mixc(np.tile(V(206,204,206),(m,1)),(136,133,140),np.clip(.35+f1*.9+.3*f2,0,1)*.6);c=mixc(c,(244,242,242),np.clip(cv*1.1+.3*f2,0,1)*.4);t=np.clip((.092-Y)/.205,0,1)
        c=mixc(c,CU,np.clip((.0085-abs(X))/.002,0,1)*(Y<.045)*.9);c=mixc(c,CU*.95,np.exp(-((Y-.031-1.6*X*X)/.0075)**2)*.9);c=mixc(c,CU*.8,np.clip((abs(X)/mw(t)-.86)/.08,0,1)*.6)
        for a,b in ((V(-.040,.062),V(-.012,.050)),(V(-.030,.078),V(-.016,.040)),(V(.030,-.045),V(.044,-.020)),(V(-.044,-.040),V(-.026,-.062))):
            P2=np.stack([X,Y],1);u=b-a;tt=np.clip(((P2-a)@u)/(u@u),0,1);c=mixc(c,(190,66,40),np.clip((.0036-np.linalg.norm(P2-a-tt[:,None]*u,axis=1))/.0015,0,1)*.85)
        c=mixc(c,(10,9,12),np.exp(-((Y-.006)/.0072)**4)*(abs(X)<.056));r=np.hypot(X-.028,Y-.062);c=mixc(c,(214,232,255),np.exp(-(r/.013)**2));return finish(c,N,n,ao*.4,cv*.4,cw*.5,.8,.6)
    if k=='hair':an=np.arctan2(x,z-HC[2]);st=np.sin(an*16+3*np.sin(y*20+an)+2*f0);c=mixc(np.tile(V(46,41,42),(m,1)),(18,16,18),np.clip(.5-st*.6,0,1)*.8);c=mixc(c,(96,88,88),np.clip(st*1.4-.9,0,1)*.5);return finish(c,N,n,ao*.8,cv*.6,cw,1.)
    if k=='collar':c=mixc(np.tile(SL*.9,(m,1)),SL*.5,np.clip(.4+f1*.8,0,1)*.6);c=mixc(c,CU,np.clip((y+.16*z-1.512)/.004,0,1)*.9+np.clip((.0085-abs(z-.050-(abs(x)-.022)*1.5))/.003,0,1)*.9);return finish(c,N,n,ao*.7,cv*.4,cw,1.)
    if k=='fist':c=mixc(np.tile(V(150,128,116),(m,1)),(92,66,58),np.clip(.35+f1*.8,0,1)*.6);c=mixc(c,CU,np.clip(ao*2.2-.35,0,1)*.75);c=mixc(c,(206,186,172),np.clip(cv*1.3,0,1)*.45);return finish(c,N,n,ao*.6,cv,cw,1.)
    if k=='shoe':c=mixc(np.tile(V(78,72,70),(m,1)),(40,36,37),np.clip(.4+f1*.8,0,1)*.6);c=mixc(c,CU*.8,np.clip((.022-abs(y-.050-.22*(z*0)))/.006,0,1)*np.clip(f1*2-.2,0,1)*.5);c=mixc(c,(24,21,22),np.clip((.018-y)/.004,0,1)*.8);return finish(c,N,n,ao,cv,cw,1.1)
    # 몸옷: 위는 누빈 저고리, 다리는 거친 회갈색 바지, 종아리는 어두운 감발
    leg=np.clip((.99-y)/.02,0,1)*(np.abs(x)<.30);c=mixc(np.tile(SL*.95,(m,1)),SL*.5,np.clip(.35+f0*.7+.4*f1,0,1)*.6);an=np.arctan2(x,z);s_=np.sign(x)
    up=quilt(c,np.where(np.abs(x)<.19,x*9.,np.hypot(x,z)*8.),y*9.,f1);pant=mixc(np.tile(V(112,103,99),(m,1)),(60,54,54),np.clip(.35+f0*.6+.5*f1,0,1)*.65)*(1+.12*np.sin((x+z)*260+y*90))[:,None];cal=mixc(np.tile(V(70,62,62),(m,1)),(38,33,35),np.clip(.4+f1*.8+.3*np.sin(y*150),0,1)*.6)
    cu=np.clip((.385-y)/.02,0,1);c=mixc(up,pant,leg);c=mixc(c,cal,leg*cu);c=mixc(c,CU*.75,np.clip(f1*1.5-.72,0,1)*.45);return finish(c,N,n,ao*.8,cv*.8,cw,1.1)
cvx=lambda v:np.clip(v-.4,0,1)
# ── 동작: 줄에 매달린 몸. 어깨가 먼저 들리고 몸통이 늦게 따라온다
ST=dict(hip=(0,-.040,-.010),hipR=(8,-12,0),spine=(9,-1,0),chest=(12,-3,0),neck=(8,0,0),head=(-8,15,3),fL=(.020,0,.140,0,12),fR=(-.030,0,-.130,0,26),aL=(.270,-.430,.190),aR=(-.290,-.430,.110),poL=(.9,-.1,-.8),poR=(-.9,-.1,-.8),hL=(0,0,0),hR=(0,0,0),shL=(0,.010,.010),shR=(0,.010,.010),kn=.30,hkL=(0,0,0),hkR=(0,0,0))
tk=lambda p,a,w:np.exp(-((p-a)/w)**2)
def idle(t):
    """축 처졌다가 한쪽 어깨씩 줄에 당겨져 다시 선다"""
    p=t/3.2;a,b=tk(p,.28,.050),tk(p,.72,.050);a2,b2=tk(p,.33,.07),tk(p,.77,.07);sag=S_(2*p,.0)
    return plus(ST,hip=(.014*S_(p),.010*sag-.004,0),hipR=(1.5*sag,2*S_(p),2.5*S_(p)),spine=(-2*sag,0,-2*S_(p)),chest=(2.5*sag-3*(a+b),3*(b-a),7*(a-b)),neck=(3*sag,0,0),head=(5*sag+5*(a2+b2),4*S_(p,.1),-10*(a2-b2)),shL=(0,.050*a,-.010*a),shR=(0,.050*b,-.010*b),aL=(.010*a,.055*a2+.010*S_(2*p,-.1),-.030*a2),aR=(-.010*b,.055*b2+.010*S_(2*p,-.1),-.030*b2),hkL=(-10*a+5*S_(p,.2),0,6*a),hkR=(-10*b+5*S_(p,.4),0,-6*b))
WT=1.06
def walk(t):
    """성큼성큼 앞으로 쏠려 걷고, 내딛는 쪽 어깨가 줄에 들린다"""
    p=t/WT;b=dict(ST);b.update(fL=np.add(foot(p,.275,.60,.085,16,40,8,.014),(.010,0,.02,0,0)),fR=np.add(foot(p+.5,.275,.60,.085,16,40,8,-.014),(-.010,0,.02,0,0)));l,r=max(0,C_(p,-.03)),max(0,-C_(p,-.03))
    b.update(hip=(.028*S_(p,-.03),-.062-.024*C_(2*p,-.10),.012*S_(2*p,.1)),hipR=(10+2*S_(2*p,.05),-14*C_(p,-.02),4*S_(p,-.04)),spine=(11+2*S_(2*p,-.05),5*C_(p,-.06),-3*S_(p,-.06)),chest=(14+3*S_(2*p,-.12),15*C_(p,-.10),-5*S_(p,-.09)),neck=(8,0,0),head=(-16-4*S_(2*p,-.22),-8*C_(p,-.16),5*S_(p,-.22)),aL=(.285,-.415+.035*l,.180-.200*C_(p,-.08)),aR=(-.285,-.415+.035*r,.180+.200*C_(p,-.08)),shL=(0,.012+.026*l,.01),shR=(0,.012+.026*r,.01),hkL=(-8*l+6*S_(p,-.2),0,0),hkR=(-8*r-6*S_(p,-.2),0,0));return b
AT=track([(0,ST),
 # 오른팔이 줄에 휙 당겨져 뒤로 끌려간다
 (.12,dict(hip=(-.010,-.090,-.060),hipR=(8,-24,0),spine=(9,-5,0),chest=(10,-12,-3),head=(-10,36,0),aL=(.200,-.260,.330),aR=(-.330,-.250,-.060),gR=0,wR=(-.36,1.10,-.12),shR=(0,.045,-.030),hkR=(-22,0,-8),hkL=(0,0,0),fL=(.020,.02,.12,-4,12),fR=(-.030,0,-.130,0,34))),
 (.25,dict(hip=(-.020,-.120,-.170),hipR=(1,-44,2),spine=(1,-12,0),chest=(-4,-24,-7),neck=(2,0,0),head=(0,72,6),gR=1,wR=(-.48,1.31,-.46),poR=(-.7,.3,-.9),aL=(.120,-.130,.440),shR=(0,.060,-.045),hkR=(-34,0,-12),fL=(.020,.070,.06,-12,10),fR=(-.030,0,-.130,0,44))),
 (.40,dict(hip=(-.024,-.130,-.195),hipR=(-1,-48,2),chest=(-7,-28,-8),head=(2,80,6),wR=(-.49,1.34,-.51),hkR=(-40,0,-14),fL=(.020,.085,.08,-14,8))),
 (.455,dict(hip=(-.010,-.120,.070),hipR=(12,-10,0),spine=(10,-2,0),chest=(14,-3,-1),neck=(5,0,0),head=(-18,14,0),wR=(-.32,1.30,.30),aL=(.190,-.220,.300),hkR=(10,0,0),hkL=(-14,0,4),fL=(.020,.035,.46,-10,10),fR=(-.030,0,-.150,18,38))),
 (.50,dict(hip=(.0,-.205,.285),hipR=(18,32,-1),spine=(14,12,0),chest=(16,28,3),neck=(6,0,0),head=(-34,-64,-3),gR=1,wR=(-.06,1.26,1.36),poR=(-1,-.4,-.2),shR=(0,.0,.110),shL=(0,.0,-.03),aL=(.330,-.330,-.020),hR=(-8,0,0),hkR=(26,0,6),hkL=(-20,0,6),fL=(.020,0,.58,0,10),fR=(-.030,0,-.160,50,16))),
 (.54,dict(hip=(.0,-.214,.300),chest=(17,31,3),wR=(-.05,1.255,1.38))),
 (.64,dict(hip=(.0,-.208,.285),hipR=(17,29,-1),chest=(16,26,2),wR=(-.07,1.24,1.18),head=(-31,-56,-2),hkR=(14,0,3),hkL=(-6,0,2),fL=(.020,0,.58,0,10),fR=(-.030,0,-.160,46,18))),
 # 왼어깨부터 줄에 들려 다시 선다
 (.80,dict(hip=(.006,-.110,.110),hipR=(11,2,2),spine=(10,2,0),chest=(12,4,7),neck=(8,0,0),head=(-12,0,-6),gR=0,aR=(-.260,-.380,.230),wR=(-.22,1.05,.60),hR=(0,0,0),aL=(.300,-.350,.140),shL=(0,.050,-.010),shR=(0,.0,.02),hkL=(-16,0,8),hkR=(4,0,0),fL=(.020,.060,.36,6,10),fR=(-.030,0,-.130,10,28),poR=ST['poR'])),(1.,dict(ST,gR=0,wR=(-.2,1.,.4)))],1.)
HT=track([(0,ST),(.05,dict(hip=(.010,-.050,-.095),hipR=(-4,-4,3),spine=(-4,5,2),chest=(-10,10,6),neck=(-7,0,0),head=(-24,-10,-14),aL=(.36,-.32,.26),aR=(-.38,-.30,.20),fL=(.020,0,.140,-8,12),shL=(0,.04,0),shR=(0,.03,0),hkL=(-26,0,8),hkR=(-22,0,-8))),(.14,dict(hip=(0,-.090,-.065),hipR=(12,-13,0),spine=(13,-1,0),chest=(20,-4,-3),neck=(12,0,0),head=(6,14,10),aL=(.27,-.46,.13),aR=(-.28,-.46,.08),fL=(.020,0,.140,0,12),shL=(0,-.01,.02),shR=(0,-.01,.02),hkL=(16,0,0),hkR=(18,0,0))),(.27,dict(hip=(0,-.055,-.028),chest=(12,-3,0),head=(-9,17,2),hkL=(-6,0,0),hkR=(-6,0,0))),(.44,ST)],.44)
DT=track([(0,ST),(.10,dict(hip=(.008,-.020,-.080),hipR=(-6,-4,3),spine=(-6,4,3),chest=(-14,8,6),neck=(-9,0,0),head=(-26,-8,-12),aL=(.40,-.12,.22),aR=(-.42,-.08,.18),fL=(.020,0,.140,-8,12),shL=(0,.07,0),shR=(0,.07,0),hkL=(-24,0,10),hkR=(-24,0,-10))),
 # 줄이 풀려 무릎부터 털썩
 (.32,dict(hip=(-.010,-.300,-.030),hipR=(12,-2,4),spine=(16,2,2),chest=(24,2,4),neck=(14,0,0),head=(20,2,12),aL=(.27,-.44,.16),aR=(-.28,-.44,.14),fL=(.020,0,.03,24,12),fR=(-.030,0,-.18,46,14),shL=(0,-.03,.02),shR=(0,-.03,.02),hkL=(34,0,14),hkR=(40,0,-14))),
 (.50,dict(hip=(-.010,-.470,.01),hipR=(8,-2,2),spine=(16,0,0),chest=(24,0,-2),head=(24,2,-6),aL=(.26,-.46,.18),aR=(-.27,-.46,.16),fL=(.03,0,-.29,62,12),fR=(-.03,0,-.34,62,14),hkL=(20,0,14),hkR=(22,0,-14))),
 (.74,dict(hip=(-.010,-.468,.04),hipR=(16,-2,2),spine=(20,0,0),chest=(28,0,0),neck=(16,0,0),head=(26,4,2),aL=(.29,-.40,.26),aR=(-.29,-.40,.26),poL=(1,.2,-.2),poR=(-1,.2,-.2))),
 (1.00,dict(hip=(-.01,-.750,.19),hipR=(72,-4,3),spine=(8,0,2),chest=(5,0,2),neck=(-4,0,0),head=(-10,26,8),aL=(.42,.02,.12),aR=(-.42,.12,.10),fL=(.03,0,-.60,74,12),fR=(-.03,0,-.65,74,12),hkL=(30,0,20),hkR=(30,0,-20))),
 (1.10,dict(hip=(-.01,-.730,.195),hipR=(74,-4,3),chest=(2,0,2),head=(-15,30,10),hkL=(10,0,24),hkR=(10,0,-24))),(1.24,dict(hip=(-.01,-.757,.20),hipR=(76,-4,3),chest=(4,0,2),head=(-8,35,12),hkL=(36,0,26),hkR=(36,0,-26))),(1.6,dict())],1.6)
def clips():
    OPT.update(sole=((-.092,.185),(-.092,-.060),(-.080,.195)),leg=.125,floor=.03,shin=(.125,.095),follow=.70,vmax=4.,part=.12)
    def post(G,T,q):
        for n in 'LR':
            f=.35;sh=G['chest']@np.asarray(q.get('sh'+n,(0,0,0)),float)
            G['hk'+n]=G['chest']@E_(*np.asarray(q.get('hk'+n,(0,0,0)),float));T['hk'+n]=T['chest']+G['chest']@(RP['hk'+n]-RP['chest'])+sh*f
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.70,1.08,.55)
