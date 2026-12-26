"""R2050 중립초원 슬라임 — 원화 r1395/099. 물결처럼 말린 초록 점액. 덮개 아래에 큰 눈 하나와 작은 눈 둘, 붉은 살, 흰 힘줄. 밑단이 갈라져 입이 된다."""
import sys;sys.path.insert(0,'/tmp/w/kit')
from k2 import *
m=Mob('r1395/099-last304-meadow-slime',2050,cx=256,fl=486,side=-90,cs=258,cb=256,sp=5,fp=4,bp=5);A=m.bone;VW=m.VW;
EY=[('e0',(278,363),(61,49)),('e1',(163,400),(36,30)),('e2',(384,414),(31,25))]
for n,(x,y),(rx,ry) in EY:m.lay(n,F=[el(x,y,rx-3,ry-3)],soft=3)
# 몸에 비출 원화에서는 눈을 지우고 옆의 무늬로 메운다(눈은 따로 공으로 짓는다)
import copy
def clone(art,x,y,rx,ry,dx,dy):
    yy,xx=np.indices((512,512)).astype(np.float32);w=np.clip((1.18-np.hypot((xx-x)/rx,(yy-y)/ry))/.22,0,1)[...,None]
    q=cv2.remap(art.fill.astype(np.float32),xx+dx,yy+dy,cv2.INTER_LINEAR)
    for n in ('rgb','fill'):a=getattr(art,n).astype(np.float32);setattr(art,n,(a*(1-w)+q*w).astype(getattr(art,n).dtype))
for q in ((384,414,31,25,14,-46),(163,400,37,31,-46,-34),(278,363,62,50,98,-2)):clone(m.F,*q)
SB=copy.copy(m.B);SB.rgb,SB.fill=m.B.rgb.copy(),m.B.fill.copy()
for q in ((160,397,42,36,-6,46),(386,405,40,34,14,40),(272,362,62,56,-104,12)):clone(SB,*q)
VW['S']=View(SB,-90,5,1);VW['B']=View(SB,180,5)      # 뒤에도 눈 자국이 비치지 않게
HOOD=[(200,300),(225,262),(262,238),(300,230),(345,234),(368,250),(360,262),(330,250),(312,262),(318,290),(350,312),(400,345),(440,375),(468,405),(474,424),(450,440),(400,446),(330,452),(262,462),(200,452),(120,432),(60,425),(40,400),(60,370),(110,335)]
m.lay('hood',F=[HOOD],B=[[(20,410),(60,365),(140,310),(210,285),(212,262),(240,236),(290,226),(330,236),(352,256),(340,262),(318,252),(308,262),(312,290),(380,330),(450,380),(490,440),(440,450),(260,452),(80,452),(30,440)]],S=[[(20,410),(60,365),(140,310),(210,285),(212,262),(240,236),(290,226),(330,236),(352,256),(340,262),(318,252),(308,262),(312,290),(380,330),(450,380),(490,440),(440,450),(260,452),(80,452),(30,440)]],soft=6)
m.lay('pad',F=[[(30,425),(100,432),(200,458),(262,470),(340,460),(420,446),(476,430),(476,450),(450,476),(400,486),(100,486),(50,474)]],B=[[(30,436),(130,452),(260,462),(400,452),(486,446),(480,470),(420,488),(90,488),(40,474)]],S=[[(30,436),(130,452),(260,462),(400,452),(486,446),(480,470),(420,488),(90,488),(40,474)]],soft=5)
m.lay('crest',F=[[(215,300),(222,268),(262,240),(300,231),(345,234),(370,252),(362,264),(330,250),(311,262),(318,292)]],B=[[(212,284),(214,258),(244,234),(290,226),(330,236),(350,256),(318,252),(306,262),(310,290)]],S=[[(212,284),(214,258),(244,234),(290,226),(330,236),(350,256),(318,252),(306,262),(310,290)]],soft=5)
m.lay('flesh',F=[[(80,414),(130,404),(170,372),(235,376),(232,402),(190,404),(150,424),(115,428)]],soft=4)
m.strip('sinew','F',[(178,424,6),(196,446,7),(230,454,7),(262,452,7),(300,440,7),(318,418,6)],(48,200),.7,1.1)
# ---------- 뼈대 ----------
h_=nz(V(.36,0,1.))                       # 물마루가 말리는 쪽(앞, 조금 왼쪽)
A('root',(0,0,0),(0,.1,0));A('body',(0,.12,0),(0,.3,0),'root')
for s,k in (('R',-1),('L',1)):A('w'+s,(k*.70,.12,0),(k*1.05,.12,0),'body')
A('lf',(0,.12,.45),(0,.12,.92),'body');A('lb',(0,.12,-.45),(0,.12,-.92),'body')
A('up',(0,.34,-.62),(0,.55,-.2),'body');A('mid',(0,.46,-.06),(0,.64,-.10),'up');A('uf',(0,.36,.50),(0,.36,.95),'up')
A('ub',(0,.36,-.50),(0,.36,-.95),'up')
for s,k in (('R',-1),('L',1)):A('u'+s,(k*.75,.36,0),(k*1.12,.36,0),'up')
A('c0',(0,.68,-.11),(0,.88,-.11),'mid');CP=[V(0,.93,-.09),V(0,1.045,0)+h_*.14,V(0,1.060,0)+h_*.42,V(0,.92,0)+h_*.76]
for i in range(3):A('c%d'%(i+1),CP[i],CP[i+1],'c%d'%i)
# ---------- 덮개와 밑받침 ----------
def seam(th):
    """갈라지는 줄의 높이: 앞은 웃는 입처럼 낮고 옆과 뒤로 갈수록 높다"""
    a=abs(math.atan2(math.sin(th),math.cos(th)));return float(np.interp(a,[0,.5,1.0,1.5,2.2,pi],[.150,.185,.285,.325,.285,.255]))+.014*math.sin(5*th+.6)+.008*math.sin(11*th+2)
wob=lambda th,v:1+.018*math.sin(3*th+5*v)+.014*math.sin(7*th-6*v+1)
# (밑단에서의 높이, 가로, 앞뒤, 중심z)
UP=[(.0,1.060,.900,.0),(.045,1.125,.955,.0),(.12,1.115,.945,.0),(.21,1.030,.880,-.01),(.33,.860,.745,-.03),(.43,.660,.590,-.06),(.505,.490,.470,-.09),(.55,.400,.400,-.11)]
CR=[(V(0,.900,-.110),.335,.340,0),(V(0,.965,-.075),.290,.280,18),(V(0,1.025,.0)+h_*.06,.245,.222,42),(V(0,1.062,0)+h_*.22,.200,.172,70),(V(0,1.066,0)+h_*.40,.158,.130,90),(V(0,1.040,0)+h_*.58,.118,.094,110),(V(0,.968,0)+h_*.73,.080,.062,140),(V(0,.868,0)+h_*.775,.048,.038,182),(V(0,.815,0)+h_*.71,.016,.014,236)]
def ringgrid(nu=56):
    th=np.linspace(-pi,pi,nu+1);ax=nz(np.cross(Y,h_));rows=[];ups=[]
    U=cat(np.array(UP),np.linspace(0,len(UP)-1,20));P=[]
    for y,a,b,cz in U:
        w=1-smooth(y/.55);P.append([V(math.sin(t)*a*wob(t,y),0.30+y+(seam(t)-.30)*w,cz+math.cos(t)*b*wob(t,y)) for t in th])
    # 물마루: 고리가 앞으로 눕는다
    q=np.array([[*c,a,b,g] for c,a,b,g in CR]);Q=cat(q,np.linspace(0,len(CR)-1,20))
    for *c,a,b,g in Q:
        g=math.radians(g);f=h_*math.cos(g)-Y*math.sin(g);c=np.array(c)   # 고리의 앞축
        P.append([c+ax*(math.sin(t-math.atan2(h_[0],h_[2]))*a)+f*(math.cos(t-math.atan2(h_[0],h_[2]))*b) for t in th])
    return np.array(P),th
P,th=ringgrid();P[:,-1]=P[:,0]
def nrm(P,sg=1):
    du=np.roll(P[:,:-1],-1,1)-np.roll(P[:,:-1],1,1);dv=np.gradient(P[:,:-1],axis=0);n=nz(np.cross(du,-dv))*sg;return np.concatenate([n,n[:,:1]],1)
O=nrm(P)
if (O[8,28]@V(0,.2,1))<0:O=-O
EC=[]    # 눈 자리: (가운데, 반지름, 어미뼈) — 눈 둘레는 한 뼈로 단단히
def Wu(p):
    """덮개: 아래 가장자리는 네 쪽 뼈, 가운데는 up(뒤가 경첩)과 mid, 꼭대기는 c0"""
    y=p[1];w=dict(ramp(y,[(.34,'up'),(.52,'mid'),(.66,'mid'),(.82,'c0')]));r=math.hypot(p[0]/1.12,p[2]/.95);k=float(smooth((r-.28)/.62))*float(1-smooth((y-.32)/.32))*.88
    if k>0:
        a=math.atan2(p[0]/1.12,p[2]/.95);w={b:v*(1-k) for b,v in w.items()}
        for n,c in (('uf',math.cos(a)),('ub',-math.cos(a)),('uL',math.sin(a)),('uR',-math.sin(a))):
            if c>0:w[n]=w.get(n,0)+k*c*c
    for c,R_,b in EC:
        q=float(smooth((2.35-np.linalg.norm(p-c)/R_)/1.15))*float(1-smooth((y-.70)/.14))
        if q>0:w={n:v*(1-q) for n,v in w.items()};w[b]=w.get(b,0)+q
    return w
def Wc_(i,n):return ramp(i/(n-1),[(0,'c0'),(.10,'c0'),(.34,'c1'),(.52,'c2'),(.60,'c2'),(.80,'c3')])
n1=20
def surf(x,y):
    """앞면에서 (x,y) 자리의 z 와 바깥쪽"""
    F_=P[:n1,14:43].reshape(-1,3);N_=O[:n1,14:43].reshape(-1,3);d=((F_[:,:2]-(x,y))**2).sum(1);w=1/(d+4e-4)**2;w/=w.sum();return float(w@F_[:,2]),nz(w@N_)
EP={}
for (n,(x,y),(rx,ry)),b in zip(EY,('up','uf','uf')):
    c=m.E(x,y);z,nn=surf(c[0],c[1]);R_=rx/200;ax=nz(nn*V(.55,.30,1.)+V(0,.02,.25));c=V(c[0],c[1],z)-ax*R_*.42;EP[n]=(c,ax,R_,b);EC.append((c,R_,b))
i0=m.mark();m.M.add(P[:n1+2],lambda p,i,j:Wu(p),Paint('leg1'),O[:n1+2],True,1.5,'hood');m.paint('hood',i0,g=1.02,ao=.40,top=.35,T={'F':m.PX['F'],'B':m.PX['B'],'S':(200*1.12,256,200,486)})
i0=m.mark();m.M.add(P[n1:],lambda p,i,j:Wc_(i,len(P)-n1),Paint('leg1'),O[n1:],True,1.7,'crest');m.paint('crest',i0,g=1.06,ao=.30,top=.4,vs=('S','B','F'))
# 굵고 밝은 결 다섯 줄: 물마루 밑에서 옆과 앞으로 흘러내린다
def on(t,v):
    j=(t+pi)/(2*pi)*(len(th)-1);j0=int(j)%(len(th)-1);f=j-int(j);i=min(n1-1.001,v*(n1-1));i0=int(i);g=i-i0;q=lambda G:(G[i0,j0]*(1-f)+G[i0,j0+1]*f)*(1-g)+(G[i0+1,j0]*(1-f)+G[i0+1,j0+1]*f)*g;return q(P),nz(q(O))
for t0,t1,v0,v1,r0,wv in ((-.95,-1.75,.97,.20,.030,.10),(-2.2,-2.75,.95,.16,.030,-.12),(1.05,1.80,.97,.24,.030,.10),(2.3,2.95,.95,.18,.028,.12),(.62,.30,.99,.60,.022,-.06)):
    C=[];U=[]
    for q in np.linspace(0,1,12):p,n=on(t0+(t1-t0)*q+wv*math.sin(q*6.),v0+(v1-v0)*q);C.append(p-n*r0*.35);U.append(n)
    m.tube(C,[r0*k for k in (.25,.7,1.,1.05,1.,.9,.7,.25)],pos(Wu),nu=7,nv=22,tag='sinew',dens=1.3,paint=flat_col((196,214,140),ao=.25,top=.45,noise=.10))
# 덮개 안쪽: 붉은 살 천장
E0=P[0];In=np.zeros((6,len(th),3))
for i,(q,dy) in enumerate(((.985,-.006),(.94,.01),(.80,.02),(.55,.03),(.28,.04),(.0,.04))):In[i]=E0*V(q,1,q)+V(0,dy,0);In[i,:,1]=E0[:,1]*(1-min(1,(1-q)*1.2))+(.34)*min(1,(1-q)*1.2)+dy
def flesh(o,H,W,hm,wm,rr):
    n=cv2.GaussianBlur(rr.normal(size=(H,W)).astype(np.float32),(0,0),2.);n/=n.std()+1e-6;n2=cv2.GaussianBlur(rr.normal(size=(H,W)).astype(np.float32),(0,0),6,sigmaY=1.);n2/=n2.std()+1e-6;u=np.linspace(0,1,H)[:,None,None];c=np.array((132,66,58),np.float32)*(1-u)+np.array((46,22,24),np.float32)*u;return np.clip(c*(1+.13*n+.10*n2)[...,None],0,255)
m.M.add(In,lambda p,i,j:Wu(V(p[0],min(.66,p[1]+(0,.02,.08,.18,.24,.26)[i]),p[2])),Paint('leg1',fn=flesh,grain=0,ao=.2,top=0),np.broadcast_to(V(0,-1,0),In.shape),True,.8,'roof')
# 밑받침: 두 겹으로 접힌 가장자리
def Wd(p):
    r=math.hypot(p[0]/1.08,p[2]/.92);k=float(smooth((r-.08)/.84))*.92;a=math.atan2(p[0]/1.08,p[2]/.92);o={'body':1-k}
    for n,c in (('lf',math.cos(a)),('lb',-math.cos(a)),('wL',math.sin(a)),('wR',-math.sin(a))):
        if c>0:o[n]=k*c*c
    return o
DN=[(1.02,1.040,.885),(.93,1.080,.920),(.72,1.108,.944),(.50,1.112,.947),(.40,1.108,.944),(.33,1.104,.940),(.20,1.092,.930),(.08,1.062,.905),(.0,.98,.84),(-.02,.5,.42)]
Q=cat(np.array(DN),np.linspace(0,len(DN)-1,17));D=np.zeros((17,len(th),3))
for i,(v,a,b) in enumerate(Q):
    for j,t in enumerate(th):k=1+.020*math.sin(4*t+3*v+1)+.012*math.sin(9*t-4*v);D[i,j]=(math.sin(t)*a*k,max(0,v)*(seam(t)-.012)+(.0 if v>=0 else 0),math.cos(t)*b*k)
D[:,-1]=D[:,0];O2=nrm(D);O2=O2 if O2[6,28]@Z>0 else -O2
i0=m.mark();m.M.add(D,lambda p,i,j:Wd(p),Paint('leg1'),O2,True,1.3,'pad');m.paint('pad',i0,g=1.0,ao=.45,top=.3,T={'F':m.PX['F'],'B':m.PX['B'],'S':(200*1.12,256,200,486)})
Lo=np.zeros((6,len(th),3));E1=D[0]
for i,(q,dy) in enumerate(((1.,0),(.95,-.022),(.80,-.045),(.55,-.05),(.28,-.035),(.0,-.02))):Lo[i]=E1*V(q,1,q);Lo[i,:,1]=np.maximum(.03,E1[:,1]*(1-min(1,(1-q)*1.3))+.13*min(1,(1-q)*1.3)+dy)
m.M.add(Lo,lambda p,i,j:Wd(p),Paint('leg1',fn=flesh,grain=0,ao=.2,top=0),np.broadcast_to(Y,Lo.shape),True,.8,'tongue')
# ---------- 눈 ----------
for n,(x,y),(rx,ry) in EY:
    c,ax,R_,pb=EP[n];A('d'+n[1],c-Y*.02,c+ax*R_,pb);A(n,c,c+ax*R_,'d'+n[1])
    a2=nz(Y-ax*(Y@ax));a1=np.cross(a2,ax);W={n:1.};asp=ry/rx
    v=View(m.F,0,0);v.r,v.u,v.w=a1,a2,ax;v.L=VW['F'].L;i0=m.mark();m.ball(c,(R_,R_*.93,R_),W,np.array([a1,a2,ax]),nv=13,nu=22,tag='eye',dens=2.2)
    q=m.M.parts[-1];from_=(rx*.985/R_,x-rx*.985/R_*(c@a1),ry*.985/(R_*.93),y+ry*.985/(R_*.93)*(c@a2));q['paint']=orth(q,{'F':v},n,{'F':from_},g=1.10,ao=.12,top=.1)
    # 눈두덩: 눈을 물고 있는 어두운 테
    C=[c+ax*R_*.36+a1*R_*.955*math.sin(t)+a2*R_*.90*math.cos(t) for t in np.linspace(0,2*pi,25)];m.tube(C,R_*.040+.004,{'d'+n[1]:1.},nu=6,nv=25,up=ax,tag='lid',dens=1.2,paint=flat_col((66,66,42),ao=.2,top=.5,noise=.10))
# 입안의 흰 힘줄 셋: 다물면 안에 숨고, 벌리면 앞으로 뻗는다
for i,(x0,z0,x1,z1) in enumerate(((-.34,.10,-.30,.66),(.04,.05,.02,.74),(.40,.10,.34,.64))):
    a,b,c,d=V(x0,.085,z0),V(x0*.95+x1*.05,.092,z0+(z1-z0)*.35),V(x1*.7+x0*.3,.086,z0+(z1-z0)*.7),V(x1,.075,z1);A('k%d0'%i,a,b,'body');A('k%d1'%i,b,c,'k%d0'%i);A('k%d2'%i,c,d,'k%d1'%i)
    m.tube([a,b,c,d],[.034,.030,.022,.008],lambda t,i=i:ramp(t,[(.05,'k%d0'%i),(.28,'k%d0'%i),(.42,'k%d1'%i),(.62,'k%d1'%i),(.80,'k%d2'%i)]),nu=6,nv=13,tag='sinew',dens=1.4,paint=flat_col((206,198,160),ao=.2,top=.3,noise=.12))
if __name__=='__main__':print(m.M.tris(),len(m.M.parts))
