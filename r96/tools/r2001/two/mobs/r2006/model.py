"""R2006 추녀의 한탄 — 2D 원화(r1395/065) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소.
얼굴 없는 보랏빛 두건, 앞으로 늘어진 너울, 등 뒤로 둥글게 말린 천 고리, 뒤로 흩날리는 해진 치마."""
from hum import *
from worm import cr
from cloth import ribbon,planar
D_='r1395/065-ep1b03-lament-phantom';S,B=Art(D_,'walk_side6'),Art(D_,'walk_up4');M=Model();pi=math.pi
S.layer('all',[[(100,90),(400,90),(400,470),(100,470)]],soft=5);B.layer('all',[[(100,90),(400,90),(400,470),(100,470)]],soft=5)
S.layer('hood',[[(300,120),(326,110),(350,122),(364,166),(346,158),(326,162),(306,178),(292,196),(276,180),(286,150)]],soft=8);S.layer('veil',[[(326,166),(346,160),(360,172),(350,200),(343,232),(336,250),(318,222),(316,186)]],soft=4)
B.layer('hood',[[(196,130),(226,110),(254,132),(262,160),(256,205),(226,236),(200,205),(176,184)]],soft=8);B.layer('body',[[(200,190),(226,150),(258,200),(262,260),(290,330),(280,390),(226,400),(180,380),(196,280)]],soft=8)
S.layer('body',[[(250,210),(300,215),(345,290),(345,350),(330,400),(290,420),(262,370),(286,310),(268,250)]],soft=8)
y0=478;c=lambda x,y,w=0.:V(w,(y0-y)/200,(x-300)/195);R=Rig();A=R.add
SP=[(300,178),(296,225),(300,272),(298,322),(276,372),(236,424)];K=[c(*q) for q in SP]
A('root',V(0,0,0),V(0,.1,0));A('body',K[1],K[0],'root');A('head',c(312,182),c(322,120),'body');A('veil',c(338,166),c(334,240),'head');A('s1',K[2],K[3],'body');A('s2',K[3],K[4],'s1');A('s3',K[4],K[5],'s2')
RY=math.radians(36);rd=V(-math.sin(RY),0,-math.cos(RY));RC=[(262,168),(222,172),(186,196),(168,236),(172,276),(198,306),(236,312),(268,298)];RP=lambda x,y,w=0.:c(262,y)+rd*((262-x)/195*1.10)+V(math.cos(RY),0,-math.sin(RY))*w
A('r0',c(268,172),RP(222,172),'body')
for i,(q,n) in enumerate(((RC[1],RC[2]),(RC[2],RC[3]),(RC[3],RC[4]),(RC[4],RC[5]),(RC[5],RC[6]),(RC[6],RC[7]))):A('r%d'%(i+1),RP(*q),RP(*n),'r%d'%i)
for s in 'LR':A('w'+s,c(296,196)+V(SX[s]*.13,0,0),c(290,270)+V(SX[s]*.2,0,0),'body')
R.scaled=('body','s1','s2','head','r0')
ys=[(-K[1][1]-.03,'body'),(-K[2][1]+.02,'s1'),(-K[3][1]+.02,'s2'),(-K[4][1]+.02,'s3')]
sw=lambda y:ramp(-y,ys)
# 몸 기둥(천 속): 허리가 잘록하고 아래로 퍼짐
rx=[.17,.135,.145,.18,.19,.10];rz=[.15,.12,.135,.165,.16,.08]
limb(M,K,{'S':(S,'body',[(290,212,18),(292,235,18),(300,275,22),(305,315,24),(298,350,24),(290,385,20)]),'B':(B,'body',[(228,180,26),(228,215,26),(226,260,26),(228,310,34),(228,350,38),(226,385,34)])},lambda p,i,j:sw(p[1]),nu=30,nv=30,wide=rx,deep=rz,g=.86,tag='core',cap=(.02,.0),bump=lambda a,v:1+.07*np.cos(7*a+5*v))
iS=lambda p:(300+p[2]*195,y0-p[1]*200);iB=lambda p:(226-p[0]*205,y0-p[1]*200);VW=lambda:[(S,'all',iS,lambda n:abs(n[0])),(B,'all',iB,lambda n:abs(n[2])*.85)]
planar(M,VW(),g=.92,relief=.022)
SA=lambda t:cat(np.array(K),np.array([t*(len(K)-1)]))[0];rf=lambda q,t:float(np.interp(t*(len(q)-1),range(len(q)),q))
def shade(a0,a1,v=1.):
    def f(c,H,W,hm,wm,r):t=np.linspace(0,1,H)[:,None,None];return c*(a0+(1-a0)*np.clip(t/a1,0,1)**1.3)*v
    return f
# 치마와 몸을 감은 너울: 원화의 자락을 그 자리 그대로 세우고, 좌우로 벌려 부피를 만든다
AX=(0.,c(300,300)[2]);W2=lambda p,i,j:sw(p[1])
ST=[ # 넓은 천 주름 일곱 가닥(좌우 쌍): 길(반폭은 넓게), 옆 거리, 돌림 각
 ([(320,322,14),(314,372,24),(284,414,26),(244,440,20),(196,454,5)],(.13,.17,.18,.15,.10),(4,)),
 ([(304,316,14),(290,358,25),(252,390,26),(204,406,18),(158,416,4)],(.13,.155,.165,.15,.11),(9,)),
 ([(294,292,13),(274,330,24),(238,354,23),(196,366,15),(160,374,4)],(.13,.150,.160,.15,.11),(17,)),
 ([(332,322,13),(338,364,22),(330,404,20),(302,434,12),(282,446,4)],(.13,.16,.16,.13,.10),(-24,)),
 # 몸통을 비스듬히 감아 내리는 넓은 자락
 ([(280,186,6),(278,244,22),(294,288,25),(318,322,20),(336,352,5)],(.12,.14,.16,.165,.15),(0,)),
 ([(304,178,6),(318,230,18),(338,270,19),(348,308,14),(350,338,4)],(.12,.13,.14,.13,.11),(-24,)),
]
for i,(q,o,tn) in enumerate(ST):
    for k,a_ in enumerate(tn):
        for m in (1,-1):ribbon(M,S,'all',q,c,o,W2,side=m,turn=a_+(4 if m>0 else 0),axis=AX,seed=i*10+k*2+(m>0),lift=.004*i,g=1.04-.05*(k%2),nu=8,nv=12,root=.74 if i<4 else .88,wave=.010,rag=.025,camber=.62)
# 등 한가운데 자락(뒤 그림)
for i,(q,L,wd,y,z) in enumerate((((226,150),(226,250),.20,0,0),)):pass
SK={'B1':(B,(206,236),(168,300),12),'B2':(B,(214,270),(190,372),22),'B4':(B,(232,236),(240,340),24),'B6':(B,(214,340),(196,410),13),'B7':(B,(226,310),(236,424),28)}
def plate(nm,t,az,L,wd,fl,rr=1.,curl=0.,cb=.30,g=1.02,prof=(.55,.95,1.,.86,.62,.30,.06),sh=(.55,.4),lean=0.):
    AA,p0,p1,hw=SK[nm];C0=SA(t);ax=nz(SA(min(1,t+.05))-SA(max(0,t-.05)));fw=nz(Z-ax*(Z@ax));a=math.radians(az);o=X*math.sin(a)+fw*math.cos(a);sd=nz(np.cross(ax,o));P0=C0+(X*math.sin(a)*rf(rx,t)+fw*math.cos(a)*rf(rz,t))*rr;f=math.radians(fl);l=math.radians(lean)*(1 if sd@fw<0 else -1)
    d=nz((ax*math.cos(l)+sd*math.sin(l))*math.cos(f)+o*math.sin(f));E1=P0+d*L*.5;leaf(M,AA,'all',p0,p1,hw,P0,d,o,L,wd,sw(P0[1]*.6+E1[1]*.4),curl=curl,camber=cb,g=g,prof=prof,nu=6,fn=shade(*sh),thick=.010)
for nm,t,az,L,wd,f in (('B7',.72,180,.66,.20,16),('B4',.34,176,.66,.17,10)):plate(nm,t,az,L,wd,f,1.05)
for m_ in (1,-1):
    for nm,t,az,L,wd,f in (('B7',.62,46,.60,.15,13),('B6',.70,88,.50,.13,15),('B2',.58,128,.62,.15,14)):plate(nm,t,m_*az,L,wd,f,1.06,curl=-.05,lean=3)
for nm,t,az,L,wd,f in (('B7',.74,0,.46,.17,6),('B2',.36,4,.62,.16,8)):plate(nm,t,az,L,wd,f,1.02)
# 두건: 정수리에서 어깨까지 덮는 천(앞은 열려 너울이 보임)
def folds(c,H,W_,hm,wm,r_):   # 정수리에서 퍼져 내려오는 주름: 골은 어둡고 등은 밝다
    v,u=np.mgrid[0:H,0:W_].astype(np.float32);v=v/H;u=u/W_;k=np.cos(2*np.pi*(9*u)+2.5*v+.9*np.sin(2*np.pi*u*2+3*v));a=np.clip((v-.06)/.22,0,1);return np.clip(c*(1-.10*(1-a)+a*(.20*np.clip(k,0,1)**2-.52*np.clip(-k-.25,0,1)/.75))[...,None],0,255)
H1={'head':1.};HC=[c(316,115),c(321,118),c(327,127),c(328,142),c(319,168),c(304,190),c(293,212)];hw_=lambda p,i,j:ramp(-p[1],[(-c(0,186)[1],'head'),(-c(0,214)[1],'body')])
limb(M,HC,{'S':(S,'hood',[(324,118,5),(326,122,13),(328,132,22),(328,148,30),(318,164,28),(304,180,18),(294,194,8)]),'B':(B,'hood',[(226,115,5),(226,119,14),(226,134,24),(226,152,32),(226,172,34),(226,194,32),(226,220,26)]),'F':(S,'hood',[(332,118,4),(334,122,10),(335,130,14),(336,140,18),(334,150,18),(330,160,16),(322,172,12)])},hw_,nu=32,nv=24,wide=[.055,.115,.170,.194,.194,.190,.165],deep=[.055,.125,.192,.214,.190,.160,.130],g=1.10,tag='hood',cap=(.02,.0),bump=lambda a,v:1+.05*min(1,v*1.6)*np.cos(9*a+2.5*v));planar(M,VW(),g=.98,relief=.010,fn=folds)
SH=[('hd',)]
# 두건 앞 처마와 너울 가닥
LF=(.55,.95,.9,.55,.03);TT=(.6,1.,.86,.62,.04)
HL=lambda nm,A_,p0,p1,hw,P0,d,n,L,wd,W,**k:leaf(M,A_,nm,p0,p1,hw,P0,d,n,L,wd,W,**{**dict(camber=.35,g=1.05,prof=LF,fn=shade(.35,.35),dens=1.8,thick=.010),**k})
# 앞으로 늘어진 두건 끝: 정수리에서 얼굴 자리를 지나 아래로 뾰족하게 처지는 넓은 천 한 장(가운데)과 양옆 처마
def drape(x0,w,path,pr,g=1.10,nm='hood',uv=((322,116),(326,168)),W=H1,cam=.55):
    """앞(+Z) 천: path = 원화 화소 자리들, w = 가운데 치우침(m), pr = 반폭(m)"""
    nv_,nu_=14,9;t=np.linspace(0,1,nv_);C_=cat(np.array([c(*q) for q in path]),t*(len(path)-1));T_=nz(np.gradient(C_,axis=0));P=np.zeros((nv_,nu_,3));G=np.zeros((nv_,nu_,2));O=np.zeros_like(P);q0,q1=np.array(uv,float);e=q1-q0;xx=np.array([-e[1],e[0]])/np.linalg.norm(e)
    for i in range(nv_):
        h=float(np.interp(t[i],np.linspace(0,1,len(pr)),pr));n=nz(np.cross(T_[i],X));n=n if n@V(0,.3,1)>0 else -n
        for j in range(nu_):u=2*j/(nu_-1)-1;P[i,j]=C_[i]+X*(x0+w*t[i]+h*math.sin(u*1.25)/math.sin(1.25))-n*(h*cam*(1-math.cos(u*1.25))/(1-math.cos(1.25)))+n*.006*math.cos(u*9);O[i,j]=nz(n+X*u*.8);G[i,j]=q0+e*t[i]*.96+xx*(25*u*max(.2,min(1,h/.15)))
    quad(M,G,P,W,S,nm,O.mean((0,1)),g=g,ao=.35,thick=.014,tag='drape',dens=2.0,fn=lambda c,H,W_,hm,wm,r_:np.clip(c*(lambda v,u:(1-.10*(1-v)+.16*np.cos(2*np.pi*3.5*u+1.5*v+.6)*np.clip(v*2.5,0,1)-.34*np.clip(-np.cos(2*np.pi*3.5*u+1.5*v+.6)-.45,0,1)*np.clip(v*2.5,0,1)))((np.arange(H)/H)[:,None],(np.arange(W_)/W_)[None])[...,None],0,255))
drape(0,0,[(320,112),(344,119),(361,137),(367,160),(364,186),(358,206)],[.10,.185,.200,.165,.095,.008],g=1.04)
for s in 'LR':
    m=SX[s]
    drape(m*.115,m*.045,[(322,112),(340,128),(344,152),(338,178),(328,204)],[.07,.115,.115,.085,.008],g=.98)
    for x,yy,w,L,wd,p0,p1,hw in ((344,168,.060,.40,.075,(340,172),(338,250),9),(328,172,.140,.40,.080,(326,176),(322,226),8)):HL('veil',S,p0,p1,hw,c(x,yy,m*w),V(m*-.02,-1,-.08),V(m*w*6,.1,.8),L,wd,{'veil':1.},g=1.02,fn=shade(.16,.62))
WS=lambda m:(lambda p,i,j:mix((max(0.,1-j*0-i/7.),{'body':1.}),(min(1.,i/7.),{'body':.45,'w'+('L' if m>0 else 'R'):.55})))
WH=lambda p,i,j:ramp(float(i),[(1.,'head'),(6.,'body')])
for m in (1,-1):
    for k,(q,o,w_,g_) in enumerate((   # 두건에서 어깨로, 다시 고리 위로 이어지는 긴 주름
        ([(304,152,12),(266,154,20),(230,168,20),(198,188,14),(172,210,4)],(.150,.165,.14,.10,.06),'s',1.10),
        ([(306,174,12),(276,190,20),(250,210,17),(230,228,5)],(.170,.185,.175,.14),'s',.98),
        ([(330,124,10),(308,146,19),(284,166,19),(256,182,5)],(.110,.178,.185,.15),'h',1.10))):
        ribbon(M,S,'all',q,c,o,{'s':WS(m),'h':WH,'f':(lambda p,i,j:{'head':1.})}[w_],side=m,seed=200+k*2+(m>0),g=g_,nu=8,nv=12,root=.88,wave=.006,rag=.012,camber=.7,lift=.004*k)
# 등 뒤 천 고리: 굵은 띠 하나와 가는 가닥 셋
def rw(f):
    x=min(max(f,0),1)*7;j=min(int(x),6);t=x-j;t=t*t*(3-2*t);b=lambda k:'r%d'%k if k<7 else 'body';return {b(j):1-t,b(j+1):t} if 0<t<1 else {b(j if t<=0 else j+1):1.}
def loop(pts,w0,hw,flat,g,n0=0.,n1=1.,nv=26,k=1.):
    Q=np.array([list(RP(x,y,w0+(.02*math.sin(3.*i))*k))+[x,y] for i,(x,y) in enumerate(pts)]);fr=np.linspace(0,1,nv);D,_=cr(Q,fr);C_=D[:,:3];px=D[:,3:5];T_=nz(np.gradient(C_,axis=0));tp=nz(np.gradient(px,axis=0));N_=V(math.cos(RY),0,-math.sin(RY));nu=10;P=np.zeros((nv,nu+1,3));G=np.zeros((nv,nu+1,2));O=np.zeros_like(P)
    for i,f in enumerate(fr):
        u=nz(np.cross(N_,T_[i]));n=np.array([tp[i][1],-tp[i][0]]);h=float(np.interp(f,np.linspace(0,1,len(hw)),hw))
        if (px[i]+n)@np.array([0,1.])>0 and 0:n=-n
        if u@(rd*(-n[0])+Y*(-n[1]))<0:u=-u
        for j in range(nu+1):
            a=TAU*j/nu;P[i,j]=C_[i]+u*(math.cos(a)*h/200)+N_*(math.sin(a)*h*flat/200);G[i,j]=px[i]+n*(math.cos(a)*h*.86);O[i,j]=u*math.cos(a)+N_*math.sin(a)
    M.add(P,[[rw(n0+(n1-n0)*f)]*(nu+1) for f in fr],art([(S,'all',G,np.ones(G.shape[:2]))],g,.35,.35),O,True,1.6,'ring')
def band_(cx,cy,a0,a1,nv,nu,th,g,n0,n1,w0=0.,rmin=34,rmax=100):
    """원화의 고리를 가장자리 해진 모양 그대로 오려, 앞뒤로 볼록한 천으로 세운다. 각은 화면 기준(오른쪽 0, 위 90)"""
    al=S.al;A_=np.linspace(math.radians(a0),math.radians(a1),nv);rs=np.arange(rmin,rmax,.5);ri=[];ro=[];K_=al.shape[0]/512.
    for a in A_:
        xs,ys_=cx+np.cos(a)*rs,cy-np.sin(a)*rs;v=al[np.clip((ys_*K_).astype(int),0,al.shape[0]-1),np.clip((xs*K_).astype(int),0,al.shape[1]-1)]>120;i=np.where(v)[0];ri.append(rs[i[0]] if len(i) else np.nan);ro.append(rs[i[-1]] if len(i) else np.nan)
    ri=np.array(ri);ro=np.array(ro);from scipy.ndimage import gaussian_filter1d as gf;ri,ro=[gf(np.interp(np.arange(len(q)),np.where(~np.isnan(q))[0],q[~np.isnan(q)]),2.6) for q in (ri,ro)];print('고리 안쪽',ri[::8].round(),'바깥',ro[::8].round());N_=V(math.cos(RY),0,-math.sin(RY));P=np.zeros((nv,2*nu+1,3));G=np.zeros((nv,2*nu+1,2));O=np.zeros_like(P);W_=[]
    for i,a in enumerate(A_):
        for j in range(2*nu+1):
            b=TAU*j/(2*nu);u=-math.cos(b);r=(ri[i]+ro[i])/2+(ro[i]-ri[i])/2*u;x,y=cx+math.cos(a)*r,cy-math.sin(a)*r;G[i,j]=(cx+math.cos(a)*((ri[i]+ro[i])/2+(ro[i]-ri[i])/2*u*.95),cy-math.sin(a)*((ri[i]+ro[i])/2+(ro[i]-ri[i])/2*u*.95));d=math.sin(b)*th*(1+.25*math.sin(9*a+3*u));P[i,j]=RP(x,y,w0+d);O[i,j]=N_*math.sin(b)+(rd*(-math.cos(a))+Y*math.sin(a))*u*.6
        W_.append([rw(n0+(n1-n0)*i/(nv-1))]*(2*nu+1))
    M.add(P,W_,art([(S,'all',G,np.ones(G.shape[:2]))],g,.35,.35),nz(O),True,2.0,'ring')
band_(222,234,46,318,64,6,.045,1.08,.0,1.)
loop([(262,186),(226,190),(196,212),(182,246),(186,280),(212,302),(246,300),(276,268)],.062,(7,7,5,4,4,5,5,4),.6,.95)
loop([(258,164),(216,166),(178,194),(158,238),(163,282),(194,316),(238,322),(282,304)],-.058,(7,7,5,4,4,5,6,4),.6,1.1)
for f0,(x,y),(x1,y1),L,p0,p1 in ((.25,(196,190),(150,262),.36,(186,200),(150,262)),(.42,(164,226),(158,300),.32,(172,240),(166,300)),(.12,(224,172),(170,212),.34,(232,180),(180,200))):
    HL('all',S,p0,p1,5,RP(x,y,-.03),RP(x1,y1,-.03)-RP(x,y,-.03),-nz(RP(x1,y1)-c(262,250))*1.,L,.036,rw(f0),g=1.14)
if __name__=='__main__':print(M.tris(),len(M.parts))
