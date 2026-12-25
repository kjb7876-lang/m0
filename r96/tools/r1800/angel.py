"""R1800 거짓천국 근위천사 — 2D 원화(r1394/14) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소, 바닥 = 원화 484 줄.
얼굴 없는 흰 가면의 두건 천사. 세운 깃, 손으로 된 깃털의 날개, 겹겹이 늘어진 긴 옷, 긴 창. 옷과 날개는 원화를 그대로 비춰 입힌다."""
from lib import *
from swt import SW,F as AF,S as AS,B as AB
from proj import View,orth,fit
rs=np.random.RandomState(1800);R=Rig();M=Model();A_=R.add;SX={'R':-1,'L':1};MR=lambda p,s:np.asarray(p,float)*V(SX[s],1,1)
f1=lambda t,*k:np.interp(t,np.linspace(0,1,len(k)),k)
_tube=tube
def tube(M,C,r,W,*a,**k):return _tube(M,C,r,W if callable(W) else (lambda t,W=W:W),*a,**k)
# ================= 원화 투영 =================
VS,VF,VB=View(AS,-78,4,1),View(AF,0,4),View(AB,180,6);WF,WB=View(AF,0,4,2),View(AB,180,6,2);VW={'S':VS,'F':VF,'B':VB,'WF':WF,'WB':WB};PX={'S':(200.,264.,200.,484.),'F':(200.,257.,200.,484.),'B':(200.,261.,200.,484.)};PX.update(WF=PX['F'],WB=PX['B'])
VS.lay('robe',[[(250,214),(268,212),(284,222),(290,250),(300,262),(306,300),(304,330),(302,380),(302,430),(300,452),(262,462),(216,460),(206,446),(206,392),(214,340),(218,300),(232,268),(240,236)]],[[(276,230),(300,240),(302,262),(318,258),(318,282),(290,284),(276,256)],[(225,160),(262,190),(294,224),(290,242),(262,220),(243,214),(225,262),(215,262)]],soft=10,patch=(16,52))
VF.lay('robe',[[(228,214),(256,222),(286,214),(300,242),(314,300),(318,340),(318,390),(312,425),(300,440),(296,452),(216,452),(200,436),(186,400),(182,350),(182,300),(196,262),(206,226)]],[[(196,140),(211,140),(210,480),(197,480)],[(193,258),(212,258),(212,282),(193,282)],[(246,232),(262,232),(282,250),(276,262),(262,256),(244,242)],[(200,165),(310,165),(306,205),(284,222),(268,238),(250,238),(236,228),(212,206)],[(196,180),(228,196),(225,226),(212,250),(204,292),(176,292)]],soft=10,patch=(14,40))
VB.lay('robe',[[(230,226),(262,236),(292,226),(300,250),(328,280),(328,330),(308,340),(310,380),(308,430),(302,452),(216,456),(206,430),(206,395),(212,340),(206,300),(214,250)]],[[(200,190),(240,215),(244,262),(226,304),(210,358),(166,350),(166,220)],[(270,204),(290,205),(322,280),(306,360),(280,340),(262,280),(260,240)],[(311,140),(330,140),(330,470),(313,470)],[(300,236),(332,236),(332,278),(298,272)],[(225,180),(300,180),(290,222),(262,238),(236,224)]],soft=10,patch=(0,108))
for q,n in ((VS,[[(240,205),(225,174),(196,190),(172,240),(164,290),(176,330),(190,364),(200,350),(208,318),(226,290),(232,250)]]),(WF,[[(296,205),(310,178),(330,190),(352,230),(364,275),(358,300),(346,330),(334,330),(322,300),(312,260),(304,235)]]),(WB,[[(236,236),(230,208),(214,196),(196,208),(178,262),(174,300),(184,326),(198,340),(206,310),(224,290),(238,262)]])):q.lay('wing',n,soft=8)
VF.lay('collar',[[(218,172),(236,172),(246,190),(256,216),(262,226),(270,214),(282,190),(290,172),(293,182),(284,196),(296,204),(292,212),(266,230),(258,232),(224,208),(230,198),(220,182)]],[[(250,221),(270,221),(272,234),(250,234)]],soft=8)
VS.lay('collar',[[(233,172),(245,174),(262,198),(284,220),(282,232),(262,214),(240,206),(246,196)]],soft=8)
VB.lay('collar',[[(230,192),(245,194),(262,202),(280,196),(296,192),(290,206),(284,222),(262,236),(240,220),(236,206)]],soft=8)
VS.lay('hood',[[(243,176),(250,155),(266,148),(284,152),(296,162),(296,170),(282,170),(276,184),(276,196),(284,206),(284,222),(262,196)]],[[(277,168),(294,166),(294,190),(287,200),(277,192)]],soft=6)
VF.lay('hood',[[(230,204),(236,172),(248,150),(258,146),(268,152),(276,172),(284,204),(262,224),(252,224)]],[[(258,157),(274,169),(275,189),(259,203),(243,189),(243,169)]],soft=6)
VB.lay('hood',[[(236,194),(246,170),(262,160),(276,170),(288,194),(262,203)]],soft=6)
def pj(name,g=1.,ao=.42,top=.35,pw=3.,vs=None,fn=None,tint=(1,1,1),bias={},p=None):
    p=p or M.parts[-1];q=dict(PX);p['paint']=orth(p,VW,name,{k:v for k,v in q.items() if name in VW[k].L and (vs is None or k in vs)},g=g,ao=ao,top=top,pw=pw,fn=fn,tint=tint,bias=bias)
# ================= 뼈대 =================
A_('root',V(0,0,0),V(0,.1,0));A_('hips',V(0,.80,-.03),V(0,.90,-.03),'root');A_('spine',V(0,.94,-.03),V(0,1.06,-.02),'hips');A_('chest',V(0,1.10,-.02),V(0,1.28,0),'spine');A_('head',V(0,1.36,.0),V(0,1.55,.04),'chest')
AR={'R':(V(-.200,1.235,.0),V(-.295,1.005,-.05),V(-.268,1.065,.170)),'L':(V(.200,1.235,.0),V(.300,1.010,.045),V(.125,1.165,.190))};LG=(V(.095,.77,-.03),V(.125,.44,.03),V(.135,.105,-.055),V(.165,.0,.115))
for s in 'RL':
    a,e,w=AR[s];A_('arm'+s,a,e,'chest');A_('fore'+s,e,w,'arm'+s);A_('hand'+s,w,w+nz(w-e)*.09,'fore'+s)
    h,k,c,t=[MR(p,s) for p in LG];A_('th'+s,h,k,'hips');A_('si'+s,k,c,'th'+s);A_('ft'+s,c,t,'si'+s)
GR=V(-.268,1.07,.235);A_('sp',GR,GR+Y*.3,'handR')
for s in 'RL':A_('w0'+s,MR(V(.10,1.28,-.12),s),MR(V(.27,1.22,-.24),s),'chest');A_('w1'+s,MR(V(.27,1.12,-.25),s),MR(V(.40,.80,-.36),s),'w0'+s)
A_('skF',V(0,.78,.10),V(0,.35,.16),'hips');A_('skB',V(0,.78,-.16),V(0,.35,-.24),'hips')
for s in 'RL':A_('sl'+s,(AR[s][1]+AR[s][2])/2-Y*.03,(AR[s][1]+AR[s][2])/2-Y*.30,'fore'+s)
# ================= 옷 =================
RG=np.array([[1.37,.075,.080,.015],[1.32,.120,.110,.0],[1.26,.190,.135,-.010],[1.18,.225,.155,-.010],[1.06,.232,.178,-.015],[.94,.232,.190,-.020],[.80,.245,.205,-.025],[.64,.262,.222,-.032],[.46,.272,.236,-.038],[.32,.268,.238,-.035],[.20,.252,.228,-.030],[.10,.236,.215,-.022]])
from scipy.interpolate import PchipInterpolator as PC
_q=[PC(-RG[:,0],RG[:,k]) for k in (1,2,3)];ring=lambda y:[float(q(-np.clip(y,.10,1.37))) for q in _q]
def wrobe(p,sk=.30):
    """허리 아래는 두 다리를 따라가되 가운데로 갈수록 반씩 섞이고, 앞뒤 자락 뼈가 늦게 따라온다"""
    y=p[1]
    if y>.80:return ramp(y,[(.80,'hips'),(.92,'hips'),(1.02,'spine'),(1.14,'chest')])
    k=float(smooth((.80-y)/.34));l=float(smooth(p[0]/.42+.5));d=float(smooth((.50-y)/.34));fz=float(smooth(p[2]/.36+.55));o={'hips':1-k}
    for s,w in (('L',l),('R',1-l)):o['th'+s]=k*(1-sk)*w*(1-.62*d);o['si'+s]=k*(1-sk)*w*.62*d
    o['skF']=k*sk*fz;o['skB']=k*sk*(1-fz);return o
def folds(a,y):return (.030*np.sin(9*a+2.4*y)+.018*np.sin(17*a-3*y+1))*np.clip((1.0-y)/.7,0,1)
ys=np.array([1.37,1.33,1.28,1.22,1.14,1.05,.96,.86,.76,.66,.56,.46,.36,.27,.19,.12]);nu=44;th=np.linspace(-np.pi,np.pi,nu+1);P=np.zeros((len(ys),nu+1,3));O=np.zeros_like(P);J=np.random.RandomState(3).rand(nu+1);J[-1]=J[0]
for i,y in enumerate(ys):
    a,b,z=ring(y);k=1+folds(th,y);yy=np.full(nu+1,y)-(.030*J+.022*np.sin(5*th+1))*(i==len(ys)-1)+.0;P[i]=np.stack([np.sin(th)*a*k,yy,z+np.cos(th)*b*k],-1);O[i]=np.stack([np.sin(th),0*th+.15,np.cos(th)],-1)
P[:,-1]=P[:,0];M.add(P,lambda p,i,j:wrobe(p),Paint('leg1'),O,True,1.35,'robe');pj('robe',1.12)
P2=np.stack([P[-1],P[-1]*V(.90,1,.90)+Y*.05,P[-1]*V(.7,1,.7)+Y*.20]);M.add(P2,lambda p,i,j:wrobe(p),Paint('rob',gain=.42,ao=.3),-O[:3],True,.4,'robein')
# 겉옷 두 겹: 어깨에서 비스듬히 흘러 허벅지까지, 아래는 톱니처럼 해짐
def cloak(y0,y1,off,a0,a1,slope,seed,nv,g,wsk=.35,amp=.05):
    nu=40;q=np.random.RandomState(seed);th=np.linspace(a0,a1,nu+1);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);t_=amp*(.6*q.rand(nu+1)+.5*np.abs(np.sin(4.5*th+seed)))
    for i in range(nv):
        v=i/(nv-1)
        for j,a in enumerate(th):
            e=min(1,min(j,nu-j)/3);yb=y1+slope*math.sin(a)-t_[j];y=y0+(yb-y0)*v;A,B_,z=ring(y);k=1+float(folds(a+.2*seed,y))*.9;o=(off*(.35+.65*v**.6)+.010*math.sin(7*a+seed)*v)*(.35+.65*e);P[i,j]=V(math.sin(a)*(A*k+o),y,z+math.cos(a)*(B_*k+o));O[i,j]=V(math.sin(a),.15,math.cos(a))
    M.add(P,lambda p,i,j:wrobe(p,wsk),Paint('leg1'),O,False,1.3,'robe');pj('robe',g);M.add(P-O*.008,lambda p,i,j:wrobe(p,wsk),Paint('rob',gain=.45,ao=.3),-O,False,.35,'robein')
pi=math.pi
cloak(1.31,.42,.050,.55,2*pi-.50,.07,1,13,1.16)
cloak(1.32,.86,.075,.30,2*pi-.30,-.05,2,8,1.22,amp=.035)
# ================= 깃: 세워서 뒤로 벌어진 뼈빛 깃 =================
nu=28;th=np.linspace(-2.72,2.72,nu+1);P=np.zeros((5,nu+1,3));O=np.zeros_like(P)     # 각 0 = 뒤
for i in range(5):
    v=i/4
    for j,a in enumerate(th):
        s=abs(a)/2.72;bx=.110+.050*v+.075*math.sin(min(1,s*1.05)*pi)*v**.8;bz=.105+.060*v;up=(.235*(1-.10*math.cos(a*2.3))*(1-s**5));y0=1.300-.20*s**2.2;x=math.sin(a)*bx*(1-.62*s**7);z=-math.cos(a)*bz*(1. if s<.6 else 1.)-.005+.06*s**3;P[i,j]=V(x,y0+up*v,z-.03*v*(1-s));O[i,j]=nz(V(math.sin(a),.15,-math.cos(a)))
def colp(g):
    def f(o,H,W,hm,wm,r):
        c=SW['collar'].astype(np.float32);u=np.abs(((np.arange(W)+.5)/W*5)%2-1);v=(np.arange(H)+.5)/H;q=cv2.remap(cv2.GaussianBlur(c,(0,0),1.5),np.tile((.3+.5*u*c.shape[1])[None],(H,1)).astype(np.float32),np.tile((v*.8*(c.shape[0]-1))[:,None],(1,W)).astype(np.float32),cv2.INTER_LINEAR)
        q=q*.35+np.array([172,163,146],np.float32)*.65;e=np.exp(-(((1-v)*hm)/.012)**2)[:,None,None];d=np.exp(-(((1-v)*hm-.024)/.010)**2)[:,None,None];return (q*(1-.25*d)+(np.array([214,206,190],np.float32)-q)*e*.8)*g
    return Paint('leg1',fn=f,grain=.05,ao=.6,top=.5)
cw=lambda p,i,j:ramp(p[1],[(1.20,'chest'),(1.40,'chest')]);M.add(P,cw,Paint('leg1'),O,False,1.5,'collar');pj('collar',1.12,ao=.3);M.add(P-O*.012,cw,Paint('leg1'),-O,False,1.2,'collar');pj('collar',.80,ao=.4)
# 깃 앞섶: 가슴에서 여며지는 두 자락과 매듭
for s in (-1,1):
    C=cat([V(s*.165,1.350,.070),V(s*.128,1.285,.150),V(s*.066,1.225,.186),V(s*.010,1.190,.196)],np.linspace(0,3,8));N=nz(cat([V(s*.8,.4,.6),V(s*.6,.4,.9),V(s*.3,.4,1),V(0,.4,1)],np.linspace(0,3,8)));T=nz(np.gradient(C,axis=0));Xd=nz(np.cross(T,N));w=f1(np.linspace(0,1,8),.050,.052,.038,.012)
    sheet(M,C,Xd,N,w,w,{'chest':1.},Paint('leg1'),nc=4,bulge=.16,tag='collar',dens=1.5);pj('collar',1.12,ao=.3)
def brass(o,H,W,hm,wm,r):
    v=(np.arange(H)+.5)/H;u=(np.arange(W)+.5)/W;k=(.55+.6*np.abs(np.sin(u*pi*6))[None]*np.abs(np.sin(v*pi*4))[:,None])[...,None];return np.array([128,104,78],np.float32)*k
loft(M,[(V(0,1.200,.190),.010,.010,X,Y),(V(0,1.200,.208),.036,.036,X,Y),(V(0,1.200,.222),.030,.030,X,Y),(V(0,1.200,.228),.004,.004,X,Y)],{'chest':1.},Paint('leg1',fn=brass,ao=.3,top=.4),nu=12,nv=7,tag='knot',dens=1.8)
# ================= 두건과 가면 =================
HC=V(0,1.500,.030);fa=nz(V(0,-.10,1.));fu=nz(np.cross(fa,X));fu=fu if fu[1]>0 else -fu;nu=32;th=np.linspace(-pi,pi,nu+1)
def along(name,rep=1.,gain=1.,ao=.45,top=.5,mirror=0,vd=None,fl=0.,base=(70,64,60),con=0.):
    c0=SW[name].astype(np.float32)
    def f(o,H,W,hm,wm,r):
        v=(np.arange(H)+.5)/H*rep;v=1-np.abs((v%2)-1) if rep!=1 else v;u=(np.arange(W)+.5)/W;u=1-np.abs(((u*mirror)%2)-1) if mirror else u;q=cv2.remap(c0,np.tile((u*(c0.shape[1]-1))[None],(H,1)).astype(np.float32),np.tile((v*(c0.shape[0]-1))[:,None],(1,W)).astype(np.float32),cv2.INTER_LINEAR);q=q*(1-fl)+np.array(base,np.float32)*fl
        if con:l=q@np.array([.3,.59,.11],np.float32);b=cv2.GaussianBlur(l,(0,0),max(4,H/8));q=q*(1+con*np.clip((l-b)/30,-1,1))[...,None]
        return q*(1 if vd is None else f1((np.arange(H)+.5)/H,*vd)[:,None,None])
    return Paint('leg1',fn=f,grain=0,ao=ao,top=top,gain=gain)
sv=np.r_[0,.05,.14,.28,.44,.60,.78,.985];P=np.zeros((len(sv),nu+1,3));O=np.zeros_like(P)
for i,s in enumerate(sv):
    al=math.radians(66)+(pi-math.radians(66))*s
    for j,a in enumerate(th):   # 각 0 = 위
        up=max(0,math.cos(a));d=fa*math.cos(al)+(X*math.sin(a)+fu*math.cos(a))*math.sin(al);k=1+.05*math.exp(-(s/.08)**2)-.03*abs(math.sin(3.5*a+.6))*math.sin(pi*s);q=HC+d*V(.118,.172,.150)*k+fa*(.050*up**2*math.exp(-(s/.20)**2))+fu*.028*up**6*math.exp(-(s/.30)**2)
        dn=max(0,-math.cos(a));q=q-fu*.055*dn*(1-.4*s)-fa*.012*dn;P[i,j]=q;O[i,j]=d
P[:,-1]=P[:,0];M.add(P,{'head':1.},Paint('leg1'),O,True,1.6,'hood');pj('hood',1.18,ao=.4)
q=P[0];M.add(np.stack([q,HC+(q-HC)*.90+fa*.002,HC+(q-HC)*.80-fa*.045]),{'head':1.},along('rob',.4,.36,ao=.3,mirror=4),np.tile(fa,(3,nu+1,1)),True,1.,'hood')
# 목: 두건 아래로 이어지는 천
loft(M,[(V(0,1.45,.030),.092,.085,X,Z),(V(0,1.38,.030),.088,.088,X,Z),(V(0,1.30,.020),.110,.105,X,Z)],lambda t:ramp(t,[(.2,'head'),(.7,'chest')]),along('rob',.5,.9,mirror=4),nu=18,nv=6,tag='neck')
def mask(o,H,W,hm,wm,r):
    v=(np.arange(H)+.5)/H;a=((np.arange(W)+.5)/W*2-1)*pi;x=np.sin(a)[None]*v[:,None];y=np.cos(a)[None]*v[:,None];k=1.02+.05*y-.10*np.clip(v[:,None]-.62,0,1)**1.2*3-.10*np.clip(x,0,1);c=np.array([232,226,214],np.float32)*k[...,None]
    n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),2.2);n/=n.std()+1e-6;return c*(1+.018*n)[...,None]
kv=np.linspace(0,1,7);P=np.zeros((7,nu+1,3));FC=HC+fa*.016-fu*.028
for i,k in enumerate(kv):
    al=k*pi*.5;s,c=np.sin(th),np.cos(th);P[i]=FC+fa*(.082*math.cos(al))+(np.outer(s*(1-.20*np.clip(-c,0,1)**1.5),X)*.073+np.outer(c,fu)*np.where(c<0,.118,.100)[:,None])*math.sin(al)
P[:,-1]=P[:,0];M.add(P,{'head':1.},Paint('leg1',fn=mask,grain=0,ao=.45,top=.25),P-FC+fa*.02,True,2.,'face')
# ================= 소매와 손 =================
for s in 'RL':
    a,e,w=AR[s];up=nz(V(SX[s]*.6,.3,.5));W0=lambda t,s=s:ramp(t,[(.08,'chest'),(.24,'arm'+s),(.44,'arm'+s),(.60,'fore'+s)]);d=nz(w-e)
    tube(M,[a+V(-SX[s]*.03,.035,0),a*.55+e*.45,e-d*.01,e*.45+w*.55,w-d*.012],[.082,.092,.088,.074,.060],W0,along('sleeve',1.,1.24,mirror=3,con=.25),nu=12,nv=15,up=up,tag='sleeve',dens=1.4)
    # 소매 끝에서 길게 늘어지는 자락
    m0,m1=e*.80+w*.20,w-d*.010;P=np.zeros((8,9,3));L=.33 if s=='R' else .36;ot=nz(np.cross(d,Y))*(-1 if s=='R' else 1);q=np.random.RandomState(20+SX[s]);tp=q.rand(9)
    for sg in (1,-1):
        for i in range(8):
            v=i/7
            for j in range(9):u=j/8;b=m0+(m1-m0)*u;P[i,j]=b-Y*(.030+L*v*(.62+.45*math.sin(pi*min(1,u*.75+.22))-.10*tp[j]*v))+ot*sg*(.040*(1-v)**.6+.006)+V(0,0,-.03*v)+d*(.012*math.sin(6*u+3*v))
        M.add(P.copy(),lambda p,i,j,s=s:ramp(i/7,[(.10,'fore'+s),(.65,'sl'+s)]),along('sleeveL' if sg*(1 if s=='L' else -1)>0 else 'sleeve',1.,1.15,ao=.4,mirror=2,con=.25),np.tile(ot*sg,(8,9,1)),False,1.1,'drape')
    H={'hand'+s:1.}
    if s=='R':   # 창을 쥔 주먹
        c=GR;tube(M,[w-d*.05,w+d*.015],[.030,.032],H,along('hand',1.,1.1,mirror=2),nu=8,nv=4,tag='hand')
        loft(M,[(c+V(-.012,.048,-.034),.018,.016,X,Z),(c+V(-.014,.034,-.034),.032,.026,X,Z),(c+V(-.014,-.030,-.036),.032,.026,X,Z),(c+V(-.012,-.048,-.034),.018,.016,X,Z)],H,along('hand',1.,1.05,mirror=2),nu=10,nv=6,tag='hand',dens=1.7)
        for k in range(4):
            y=.036-.024*k;q=[c+V(math.sin(a)*r_,y-.004*i,math.cos(a)*r_) for i,(a,r_) in enumerate(((-2.35,.040),(-1.35,.036),(-.45,.036),(.45,.034),(1.35,.031)))];tube(M,q,[.0125,.0135,.0135,.0120,.0085],H,along('hand',1.,1.18-.04*k,mirror=2),nu=7,nv=9,tag='hand',tip=1.,dens=1.6)
        tube(M,[c+V(.034,.018,-.020),c+V(.040,.040,.012),c+V(.018,.046,.040)],[.015,.014,.008],H,along('hand',1.,1.15,mirror=2),nu=6,nv=6,tag='hand',tip=1.,dens=1.5)
    else:        # 가슴에 얹은 손: 손등과 손가락 넷
        n=nz(V(.05,.25,1.));dr=nz(V(-.80,.48,.10));sd=nz(np.cross(n,dr));p0=w+d*.004
        loft(M,[(p0-dr*.030,.018,.022,sd,n),(p0+dr*.012,.017,.030,n,sd) if False else (p0+dr*.012,.031,.017,sd,n),(p0+dr*.055,.037,.016,sd,n),(p0+dr*.085,.035,.013,sd,n)],H,along('hand',1.,1.12,mirror=2),nu=10,nv=7,tag='hand',dens=1.7)
        for k in range(4):
            u=(k-1.5)/1.5;b=p0+dr*.080+sd*u*.027;tube(M,[b,b+nz(dr+sd*u*.10)*.036+n*.006,b+nz(dr+sd*u*.14)*(.074-.012*abs(u)-.006*(k==3))-n*.004],[.0115,.0105,.0065],H,along('hand',1.,1.16-.05*(k%2),mirror=2),nu=6,nv=6,tag='hand',tip=1.,dens=1.4)
        tube(M,[p0+dr*.02+sd*.030,p0+dr*.052+sd*.050,p0+dr*.080+sd*.058],[.013,.011,.007],H,along('hand',1.,1.1,mirror=2),nu=6,nv=5,tag='hand',tip=1.)
# ================= 창 =================
def rod(o,H,W,hm,wm,r):
    u=(np.arange(W)+.5)/W;n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=.8,sigmaY=9);n/=n.std()+1e-6;return np.array([112,86,66],np.float32)*(.60+.62*np.abs(np.sin(u*pi*2+.6)))[None,:,None]*(1+.10*n)[...,None]
SPP={'sp':1.};sx,sz=GR[0],GR[2];pt=lambda y:V(sx,y,sz);RP=Paint('leg1',fn=rod,grain=0,ao=.25,top=.3)
tube(M,[pt(.10),pt(.6),pt(1.1),pt(1.46)],[.0165]*4,SPP,RP,nu=7,nv=8,up=Z,tag='spear',dens=.9)
for y,r_,h in ((1.44,.030,.018),(1.395,.026,.030),(1.355,.030,.012),(.135,.027,.016),(.10,.023,.014)):loft(M,[(pt(y+h),.014,.014,X,Z),(pt(y+h*.5),r_,r_,X,Z),(pt(y-h*.5),r_,r_,X,Z),(pt(y-h),.014,.014,X,Z)],SPP,RP,nu=9,nv=6,tag='spear')
loft(M,[(pt(.09),.022,.022,X,Z),(pt(.04),.003,.003,X,Z)],SPP,RP,nu=7,nv=3,tag='spear')
def blade(o,H,W,hm,wm,r):
    u=(np.arange(W)+.5)/W;k=np.abs(((u*4)%1)*2-1);n=stone(H,W,r);return np.array([112,92,76],np.float32)*(.72+.75*k**3)[None,:,None]*n[...,None]
def stone(H,W,r):n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),2.);n/=n.std()+1e-6;return 1+.08*n
P=np.zeros((7,9,3));O=np.zeros_like(P);pr=[(1.735,.003),(1.66,.022),(1.59,.044),(1.545,.056),(1.525,.034),(1.49,.018),(1.45,.016)]
for i,(y,w_) in enumerate(pr):
    for j in range(9):a=j/8*2*pi;c_,s_=math.cos(a),math.sin(a);dd=1/(abs(c_)+abs(s_));P[i,j]=pt(y)+V(s_*dd*max(.012*(w_>.01),w_*.36),0,c_*dd*w_);O[i,j]=V(s_,0,c_)
M.add(P,SPP,Paint('leg1',fn=blade,grain=0,ao=.2,top=.4),O,True,1.8,'spear')
# ================= 날개: 손으로 된 깃털 =================
def wq(u,v):
    """u 0 = 앞(몸 쪽) 가장자리, 1 = 뒤 바깥 가장자리 / v 0 = 어깨, 1 = 끝. 원화의 옆·앞 윤곽"""
    y=1.50-.02*u-.88*v if False else 0
    vy=[0,.12,.3,.5,.7,.85,1.];y=np.interp(v,vy,[1.50,1.42,1.27,1.09,.91,.76,.60])
    z0=np.interp(v,vy,[-.185,-.125,-.125,-.160,-.205,-.265,-.340]);z1=np.interp(v,vy,[-.215,-.330,-.445,-.485,-.460,-.420,-.365]);x0=np.interp(v,vy,[.215,.160,.185,.235,.285,.335,.385]);x1=np.interp(v,vy,[.265,.350,.455,.505,.500,.465,.420])
    return V(x0+(x1-x0)*u,y+.05*u*(1-v)*0,z0+(z1-z0)*u)
WN=nz(V(.70,.12,.62))                                             # 바깥(앞옆)으로 본 면
def ww(s):return lambda v:ramp(v,[(.06,'chest'),(.18,'w0'+s),(.42,'w0'+s),(.66,'w1'+s)])
def flip(P,s):return P*V(SX[s],1,1)
WP=[];tp=lambda g:WP.append((M.parts[-1],g))
for s in 'LR':
    nv,nu=13,18;P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);vs=np.linspace(0,.97,nv)
    for i,v in enumerate(vs):
        for j in range(nu+1):
            a=j/nu*2*pi;u=.5-.5*math.cos(a);h=math.sin(a)*(.060*math.sin(pi*min(1,(v*.80+.16)))**.7);P[i,j]=wq(u,v)+WN*h*(abs(math.sin(a))**.0);O[i,j]=WN*math.sin(a)*1.+nz(wq(1,v)-wq(0,v)+1e-6)*-math.cos(a)*.3
    M.add(flip(P,s),[[ww(s)(v)]*(nu+1) for v in vs],Paint('leg1'),flip(O,s),True,1.25,'wing');tp(1.06)
    # 손 깃털: 겹겹이 아래를 향한 손. 손등 하나에 손가락 셋
    k=0
    for (v0,n,ln,off) in ((.10,3,.19,.050),(.26,4,.20,.054),(.42,4,.21,.050),(.57,3,.21,.044),(.71,2,.20,.032),(.86,2,.17,.018)):
        for i in range(n):
            u=(i+.5+(.25 if n==4 else 0)*0)/n;u=.12+.74*u;k+=1;q=np.random.RandomState(k*7);p=wq(u,v0+.02*q.rand());dn=nz(wq(u,min(1,v0+.16))-wq(u,v0)+V(.06*(u-.4),0,-.12*(u-.3)));e_=1. if 0<i<n-1 else .72
            if 0<i<n-1:continue        # 안쪽은 원화의 손 그림이 그대로 보이게 두고, 가장자리만 진짜 손이 튀어나온다
            for sd,g in ((1,1.16),(-1,1.02)):
                b=p+WN*off*sd*e_;n_=nz(WN*sd+dn*-.10);x_=nz(np.cross(dn,n_));L=ln*(.92+.2*q.rand());wd=.043+.007*q.rand();W=ww(s)(v0+.06)
                C=np.array([b-dn*.01-n_*.010,b+dn*L*.20+n_*.012,b+dn*L*.42+n_*.018,b+dn*L*.55+n_*.014]);sheet(M,flip(C,s),flip(x_,s),flip(np.tile(n_,(4,1)),s),np.array([.62,.95,1.0,.82])*wd,np.array([.62,.95,1.0,.82])*wd,W,Paint('leg1'),nc=4,bulge=.24,tag='plume',dens=1.2);tp(g)
                for f in range(4):
                    uu=(f-1.5)*.46;c0=b+dn*L*.50+x_*uu*wd*1.1+n_*.012;d2=nz(dn+x_*uu*.22);l2=L*(.56-.16*abs(uu));C=np.array([c0,c0+d2*l2*.5+n_*.010,c0+d2*l2]);w_=np.array([.23,.21,.07])*wd;sheet(M,flip(C,s),flip(x_,s),flip(np.tile(n_,(3,1)),s),w_,w_,W,Paint('leg1'),nc=2,bulge=.30,tag='plume',dens=1.2);tp(g*(1.10-.14*(f%2)))
    # 날개 앞 윗변: 도톰한 팔 같은 테
    C=[wq(.0,.36),wq(.0,.18)+WN*.02,wq(.12,.03)+V(0,.012,0),wq(.75,.06)+V(0,.02,0),wq(1.,.24),wq(1.,.42)];tube(M,[flip(c,s) for c in C],[.018,.036,.044,.042,.034,.014],lambda t,s=s:ramp(t,[(.02,'w0'+s),(.98,'w0'+s)]),Paint('leg1'),nu=8,nv=16,tag='wing',up=WN*V(SX[s],1,1),dens=1.1);tp(1.10)
_v={k:VW[k] for k in ('S','WF','WB')};_T=fit([p for p,g in WP],_v,'wing',.5)
for p,g in WP:p['paint']=orth(p,_v,'wing',_T,g=g,ao=.35,top=.35,pw=4.,fn=lambda c,q,n,H,W:np.clip((c-134)*1.36+126,18,250))
# ================= 다리와 구두 =================
for s in 'RL':
    h,k,c,t=[MR(p,s) for p in LG];f=nz((t-c)*V(1,0,1));l=np.cross(Y,f);g=V(c[0],0,c[2]);F={'ft'+s:1.}
    tube(M,[h,h*.5+k*.5,k,k*.5+c*.5,c+Y*.03],[.085,.080,.068,.060,.052],lambda v,s=s:ramp(v,[(.04,'hips'),(.18,'th'+s),(.40,'th'+s),(.58,'si'+s),(.92,'si'+s),(1.,'ft'+s)]),along('rob',1.,.75,mirror=3),nu=9,nv=11,tag='leg',up=Z)
    loft(M,[(c*.70+k*.30,.060,.062,l,f),(c*.86+k*.14,.062,.066,l,f),(c+V(0,.030,0),.057,.064,l,f),(c+V(0,-.015,0)+f*.004,.058,.072,l,f),(g+Y*.050+f*.012,.060,.082,l,f),(g+Y*.016+f*.018,.062,.088,l,f)],lambda v,s=s:ramp(v,[(.35,'si'+s),(.55,'ft'+s)]),along('shoe',2.,1.35,ao=.42,mirror=4),nu=13,nv=11,tag='boot',dens=1.2)
    toe=[(-.02,.046,.060,.060),(.05,.050,.060,.058),(.11,.044,.063,.050),(.155,.036,.062,.042),(.190,.030,.050,.032),(.208,.025,.028,.018),(.214,.022,.004,.004)]
    loft(M,[(g+f*z+Y*(y+.012),w_,hh,l,Y) for z,y,w_,hh in toe],F,along('shoe',1.,1.45,ao=.40,mirror=4),nu=11,nv=13,tag='boot',dens=1.4)
    q=np.linspace(0,2*pi,17);P=np.zeros((5,17,3))
    for i,(y,k_) in enumerate(((.028,.94),(.028,1.),(.0,1.),(.0,.9),(.0,.02))):
        for j,a in enumerate(q):x,z=math.sin(a),math.cos(a);P[i,j]=g+l*(np.sign(x)*abs(x)**.75*.068*k_)+f*(.066+np.sign(z)*abs(z)**.8*.152*k_)+Y*y
    P[:,-1]=P[:,0];M.add(P,F,along('boot',4.,.55,ao=.3),P-(g+f*.07+Y*.014),True,.9,'sole')
if __name__=='__main__':print(M.tris(),len(M.parts))
