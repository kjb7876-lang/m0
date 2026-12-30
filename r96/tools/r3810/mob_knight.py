"""기계화 감옥 공명기사(relief119): 종 모양 투구, 등에 진 줄 감은 북, 겹겹의 청동 판. 거대한 소리굽쇠를 내지르고, 닿은 뒤 굽쇠가 운다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
def skeleton():
    human(hip=.80,spine=.93,chest=1.06,neck=1.345,head=1.40,sx=.262,sy=1.275,sz=-.02,el=(.385,1.035,-.045),wr=(.440,.815,.030),tx=.118,ty=.775,kn=(.150,.455,.045),an=(.172,.135,-.015),toe=.19,palm=.085,fingers=True);weapon()
    for n in 'LR':J['pd'+n]=('chest',J['ua'+n][1]+V(0,.02,0))
    ring(8,.80,.17,.145,.30,(.030,.055),K=210.,C=12.,g=.5)
SCALE=(1.25,1,1.20)
G=Grid((-.60,-.01,-.58),(.60,1.82,.36),.0062);K=Grid((-.16,-1.00,-.07),(.16,.32,.07),.0046)
DC=V(0,1.395,-.315);DR=.150;DL=.185;WL=-.93
fc=lambda x,y,z,f=11.,s=0.:(np.sin(x*f*2.1+s)*np.sin(y*f*1.7+1.3*s+x*5)+np.sin(z*f*1.9+2*s+y*4)*np.sin(x*f*1.3-s))*.5
FD=(lambda i:np.stack([np.sqrt(1-(1-2*(i+.5)/64)**2)*np.cos(i*2.39996),1-2*(i+.5)/64,np.sqrt(1-(1-2*(i+.5)/64)**2)*np.sin(i*2.39996)],1))(np.arange(64.));FD=nz(FD+np.random.default_rng(5).normal(size=FD.shape)*.13)
def facet(x,y,z):   # 망치로 두드려 편 면: 여러 평면으로 깎인 공
    o=None
    for a in FD:q=x*a[0]+y*a[1]+z*a[2];o=q if o is None else np.maximum(o,q)
    return o
def shape():
    g=G;Z=(0,0,1)
    # 투구: 종. 세로 틈 다섯, 꼭대기 고리
    H=V(0,1.40,.045);g.lathe('helm',H,[(-.028,.168),(-.018,.170),(.010,.150),(.030,.142),(.130,.122),(.185,.100),(.222,.066),(.240,.030),(.243,.004)],fold=lambda a,h:.0022*np.sin(a*9)*(h>.03))
    g.band('helm','helm',lambda x,y,z:np.abs(y-H[1]-.040)-.010,.007);g.band('helm','helm',lambda x,y,z:np.abs(y-H[1]-.178)-.007,.006);g.band('helm','helm',lambda x,y,z:np.maximum(np.abs(x)-.009,y-1.62)+0*z,.006)
    for i in range(12):a=2*np.pi*(i+.5)/12;g.ball('rv',H+V(np.sin(a)*.144,.040,np.cos(a)*.144),.0105,.002)
    for a in (-.92,-.50,.50,.92):o=V(np.sin(a),0,np.cos(a));g.slab('helm',H+o*.135+V(0,.112,0),frame((0,1,0),o),(.0085,.047,.03),.004,cut=True)
    for a in (-.17,.17):o=V(np.sin(a),0,np.cos(a));g.slab('helm',H+o*.135+V(0,.105,0),frame((0,1,0),o),(.0085,.052,.03),.004,cut=True)
    A=np.linspace(-.3,np.pi+.3,12);P=[H+V(np.cos(a)*.030,.252+np.sin(a)*.034,0) for a in A]
    for p,q in zip(P,P[1:]):g.cone('helm',p,q,.0115,.0115,.004)
    # 목가리개와 몸통
    g.lathe('chest',V(0,1.315,.0),[(-.05,.185),(0,.170),(.045,.138),(.055,.128)],sm=.02,sq=(1.1,.95))
    g.cone('chest',(0,1.245,-.02),(0,1.06,.0),.182,.158,.05,(1.16,1,.95));g.cone('chest',(-.16,1.255,-.02),(.16,1.255,-.02),.095,.095,.05)
    for y in (1.215,1.150,1.085):g.band('chest','chest',lambda x,y_,z,y=y:np.maximum(np.abs(y_-y-.05*np.abs(x))-.015,-z),.011)
    for x0 in (-.105,.105):g.band('chest','chest',lambda x,y,z,x0=x0:np.maximum(np.abs(x-x0)-.017,-(y-1.03)),.015)
    for s in (1,-1):
        g.slab('chest',(s*.105,1.150,.165),np.eye(3),(.027,.022,.015),.005,sm=.004)   # 죔쇠
        for y in (1.215,1.085):
            for x in (.05,.145):g.ball('rv',(s*x,y+.05*x,.178-.45*x*x-.04*(1.2-y)),.0095,.002)
    MD=V(0,1.165,.178);g.cyl('chest',MD-V(0,0,.03),MD+V(0,0,.012),.046,.043,rd=.005,sm=.004);g.cyl('chest',MD+V(0,0,.004),MD+V(0,0,.03),.030,.030,cut=True,rd=.002)
    for s in (1,-1):
        for i in range(4):p=V(s*(.034+.005*i),1.325-.030*i,.170+.008*i);g.slab('chain',p,frame((.12*s,1,-.1),(1,0,.3) if i%2 else Z),(.0135,.0200,.0070),.006)
    g.cone('belly',(0,1.05,-.005),(0,.90,-.005),.142,.150,.03,(1.12,1,.94),wr(.006,26,.8,.5));g.lathe('belly',V(0,.905,-.005),[(-.024,.178),(.024,.176)],sq=(1.12,.96),sm=.006);g.slab('belly',(0,.905,.168),np.eye(3),(.040,.030,.014),.006)
    g.cone('hips',(0,.86,-.005),(0,.76,0),.150,.110,.04,(1.15,1,1))
    # 등의 북: 줄을 감은 통, 두 마구리 판, 받침대와 관
    def coil(x,y,z):
        t=(x-DC[0]);r=np.hypot(y-DC[1],z-DC[2]);return np.maximum(r-DR-.0065*np.abs(np.sin(t*95))**.6,np.abs(t)-DL)*.8
    g.add('drum',DC-V(DL,DR,DR),DC+V(DL,DR+.01,DR+.01),coil,.003)
    for s in (1,-1):
        X=lambda d:DC+V(s*d,0,0);g.cyl('drum',X(DL-.006),X(DL+.034),DR+.034,rd=.006);g.cyl('drum',X(DL+.028),X(DL+.046),DR-.012,rd=.004);g.cyl('drum',X(DL+.034),X(DL+.06),DR-.050,rd=.003,cut=True);g.cyl('drum',X(DL),X(DL+.050),.034,n=6,rd=.003)
        for i in range(8):a=2*np.pi*i/8;g.ball('rv',X(DL+.035)+V(0,np.sin(a),np.cos(a))*(DR+.014),.0125,.002)
        g.slab('drum',DC+V(s*(DL+.014),-.10,.13),frame((0,1,.5),Z),(.018,.15,.030),.005)
    for y,z in ((.175,.02),(-.165,-.085),(.02,-.180)):g.cyl('drum',DC+V(-DL,y,z),DC+V(DL,y,z),.0135,rd=.003)
    g.cyl('drum',DC+V(0,0,-DR-.022),DC+V(0,0,-DR+.02),.052,rd=.004)   # 뒤 가운데 울림판
    for s in (1,-1):
        g.tube('hose',[DC+V(s*.11,.02,.16),V(s*.16,1.42,-.13),V(s*.165,1.375,-.03),V(s*.150,1.33,.075)],[.021]*4);g.tube('hose',[DC+V(s*.17,-.14,.08),V(s*.225,1.13,-.17),V(s*.205,1.03,-.08),V(s*.165,.985,.03)],[.0185]*4)
    for n,s in (('L',1),('R',-1)):
        a,e,w,t,k,c=(J[q+n][1] for q in ('ua','fa','ha','th','si','ft'));T=TOE[n];m=lambda x,y,z:V(s*x,y,z);d=nz(w-e)
        # 어깨: 두드려 편 판 세 겹
        ax=nz(m(.55,-.83,.0))
        for i,(r,lo,hi) in enumerate(((.118,.040,.110),(.134,-.012,.056),(.148,-.066,.006),(.158,-.125,-.050))):
            def f(x,y,z,r=r,lo=lo,hi=hi):
                x0,y0,z0=x-a[0]+ax[0]*.012,y-a[1]-.012,z-a[2];h=x0*ax[0]+y0*ax[1];u=facet(x0/1.10,y0/.98,z0/1.14)-.007*np.clip((lo+.022-h)/.012,0,1);return np.maximum(np.maximum(np.abs(u-r+.008)-.010,h-hi),np.maximum(lo-h-.012,-(x0*s*.95+y0*.55+.075)))*.9
            g.add('pd'+n,a-.18,a+.18,f,.002)
        for z in (-.09,0,.09):g.ball('rv',a+m(.098-.35*abs(z)**1.2,.085-.3*abs(z),z*1.05),.013,.002)
        g.cone('ua'+n,a,e,.080,.066,.03,fold=wr(.007,24,1+s));g.cyl('ua'+n,a*.35+e*.65,a*.22+e*.78,.076,.074,rd=.005)
        g.ball('ua'+n,e,.060)
        # 아래팔: 관절 원판, 겹친 토시, 손목 테
        g.cyl('fa'+n,e+m(-.062,0,0),e+m(.066,0,0),.046,rd=.006);g.cyl('fa'+n,e+m(.05,0,0),e+m(.078,0,0),.026,n=6,rd=.003);g.cone('fa'+n,e,w,.050,.040,.02)
        for i,(p,q,r0,r1) in enumerate(((.20,.55,.072,.066),(.48,.80,.067,.060),(.74,.97,.062,.066))):g.cyl('fa'+n,e*(1-p)+w*p,e*(1-q)+w*q,r0,r1,rd=.005,sm=.003,n=8)
        # 손: 판을 덧댄 장갑
        u=nz(np.cross(d,V(0,0,1)))*s;zz=V(0,0,1.)-d*d[2];zz=nz(zz);xo=nz(np.cross(d,zz));xo=xo*np.sign(xo[0])*s
        g.slab('ha'+n,w+d*.045,np.stack([np.cross(d,zz),d,zz],1),(.027,.046,.052),.010,(0,-.05));g.slab('ha'+n,w+d*.045+xo*.024,np.stack([np.cross(d,zz),d,zz],1),(.010,.038,.046),.005)
        for i in range(4):
            q=w+d*(.088-.003*abs(i-1.4))+zz*(.039-.026*i);l=(.046,.050,.048,.040)[i];g.cyl('k1'+n,q,q+d*l,.0150,.0142,rd=.004,sm=.001);g.ball('k1'+n,q+xo*.006,.0165);g.cyl('k2'+n,q+d*(l+.002),q+d*(l+l*.9),.0140,.0105,rd=.005,sm=.001)
        g.cyl('tb'+n,w+d*.028+zz*.046,w+d*.066+zz*.076,.0185,.016,rd=.005);g.cyl('tb'+n,w+d*.064+zz*.075,w+d*.104+zz*.080,.0160,.0115,rd=.005)
        # 다리: 두꺼운 천과 판, 무릎 공이, 피스톤이 드러난 정강이, 바닥에 이가 난 장화
        g.cone('th'+n,t+m(.004,.0,0),k,.112,.078,.03,(1,1,1.05),wr(.008,22,.6+s,.9));o=.45*t+.55*k
        g.add('tg'+n,o-.16,o+.16,lambda x,y,z:np.maximum(np.maximum(np.sqrt((x-o[0])**2+((z-o[2])/1.05)**2)-.112,np.abs(y-o[1]+.12*(z-o[2]))-.060),-(z-o[2]+(x-o[0])*s*.8-.02))*.9,.003)
        g.cyl('si'+n,k+m(-.074,0,0),k+m(.080,0,0),.050,rd=.006);g.cyl('si'+n,k+m(.066,0,0),k+m(.094,0,0),.030,n=6,rd=.003)
        g.add('si'+n,k-.14,k+.14,lambda x,y,z:np.maximum(np.abs(np.sqrt(((x-k[0])/1.05)**2+((y-k[1])/1.15)**2+(z-k[2]+.02)**2)-.094)-.009,-(z-k[2]-.022+.0*y)),.002);g.ball('si'+n,k+m(0,.0,.078),.022,.004)
        g.cone('si'+n,k,c,.040,.044,.01)
        for x in (-.040,.040):g.cyl('si'+n,k*.85+c*.15+m(x,0,.026),k*.45+c*.55+m(x,0,.028),.0200,rd=.003);g.cyl('si'+n,k*.45+c*.55+m(x,0,.028),k*.02+c*.98+m(x,0,.018),.0130,rd=.003)
        L=.62*c+.38*k;g.add('si'+n,k-.3,k+.2,lambda x,y,z:np.maximum(np.maximum(np.abs(np.sqrt(((x-L[0])/1.0)**2+((z-L[2]-.0)/1.05)**2)-(.086+.10*np.clip(y-L[1],-.05,.2)))-.0085,np.abs(y-L[1]-.03)-.105-.02*np.cos((x-L[0])*30)),(z-L[2])-.10*0-np.abs(x-L[0])*(-1.2)*0-.045+.0*x)*.9,.002)   # 옆·뒤를 감싼 정강이판
        g.cyl('ft'+n,c+m(0,.045,0),c+m(0,.105,0),.085,.082,rd=.008);g.cyl('ft'+n,c+m(0,.062,0),c+m(0,.082,0),.091,rd=.004);g.cone('ft'+n,c+m(0,-.045,-.03),c+m(0,.05,0),.080,.074,.03);g.cone('ft'+n,c+m(0,-.055,.02),T+V(0,.045,-.055),.078,.070,.04,(1.08,.95,1))
        o2=V(.5*(c[0]+T[0]),.024,.5*(c[2]+T[2])-.012);g.slab('ft'+n,o2,np.eye(3),(.092,.024,.168),.008,ch=.05)
        for z in np.linspace(-.135,.135,7):g.slab('ft'+n,o2+V(0,-.022,z),np.eye(3),(.12,.012,.0085),.002,cut=True)
        g.band('ft'+n,'ft'+n,lambda x,y,z:np.maximum(np.abs(z-T[2]+.075+.25*(y-.08))-.012,.055-y)+0*x,.008);g.band('ft'+n,'ft'+n,lambda x,y,z:np.maximum(T[2]-.050-z,.052-y)+0*x,.007)
    # 허리에 매단 판 두 겹
    TS=[]
    for ly,(cnt,y0,L,w_,out) in enumerate(((9,.895,.118,.062,.020),(8,.850,.150,.060,.006))):
        for i in range(cnt):
            a=2*np.pi*(i+.5*(ly==0))/cnt+(.0 if ly else 0);
            if ly==1 and np.cos(a)<-.55:continue
            o=V(np.sin(a),0,np.cos(a));r=V(o[0]*.198,0,o[2]*.170)+o*out;f=int((a/(2*np.pi)*8)%8);b=f'sk{f}_0';ph=rg.uniform(-.07,.07);R=frame(V(0,-1,0)+o*.26+np.cross(o,V(0,1,0))*ph,o);k=f'ts{len(TS)}';g.slab(k,r+V(0,y0-L*.5,0)+o*.02,R,(w_,L*.56,.0075),.005,(-.10,0),bow=.32);g.slab(k,r+V(0,y0-L*.98,0)+o*.032,R,(w_*1.02,.010,.0125),.005,bow=.32);TS.append((k,b))
            for x in (-.6,.6):g.ball('rv',r+V(0,y0-L*.12,0)+o*.018+np.cross(V(0,1,0),o)*w_*x,.0085,.002)
    # 굽쇠: 여덟모 두 갈래와 마디 진 자루
    q=K;q.cyl('fork',(0,.255,0),(0,-.30,0),.0185,rd=.003);q.cyl('fork',(0,.29,0),(0,.235,0),.031,.027,rd=.006);
    for y in (.17,.03,-.10,-.22):q.cyl('fork',(0,y+.011,0),(0,y-.011,0),.0265,rd=.004)
    q.cyl('fork',(0,-.27,0),(0,-.345,0),.030,.040,n=8,rd=.004);q.cyl('fork',(0,-.300,0),(0,-.318,0),.045,rd=.004)
    pts=[(-.074,WL,0),(-.074,-.47,0),(-.052,-.385,0),(0,-.355,0),(.052,-.385,0),(.074,-.47,0),(.074,WL,0)]
    for p,r in zip(pts,pts[1:]):q.cyl('fork',np.array(p)-nz(np.array(r)-p)*.008,np.array(r)+nz(np.array(r)-p)*.008,.0325,n=8,rd=.004,fr=(0,0,1),sm=.006,sq=(.92,1))
    q.F['all']=q.F['fork'];arm=lambda k:k[:2] in('fa','ha','k1','k2','tb')
    g.F['arm']=np.min([g.F[k] for k in list(g.F) if arm(k)],0);g.F['all']=np.min([g.F[k] for k in list(g.F) if not arm(k) and k!='arm'],0)
    p=lambda k,t,b,kind='brz',**z:part(g,[k],t,b,kind,hard=48,ao='arm' if arm(k) else 'all',id=k,**z)
    p('helm',900,'head',den=1.25);p('chest',1150,'chest');p('chain',220,'chest','chain',den=1.2);p('belly',300,'spine','mech');p('hips',160,'hips','mech',den=.6);p('drum',1350,'chest','drum');p('hose',320,'chest','hose',den=.8)
    for n in 'LR':
        p('pd'+n,620,'pd'+n,'gold');p('ua'+n,240,'ua'+n,'mech');p('fa'+n,460,'fa'+n);p('ha'+n,170,'ha'+n);p('k1'+n,240,'k1'+n,den=.8);p('k2'+n,150,'k2'+n,den=.8);p('tb'+n,120,'tb'+n,den=.8);p('th'+n,220,'th'+n,'mech');p('tg'+n,130,'th'+n);p('si'+n,760,'si'+n);p('ft'+n,520,'ft'+n)
    for k,b in TS:p(k,64,b,'tas',den=.9)
    part(K,['fork'],520,'wp','fork',1.1,hard=34,ao='all',off=HAND['R'])
    drape(g,['belly','hips'],0,2*np.pi,26,4,.885,lambda u:.215,.012,lambda u:.16,'under',77,ns=8,seg0=.47,L0=.30,wav=.006,th=.004,den=.5)
    # 뒤쪽 해진 자락
    for i in range(7):
        a=np.pi+(i-3)*.40;o=V(np.sin(a),0,np.cos(a));L=.27*rg.uniform(.8,1.25);b0=V(o[0]*.185,.875,o[2]*.165);t=np.linspace(0,1,6);C=np.array([b0+o*(.035*x+.03*x*x)+V(0,-L*x,0)+V(np.cos(a),0,-np.sin(a))*.02*np.sin(x*3+i) for x in t]);f=(a/(2*np.pi)*8-.5)%8;j=int(f)
        leaf(C,.058*np.array([1,1.05,1.02,.92,.70,.08]),o,lambda t,j=j,fr=f-j:{f'sk{j}_0':(1-fr)*(1-min(1,t*.9)),f'sk{(j+1)%8}_0':fr*(1-min(1,t*.9)),f'sk{j}_1':(1-fr)*min(1,t*.9),f'sk{(j+1)%8}_1':fr*min(1,t*.9)},'rag',300+i,fold=-.08,jag=.2,th=.004,den=.9)
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k=='under':
        u,t=lu[:,0],lu[:,1];a=np.arctan2(q[:,0],q[:,2]);c=np.tile(V(56,47,43),(m,1));f=fbm(q,24,3);return c*((.55+.5*t)*(1+.25*np.sin(a*26+2*f))*(1+.15*f))[:,None]
    if k=='rag':
        u,t=lu[:,0],lu[:,1];f=fbm(q,30,p['seed']%9);c=np.tile(V(84,66,54)*np.random.default_rng(p['seed']).uniform(.85,1.1),(m,1));c=mixc(c,(44,36,34),np.clip(.4+f,0,1)*.6);s=(1-.45*np.clip((abs(u)-.82)/.18,0,1)+.16*np.sin(u*8+f))*np.clip(.45+t*1.6,0,1)*np.where(I>=p['half'],.7,1.);return c*(s*(.92+.10*f))[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,16,1),fbm(Q,55,4);x,y,z=q.T
    if k=='chain':c=mixc(np.tile(V(176,64,44),(m,1)),(92,30,28),np.clip(.4+f2,0,1)*.6);return finish(c,N,n,ao*.7,cv,cw,.9)
    if k=='hose':c=np.tile(V(70,58,50),(m,1))*(1+.28*np.sin((x*.5+y+z)*330))[:,None];c=mixc(c,(128,98,70),np.clip(cv*1.2,0,1)*.5);return finish(c,N,n,ao,cv,cw,1.)
    if k=='mech':c=mixc(np.tile(V(78,68,62),(m,1)),(46,40,40),np.clip(.4+f1*.8,0,1)*.7);c=mixc(c,(140,112,82),np.clip(cv*1.3+.25*f2-.1,0,1)*.5);return finish(c,N,n,ao,cv,cw,1.1)
    base=dict(brz=V(92,82,66),gold=V(104,92,70),tas=V(80,71,57),drum=V(84,75,60),fork=V(98,92,86))[k]
    if k=='tas':cv=cv*.45;cw=cw*.3
    c=mixc(np.tile(base,(m,1)),base*V(.56,.52,.54),np.clip(.32+f0*.7+f1*.35,0,1)*.70);c=mixc(c,base*V(1.50,1.50,1.44)+8,np.clip(cv*1.35+cw*.10+.20*f2-.16,0,1)*.66)
    c=mixc(c,(34,27,26),np.clip(ao*1.25-.22+.2*f1,0,1)*.72);c=mixc(c,(104,62,44),np.clip(f1*1.2-.45+.4*ao,0,1)*.30);c=mixc(c,(88,112,100),np.clip(fbm(Q,9,7)*1.5-.80+.5*ao,0,1)*.45)   # 녹, 푸른 녹
    pit=np.clip((-.62-f2)/.12,0,1);c=mixc(c,(50,38,34),pit*.45)
    if k=='drum':
        rr=np.hypot(y-DC[1],z-DC[2]);ro=(abs(x)<DL-.004)&(rr<DR+.012);c=np.where(ro[:,None],mixc(np.tile(V(116,104,82),(m,1)),(58,50,42),np.clip(.5+.5*np.sin(x*95*2+rr*0+np.arctan2(y-DC[1],z-DC[2])*1.0),0,1)*.45),c)
        e=(abs(x)>DL+.012)&(abs(rr-(DR-.030))<.016);c=mixc(c,(96,168,204),e*1.*.85);b=(z<DC[2]-DR-.012)&(np.hypot(x,y-DC[1])<.044);r=np.hypot(x,y-DC[1]);sp=np.sin(r*620-np.arctan2(y-DC[1],x));c=np.where(b[:,None],mixc(np.tile(V(120,178,206),(m,1)),(38,58,78),np.clip(sp*2,0,1)),c)
    if p.get('id')=='chest':
        r=np.hypot(x,y-1.165);b=(z>.14)&(r<.033);sp=np.sin(r*760-np.arctan2(y-1.165,x));c=np.where(b[:,None],mixc(np.tile(V(126,186,212),(m,1)),(34,54,76),np.clip(sp*2,0,1)),c)
    if k=='brz' and y.min()>1.34:
        a=np.arctan2(x,z-.045);d=np.min([abs(a-t) for t in (-.92,-.50,-.17,.17,.50,.92)],0);c=mixc(c,(10,8,9),np.clip((.075-d)/.02,0,1)*np.clip((.052-abs(y-1.508))/.006,0,1)*.96)
    return finish(c,N,n,ao,cv,cw,1.0,1.)
# ── 동작
ST=dict(hip=(-.012,-.040,-.010),hipR=(7,-10,1),spine=(6,2,0),chest=(9,5,-1),neck=(4,0,0),head=(-14,4,2),fL=(.045,0,.12,0,14),fR=(-.045,0,-.10,0,20),aR=(-.375,-.165,.170),aL=(.415,-.36,.105),wd=(100,34),wr=80,poR=(-1,-.35,-.35),poL=(1,-.2,-.6),hL=(0,20,0),kR=(82,84,36),kL=(22,30,14),shL=(0,0,0),shR=(0,0,0),kn=.35)
def idle(t):
    p=t/3.2;h=np.exp(-((p-.70)/.05)**2)*np.sin((p-.70)*170);return plus(ST,hip=(.006*S_(p),.009*S_(p,.05),0),chest=(2.2*S_(p,-.06),0,-.8*S_(p)),spine=(1.2*S_(p),0,0),head=(1.8*S_(p,-.18),5*S_(p,.3),0),aL=(0,.012*S_(p,-.12),.012*S_(p,-.2)),aR=(0,.008*S_(p,-.1),0),wd=(2.2*S_(p,-.1)+1.6*h,2*S_(p,.1)),kL=(8*S_(p,.2),10*S_(p,.15),0))
WT=1.2
def walk(t):
    p=t/WT;b=dict(ST);im=lambda a:np.exp(-(((p+a)*2)%1)*6)
    b.update(fL=np.add(foot(p,.205,.64,.095,12,28,12,-.03),(.040,0,.01,0,0)),fR=np.add(foot(p+.5,.205,.64,.095,12,28,14,.03),(-.040,0,-.01,0,0)))
    b.update(hip=(.040*S_(p,-.04),-.055-.026*C_(2*p,-.10),-.01+.012*S_(2*p,.1)),hipR=(7+2*S_(2*p,.05),-10*C_(p,-.02)-2,4.5*S_(p,-.04)),spine=(7+2*S_(2*p,-.05),4*C_(p,-.06),-3*S_(p,-.06)),chest=(11+3.2*S_(2*p,-.12),13*C_(p,-.10),-4.5*S_(p,-.09)),head=(-17-2.5*S_(2*p,-.20),-8*C_(p,-.18),3*S_(p,-.2)),
      aR=(-.385,-.175+.018*S_(2*p,-.1),.155+.075*C_(p,-.06)),aL=(.425,-.34+.02*C_(2*p),.10-.17*C_(p,-.08)),wd=(101+6*C_(p,-.12)+2*im(0),32+6*S_(p)),kL=(26,34,14));return b
AT=track([(0,ST),
 (.12,dict(hip=(-.030,-.085,-.045),hipR=(8,-24,1),spine=(8,-8,0),chest=(10,-16,-3),head=(-14,34,0),aR=(-.400,-.170,.010),wd=(112,22),wr=80,gR=0,wR=(-.40,.98,-.10),aL=(.33,-.12,.30),fL=(.045,.03,.16,-6,14),fR=(-.045,0,-.10,0,26))),
 (.24,dict(hip=(-.045,-.125,-.110),hipR=(8,-36,2),spine=(7,-12,0),chest=(7,-24,-4),head=(-10,56,0),aR=(-.42,-.13,-.20),wd=(132,14),wr=90,gR=1,wR=(-.43,1.16,-.30),aL=(.28,.02,.40),poR=(-.5,.1,-1),fL=(.045,.09,.22,-10,12),fR=(-.045,0,-.10,0,30))),
 (.40,dict(hip=(-.050,-.135,-.130),hipR=(8,-39,2),spine=(7,-13,0),chest=(6,-27,-4),head=(-10,63,0),wR=(-.43,1.19,-.35),wd=(138,12),fL=(.045,.11,.28,-12,12))),
 (.455,dict(hip=(-.020,-.140,.040),hipR=(12,-6,0),spine=(8,0,0),chest=(12,-2,0),head=(-18,6,0),wR=(-.29,1.20,.14),wd=(66,4),fL=(.045,.03,.40,-8,12),fR=(-.045,0,-.10,10,28),aL=(.42,-.20,.10),poR=(-1,-.2,-.5))),
 (.50,dict(hip=(.0,-.175,.170),hipR=(17,20,-1),spine=(10,8,0),chest=(14,19,1),head=(-30,-40,0),wR=(-.12,1.13,.74),wd=(-1,0),shR=(-.0,.01,.05),aL=(.44,-.22,-.22),fL=(.045,0,.42,0,12),fR=(-.045,0,-.10,26,30))),
 (.54,dict(hip=(.0,-.185,.190),chest=(16,21,1),wR=(-.12,1.12,.765),wd=(-3,0))),
 (.70,dict(hip=(.0,-.176,.172),hipR=(17,19,-1),spine=(10,8,0),chest=(14,18,1),head=(-30,-38,0),wR=(-.125,1.12,.72),wd=(-1,0),wr=90,aL=(.44,-.22,-.22),shR=(0,.01,.05),fL=(.045,0,.42,0,12),fR=(-.045,0,-.10,24,28),gR=1,aR=(-.36,-.14,.20))),
 (.84,dict(hip=(-.01,-.095,.045),hipR=(10,-2,0),spine=(7,3,0),chest=(12,7,0),head=(-18,-6,1),gR=0,aR=(-.375,-.150,.200),wR=(-.32,1.02,.36),wd=(52,-8),wr=84,shR=(0,0,0),aL=(.43,-.30,.02),fL=(.045,.055,.27,6,12),fR=(-.045,0,-.10,4,22),poR=ST['poR'])),
 (.93,dict(wd=(96,24),aR=(-.375,-.160,.178),fL=(.045,0,.13,0,14))),(1.,dict(ST,gR=0))],1.)
def attack(t):
    q=AT(t);w=(t>.5)*np.exp(-(t-.5)*9)*np.sin((t-.5)*2*np.pi*15);q=dict(q);q['wd']=q['wd']+V(5*w,3.2*w);q['chest']=q['chest']+V(1.6*w,0,0);q['wr']=q['wr']+5*w;return q   # 닿은 뒤 굽쇠가 운다
HT=track([(0,ST),(.05,dict(hip=(.005,-.060,-.075),hipR=(-3,2,2),spine=(-3,5,1),chest=(-8,11,4),head=(-24,-14,-9),aR=(-.41,-.12,.10),aL=(.46,-.24,.14),wd=(112,40),fL=(.045,0,.12,-8,14))),(.14,dict(hip=(-.01,-.075,-.050),hipR=(9,-7,1),spine=(8,3,0),chest=(14,6,-2),head=(-6,8,6),aL=(.40,-.37,.06),wd=(96,30),fL=(.045,0,.12,0,14))),(.26,dict(hip=(-.012,-.050,-.022),chest=(8,5,-1),head=(-16,3,1))),(.44,ST)],.44)
DT=track([(0,dict(ST,gR=0,wR=(-.40,.9,.2))),(.10,dict(hip=(.0,-.055,-.060),hipR=(-2,0,2),chest=(-7,8,3),head=(-24,-8,-8),aL=(.46,-.22,.14),wd=(112,30))),
 (.36,dict(hip=(-.01,-.300,-.015),hipR=(8,-6,-2),spine=(12,0,-1),chest=(16,0,-3),head=(10,4,8),aR=(-.40,-.30,.18),aL=(.42,-.40,.12),wd=(78,-34),fL=(.045,0,.10,20,12),fR=(-.045,0,-.18,52,12))),
 (.50,dict(hip=(-.01,-.395,.02),hipR=(6,-4,1),spine=(9,0,2),chest=(8,0,3),head=(-2,8,12),aR=(-.42,-.30,.22),aL=(.43,-.38,.10),wd=(48,-46),fL=(.045,.0,-.27,66,10),fR=(-.045,0,-.32,66,10))),
 (.74,dict(hip=(-.01,-.385,.05),hipR=(14,-3,0),spine=(14,0,0),chest=(18,0,1),head=(16,4,6),aR=(-.42,-.26,.26),aL=(.42,-.30,.22),wd=(24,-60),poL=(1,.2,-.3),poR=(-1,.2,-.3))),
 (1.00,dict(hip=(-.01,-.600,.17),hipR=(66,-2,2),spine=(12,0,2),chest=(8,0,3),head=(-18,14,8),aR=(-.46,.10,.13),aL=(.46,.08,.13),wd=(2,-72),fL=(.045,0,-.56,74,10),fR=(-.045,0,-.60,76,10))),
 (1.10,dict(hip=(-.01,-.580,.175),hipR=(68,-2,2),spine=(10,0,2),chest=(4,0,3),head=(-24,18,10),wd=(5,-73))),
 (1.24,dict(hip=(-.01,-.608,.18),hipR=(70,-2,2),spine=(10,0,2),chest=(6,0,3),head=(-16,22,12),wd=(0,-74),kR=(50,54,30))),(1.6,dict(kR=(44,46,30)))],1.6)
def clips():
    OPT.update(sole=((-.146,.200),(-.146,-.130),(-.118,.225)),leg=.125,floor=.03)
    def post(G,T,q):
        for n in 'LR':G['pd'+n]=half(G['chest'],G['ua'+n],.42);T['pd'+n]=T['chest']+G['chest']@(RP['pd'+n]-RP['chest'])
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',attack,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
