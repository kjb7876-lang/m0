"""R1809 수렁 주문사 — 2D 원화(R1395 051) 그대로의 입체. 앞 +Z, 지팡이 꼭대기 약 1.88m, 두건 약 1.60m, 옷자락 끝은 바닥에서 약 .2m 떠 있다"""
import os,sys;sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../r1806'))   # 조각·물감·굽기 도구는 r1806 것을 같이 쓴다
from lib import *
from sw import SW
D_=math.radians
def lerp(a,b,t):return a*(1-t)+b*t
R=Rig();M=Model()
SH=V(-.145,0,.075)   # 지팡이를 몸 앞·바깥으로 뺀 만큼(옆에서도 보이게)
HR,HL=V(-.235,1.150,.135)+SH,V(.350,1.175,.385)      # 지팡이 쥔 손, 박 든 손
SR,ER,WR=V(-.175,1.235,.035),V(-.312,1.055,.045),V(-.262,1.130,.085)+SH*.92
SL,EL,WL_=V(.215,1.235,.050),V(.320,1.070,.130),V(.340,1.130,.310)
R.add('root',V(0,0,0),V(0,.1,0));R.add('body',V(0,.95,-.02),V(0,1.12,.01),'root');R.add('chest',V(.01,1.13,.015),V(.02,1.32,.05),'body');R.add('head',V(.03,1.31,.05),V(.03,1.58,.10),'chest')
R.add('armR',SR,ER,'chest');R.add('foreR',ER,WR,'armR');R.add('handR',WR,HR,'foreR');R.add('staff',HR,(V(-.245,1.50,.10)+SH),'handR')
R.add('armL',SL,EL,'chest');R.add('foreL',EL,WL_,'armL');R.add('handL',WL_,HL,'foreL');R.add('gourd',V(.355,1.215,.395),V(.355,1.36,.40),'handL')
for s,a,b in (('R',ER,WR),('L',EL,WL_)):
    m=lerp(a,b,.55)-V(0,.05,0);R.add('sl'+s+'0',m,m-V(0,.17,0),'fore'+s);R.add('sl'+s+'1',m-V(0,.17,0),m-V(0,.38,0),'sl'+s+'0')
# ---------- 옷자락 겉면: 각 a(0=앞), v 0 허리 → 1 맨 끝 ----------
def robe(a,v,off=0.):
    v_=max(0,v);sx=np.interp(v_,[0,.18,.40,.62,.82,1,1.2],[.165,.205,.228,.185,.112,.045,.02]);sz=np.interp(v_,[0,.18,.40,.62,.82,1,1.2],[.135,.170,.200,.170,.108,.048,.02])
    cz=.015-.02*v_-.30*v_**1.9;y=1.13-.90*v;s,c=math.sin(a),math.cos(a);bk=max(0,-c)
    return V(.012+s*(sx+off),y+.10*v_*bk*v_,cz+c*(sz+off)-.13*bk*v_**1.5)
NC=8
for i in range(NC):
    a=i*2*math.pi/NC;p=[robe(a,v) for v in (.06,.38,.66,1.0)]
    for k in range(3):R.add(f'rb{i}{k}',p[k],p[k+1],'body' if k==0 else f'rb{i}{k-1}')
def Wr(a,v):
    t=(a/(2*math.pi)*NC)%NC;i=int(t);f=float(smooth(t-i));o=[]
    for w,j in ((1-f,i%NC),(f,(i+1)%NC)):o.append((w,ramp(v,[(.0,'body'),(.16,f'rb{j}0'),(.30,f'rb{j}0'),(.46,f'rb{j}1'),(.58,f'rb{j}1'),(.74,f'rb{j}2')])))
    return mix(*o)
# ================= 물감 =================
TAUPE=(178,152,128);MOSS=(150,146,52)
def torn(edge=TAUPE,k=.8,tip=None,w=.011):
    """해진 천: 아래·옆 가장자리의 밝은 올, 그 위 어두운 골, 끝은 이끼 물"""
    def f(o,H,W,hm,wm,r):
        yy=((H-1-np.arange(H)+.5)/H*hm)[:,None];xx=(np.minimum(np.arange(W)+.5,W-np.arange(W)-.5)/W*wm)[None];n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=1.,sigmaY=3.);n/=n.std()+1e-6
        d=np.minimum(yy,xx*1.6+.006)*(1+.35*n);m=np.exp(-(d/w)**2)[...,None]*k;dk=np.exp(-((d-w*2.6)/(w*1.1))**2)[...,None]
        if tip is not None:
            q=np.clip(1.15-yy/(hm*.42)+.15*n,0,1)[...,None]*.62;l=(o@np.array([.3,.59,.11]))[...,None];o=o*(1-q)+np.array(tip,np.float32)*(np.maximum(l,0)/max(20,np.median(l)))**.7*q
        o=o*(1-.42*dk);return o*(1-m)+np.array(edge,np.float32)*(.86+.12*n[...,None])*m
    return f
def fold(o,H,W,hm,wm,r):
    """세로 주름: 굵은 골 몇 줄"""
    x=(np.arange(W)+.5)/W*wm;k=np.zeros(W,np.float32)
    for f_,a in ((52,.62),(117,.22)):k+=a*np.sin(x*f_+r.rand()*6.3)
    k=np.sign(k)*np.abs(k)**.8;yy=np.arange(H)/H;q=(1+np.where(k>0,.36,.56)[None]*k[None]*(.55+.45*yy[:,None]))[...,None];return o*q*np.where(q>1,np.array([1.03,1.0,.94],np.float32),np.array([1.0,1.0,.90],np.float32))
def seq(*f):
    def g(o,*a):
        for q in f:o=q(o.astype(np.float32).copy(),*a)
        return o
    return g
CL=['cl4','cl6','cl4','cl6','cl2']
P_cl=lambda g=1.,tip=None,k=.92,edge=TAUPE:Paint(CL,len_=.42,wid=.17,grain=.045,line=.07,gain=g*1.08,sat=.79,tint=(.97,1.02,.94),fn=seq(fold,torn(edge,k,tip,.015)))
P_dark=lambda g=1.:Paint('dark',len_=.25,wid=.12,grain=.08,line=.2,gain=g)
P_moss=lambda g=1.:Paint(['moss1','moss3'],len_=.34,wid=.09,grain=.05,line=.12,gain=g,sat=1.05)
P_wood=lambda g=1.,l=.30:Paint(['wood1','wood2','wood3'],len_=.24,wid=.07,around=1,grain=.06,line=l,gain=g)
P_bone=lambda g=1.:Paint('bone2',len_=.12,wid=.05,around=1,grain=.04,line=.12,gain=g*1.5,sat=.85)
def rag(surf,wf,a0,v0,v1,w,off,paint,sd,nu=9,nv=8,lean=0.,flare=.03,tag='rag',jag=.5,top=.8):
    """윗변에서 시작해 여러 갈래 뾰족한 끝으로 해지는 천 한 폭. w 는 각 너비"""
    r=np.random.RandomState(sd);u=np.linspace(-1,1,nu);u0=r.uniform(-.35,.35);L=1-.55*np.abs(u-u0)**1.1
    z=np.where((np.arange(nu)+r.randint(2))%2==0,0,-1.)*r.uniform(.10,.24,nu)*jag*2;L=np.clip(L+z,.25,1.05);P=np.zeros((nv,nu,3));O=np.zeros_like(P);Wl=[]
    for i,t in enumerate(np.linspace(0,1,nv)):
        row=[]
        for j in range(nu):
            v=v0+(v1-v0)*t*L[j];sh=(top+(1-top)*math.sin(min(1,t*2)*math.pi/2))*(1-.45*max(0,t-.45)/.55*(1 if L[j]<.8 else .7));a=a0+(u0*(1-sh)+u[j]*sh)*w*.5+lean*t*t
            b=.022*math.sin((u[j]*2.2+sd)*1.7)*(.3+t);p=surf(a,v,off+flare*t*t+b-.030*abs(u[j])**2);P[i,j]=p;c=surf(a,v,-.05);O[i,j]=p-c;row.append(wf(a,v))
        Wl.append(row)
    M.add(P,Wl,paint,O,False,1.,tag);return P
def strand(p,d,n,L,w,W,g=1.,nv=4,curl=.3,paint=None):
    """이끼 술 한 올"""
    d=nz(d);n=nz(n-d*(n@d));x=np.cross(d,n);t=np.linspace(0,1,nv);C=p+np.outer(t*L,d)-np.outer(curl*L*t**2,n);h=np.interp(t,[0,.35,.7,1],[.8,1.,.6,.04])*w*.5;return sheet(M,C,np.tile(x,(nv,1)),np.tile(n,(nv,1)),h,h,W,paint or P_moss(g),nc=2,bulge=0,tag='moss')
# ================= 몸통과 옷자락 =================
aa=np.linspace(-np.pi,np.pi,19);vv=np.linspace(-.02,.70,8);P=np.array([[robe(a,v,-.045-.05*max(0,v-.55)) for a in aa] for v in vv]);O=np.array([[V(math.sin(a),.1,math.cos(a)) for a in aa] for v in vv])
M.add(P,lambda p,i,j:Wr(aa[j],vv[i]),P_dark(.95),O,True,.6,'core')
rs=np.random.RandomState(1809)
def tier(n,v0,lo,hi,w,off,g,sd,ph=0.,tip=.5,flare=.03,only=None):
    for i in range(n):
        a=(i+ph+.25*(rs.rand()-.5))*2*math.pi/n
        if only and not only(a):continue
        b=max(0,-math.cos(a));rag(robe,Wr,a,v0+.05*rs.rand(),lo+(hi-lo)*rs.rand()+.06*b,w*2*math.pi/n*(.9+.25*rs.rand()),off,P_cl(g*(.9+.2*rs.rand()),MOSS if rs.rand()<tip else None),sd+i,lean=-.34*math.cos(a)+.06*rs.normal(),flare=flare+.05*b)
tier(6,.50,1.0,1.16,1.6,-.005,.80,100,.3,.8,.012)
tier(6,.30,.80,.98,1.6,.010,.92,120,.0,.5,.024)
tier(6,.12,.54,.74,1.6,.026,1.04,140,.5,.35,.055)
tier(6,-.02,.32,.50,1.6,.036,1.12,160,.15,.25,.065)
# 뒤로 흐르는 긴 술
for k in range(22):
    a=D_(rs.uniform(75,285));v=rs.uniform(.30,.80);p=robe(a,v,.022);o=nz(p-robe(a,v,-.05));strand(p,V(0,-1,-.45)+o*.35,o,rs.uniform(.12,.22),.026,Wr(a,v+.1),rs.uniform(.8,1.05),curl=-.12)
for k in range(12):
    a=D_(rs.uniform(-75,75));v=rs.uniform(.25,.85);p=robe(a,v,.024);o=nz(p-robe(a,v,-.05));strand(p,V(0,-1,-.1)+o*.15,o,rs.uniform(.08,.15),.022,Wr(a,v+.05),rs.uniform(.8,1.05),curl=.1)
# 가슴: 어두운 속옷, 어깨 덮개
TR=[(1.36,.075,.070,.045),(1.30,.135,.095,.040),(1.22,.180,.115,.030),(1.13,.165,.120,.018),(1.08,.170,.125,.012)]
loft(M,[(V(.015,y,z),a,b,X,Z) for y,a,b,z in TR],lambda t:ramp(np.interp(t*4,range(5),[q[0] for q in TR]),[(1.09,'body'),(1.18,'chest')]),P_dark(.42),nu=16,nv=8,tag='torso')
def cape(a,v,off=0.):
    s,c=math.sin(a),math.cos(a);y=1.375-.33*v;sx=np.interp(v,[0,.3,.6,1.,1.4],[.115,.215,.250,.262,.26]);sz=np.interp(v,[0,.3,.6,1.,1.4],[.100,.145,.165,.172,.17]);return V(.02+s*(sx+off),y-.02*abs(s)*v,.035-.03*v+c*(sz+off))
def Wc(a,v):
    s=math.sin(a);k=float(smooth((abs(s)-.55)/.4))*float(smooth((v-.25)/.5))*.75;return mix((1-k,{'chest':1.}),(k,{'armL' if s>0 else 'armR':1.}))
P=np.array([[cape(a,v,-.012) for a in np.linspace(D_(35),D_(325),19)] for v in np.linspace(0,.75,6)]);aq=np.linspace(D_(35),D_(325),19);vq=np.linspace(0,.75,6)
M.add(P,lambda p,i,j:Wc(aq[j],vq[i]),P_cl(.80,None,.3),np.array([[V(math.sin(a),.4,math.cos(a)) for a in aq] for v in vq]),False,.8,'capein')
for i,(a,v0,v1,w,off,g,t) in enumerate([(43,.24,1.15,54,.012,1.02,0),(-43,.24,1.10,54,.012,1.02,0),(88,.05,1.05,56,.006,1.02,1),(-88,.05,1.10,56,.006,1.02,1),(128,.05,1.25,54,.004,.98,0),(-128,.05,1.20,54,.004,.98,0),(172,.05,1.35,60,.006,.95,0),(70,.0,.62,46,.022,1.10,1),(-70,.0,.60,46,.022,1.10,1),(110,.0,.66,46,.022,1.06,0),(-110,.0,.66,46,.022,1.06,0),(150,.0,.72,46,.022,1.0,0),(-150,.0,.72,46,.022,1.0,0),(182,.0,.60,40,.030,1.02,0)]):
    rag(cape,Wc,D_(a),v0,v1,D_(w),off,P_cl(g,MOSS if t else None),300+i,flare=.02,tag='cape',nv=7)
# ================= 두건 =================
hx=.030;WH=lambda p,i=0,j=0:ramp(p[1],[(1.20,'chest'),(1.34,'head')])
#      윗점(y,z)     옆점(x,y,z)          아랫점(x,y,z)
HD=[((1.498,.262),(.140,1.345,.205),(.030,1.170,.150)),
    ((1.522,.272),(.156,1.350,.204),(.050,1.185,.142)),
    ((1.566,.212),(.178,1.352,.155),(.095,1.215,.105)),
    ((1.600,.130),(.188,1.350,.085),(.130,1.235,.060)),
    ((1.585,.035),(.180,1.345,.010),(.135,1.252,.000)),
    ((1.500,-.060),(.146,1.345,-.060),(.110,1.265,-.050)),
    ((1.420,-.115),(.085,1.335,-.095),(.060,1.280,-.085))]
def hoodp(k,th):
    """k 고리 번호(실수), th 0 꼭대기 → ±π 아래"""
    A=[cat(np.array([list(h[q]) for h in HD],float),np.array([k]))[0] for q in range(3)];t=abs(th);sg=1 if th>=0 else -1;(ty,tz),(sx,sy,sz),(lx,ly,lz)=A
    if t<=math.pi/2:c=math.cos(t);x=sx*math.sin(t)**1.12;y=sy+(ty-sy)*(c*.72+.28*(1-t/(math.pi/2)));z=sz+(tz-sz)*c
    else:f=float((t-math.pi/2)/(math.pi/2));x=lerp(sx,lx,f**1.1);y=lerp(sy,ly,f);z=lerp(sz,lz,f)
    return V(hx+sg*x,y,z)
nh=34;th=np.linspace(-np.pi*.98,np.pi*.98,nh+1);kk=np.linspace(0,6,13);P=np.array([[hoodp(k,t) for t in th] for k in kk]);rh=np.random.RandomState(4)
O=P-np.array([hx,1.37,.08])
HF=lambda t:(.62*np.abs(np.sin(t*4.1+.35))**.7+.38*np.abs(np.sin(t*6.7+1.2)))-.55   # 앞테에서 뒤로 흐르는 골: 볼록한 천과 좁은 골
_n=O/(np.linalg.norm(O,axis=2,keepdims=True)+1e-9);P=P+_n*(HF(th)[None,:]*np.interp(kk,[0,1,3,4.6,6],[.022,.026,.022,.018,.026])[:,None]*np.clip(1.25-np.abs(th)/np.pi,.3,1)[None])[...,None]
_z=(np.arange(nh+1)%2)*rh.uniform(.35,1.,nh+1);P[0]+=np.stack([0*_z,-.016*_z,.018*_z],1)*np.clip(1.6-np.abs(th),.35,1)[:,None]
def hoodfn(o,H,W,hm,wm,r):   # 앞테는 밝게 해지고, 정수리에서 앞으로 모이는 주름
    v=(np.arange(H)+.5)/H*hm;u=((np.arange(W)+.5)/W-.5)*2;n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),1.6);n/=n.std()+1e-6;d=v[:,None]*(1+.3*n);m=np.exp(-(d/.013)**2)[...,None]*.75;dk=np.exp(-((d-.034)/.012)**2)[...,None]
    md=np.median(o.reshape(-1,3),0);o=o*.6+md*.4;tt=u[None]*np.pi*.98+.10*np.sin(v[:,None]*11)+.05*n;hf=HF(tt);g=np.clip(.80+.62*hf,.42,1.22);fine=1+.10*np.sin(tt*31+v[:,None]*9+n);ms=np.clip(1-v[:,None]/.11+.35*n,0,1)*.45
    o=o*(g*fine)[...,None]*(1-.40*dk);l=(o@np.array([.3,.59,.11]))[...,None];o=o*(1-ms[...,None])+np.array([1.16,1.08,.50])*l*ms[...,None];return o*(1-m)+np.array([176,168,92.])*(.9+.14*n[...,None])*m
M.add(P,lambda p,i,j:WH(p),Paint(['hood2','hood3'],len_=.34,wid=.24,grain=.05,line=.10,gain=.89,sat=.78,tint=(.98,1.0,.96),fn=hoodfn),O,False,1.5,'hood')
# 두건 속: 테에서 안쪽 깊은 어둠으로
Q=np.array([[lerp(hoodp(.05,t),V(hx,1.375,.075)+(hoodp(0,t)-V(hx,1.36,.24))*V(.55,.55,.2),f)-V(0,0,.0) for t in th] for f in (0,.35,.7,1)]);cc=V(hx,1.375,.03);Q=np.concatenate([Q,np.tile(cc,(1,nh+1,1))]);
def blackin(o,H,W,hm,wm,r):v=(np.arange(H)+.5)/H;return o*np.interp(v,[0,.10,.28,1],[.55,.22,.06,.03])[:,None,None]
M.add(Q,lambda p,i,j:WH(p),Paint('dark',len_=.2,wid=.15,grain=.05,fn=blackin,ao=.3,top=0),cc+V(0,0,.25)-Q,False,.8,'hoodin')
for t in np.linspace(-1.25,1.25,9):    # 테에서 늘어진 술
    t+=.05*rh.normal();p=hoodp(.15,t);strand(p+V(0,.004,.004),V(-.12*math.sin(t),-1,-.12),V(math.sin(t)*.4,.0,1),rh.uniform(.055,.115),.013,WH(p),rh.uniform(.55,.8),curl=.05)
P_hr=Paint(['hood2','hood3'],len_=.34,wid=.24,grain=.05,line=.10,gain=.92,sat=.77,tint=(.98,1.0,.96),fn=torn((170,158,112),.8,None,.012))
for i,(k,t,w,L) in enumerate([(5.7,0,.17,.15),(5.6,.62,.16,.15),(5.6,-.62,.16,.15),(5.2,1.15,.15,.14),(5.2,-1.15,.15,.14),(4.2,1.45,.13,.13),(4.2,-1.45,.13,.13),(2.6,1.75,.11,.12),(2.6,-1.75,.11,.12)]):  # 두건 뒷자락
    c=hoodp(k,t);n=nz(c-V(hx,1.36,.06));C=np.array([c-n*.004+V(0,.03,0),c+n*.024-V(0,L*.5,0)+n*V(1,0,1)*.035,c+n*.024-V(0,L,0)+n*V(1,0,1)*.062]);xd=nz(np.cross(Y,n));C=cat(C,np.linspace(0,2,5));h=np.interp(np.linspace(0,1,5),[0,.5,1],[.9,1,.12])*w*.5;sheet(M,C,xd,n,h,h,lambda v:mix((1-v*.6,{'head':1.}),(v*.6,{'chest':1.})),P_hr,nc=5,bulge=.10,tag='hoodrag')
# ================= 팔과 소매 =================
def arm(s,S,E,Wp,q):
    a,f,h='arm'+s,'fore'+s,'hand'+s;W=lambda t:ramp(t,[(.0,'chest'),(.18,a),(.42,a),(.58,f),(1.,f)])
    c=[S+V(-.03*q,.0,0),lerp(S,E,.5)+V(.022*q,.012,0),E+V(.012*q,-.004,-.008),lerp(E,Wp,.55),lerp(E,Wp,.92)];tube(M,c,[.080,.092,.088,.082,.088],W,P_cl(.96,None,.3),nu=12,nv=11,tag='sleeve',flat=1.0)
    d=nz(Wp-E);x=nz(np.cross(Y,d));yv=np.cross(d,x)
    def slv(aa_,v,off=0.):   # 소매 밑으로 늘어지는 폭: aa_ 는 팔 둘레 각(π = 아래), v 는 아래로
        k=lerp(E,Wp,.50+.42*math.cos(aa_*0)-.42);o=x*math.sin(aa_)+yv*math.cos(aa_);b=min(1,max(0,v)*3);p=E+(Wp-E)*(.10+.88*(.5+.5*math.sin(aa_*1.)*0+.5*0))+0*k
        return p
    r=np.random.RandomState(77+(s=='L'));n=9
    for i in range(n):    # 팔 길이를 따라 앞뒤 두 겹의 해진 천을 아래로 늘어뜨린다
        t=.02+.94*(i/(n-1));sd=1 if i%2 else -1;p=lerp(E,Wp,t);L=(.24+.16*r.rand())*(1.15-.45*abs(t-.45));w=.120+.03*r.rand();o=x*sd
        nv=7;tt=np.linspace(0,1,nv);C=p+np.outer(np.interp(tt,[0,.3,1],[.060,.078,.050]),o)+np.outer(-np.interp(tt,[0,.12,1],[-.03,.03,L]),Y)+np.outer(tt**1.5*.03*r.normal(),d)+np.outer(-tt**2*.06,Z);h=np.interp(tt,[0,.25,.65,1],[.9,1.05,.6,.04])*w*.5
        nn=nz(o+V(0,.05,0));g=lambda v,s=s,f=f:ramp(v,[(.10,f),(.38,f'sl{s}0'),(.52,f'sl{s}0'),(.80,f'sl{s}1')]);sheet(M,C,np.cross(Y,nn),nn,h,h,g,P_cl(1.0,MOSS if r.rand()<.7 else None),nc=5,bulge=.10,tag='slrag')
    for i in range(12):
        t=r.uniform(.0,1.);sd=r.choice([-1,1]);p=lerp(E,Wp,t)+x*sd*.082-V(0,.03,0);strand(p,V(0,-1,-.1)+x*sd*.12,x*sd,r.uniform(.10,.24),.026,mix((.35,{f:1.}),(.65,{f'sl{s}0':1.})),r.uniform(.95,1.2),nv=5,curl=.12)
    # 소매 끝 어두운 구멍
    e=lerp(E,Wp,.90);T=np.linspace(0,2*np.pi,11);ringp=lambda k,z:np.array([e+d*z+x*math.cos(t)*.080*k+yv*math.sin(t)*.080*k for t in T]);M.add(np.array([ringp(1.,.004),ringp(.6,-.02),ringp(.05,-.03)]),{f:1.},P_dark(.45),np.tile(d,(3,11,1)),True,.6,'cuff')
arm('R',SR,ER,WR,-1);arm('L',SL,EL,WL_,1)
def finger(pts,r0,W,g=1.):tube(M,pts,[r0,r0*1.12,r0*.92,r0*1.0,r0*.55],lambda t:W,P_bone(g),nu=6,nv=8,tag='finger',tip=.8)
# 오른손: 지팡이를 감아쥔 네 손가락
sx=nz(V(-.245,1.50,.10)-V(-.19,.90,.15));sf=nz(V(-.35,0,1)-sx*(V(-.35,0,1)@sx));ss=np.cross(sx,sf)   # 지팡이 축, 앞, 옆
tube(M,[lerp(ER,WR,.80),WR+V(0,.0,.0),HR-sf*.030-V(0,.004,0)],[.026,.030,.040],lambda t:ramp(t,[(.3,'foreR'),(.7,'handR')]),P_bone(1.0),nu=8,nv=6,tag='palm')
for i in range(4):
    c=HR+sx*(.046-.031*i);r_=.050;A=[c+(ss*math.cos(a)+sf*math.sin(a))*r_*k for a,k in ((-2.5,.9),(2.75,1.08),(1.75,1.12),(.75,1.08),(-.25,.95))];finger(A,.0165,{'handR':1.},1.02+.06*(i%2))
c=HR+sx*.055;finger([c-sf*.045+ss*.02,c+ss*.052-sf*.01+sx*.012,c+ss*.045+sf*.030+sx*.016,c+ss*.012+sf*.052+sx*.012,c-ss*.012+sf*.050+sx*.004],.0165,{'handR':1.})
# ================= 지팡이 =================
WS={'staff':1.};B0=V(-.245,1.485,.10)+SH
sp=[V(-.128,.395,.128)+SH,V(-.150,.52,.160)+SH,V(-.172,.74,.158)+SH,V(-.205,.95,.146)+SH,HR,V(-.246,1.32,.115)+SH,B0]
tube(M,sp,[.012,.026,.033,.034,.036,.037,.041],lambda t:WS,P_wood(1.0,.35),nu=9,nv=26,tag='shaft',dens=1.2,bump=lambda th,v:1+.12*np.cos(2*th+v*26)+.05*np.sin(3*th-v*40))
def branch(pts,rad,az,g=1.,nv=18,nu=8,b=B0,dens=1.2,k=1.10):
    d=nz(V(*az));P=[b+d*(p[0]*k)+Y*((p[1]-1.485)*k*.96)+np.cross(d,Y)*(p[2] if len(p)>2 else 0) for p in pts];tube(M,P,rad,lambda t:WS,P_wood(g,.35),nu=nu,nv=nv,tag='branch',dens=dens,bump=lambda th,v:1+.14*np.cos(2*th+v*17)+.05*np.sin(3*th));return P
bA=branch([(.012,1.46),(.020,1.55),(.055,1.610),(.115,1.645),(.150,1.700),(.120,1.765),(.135,1.830),(.195,1.850),(.240,1.800),(.232,1.735),(.205,1.722)],[.036,.037,.036,.035,.033,.031,.028,.024,.019,.013,.003],(-.95,0,-.28),1.04,26)
branch([(-.010,1.46),(-.008,1.56),(-.05,1.650),(-.070,1.725),(-.015,1.775),(.050,1.800),(.060,1.850),(.010,1.885),(-.045,1.870)],[.036,.035,.032,.030,.028,.025,.020,.014,.003],(.30,0,.95),1.0,22)
branch([(.008,1.46),(.050,1.560),(.115,1.605),(.160,1.670),(.140,1.735),(.075,1.735),(.020,1.690),(-.02,1.630)],[.034,.033,.031,.030,.030,.029,.027,.022],(.95,0,.28),1.0,20)
branch([(.140,1.665,.02),(.150,1.56,.03),(.115,1.47,.03),(.070,1.40,.02),(.034,1.34,0)],[.013,.010,.009,.008,.004],(-.95,0,-.28),.9,12,5,dens=.9)
rb_=np.random.RandomState(9)
for i in range(13):   # 가지에 걸린 이끼
    p=lerp(bA[3],bA[4],rb_.rand()*1.3-.2)+V(rb_.normal()*.018,-.02,rb_.normal()*.018);strand(p,V(rb_.normal()*.12,-1,rb_.normal()*.12),V(-.6,0,.8) if i%2 else V(.8,0,.6),rb_.uniform(.09,.20),.030,WS,rb_.uniform(1.0,1.25),nv=5,curl=.04)
# 황동 고리
def brassfn(o,H,W,hm,wm,r):
    v=(np.arange(H)+.5)/H;u=(np.arange(W)+.5)/W;c=np.array([190,146,60.]);k=np.interp(v,[0,.12,.24,.34,.5,.66,.78,.9,1],[.55,1.25,.5,.85,1.15,.8,.45,1.1,.45])[:,None]*(1+.22*np.sin(u*6.283*2+1))[None];dots=(np.abs((u*9)%1-.5)<.17)[None]*(np.abs(v-.5)<.09)[:,None];return (c[None,None]*k[...,None]*(1-.45*dots[...,None]))+18
th=np.linspace(0,2*np.pi,15);axb=nz(B0-V(-.246,1.32,.115)-SH)
def ringat(y,r):c=B0+axb*(y-1.485);return np.array([c+X*math.cos(t)*r+Z*math.sin(t)*r for t in th])
P=np.array([ringat(y,r) for y,r in ((1.492,.040),(1.490,.058),(1.478,.060),(1.472,.053),(1.440,.053),(1.434,.060),(1.421,.058),(1.419,.038))]);M.add(P,WS,Paint('brass',fn=brassfn,ao=.5,grain=.03),P-(B0-axb*.03),True,1.6,'brass')
# ================= 박 =================
gc=V(.355,1.290,.400);GW={'gourd':1.}
def gfn(o,H,W,hm,wm,r):
    v=(np.arange(H)+.5)/H;u=(np.arange(W)+.5)/W;n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),1.5);n/=n.std()+1e-6;rb=np.abs(((u*10)%1)-.5)*2;c=np.array([104,118,58.]);k=(.62+.50*rb**.7)[None]*np.interp(v,[0,.16,.3,.7,1],[1.5,1.35,1.05,.85,.6])[:,None]*(1+.07*n);o=c*k[...,None];lip=np.exp(-((v-.05)/.05)**2)[:,None,None]*.75;return o*(1-lip)+np.array([204,196,128.])*lip
P=[]
for i,a in enumerate(np.linspace(D_(27),D_(178),11)):
    T=np.linspace(0,2*np.pi,21);rr=.084*(1+.035*np.abs(np.cos(5*T)));P.append(np.stack([gc[0]+np.sin(T)*np.sin(a)*rr,gc[1]+np.cos(a)*.078+0*T,gc[2]+np.cos(T)*np.sin(a)*rr],1))
P=np.array(P);M.add(P,GW,Paint('gourd',fn=gfn,ao=.7,grain=0),P-gc,True,1.6,'gourd')
r0=P[0];cg=V(gc[0],0,gc[2]);H_=np.array([r0,r0*[1,0,1]+cg*0+V(0,1,0)*(r0[:,1:2]-.016)+(cg-r0*[1,0,1])*.12,(r0*[1,0,1])*.3+cg*.7+V(0,1,0)*(r0[:,1:2]-.055),np.tile(cg+V(0,r0[0,1]-.06,0),(21,1))]);M.add(H_,GW,Paint('dark',fn=lambda o,H,W,hm,wm,r:o*np.interp((np.arange(H)+.5)/H,[0,.2,1],[.9,.25,.12])[:,None,None],ao=.2,top=0),np.tile(Y,(4,21,1)),True,1.,'gourdin')
# 왼손: 박을 받쳐 든 손가락
d=nz(WL_-EL);tube(M,[lerp(EL,WL_,.72),WL_+V(0,.012,0),V(.350,1.172,.375),V(.355,1.196,.400)],[.028,.026,.034,.030],lambda t:ramp(t,[(.25,'foreL'),(.6,'handL')]),P_bone(1.0),nu=8,nv=8,tag='palm',tip=.6)
for a in (-150,-78,-22,38,98):
    a=D_(a);o=V(math.sin(a),0,math.cos(a));q=[gc+o*rr+V(0,h,0) for rr,h in ((.018,-.094),(.068,-.074),(.098,-.022),(.098,.026),(.082,.052))];finger(q,.0135,{'handL':1.},1.05)
# ================= 허리: 꼬인 밧줄, 매듭, 메달, 구슬 =================
def waist(a,dy=0.,off=.020):p=robe(a,0.,off+.020);return p+V(0,dy,0)
WB=lambda t:{'body':1.}
for k,(dy,ph) in enumerate(((.012,0.),(-.014,2.1))):
    T=np.linspace(0,2*np.pi,25);c=[waist(a,dy+.010*math.sin(a*7+ph)-.018*math.cos(a),.022+.008*math.cos(a*7+ph)) for a in T];tube(M,c,[.0150],WB,Paint('rope',len_=.10,wid=.03,around=1,grain=.05,line=.25,gain=1.25),nu=6,nv=60,tag='rope',bump=lambda th,v:1+.18*np.cos(2*th+v*150))
WF=lambda v:ramp(v,[(.1,'body'),(1.2,'rb00')])
def cord(p0,p1,r=.0085,sag=.0,W=WF):tube(M,[p0,lerp(p0,p1,.5)+V(0,-sag,.014),p1],[r],W,Paint('rope',len_=.10,wid=.03,around=1,grain=.05,line=.2,gain=1.2),nu=5,nv=9,tag='cord')
f=lambda a,v,o=.062:robe(D_(a),v,o)
cord(f(-10,.02),f(6,.13));cord(f(12,.02),f(1,.12));cord(f(6,.13),f(26,.24));cord(f(1,.12),f(-20,.22));cord(f(-6,.02),f(-1,.10))
WM={'body':.55,'rb00':.45}
def disc(c,n,r,fn,tag,dens=2.):
    n=nz(n);x=nz(np.cross(Y,n));y=np.cross(n,x);T=np.linspace(0,2*np.pi,15);P=np.array([[c+(x*math.sin(t)+y*math.cos(t))*r*k+n*z for t in T] for k,z in ((.02,.010),(.62,.010),(.80,.016),(1.,.010),(1.02,-.006))]);M.add(P,WM,Paint('brass',fn=fn,ao=.5,grain=.04),np.tile(n,(5,15,1))+(P-c)*8,True,dens,tag)
def medal(o,H,W,hm,wm,r):v=(np.arange(H)+.5)/H;u=(np.arange(W)+.5)/W;k=np.interp(v,[0,.2,.45,.58,.7,.82,.92,1],[.9,.7,1.,.45,1.3,1.2,.6,.4])[:,None]*(1+.18*np.sin(u*6.283*3+v[:,None]*5));return np.array([196,164,104.])*k[...,None]
disc(f(9,.150,.075),V(.12,.15,1),.036,medal,'medal')
def bead(c,r):
    P=np.array([[c+V(math.sin(a)*math.sin(t),math.cos(a),math.sin(a)*math.cos(t))*r for t in np.linspace(0,2*np.pi,11)] for a in np.linspace(.02,math.pi-.02,7)]);M.add(P,{'body':.35,'rb00':.65},Paint('brass',fn=lambda o,H,W,hm,wm,q:np.array([204,160,84.])*np.interp((np.arange(H)+.5)/H,[0,.25,.5,1],[1.1,1.3,.8,.4])[:,None,None]*np.ones((H,W,1)),ao=.5,grain=0),P-c,True,1.6,'bead')
bc=f(-2,.155,.078);bead(bc,.012);bead(bc-V(0,.026,-.001),.014);bead(bc-V(0,.060,-.004),.022);cord(f(-1,.10,.066),bc,.005)
if __name__=='__main__':
    import time,collections;t0=time.time();P,N,F=M.mesh();print('꼭짓점',len(P),'삼각형',len(F),'뼈',len(R.order),'키',P[:,1].max().round(3),'바닥',P[:,1].min().round(4),'폭',np.ptp(P[:,0]).round(2),np.ptp(P[:,2]).round(2));c=collections.Counter()
    for p in M.parts:c[p['tag']]+=len(p['F'])
    print(c.most_common(30));ao=ao_bake(P,N,F)
    img,D,_=build_atlas(M,SW,(2048,1024),ao=ao,seed=14,gain=float(os.environ.get('GAIN','1.28')),key=nz(V(-.35,.80,.50)));Image.fromarray(img).save('paint.png');img=untone(img);clips=None
    if '--static' not in sys.argv:
        import motion;clips=motion.author(R)
    print('화소/m',round(D),write_glb('mage.glb',R,M,P,N,F,img,clips),os.path.getsize('mage.glb'),round(time.time()-t0,1))
