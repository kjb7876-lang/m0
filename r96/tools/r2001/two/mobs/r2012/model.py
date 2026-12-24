"""R2012 공중을 가르는 립스틱 탄환 — 2D 원화(r1395/071) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소, 허공에 떠 있음.
골 진 놋쇠 뚜껑, 덩굴무늬 보랏빛 몸통, 진홍 띠, 놋쇠 총구, 깎인 보랏빛 립스틱. 쏠 때 총구에서 놋쇠 꽃잎 넷이 뒤집혀 벌어지고 립스틱이 혀처럼 길어진다."""
from art import *
from free import *
D_='r1395/071-ep1b05-lipstick-bullet';S,F,B,A3,FA=Art(D_,'walk_side6'),Art(D_,'walk_down4'),Art(D_,'walk_up4'),Art(D_,'atk_side6',3),Art(D_,'atk_down6',3);M=Model();pi=math.pi;CY=389.;HC=.74;X0=240
def reg(A,n,x0,y0,x1,y1,**k):A.layer(n,[[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]],**k)
reg(S,'cap',96,344,158,434,soft=4,er=0);reg(S,'ring',160,336,178,444,soft=4,er=0);reg(S,'vine',181,342,299,436,soft=6,er=0);reg(S,'r2',302,342,313,436,soft=3,er=0);reg(S,'red',316,344,326,432,soft=3,er=0);reg(S,'noz',330,350,360,428,soft=4,er=0)
S.layer('lip',[[(363,357),(384,356),(417,376),(402,404),(380,420),(363,421)]],soft=4,er=1);B.layer('disc',[[(258+60*math.cos(a),381+58*math.sin(a)) for a in np.linspace(0,2*pi,40)]],soft=4,er=0)
A3.layer('pet',[[(332,366),(350,372),(372,392),(392,420),(414,430),(436,428),(424,444),(396,449),(364,440),(340,416),(330,390)]],soft=5,er=1);A3.layer('pin',[[(330,330),(334,300),(350,284),(378,276),(400,262),(402,250),(412,262),(404,284),(376,296),(362,318),(342,340)]],soft=5,er=1)
z=lambda x:(x-X0)/200;R=Rig();A_=R.add
A_('root',V(0,0,0),V(0,.1,0));A_('body',V(0,HC,-.05),V(0,HC,.2),'root');A_('noz',V(0,HC,z(326)),V(0,HC,z(360)),'body')
TH=[math.radians(a) for a in (45,135,225,315)]   # 꽃잎 자리(위에서 왼쪽으로 도는 각)
PC=[(.465,.185),(.50,.27),(.565,.365),(.665,.43),(.775,.475),(.85,.545),(.845,.625)]   # (z, 반지름) 활짝 편 꽃잎의 옆모습
rad=lambda a:V(math.sin(a),math.cos(a),0.)
for k,a in enumerate(TH):
    q=lambda i:V(0,HC,0)+rad(a)*PC[i][1]+Z*PC[i][0];A_('p%d'%k,q(0),q(3),'noz');A_('q%d'%k,q(3),q(6),'p%d'%k)
A_('l1',V(0,HC,z(352)),V(0,HC,z(376)),'noz');A_('l2',V(0,HC,z(378)),V(0,HC+.02,z(400)),'l1');A_('l3',V(0,HC+.03,z(400)),V(0,HC+.06,z(418)),'l2')
R.scaled=('body','l1','l2','l3')+tuple('p%d'%k for k in range(4))
def flat(gain=1.,amt=.8,extra=None):
    """원화 둥근 명암을 펴고(줄마다 평균 밝기를 맞춤) 결만 남긴다"""
    def f(c,H,W,hm,wm,rs):
        l=c.mean(2).mean(0);l=cv2.GaussianBlur(l[None].astype(np.float32),(0,0),max(1.,W/40))[0];c=c*((l.mean()/(l+8))**amt)[None,:,None]*gain;return extra(c,H,W,rs) if extra else c
    return f
def lathe(prof,W,name,A=S,nu=32,nv=None,g=1.,amp=.80,x=None,bump=None,fn=None,tag='brass',dens=1.6,ao=.4,inside=False,top=.45):
    """축(+Z) 둘레로 돌린 몸. prof [(화소 x, 반지름 화소)], x = 쓸 원화의 x 범위(없으면 제자리), 결은 반 바퀴마다 거울"""
    pr=np.array(prof,float);n=nv or len(pr);t=np.linspace(0,len(pr)-1,n);q=np.stack([np.interp(t,range(len(pr)),pr[:,i]) for i in (0,1)],1);an=np.linspace(0,2*pi,nu+1);P=np.zeros((n,nu+1,3));G=np.zeros((n,nu+1,2));O=np.zeros_like(P);dr=np.gradient(q[:,1]);dz=np.gradient(q[:,0]);d=np.r_[0,np.cumsum(np.hypot(np.diff(q[:,0]),np.diff(q[:,1])))]
    for i in range(n):
        xx=q[i,0] if x is None else x[0]+(x[1]-x[0])*d[i]/max(d[-1],1e-6);rr=q[i,1]/200*(1 if bump is None else bump(an,i/(n-1)))
        for j,a in enumerate(an):
            u=1-2*(a/pi if a<=pi else 2-a/pi);r_=rr if np.ndim(rr)==0 else rr[j];P[i,j]=V(0,HC,z(q[i,0]))+rad(a)*r_;G[i,j]=(xx,CY-52*amp*u);O[i,j]=rad(a)*(dz[i]+1e-3)-Z*dr[i]
    P[:,-1]=P[:,0];M.add(P,W,art([(A,name,G,np.ones(G.shape[:2]))],g,ao,top,fn=fn or flat()),(-O if inside else O),True,dens,tag)
bd={'body':1.};nz_={'noz':1.};NF=20
def flute(c,H,W,rs):
    x=(np.arange(W)+.5)/W*NF*2*pi;s=.5+.5*np.cos(x);y=np.linspace(0,1,H)[:,None];k=np.clip(np.minimum((y-.10)/.10,(.93-y)/.07),0,1);v=.40+.86*s**.8;v=v+.28*np.clip(np.cos(x-.7),0,1)**6;return c*(1-k+k*v[None])[...,None]
# 뒤 뚜껑: 원판, 어깨, 골 진 통
an=np.linspace(0,2*pi,33);rr=[0.004,16,30,40,45];xx=[92,92,92.5,94,97];P=np.array([[V(0,HC,z(x))+rad(a)*r/200 for a in an] for x,r in zip(xx,rr)]);G=np.array([[(258-r*1.28*math.sin(a),381-r*1.24*math.cos(a)) for a in an] for r in rr]);M.add(P,bd,art([(B,'disc',G,np.ones(G.shape[:2]))],1.05,.3,.2),-Z,True,1.8,'disc')
lathe([(97,45),(99,47),(102,46),(106,49),(113,52.5),(118,54)],bd,'ring',x=(162,176),nv=9,g=.95)
lathe([(118,54),(121,54.5),(140,55),(156,55),(159,55)],bd,'ring',x=(164,172),nu=80,nv=7,g=1.02,bump=lambda a,v:1-.075*(.5-.5*np.cos(NF*a))*float(np.clip(min(v/.12,(1-v)/.08),0,1)),fn=flat(1.,.8,flute),dens=2.)
lathe([(159,55),(160,58.5),(163,60.5),(169,61.5),(175,60.5),(178,58),(179,55)],bd,'ring',x=(160,178),nv=13,g=1.08)
def gild(c,H,W,rs):   # 덩굴 금박을 또렷하게
    w=np.clip((c[...,0]-c[...,2]-14)/40,0,1)[...,None];return c*(1+.42*w)*(1-.10*(1-w))
lathe([(179,54.5),(200,55),(240,55.3),(280,55),(301,54.5)],bd,'vine',nu=40,nv=9,g=1.22,amp=.86,fn=flat(1.,.75,gild),tag='vine',dens=2.6)
lathe([(301,54),(302.5,57),(307,58),(312,57),(314,53)],bd,'r2',nv=9,g=1.1);lathe([(314,52.5),(316,53.5),(321,54),(326,53),(328,50)],bd,'red',nv=7,g=1.15,fn=flat(1.1,.8));lathe([(327,50),(328,53),(330.5,53.5),(333,52),(334,48)],bd,'r2',nv=7,g=1.08)
lathe([(333,46.5),(345,46.5),(355,47),(358,49),(362,50),(365,48.5),(366,45),(365,42)],nz_,'noz',x=(330,360),nv=17,g=1.12);lathe([(365,42),(360,40.5),(348,40),(338,38)],nz_,'noz',x=(358,334),nv=6,g=.30,inside=True,tag='bore',ao=.6)
P=np.array([[V(0,HC,z(340))+rad(a)*r/200 for a in an] for r in (.01,42)]);M.add(P,nz_,art([(S,'noz',np.full((2,33,2),(345.,389.)),np.ones((2,33)))],.16,.6,.2),Z,True,.5,'bore')
# 립스틱: 여덟 모로 깎은 몸, 비스듬히 자른 끝
LP=[(343,33,0),(356,33.5,0),(368,33.5,0),(378,32,1),(388,27,3),(398,20,6),(408,12,9.5),(415,5,12.5),(418.5,.4,13.5)];n=26;tq=np.linspace(0,len(LP)-1,n);L=np.stack([np.interp(tq,range(len(LP)),[l[i] for l in LP]) for i in range(3)],1);N8=8;am=np.linspace(0,2*pi,N8*4+1);oct_=lambda a:math.cos(pi/N8)/math.cos(((a+pi/N8)%(2*pi/N8))-pi/N8)
wl=lambda p,i=0,j=0:ramp(p[2],[(z(368),'l1'),(z(380),'l2'),(z(394),'l2'),(z(406),'l3')])
P=np.zeros((n,len(am),3));G=np.zeros((n,len(am),2));O=np.zeros_like(P)
for i,(x,r,dy) in enumerate(L):
    for j,a in enumerate(am):
        k=.55*oct_(a)/oct_(pi/N8)*1.03+.45;kk=1.;P[i,j]=V(0,HC+dy/200,z(x))+rad(a)*(r*k/200)*kk;yy=CY-dy-r*k*math.cos(a)*.93;G[i,j]=(max(x,365),yy);O[i,j]=rad(a)+Z*(.2 if x<376 else .9)
P[:,-1]=P[:,0]
def wax(c,H,W,hm,wm,rs):
    x=(np.arange(W)+.5)/W*N8;e=np.exp(-((x-np.round(x))/.045)**2);sh=(.86+.2*((np.floor(x).astype(int)*5)%7)/6)[None,:];y=np.linspace(0,1,H)[:,None];return c*(sh*(1+.34*e[None]*np.clip((y-.25)/.2,0,1)))[...,None]
M.add(P,wl,art([(S,'lip',G,np.ones(G.shape[:2]))],1.06,.3,.35,fn=wax),nz(O),True,3.,'lip')
# 꽃잎 넷
C_=cat(np.array(PC),np.linspace(0,len(PC)-1,15));WP=np.interp(np.linspace(0,1,15),[0,.12,.35,.6,.82,1.],[.115,.145,.155,.115,.055,.004]);TG=nz(np.gradient(np.c_[C_,np.zeros(15)],axis=0));ga=cat(np.array([(336,372),(341,394),(352,416),(372,434),(396,441),(418,438),(434,430)],float),np.linspace(0,6,15));gw=np.interp(np.linspace(0,1,15),[0,.35,.7,1],[7,13,9,1.5]);gt=nz(np.gradient(np.c_[ga,np.zeros(15)],axis=0))
gi=cat(np.array([(338,332),(344,312),(356,296),(378,286),(396,274),(405,264),(406,256)],float),np.linspace(0,6,15));gq=nz(np.gradient(np.c_[gi,np.zeros(15)],axis=0))
for k,a in enumerate(TH):
    r_=rad(a);s_=nz(np.cross(Z,r_));u=np.linspace(-1,1,7);P=np.zeros((15,7,3));G=np.zeros((15,7,2));GI=np.zeros((15,7,2));N=np.zeros_like(P)
    for i in range(15):
        c=V(0,HC,0)+r_*C_[i,1]+Z*C_[i,0];t=Z*TG[i,0]+r_*TG[i,1];nn=r_*TG[i,0]-Z*TG[i,1]
        for j,v in enumerate(u):P[i,j]=c+s_*(WP[i]*v)-nn*(.30*WP[i]*v*v);G[i,j]=ga[i]+np.array([-gt[i,1],gt[i,0]])*gw[i]*v;GI[i,j]=gi[i]+np.array([-gq[i,1],gq[i,0]])*gw[i]*.8*v;N[i,j]=nn
    def edge_(c,H,W,hm,wm,rs):x=np.abs(np.linspace(-1,1,W))[None,:,None];return c*(1+.30*np.clip((x-.80)/.14,0,1)-.10*np.clip((.5-x)/.5,0,1))
    quad(M,G,P,(lambda p,i,j,k=k:ramp(float(i),[(5,'p%d'%k),(9,'q%d'%k)])),A3,'pet',N,g=.94,thick=.016,tag='petal',dens=2.2,back=(A3,'pin',GI),gb=.95,fn=edge_)
if __name__=='__main__':print(M.tris(),len(M.parts))
