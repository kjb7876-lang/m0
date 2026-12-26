"""R2028 설원 잠복 보행기 — 2D 원화(r1395/084) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소.
납작 엎드린 여섯 다리. 바위 판을 지붕처럼 겹쳐 인 등딱지(오른쪽 뒤 판에 짐승 발자국), 그 밑의 소용돌이 힘줄 배, 감긴 힘줄 밑동과 밝은 판 마디, 어두운 갈고리 발톱."""
from art import *
from mo import *
import quad as QD
LEG=QD.LEG=('FR','FL','MR','ML','BR','BL');SX=QD.SX
D_='r1395/084-ep1b09-snowfield-lurking-walker';S,F,B=Art(D_,'walk_side6'),Art(D_,'walk_down4'),Art(D_,'walk_up4');M=Model();pi=math.pi
LGS=dict(F=((.27,.50,.40),(.43,.625,.66),(.50,.33,.86),(.52,.0,.99)),M=((.36,.50,.04),(.66,.64,.09),(.84,.34,.14),(.91,.0,.17)),B=((.30,.50,-.38),(.55,.64,-.64),(.70,.34,-.80),(.77,.0,-.90)))
R=Rig();A_=R.add;A_('root',V(0,0,0),V(0,.1,0));A_('hips',V(0,.55,-.30),V(0,.58,.15),'root');A_('chest',V(0,.58,.15),V(0,.60,.45),'hips');A_('neck',V(0,.56,.45),V(0,.54,.55),'chest');A_('head',V(0,.54,.55),V(0,.48,.76),'neck');R.LG={};R.scaled=('root',)
for k in LEG:
    q=[V(*p)*V(SX[k[1]],1,1) for p in LGS[k[0]]];R.LG[k]=q;A_('u'+k,q[0],q[1],'chest' if k[0]=='F' else 'hips');A_('l'+k,q[1],q[2],'u'+k);A_('f'+k,q[2],q[3],'l'+k)
R.digi=LEG
for n,a,b in (('sF',(0,.86,.10),(0,.95,.4)),('sB',(0,.86,-.15),(0,.9,-.5)),('sR',(-.3,.8,-.1),(-.6,.6,-.1)),('sL',(.3,.8,-.1),(.6,.6,-.1))):A_(n,V(*a),V(*b),'chest' if n=='sF' else 'hips')
# 원화 판 조각: 이름 → (그림, 네 모서리 왼위·오른위·오른아래·왼아래, 가리개)
PL=dict(A=(S,[(262,282),(304,279),(372,310),(332,320)]),B=(S,[(108,306),(212,303),(232,331),(112,337)]),C=(S,[(246,316),(282,322),(326,335),(270,346)]),D=(S,[(338,338),(368,333),(397,351),(388,359)]),E=(S,[(150,282),(200,279),(222,288),(200,290)]),
 FA=(F,[(256,208),(306,205),(346,244),(302,254)]),FC=(F,[(234,246),(254,247),(280,285),(246,288)]),FD=(F,[(300,278),(346,270),(355,300),(322,316)]),FE=(F,[(196,205),(232,193),(246,202),(212,216)]),
 BA=(B,[(166,224),(262,180),(312,216),(196,248)]),BC=(B,[(204,262),(262,250),(270,280),(222,282)]),BD=(B,[(290,262),(318,250),(342,276),(294,296)]),BE=(B,[(322,205),(356,225),(396,240),(350,254)]))
for n,(a,q) in PL.items():
    c=np.mean(q,0);a.layer(n,[[tuple(c+(np.array(p)-c)*1.10) for p in q]],soft=6,er=0)
S.layer('coil',[[(268,372),(290,362),(320,366),(338,400),(362,408),(364,432),(340,444),(318,436),(302,408),(280,412),(262,400)]],soft=5);S.layer('belly',[[(150,350),(250,360),(300,360),(390,374),(384,396),(340,400),(300,404),(255,416),(150,412),(118,392),(134,360)]],soft=6)
F.layer('seg',[[(174,344),(196,340),(200,396),(162,396)]],soft=4);F.layer('claw',[[(164,402),(194,402),(192,430),(182,482),(170,440)]],soft=4,er=0);F.layer('nose',[[(222,316),(292,310),(300,350),(220,356)]],soft=5)
S.layer('seg',[[(100,364),(126,366),(100,392),(66,414),(52,406),(70,384)]],soft=4)
# ---------- 등딱지 ----------
C0=V(0,.665,-.03);AX=V(.60,.385,.82)
def dome(az,el,k=0.):
    a,e=math.radians(az),math.radians(el);d=V(math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e));d=V(np.sign(d[0])*abs(d[0])**.92,d[1],d[2]);ay=AX[1] if e>0 else .26;p=C0+d*V(AX[0],ay,AX[2]);n=nz(d/V(AX[0],ay,AX[2]));return p+n*k,n
rs=np.random.RandomState(8)
def slab(pf,uv,W,nu=13,nv=6,g=1.,th=.050,lift=(.0,.055),jag=.028,flip=False,tag='plate',paw=False,cover=.30):
    """겹친 바위 판 한 장. pf(u,v)→(자리, 바깥). v 0 = 위(윗판에 덮임) 1 = 아래 가장자리(들리고 깨짐)"""
    a,q=PL[uv];q=np.array(q,float);q=q[[1,0,3,2]] if flip else q;P=np.zeros((nv,nu,3));N=np.zeros_like(P);G=np.zeros((nv,nu,2));j1=rs.uniform(-1,1,nu);j1[1:-1]=.35*j1[1:-1]+.65*np.interp(np.arange(1,nu-1),np.arange(0,nu,2),rs.uniform(-1.3,1.3,len(np.arange(0,nu,2))));js=rs.uniform(-1,1,(nv,2))
    for i,v in enumerate(np.linspace(0,1,nv)):
        for j,u in enumerate(np.linspace(0,1,nu)):
            v_=v+jag*j1[j]*2.2*smooth(np.clip((v-.45)/.55,0,1));u_=u+(jag*js[i,0]*1.2 if j==0 else jag*js[i,1]*1.2 if j==nu-1 else 0);p,n=pf(u_,v_);h=lift[0]+(lift[1]-lift[0])*v**1.2+.012*math.sin(pi*u)*math.sin(pi*v);P[i,j]=p+n*h;N[i,j]=n;G[i,j]=(q[0]*(1-u)+q[1]*u)*(1-v)+(q[3]*(1-u)+q[2]*u)*v
    th_,o1,o2=rs.uniform(-.7,.7),rs.uniform(.30,.44),rs.uniform(.58,.74)
    def fn(c,H,W_,hm,wm,r):
        v,u=np.mgrid[0:H,0:W_].astype(np.float32);v=v/H;u=u/W_;b=cv2.GaussianBlur(c,(0,0),max(1.5,W_*.02));mu=np.percentile(c,60,axis=(0,1));c=mu*.55+b*.35+(c-b)*1.1+mu*.10;f=(u-.5)*math.cos(th_)+(v-.5)*math.sin(th_)+.5+.02*np.sin(v*23+o1*40);t=np.where(f<o1,1.10,np.where(f<o2,.92,1.02))-.40*np.exp(-((f-o1)/.008)**2)-.34*np.exp(-((f-o2)/.008)**2);c=c*t[...,None];e=np.minimum(np.minimum(u,1-u)*1.6,1-v);w=.012*np.sin(u*47)+.010*np.sin(u*91+2);k=(1-.62*np.clip(1-v/cover,0,1)**1.2)*(1+.34*np.clip(1-(e+w)/.09,0,1));return c*k[...,None]
    i0=M.add(P,W,art([(a,uv,G,np.ones((nv,nu)))],g,.45,.35,fn=fn),N,False,2.0,tag);n=M.parts[i0]['N']
    # 깨진 옆면(두께)과 어두운 밑면
    e=np.concatenate([P[:,0],P[-1,1:-1],P[::-1,-1]]);en=np.concatenate([n[:,0],n[-1,1:-1],n[::-1,-1]]);eg=np.concatenate([G[:,0],G[-1,1:-1],G[::-1,-1]]);c=P.mean((0,1));o=nz(e-c-en*((e-c)*en).sum(1)[:,None]);T=np.stack([e,e-en*th*.55+o*.006,e-en*th-o*.012]);O=np.stack([o,o,o-en*.5]);GG=np.stack([eg]*3)
    M.add(T,W,art([(a,uv,GG,np.ones(GG.shape[:2]))],g*.52,.4,.3),O,False,1.0,tag);P2=P[::2 if nv%2 else 1]-n[::2 if nv%2 else 1]*th;G2=G[::2 if nv%2 else 1];M.add(P2,W,art([(a,uv,G2,np.ones(G2.shape[:2]))],g*.26,.3,.1),-N[::2 if nv%2 else 1],False,.4,tag)
def ring(az,w,e1,e0,uv,g=1.,W=None,sk=0.,**k):
    """둘레 판: 가운데 각 az, 폭 w, 위 e1 → 아래 e0"""
    az=az if az<=180 else az-360;W=W or ({'sF':.6,'chest':.4} if abs(az)<50 else {'sB':.6,'hips':.4} if abs(az)>140 else {('sL' if az>0 else 'sR'):.75,'hips':.25})
    s=1 if abs(az)<90 else -1;slab(lambda u,v:dome(az+(u-.5)*w*(1 if True else s)*(1+.10*v),e1+(e0-e1)*v+sk*(u-.5)*(.4+.6*v)),uv,W,g=g,**k)
# 앞에서 볼 때 화면 왼쪽 = 오른쪽(-X) = 음의 각
for az,w,uv,g in ((0,44,'FD',.80),(-42,44,'C',.62),(42,44,'FC',.62),(-88,46,'B',.55),(88,46,'C',.55),(-134,44,'BC',.58),(134,44,'BD',.60),(-165,34,'BC',.66),(165,34,'BD',.68)):ring(az,w,14,-34,uv,g,lift=(-.10,-.035),th=.035,flip=az>0,jag=.022)
# (가운데 각, 폭, 위, 아래, 그림, 밝기, 들림, 기울기): 단이 층층이 지지 않게 높이·기울기를 장마다 다르게
for az,w,uv,g,e1,e0,lf,sk in ((146,52,'BD',1.0,44,7,.055,-10),(-104,54,'BA',1.02,46,-2,.070,10),(74,54,'FA',.96,44,4,.060,12),(4,54,'FD',1.0,40,-2,.050,-6),(-160,56,'BC',1.02,46,6,.085,-14),(-48,62,'C',1.10,46,3,.095,-16),(44,50,'FC',.98,46,8,.085,14),(-86,72,'B',1.16,50,9,.115,8),(112,50,'BA',.94,50,12,.100,-12),(176,48,'BE',.96,50,14,.110,6)):ring(az,w,e1,e0,uv,g,lift=(.015,lf),sk=sk,th=.062,jag=.022,flip=az>0 and uv!='BE')
for az,w,uv,g,e1,e0,lf,sk in ((132,66,'BA',.98,72,40,.115,14),(-136,66,'E',1.0,74,36,.125,-10),(58,70,'FA',.96,72,34,.120,-16),(-62,72,'A',1.06,72,31,.135,16),(0,64,'FC',1.02,72,26,.140,-12)):ring(az,w,e1,e0,uv,g,lift=(.045,lf),sk=sk,nu=15,th=.062,jag=.021,flip=az>0)
def crown(x0,x1,z0,z1,yaw,h,tip):   # 꼭대기 판: 평면에서 재고 기울여 얹는다
    def f(u,v):
        x=x0+(x1-x0)*u;z=z0+(z1-z0)*v;c=math.cos(yaw);s=math.sin(yaw);X_,Z_=x*c+z*s,-x*s+z*c;r=min(.97,(X_/AX[0])**2+(Z_/AX[2])**2);y=AX[1]*math.sqrt(1-r);n=nz(V(X_/AX[0]**2,y/AX[1]**2,Z_/AX[2]**2));return C0+V(X_,y+h+tip*v,Z_),n
    return f
slab(crown(.25,-.31,-.66,-.06,.22,.055,.035),'BA',{'sB':.8,'hips':.2},g=1.0,nu=13,nv=7,lift=(.0,.03));slab(crown(-.34,.27,-.16,.50,-.26,.100,.000),'A',{'sF':.8,'chest':.2},g=1.10,nu=13,nv=7,lift=(.03,.04),cover=.06)
# 판 사이로 비치는 어두운 속
nv_,nu_=9,24;P=np.zeros((nv_,nu_+1,3));O=np.zeros_like(P);G=np.zeros((nv_,nu_+1,2))
for i,e in enumerate(np.linspace(-6,88,nv_)):
    for j,a in enumerate(np.linspace(0,360,nu_+1)):P[i,j],O[i,j]=dome(a,e,-.035);G[i,j]=(200+60*math.sin(math.radians(a*2)),375+16*math.cos(math.radians(a*3))+i)
BW=lambda p,i=0,j=0:ramp(p[2],[(-.12,'hips'),(.20,'chest')])
M.add(P,BW,art([(S,'belly',G,np.ones(G.shape[:2]))],.50,.4,.2),O,True,.9,'core')
# ---------- 힘줄 배 ----------
nv_,nu_=12,36;P=np.zeros((nv_,nu_+1,3));O=np.zeros_like(P);G=np.zeros((nv_,nu_+1,2))
for i,e in enumerate(np.linspace(18,-88,nv_)):
    for j,a in enumerate(np.linspace(0,360,nu_+1)):
        t,e_=math.radians(a),math.radians(e);d=V(math.sin(t)*math.cos(e_),math.sin(e_),math.cos(t)*math.cos(e_));w=1+.050*math.sin(5*t+7*e_)+.030*math.sin(11*t-5*e_);P[i,j]=V(0,.60,-.02)+d*V(.46,.23,.66)*w;O[i,j]=d;b=abs(((a/360*4)%2)-1);G[i,j]=(150+225*b,356+46*i/(nv_-1))
def swirl(c,H,W_,hm,wm,r):
    v,u=np.mgrid[0:H,0:W_].astype(np.float32);v=v/H;u=u/W_;q=np.sin(2*pi*(5*u*2+2.2*np.sin(2*pi*u*3)+v*2.4));return np.clip(c*(1+.30*np.clip(q,-.6,1)-.45*np.clip(-q-.5,0,1))[...,None]*(1-.35*v)[...,None],0,255)
M.add(P,BW,art([(S,'belly',G,np.ones(G.shape[:2]))],1.0,.5,.25,fn=swirl),O,True,1.5,'belly')
# 앞의 힘줄 코와 양옆으로 갈라진 볼
limb(M,[V(0,.60,.44),V(0,.57,.60),V(0,.52,.72),V(0,.46,.78)],{'F':(F,'nose',[(252,316,24),(252,326,22),(252,338,18),(252,350,10)])},{'head':1.},front=V(0,.4,1),nu=14,nv=9,wide=[.15,.14,.10,.045],deep=[.10,.10,.08,.04],g=1.25,tag='nose',cap=(0,.02),dens=2.0)
for s in (-1,1):limb(M,[V(s*.05,.60,.52),V(s*.17,.53,.62),V(s*.28,.47,.55),V(s*.34,.48,.40)],{'S':(S,'coil',[(300,372,9),(320,392,10),(328,416,11),(344,426,9)])},{'head':.4,'chest':.6},front=V(0,0,1),nu=10,nv=12,wide=[.05,.062,.060,.045],deep=[.05,.062,.060,.045],g=1.12,tag='cheek',cap=(.02,.02),dens=1.7)
# ---------- 다리 여섯 ----------
def coil(n,k=.40):
    def f(c,H,W_,hm,wm,r):v,u=np.mgrid[0:H,0:W_].astype(np.float32);v=v/H;u=u/W_;t=v*n+.8*np.sin(2*pi*u+.6)*.5;f_=t-np.floor(t);return np.clip(c*(1.22-k*f_-.50*np.clip((f_-.80)/.20,0,1))[...,None],0,255)
    return f
def rimf(c,H,W_,hm,wm,r):
    v,u=np.mgrid[0:H,0:W_].astype(np.float32);v=v/H;u=u/W_;w=.018*np.sin(u*2*pi*9)+.012*np.sin(u*2*pi*17+1);t=v+w;k=1.+.30*np.exp(-((t-.44)/.035)**2)-.50*np.exp(-((t-.505)/.030)**2)+.30*np.exp(-((t-.95)/.04)**2);up=.5+.5*np.cos(2*pi*(u-.5));return np.clip(c*(k*(.72+.42*up))[...,None],0,255)
def ridge(c,H,W_,hm,wm,r):u=(np.arange(W_)/W_)[None];up=.5+.5*np.cos(2*pi*(u-.5));v=(np.arange(H)/H)[:,None];return np.clip(c*(.62+.85*up**2.2+.30*np.exp(-((up-.80)/.05)**2))[...,None]*(1.05-.25*v)[...,None],0,255)
def wu(k):
    pa='chest' if k[0]=='F' else 'hips';return lambda v:ramp(v,[(.10,pa),(.34,'u'+k)])
for k in LEG:
    h,kn,a,t=R.LG[k];m=SX[k[1]];ou=nz(V(kn[0]-h[0],0,kn[2]-h[2]));up=nz(V(0,1,0)+ou*.35);j=h-ou*.10+V(0,-.02,0);W_=wu(k)
    big=1.10 if k[0]=='F' else 1.
    limb(M,[j,h+V(0,.0,0)+ou*.03,h*.45+kn*.55+V(0,-.045,0),kn-ou*.02+V(0,-.005,0),kn*.72+a*.28],{'S':(S,'coil',[(292,376,10),(314,384,11),(326,410,12),(344,426,11)])},W_,front=up,nu=14,nv=18,wide=[.115*big,.112*big,.092*big,.082*big,.060],deep=[.120*big,.112*big,.090*big,.080*big,.060],g=1.30,ao=.4,fn=coil(6),tag='coxa',cap=(.02,.0),dens=1.7)
    d=nz(a-kn);b0=kn-d*.055+up*.012;b1=a+d*.045
    limb(M,[b0,b0*.7+b1*.3+up*.018,b0*.35+b1*.65+up*.012,b1],{'F':(F,'seg',[(184,350,12),(181,366,15),(178,382,16),(177,394,16)])},{'l'+k:1.},front=up,nu=14,nv=12,wide=[.072*big,.100*big,.098*big,.088*big],deep=[.062*big,.088*big,.084*big,.074*big],g=1.18,fn=rimf,steps=[.47],amp=.16,sq=.80,tag='seg',cap=(.018,.0),dens=2.1)
    limb(M,[b1-d*.002,b1-d*.045],{'S':(S,'coil',[(314,384,8),(320,392,8)])},{'l'+k:1.},front=up,nu=14,nv=3,wide=[.087*big,.03],deep=[.073*big,.03],g=.35,tag='sleeve')
    ax=nz(t-a);c0=a-ax*.02;limb(M,[c0,c0*.66+t*.34+up*.030,c0*.30+t*.70+up*.028,t+V(0,.004,0)],{'F':(F,'claw',[(178,406,12),(179,430,10),(181,456,6),(181,476,2.5)])},{'f'+k:1.},front=up,nu=12,nv=12,wide=[.072*big,.060*big,.036*big,.006],deep=[.066*big,.056*big,.034*big,.006],g=1.08,fn=ridge,tag='claw',cap=(.01,.006),sq=.85,dens=2.1)
if __name__=='__main__':print(M.tris(),len(M.parts))
