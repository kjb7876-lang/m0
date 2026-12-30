"""최종문 공명기사(gateKnightNew): 눈구멍 없는 깡통 투구를 비스듬한 쇠띠로 감고, 이 빠진 쇠비늘을 겹겹이 껴입은 문지기. 낮게 웅크렸다가 몸을 길게 던져 짧은 칼을 찌른다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
def skeleton():
    human(hip=.80,spine=.90,chest=1.02,neck=1.245,head=1.295,sx=.232,sy=1.180,sz=-.01,el=(.385,.955,-.045),wr=(.442,.735,.045),tx=.118,ty=.755,kn=(.152,.445,.045),an=(.172,.115,-.015),toe=.180,palm=.085,fingers=True);weapon()
    for n in 'LR':J['pd'+n]=('chest',J['ua'+n][1]+V(0,.02,0))
SCALE=(1.14,1,1.12)
G=Grid((-.66,-.01,-.40),(.66,1.80,.42),.0060);K=Grid((-.09,-.66,-.06),(.09,.16,.06),.0036)
wr_=lambda A,f,s:(lambda t,a:A*np.sin(f*a+s+t*9)*np.sin(t*21+s))
def lames(g,k,src,a,b,rows,fl=.020,jg=.022,n=9,sd=0,off=.003,z=(0,0,1),th=None,sm=.0015,pad=.30):
    """a→b 로 겹쳐 내린 쇠비늘. rows [(위, 아래)…] 는 a 에서 잰 길이. 아래로 갈수록 들리고 끝은 네모나게 이가 빠졌다"""
    a,b=V(*a),V(*b);d=nz(b-a);R=frame(d,z);r_=np.random.default_rng(sd)
    for i,(s0,s1) in enumerate(rows):
        lo=a+d*(s0-.05);hi=a+d*(s1+.05);bx=g.box(np.minimum(lo,hi)-pad,np.maximum(lo,hi)+pad);X=g.P(bx);S=sum((X[j]-a[j])*d[j] for j in range(3));u=sum((X[j]-a[j])*R[j,0] for j in range(3));w=sum((X[j]-a[j])*R[j,2] for j in range(3));A=np.arctan2(u,w)
        e=np.sort((np.arange(n)+r_.uniform(-.28,.28,n))*2*np.pi/n-np.pi+r_.uniform(0,.5));v=r_.choice([0.,.45,1.,.7],n);xs=[];ys=[]
        for j in range(n):xs+=[e[j]+.018,e[(j+1)%n]+(2*np.pi if j==n-1 else 0)-.018];ys+=[v[j]]*2
        xs=np.array(xs);ys=np.array(ys);J_=np.interp(np.where(A<xs[0],A+2*np.pi,A),xs,ys);t=np.clip((S-s0)/(s1-s0),0,1);end=s1-jg*J_+.010*np.cos(A*2+i)
        D=g.F[src][bx]-(off+fl*t**1.3);f=np.maximum(D,np.maximum((S-end)*.8,s0-S)).astype(np.float32)
        if k not in g.F:g.F[k]=np.full(g.n,.12,np.float32)
        g.F[k][bx]=np.minimum(g.F[k][bx],f)
HC=V(0,1.285,.022)
def shape():
    g=G;Z=(0,0,1);I3=np.eye(3)
    # 투구: 납작한 깡통, 비스듬히 감은 쇠띠 넷, 아래 테
    g.cyl('helm',HC,HC+V(0,.440,0),.150,.156,rd=.010,sq=(1,1.03));g.cone('helm',HC+V(0,.430,0),HC+V(0,.4305,0),.146,.146,.004,(1,.24,1.02));g.band('helm','helm',lambda x,y,z:np.abs(y-HC[1]-.418)-.012,.005)
    ang=lambda x,z:np.arctan2(x,z-HC[2])
    for y0,tx,tz,w,c,h in((.115,.62,.10,.030,.25,2.5),(.235,.52,-.22,.029,.35,2.3),(.322,.30,.22,.024,-.5,2.0),(.045,-.18,.10,.036,0,4.)):
        g.band('helm','helm',lambda x,y,z:np.maximum(np.abs(y-HC[1]-y0-tx*x-tz*(z-HC[2]))-w*np.where(np.abs(ang(x,z)-c)<h-.25,1,.62),np.where(np.abs(ang(x,z)-c)<h,y-HC[1]-.400,.02)),.0095 if h<4 else .013,sm=.002)
    for a,y in((.55,.205),(-1.15,.045),(1.75,.375),(-.35,.300),(2.6,.10),(-2.1,.24),(.95,.110)):o=V(np.sin(a),0,np.cos(a));g.ball('rv',HC+o*.166+V(0,y,0),.0115,.002)
    # 몸통 속(가죽과 누빈 천)
    g.cone('cC',(0,1.150,-.01),(0,1.02,.0),.172,.150,.05,(1.20,1,.98));g.cone('cC',(-.125,1.170,-.02),(.125,1.170,-.02),.092,.092,.05);g.cone('cC',(0,1.19,.01),(0,1.29,.015),.128,.112,.04)
    g.cone('cB',(0,1.04,.0),(0,.86,-.005),.146,.150,.03,(1.16,1,.96))
    g.cone('cH',(0,.92,-.005),(0,.755,0),.158,.205,.04,(1.13,1,.95));g.cone('hip',(0,.85,0),(0,.74,0),.140,.110,.04,(1.2,1,1))
    lames(g,'neck','cC',(0,1.32,.01),(0,1.10,.0),[(.010,.060),(.045,.105)],.026,.016,11,3)
    lames(g,'chest','cC',(0,1.30,-.005),(0,.9,.0),[(.080,.168),(.140,.232),(.205,.300)],.014,.036,7,8)
    lames(g,'belly','cB',(0,1.04,0),(0,.8,0),[(.020,.108),(.082,.192)],.016,.038,8,21)
    lames(g,'skirt','cH',(0,.92,0),(0,.6,0),[(.012,.110),(.085,.220)],.018,.052,9,34)
    # 가슴 한가운데로 모이는 골과 어깨끈
    g.band('chest','chest',lambda x,y,z:np.maximum(np.maximum(np.abs(np.abs(x)-.120-.10*(1.2-y))-.013,-z),1.03-y),.007,sm=.002)
    for s in(1,-1):
        for y in(1.185,1.115):g.ball('rv',(s*(.122+.10*(1.2-y)),y,float(np.linspace(.05,.3,250)[np.where(g.at('chest',np.stack([np.full(250,s*(.122+.10*(1.2-y))),np.full(250,y),np.linspace(.05,.3,250)],1))<0)[0][-1]])+.002),.0105,.002)
    for n,s in(('L',1),('R',-1)):
        a,e,w,t,k,c=(J[q+n][1] for q in('ua','fa','ha','th','si','ft'));T=TOE[n];m=lambda x,y,z:V(s*x,y,z);d=nz(w-e);si=0 if s>0 else 50
        # 어깨: 위로 솟은 깃 테와 네 겹 비늘
        c0=a+m(.012,-.005,0);g.cone('cP'+n,c0+m(-.055,.030,0),c0+m(.055,-.075,0),.106,.112,.03,(1,1,1.12));ax=nz(m(.62,-.785,0));g.F['cP'+n]=np.maximum(g.F['cP'+n],-1.)
        A0=a-ax*.13;lames(g,'pd'+n,'cP'+n,A0,A0+ax,[(.028,.140),(.115,.215),(.190,.295)],.020,.036,6,60+si,off=.004)
        g.plane('pd'+n,p=a+m(-.060,0,0),n=m(-1,-.55,0));o=a+m(-.030,.098,.004);g.slab('pd'+n,o,frame(m(-.32,1,0),m(1,.32,0)),(.098,.038,.0085),.005,(.18,0),bow=-.35)
        for z in(-.075,.075):g.ball('rv',a+m(.052,.098,z),.0125,.002)
        # 위팔·팔꿈치·아래팔
        g.cone('cU'+n,a,e,.082,.070,.03);lames(g,'ua'+n,'cU'+n,a,e,[(.120,.245)],.012,.028,5,70+si)
        g.ball('cU'+n,e,.060);u=nz(m(.55,.05,-1));hull_(g,'fa'+n,e+u*.018,u,d,.066,.058)
        g.cone('cF'+n,e,w,.060,.056,.02);lames(g,'fa'+n,'cF'+n,e,w,[(.030,.128),(.105,.226)],.018,.028,5,80+si)
        # 손: 주먹 쥔 쇠장갑
        zz=nz(V(0,0,1.)-d*d[2]);xx=np.cross(d,zz);xo=xx*np.sign(xx[0])*s;R=np.stack([xx,d,zz],1)
        g.slab('ha'+n,w+d*.046,R,(.031,.050,.058),.011,(0,-.05));g.slab('ha'+n,w+d*.040+xo*.027,R,(.011,.034,.052),.004);g.slab('ha'+n,w+d*.074+xo*.028,R,(.011,.018,.054),.004)
        for i in range(4):
            q=w+d*(.092-.003*abs(i-1.4))+zz*(.044-.029*i);l=(.050,.054,.052,.044)[i];g.cyl('k1'+n,q,q+d*l,.0168,.0160,rd=.004,sm=.001);g.ball('k1'+n,q+xo*.007,.0190);g.cyl('k2'+n,q+d*(l+.002),q+d*(l+l*.9),.0158,.0120,rd=.005,sm=.001)
        g.cyl('tb'+n,w+d*.028+zz*.050,w+d*.070+zz*.082,.0205,.018,rd=.005);g.cyl('tb'+n,w+d*.068+zz*.081,w+d*.112+zz*.086,.0180,.0130,rd=.005)
        # 다리: 허벅지 비늘, 뾰족한 무릎받이, 정강이 비늘, 겹친 장화
        g.cone('cT'+n,t+m(.004,.0,0),k,.122,.086,.03,(1,1,1.05));lames(g,'th'+n,'cT'+n,t,k,[(.070,.185),(.155,.285)],.014,.036,6,90+si)
        g.cone('cS'+n,k,c,.080,.068,.02,(1,1,1.06));g.ball('cS'+n,k,.076);kc=k+m(.004,.012,.062);knee(g,'si'+n,kc,s)
        lames(g,'si'+n,'cS'+n,k,c,[(.055,.175),(.148,.290)],.016,.036,6,100+si)
        g.cone('ft'+n,c+m(0,-.030,-.035),c+m(0,.035,0),.078,.070,.03);g.cone('ft'+n,c+m(0,-.045,.01),T+V(0,.040,-.055),.076,.066,.04,(1.10,.95,1))
        for z0,r in((-.010,.012),(-.052,.010),(-.094,.008)):g.band('ft'+n,'ft'+n,lambda x,y,z:np.maximum(np.maximum((z-T[2]-z0-.06-.35*(y-.06)),T[2]+z0-.03-z-.35*(.06-y)),.040-y)+0*x,r+.004*(z0>-.02),sm=.0015)
        o2=V(.5*(c[0]+T[0]),.020,.5*(c[2]+T[2])-.010);g.slab('ft'+n,o2,I3,(.090,.020,.166),.008,ch=.055)
    # 칼: 자루 끝 고리, 둥근 막이 둘, 마름모 날
    q=K;q.cyl('hilt',(0,.115,0),(0,-.080,0),.0175,rd=.003);q.cyl('hilt',(0,.135,0),(0,.105,0),.030,.026,rd=.006);q.cyl('hilt',(0,-.076,0),(0,-.100,0),.054,rd=.008);q.cyl('hilt',(0,-.096,0),(0,-.112,0),.036,rd=.004)
    for y in(.075,.045,.015,-.015,-.045):q.cyl('hilt',(0,y+.007,0),(0,y-.007,0),.0205,rd=.003)
    def bl(x,y,z):
        t=np.clip((-y-.10)/.50,0,1);wd=np.where(t<.72,.0455-.004*t,.0426*(1-(t-.72)/.28)**.8);return np.maximum((np.abs(x)/1.+np.abs(z)*3.1-wd)*.36,np.maximum(y+.10,-.60-y))
    q.add('blade',(-.055,-.61,-.03),(.055,-.09,.03),bl,.001);q.cyl('blade',(0,-.12,.013),(0,-.40,.013),.0045,cut=True,rd=.001);q.cyl('blade',(0,-.12,-.013),(0,-.40,-.013),.0045,cut=True,rd=.001)
    q.F['all']=np.minimum(q.F['hilt'],q.F['blade'])
    arm=lambda k:k[:2] in('fa','ha','k1','k2','tb','cF','ua','cU');g.F['arm']=np.min([g.F[k] for k in list(g.F) if arm(k)],0);g.F['all']=np.min([g.F[k] for k in list(g.F) if not arm(k) and k!='arm'],0)
    def p(k,t,b,kind='st',**z):return part(g,[k],t,b,kind,hard=44,ao='arm' if arm(k) else 'all',id=k,**z)
    p('helm',1000,'head',den=1.25);p('neck',520,'chest');p('chest',1350,'chest',den=1.1);p('cC',240,'chest','core',den=.5);p('belly',820,'spine');p('hip',110,'hips','core',den=.5);rv=part(g,['rv'],620,lambda P:near(P,g),'rv',hard=44,ao='all',id='rv',den=.8)
    def ws(P):
        w=np.zeros((len(P),len(NAMES)));t=np.clip((.865-P[:,1])/.17,0,1);t=t*t*(3-2*t)*.50;s=np.clip(P[:,0]/.10,-1,1);a=np.abs(s);w[:,IX['thL']]=t*np.clip(s,0,1);w[:,IX['thR']]=t*np.clip(-s,0,1);w[:,IX['hips']]=1-t*a;return w
    p('skirt',980,ws)
    for n in 'LR':
        p('pd'+n,680,'pd'+n);p('cU'+n,110,'ua'+n,'core',den=.5);p('ua'+n,300,'ua'+n);p('fa'+n,520,'fa'+n);p('ha'+n,170,'ha'+n);p('k1'+n,230,'k1'+n,den=.8);p('k2'+n,140,'k2'+n,den=.8);p('tb'+n,110,'tb'+n,den=.8);p('cT'+n,120,'th'+n,'core',den=.5);p('th'+n,420,'th'+n);p('si'+n,760,'si'+n);p('ft'+n,480,'ft'+n)
    part(K,['hilt'],330,'wp','hilt',.9,hard=40,ao='all',id='hilt',off=HAND['R']);part(K,['blade'],150,'wp','blade',1.2,hard=25,ao='all',id='blade',off=HAND['R'])
def near(P,g):
    """못은 붙어 있는 판을 따라간다"""
    w=np.zeros((len(P),len(NAMES)))
    for i,(x,y,z) in enumerate(P):w[i,IX['head' if y>1.285 and abs(x)<.19 else 'pdL' if x>.185 else 'pdR' if x<-.185 else 'chest']]=1
    return w
def pl(g,k,lo,hi,planes,rd=.004,sm=.002):
    P=[(V(*p),nz(V(*n))) for p,n in planes]
    def f(x,y,z):
        o=None
        for p,n in P:d=(x-p[0])*n[0]+(y-p[1])*n[1]+(z-p[2])*n[2];o=d if o is None else np.maximum(o,d)
        return o
    g.add(k,V(*lo),V(*hi),f,sm)
def hull_(g,k,c,u,d,r,h):
    """팔꿈치받이: 바깥으로 뾰족한 네모뿔"""
    x=np.cross(d,u);x=nz(x);u=nz(np.cross(x,d));pl(g,k,c-.13,c+.13,[(c+u*.062,nz(u+x*.75)),(c+u*.062,nz(u-x*.75)),(c+u*.062,nz(u+d*.8)),(c+u*.062,nz(u-d*.8)),(c+x*r,x),(c-x*r,-x),(c+d*h,d),(c-d*h,-d),(c-u*.02,-u)])
def knee(g,k,c,s):
    pl(g,k,c-.16,c+.16,[(c+V(0,.004,.052),(.62,.0,1)),(c+V(0,.004,.052),(-.62,.0,1)),(c+V(0,.004,.052),(.35,.62,1)),(c+V(0,.004,.052),(-.35,.62,1)),(c+V(0,.004,.052),(.35,-.50,1)),(c+V(0,.004,.052),(-.35,-.50,1)),(c+V(0,.082,0),(0,1,.1)),(c+V(.086,0,0),(1,.1,0)),(c+V(-.086,0,0),(-1,.1,0)),(c+V(.045,-.070,0),(.8,-1,0)),(c+V(-.045,-.070,0),(-.8,-1,0)),(c+V(0,0,-.058),(0,0,-1))])
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,17,1),fbm(Q,60,4);x,y,z=q.T
    if k=='core':c=mixc(np.tile(V(62,51,43),(m,1)),(96,76,52),np.clip(cv*1.6+f1,0,1)*.6);c=mixc(c,(26,21,20),np.clip(ao*1.4-.15,0,1)*.85);return finish(c,N,n,ao,cv,cw,1.1)
    if k=='blade':
        b=V(150,146,142);c=mixc(np.tile(b,(m,1)),(96,90,88),np.clip(.35+f0+.3*f1,0,1)*.6);c=mixc(c,(226,222,214),np.clip((np.abs(x)-.029)/.012,0,1)*.6);c=mixc(c,(84,58,46),np.clip(f1*1.4-.55,0,1)*.5);return finish(c,N,n,ao*.5,cv,cw,.9)
    if k=='hilt':c=mixc(np.tile(V(104,82,56),(m,1)),(56,42,34),np.clip(.4+f1,0,1)*.6);c=mixc(c,(168,140,98),np.clip(cv*1.4,0,1)*.55);return finish(c,N,n,ao,cv,cw,1.)
    if k=='rv':c=mixc(np.tile(V(126,104,76),(m,1)),(190,166,128),np.clip(cv*1.4,0,1)*.6);return finish(c,N,n,ao*.8,cv,cw,1.)
    b=V(101,92,86);c=mixc(np.tile(b,(m,1)),b*V(.62,.60,.60),np.clip(.28+f0*.8+f1*.35,0,1)*.70);c=mixc(c,(178,166,154),np.clip(cv*1.7+.22*f2-.12,0,1)*.50);c=mixc(c,(132,124,118),np.clip(np.abs(noise3(Q*V(1,2.6,1),34,6))*-14+1,0,1)*.10)
    c=mixc(c,(112,74,48),np.clip(f1*1.3-.42+.5*ao,0,1)*.38);c=mixc(c,(30,24,23),np.clip(ao*1.4-.24,0,1)*.80);c=mixc(c,(48,38,35),np.clip((-.60-f2)/.12,0,1)*.45);return finish(c,N,n,ao,cv,cw,1.15,1.)
# ── 동작
ST=dict(hip=(-.008,-.035,-.005),hipR=(6,-10,0),spine=(4,1,0),chest=(6,3,-1),neck=(2,0,0),head=(-7,6,1),fL=(.034,0,.105,0,12),fR=(-.034,0,-.085,0,20),aR=(-.375,-.205,.185),aL=(.430,-.290,.075),wd=(24,10),wr=65,poR=(-1,-.15,-.55),poL=(1,-.1,-.6),kR=(82,84,36),kL=(70,76,40),shL=(0,0,0),shR=(0,0,0),kn=.35)
def idle(t):
    p=t/3.2;return plus(ST,hip=(.007*S_(p),.009*S_(p,.05),0),chest=(2.4*S_(p,-.06),0,-.8*S_(p)),spine=(1.2*S_(p),0,0),head=(1.8*S_(p,-.18),6*S_(p,.3),1.*S_(p)),aL=(0,.012*S_(p,-.12),.010*S_(p,-.2)),aR=(0,.011*S_(p,-.1),.006*S_(p)),wd=(3.0*S_(p,-.15),2.4*S_(p,.1)),kL=(-10*np.exp(-((p-.6)/.07)**2),-12*np.exp(-((p-.6)/.07)**2),0))
WT=1.08
def walk(t):
    p=t/WT;b=dict(ST)
    b.update(fL=np.add(foot(p,.205,.62,.095,14,34,8,-.03),(.030,0,.01,0,0)),fR=np.add(foot(p+.5,.205,.62,.095,14,34,10,.03),(-.030,0,-.01,0,0)))
    b.update(hip=(.032*S_(p,-.04),-.045-.022*C_(2*p,-.10),.0),hipR=(7+2*S_(2*p,.05),-10*C_(p,-.02),4*S_(p,-.04)),spine=(5,4*C_(p,-.06),-3*S_(p,-.06)),chest=(8+3*S_(2*p,-.12),14*C_(p,-.10),-4*S_(p,-.09)),head=(-9-2.2*S_(2*p,-.20),-9*C_(p,-.18),3*S_(p,-.2)),
      aR=(-.385,-.200+.014*S_(2*p,-.1),.165+.095*C_(p,-.06)),aL=(.435,-.275+.02*C_(2*p),.055-.185*C_(p,-.08)),wd=(26+7*C_(p,-.14),10+5*S_(p)));return b
AT=track([(0,dict(ST,gR=0,gL=0,wR=(-.38,.84,.20))),
 (.12,dict(hip=(-.02,-.090,-.040),hipR=(10,-22,0),spine=(8,-8,0),chest=(11,-16,-3),head=(-14,34,0),gR=.4,wR=(-.37,.86,.06),wd=(10,4),aL=(.33,-.16,.26),fL=(.034,.03,.14,-6,12),fR=(-.034,0,-.10,0,26))),
 # 낮게 웅크리며 칼을 허리 옆으로 바짝 당긴다
 (.25,dict(hip=(-.035,-.165,-.115),hipR=(13,-34,1),spine=(11,-12,0),chest=(14,-24,-4),head=(-24,60,0),gR=1,wR=(-.38,.80,-.20),wd=(2,4),poR=(-.7,.45,-1),aL=(.10,-.22,.22),fL=(.034,.06,.12,-8,12),fR=(-.034,0,-.11,0,32),shR=(-.01,.02,-.05))),
 (.40,dict(hip=(-.040,-.185,-.140),hipR=(14,-37,1),spine=(12,-13,0),chest=(15,-26,-4),head=(-26,66,0),wR=(-.39,.79,-.27),wd=(0,4),aL=(.06,-.24,.20),fL=(.034,.08,.055,-6,12))),
 (.455,dict(hip=(-.01,-.180,.020),hipR=(13,-4,0),spine=(9,0,0),chest=(12,0,0),head=(-20,4,0),wR=(-.27,.98,.24),wd=(4,2),aL=(.40,-.16,.05),fL=(.034,.03,.35,-6,12),fR=(-.034,0,-.12,12,30),poR=(-1,.0,-.4))),
 # 온몸을 던진 찌르기
 (.50,dict(hip=(.005,-.205,.105),hipR=(15,24,-1),spine=(9,9,0),chest=(9,21,1),head=(-20,-46,0),wR=(-.110,1.125,.955),wd=(1,0),shR=(.0,.015,.060),aL=(.42,-.14,-.26),fL=(.034,0,.41,0,12),fR=(-.034,0,-.16,30,32))),
 (.55,dict(hip=(.005,-.215,.125),chest=(10,23,1),wR=(-.105,1.115,.975),wd=(-1,0))),
 (.70,dict(hip=(.005,-.202,.105),hipR=(15,23,-1),spine=(9,9,0),chest=(9,20,1),head=(-20,-44,0),gR=1,wR=(-.110,1.110,.94),wd=(1,0),aL=(.42,-.15,-.24),shR=(.0,.015,.055),fL=(.034,0,.41,0,12),fR=(-.034,0,-.16,28,30))),
 (.85,dict(hip=(-.005,-.110,.055),hipR=(9,0,0),spine=(5,3,0),chest=(8,6,0),head=(-12,-6,1),gR=.2,wR=(-.31,.90,.40),wd=(14,6),shR=(0,0,0),aL=(.43,-.24,.02),fL=(.034,.05,.26,6,12),fR=(-.034,0,-.11,6,24),poR=ST['poR'])),
 (.94,dict(gR=0,wR=(-.38,.84,.22),wd=(22,9),fL=(.034,0,.12,0,12))),(1.,dict(ST,gR=0,gL=0,wR=(-.38,.84,.20)))],1.)
def attack(t):
    q=dict(AT(t));w=(t>.5)*np.exp(-(t-.5)*13)*np.sin((t-.5)*2*np.pi*13);q['wd']=q['wd']+V(3.5*w,2*w);return q
HT=track([(0,ST),(.05,dict(hip=(.008,-.055,-.080),hipR=(-4,6,3),spine=(-4,5,1),chest=(-10,12,4),head=(-20,-16,-10),aR=(-.42,-.13,.12),aL=(.47,-.17,.13),wd=(40,22),fL=(.034,0,.105,-8,12))),(.14,dict(hip=(-.01,-.070,-.055),hipR=(9,-7,0),spine=(7,2,0),chest=(12,4,-2),head=(4,10,6),aL=(.41,-.31,.05),aR=(-.38,-.23,.16),wd=(12,8),fL=(.034,0,.105,0,12))),(.27,dict(hip=(-.01,-.045,-.022),chest=(6,3,-1),head=(-8,6,1))),(.44,ST)],.44)
DT=track([(0,dict(ST,gR=0,gL=0,wR=(-.38,.84,.20))),(.10,dict(hip=(.0,-.055,-.065),hipR=(-3,2,2),chest=(-9,9,3),head=(-20,-10,-9),aL=(.47,-.15,.14),aR=(-.42,-.12,.14),wd=(38,22))),
 (.34,dict(hip=(-.01,-.290,-.015),hipR=(9,-6,-2),spine=(12,0,-1),chest=(17,0,-3),head=(10,6,8),aR=(-.39,-.27,.20),aL=(.42,-.33,.12),wd=(-16,16),fL=(.034,0,.10,20,12),fR=(-.034,0,-.18,52,12))),
 (.50,dict(hip=(-.01,-.390,.02),hipR=(6,-4,1),spine=(9,0,2),chest=(8,0,3),head=(-2,10,12),aR=(-.40,-.28,.22),aL=(.43,-.32,.10),wd=(-14,20),fL=(.034,.0,-.25,66,10),fR=(-.034,0,-.30,66,10))),
 (.76,dict(hip=(-.01,-.380,.05),hipR=(16,-3,0),spine=(15,0,0),chest=(20,0,1),head=(16,6,6),aR=(-.42,-.22,.27),aL=(.42,-.24,.25),wd=(-30,24),poL=(1,.2,-.3),poR=(-1,.2,-.3))),
 (1.00,dict(hip=(-.01,-.585,.17),hipR=(66,-2,2),spine=(11,0,2),chest=(7,0,3),head=(-14,18,8),aR=(-.44,.08,.12),aL=(.44,.07,.13),wd=(0,38),fL=(.034,0,-.53,74,10),fR=(-.034,0,-.57,76,10))),
 (1.10,dict(hip=(-.01,-.565,.175),hipR=(68,-2,2),chest=(3,0,3),head=(-20,22,10),wd=(4,40))),
 (1.24,dict(hip=(-.01,-.592,.18),hipR=(70,-2,2),chest=(5,0,3),head=(-12,26,12),wd=(0,40),kR=(50,54,30))),(1.6,dict(kR=(44,46,30)))],1.6)
def clips():
    OPT.update(sole=((-.116,.218),(-.116,-.134),(-.095,.240)),leg=.12,floor=.03)
    def post(G,T,q):
        for n in 'LR':G['pd'+n]=half(G['chest'],G['ua'+n],.42);T['pd'+n]=T['chest']+G['chest']@(RP['pd'+n]-RP['chest'])
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',attack,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
