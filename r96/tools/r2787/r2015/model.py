"""R2015 모든 면이 뒷면인 동전 — 2D 원화(r1395/074) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소, 허공에 떠 있음.
두툼한 놋쇠 테, 망치 자국이 울퉁불퉁한 녹청빛 면, 잔골이 진 옆면, 테에 파인 홈 하나. 앞뒤 두 면이 똑같은 뒷면이다."""
from art import *
from free import *
D_='r1395/074-ep1b06-all-backs-coin';F,B=Art(D_,'walk_down4'),Art(D_,'walk_up4');M=Model();pi=math.pi;FY=481
def fit(p):
    """점들에 맞춘 타원 → 가운데, 원(반지름 1)을 원화로 보내는 대칭 행렬, 큰 반지름"""
    (cx,cy),(d1,d2),a=cv2.fitEllipse(np.array(p,np.float32));t=math.radians(a);Q=np.array([[math.cos(t),-math.sin(t)],[math.sin(t),math.cos(t)]]);return V(cx,cy),Q@np.diag([d1/2,d2/2])@Q.T,max(d1,d2)/2
OUT=[(122,330),(125,300),(150,235),(200,182),(250,155),(295,144),(335,160),(355,190),(369,240),(369,275),(350,332),(322,372),(300,395),(245,430),(205,438),(175,430),(150,410),(128,372)]
INN=[(295,162),(330,172),(346,190),(355,215),(356,245),(349,290),(325,340),(290,380),(250,405),(215,416),(180,407),(155,385),(140,350),(135,325),(141,290),(165,240),(200,205),(250,178)]
C1,E1,R1=fit(OUT);C2,E2,R2=fit(INN);RO=R1/200;RI=RO*.865;HT=.085;CY=(FY-297)/200
poly=lambda C,E_,k:[tuple(C+E_@V(math.cos(a),math.sin(a))*k) for a in np.linspace(0,2*pi,60)]
F.layer('face',[poly(C2,E2,.965)],soft=6,er=1);F.layer('rim',[poly(C1,E1,.985)],cut=[poly(C2,E2,1.03),[(338,190),(372,190),(376,216),(340,218)]],soft=3,er=1)
F.layer('edge',[[(384,232),(389,250),(388,290),(376,328),(356,362),(330,396),(312,392),(338,358),(360,322),(372,284),(374,240)]],soft=3,er=0)
R=Rig();R.add('root',V(0,0,0),V(0,.1,0));R.add('body',V(0,CY,0),V(0,CY,.2),'root');R.add('wob',V(0,CY,0),V(0,CY,.2),'body');R.add('coin',V(0,CY,0),V(0,CY,.3),'wob');O_=V(0,CY,0);W={'coin':1.}
NT=math.radians(33);dn=lambda a:(a-NT+pi)%(2*pi)-pi     # 홈 자리(앞에서 볼 때 오른쪽 위)
rs=np.random.RandomState(5);ph=rs.uniform(0,2*pi,9)
notch=lambda a:np.clip(1-np.abs(dn(a))/.062,0,1)**.55
wear=lambda a:.0045*np.sin(3*a+ph[0])+.004*np.sin(7*a+ph[1])+.003*np.sin(13*a+ph[2])-.013*np.exp(-((dn(a)+2.2)/.09)**2)-.010*np.exp(-((dn(a)-2.6)/.07)**2)   # 닳고 찍힌 둘레
warp=lambda x,y:.016*(x*y)/(RO*RO)+.010*(x*x-y*y)/(RO*RO)      # 세월에 조금 휜 판
NA=288
# 망치 자국: 원화 밝기에서 높낮이를 읽는다
L_=cv2.GaussianBlur(F.lay['face'][0].mean(2),(0,0),14);L_=(L_-cv2.GaussianBlur(L_,(0,0),70))
def dent(x,y):
    p=C2+E2@V(x,-y)/RI;q=np.clip(((p+.5)*K-.5).astype(int),0,L_.shape[0]-1);return float(np.clip(L_[q[1],q[0]]/22,-1,1))
def face(s):
    """s=+1 앞면, -1 뒷면. 두 면 모두 같은 그림"""
    n=27;u=np.sin(np.linspace(-1,1,n)*pi/2*.86)/math.sin(pi/2*.86);P=np.zeros((n,n,3));G=np.zeros((n,n,2))   # 네모 격자를 원으로(가운데가 오므라들지 않게)
    for i,v in enumerate(u):
        for j,h in enumerate(u):
            x=h*math.sqrt(1-v*v/2)*RI*1.01;y=-v*math.sqrt(1-h*h/2)*RI*1.01;r=min(1.,math.hypot(x,y)/RI);rec=.034-.010*(1-r*r);P[i,j]=O_+V(x,y,s*(HT-rec+.017*dent(x,y)*(1-r**6))+warp(x,y));G[i,j]=C2+E2@V(x,-y)/RI*.985
    def fn(c,H,W_,hm,wm,rs_):
        c=c.astype(np.float32);B_=cv2.GaussianBlur(c,(0,0),W_/30.);c=c*.30+B_*.70;c=np.clip(c.mean()+(c-c.mean())*1.55,0,255)   # 큰 골만 남긴다(R2787)
        m=c.mean(2,keepdims=True);b=cv2.GaussianBlur(m[...,0],(0,0),W_/30)[...,None];c=c*(1+.34*np.clip((m-b)/(b+12),-1,1.2));g=np.linspace(-1,1,H)[:,None];h=np.linspace(-1,1,W_)[None];g=np.sin(g*pi/2*.86);h=np.sin(h*pi/2*.86);r=np.hypot(h*np.sqrt(1-g*g/2),g*np.sqrt(1-h*h/2));return c*(1-.34*np.clip((r-.90)/.10,0,1))[...,None]
    M.add(P,W,art([(F,'face',G,np.ones(G.shape[:2]))],1.45,.42,.25,fn=fn),Z*s,False,2.6,'face')
def rim(s):
    """안쪽 벽 → 둥근 윗면 → 바깥 모따기"""
    pr=[(RI*1.004,.040,.02),(RI*.998,.014,.10),(RI+.010,.001,.24),(RI+.030,-.004,.45),(RO-.034,-.003,.66),(RO-.014,.006,.86),(RO-.002,.020,.98)];an=np.linspace(0,2*pi,NA//2+1);P=np.zeros((len(pr),len(an),3));G=np.zeros((len(pr),len(an),2));O=np.zeros_like(P)
    for i,(r,d,k) in enumerate(pr):
        for j,a in enumerate(an):
            q=float(notch(a));w=np.clip((r-RI)/(RO-RI),0,1);r_=r+wear(a)*w-q*.022*w;x,y=r_*math.cos(a),r_*math.sin(a);P[i,j]=O_+V(x,y,s*(HT-d-q*.040*math.sin(pi*np.clip(w*.8+.15,0,1)))+warp(x,y));b=(a/(2*pi)*4)%2;b=b if b<1 else 2-b;b=math.radians(98+80*b);u=V(math.cos(b),math.sin(b));kk=.16+.70*k;   # 테가 가장 넓게 그려진 왼쪽 아래 결을 거울로 이어 돌린다
            G[i,j]=(C2+E2@u)*(1-kk)+(C1+E1@u)*kk;O[i,j]=Z*s*(.1 if i==0 else 1)+V(math.cos(a),math.sin(a),0)*(-1 if i<2 else 1 if i>4 else 0)
    P[:,-1]=P[:,0]
    def fn(c,H,W_,hm,wm,rs_):
        l=cv2.GaussianBlur(c.mean(2).mean(0)[None].astype(np.float32),(0,0),W_/26)[0];c=c*((l.mean()/(l+6))**.55)[None,:,None];v=((np.arange(H)+.5)/H)[:,None];a=((np.arange(W_)+.5)/W_*2*pi)[None];q=np.clip(1.25-np.abs(dn(a))/.062,0,1);k=.56+.62*np.clip(v/.22,0,1)-.30*np.clip((v-.84)/.16,0,1)+.26*np.exp(-((v-.24)/.07)**2);return c*(k*(1-.62*q))[...,None]
    M.add(P,W,art([(F,'rim',G,np.ones(G.shape[:2]))],1.75,.32,.35,fn=fn),nz(O),True,2.2,'rim')
def edge():
    """잔골 진 옆면"""
    NR=72;an=np.linspace(0,2*pi,NA+1);zz=[HT-.020,HT-.030,.02,-.02,-HT+.030,-HT+.020];P=np.zeros((6,NA+1,3));G=np.zeros((6,NA+1,2));O=np.zeros_like(P)
    for i,z_ in enumerate(zz):
        for j,a in enumerate(an):
            q=float(notch(a));g=0 if i in(0,5) else -.007*(.5-.5*math.cos(NR*a));r_=RO-.002+wear(a)-q*.040+g;x,y=r_*math.cos(a),r_*math.sin(a);P[i,j]=O_+V(x,y,z_*(1-.45*q*(i in(0,5)))+warp(x,y));t=(a/(2*pi)*4)%2;t=t if t<1 else 2-t;G[i,j]=V(381-60*t**1.6,240+150*t)+V(1.,.45)*(-6+12*i/5);O[i,j]=V(math.cos(a),math.sin(a),0)
    P[:,-1]=P[:,0]
    def fn(c,H,W_,hm,wm,rs_):
        l=c.mean(2);l2=cv2.GaussianBlur(l,(0,0),max(2.,W_/300));b=cv2.GaussianBlur(l,(0,0),W_/30);c=c*(.75*b.mean()/(l2+4)+.25)[...,None];a=((np.arange(W_)+.5)/W_*2*pi)[None];v=((np.arange(H)+.5)/H)[:,None];s_=.5+.5*np.cos(NR*a+.9*(v-.5));k=np.clip(np.minimum(v,1-v)/.10,0,1);w=(1-k)*1.15+k*(.58+.78*s_**1.3);q=np.clip(1.2-np.abs(dn(a))/.05,0,1);return c*(w*(1-.55*q))[...,None]
    M.add(P,W,art([(F,'edge',G,np.ones(G.shape[:2]))],1.40,.30,.45,fn=fn,tint=(1.05,1.,.90)),O,True,1.7,'edge')
face(1);face(-1);rim(1);rim(-1);edge()
