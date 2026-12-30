"""박수치는 객석의 잔영(relief207): 커다란 웃는 탈, 연미복, 다리 없이 해진 자락으로 떠다니는 관객. 두 팔을 크게 벌렸다가 앞으로 쏟아지며 손뼉을 친다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
def skeleton():
    human(hip=.80,spine=.91,chest=1.03,neck=1.245,head=1.300,sx=.185,sy=1.195,sz=-.012,el=(.300,.880,-.045),wr=(.350,.540,.030),tx=.06,ty=.78,kn=(.07,.42,.02),an=(.07,.10,-.02),toe=.15,palm=.085,fingers=True)
    ring(10,.84,.150,.125,.78,(.030,.050),K=60.,C=7.,g=.35)
G=Grid((-.46,.36,-.30),(.46,1.42,.30),.0058);H=Grid((-.25,1.18,-.26),(.25,1.86,.26),.0058)
HC=V(0,1.500,.045);MX,MY=.150,.205
def hand(g,n,s,w,d,sz=1.28):
    z=nz(V(0,0,1.)-d*d[2]);xo=np.cross(d,z);R=np.stack([xo,d,z],1);g.slab('ha'+n,w+d*.046*sz,R,V(.0155,.042,.040)*sz,.011,(0,-.10),sm=.016);g.cone('ha'+n,w+d*.02*sz+z*.026*sz,w+d*.045*sz+z*.042*sz,.0160*sz,.0140*sz,.018)
    for i in range(4):
        q=w+d*(.085-.004*abs(i-1.4))*sz+z*(.034-.0225*i)*sz;l=(.050,.057,.054,.043)[i]*sz;g.cone('ha'+n,q-d*.06*sz,q,.0060*sz,.0118*sz,.007);g.cone('k1'+n,q-d*.004,q+d*l,.0098*sz,.0088*sz,.001);g.ball('k1'+n,q+d*l,.0118*sz,.004);g.ball('k1'+n,q,.0122*sz,.004);g.cone('k2'+n,q+d*l,q+d*l*1.55,.0088*sz,.0078*sz,.001);g.ball('k2'+n,q+d*l*1.55,.0094*sz,.004);g.cone('k2'+n,q+d*l*1.55,q+d*l*1.98,.0078*sz,.0050*sz,.002)
    g.cone('tb'+n,w+d*.034*sz+z*.036*sz,w+d*.068*sz+z*.068*sz,.0140*sz,.0110*sz,.001);g.cone('tb'+n,w+d*.068*sz+z*.068*sz,w+d*.112*sz+z*.086*sz,.0108*sz,.0060*sz,.004)
def mk(q):   # 탈 좌표: 가로(옆으로 감김)·세로 -1~1
    x,z=q[:,0]-HC[0],q[:,2]-HC[2]+.055;return np.arctan2(x,z)*np.hypot(x,z)/(MX*1.12),(q[:,1]-HC[1])/MY
def shape():
    g=G;h=H;p_=lambda x,y,z:HC+V(x,y,z);b=lambda k,c,r,sm,sq=(1,1,1),cut=False:h.cone(k,c,c+V(0,1e-4,0),r,r,sm,sq,cut=cut)
    b('head',p_(0,.010,-.035),.150,.01,(.96,1.16,.98));b('head',p_(0,-.010,.005),.150,.03,(1.0,1.34,.86))            # 머리통과 알 모양 탈
    h.cone('head',p_(0,-.120,.075),p_(0,-.160,.060),.055,.040,.04);h.cone('head',p_(0,.030,.128),p_(0,-.045,.158),.014,.020,.016)     # 턱, 코
    for s in (1,-1):
        b('head',p_(s*.063,.028,.148),.027,.010,(1.,1.12,1.),True);h.cone('head',p_(s*.030,.075,.132),p_(s*.100,.085,.095),.010,.008,.016);b('head',p_(s*.075,-.045,.108),.024,.026)   # 눈구멍, 눈썹뼈, 광대
        for i in range(5):t=i/4;a=p_(s*.090*t,-.108+.052*t*t,.140-.040*t*t);h.cone('head',a,a+V(s*.012,.002,-.004),.0135*(1-.45*t),.0135*(1-.45*t),.006,cut=True)       # 웃는 입
    r_=np.random.default_rng(3)
    for i in range(135):   # 곱슬머리
        a=r_.uniform(-np.pi,np.pi);e=r_.uniform(-.35,1.45);o=V(np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e))
        if o[2]>.18 and o[1]<.80:continue
        c=p_(0,.035,-.035)+o*V(.152,.176,.154)*r_.uniform(.95,1.04);u=nz(np.cross(o,r_.normal(size=3)));v=np.cross(o,u);R_=r_.uniform(.017,.027);th0=r_.uniform(0,6.28)
        P=[c+(u*np.cos(th0+x)+v*np.sin(th0+x))*R_*(1-.07*x)+o*(.004+.0045*x) for x in np.linspace(0,4.6,6)]
        for x in range(5):h.cone('hair',P[x],P[x+1],.0105-.0009*x,.0105-.0009*(x+1),.003)
    b('hair',p_(0,.045,-.050),.152,.004,(.98,1.09,.97));h.add('hair',p_(-.2,-.25,.0),p_(.2,.13,.25),lambda x,y,z:np.maximum((HC[2]+.030)-z,y-(HC[1]+.150)),.01,cut=True)
    for i in range(7):t=(i-3)/3;h.cone('hair',p_(t*.07,.185,.03),p_(t*.10+.012,.232+.02*(i%2),.045-.03*abs(t)),.026,.010,.012)   # 앞머리
    h.cone('neck',(0,1.18,-.02),(0,1.36,.0),.062,.060,.01);h.F['all']=np.min([h.F[k] for k in('head','hair','neck')],0)
    # 연미복
    g.cone('coat',(0,1.150,-.022),(0,.93,-.004),.128,.110,.05,(1.12,1,.90),wr(.008,16,.7,.9));g.cone('coat',(0,.93,-.004),(0,.80,.0),.110,.122,.04,(1.10,1,.92),wr(.006,16,1.7,.3));g.cone('coat',(-.125,1.168,-.022),(.125,1.168,-.022),.060,.060,.05);g.cone('coat',(0,1.165,-.050),(0,1.245,-.040),.086,.068,.05,(1.1,1,1))
    [g.cone('coat',(s*.045,1.232,-.026),(s*.150,1.182,-.022),.048,.052,.05) for s in (1,-1)]
    g.add('coat',V(-.08,.98,.02),V(.08,1.34,.18),lambda x,y,z:np.maximum(np.maximum(np.abs(x)-.38*(y-.985),.020-z),.985-y),.003,cut=True);g.cone('shirt',(0,.95,.012),(0,1.215,.006),.098,.084,.02,(1.08,1,.95))
    for s in (1,-1):   # 넓은 깃, 단추
        plate(g,['coat','shirt'],[[(s*(.010+.090*v),1.000+.225*v),(s*(.040+.080*v**.7),1.020+.215*v-.020*(1-v)),(s*(.052+.105*np.sin(np.pi*min(1,v*1.02))**.6*.62+.040*v),1.045+.175*v)] for v in np.linspace(0,1,6)],'chest','lapel',3+s,off=.010,th=.009)
        for y in (.955,.905):r=g.surf(['coat'],y,s*.32);g.ball('btn',V(np.sin(s*.32)*r,y,np.cos(s*.32)*r),.0105,.002,(1,1,.7))
    r=g.surf(['shirt'],1.150,0);g.ball('gem',V(0,1.150,r+.002),.020,.002,(1,1.2,.6));[g.cone('cravat',(0,1.15-.020*i,r-.004),(s*(.018+.010*i),1.125-.034*i,r-.004-.004*i),.012,.017,.006) for i in range(3) for s in(1,-1)]
    for n,s in (('L',1),('R',-1)):
        a,e,w=(J[q+n][1] for q in('ua','fa','ha'));d=nz(w-e)
        g.cone('sleeve',a+V(-s*.010,-.014,0),e,.060,.052,.05,fold=wr(.0105,24,1.3+s,1.));g.cone('sleeve',e,e*.16+w*.84,.052,.047,.03,fold=wr(.0105,24,2.4+s,.25));g.cyl('sleeve',e*.24+w*.76,e*.09+w*.91,.0500,.0520,rd=.004,sm=.008,hollow=.010)
        g.cyl('cuff'+n,e*.12+w*.88,e*-.02+w*1.02,.0440,.0470,rd=.004,sm=.004,hollow=.010);g.cone('ha'+n,e*.30+w*.70,w+d*.015,.030,.0265,.01);hand(g,n,s,w,d)
    g.cone('under',(0,.86,0),(0,.60,-.01),.110,.060,.02,(1.1,1,.95),wr(.012,14,.4,.8));g.cone('under',(0,.60,-.01),(.0,.40,-.03),.060,.018,.03,(1,1,1),wr(.008,12,.9,.8))
    for n in 'LR':g.F['arm'+n]=np.min([g.F[k+n] for k in('ha','k1','k2','tb','cuff')]+[g.F['sleeve']],0)
    g.F['all']=np.min([g.F[k] for k in('coat','sleeve','shirt','under','cuffL','cuffR','cravat')],0)
    p=lambda k,t,b,kind='cloth',gg=g,**z:part(gg,k if isinstance(k,list) else [k],t,b,kind,id=k if isinstance(k,str) else k[0],**z)
    p(['coat','sleeve'],3000,coatw,ao='all');p('shirt',260,'chest','shirt',ao='all');p('cravat',260,'chest','shirt',ao='all');p('gem',90,'chest','gem',ao='all');p('btn',160,'chest','gem',ao='all')
    p('under',420,lambda P:underw(P),'under',ao='all');p('head',1900,'head','mask',h,ao='all',den=1.9);p('hair',2100,'head','hair',h,ao='all',den=.9);p('neck',120,'neck','under',h,ao='all')
    for n in 'LR':
        p('cuff'+n,140,'fa'+n,'shirt',ao='arm'+n)
        for k,t in (('ha',340),('k1',330),('k2',360),('tb',130)):p(k+n,t,k+n,'skin',ao='arm'+n,den=1.1)
    # 허리에서 늘어진 너덜거리는 자락: 안쪽 짧은 겹, 바깥 긴 가닥, 뒤로 갈라진 제비 꼬리 둘
    drape(g,['coat','under'],0,2*np.pi,36,3,.850,lambda u:.22+.05*np.sin(u*2*np.pi*3+1),.004,lambda u:.20,'tail',21,ns=10,seg0=.47,L0=.74,wav=.012,th=.005,jag=.22,over=.70,den=.8)
    r2=np.random.default_rng(12)
    for i in range(16):
        a=2*np.pi*(i+.5+r2.uniform(-.25,.25))/16;L=r2.uniform(.46,.80)*(1. if np.cos(a)<.3 else .86);strand(g,a,.835,L,r2.uniform(.040,.062),40+i,out=r2.uniform(.03,.11),wob=r2.uniform(.012,.03))
    for s in (1,-1):strand(g,np.pi-s*.42,.90,.72,.100,70+s,out=.17,wob=.010,gap=.018,kind='swal');strand(g,s*1.0,.875,.42,.085,80+s,out=.10,wob=.008,gap=.016,kind='swal')
def strand(g,a,y0,L,w,sd,out=.06,wob=.02,gap=.006,kind='tail'):
    n=9;r_=np.random.default_rng(sd);o=V(np.sin(a),0,np.cos(a));t_=V(np.cos(a),0,-np.sin(a));ph=r_.uniform(0,6.28);C=[];W=[]
    for i in range(n):
        t=i/(n-1);r=g.surf(['coat','under'],max(y0-t*L,.80),a)+gap;C.append(V(0,y0-t*L,0)+o*(r+out*t**1.2)+t_*wob*np.sin(ph+t*7)*t);W.append(w*(1-.35*t)*(1-t**4)**.8*(1+.28*np.sin(ph*2+t*11)*t)+.002)
    f=(a/(2*np.pi)*10-.5)%10;j=int(f)%10;q=f-int(f)
    def b(t):
        k=np.clip((t*L/.74-.47+.12)/.26,0,1);h=max(0,1-t*L/.10);d={'hips':h}
        for jj,x in ((j,1-q),((j+1)%10,q)):d[f'sk{jj}_0']=x*(1-h)*(1-k);d[f'sk{jj}_1']=x*(1-h)*k
        return d
    leaf(C,W,o,b,kind,sd,fold=.22,th=.004,nu=1,jag=.20)
def coatw(P):
    a=[k+n for k in('ha','th','si','ft') for n in 'LR'];f=np.clip((G.at('coat',P)-G.at('sleeve',P))/.030+.35,0,1)[:,None];return top4(wbody(P,skip=a)*f+wbody(P,skip=a+['uaL','uaR','faL','faR'])*(1-f))
def underw(P):
    W=np.zeros((len(P),len(NAMES)));t=np.clip((.80-P[:,1])/.12,0,1);k=np.clip((.60-P[:,1])/.16,0,1);W[:,IX['hips']]=1-t
    for j in range(10):W[:,IX[f'sk{j}_0']]=t*(1-k)/10;W[:,IX[f'sk{j}_1']]=t*k/10
    A=np.arctan2(P[:,0],P[:,2])%(2*np.pi);f=(A/(2*np.pi)*10-.5)%10;W[:]=0;W[:,IX['hips']]=1-t;j=f.astype(int)%10;q=f-np.floor(f);i=np.arange(len(P))
    for jj,x in ((j,1-q),((j+1)%10,q)):
        for seg_,y in (('0',1-k),('1',k)):
            for m in range(10):W[i[jj==m],IX[f'sk{m}_{seg_}']]+=(x*t*y)[jj==m]
    return W
CT,TL=V(40,35,32),V(58,54,49)
def cl(q,base,f0,f1,f2,cv,cw,ao):
    m=len(q);w=noise3(q*V(1,.4,1),85,3);c=mixc(np.tile(base,(m,1)),base*V(.48,.48,.50),np.clip(.40+f0*.7+.4*f1,0,1)*.70);c=mixc(c,(112,102,92),np.clip(cv*1.35+cw*.12+.22*f2-.05,0,1)*.50);c=mixc(c,(98,78,62),np.clip(fbm(q,8,8)*1.7-.6,0,1)*.35);c=mixc(c,(16,14,14),np.clip(ao*1.15-.22+.25*f1,0,1)*.65);return c*(1+.08*w)[:,None]
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k in('tail','swal','lapel'):
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,5,2),fbm(q,14,1),fbm(q,50,4);sh=.95+.25*np.clip(n@V(-.45,.45,.75),-.5,1)
        if k=='lapel':
            c=cl(q,CT*1.25,f0,f1,f2,0*f1,0*f1,.05+0*f1);e=np.maximum(np.clip((abs(u)-.86)/.06,0,1),np.maximum(np.clip((t-.95)/.03,0,1),np.clip((.05-t)/.03,0,1)));c=mixc(c*sh[:,None],(168,156,140),np.exp(-((abs(u)-.76)/.05)**2)*.35);return mixc(c,(12,10,10),e*.9)
        c=cl(q,TL if k=='tail' else CT*1.1,f0,f1,f2,0*f1,0*f1,.05+0*f1);a=np.arctan2(q[:,0],q[:,2]);r=np.sin(a*11+1.7*f0+t*2.2);c=mixc(c,(30,28,26),np.clip(-r-.35,0,1)*.6);c=mixc(c,(124,116,100),np.clip(r-.5,0,1)*.5);c=c*np.where(I>=p['half'],.42,1.)[:,None]*sh[:,None]
        c=mixc(c,(104,98,84),np.clip(t*1.2-.35+.5*f1,0,1)*.38);return mixc(c,(18,16,16),np.clip((abs(u)-.80)/.2,0,1)*.55)
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,14,1),fbm(Q,55,4);x,y,z=q.T
    if k=='gem':return finish(np.tile(V(190,184,170) if p['id']=='gem' else V(120,106,86),(m,1)),N,n,ao*.4,cv,cw,.8)
    if k=='mask':
        X,Y=mk(q);jag=lambda v,s:.10*np.round(noise3(np.stack([np.floor(v*9)*.37+s,0*v,0*v],1),3.1,2)*1.3);f=np.clip((z-HC[2]+.005)/.02,0,1)
        c=mixc(np.tile(V(150,140,128),(m,1)),(92,84,78),np.clip(.4+f1*.9,0,1)*.6);c=mixc(c,(158,150,140),np.clip(cv*1.2+.25*f2,0,1)*.4)
        d=np.minimum(np.minimum(.70+jag(Y,1)-X*0-abs(X+.02),.80+jag(X,4)-Y),Y+.86+jag(X,7));w=np.clip(d/.03,0,1)*f;c=mixc(c,(22,18,18),np.exp(-(d/.035)**2)*f*.95);c=mixc(c,mixc(np.tile(V(232,226,208),(m,1)),(186,174,152),np.clip(.25+f1*.8,0,1)*.45),w)
        ey=np.sqrt(((abs(X)-.42)/.235)**2+((Y-.135)/.165)**2);c=mixc(c,(9,7,8),np.clip((1.05-ey)/.10,0,1)*f)
        my=-.52+.25*(X/.62)**2;th=.155*np.clip(1-(X/.70)**2,0,1)**.7;mo=(Y-my-.06)/np.maximum(th,1e-3);c=mixc(c,(9,7,8),np.clip((1-abs(mo))/.18,0,1)*(abs(X)<.70)*f);tt=(np.abs(((X*7)%1)-.5)<.38)*(mo>.25)*(mo<.80)*(abs(X)<.52);c=mixc(c,(196,186,164),tt*f*.75)
        c=mixc(c,(120,108,96),np.exp(-(((abs(X)-.10)/.05)**2+((Y+.215)/.05)**2))*f*.8);cr=np.abs(noise3(Q,20,5)+.4*noise3(Q,55,2));c=mixc(c,(70,60,54),np.clip(1-cr/.045,0,1)*w*.55);return finish(c,N,n,ao*.45,cv*.5,cw*.5,.6,0.)
    if k=='hair':
        s=noise3(Q*V(1,1,1),70,5)+.6*noise3(Q,140,2);c=mixc(np.tile(V(46,39,35),(m,1)),(18,15,15),np.clip(.45+s*.55-cv*.5,0,1)*.8);c=mixc(c,(96,84,72),np.clip(s*.6+cv*1.0-.35,0,1)*.6);return finish(c,N,n,ao,cv,cw,1.2)
    if k=='shirt':
        c=mixc(np.tile(V(146,138,126),(m,1)),(78,70,62),np.clip(.35+f1,0,1)*.6);
        if p['id']=='shirt':c=mixc(c,cl(Q,CT*.92,f0,f1,f2,cv,cw,ao),np.clip(np.maximum((abs(x)-.24*(y-1.045))/.006,(1.06-y)/.01),0,1));c=mixc(c,(12,10,10),np.exp(-((abs(x)-.24*(y-1.045))/.004)**2)*(y>1.05)*.8)
        return finish(c,N,n,ao*.9,cv,cw,1.1)
    if k=='skin':
        c=mixc(np.tile(V(150,140,128),(m,1)),(92,82,75),np.clip(.38+f1*.9+f0*.3,0,1)*.55);c=mixc(c,(196,188,174),np.clip(cv*1.2+cw*.12+.16*f2,0,1)*.55);c=mixc(c,(44,36,34),np.clip(-cv*1.1+ao*.5-.12,0,1)*.6);return finish(c,N,n,ao*.8,cv,cw,1.2)
    if k=='under':return finish(cl(Q,TL*.62,f0,f1,f2,cv,cw,ao),N,n,ao,cv,cw,1.1)
    c=cl(Q,CT,f0,f1,f2,cv,cw,ao);c=mixc(c,(14,12,12),np.clip(1-abs(x)/.0035,0,1)*(z<0)*.8);return finish(c,N,n,ao,cv,cw,1.25)
# ── 동작
F0=dict(fL=(0,0,0,0,0),fR=(0,0,0,0,0))
ST=dict(F0,hip=(0,.030,-.05),hipR=(16,-6,0),spine=(16,2,0),chest=(20,4,0),neck=(4,0,0),head=(-30,4,3),aL=(.205,-.400,.600),aR=(-.215,-.440,.545),poL=(.8,-.1,-.8),poR=(-.8,-.1,-.8),hL=(0,-10,0),hR=(0,10,0),kL=(22,30,8),kR=(26,34,10))
B=lambda p,a,w:np.exp(-((p-a)/w)**2)
def idle(t):
    """떠서 흔들리며 고개를 삐딱하게 꺾는다"""
    p=t/3.2;k=B(p,.36,.10)-B(p,.74,.10);tw=B(p,.36,.025)-B(p,.74,.025)
    return plus(ST,hip=(.026*S_(p),.030*S_(2*p,.05),.014*C_(2*p)),hipR=(2.5*S_(2*p,.1),4*S_(p,.1),3*S_(p,.05)),spine=(2*S_(2*p,0),0,0),chest=(2.5*S_(2*p,-.08),4*S_(p,-.05),2*S_(p,-.05)),head=(3*S_(2*p,-.2),7*k,20*k+7*tw),aL=(.012*S_(p,-.1),.020*S_(2*p,-.15),.030*S_(p,-.12)),aR=(.012*S_(p,-.1),.020*S_(2*p,-.2),-.030*S_(p,-.12)),hL=(8*S_(2*p,-.25),0,0),hR=(8*S_(2*p,-.3),0,0),kL=(8*S_(2*p,-.3),8*S_(2*p,-.35),0),kR=(8*S_(2*p,-.35),8*S_(2*p,-.4),0))
WT=1.10
def walk(t):
    """앞으로 기울어 미끄러지듯 다가온다. 자락은 뒤로 끌린다"""
    p=t/WT;return plus(ST,hip=(.040*S_(p),.030*S_(2*p),.03+.016*C_(2*p)),hipR=(14+3*S_(2*p,.1),8*S_(p,.1),6*S_(p,.05)),spine=(3+2*S_(2*p),0,0),chest=(3*S_(2*p,-.08),8*S_(p,-.05),4*S_(p,-.05)),neck=(-4,0,0),head=(-13+4*S_(2*p,-.2),-8*S_(p,-.1),9*S_(p,-.2)),aL=(.02,.02*S_(2*p,-.15)-.03,-.10+.085*S_(p,-.12)),aR=(-.02,.02*S_(2*p,-.2)-.02,-.07-.085*S_(p,-.12)),hL=(12*S_(p,-.25),0,0),hR=(-12*S_(p,-.25),0,0),kL=(8*S_(2*p,-.3),8*S_(2*p,-.35),0),kR=(8*S_(2*p,-.35),8*S_(2*p,-.4),0))
FL=dict(kL=(-6,2,-6),kR=(-6,2,-6))
AT=track([(0,dict(ST,gL=0,gR=0)),
 (.10,dict(hip=(0,-.010,-.14),hipR=(18,-3,0),chest=(24,2,0),head=(-22,2,-6),aL=(.26,-.30,.60),aR=(-.26,-.32,.58),gL=0,gR=0,wL=(.52,.80,.20),wR=(-.52,.80,.20))),
 (.25,dict(hip=(0,.095,-.26),hipR=(-4,0,0),spine=(-8,0,0),chest=(-14,0,0),neck=(-6,0,0),head=(-4,0,10),gL=1,gR=1,wL=(.86,1.46,-.26),wR=(-.86,1.46,-.26),poL=(.2,-1,-.4),poR=(-.2,-1,-.4),hL=(0,0,0),hR=(0,0,0),shL=(0,.02,-.03),shR=(0,.02,-.03),**FL)),
 (.40,dict(hip=(0,.115,-.29),hipR=(-7,0,0),chest=(-18,0,0),head=(0,0,14),wL=(.85,1.54,-.33),wR=(-.85,1.54,-.33),kL=(-10,-2,-10),kR=(-10,-2,-10),shL=(0,.026,-.036),shR=(0,.026,-.036))),
 (.455,dict(hip=(0,.060,.02),hipR=(6,0,0),spine=(4,0,0),chest=(4,0,0),neck=(0,0,0),head=(-12,0,4),wL=(.56,1.36,.42),wR=(-.56,1.36,.42),kL=(4,6,0),kR=(4,6,0))),
 (.50,dict(hip=(0,.020,.19),hipR=(17,0,0),spine=(8,0,0),chest=(8,0,0),neck=(-2,0,0),head=(-20,0,-2),wL=(.026,1.14,1.14),wR=(-.026,1.14,1.14),poL=(1,-.35,-.3),poR=(-1,-.35,-.3),shL=(-.02,0,.05),shR=(.02,0,.05),kL=(0,2,0),kR=(0,2,0))),
 (.535,dict(hip=(0,.010,.205),wL=(.024,1.125,1.150),wR=(-.024,1.125,1.150),head=(-24,0,-3))),
 (.60,dict(gL=1,gR=1,wL=(.075,1.110,1.09),wR=(-.075,1.110,1.09),head=(-22,0,2))),(.66,dict(gL=1,gR=1,hip=(0,.005,.15),wL=(.024,1.07,1.03),wR=(-.024,1.07,1.03),head=(-28,0,-4),chest=(13,0,0))),
 (.82,dict(hip=(0,.020,-.02),hipR=(18,-3,0),spine=(16,1,0),chest=(20,2,0),neck=(4,0,0),head=(-28,2,2),gL=.0,gR=.0,wL=(.20,.70,.60),wR=(-.20,.70,.60),aL=(.20,-.38,.62),aR=(-.20,-.42,.57),kL=(16,20,4),kR=(18,22,4),shL=(0,0,0),shR=(0,0,0),poL=ST['poL'],poR=ST['poR'])),(1.,dict(ST,gL=0,gR=0))],1.)
HT=track([(0,ST),(.05,dict(hip=(.02,.045,-.20),hipR=(-2,6,4),spine=(0,4,3),chest=(-6,14,7),neck=(-8,0,0),head=(-34,-20,-22),aR=(-.42,-.46,.26),aL=(.42,-.46,.30),kR=(0,6,0),kL=(0,6,0))),(.14,dict(hip=(0,.000,-.15),hipR=(20,-6,0),spine=(18,2,0),chest=(24,6,-4),neck=(8,0,0),head=(-14,10,16),aR=(-.20,-.40,.58),aL=(.20,-.36,.62))),(.27,dict(hip=(0,.02,-.11),chest=(21,5,0),head=(-28,5,2))),(.44,ST)],.44)
DT=track([(0,dict(ST,limp=0,gL=0,gR=0)),(.10,dict(hip=(.02,.060,-.18),hipR=(-6,-6,4),spine=(-6,5,3),chest=(-14,12,7),neck=(-9,0,0),head=(-30,-14,-24),aR=(-.50,-.30,.20),aL=(.50,-.30,.24),kR=(-4,2,0),kL=(-4,2,0),limp=0,gL=0,gR=0,wL=(.40,.10,.60),wR=(-.44,.10,.50))),
 (.34,dict(hip=(-.01,-.180,-.10),hipR=(10,2,4),spine=(16,2,2),chest=(24,4,3),neck=(8,0,0),head=(-8,-4,14),aR=(-.18,-.42,.50),aL=(.18,-.40,.54),kR=(10,16,4),kL=(10,16,4),limp=.3,gL=.2,gR=.2)),
 (.62,dict(hip=(0,-.450,-.06),hipR=(18,0,8),spine=(20,0,6),chest=(22,0,6),neck=(6,0,0),head=(-10,6,18),gL=1,gR=1,limp=.5)),
 (.92,dict(hip=(.03,-.655,.02),hipR=(58,-8,10),spine=(14,-3,6),chest=(8,-3,6),neck=(-10,0,0),head=(-34,24,14),kR=(-4,-6,0),kL=(-4,-6,0),limp=.8,wL=(.52,.060,.86),wR=(-.66,.060,.62))),
 (1.02,dict(hip=(.03,-.635,.025),chest=(4,-3,6),head=(-42,28,16))),(1.18,dict(hip=(.03,-.660,.03),hipR=(62,-8,10),chest=(7,-3,6),head=(-36,32,18))),(1.6,dict(limp=.85,wL=(.53,.055,.87),wR=(-.67,.055,.63)))],1.6)
def clips():
    OPT.update(sole=((0,0),),leg=.02,floor=.025,vmax=5.)
    return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.95,1.)
