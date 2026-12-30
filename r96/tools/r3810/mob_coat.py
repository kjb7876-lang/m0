"""백의 구속자(coatRestrainer): 뾰족한 흰 덮개와 각진 눈가리개, 솟은 어깨 덮개, 두꺼운 소맷부리, 앞이 트인 긴 흰 외투. 꼿꼿이 걸어와 손을 뻗어 움켜쥐고 끌어당긴다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
def skeleton():
    human(hip=.96,spine=1.09,chest=1.24,neck=1.475,head=1.545,sx=.190,sy=1.430,sz=-.015,el=(.275,1.185,-.035),wr=(.335,.955,.020),tx=.092,ty=.93,kn=(.112,.520,.025),an=(.122,.100,-.02),toe=.175,palm=.080,fingers=True)
    for n in 'LR':J['pd'+n]=('chest',J['ua'+n][1]+V(0,.02,0))
    ring(12,1.095,.160,.135,.80,(.120,.215),K=70.,C=7.5,g=.5);chain('key','hips',[(-.105,1.07,.140),(-.118,1.02,.160),(-.128,.905,.175)],K=60.,C=4.,g=.9)
G=Grid((-.46,-.01,-.28),(.46,1.84,.30),.0056)
HC=V(0,1.640,.015)
SW=[]
def roof(x,y,z,t=0.):
    """여덟 모 덮개: 위는 완만, 아래는 가파름"""
    h=y-HC[1];b=z-HC[2]+.018;o=None
    for i in range(8):
        a=2*np.pi*(i+.5)/8;u=x*np.sin(a)+b*np.cos(a)*(.90 if np.cos(a)<0 else 1.02)
        for (nx,ny,d) in ((.905,.425,.1155),(.66,.75,.1385)):
            q=u*nx+h*ny-d+t;o=q if o is None else np.maximum(o,q)
    return o
def shape():
    g=G;Z=(0,0,1)
    # 머리: 덮개(속을 비움), 눈가리개, 검은 얼굴, 귀 옆 드림
    g.add('hood',HC-.22,HC+.22,lambda x,y,z:np.maximum(np.maximum(roof(x,y,z),-.066-.10*np.clip(z,-.2,.1)-(y-HC[1])),-roof(x,y,z,.016)),.002)
    g.slab('hood',HC+V(0,-.045,.135),np.eye(3),(.082,.070,.070),.002,cut=True)
    g.slab('visor',HC+V(0,.014,.098),frame((0,1,.10),Z),(.078,.034,.040),.004,(.06,.0))
    for s in (1,-1):g.slab('visor',HC+V(s*.079,-.035,.062),frame((s*.10,1,.15),Z),(.007,.052,.028),.003,(.0,-.35))
    g.cone('face',HC+V(0,.03,.0),HC+V(0,-.075,.020),.074,.052,.04,(1,1,1.08));g.cone('face',HC+V(0,-.05,.055),HC+V(0,-.075,.052),.026,.022,.03);g.cone('neck',(0,1.42,-.004),(0,1.57,.010),.052,.050,.01)
    # 깃: 앞이 벌어진 높은 깃
    g.add('collar',V(-.13,1.42,-.13),V(.13,1.57,.14),lambda x,y,z:np.maximum(np.maximum(np.abs(np.hypot(x,(z-.002)/.96)-(.078+.10*np.clip(y-1.46,-.05,.12)))-.0065,np.abs(y-1.495+.10*z)-.050),z-.050-(np.abs(x)-.030)*1.6)*.9,.002)
    # 몸통: 허리로 좁아지는 각진 외투
    g.cone('coat',(0,1.375,-.012),(0,1.12,.0),.128,.108,.05,(1.14,1,.86),wr(.005,15,.7,.1));g.cone('coat',(-.140,1.385,-.018),(.140,1.385,-.018),.050,.050,.05);g.cone('coat',(0,1.12,.0),(0,1.05,0),.108,.112,.03,(1.15,1,.95))
    g.cone('vest',(0,1.40,.030),(0,1.05,.040),.075,.080,.03,(1,1,.95));g.cone('vest',(0,1.05,.0),(0,.94,0),.108,.108,.04,(1.10,1,.92))
    lap=lambda y:.030+.012*np.clip((1.42-y)/.3,0,1)     # 앞이 트인 폭
    g.add('coat',V(-.06,1.08,.04),V(.06,1.50,.2),lambda x,y,z:np.maximum(np.abs(x)-lap(y),.055-z)+0*y,.002,cut=True)
    for s in (1,-1):   # 접은 깃: 어깨에서 허리로 좁아지는 세모판
        Y=np.linspace(1.425,1.155,8);plate(g,['coat'],[[(s*(lap(y)*(1-u)+max(lap(y)+.003,.030+.40*(y-1.155)-(.045*max(0,(y-1.375)/.05)))*u),y+.012*u*(y>1.40)) for u in (0,.5,1)] for y in Y],'chest','lapel',3+s,off=.006,th=.008)
    r=g.surf(['coat'],1.36,-.55);g.slab('tab',(-.080,1.372,r*.86+.010),frame((.0,1,-.12),(-.25,.1,1)),(.062,.019,.0075),.003);SW.append((V(-.118,1.374,r*.80+.018),V(-.35,.1,1)))
    g.lathe('belt',V(0,1.112,.0),[(-.026,.1235),(.026,.1225)],sq=(1.16,.98),sm=.003);g.slab('buck',(0,1.112,.123),np.eye(3),(.036,.031,.010),.004);g.slab('buck',(0,1.112,.134),np.eye(3),(.020,.016,.008),.002,cut=True)
    for n,s in (('L',1),('R',-1)):
        a,e,w,t,k,c=(J[q+n][1] for q in ('ua','fa','ha','th','si','ft'));T=TOE[n];h=HAND[n];m=lambda x,y,z:V(s*x,y,z);d=nz(w-e)
        # 어깨 덮개: 끝이 위로 솟은 두 겹 판
        def pad(x,y,z,o,lo,wz):
            u=(x-a[0])*s;v=y-a[1];zz=z-a[2];top=v-(.022+.36*np.clip(u+.02,0,.2))+.55*np.abs(zz)*.45;out=(u-(.088+.40*np.clip(v+.10,0,.2)))*.92-o;f=np.abs(zz)-(wz-.34*np.clip(u-.01,0,.14));return np.maximum(np.maximum(np.maximum(top,out),f),np.maximum(lo-v+.25*np.abs(zz),-u-.095+.0*v))
        box=(a-V(.16,.20,.15),a+V(.16,.12,.15))
        for i,(o,lo,wz) in enumerate(((.0,-.092,.094),(-.013,-.150,.086))):
            g.add('pd'+n,*box,lambda x,y,z:np.maximum(pad(x,y,z,o,lo,wz),-pad(x,y+.012,z,o-.011,lo-.05,wz-.010)),.0015)
        # 소매와 두꺼운 소맷부리
        g.cone('sleeve',a+V(0,-.028,0),e,.056,.054,.03,fold=wr(.0075,24,1.3+s,1.));g.cone('sleeve',e,e*.35+w*.65,.054,.050,.03,fold=wr(.0075,24,2.4+s,.1));g.cone('sleeve',(s*.13,1.375,-.015),a+V(0,-.030,0),.052,.056,.04)
        q0,q1=e*.60+w*.40,w+d*.012;g.cyl('cuff'+n,q0,q1,.0700,.0770,rd=.005,hollow=.013,n=0);g.cyl('cuff'+n,q0,q0+d*.012,.0740,rd=.003);g.cyl('cuff'+n,q1-d*.022,q1,.0815,rd=.004,hollow=.015);g.cone('ha'+n,w-d*.10,w+d*.02,.034,.032,.01)
        ox=nz(V(s,0,.35)-d*(V(s,0,.35)@d))
        for u in (.32,.70):SW.append((q0*(1-u)+q1*u+ox*.0755,ox))
        # 장갑 낀 손
        z=nz(V(0,0,1.)-d*d[2]);xo=np.cross(d,z);xo=xo*np.sign(xo[0])*s;R=np.stack([np.cross(d,z),d,z],1)
        g.slab('ha'+n,w+d*.050,R,(.021,.040,.043),.014,(0,-.08),sm=.02);g.cone('ha'+n,w+d*.02+z*.030,w+d*.045+z*.046,.020,.018,.02)
        for i in range(4):
            q=w+d*(.086-.004*abs(i-1.4))+z*(.034-.0225*i);l=(.044,.049,.047,.038)[i];g.cone('ha'+n,q-d*.04,q,.008,.0135,.010);g.cone('k1'+n,q-d*.004,q+d*l,.0140,.0128,.001);g.ball('k1'+n,q+d*l,.0140,.006);g.cone('k2'+n,q+d*l,q+d*l*1.80,.0128,.0095,.001)
        g.cone('tb'+n,w+d*.034+z*.040,w+d*.070+z*.068,.0170,.0145,.001);g.cone('tb'+n,w+d*.070+z*.068,w+d*.105+z*.078,.0145,.0100,.004)
        # 부푼 바지, 장화
        g.cone('pant',t+V(0,.03,0),k,.088,.070,.05,(1,1,1.06),wr(.009,18,.5+s,1.));g.cone('pant',k,k*.52+c*.48,.071,.080,.04,(1,1,1.08),wr(.010,17,1.4+s,.9));g.cone('pant',k*.52+c*.48,k*.40+c*.60,.084,.060,.02,(1,1,1.05))
        g.cyl('ft'+n,k*.50+c*.50,c+V(0,-.01,0),.0600,.0560,rd=.006,sq=(1,1.10));g.cyl('ft'+n,k*.48+c*.52,k*.42+c*.58,.0640,rd=.004,sq=(1,1.10))
        for u in (.20,.55):q=k*(.42-.42*u)+c*(.58+.42*u);g.cyl('ft'+n,q+V(0,.008,0),q-V(0,.008,0),.0615-.002*u,rd=.003,sq=(1,1.10))
        g.cone('ft'+n,c+V(0,-.045,-.030),T+V(0,.024,-.055),.052,.046,.03,(1.04,1,1));g.cone('ft'+n,T+V(0,.028,-.070),T+V(0,.014,-.018),.050,.040,.03,(1.10,.95,1));o=.5*(c+T)
        g.slab('ft'+n,V(o[0],.012,o[2]-.006),np.eye(3),(.0510,.012,.132),.005,ch=.03,sm=.002);g.slab('ft'+n,(c[0],.018,c[2]-.034),np.eye(3),(.046,.018,.040),.004,sm=.002);g.slab('ft'+n,(c[0],.0,c[2]+.050),np.eye(3),(.08,.012,.022),.002,cut=True)
    g.cone('pant',(-.03,.99,0),(.03,.99,0),.108,.108,.05,(1.1,1,.95))
    for q,o in SW:R=frame((0,1,0),o);g.slab('rv',q,R,(.0125,.0125,.0090),.002)
    kq=[V(-.105,1.07,.140),V(-.118,1.02,.160),V(-.128,.905,.175)];R=frame(kq[2]-kq[1],Z)
    A=np.linspace(0,2*np.pi,13);P=[V(-.112,1.044,.152)+V(np.cos(a)*.017,np.sin(a)*.021,0) for a in A]
    for p,q in zip(P,P[1:]):g.cone('ring',p,q,.0042,.0042,.001)
    g.slab('tag',.42*kq[1]+.58*kq[2],R,(.0175,.046,.0085),.004);g.slab('tag',.92*kq[1]+.08*kq[2],R,(.0085,.012,.006),.002)
    arm=lambda k:k[:2] in('ha','k1','k2','tb') or k[:4]=='cuff'
    g.F['arm']=np.min([g.F[k] for k in list(g.F) if arm(k)]+[g.F['sleeve']],0);g.F['hd']=np.min([g.F[k] for k in('hood','visor','face','neck','collar')],0);g.F['all']=np.min([g.F[k] for k in list(g.F) if not arm(k) and k not in('arm','hd')],0)
    p=lambda k,t,b,kind='white',**z:part(g,k if isinstance(k,list) else [k],t,b,kind,id=k if isinstance(k,str) else k[0],**z)
    p(['coat','vest','neck','sleeve','pant'],3900,lambda P:wbody(P),'body',ao='all');p('hood',640,'head',hard=30,ao='hd',den=1.25);p('visor',150,'head',hard=30,ao='hd',den=1.3);p('face',240,'head','dark',ao='hd',den=1.);p('collar',260,'neck',hard=40,ao='hd',den=1.1);p('belt',150,'spine',hard=40,ao='all');p('buck',90,'spine','dark',hard=34,ao='all');p('tab',50,'chest',hard=34,ao='all',den=1.2)
    p('ring',90,'key0','dark',ao='all');p('tag',80,'key1','tag',hard=34,ao='all',den=1.6)
    for n in 'LR':
        p('pd'+n,460,'pd'+n,hard=32,ao='all',den=1.05);p('cuff'+n,330,'fa'+n,hard=36,ao='arm',den=1.05);p('ft'+n,560,'ft'+n if False else (lambda P,n=n:boot(P,n)),'boot',hard=50,ao='all')
        for k,t in (('ha',240),('k1',240),('k2',200),('tb',120)):p(k+n,t,k+n,'dark',ao='arm',den=.9)
    for q,o in SW:
        N=len(PARTS);b='chest' if q[1]>1.3 else ('faL' if q[0]>0 else 'faR');R=frame((0,1,0),o);h=.0130;B=np.array([q+R@V(x*h,y*h,.0) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))]+[q+R@V(x*h*.55,y*h*.55,.0125) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))]);T=np.array([(4,5,6),(4,6,7)]+[t for i in range(4) for t in((i,(i+1)%4,4+(i+1)%4),(i,4+(i+1)%4,4+i))]);PARTS.append(dict(P=B,T=T,W=one(B,b),g=g,kind='stud',den=.9,hard=20,ao='all',id='stud'))
    # 긴 외투 자락: 앞이 트이고 뒤가 갈라짐
    for i,(a0,a1) in enumerate(((.30,np.pi-.015),(np.pi+.015,2*np.pi-.30))):
        s=1-2*i;L=lambda u,i=i:.835+.035*np.sin((u if i==0 else 1-u)*np.pi*1.0)-.05*np.exp(-(((u if i==0 else 1-u)-1)/.12)**2)
        drape(g,['coat','belt','pant'],a0,a1,17,11,1.100,L,.016,lambda u,i=i:.245+.03*np.cos(((u if i==0 else 1-u))*np.pi),'tail',11+i,ns=12,seg0=.47,L0=.80,wav=.012,th=.007,den=.95,jag=.012,over=.86)
def boot(P,n):
    k,c=J['si'+n][1],J['ft'+n][1];W=np.zeros((len(P),len(NAMES)));t=np.clip((P[:,1]-.115)/.05,0,1);t=t*t*(3-2*t);W[:,IX['si'+n]]=t;W[:,IX['ft'+n]]=1-t;return W
def paper(Q,n,m,f0,f1,f2,cv,cw,ao):
    """두꺼운 흰 캔버스: 붓결, 얇은 회색 얼룩, 붉은 기운"""
    st=noise3(Q*V(1,.35,1),42,3);c=mixc(np.tile(V(226,221,212),(m,1)),(188,184,180),np.clip(.35+f0*.9+st*.25,0,1)*.52);c=mixc(c,(250,247,238),np.clip(cv*1.1+cw*.12+.16*f2,0,1)*.45);c=mixc(c,(176,138,132),np.clip(fbm(Q,7,8)*1.6-.62,0,1)*.42);c=mixc(c,(120,114,114),np.clip(ao*1.15-.22+.22*f1,0,1)*.55);return c*(1+.05*st)[:,None]
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k=='tail':
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,4,2),fbm(q,12,1),fbm(q,45,4);a=np.arctan2(q[:,0],q[:,2]);c=paper(q,n,m,f0,f1,f2,0*f1,0*f1,.1+0*f1);fd=np.sin(a*7+1.2*np.sin(t*3+a*2)+.8*f0)
        s=(1+.20*fd*np.clip(t*1.8,.15,1)-.10*np.sin(a*15+t*4))*np.clip(.62+t*1.5,0,1)*(.93+.20*np.clip(n@V(-.45,.45,.75),-.5,1));inn=I>=p['half'];c=np.where(inn[:,None],c*V(.42,.40,.42),c)
        e=np.clip((abs(u)-.955)/.012,0,1)*np.clip((.985-abs(u))/.010,0,1)+np.clip((t-.958)/.008,0,1)*np.clip((.972-t)/.006,0,1);c=c*(1-.34*np.clip(e,0,1))[:,None];c=mixc(c,(104,92,90),np.clip((t-.80)/.2+.6*f1-.30,0,1)*.55);return c*s[:,None]   # 끝단에 밴 때
    if k=='lapel':
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,4,2),fbm(q,12,1),fbm(q,45,4);c=paper(q,n,m,f0,f1,f2,.12*(abs(u)>.93),0*f1,.04+0*f1);e=np.clip((abs(u)-.80)/.03,0,1)*np.clip((.88-abs(u))/.03,0,1);return mixc(c*(1.0+.10*np.clip(n@V(-.45,.45,.75),-.5,1))[:,None],(120,112,112),e*.55)
    if k=='stud':return np.tile(V(92,88,88),(m,1))*np.clip(.72+.75*np.clip(n@nz(V(-.5,.7,.5)),-.4,1),.3,1.6)[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,13,1),fbm(Q,50,4);x,y,z=q.T
    dk=mixc(np.tile(V(70,68,72),(m,1)),(44,42,47),np.clip(.4+f1*.8,0,1)*.65);dk=mixc(dk,(118,114,116),np.clip(cv*1.3+cw*.12+.2*f2-.08,0,1)*.40)
    if k=='dark':
        if p['id']=='face':dk=dk*np.clip(.42+(1.60-y)*4,.30,.9)[:,None]
        return finish(dk,N,n,ao*.9,cv,cw,1.)
    if k=='tag':return finish(mixc(np.tile(V(62,68,128),(m,1)),(36,38,78),np.clip(.4+f1,0,1)*.5),N,n,ao*.5,cv,cw,.8)
    if k=='boot':
        c=mixc(np.tile(V(84,80,82),(m,1)),(50,47,51),np.clip(.4+f1*.9,0,1)*.6);c=mixc(c,(146,140,138),np.clip(cv*1.3+.25*f2-.1,0,1)*.42);c=mixc(c,(30,27,29),np.clip((.024-y)/.004,0,1)*.8);c=mixc(c,(112,102,96),np.clip((.12-y)/.12+.5*f1-.4,0,1)*.35);return finish(c,N,n,ao,cv,cw,1.1)
    w=paper(Q,N,m,f0,f1,f2,cv,cw,ao);sm=0*x
    if k=='body':
        D=np.stack([np.minimum(g.at('coat',Q),g.at('sleeve',Q)),g.at('vest',Q),g.at('neck',Q),g.at('pant',Q)],1);i=D.argmin(1);w=mixc(w,(92,88,88),np.clip(1.2-abs(x)/.0022,0,1)*(z<0)*(y>1.13)*.6)
        dv=dk*(1-.25*(np.abs(((y-1.0)*22)%1-.5)>.46))[:,None];dv=mixc(dv,(24,22,25),np.clip(1.2-abs(x)/.003,0,1)*(z>0)*.7);c=np.where((i==0)[:,None],w,np.where((i==3)[:,None],dk,dv));return finish(c,N,n,ao*.95,cv,cw,np.where(i==0,.8,1.1),np.where(i==0,.75,1.))
    if p['id'][:4]=='hood':
        a=np.arctan2(x,z-HC[2]+.018);r=(a/(2*np.pi)*8)%1;sm=np.clip(1.2-np.minimum(r,1-r)*np.hypot(x,z)*.785/.0026,0,1)*.5;ins=roof(*(q.T))<-.009;w=np.where(ins[:,None],w*V(.30,.29,.31),w)
    if p['id']=='visor':sm=np.clip(1.2-abs(y-HC[1]+.013)/.002,0,1)*(z>.05)*.6;w=mixc(w,(120,116,120),np.clip((z-.02)*0+np.clip((HC[1]-.012-y)/.01,0,1)*(z>.09),0,1)*.25)
    if p['id'][:4]=='cuff':
        e,h=J['fa'+p['id'][-1]][1],J['ha'+p['id'][-1]][1];t=(q-e)@nz(h-e);L_=np.linalg.norm(h-e);r=np.linalg.norm(q-e-t[:,None]*nz(h-e),axis=1);sm=np.clip(1.2-abs(t-L_*.455)/.0022,0,1)*.5;w=np.where((r<.060)[:,None],w*V(.35,.34,.36),w)
    w=mixc(w,(96,90,92),sm);return finish(w,N,n,ao*.95,cv,cw,.75,.8)
# ── 동작
ST=dict(hip=(0,-.014,-.005),hipR=(1,-6,0),spine=(0,2,0),chest=(-1,4,0),neck=(2,0,0),head=(5,1,0),fL=(.012,0,.055,0,10),fR=(-.012,0,-.05,0,14),aL=(.295,-.440,.075),aR=(-.295,-.440,.080),hL=(0,10,0),hR=(0,-10,0),kL=(40,50,14),kR=(40,50,14),shL=(0,0,0),shR=(0,0,0),poL=(.75,-.1,-1),poR=(-.75,-.1,-1),kn=.18)
def idle(t):
    """꼿꼿이 서서 천천히 훑어보다가, 오른손을 들어 왼 소맷부리를 바로잡는다"""
    p=t/3.2;w=float(np.clip((p-.40)/.10,0,1)-np.clip((p-.74)/.10,0,1));w=w*w*(3-2*w);k=np.exp(-((p-.60)/.03)**2);d=plus(ST,hip=(.006*S_(p),.005*S_(p,.05),0),hipR=(0,0,.6*S_(p)),chest=(1.6*S_(p,-.06),3*w,-.6*S_(p)),spine=(.8*S_(p),0,0),head=(1.2*S_(p,-.18)+13*w,8*np.sin(2*np.pi*p)*(1-w)+16*w,0))
    aR=np.array(ST['aR'])*(1-w)+V(.050,-.235+.012*k,.300)*w;aL=np.array(ST['aL'])*(1-w)+V(.110,-.225,.275)*w;d.update(aR=aR+V(0,.006*S_(p,-.12),0),aL=aL+V(0,.006*S_(p,-.2),0),poR=(-1,-.35,-.6),poL=(1,-.35,-.6),hR=(0,-10+40*w,0),hL=(0,10-30*w,20*k),kR=(40+6*w,50+10*w,14),kL=(40+30*w,50+22*w,14+10*w));return d
WT=1.08
def walk(t):
    p=t/WT;b=dict(ST);b.update(fL=np.add(foot(p,.235,.60,.070,18,36,8,-.012),(.006,0,.0,0,0)),fR=np.add(foot(p+.5,.235,.60,.070,18,36,8,.012),(-.006,0,.0,0,0)));j=np.exp(-((p*2)%1)*8)
    b.update(hip=(.022*S_(p,-.03),-.040-.020*C_(2*p,-.08),.0+.008*S_(2*p,.1)),hipR=(3,-10*C_(p,-.02),3*S_(p,-.04)),spine=(2+1.2*S_(2*p,-.05),4*C_(p,-.06),-1.8*S_(p,-.06)),chest=(2+1.8*S_(2*p,-.12),12*C_(p,-.10),-2*S_(p,-.09)),neck=(2,0,0),head=(3+2.4*j,-7*C_(p,-.14),1.4*S_(p,-.2)),
      aR=(-.290,-.430+.02*C_(2*p,.1),.080+.165*C_(p,-.06)),aL=(.290,-.430+.02*C_(2*p,.1),.080-.165*C_(p,-.06)),hR=(-9*C_(p,-.14),-10,0),hL=(9*C_(p,-.14),10,0),kR=(62,74,20),kL=(62,74,20));return b
AT=track([(0,dict(ST,set=0)),
 (.11,dict(hip=(-.012,-.050,-.035),hipR=(2,-22,0),spine=(1,-8,0),chest=(0,-12,-2),head=(4,32,0),aR=(-.33,-.22,.10),kR=(70,84,24),aL=(.27,-.16,.28),kL=(20,30,6),fL=(.012,.03,.075,-6,8),fR=(-.012,0,-.05,0,22),gR=0,wR=(-.36,1.20,.0))),
 (.23,dict(hip=(-.022,-.052,-.120),hipR=(0,-36,1),spine=(-1,-12,0),chest=(-5,-23,-4),neck=(0,0,0),head=(3,60,3),aR=(-.36,-.10,-.16),gR=1,wR=(-.33,1.34,-.32),hR=(-20,30,0),kR=(78,90,26),poR=(-.7,.1,-1),aL=(.14,.03,.40),kL=(-4,10,-12),hL=(-30,0,0),fL=(-.012,.02,-.01,-2,2),kn=-.10,fR=(-.012,0,-.05,0,30),shR=(0,.012,-.02))),
 (.40,dict(hip=(-.026,-.048,-.165),hipR=(0,-39,1),chest=(-7,-26,-5),head=(3,66,4),wR=(-.33,1.37,-.37),aL=(.15,-.02,.33),fL=(-.012,.030,-.070,0,2),kn=-.10,kR=(80,92,28))),
 (.455,dict(hip=(-.008,-.110,.075),hipR=(5,-6,0),spine=(3,0,0),chest=(4,-2,-1),head=(-2,8,0),wR=(-.25,1.37,.36),kR=(10,16,-22),hR=(-20,60,0),aL=(.26,-.20,.20),fL=(-.035,.035,.38,-10,2),kn=-.20,fR=(-.012,0,-.05,14,28),poR=(-1,-.1,-.4))),
 (.50,dict(hip=(.0,-.128,.250),hipR=(9,24,-1),spine=(6,9,0),chest=(8,24,2),neck=(3,0,0),head=(-13,-52,0),gR=1,wR=(-.06,1.30,1.10),hR=(-26,86,0),kR=(-16,4,-34),shR=(0,.01,.085),shL=(0,0,-.03),aL=(.30,-.24,-.10),hL=(0,0,0),kL=(70,82,22),fL=(-.040,0,.43,0,2),kn=-.20,fR=(-.012,0,-.05,38,26))),
 # 움켜쥔다
 (.545,dict(hip=(.0,-.138,.268),hipR=(10,26,-1),chest=(10,26,2),wR=(-.06,1.28,1.135),kR=(66,78,26),hR=(-8,86,0),head=(-15,-54,0))),
 (.60,dict(hip=(.0,-.132,.255),wR=(-.065,1.285,1.10),kR=(74,86,30),head=(-14,-50,2))),
 # 끌어당긴다
 (.72,dict(set=.0,hip=(-.012,-.105,.085),hipR=(3,-8,0),spine=(1,-3,0),chest=(-3,-8,-2),neck=(2,0,0),head=(3,18,2),wR=(-.22,1.20,.42),hR=(0,60,0),shR=(0,.01,0),shL=(0,0,0),aL=(.26,-.20,.24),kL=(54,66,18),gR=1,aR=(-.27,-.20,.30),fL=(-.010,0,.44,-10,6),kn=0.,fR=(-.012,0,-.05,10,18),kR=(80,92,30))),
 (.84,dict(set=.8,hip=(-.006,-.050,.030),hipR=(2,-9,0),chest=(-2,-1,-1),head=(4,8,0),gR=0,aR=(-.28,-.34,.17),wR=(-.28,1.05,.22),hR=(0,10,0),kR=(56,68,20),aL=(.29,-.40,.12),kL=(44,54,14),fL=(.012,.05,.16,2,9),kn=.18,fR=(-.012,0,-.05,0,14),poR=ST['poR'])),(.92,dict(set=1.,fL=(.012,.006,.062,0,10),hip=(0,-.018,.006))),(1.,dict(ST,gR=0,set=1))],1.)
HT=track([(0,ST),(.05,dict(hip=(.008,-.032,-.085),hipR=(-6,4,2),spine=(-5,5,1),chest=(-11,12,5),neck=(-6,0,0),head=(-16,-14,-10),aR=(-.35,-.33,.17),aL=(.36,-.36,.13),kR=(8,14,-6),kL=(8,14,-6),fL=(.012,0,.055,-9,10))),(.14,dict(hip=(0,-.040,-.055),hipR=(4,-8,0),spine=(4,2,0),chest=(6,2,-2),neck=(5,0,0),head=(11,8,7),aR=(-.30,-.41,.04),aL=(.33,-.38,.15),kR=(50,60,16),kL=(50,60,16),fL=(.012,0,.055,0,10))),(.27,dict(hip=(0,-.022,-.020),chest=(1,4,0),head=(4,2,1))),(.44,ST)],.44)
DT=track([(0,dict(ST,limp=0)),(.10,dict(limp=0,hip=(-.012,-.040,-.080),hipR=(-6,-8,-3),spine=(-6,-3,-2),chest=(-13,-9,-6),neck=(-8,0,0),head=(-16,8,12),aR=(-.36,-.26,.24),aL=(.37,-.30,.20),kR=(0,10,-10),kL=(0,10,-10),fL=(.012,0,.055,-8,10))),
 (.34,dict(limp=.28,hip=(.030,-.260,-.030),hipR=(8,-14,-8),spine=(10,-4,-6),chest=(14,-6,-8),neck=(8,0,0),head=(12,4,-14),aR=(-.36,-.18,.22),aL=(.30,-.50,.10),fL=(.03,0,-.02,40,10),fR=(-.012,0,-.05,14,18),kL=(30,40,10))),
 (.53,dict(limp=.28,hip=(.030,-.495,.02),hipR=(8,-6,-4),spine=(10,0,-2),chest=(12,0,-3),head=(2,-4,-6),aR=(-.32,-.42,.16),aL=(.31,-.50,.12),fL=(.03,0,-.38,64,10),fR=(-.03,0,-.33,62,10),kR=(30,40,10))),
 (.74,dict(hip=(.026,-.495,.045),hipR=(15,-2,-1),spine=(14,0,0),chest=(18,0,0),neck=(12,0,0),head=(16,-3,-2),aR=(-.30,-.34,.26),aL=(.30,-.38,.24),poL=(1,.2,-.2),poR=(-1,.2,-.2))),
 (1.00,dict(hip=(.02,-.760,.20),hipR=(68,3,-3),spine=(9,0,-2),chest=(5,0,-3),neck=(-4,0,0),head=(-14,-22,-6),aR=(-.38,.10,.12),aL=(.40,.02,.14),fL=(.03,0,-.62,74,10),fR=(-.03,0,-.60,74,10),kR=(14,20,-6),kL=(24,30,6))),
 (1.10,dict(hip=(.02,-.742,.205),hipR=(70,3,-3),chest=(2,0,-3),head=(-19,-26,-8))),(1.24,dict(hip=(.02,-.768,.21),hipR=(72,3,-3),chest=(4,0,-3),head=(-12,-32,-10),kR=(18,26,0))),(1.6,dict(kR=(44,52,18),kL=(34,42,12)))],1.6)
def clips():
    OPT.update(sole=((-.098,.160),(-.098,-.060),(-.085,.180)),leg=.10,floor=.02,shin=(.208,.205),follow=1.,vmax=6.,part=.10,web=1.55)
    def post(G,T,q):
        for n in 'LR':G['pd'+n]=half(G['chest'],G['ua'+n],.38);T['pd'+n]=T['chest']+G['chest']@(RP['pd'+n]-RP['chest'])
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.74,.92)   # 게임 화면에서 원화보다 밝고 얼룩져 보여 낮춘다
