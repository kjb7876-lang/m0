"""화형식당 앞치마 식객(R3452): 군복 위에 앞치마를 두르고 종이 봉투를 뒤집어쓴 손님. 두 손으로 큰 접시를 들어 올렸다가 모서리로 내리찍는다."""
from dkit import *
from dkit import _t
from PIL import Image
HERE=__import__('os').path.dirname(__import__('os').path.abspath(__file__))
def art():
    im=np.asarray(Image.open(HERE+'/diner-concept.png').convert('RGBA')).astype(np.float32);m=im[...,3]>200;ix=edt(~(edt(m)>3),return_distances=False,return_indices=True);return m,im[...,:3][ix[0],ix[1]]
def warp(A,Q,w,h,ev=.5):
    """원화의 네 모서리 Q 를 네모로 편다"""
    q=cv2.warpPerspective(np.clip(A[1],0,255).astype(np.uint8),cv2.getPerspectiveTransform(np.float32(Q),np.float32([(0,0),(w,0),(w,h),(0,h)])),(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32);return np.clip(even(q,ev,(h/5,w/5)),0,255)
def grid(a,i,G,U,w,cen=None,out=None,flat=False,ax=None):
    """점 그물 G[세로][가로] 을 겉면으로. cen 에서 바깥, flat 이면 면마다 각진 빛"""
    G=np.asarray(G,float);U=np.asarray(U,float);nv,nu=G.shape[:2];W=(lambda q,j,k:w) if isinstance(w,str) else w
    N=nz(np.cross(np.gradient(G,axis=0).reshape(-1,3),np.gradient(G,axis=1).reshape(-1,3))).reshape(G.shape);o=out if out is not None else G-(cen if cen is not None else G.reshape(-1,3).mean(0));s=1. if (N*o).sum()>=0 else -1.;N=N*s;F=[]
    if ax is not None:N[ax[0]]=ax[1]
    for r in range(nv-1):
        for c in range(nu-1):
            k=r*nu+c;f=[(k,k+nu,k+1),(k+1,k+nu,k+nu+1)];F+=f if s>0 else [q[::-1] for q in f]
    P=G.reshape(-1,3);WW=[W(P[j],j//nu,j%nu) for j in range(len(P))];WW=[{x:1.} if isinstance(x,str) else x for x in WW];F=np.array(F);U=U.reshape(-1,2)
    if flat:
        Pf=P[F];n=nz(np.cross(Pf[:,1]-Pf[:,0],Pf[:,2]-Pf[:,0]));ix=F.ravel();a.add(P[ix],np.repeat(n,3,0),np.arange(len(ix)).reshape(-1,3),i,U[ix],[WW[j] for j in ix])
    else:a.add(P,N.reshape(-1,3),F,i,U,WW)
    return N
def cloth(a,i,i2,G,U,w,out,th=.007):
    """앞뒤가 있는 천 한 장"""
    G=np.asarray(G,float);N=nz(np.cross(np.gradient(G,axis=0).reshape(-1,3),np.gradient(G,axis=1).reshape(-1,3))).reshape(G.shape);N=N*(1. if (N*out).sum()>=0 else -1.);A,B=G+N*th/2,G-N*th/2;grid(a,i,A,U,w,out=out);grid(a,i2,B,U,w,out=-np.asarray(out))
    for r in ([(j,0) for j in range(G.shape[0])],[(j,-1) for j in range(G.shape[0])],[(-1,k) for k in range(G.shape[1])]):
        e=np.array([[A[q],B[q]] for q in r]);u=np.array([[U[q],U[q]] for q in r]);c=e.mean((0,1));ed=np.array([[G[q]-G[(q[0],q[1]+(1 if q[1]==0 else -1)) if r[0][0]!=-1 else (-2,q[1])]]*2 for q in r]);grid(a,i,e,u,(lambda p,j,k,r=r:w(p,r[j][0]%G.shape[0],r[j][1]%G.shape[1])),out=ed)
KT=float(__import__('os').environ.get('KT','-45'))   # 쓰러지면 리본 끝이 등에 눕는다
def diner(fo):
    F=art();a=Asm();a.op=1;R=Rig();G=[];rg=np.random.default_rng(5)
    AR={n:[(.185,232,.10),(.272,299,-.045),(.224,322,.178),(.216,322,.235)] for n in 'LR'};LG={'L':[(.095,344,-.03),(.125,404,.07),(.125,462,-.02),(.125,480,.14)],'R':[(.095,344,-.03),(.125,404,.02),(.125,462,-.12),(.125,480,.04)]}
    w=skel(R,G,[(342,-.05),(316,-.04),(284,.01),(238,.085),(220,.13),(156,.24)],AR,LG)
    KH=lambda T,v,k=.55,sd=1:mean(mix(T,(0,0,0),0) if k==0 else (None,T[1]*(1-k)+cv2.resize(fab((82,76,54),sd,a=.10,s=(9,2.6),grain=.05)[1],T[1].shape[1::-1])*k),v,.15);JK=KH(mean(mat(F,395,300,470,440,3,2),76),76,.5,1);SL=KH(mean(mat(F,390,345,455,450,2,2),80),80,.6,2);TR=KH(mean(mat(F,335,575,385,680,2,2),70),70,.55,3);PT=mean(mat(F,362,805,425,880,2,2),118,.22);BT=mean(mat(F,355,900,455,955,3,2),58);HD=mean(mat(F,478,512,515,552,2,2),128,.12);RB=mean(mat(F,320,275,355,330,3,2),84,.2);AP=mean(mat(F,440,560,560,740,2,2),172,.10);BZ=fab((150,116,64),6);DK=fab((26,22,20),2);IN=mean(mat(F,625,98,665,125,3,2),66,.25);LC=fab((38,32,28),4)
    # 웃옷: 굽은 등
    f=shell(a,JK,[212,222,238,262,288,308,330,350],[.075,.150,.192,.190,.168,.176,.196,.200],[.07,.105,.138,.146,.128,.132,.145,.150],[.135,.115,.085,.045,.005,-.025,-.045,-.05],w,n=22,m=22);sf=None
    from scipy.interpolate import LinearNDInterpolator as I_,NearestNDInterpolator as N_
    P,N=a.P[-1],a.N[-1];m=N[:,2]>.05;fa,fb=I_(P[m][:,:2],P[m][:,2]),N_(P[m][:,:2],P[m][:,2]);sf=lambda x,y:float(fa(x,y)) if np.isfinite(fa(x,y)) else float(fb(x,y))
    m=N[:,2]<-.05;ba,bb=I_(P[m][:,:2],P[m][:,2]),N_(P[m][:,:2],P[m][:,2]);sb=lambda x,y:float(ba(x,y)) if np.isfinite(ba(x,y)) else float(bb(x,y))
    # 웃옷 자락: 앞이 트이고 뒤가 갈라진 치마 폭 두 장
    jn=a.tex(np.clip(JK[1]*.55,0,255));ji=a.tex(cv2.resize(JK[1],(320,160)))
    for s in (1,-1):
        g=np.radians(np.linspace(34,176,13))*s;v=np.linspace(0,1,6);Gd=[];U=[]
        for t in v:
            y=312+58*t;x,d,z=f(min(y,350));k=1.03+.10*t;Gd.append([V(np.sin(q)*x*k*(1+.022*np.sin(q*7)*t),Y(y),z+np.cos(q)*d*k*(1+.022*np.sin(q*7)*t)) for q in g]);U.append([(j/12,t) for j in range(13)])
        Gd=np.array(Gd);cloth(a,ji,jn,Gd,np.array(U),lambda p,r,c:(lambda q,b_:{'hips':1-q*b_,('thL' if p[0]>0 else 'thR'):q*b_+1e-6})(min(.97,((18+58*r/5)/132)**.42*1.02),np.clip((p[2]+.16)/.12,.35,1.)),Gd-V(0,0,-.03)*[1,0,1]*1-np.array([0,1,0])*Gd)
    # 등줄기 솔기, 주름
    rod(a,JK,[_t(V(0,Y(y),sb(0,Y(y))-.001)) for y in (222,245,270,300,330)],[1,1.8,1.8,1.6,1],'chest',n=12,m=5,fl=.7,wt=w)
    fold=lambda P_,r_,b='chest',S=sf,s=1:rod(a,JK,[_t(V(x,Y(y),S(x,Y(y))+s*.001)) for x,y in P_],r_,b,n=9,m=5,fl=.7,wt=w)
    for s in (1,-1):fold([(s*.172,240),(s*.13,262),(s*.10,286)],[.5,2.3,.5]);[fold([(s*x0,y0),(s*x1,y1),(s*x2,y2)],[.5,2.4,.5],S=sb,s=-1) for x0,y0,x1,y1,x2,y2 in ((.17,238,.12,254,.05,262),(.17,262,.11,280,.05,290),(.15,284,.10,300,.04,304))]
    # 목, 깃, 견장
    rod(a,HD,[(0,224,.13),(0,206,.165)],[12,11],'neck',n=4,m=12);loop(a,JK,V(0,Y(217),.135),V(0,1,.45),.098,.098,7,'neck',n=18,m=7)
    ci=sheet(JK)
    for s in (1,-1):
        leaf(a,ci,[(232,206),(286,200),(300,246),(262,276),(226,238)],4,'neck',V(s*.040,Y(219),.222),(256,212),M=np.diag([s,1,1])@(.62*fr(V(.45,.35,1),roll=-12)),R=3,tri=90,curl=-.5)
        c=V(s*.165,Y(223)+.006,.105);box(a,JK,c,(.055,.009,.032),'chest',M=rz(-s*24));ball(a,BZ,c+rz(-s*24)@V(-s*.030,.012,0),.013,'chest',ax=(0,1,0),sq=.6,n=4,m=8);[rod(a,LC,[_t(c+rz(-s*24)@V(-s*.055,.010,z_)),_t(c+rz(-s*24)@V(s*.055,.010,z_))],[.7,.7],'chest',n=3,m=4) for z_ in (-.026,.026)]
    # 앞치마: 결 = 원화의 흰 천, 접힌 그늘과 찻물·그을음 얼룩
    def apron(h,w_,seed,st):
        q=cv2.resize(AP[1],(w_,h),interpolation=cv2.INTER_CUBIC)*(1+noise(h,w_,(h/9,w_/40),seed,.05))[...,None];yy,xx=np.mgrid[0:h,0:w_]
        for x,y,r,k,c in st:
            n_=noise(h,w_,r*.5,seed+int(x*99),.30);d=np.hypot((xx-x*w_)/1.1,yy-y*h)/r+n_;t=np.clip(1.15-d,0,1)*k;rim=np.exp(-((d-1.)/.13)**2)*k*.45;t=np.clip(t*.60+rim,0,.8)[...,None];q=q*(1-t)+q*np.array(c,float)/150*t
        fl_=np.interp(xx/w_+.02*np.sin(yy/h*4),np.linspace(0,1,41),gf(np.random.default_rng(seed+7).normal(size=41),1.1)*1.9)*np.clip(yy/h*1.5,.15,1);q=q*(1+.17*np.clip(fl_,-1.6,1.1))[...,None]
        return np.clip(q,0,255)
    TE,SO=(122,98,70),(70,66,60);ai=a.tex(apron(256,384,3,[(.30,.55,30,.75,TE),(.58,.70,36,.8,TE),(.46,.32,16,.6,TE),(.80,.85,34,.7,SO),(.14,.92,30,.7,SO),(.70,.30,14,.5,SO),(.50,1.,30,.55,SO)]));an=a.tex(np.clip(AP[1]*.80,0,255));bi=a.tex(apron(160,160,8,[(.72,.72,20,.5,TE),(.2,.95,15,.5,SO)]))
    for t_ in range(3):R.add('ap%d'%t_,V((t_-1)*.17,Y(312),.10 if t_==1 else .04),V((t_-1)*.20,Y(434),.16 if t_==1 else .06),'hips')
    nu,nv=29,12;g=np.radians(np.linspace(-116,116,nu));Gd=[];U=[]
    for r in range(nv):
        t=r/(nv-1);y=294+(132+4*np.sin(np.arange(nu)*.7)*(t**3)+2*np.sin(np.arange(nu)*2.7+1)*(t**4))*t;x,d,z=f(300);k=1.10+.46*t**.9;row=[]
        for j,q in enumerate(g):
            q_=q*(1-.10*t);rip=1+(.085*np.sin(q*6.5+.6)+.050*np.sin(q*11+2))*t**.7;zz=z-.03*t;bu=np.sin(np.pi*min(1,t*1.15))**.7*.055+.085*t+.035*np.exp(-((t-.78)/.16)**2)*(.4+.6*abs(np.sin(q)));row.append(V(np.sin(q_)*(x+.035*np.sin(np.pi*min(1,t*1.2))+.030*np.exp(-((t-.72)/.2)**2))*k*rip,Y(y[j]),zz+np.cos(q_)*((d+.012)*k*rip+bu)))
        Gd.append(row);U.append([(j/(nu-1),t) for j in range(nu)])
    Gd=np.array(Gd)
    def wa(p,r,c):
        t=r/(nv-1);tw=min(.97,t**.42*1.02);q=(c/(nu-1)-.5)*2;sx=1/(1+np.exp(-p[0]*28));W={'hips':max(0,1-tw)+1e-6,'thL':tw*sx,'thR':tw*(1-sx)};e=np.clip(abs(q)*1.6-.1,0,1);W['ap1']=t*.10*(1-e);W['ap2' if q>0 else 'ap0']=t*.10*e+1e-6;return W
    out=Gd-V(0,0,-.02);out[...,1]=0;cloth(a,ai,an,Gd,np.array(U),wa,out,.016)
    # 가슴받이
    nb,mb=9,8;Gb=[];U=[]
    for r in range(mb):
        t=r/(mb-1);y=236+62*t;hw=.098+.060*t**1.2;Gb.append([V(x_,Y(y)-(.014*(1-t)*(1-(2*j/(nb-1)-1)**2)),sf(x_,Y(y))+.016+.004*np.sin(j*1.9+t*3)) for j,x_ in enumerate(np.linspace(-hw,hw,nb))]);U.append([(j/(nb-1),t) for j in range(nb)])
    Gb=np.array(Gb);cloth(a,bi,an,Gb,np.array(U),lambda p,r,c:w(p),np.tile(V(0,0,1),(mb,nb,1)),.008)
    # 어깨끈: 앞에서 넘어가 등 뒤 허리에서 모인다. 붉은 덧단
    for s in (1,-1):
        top=[V(s*.088,Y(238),sf(s*.088,Y(238))+.020),V(s*.100,Y(222),sf(s*.100,Y(222))+.016),V(s*.108,Y(216)+.012,.120),V(s*.104,Y(224),sb(s*.104,Y(220))-.012),V(s*.085,Y(240),sb(s*.085,Y(240))-.012),V(s*.050,Y(268),sb(s*.05,Y(268))-.012),V(s*.016,Y(294),sb(.016,Y(294))-.012)]
        pipe(a,AP,top,[7.6]*7,'chest',n=22,m=7,fl=.36,side=(0,0,1),wt=w);pipe(a,RB,[p+V(-s*.016,.001,0)+nzv(V(0,.2,p[2]-.09))*.004 for p in top],[1.8]*7,'chest',n=20,m=5,wt=w);ball(a,BZ,top[0]+V(0,-.014,.008),.016,'chest',ax=(0,0,1),sq=.55,n=5,m=9)
    # 허리띠와 뒤로 묶은 붉은 리본
    x,d,z=f(296);loop(a,RB,V(0,Y(296),z),V(0,1,0),x*1.12,d*1.14,5.2,'body',n=28,m=7);b0=V(0,Y(296),z-d*1.14-.02);ball(a,RB,b0,.034,'body',ax=(1,0,0),sq=1.,n=6,m=9)
    H=[];rn=a.tex(np.clip(RB[1]*.6,0,255));ri=a.tex(cv2.resize(RB[1],(200,60)))
    for s in (1,-1):
        c_,_=curve([b0+V(s*.01,0,-.01),b0+V(s*.085,.062,-.045),b0+V(s*.150,.040,-.050),b0+V(s*.145,-.022,-.048),b0+V(s*.075,-.026,-.035),b0+V(s*.012,0,-.018)],15);wd=np.interp(np.linspace(0,1,15),[0,.35,.5,.65,1],[.012,.034,.037,.034,.012]);R.add('rb'+'RL'[s>0],b0,b0+V(s*.14,.02,-.04),'body')
        Gr=np.array([[p+V(0,-u*q*.35,u*q)+V(0,0,0) for u in (-1,0,1)] for p,q in zip(c_,wd)]);cloth(a,ri,rn,Gr,np.array([[(j/14,k/2) for k in range(3)] for j in range(15)]),lambda p,r,c,b='rb'+'RL'[s>0]:b,Gr-(b0+V(s*.08,.01,-.04)),.008)
        L_=.34 if s>0 else .27;c_,_=curve([b0,b0+V(s*.045,-.05,-.055),b0+V(s*.085,-.05-L_*.5,-.070),b0+V(s*.115,-.03-L_,-.10)],10);b='rt'+'RL'[s>0];R.add(b,b0,c_[-1],'body');R.add(b+'2',c_[5],c_[-1],b)
        hw=np.linspace(.016,.036,10);Gr=np.array([[p+V(u*q,(.028*(1-abs(u)) if j==9 else 0),.007*np.sin(j*1.3+u)) for u in (-1,0,1)] for j,(p,q) in enumerate(zip(c_,hw))]);cloth(a,ri,rn,Gr,np.array([[(j/9,k/2) for k in range(3)] for j in range(10)]),lambda p,r,c,b=b:{b:1-min(1,max(0,(r-3)/4)),b+'2':min(1,max(0,(r-3)/4))+1e-6},np.tile(V(0,.1,-1),(10,3,1)),.008);H.append((b,180-s*20));H.append((b+'2',180-s*20))
    # 종이 봉투 머리: 네 모서리가 접힌 통, 구겨진 면, 찢긴 윗단, 속에 구겨 넣은 종이
    Mh=rx(23);c=V(0,Y(191),.255);R.add('bg',c+Mh@V(0,-.16,0),c+Mh@V(0,.18,0),'head');nu,nv=21,8;B1=warp(F,[(568,100),(671,146),(643,279),(526,223)],160,200,.35);B1=np.clip((164+(B1*164/B1.mean()-164)*.95)*np.array((1.02,1.,.94)),0,255);sd=np.clip(B1[:,::-1]*.93,0,255);bk=np.clip(np.roll(B1[::-1],40,1)*.96,0,255);TX=np.concatenate([B1,sd,bk,sd[:,::-1]],1);bti=a.tex(cv2.resize(TX,(640,220)))
    def bag(u,t,k=1.,cr=1.):
        """u 0~1 둘레(0 = 앞 왼쪽 모서리), t 0 아래 1 위"""
        q=(u%1)*4;i=int(q);v=q-i;hw,hd=.128,.112;C=[(-hw,hd),(hw,hd),(hw,-hd),(-hw,-hd)];p0,p1=np.array(C[i%4]),np.array(C[(i+1)%4]);p=p0*(1-v)+p1*v;e=(1-(2*v-1)**2);n_=np.array([p1[1]-p0[1],-(p1[0]-p0[0])]);n_=-n_/np.linalg.norm(n_);p=p+n_*e*.014;s=(.90+.17*t+.03*np.sin(3.2*t))*k;return V(p[0]*s,-.165+.345*t,p[1]*s)
    cr=rg.normal(size=(nv,nu));cr[:,-1]=cr[:,0];Gd=[];U=[]
    top=np.array([.012,.0,-.012,-.016,-.004,.014,.004,-.022,-.030,-.006,.016,.020,.008,-.010,.002,.012,.0,-.014,-.020,.002,.012]);bot=np.array([.012*np.sin(j*2.3) for j in range(nu)]);bot[-1]=bot[0]
    for r in range(nv):
        t=r/(nv-1);row=[]
        for j in range(nu):
            p=bag(j/(nu-1),t);corner=(j%5==0);d_=nzv(V(p[0],0,p[2]));p=p+d_*cr[r,j]*(.002 if corner else .0075)*(1. if r else .4);p[1]+=(top[j] if r==nv-1 else top[j]*.5 if r==nv-2 else bot[j] if r==0 else cr[r,(j*3)%nu]*.008);row.append(c+Mh@p)
        Gd.append(row);U.append([(j/(nu-1),1-t) for j in range(nu)])
    Gd=np.array(Gd);cc=c;grid(a,bti,Gd,U,'bg',out=(Gd-c)-((Gd-c)@(Mh@V(0,1,0)))[...,None]*(Mh@V(0,1,0)),flat=True)
    ii=a.tex(cv2.resize(np.clip(TX*np.linspace(.62,.16,TX.shape[0])[:,None,None],0,255).astype(np.uint8),(320,110)));ax_=Mh@V(0,1,0);Gi=Gd[nv-4:]-((Gd[nv-4:]-c)-((Gd[nv-4:]-c)@ax_)[...,None]*ax_)*.05;grid(a,ii,Gi,np.array(U[:4]) if 0 else [[(j/(nu-1),1-(r/3)) for j in range(nu)] for r in range(4)],'bg',out=-((Gi-c)-((Gi-c)@ax_)[...,None]*ax_))
    e_=np.array([[Gd[-1,j],Gi[-1,j]] for j in range(nu)]);grid(a,bti,e_,[[(j/(nu-1),.02),(j/(nu-1),.05)] for j in range(nu)],'bg',out=np.tile(ax_,(nu,2,1)))
    wi=a.tex(cv2.resize(IN[1],(120,80)));nc=13;Gc=[]   # 속에 구겨 넣은 종이
    for r in range(nc):Gc.append([c+Mh@V((k_/(nc-1)-.5)*.235,.095+rg.normal()*.020,(r/(nc-1)-.5)*.205) for k_ in range(nc)])
    grid(a,wi,np.array(Gc),[[(k_/(nc-1),r/(nc-1)) for k_ in range(nc)] for r in range(nc)],'bg',out=np.tile(ax_,(nc,nc,1)),flat=True)
    di=a.tex(np.full((16,16,3),(20,17,15),np.uint8));grid(a,di,np.array([[Gd[0,j],c+Mh@V(0,-.14,0)] for j in range(nu)]),[[(j/(nu-1),0),(j/(nu-1),1)] for j in range(nu)],'bg',out=np.tile(-ax_,(nu,2,1)))
    # 팔·손
    for s,n in ((1,'L'),(-1,'R')):
        P=arm(a,SL,SL,AR,(17,16.5,14.5,13,11),n,m=14);ball(a,SL,P[0]+V(s*.004,.0,0),.086,'ua'+n,n=8,m=13)
        for t,k,q_ in ((.40,.079,.5),(.88,.073,-.6)):u=P[0]*(1-t)+P[1]*t;loop(a,SL,u,nzv(P[1]-P[0])+V(.25*s,0,q_),k,k,2.6,'ua'+n,n=14,m=5)
        for t,k in ((.30,.070),):u=P[1]*(1-t)+P[2]*t;loop(a,SL,u,nzv(P[2]-P[1])+V(0,.5,0),k,k,2.6,'fa'+n,n=14,m=5)
        d=nzv(P[2]-P[1]);u=P[1]*.16+P[2]*.84;pipe(a,SL,[u-d*.034,u-d*.030,u+d*.030,u+d*.034],[11,13.4,13.4,11.5],'fa'+n,n=7,m=14);[ball(a,BZ,u+V(s*.066,0,0)+d*q,.010,'fa'+n,ax=(s,0,0),sq=.6,n=4,m=7) for q in (-.018,.018)]
        # 접시 테를 쥔 손: 손등은 바깥 아래, 엄지는 위
        h=V(s*.211,Y(322)+.004,.248);pipe(a,HD,[P[2]-d*.02,P[2]*.5+h*.5+V(s*.010,-.008,0),h+V(s*.004,-.020,.012)],[8.4,9.2,8.2],'ha'+n,n=9,m=11,fl=.8)
        for i in range(4):z_=-.030+i*.026;q=h+V(0,0,z_);pipe(a,HD,[q+V(s*.016,-.014,-.004),q+V(-s*.004,-.030,.004),q+V(-s*.040,-.028,.008),q+V(-s*.062,-.020,.008)],[4.6,4.7,4.3,3.2],'ha'+n,n=9,m=7)
        pipe(a,HD,[h+V(s*.018,.002,-.034),h+V(s*.006,.026,-.022),h+V(-s*.030,.028,-.004),h+V(-s*.052,.024,.004)],[5.2,5.4,4.7,3.4],'ha'+n,n=10,m=8)
        L=limb(a,TR,LG,(20,21,18.5,14.5,10.5),n,m=14)
        for t,k,q_ in ((.55,.103,.35),):u=L[0]*(1-t)+L[1]*t;loop(a,TR,u,nzv(L[1]-L[0])+V(.2*s,0,q_),k,k*.96,3.0,'th'+n,n=16,m=5)
        # 각반: 비스듬히 감은 천
        A_=L[1]*.70+L[2]*.30;Z_=L[2]+V(0,.045,0);pipe(a,PT,[A_+V(0,.01,0),A_*.6+Z_*.4,Z_],[14.6,14.2,11],'si'+n,n=9,m=14);t_=nzv(Z_-A_)
        for k_ in range(6):q=(k_+.4)/6+rg.uniform(-.03,.03);loop(a,PT,A_*(1-q)+Z_*q,t_+V(.16*s,0,.30+(-.5 if k_ in (1,4) else 0)),.083-.017*q,.083-.017*q,3.6,'si'+n,n=16,m=6)
        # 군화: 목, 앞코, 밑창, 끈
        x_,y_,z_=LG[n][2];x_*=s;rod(a,BT,[(x_,452,z_-.004),(x_,466,z_-.008)],[11.5,11.8],'ft'+n,n=5,m=13);shoe(a,BT,x_,z_,'ft'+n,L=.25,w=12.5,tw=.012);ball(a,BT,V(x_+s*.010,Y(478),z_+.180),.054,'ft'+n,ax=(0,0,1),sq=1.35,n=8,m=13,fl=1.);rod(a,DK,[(x_,485,z_-.070),(x_,485,z_-.055),(x_+s*.004,485,z_+.05),(x_+s*.010,485,z_+.17),(x_+s*.010,485,z_+.225),(x_+s*.010,484,z_+.238)],[6,10,10.6,12.6,9.5,5],'ft'+n,n=11,m=12,fl=.26,side=(0,1,0));rod(a,DK,[(x_,483,z_-.066),(x_,483,z_+.01)],[9.4,9.6],'ft'+n,n=4,m=10,fl=.5,side=(0,1,0))
        for k_ in range(4):q=V(x_,Y(456+k_*6),z_+.052+.024*k_);pipe(a,LC,[q+V(-.028,0,-.012),q+V(0,.008,.006),q+V(.028,0,-.012)],1.4,'ft'+n,n=6,m=4)
    # 접시: 넓은 테, 안쪽 굽, 뒤 받침. 긁힌 자국과 그을음
    c=V(0,Y(322)+.004,.266);R.add('pl',c-V(0,0,.12),c+V(0,0,.12),'haR');Mp=rx(9)
    q=cv2.warpPerspective(np.clip(F[1],0,255).astype(np.uint8),cv2.getPerspectiveTransform(np.float32([(487,515),(613,459),(740,520),(613,577)]),np.float32([(0,128),(128,0),(256,128),(128,256)])),(256,256),borderMode=cv2.BORDER_REFLECT).astype(np.float32);q=even(q,.7,(30,30));q=q*196/np.median(q);yy,xx=np.mgrid[0:256,0:256];rr_=np.hypot(xx-128,yy-128)/128;q=q*(1-.16*np.exp(-((rr_-.70)/.035)**2)+.10*np.exp(-((rr_-.76)/.04)**2)-.10*np.clip(rr_-.9,0,1)*8)[...,None];so=np.clip(noise(256,256,14,4,.5)-.45,0,1)[...,None]*.28;q=q*(1-so)+np.array((120,98,72.))*so
    pi_=a.tex(np.clip(q,0,255));n_=36;TT=np.linspace(0,2*np.pi,n_+1)
    for rows,sg in (([(.0,-.004),(.09,-.004),(.158,.0),(.172,.010),(.214,.026),(.236,.031),(.240,.026)],1),([(.240,.026),(.236,.018),(.172,-.012),(.122,-.024),(.116,-.032),(.0,-.030)],-1)):
        Gp=np.array([[c+Mp@V(.945*r*np.sin(t),y,.945*r*np.cos(t)) for t in TT] for r,y in rows]);grid(a,pi_,Gp,[[(.5+r/.48*np.sin(t),.5-r/.48*np.cos(t)) for t in TT] for r,y in rows],'pl',out=np.tile(Mp@V(0,sg,0),(len(rows),n_+1,1)),ax=(slice(0,2) if sg>0 else slice(-1,None),Mp@V(0,sg,0)))
    X=swing({},H,i_=4,w_=9,atk=(16,-26,9),d=24)
    for t_ in range(3):b='ap%d'%t_;X['Idle'][b]=wv(1.6,t_*.2,2.8);X['Walk'][b]=wv(5,.1+t_*.3,1.05);X['Attack'][b]=[(0,0),(.40,(7,0,0)),(.52,(-12,0,0)),(.68,(5,0,0)),(1.,0)]
    X['Idle']['bg']=[(0,0),(.7,(1.2,0,.8)),(1.4,0),(2.1,(-1.,0,-.8)),(2.8,0)];X['Hit']={'bg':[(0,0),(.08,(-9,0,5)),(.22,(4,0,-2)),(.44,0)]};X['Attack']['bg']=[(0,0),(.40,(-5,0,0)),(.54,(8,0,0)),(.70,(-2,0,0)),(1.,0)]
    for q in 'LR':X['Attack'].update({'ua'+q:[(0,0),(.54,0),(.62,(34,0,0)),(.72,(20,0,0)),(1.,0)],'ha'+q:[(0,0),(.54,0),(.62,(26,0,0)),(.72,(12,0,0)),(1.,0)]})   # 내리찍은 접시가 아래까지 이어진다
    for q in 'LR':X['Death'].update({'rt'+q:[(0,0),(.4,(-8,0,0)),(.85,(KT,0,0)),(1.6,(KT,0,0))],'rt'+q+'2':[(0,0),(.4,(-6,0,0)),(.85,(KT*.6,0,0)),(1.6,(KT*.6,0,0))]})
    return a,R,G,dict(X=X,pair=1,step=.18,WT=1.05,toe=14,lift=.09,aw=0,sway=.9,back=.14,lunge=.32,twist=0.,aim=0.,windarm=(-142,16,14),hitarm=(-62,34,14),GAIN=1.25,CR=-.1,CON=1.05,SAT=1.08,fall=78,drop=.64,drop2=.36)
