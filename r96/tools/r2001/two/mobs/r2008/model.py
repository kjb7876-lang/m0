"""R2008 살아 있는 거대한 위장 — 2D 원화(r1395/066) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 176 화소, 바닥에서 .14 떠 있음.
가마처럼 뚜껑을 쓴 위장. 굵은 주름이 앞쪽 아래로 흘러 불빛이 새는 입을 감싸고, 뒤쪽은 비늘 널과 나무 발판이 붙은 낡은 굴뚝이다."""
from art import *
from free import *
from cloth import planar
D_='r1395/066-ep1b04-living-stomach';F,S,B,FA=Art(D_,'walk_down4'),Art(D_,'walk_side6'),Art(D_,'walk_up4'),Art(D_,'atk_down6',3);M=Model();pi=math.pi;PX=176.;HV=.14
for a in (F,S,B):a.layer('all',[[(100,140),(420,140),(420,470),(100,470)]],soft=6)
S.layer('sh',[[(232,222),(262,222),(262,262),(250,300),(240,360),(205,372),(212,300),(222,250)]],soft=4);S.layer('rib',[[(262,300),(300,300),(345,318),(378,360),(374,400),(345,428),(330,400),(300,360),(262,330)],[(275,245),(300,250),(326,262),(322,285),(290,272)]],soft=3)
S.layer('skin',[[(238,214),(300,214),(330,250),(360,290),(385,340),(385,390),(370,430),(330,446),(206,446),(206,400),(224,330),(230,260)]],cut=[[(262,430),(262,408),(284,396),(308,396),(326,408),(328,430)]],patch=(-4,-38),soft=4);S.layer('slab',[[(146,404),(200,404),(262,432),(330,436),(330,446),(250,446),(150,430)]],soft=4);S.layer('wood',[[(170,354),(188,352),(188,436),(172,436)],[(210,262),(222,262),(212,300),(202,298)]],soft=3);S.layer('deck',[[(136,330),(232,322),(232,340),(168,352),(160,342)]],soft=3);S.layer('rock',[[(150,400),(175,390),(182,430),(140,428)],[(200,420),(240,425),(240,446),(200,440)]],soft=4)
FA.layer('mo',[[(228,406),(250,390),(292,382),(334,390),(356,408),(340,420),(240,422)]],soft=3);F.layer('lip',[[(238,410),(250,398),(278,391),(306,398),(318,410),(312,398),(278,384),(244,394)]],er=0,soft=3)
yp=lambda q:(450-q)/PX+HV
PR=[(214,30,257),(240,36,257),(262,46,258),(290,62,262),(320,80,268),(350,94,271),(380,101,270),(405,101,267),(425,97,264),(442,84,260)]   # 높이, 반폭, 가운데(앞뒤 치우침)
py,pw_,pc=(np.array(v,float) for v in zip(*PR));rad=lambda y:np.interp(y,py,pw_)/PX;zc=lambda y:(np.interp(y,py,pc)-257)/PX
def on(az,y,k=0.):
    """겉면: 방위각(앞 0, 왼쪽 +), 원화 높이 화소, 겉에서 k 만큼 밖"""
    a=math.radians(az);r=rad(y);d=V(math.sin(a),0,math.cos(a));sl=(rad(y+4)-rad(y-4))*PX/8;n=nz(d+Y*sl);return V(0,yp(y),zc(y))+d*r+n*k,n
R=Rig();A_=R.add;A_('root',V(0,0,0),V(0,.1,0));A_('body',V(0,.34,0),V(0,.75,.05),'root');A_('mid',V(0,.72,.05),V(0,1.1,.03),'body');A_('top',V(0,1.12,.02),V(0,1.45,0),'mid');A_('lid',V(0,1.50,0),V(0,1.75,0),'top');mz=on(0,424)[0];A_('mo',mz,mz+V(0,.2,0),'body')
A_('sc',V(0,.70,-.30),V(0,.76,-.70),'body')
R.scaled=('body','mid','top','mo');BW=lambda y:ramp(y,[(.50,'body'),(.86,'mid'),(1.02,'mid'),(1.32,'top')]);bw=lambda p,i=0,j=0:BW(p[1])
# 몸
C=[V(0,yp(q),zc(q)) for q in py];wd=[r/PX for r in pw_];bd=lambda a:[(257+(c0-257),q,r*.96) for q,r,c0 in PR]
rk=lambda th,v:1+.018*np.sin(5*th+9*v)+.03*max(0,(v-.86)/.14)*np.sin(9*th+1)
limb(M,C,{'S':(S,'all',[(c0+4,q,r) for q,r,c0 in PR]),'F':(F,'all',[(c0+6,q,r*.94) for q,r,c0 in PR]),'B':(B,'all',[(256-(c0-257),q,r*.94) for q,r,c0 in PR])},bw,front=Z,nu=30,nv=22,wide=wd,deep=wd,g=.98,tag='body',cap=(.02,.05),bump=rk,pw=6)
# 목테와 뚜껑
def ring(y0,rs,ys,name,g=1.):limb(M,[V(0,yp(q),0) for q in ys],{'S':(S,'all',[(257,q,r) for q,r in zip(ys,rs)])},{'top':1.} if name=='neck' else {'lid':1.},front=Z,nu=20,nv=max(5,len(ys)+2),wide=[r/PX for r in rs],deep=[r/PX for r in rs],g=g,tag=name,cap=(.01,.01))
ring(0,[31,37,35,29],[203,208,213,220],'neck');ring(0,[30,30,29],[188,197,206],'neck')
ring(0,[7,22,33,36,34,20],[169,174,181,186,190,192],'lid',1.02);ring(0,[5,12,12,7],[157,161,166,171],'knob',1.05)
# 굵은 주름: 옆 원화의 줄기 자리를 겉면에 얹고 양쪽에 거울처럼
RB=[([(264,214),(284,222),(300,234),(304,246)],9),([(258,232),(282,246),(306,258),(322,272)],12),([(250,252),(276,270),(308,284),(338,300)],13),([(250,280),(284,298),(320,314),(352,334)],14),([(252,306),(292,322),(330,342),(358,372),(356,402),(340,424)],18),([(250,334),(284,352),(316,374),(336,400),(330,420)],13),([(244,360),(276,376),(304,392),(318,410)],11)]
def az(x,y):return math.degrees(math.acos(np.clip((x-257-np.interp(y,py,pc)+257)/np.interp(y,py,pw_),-.999,.996)))
SB=[(272,312,12),(300,324,14),(330,342,15),(352,366,15),(358,394,14),(346,416,11)]
for s in (1,-1):
    for i,(pt,w) in enumerate(RB):
        P=[on(s*max(4.,az(x,y)*(1.05 if s>0 else 1.)),y,-.012*(w/12)+(.0 if s>0 else .003))[0] for x,y in pt];wm=w/PX;n=len(pt);W=[.35]+[1.]*(n-2)+[.55]
        limb(M,P,{'S':(S,'rib',SB)},bw,front=nz(P[1]*V(1,0,1)-V(0,0,.03)),nu=10,nv=8+2*n,wide=[wm*q for q in W],deep=[wm*q*.82 for q in W],g=1.06,tag='rib',cap=(.02,.012),dens=1.5)
# 몸과 주름을 옆 원화 그대로 다시 칠함: 앞 한가운데가 원화의 배 가장자리, 뒤 한가운데가 굴뚝 등
EY=[(200,234,292),(214,232,300),(232,226,316),(250,222,332),(270,218,344),(290,214,352),(310,212,362),(330,212,372),(350,214,379),(370,212,379),(390,210,374),(405,208,368),(420,206,362),(445,208,350)];ey,eb,ef=(np.array(v,float) for v in zip(*EY))
def iW(p):
    y=450-(p[1]-HV)*PX;a=math.atan2(abs(p[0]),p[2]-zc(y));u=.62*(1-math.cos(a))/2+.38*a/pi;f,bk=np.interp(y,ey,ef),np.interp(y,ey,eb);return (f-11-u*(f-11-bk)+3*math.sin(y*.13),min(y,440))
for q in M.parts:
    if q['tag']=='body':planar(M,[(S,'skin',iW,lambda n:1.)],g=1.03,ao=.45,relief=.012,q=q)
    if q['tag']=='rib':planar(M,[(S,'skin',iW,lambda n:1.)],g=1.10,ao=.5,q=q)
# 불빛이 새는 입: 앞 한가운데 아래, 굵은 눈썹 주름과 아랫입술 사이
n1,n2=7,17;P=np.zeros((n1,n2,3));G=np.zeros((n1,n2,2));O=np.zeros((n1,n2,3));MW=40.
top=lambda u:max(0.,1-abs(u)**2.2)**.6
for j,u in enumerate(np.linspace(-1,1,n2)):
    for i,v in enumerate(np.linspace(0,1,n1)):h=(3+27*top(u))*(1-v);p,n=on(u*MW,424-h-3*u*u,.030);P[i,j]=p;O[i,j]=n;G[i,j]=(291+60*u,418-(4+30*top(u))*(1-v))
M.add(P,{'mo':1.},art([(FA,'mo',G,np.ones((n1,n2)))],1.42,.08,.1),O,False,2.2,'glow')
for u in (-.55,-.2,.17,.52):   # 창살 같은 이
    q=[on(u*MW,425-3*u*u-h,.036)[0] for h in (0,13*top(u)+2,27*top(u)+2)];limb(M,q,{'S':(S,'rock',[(158,398,8),(160,410,8),(160,424,8)])},{'mo':1.},front=Z,nu=6,nv=4,wide=[.015,.010,.015],deep=[.010,.008,.010],g=.60,tag='bar',dens=.8)
for lo in (0,1,2):
    q=[];us=np.linspace(-1.16,1.16,11);kk=(0,0,9)[lo]
    for u in us:c=np.clip(u,-1,1);q.append(on(u*(MW+kk),425-3*c*c+((-7-28*top(c)) if lo==0 else 7 if lo==1 else (-15-32*top(c))),(.012,.018,.0)[lo]-((.10 if lo==2 else .03)*max(0,abs(u)-.72)/.36 if lo!=1 else 0))[0])
    wv=np.interp(np.linspace(0,1,11),[0,.2,.5,.8,1],[.010,.030,.036,.030,.010])*(.8,.85,1.25)[lo];limb(M,q,{'S':(S,'rib',[(272,312,10),(300,324,11),(330,342,12),(352,366,12),(358,394,11)])},({'mo':.85,'body':.15},{'body':1.},{'mo':.35,'body':.65})[lo],front=Y,nu=9,nv=21,wide=list(wv),deep=list(wv*.9),g=(.80,.62,.98)[lo],tag='lip',cap=(.01,.01),dens=1.6)
# 뒤쪽 비늘 널: 겹친 줄
rs=np.random.RandomState(3)
def dk(c,H,W,hm,wm,r):t=np.linspace(0,1,H)[:,None,None];return c*(.55+.45*np.clip(t/.35,0,1))
for k,y in enumerate((232,254,278,304,332,362,392)):
    n=6+k
    for i in range(n):
        a=112+(i+.5*(k%2)+.25)*(136/n)+rs.uniform(-3,3)+(rs.uniform(-7,3) if i==0 else rs.uniform(-3,7) if i==n-1 else 0);p,nn=on(a,y+rs.uniform(-3,3),.006);q,_=on(a,y+10);d=nz(nz(q-p)+nn*.16);L=.150+.012*k;leaf(M,S,'sh',(238+rs.uniform(-8,8),236+rs.uniform(0,70)),(236+rs.uniform(-8,8),290+rs.uniform(0,60)),12,p,d,nn,L,.052+.006*k,BW(p[1]),camber=.18,prof=(.85,1.,.95,.85,.45),g=1.02,thick=.012,tag='shingle',dens=1.3,nu=4,tw=rs.uniform(-6,6),fn=dk)
# 돌바닥: 몸과 발판을 함께 받치는 울퉁불퉁한 널찍한 판
def base(y0,h,w,z0,z1,sd,g):
    n1,n2=8,49;P=np.zeros((n1,n2,3));O=np.zeros_like(P);G=np.zeros((n1,n2,2));r=np.random.RandomState(sd);ph=r.uniform(0,6,4)
    for j in range(n2):
        a=TAU*j/(n2-1);e=1+.05*math.sin(3*a+ph[0])+.04*math.sin(7*a+ph[1])+.025*math.sin(13*a+ph[2]);cz=(z0+z1)/2;dz=(z1-z0)/2;c_,s_=math.cos(a),math.sin(a);sg=lambda v,k:math.copysign(abs(v)**k,v)
        for i,(k,hh) in enumerate(((.0,1.0),(.45,1.0),(.86,1.0),(1.0,.72),(1.02,.35),(.88,.04),(.45,.0),(.0,.0))):P[i,j]=V(sg(s_,.8)*w*e*k,y0+h*(hh+.10*math.sin(5*a+ph[3])*(1<i<5)),cz+sg(c_,.8)*dz*e*k);O[i,j]=V(s_*(1<i<6),(1,1,.9,.3,-.2,-.8,-1,-1)[i],c_*(1<i<6));G[i,j]=(150+abs(((j*3/(n2-1))%2)-1)*52+4,(404,408,412,418,428,438,440,440)[i])
    M.add(P,{'body':1.},art([(S,'slab',G,np.ones((n1,n2)))],g,.5,.35),O,True,1.4,'rock')
base(HV-.09,.15,.50,-.68,.56,1,1.0)
# 나무 발판·기둥·버팀널(등 한가운데)
def board(a,b,w,t,W,up,g=1.,src=0,sq=.35):
    a,b=np.asarray(a,float),np.asarray(b,float);ss=[(178,392,7),(178,408,7),(180,432,7)] if src==0 else [(216,264,5),(212,280,5),(207,297,5)]
    limb(M,[a,a*.5+b*.5,b],{'S':(S,'wood',ss)},W,front=up,nu=8,nv=5,wide=[w,w*1.05,w*.95],deep=[t]*3,g=g,tag='wood',cap=(.004,.004),sq=sq,dens=1.4)
W={'sc':1.};q=lambda r,t,y:V(t,y,-r)
for i,t in enumerate((-.27,-.18,-.09,.0,.09,.18,.27)):e=(.66,.73,.69,.76,.70,.74,.64)[i];board(q(.22,t*.92,.785+.008*(i%2)),q(e,t,.750+.010*(i%3)),.046,.017,W,Y,1.08+.06*(i%2))
board(q(.56,-.30,.728),q(.58,.30,.732),.024,.024,W,Y,.8);board(q(.36,-.26,.735),q(.36,.26,.735),.022,.022,W,Y,.75)
LG=lambda p,i,j:ramp(p[1],[(.25,'body'),(.62,'sc')])
for i,(t,r) in enumerate(((-.25,.55),(-.09,.60),(.08,.58),(.25,.54))):board(q(r,t,.735),q(r-.02,t*1.04,.13),.040,.030,LG,Z,.92+.06*(i%2))
for i,(t,r,y1,w) in enumerate(((-.17,.52,.60,.075),(-.01,.55,.54,.080),(.16,.52,.62,.075))):leaf(M,S,'sh',(240,300),(214,360),14,q(r-.02,t,y1),V(0,-1,-.03),-Z,.42,w,LG,camber=.15,prof=(.8,1.,.95,.9,.6),g=.86,thick=.012,tag='shingle',dens=1.2,nu=4)
for i,(t,r0,r1,y1) in enumerate(((-.21,.50,.20,1.34),(-.07,.54,.24,1.47),(.08,.50,.20,1.40),(.21,.46,.22,1.22))):board(q(r0,t,.79),q(r1,t*.62,y1),.042,.020,(lambda p,i,j:ramp(p[1],[(.82,'sc'),(1.0,'mid'),(1.3,'top')])),-Z,1.02+.05*(i%2),src=1)
board(q(.415,-.21,1.02),q(.40,.17,1.045),.030,.015,{'mid':1.},Y,1.1,src=1);board(q(.32,-.15,1.24),q(.31,.12,1.225),.026,.014,ramp(1.23,[(1.02,'mid'),(1.32,'top')]),Y,1.0,src=1)
if __name__=='__main__':print(M.tris(),len(M.parts))
