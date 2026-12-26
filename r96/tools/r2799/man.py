"""1930년대 옷을 입은 사람 공용(R2799): 원화가 옆모습 작은 줄 하나뿐인 몹을 위해 몸·군복·각반·군화·손을 색 옷감(fab)으로 짓는다. 앞 +Z, 오른쪽 -X."""
from hum import *
from art import Art
from fab import fab
import cv2
sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
one=lambda P,O,t,a:np.ones(np.shape(t))
class Man:
    def __init__(s,**r):s.M=Model();s.R=rig(**r);s.J=s.R.J
    def dye(s,p,i0=-1):
        for q in s.M.parts[i0:]:q['paint']=p
    def shell(s,C,w,d,W,p,tag,lining=0,deep=99,**k):
        """둘러싼 겉면 한 장. lining = 안감의 밝기(0 이면 없음), deep = 안감을 댈 밑단 줄 수"""
        blank(s.M,C,w,d,W,tag,**k);s.dye(p)
        if lining:q=s.M.parts[-1];e=max(0,len(q['P'])-deep);s.M.add(q['P'][e:]-q['N'][e:]*.012,W,Paint('leg1',gain=lining,ao=.4),-q['N'][e:],k.get('arc') is None,.5,tag+'in')
        return s.M.parts[-1-(1 if lining else 0)]
    def tube(s,P,r,W,p,tag,nu=7,nv=10,tip=None,flat=1.,up=None,dens=1.6):
        P=[np.asarray(q,float) for q in P];tube(s.M,P,[r]*2 if np.isscalar(r) else r,W if callable(W) else (lambda t,W=W:W),p,nu=nu,nv=nv,tag=tag,tip=tip,dens=dens,flat=flat,up=up)
    def ribbon(s,P,hw,out,W,p,tag,nv=12,th=.008,dens=1.6):
        """겉을 따라가는 띠. out = 바깥 방향(하나 또는 점마다), 앞뒤가 있는 납작한 관"""
        P=np.array([np.asarray(q,float) for q in P]);q=np.linspace(0,len(P)-1,nv);C=cat(P,q);o=np.array(out,float);o=nz(cat(np.tile(o,(len(P),1)) if o.ndim==1 else o,q));T=nz(np.gradient(C,axis=0));x=nz(np.cross(T,o));w=np.interp(np.linspace(0,1,nv),np.linspace(0,1,len(np.atleast_1d(hw))),np.atleast_1d(hw))
        Q=np.stack([C+x*(w*u)[:,None]+o*h for u,h in ((-1,0),(-.5,th),(.5,th),(1,0),(.5,-th*.7),(-.5,-th*.7),(-1,0))],1);N=np.stack([o*c+x*u for u,c in ((-1,0),(-.4,1),(.4,1),(1,0),(.4,-1),(-.4,-1),(-1,0))],1)
        s.M.add(Q,W if callable(W) else (lambda p_,i,j:W),p,nz(N),True,dens,tag)
    def disc(s,c,n,up,R_,prof,W,p,tag,nu=20,back=0):
        """납작한 원판. prof = [(반지름 비율, 높이)…] 가운데 → 가장자리 → 뒷면"""
        n=nz(np.asarray(n,float));u=nz(np.asarray(up,float)-n*(np.asarray(up,float)@n));x=np.cross(u,n);th=np.linspace(0,TAU,nu+1);P=np.array([[np.asarray(c,float)+(x*math.sin(t)*R_[0]+u*math.cos(t)*R_[1])*r+n*h for t in th] for r,h in prof])
        d=np.gradient(np.array(prof,float),axis=0);O=np.array([[nz(n*dr-(x*math.sin(t)+u*math.cos(t))*dh+1e-9) for t in th] for dr,dh in d]);s.M.add(P,lambda p_,i,j:W,p,O,True,1.8,tag)
    # ---------- 옷 ----------
    def tunic(s,p,yn=1.42,hem=.86,w=(.070,.150,.190,.186,.168,.160,.182,.205),d=(.070,.100,.128,.134,.118,.112,.128,.150),z=(.012,.004,.0,.004,.006,.002,.0,-.004),**k):
        ys=np.interp(np.linspace(0,1,8),[0,.10,.22,.42,.62,.76,.88,1],[yn,yn-.035,yn-.085,yn-.20,yn-.32,yn-.41,yn-.48,hem]);WT,WK=w_torso(s.R),w_skirt(s.R,s.J['spine'][1]-.03,hem-.10,.25);h=s.J['spine'][1]-.03
        return s.shell([(0,y,q) for y,q in zip(ys,z)],w,d,lambda P,i=0,j=0:WT(P,i,j) if P[1]>h else WK(P,i,j),p,'cloth',nu=22,nv=17,sq=.92,deep=4,**k)
    def sleeve(s,k,p,cuff=None,r=1.,end=.02,bend=.05):
        a,e,w=s.R.AR[k];m=V(SX[k],1,1);u=nz(w-e);f=lambda th,v:1+bend*np.sin(2*th+v*19)*np.sin(np.pi*np.clip(v*1.05,0,1))
        s.shell([a+V(-.060,.030,0)*m,a+V(-.012,.022,0)*m,a*.80+e*.20,a*.4+e*.6,e,e*.55+w*.45,w-u*end],np.array([.030,.066,.072,.064,.060,.055,.050])*r,np.array([.046,.080,.080,.068,.064,.058,.052])*r,w_slv(s.R,k,.06,.08),p,'sleeve',nu=12,nv=17,bump=f,cap=(.012,0))
        s.shell([w-u*(end+.050),w-u*(end+.044),w-u*(end+.006),w-u*end],np.array([.052,.059,.058,.050])*r,np.array([.054,.061,.060,.052])*r,{'fore'+k:1.},cuff or p,'cuff',nu=12,nv=5,lining=.2)
    def hand(s,k,p,grip=None,kk=1.15,spread=.18,curl=.75,ax=Y):
        i=len(s.M.parts);st=[(100,100,8),(110,100,8),(120,100,6)];fist(s.M,s.R,k,DUM,'all',st,c=grip,ax=ax,k=kk) if grip is not None else palm(s.M,s.R,k,DUM,'all',st,k=kk,spread=spread,curl=curl)
        for q in s.M.parts[i:]:q['paint']=p
    def legs(s,p,wrap,shoe,sole,r=1.):
        """위가 넉넉한 군복 바지 + 감아올린 각반 + 군화"""
        for k in 'RL':
            h,kn,c,t=s.R.LG[k];m=V(SX[k],1,1);W=w_shin(s.R,k,.08);u=nz(c-kn);top=kn+u*.075
            s.shell([h+V(-.012,.060,0)*m,h*.72+kn*.28,h*.32+kn*.68,kn+Y*.01,top,top+u*.03],np.array([.096,.108,.100,.082,.074,.052])*r,np.array([.112,.124,.112,.094,.082,.058])*r,W,p,'leg',nu=14,nv=13,bump=lambda th,v:1+.05*np.sin(2*th+v*15+(1 if k=='R' else 3))*sm(v/.25))
            n=5;L=np.linalg.norm(c-top)-.05;s.shell([top-u*.012+u*(L+.03)*q for q in np.linspace(0,1,5)],np.array([.060,.064,.060,.052,.050])*r,np.array([.066,.071,.068,.058,.056])*r,W,wrap,'wrap',nu=12,nv=n*4+1,bump=lambda th,v:1+.075*(((v*n+th/TAU)%1.)-.45))
            q=c+V(0,.055,-.004);s.shell([q,c+V(0,.03,0),c+V(0,-.03,.004)],[.050,.055,.062],[.056,.062,.078],W,shoe,'boot',nu=12,nv=5)
            i=len(s.M.parts);boot(s.M,s.R,k,{'S':(DUM,'all',[(100,100,8),(140,100,8)])},w=.066,h=.128,back=.082,toe=.02,blunt=.75,dens=1.6)
            for q in s.M.parts[i:]:q['paint']=shoe;q['tag']='shoe'
            zz=np.linspace(-.092,(t[2]-c[2])+.030,8)+c[2];xs_=np.linspace(c[0],t[0],8);s.shell([V(x,.018,z_) for x,z_ in zip(xs_,zz)],[.034,.056,.060,.058,.062,.068,.062,.030],[.020]*8,{'ft'+k:1.},sole,'sole',front=Y,nu=8,nv=9,sq=.5,cap=(.008,.008))
def dummy():
    """shell·fist·palm 이 읽을 빈 그림. 곧 fab 으로 갈아 칠한다"""
    d=Art.__new__(Art);d.rgb=np.full((512,512,3),120.,np.float32);d.al=np.full((512,512),255.,np.float32);d.lay={'all':(np.full((2048,2048,3),120.,np.float32),np.ones((512,512),bool))};return d
DUM=dummy()
def blank(M,C,wide,deep,W,tag,**k):shell(M,C,wide,deep,W,[(DUM,'all',lambda P,O,t,a:(100+a*10,100+t*50),one)],tag=tag,**k)
def stain(p,L,col,seed=3):
    """물감 위에 번진 얼룩. L = [(둘레 0~1, 세로 0~1, 반폭, 반높이, 세기)…]"""
    f0=p.fn
    def f(o,H,W,hm,wm,r):
        c=f0(o,H,W,hm,wm,r);v=(np.arange(H)+.5)[:,None]/H;u=(np.arange(W)+.5)[None]/W;q=np.random.RandomState(seed);n=cv2.GaussianBlur(q.normal(size=(H,W)).astype(np.float32),(0,0),max(1.,W/28));n/=n.std()+1e-6;k=np.zeros((H,W),np.float32)
        for a,b,x,y,g in L:d=np.sqrt(((u-a)/x)**2+((v-b)/y)**2)+.22*n;k=np.maximum(k,g*sm(1.25-d))
        return c*(1-k[...,None])+np.array(col,np.float32)*k[...,None]
    p.fn=f;return p
def newsprint(g=1.,cols=3,seed=2,base=(196,186,160)):
    """호외 종이: 읽히지 않는 세로 줄과 굵은 제목 줄"""
    p=fab(base,g,fold=.08,weave=.02);f0=p.fn
    def f(o,H,W,hm,wm,r):
        c=f0(o,H,W,hm,wm,r);q=np.random.RandomState(seed);k=np.zeros((H,W),np.float32);n=max(3,int(H/5))
        for i in range(n):
            y=int((i+.5)*H/n);h=max(1,int(H/n*.42))
            for j in range(cols):
                a,b=int((j+.10)*W/cols),int((j+.90)*W/cols);b=a+int((b-a)*(1. if q.rand()>.25 else q.uniform(.4,.9)));k[y:y+h,a:b]=.50 if (i+j)%7 else .85
        return c*(1-k[...,None]*.80)+np.array((40,36,32),np.float32)*k[...,None]*.80
    p.fn=f;return p
def face(p,seed=1,y=(.40,.47,.60,.72),w=1.):
    """고른 살빛 위에 눈썹·내리깐 눈·코 그늘·입을 그린다. 머리 겉면의 가운데(둘레 .5)가 앞, y = 눈썹·눈·코끝·입의 세로 자리"""
    f0=p.fn
    def f(o,H,W,hm,wm,r):
        c=f0(o,H,W,hm,wm,r).astype(np.float32);S=6;k=np.zeros((H*S,W*S),np.float32);P=lambda u,v:(int((.5+u*w)*W*S),int(v*H*S));T=lambda t:max(1,int(t*H*S))
        for m in (1,-1):
            cv2.polylines(k,[np.array([P(m*.018,y[0]-.006),P(m*.050,y[0]-.002),P(m*.094,y[0]+.022)])],False,.75,T(.018),cv2.LINE_AA);cv2.ellipse(k,P(m*.056,y[1]),(int(.036*w*W*S),T(.034)),0,0,360,.40,-1,cv2.LINE_AA)
            cv2.polylines(k,[np.array([P(m*.024,y[1]+.004),P(m*.056,y[1]+.004),P(m*.090,y[1]+.016)])],False,1.,T(.014),cv2.LINE_AA);cv2.ellipse(k,P(m*.014,y[2]),(int(.009*w*W*S),T(.010)),0,0,360,.55,-1,cv2.LINE_AA);cv2.polylines(k,[np.array([P(m*.125,y[2]-.02),P(m*.090,y[2]+.07),P(m*.066,y[3]+.03)])],False,.16,T(.030),cv2.LINE_AA)
        cv2.polylines(k,[np.array([P(-.044,y[3]+.020),P(-.018,y[3]+.002),P(0,y[3]+.004),P(.018,y[3]+.002),P(.044,y[3]+.020)])],False,.80,T(.012),cv2.LINE_AA);cv2.ellipse(k,P(0,y[3]+.034),(int(.026*w*W*S),T(.010)),0,0,360,.22,-1,cv2.LINE_AA)
        k=cv2.resize(cv2.GaussianBlur(k,(0,0),S*.7),(W,H),interpolation=cv2.INTER_AREA)[...,None];return c*(1-k*.85)+np.array((42,28,26),np.float32)*k*.85
    p.fn=f;return p
def head(B,H1,c,p,hz=0.,k=1.,nu=26,nv=20):
    """얼굴 있는 머리. c = 턱끝에서 정수리까지의 바닥 높이(턱끝 y), 높이 .265"""
    y0=c;Y_=np.array([.262,.250,.215,.165,.115,.075,.045,.018,.0])*k+y0;w=np.array([.030,.058,.078,.083,.079,.073,.062,.042,.016])*k;d=np.array([.038,.072,.097,.102,.097,.092,.082,.062,.024])*k;z=np.array([-.010,-.008,-.004,0,.002,.006,.012,.024,.036])+hz
    B.shell([(0,y,q) for y,q in zip(Y_,z)],w,d,H1,p,'head',nu=nu,nv=nv,cap=(.004,.004),sq=.94);q=B.M.parts[-1]['P'];x,y,zz=q[...,0],(q[...,1]-y0)/k,q[...,2];f=zz>hz+.03
    q[...,2]+=np.where(f,.022*np.exp(-(x/.013)**2-((y-.092)/.018)**2)+.012*np.exp(-(x/.011)**2-((y-.120)/.020)**2)-.011*np.exp(-((np.abs(x)-.032)/.017)**2-((y-.132)/.012)**2)+.007*np.exp(-(x/.022)**2-((y-.050)/.012)**2)+.006*np.exp(-(x/.020)**2-((y-.014)/.014)**2),0)
