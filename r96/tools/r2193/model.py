"""R2193 합일 주파수 결정 — 2D 원화(r1392/06) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소.
초승달처럼 휜 보랏빛 수정. 뿔은 앞으로 굽고 부리는 앞을 겨누며, 양쪽 옆구리의 우묵한 자리마다 갇힌 손이 비친다. 밑은 뾰족한 추."""
from flo import *
D_='r1392/06-union-frequency-crystal';S,B,F=Art(D_,'walk_side6'),Art(D_,'walk_up4'),Art(D_,'walk_down4')
for a in (S,B,F):a.layer('all',er=1,soft=6)
M=Model(11);pi=math.pi;X0=250.
W3=lambda p:V(0,(489-p[1])/200,(p[0]-X0)/200)          # 옆 원화 화소 → 3D(가운데 면)
MB=lambda q:np.stack([507-q[...,0],q[...,1]],-1)          # 옆 원화 자리 → 뒤 원화 자리
R=rig(hips=.92,spine=1.0,chest=1.06,neck=1.30,top=1.5,extra=(('h1',W3((190,222)),W3((225,180)),'hips'),('h2',W3((245,158)),W3((330,122)),'h1'),('bk',W3((272,316)),W3((385,336)),'hips'),('k0',W3((250,350)),W3((249,395)),'hips'),('k1',W3((249,395)),W3((247,448)),'k0')))
def slab(st,wx,W,nv,nu=24,g=1.,tag='body',dens=1.6,lay='all',face=.62,rim=.8,bump=None,cap=True):
    """원화 띠를 가운데 줄 삼아 두께를 준 수정 덩어리. 옆면은 옆 원화 그대로, 둘레는 뒤 원화의 결정면. face = 옆면이 차지하는 비율(클수록 납작한 면)"""
    tv=np.linspace(0,1,nv);c,x,l,r=band(st,tv,200);w=np.interp(tv,np.linspace(0,1,len(wx)),wx);th=np.linspace(-pi,pi,nu+1);cs,sn=np.cos(th),np.sin(th)
    e=lambda v,p:np.sign(v)*np.abs(v)**p;P=np.zeros((nv,nu+1,3));G=np.zeros((nv,nu+1,2));Gb=np.zeros_like(G);O=np.zeros_like(P)
    for i in range(nv):
        k=1. if bump is None else bump(th,tv[i]);u=e(cs,.85)*np.where(cs>0,r[i],l[i]);q=c[i]+np.outer(u,x[i]);P[i]=np.array([W3(p) for p in q])+np.outer(e(sn,face)*w[i]*k,X);G[i]=c[i]+np.outer(u*.955,x[i])
        n=nz(V(0,-x[i][1],x[i][0]));O[i]=np.outer(sn,X)+np.outer(cs,n)*.6;Gb[i]=MB(c[i]+np.outer(sn*np.where(cs>0,r[i],l[i])*rim,x[i]))
    P[:,-1]=P[:,0];Ks=np.tile(np.clip(np.abs(sn)*1.25-.1,0,1)[None],(nv,1));L=[(S,lay,G,Ks),(B,'all',Gb,1-Ks)]
    return M.add(P,(lambda p,i,j:W(tv[i])) if callable(W) else W,art(L,g,.40,.3,3.),O,True,dens,tag)
fac=lambda a,s:(lambda th,v:1+a*np.sign(np.sin(3*th+s+9*v))*np.abs(np.sin(3*th+s+9*v))**.5+a*.8*np.sin(5*th-17*v+s))
# 몸: 뿔 끝 → 등 → 배 → 부리
BD=[(357,128,1),(318,122,8),(284,133,16),(250,152,27),(218,182,40),(194,220,48),(186,262,62),(206,298,72),(246,310,58),(284,322,42),(322,330,29),(356,338,18),(396,341,1)]
bw=lambda t:ramp(t,[(.02,'h2'),(.16,'h2'),(.28,'h1'),(.38,'h1'),(.52,'hips'),(.72,'hips'),(.86,'bk'),(1.,'bk')])
slab(BD,[.012,.050,.095,.145,.200,.250,.290,.310,.295,.245,.170,.095,.010],bw,46,26,g=1.12,bump=fac(.065,.4),dens=2.2)
# 아래 추
slab([(250,322,62),(250,350,50),(250,374,33),(248,398,18),(247,424,8),(247,447,1)],[.27,.235,.165,.095,.045,.006],lambda t:ramp(t,[(.10,'hips'),(.35,'k0'),(.60,'k0'),(.90,'k1')]),16,20,g=1.05,bump=fac(.06,1.7),tag='keel')
# 둘레에 돋은 결정: (밑, 끝, 반폭 화소, 가로 자리 m, 벌어지는 정도 m, 뼈)
SH=[((158,215),(178,163),13,0,0,'h1'),((206,172),(236,130),11,0,0,'h1'),((142,282),(129,237),13,.10,.05,'hips'),((142,282),(129,237),13,-.10,-.05,'hips'),((146,322),(116,292),13,.16,.08,'hips'),((146,322),(116,292),13,-.16,-.08,'hips'),
    ((158,340),(111,318),14,.10,.05,'hips'),((158,340),(111,318),14,-.10,-.05,'hips'),((176,350),(143,356),13,.20,.10,'hips'),((176,350),(143,356),13,-.20,-.10,'hips'),
    ((246,240),(252,228),8,.05,.02,'h1'),((246,240),(252,228),8,-.05,-.02,'h1'),((276,275),(281,257),12,.06,.02,'hips'),((276,275),(281,257),12,-.06,-.02,'hips'),((318,300),(327,287),9,.04,.02,'bk'),((318,300),(327,287),9,-.04,-.02,'bk'),((244,190),(251,195),8,0,0,'h1'),((272,150),(283,156),7,0,0,'h2')]
def shard(b,t,hw,x0,dx,bone,g=1.15,th=.55,x1=None,mid=.35):
    b,t=np.array(b,float),np.array(t,float);p=lambda q,x:W3(q)+X*x;x1=x0+dx if x1 is None else x1
    c=[p(b,x0),p(b*(1-mid)+t*mid,x0*(1-mid)+x1*mid),p(b*.3+t*.7,x0*.3+x1*.7),p(t,x1)];tb(M,c,[hw/200*.80,hw/200,hw/200*.62,.003],{bone:1.},S,'all',b,b*.08+t*.92,g,nu=6,nv=9,hw=hw*.75,tag='shard',tip=None,flat=th,ao=.35,dens=1.9)
for q in SH:shard(*q)
RIM=[((300,118),(322,104),8,'h2'),((262,132),(268,104),11,'h2'),((236,150),(226,116),13,'h1'),((206,176),(186,146),15,'h1'),((182,200),(154,176),16,'h1'),((164,228),(132,212),17,'h1'),((152,258),(116,250),17,'hips')]
for k,(b,t,hw,bn) in enumerate(RIM):   # 등줄기 가시: 가운데 하나, 양옆으로 비껴 하나씩
    shard(b,t,hw,0,0,bn,1.22,.7)
    if k>0:
        for s in (1,-1):q=(np.array(b)+np.array(RIM[k-1][0]))/2+(8,8);d=np.array(t,float)-b;shard(q,q+d*.80,hw*.85,s*(.035+.018*k),s*(.05+.02*k),bn,1.12,.6)
for s in (1,-1):   # 옆구리에 포개진 큰 결정 둘씩
    shard((190,346),(151,367),13,s*.262,0,'hips',1.25,.45,s*.330);shard((236,330),(206,372),15,s*.270,0,'hips',1.25,.45,s*.345,.45);shard((214,344),(172,350),11,s*.285,0,'hips',1.2,.45,s*.325)
    # 추 둘레를 감싸는 가는 갈비
    for a,b_,c_,d_ in (((172,352),(176,378),(200,394),(236,404)),((330,350),(322,372),(300,388),(258,406)),((292,352),(300,370),(286,386),(256,398))):
        z0=.20*s;tb(M,[W3(a)+X*z0,W3(b_)+X*z0*1.25,W3(c_)+X*z0*.95,W3(d_)+X*z0*.25],[.016,.022,.018,.004],lambda t:ramp(t,[(.2,'hips'),(.9,'k0')]),S,'all',(236,392),(252,420),1.1,nu=6,nv=12,hw=5,tag='rib',tip=None,flat=.6)
# 갇힌 손: 옆면 위로 살짝 돋은 입체(원화의 손을 그대로)
def relief(cx,cy,hx,hy,ang,x0,h,bone,g=1.2):
    n=9;u=np.linspace(-1,1,n);a=math.radians(ang);G=np.zeros((n,n,2));hh=np.zeros((n,n))
    for i in range(n):
        for j in range(n):dx,dy=u[j]*hx,u[i]*hy;G[i,j]=(cx+dx*math.cos(a)-dy*math.sin(a),cy+dx*math.sin(a)+dy*math.cos(a));hh[i,j]=max(0,1-u[i]**2)*max(0,1-u[j]**2)
    for s in (1,-1):P=np.array([[W3(G[i,j])+X*s*(x0+h*hh[i,j]**.7) for j in range(n)] for i in range(n)]);quad(M,G,P,{bone:1.},S,'all',X*s,g=g,ao=.15,top=.2,tag='hand3',dens=2.4)
if __name__=='__main__':print(M.tris(),len(M.parts))
