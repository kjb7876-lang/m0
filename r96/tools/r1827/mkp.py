"""소매에서 길게 뻗는 팔뼈(L)와 풀려 나오는 두루마리 종이(P)를 그린다. 빛깔은 원화의 손·두루마리에서 잰 값, 팔에 걸린 찢긴 소맷자락은 원화의 외투 가닥이다.
팔: 가로로 LX 부터 82칸마다 한 마디(두 뼈 · 한 뼈가 번갈아), 마디 사이는 불거진 팔꿈치·손목뼈. 첫머리는 소매 그늘에 잠긴다.
종이: 찢기고 그을린 가장자리, 말렸던 자국, 군데군데 바랜 글씨 자국(읽을 수 있는 글자는 아니다), 말려 올라간 끝"""
from paths27 import OUT9,ART9,HERE9
from comp import *
SS=4;LX,LC,LH=52,46,92;SG_=82;PC,PH_,PW_=46,92,430
nz=lambda v:v/np.linalg.norm(v)
def fbm(rs,H,W,sx,sy,o=3):
    s=np.zeros((H,W),np.float32);a=1.
    for i in range(o):n=cv2.GaussianBlur(rs.randn(H,W).astype(np.float32),(0,0),sigmaX=max(sx/2**i,.4),sigmaY=max(sy/2**i,.4));s+=a*n/max(n.std(),1e-6);a*=.55
    return s/s.std()
def ramp(t,K):
    """밝기 0~1 → 빛깔 표"""
    x=[k[0] for k in K];return np.stack([np.interp(t,x,[k[1][i] for k in K]) for i in range(3)],-1).astype(np.float32)
BONE=[(0.,(20,14,12)),(.16,(52,40,34)),(.34,(108,90,80)),(.52,(164,146,133)),(.70,(212,195,182)),(.86,(238,224,213)),(1.,(252,243,234))]
class Rel:
    """둥근 막대·마디를 겹쳐 쌓는 얕은 돋을새김"""
    def __init__(s,W,H):s.W,s.H=W*SS,H*SS;s.z=np.full((s.H,s.W),-1e3,np.float32);s.n=np.zeros((s.H,s.W,3),np.float32);s.e=np.zeros((s.H,s.W),np.float32);s.Y,s.X=np.mgrid[0:s.H,0:s.W].astype(np.float32);s.X=(s.X+.5)/SS;s.Y=(s.Y+.5)/SS;s.k=np.zeros((s.H,s.W),np.float32)
    def put(s,m,z,n,e,k):q=m&(z>s.z);s.z=np.where(q,z,s.z);s.n=np.where(q[...,None],n,s.n);s.e=np.where(q,e,s.e);s.k=np.where(q,k,s.k)
    def rod(s,p,q,r,z=0.,bow=0.,k=0.):
        """p→q 막대. r: [(자리 0~1, 반지름)…], bow 휜 정도"""
        p,q=np.array(p,float),np.array(q,float);d=q-p;l=np.linalg.norm(d);d/=l;t=((s.X-p[0])*d[0]+(s.Y-p[1])*d[1])/l;v=-(s.X-p[0])*d[1]+(s.Y-p[1])*d[0]-bow*np.sin(np.clip(t,0,1)*np.pi);R=np.interp(np.clip(t,0,1),[a for a,_ in r],[b for _,b in r]).astype(np.float32);dR=np.gradient(R,axis=1)*SS
        ov=np.maximum(np.maximum(-t,t-1)*l,0);D=np.hypot(v,ov);m=D<R;u=np.clip(v/np.maximum(R,.1),-1,1);h=np.sqrt(np.clip(1-(D/np.maximum(R,.1))**2,0,1));nx=np.where(t<0,-ov,np.where(t>1,ov,0))/np.maximum(R,.1)-dR*.8;n=np.stack([nx*d[0]-u*d[1],nx*d[1]+u*d[0],np.maximum(h,.05)],-1);s.put(m,z+h*R,n/np.linalg.norm(n,axis=-1,keepdims=True),R-D,k)
    def ball(s,c,rx,ry,z=0.,rot=0.,k=1.):
        a=np.radians(rot);x=s.X-c[0];y=s.Y-c[1];u=(x*np.cos(a)+y*np.sin(a))/rx;v=(-x*np.sin(a)+y*np.cos(a))/ry;D=np.hypot(u,v);h=np.sqrt(np.clip(1-D*D,0,1));n=np.stack([(u*np.cos(a)-v*np.sin(a)),(u*np.sin(a)+v*np.cos(a)),np.maximum(h,.05)],-1);s.put(D<1,z+h*min(rx,ry),n/np.linalg.norm(n,axis=-1,keepdims=True),(1-D)*min(rx,ry),k)
def longarm():
    W=LX+5*SG_+4;R=Rel(W,LH);rs=np.random.RandomState(11);C=LC;J=[LX+i*SG_ for i in range(1,5)]
    pair=lambda x0,x1,a,b,c,d,r=4.6,z=0:(R.rod((x0,C+a),(x1,C+b),[(0,r+2.4),(.16,r+.2),(.5,r-1.1),(.84,r+.3),(1,r+2.2)],z+2.,bow=-2.2),R.rod((x0,C+c),(x1,C+d),[(0,r+1.4),(.14,r-.4),(.5,r-1.5),(.86,r-.2),(1,r+1.6)],z-1.,bow=2.4))
    one=lambda x0,x1,a,b,r=7.4:R.rod((x0,C+a),(x1,C+b),[(0,r+4.),(.12,r+1.),(.34,r-1.5),(.6,r-1.9),(.86,r+.8),(1,r+3.6)],0.,bow=-2.6)
    pair(LX-60,J[0]-7,-6.5,-6,7,6.5);one(J[0]+6,J[1]-7,2,-1);pair(J[1]+6,J[2]-6,-6,6.5,6.5,-5.5);pair(J[2]+6,J[3]-5,-5.5,-4.5,5.5,5.,4.2);pair(J[3]+5,W+30,-4.6,-4,4.8,4.6,4.0)
    # 마디: 팔꿈치는 두 돌기와 뒤로 솟은 팔꿈치머리, 손목은 잔뼈 여럿
    for i,x in enumerate(J):
        if i%2==0:R.ball((x-4.5,C-5.5),9.6,9.,5.,20);R.ball((x+5.2,C+4.6),8.8,8.6,4.5,-15);R.ball((x-1.5,C-12.8),6.4,5.2,2.,-28);R.ball((x+1,C+11.2),6.,4.6,1.,18)
        else:R.ball((x-4.2,C-5.),7.4,7.,5.);R.ball((x+4.6,C-5.4),6.4,6.4,4.6);R.ball((x-4.8,C+5.4),6.4,6.2,4.4);R.ball((x+4.4,C+5.),7.2,6.8,4.2);R.ball((x+.2,C+11.8),4.4,3.8,.5)
    m=R.z>-500;X,Y=R.X,R.Y;L=nz(np.array([-.28,-.72,.62]));n=R.n;q=np.clip((n@L).astype(np.float32),0,1);bl=nz(np.array([.3,.85,.3]));b2=np.clip((n@bl).astype(np.float32),0,1)
    t=.20+.74*q**.9+.05*b2+.10*np.clip(q-.86,0,1)/.14      # 위에서 내리쬐는 빛, 아래는 옅은 되비침
    zf=np.where(m,R.z,-9.);sh=np.zeros_like(zf)      # 앞에 놓인 뼈가 뒤 뼈에 지우는 그늘
    for k in(6,12,20):T=np.float32([[1,0,-.25*k],[0,1,k]]);sh=np.maximum(sh,np.clip((cv2.warpAffine(zf,T,(R.W,R.H),borderValue=-9.)-zf-1.2)/5.,0,1)*(1-k/40.))
    t=t*(1-.62*cv2.GaussianBlur(sh.astype(np.float32),(0,0),2.2));g=fbm(rs,R.H,R.W,34,2.6);f=fbm(rs,R.H,R.W,9,7);kn=R.k;t=t+(.040*g*(1-kn*.6)+.028*f)
    cr=np.clip((fbm(rs,R.H,R.W,46,1.5,2)-1.75)/.5,0,1)*(1-kn);t=t*(1-.42*cr)      # 결을 따라 간 금
    ed=np.clip(1-R.e/1.5,0,1);t=t*(1-.80*ed);c=ramp(np.clip(t,0,1),BONE);pit=np.clip((fbm(rs,R.H,R.W,5,5,2)-1.5)/.6,0,1)*kn;c=c*(1-.45*pit)[...,None]
    st=np.clip(fbm(rs,R.H,R.W,60,22,2)*.5+.1,0,1)[...,None]*np.clip(1-t,0,1)[...,None];c=c*(1-st*np.array([.10,.26,.36],np.float32))      # 그늘에 밴 묵은 빛
    # 두 뼈 사이의 어두운 골: 마른 힘줄 몇 가닥만 걸린다
    x_=(X-LX);u=np.clip(x_/SG_,-9,4.99);i=np.floor(u).astype(int);w=np.where(np.isin(i,(-1,0,2,3,4)),1.,0.);top=cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_RECT,(1,13*SS)));bot=cv2.erode(top,cv2.getStructuringElement(cv2.MORPH_RECT,(1,13*SS)));gap=(bot>0)&~m&(w>0);te=np.clip((fbm(rs,R.H,R.W,50,1.6,2)-.75)/.5,0,1);gc=np.array([17,12,11],np.float32)+te[...,None]*np.array([74,54,46],np.float32)
    a=np.where(m|gap,1.,0.).astype(np.float32);c=np.where(m[...,None],c,gc)
    d=cv2.distanceTransform((a<.5).astype(np.uint8),cv2.DIST_L2,5)/SS;ink=(a<.5)&(d<1.25);c=np.where(ink[...,None],np.array([17,12,12],np.float32),c);a=np.where(ink,1.,a)
    dk=np.clip((X-(LX-18))/54.,0,1);dk=dk*dk*(3-2*dk);c=c*(.10+.90*dk)[...,None]+np.array([6,7,8],np.float32)*(1-dk)[...,None]      # 소매 속 그늘에서 나온다
    sz=(W,LH);p=cv2.resize(c*a[...,None],sz,interpolation=cv2.INTER_AREA);al=cv2.resize(a,sz,interpolation=cv2.INTER_AREA);c=p/np.maximum(al,1e-3)[...,None]
    al=al*np.clip((LX+4*SG_+30-np.arange(W))/5.,0,1)[None];G=Lay(W,LH);G.c=np.clip(c,0,255).astype(np.float32);G.a=al.astype(np.float32)
    # 마디에 걸려 딸려 나온 소맷자락: 뻗는 힘에 뒤(소매 쪽)로 쏠린다. 뿌리는 마디 뒤에 감춘다
    TH=[('SA',(250,362),(168,398),12,J[0]+6,C-3,92,193,.95,0),('SA',(232,470),(150,528),11,J[0]+5,C+3,74,160,1.05,0),('SA',(232,470),(150,528),13,J[1]+5,C+3,98,166,1.05,0),('S',(238,240),(150,310),12,J[2]+6,C-4,84,195,1.,0),('SA',(240,410),(150,452),12,J[2]+6,C+4,80,163,1.05,0),('S',(238,240),(150,310),10,J[3]+5,C+2,70,164,1.05,0),('SA',(250,362),(168,398),9,J[3]+5,C-2,52,196,1.,0)]
    U=Lay(W,LH)
    for v,p0,p1,hw,x,y,ln,ang,g,_ in TH:
        im=art(v);p0=np.array(p0,float);p1=np.array(p1,float);l0=np.linalg.norm(p1-p0);d0=(p1-p0)/l0;e0=np.array([-d0[1],d0[0]]);s_=ln/l0;th=np.radians(ang);d1=np.array([np.cos(th),np.sin(th)]);e1=np.array([-d1[1],d1[0]])
        A_=np.stack([d1,e1],1)@np.stack([d0,e0],1).T*s_;o=np.array([x,y],float)-A_@p0;m0=poly(dense([tuple(p0-e0*hw*.35-d0*2),tuple(p0-e0*hw*.8+d0*l0*.15),tuple(p0+d0*l0*.55-e0*hw*1.15),tuple(p1+d0*10-e0*hw*.8),tuple(p1+d0*10+e0*hw*.8),tuple(p0+d0*l0*.55+e0*hw*1.15),tuple(p0+e0*hw*.8+d0*l0*.15),tuple(p0+e0*hw*.35-d0*2)]),im.shape[:2])*np.clip(im[...,3]/255*1.4-.25,0,1)
        M=np.float32(np.c_[A_,o]);pp=cv2.warpAffine(im[...,:3]*m0[...,None],M,(W,LH),flags=cv2.INTER_AREA);aa=np.clip(cv2.warpAffine(m0,M,(W,LH),flags=cv2.INTER_AREA),0,1);cc_=np.clip(pp/np.maximum(aa,1e-3)[...,None],0,255);aa=np.clip(aa*1.5-.25,0,1);U.over(tone(edge(cc_,aa,1.6,.5),g*1.15),aa,shadow=.4,sd=(0,2.5),sr=1.6)
    U.over(G.c,G.a,shadow=.5,sd=(-.5,3),sr=2.);n,l,st_,_=cv2.connectedComponentsWithStats((U.a>.3).astype(np.uint8),connectivity=8);big_=l==1+st_[1:,4].argmax();U.a*=cv2.dilate(big_.astype(np.uint8),np.ones((3,3)));U.save('L');return U
PAPER=[(0.,(24,15,7)),(.14,(66,50,27)),(.30,(108,90,56)),(.48,(150,134,95)),(.66,(180,166,126)),(.82,(202,189,150)),(1.,(228,215,180))]
def paper():
    W,H=PW_,PH_;w,h=W*SS,H*SS;rs=np.random.RandomState(23);Y,X=np.mgrid[0:h,0:w].astype(np.float32);X=(X+.5)/SS;Y=(Y+.5)/SS
    D_=lambda s,k:cv2.GaussianBlur(rs.randn(1,w).astype(np.float32),(0,0),s*SS)[0];un=lambda a,k:a/max(np.abs(a).max(),1e-6)*k
    x=(np.arange(w)+.5)/SS;tp=np.clip(x/62.,0,1);tp=tp*tp*(3-2*tp);hw=(26.+8.*tp);tip=W-34.
    def notch(n):
        o=np.zeros(w,np.float32)
        for _ in range(n):c=rs.uniform(60,W-40);k=rs.uniform(2.5,7.);dp=rs.uniform(3.,9.5);sk=rs.uniform(-.6,.6);q=np.abs(x-c+sk*k)/k;o=np.maximum(o,dp*np.clip(1-q,0,1)**1.25)
        return o
    top=PC-hw+un(D_(16,1),3.6)+un(D_(2.6,1),2.2)+un(D_(.7,1),.9)+notch(11);bot=PC+hw+un(D_(18,1),3.8)+un(D_(2.4,1),2.2)+un(D_(.7,1),.9)-notch(12)
    rl=np.clip((x-tip)/5.,0,1);top=top*(1-rl)+(PC-36.5+un(D_(3,1),1.))*rl;bot=bot*(1-rl)+(PC+36.5+un(D_(3,1),1.))*rl;end=W-5+cv2.GaussianBlur(rs.randn(h,1).astype(np.float32),(0,0),2.*SS)[:,0]*9
    d=np.minimum(np.minimum(Y-top[None],bot[None]-Y),end[:,None]-X);a=(d>0).astype(np.float32)
    v=(Y-PC)/34.;roll=x[None]*np.ones((h,1),np.float32)
    # 말렸던 자국: 가로지르는 주름과 둥근 물결
    t=.70+.026*fbm(rs,h,w,2.2,30)+.018*fbm(rs,h,w,46,2.)+.050*fbm(rs,h,w,16,14);wav=np.sin(X*2*np.pi/104.+.7+.55*v*np.sin(X/61.))+.35*np.sin(X*2*np.pi/47.+2.1);t=t+.105*wav
    xs=np.cumsum(rs.uniform(26,52,16))+18
    for c in xs[xs<tip-8]:
        z=X-c-3.*np.sin(v*1.6+c)-un(fbm(rs,h,1,1,9*SS),1.8);k=rs.uniform(.5,1.);t=t-.20*k*np.exp(-(z/.85)**2)+.13*k*np.exp(-((z-1.9)/1.1)**2)-.07*k*np.exp(-((z+4)/4.)**2)
    # 물 얼룩: 테두리가 짙다
    s=fbm(rs,h,w,30*SS/2,18*SS/2,2);e=np.exp(-((s-.95)/.10)**2);t=t-.085*np.clip((s-.95)/.3,0,1)-.13*e
    c=ramp(np.clip(t,0,1),PAPER);warm=np.clip((s-.7)/.7,0,1)[...,None];c=c*(1-warm*np.array([.0,.08,.20],np.float32))
    # 글씨 자국: 너비를 가로지르는 줄, 낱말마다 붓이 눌리고 끊긴다. 뒤로 갈수록 성기고 바랜다
    ink=np.zeros((h,w),np.float32);r_=0;xr=66.
    while xr<tip-14:
        r_+=1;fade=np.clip(1.08-(xr-66)/(W-66)*.62,0,1)
        if r_%6!=0:
            y=PC-25+rs.uniform(-1,2);lim=PC+25-(rs.uniform(0,22) if rs.rand()<.35 else 0)
            while y<lim:
                l=rs.uniform(4.,11.);l=min(l,lim+2-y);f_=fade*rs.uniform(.55,1.)*(rs.rand()>.10);n=max(4,int(l*2.2));ys=np.linspace(y,y+l,n);wob=np.cumsum(rs.randn(n))*.34;wob-=np.linspace(wob[0],wob[-1],n);wob+=rs.choice([0,1.6,-1.6],n,p=[.60,.20,.20])*1.35
                P_=np.stack([xr+wob,ys],1);
                for i in range(n-1):cv2.line(ink,tuple(int(round(q*SS)) for q in P_[i]),tuple(int(round(q*SS)) for q in P_[i+1]),float(f_*rs.uniform(.75,1.)),max(1,int(round(SS*rs.uniform(1.,2.1)))),cv2.LINE_AA)
                if rs.rand()<.16:cv2.line(ink,(int((xr+.5)*SS),int((y+l*.6)*SS)),(int((xr+rs.uniform(5,13))*SS),int((y+l*.6+rs.uniform(-1,1))*SS)),float(f_*.55),max(1,int(SS*.6)),cv2.LINE_AA)      # 번져 흐른 자국
                y+=l+rs.uniform(1.8,3.6)
        xr+=12.2+rs.uniform(-.6,.9)
    ink=cv2.GaussianBlur(ink,(0,0),.55*SS/2)*np.clip(.92+.22*fbm(rs,h,w,7,7),.25,1);c=c*(1-.80*ink)[...,None]+np.array([30,20,14],np.float32)*(.62*ink)[...,None]
    # 그을리고 해진 가장자리
    b=4.6+2.6*np.clip(fbm(rs,h,w,24,24,2)*.6+.3,-.6,1.6);k=np.clip(1-d/b,0,1);sc=ramp(np.clip(.60-.52*k,0,1),[(0,(34,18,9)),(.3,(92,54,26)),(.6,(160,112,62)),(1,(190,150,96))]);c=c*(1-k**.7*.86)[...,None]+sc*(k**.7*.86)[...,None];c=c*(1-.88*np.clip(1-d/1.5,0,1))[...,None]+np.array([16,10,7],np.float32)*(.88*np.clip(1-d/1.5,0,1))[...,None]
    lit=np.exp(-((d-5.6)/1.1)**2)*(Y<PC)*(X>50);c=c*(1+.16*lit)[...,None]
    # 말려 올라간 끝: 원통처럼 둥글게
    u=np.clip((X-tip)/(W-6-tip),0,1);cyl=.40+.86*np.maximum(np.sin(np.clip(u,0,1)**.86*np.pi),0)**.8;q=np.clip((X-tip)/1.5,0,1);c=c*(1-q+q*cyl)[...,None];c=c*(1-.72*np.exp(-((X-tip+.6)/1.9)**2)-.30*np.exp(-((X-tip+7)/6.)**2)*(X<tip))[...,None]
    c=c*np.clip(.50+.50*np.clip((X-20)/44.,0,1),0,1)[...,None]      # 두루마리 속에서 나오는 쪽은 그늘
    sz=(W,H);p=cv2.resize(np.clip(c,0,255)*a[...,None],sz,interpolation=cv2.INTER_AREA);al=cv2.resize(a,sz,interpolation=cv2.INTER_AREA);G=Lay(W,H);G.c=p/np.maximum(al,1e-3)[...,None];G.a=al;G.save('P');return G
def mouth(v,al=23.,aw=26.,sh=11.):
    """소매 속: 팔뼈 뒤로 보이는 어두운 구멍과 해진 안단"""
    from joints import V as JV
    c0,c1=(np.array(q,float) for q in JV[v]['cuff']);d=(c1-c0)/np.linalg.norm(c1-c0);e=np.array([-d[1],d[0]]);o=(c0+c1)/2+d*sh;H,W=art(v).shape[:2];Y,X=np.mgrid[0:H,0:W].astype(np.float32);rs=np.random.RandomState(5);a=(X-o[0])*d[0]+(Y-o[1])*d[1];b=(X-o[0])*e[0]+(Y-o[1])*e[1];jg=cv2.GaussianBlur(rs.randn(1,200).astype(np.float32),(0,0),1.3)[0];jg=jg/np.abs(jg).max()*4.2
    a2=a-np.where(a>0,np.interp(b,np.arange(200)-100.,jg),0);r=np.hypot(a2/al,b/aw);m=np.clip((1-r)*14,0,1);t=np.clip((r-.58)/.34,0,1)*(a>-2);c=np.array([10,9,10],np.float32)+(t*(.75+.25*np.sin(b*1.9+a*.5)))[...,None]*np.array([44,44,43],np.float32);c=c*(1-.6*np.clip((r-.93)/.07,0,1))[...,None];L=Lay(W,H);L.c=c.astype(np.float32);L.a=m.astype(np.float32);L.save(v+'_mth')
def cords():
    """두루마리에서 늘어진 꼰 끈 두 가닥: 원화 자리·빛깔 그대로, 가는 끈이 끊겨 점으로 떠 보이지 않게 굵기를 고르게"""
    H,W=art('S').shape[:2];k=4;x0,y0,x1,y1=600,430,680,570;im=np.zeros(((y1-y0)*k,(x1-x0)*k,3),np.float32);al=np.zeros(im.shape[:2],np.float32);Y,X=np.mgrid[0:im.shape[0],0:im.shape[1]].astype(np.float32)
    for P,w,ph in (([(639,458),(636,474),(634,490),(633,503),(629,515),(627,526)],2.9,.8),([(652,440),(647,456),(645,474),(646,494),(647,512),(643,527),(641,543)],3.4,0.)):
        q=np.array(P,float);t=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];u=np.linspace(0,t[-1],220)
        cx,cy=(np.interp(u,t,q[:,i]) for i in(0,1));g=np.ones(25)/25.;pad=lambda v:np.convolve(np.r_[np.full(12,v[0]),v,np.full(12,v[-1])],g,'valid');cx,cy=pad(cx),pad(cy);px,py=(cx-x0)*k,(cy-y0)*k
        D=np.full(al.shape,1e9,np.float32);U=np.zeros_like(D);S=np.zeros_like(D);tx,ty=np.gradient(px),np.gradient(py);n=np.hypot(tx,ty)+1e-6
        for i in range(len(u)):
            d=np.hypot(X-px[i],Y-py[i]);m=d<D;D=np.where(m,d,D);U=np.where(m,u[i],U);S=np.where(m,((X-px[i])*-ty[i]+(Y-py[i])*tx[i])/n[i],S)
        e=t[-1]-U;wd=w*k*(1+.55*np.exp(-((e-9)/2.6)**2)+.25*np.clip((8-e)/8,0,1))*(1-.35*np.clip((3-e)/3,0,1));r=np.abs(S)/wd;a=np.clip((wd-D)/1.6+.5,0,1);nz=np.random.RandomState(int(ph*10)+3);J=cv2.GaussianBlur(nz.rand(1,120).astype(np.float32),(0,0),.8)[0];J=(J-J.min())/np.ptp(J);j=np.interp(U,np.arange(120)*1.1,J);b=np.clip(.5+.5*np.sin(U*1.05+S/k*.9+ph+1.6*j),0,1)**1.3*(.25+.85*j);sh=np.clip(1-.75*r**2,0,1);c=(np.array([44,36,25],np.float32)+b[...,None]*np.array([112,100,64],np.float32))*(.45+.62*sh*np.clip(1.05+.25*(-S/wd),.6,1.3))[...,None]*np.clip(.35+U/14.,0,1)[...,None];c=c*(1-.72*np.clip((r-.66)/.26,0,1))[...,None]
        im=im*(1-a)[...,None]+c*a[...,None];al=al+a*(1-al)
    L=Lay(W,H);z=((x1-x0),(y1-y0));p=cv2.resize(im,z,interpolation=cv2.INTER_AREA);b=cv2.resize(al,z,interpolation=cv2.INTER_AREA);L.c[y0:y1,x0:x1]=p/np.maximum(b,1e-3)[...,None];L.a[y0:y1,x0:x1]=b;L.save('S_str')
if __name__=='__main__':
    for v in('SA','B'):mouth(v)
    mouth('SG',21.,21.,8.)      # 숙인 몸은 소매가 좁다: 넓으면 손목 옆 종이 위에 검은 점으로 비어져 나온다
    cords()
    A_=longarm();B_=paper();z=4;f=lambda G:cv2.resize(np.clip(G.bg((74,70,79)),0,255).astype(np.uint8),(G.W*z,G.H*z),interpolation=cv2.INTER_CUBIC);a,b=f(A_),f(B_);w=max(a.shape[1],b.shape[1]);o=np.zeros((a.shape[0]+b.shape[0]+8,w,3),np.uint8);o[:a.shape[0],:a.shape[1]]=a;o[a.shape[0]+8:,:b.shape[1]]=b;Image.fromarray(o).save(OUT9+'/q3.jpg',quality=93)
