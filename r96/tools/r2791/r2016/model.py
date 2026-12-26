"""R2016 고슴도치 가시 사탕 — 2D 원화(r1395/076) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소, 허공에 떠 있음.
벌집처럼 각진 호박빛 엿 덩어리, 별 모양으로 돋은 둥근 혹 다섯, 앞쪽에 검게 뚫린 구멍, 앞으로 뻗친 엿가시. 뒤는 겹겹의 벌집 고리."""
from art import *
from free import *
from blob import *
D_='r1395/076-ep1b06b-hedgehog-spike-candy';S,F,B,A3=Art(D_,'walk_side6'),Art(D_,'walk_down4'),Art(D_,'walk_up4'),Art(D_,'atk_side6',3);M=Model();pi=math.pi;CY=.79;C=V(0,CY,0)
SPK=[(312,300),(330,286),(352,300),(420,270),(420,420),(345,425),(322,392),(300,398),(305,372),(318,350),(312,322)]
S.layer('b',None,cut=[SPK],soft=8,er=2,patch=[(-70,30),(-90,-10)]);B.layer('b',None,cut=[[(165,175),(214,205),(200,232),(165,232)],[(300,205),(345,175),(345,232),(312,232)]],soft=8,er=2)
S.layer('s1',[[(322,378),(345,372),(372,378),(398,368),(396,376),(372,392),(345,394),(322,398)]],soft=3,er=0)
KN={'top':V(0,.70,-.15),'r':V(-.59,.15,-.07),'l':V(.59,.15,-.07),'rl':V(-.42,-.49,-.02),'ll':V(.42,-.49,-.02)}   # 혹 끝
PS=[(V(0,0,0),(236,335)),(KN['top'],(199,200)),(V(0,.45,-.10),(203,240)),(KN['r'],(133,317)),(V(-.42,.08,-.02),(160,320)),(KN['rl'],(158,424)),(V(-.30,-.34,0),(180,395)),(KN['ll'],(302,440)),(V(.2,-.34,.05),(280,398)),(V(0,0,.47),(322,335)),(V(0,.30,.38),(300,262)),(V(0,-.32,.36),(306,402)),(V(0,-.52,0),(232,432)),(KN['l'],(362,272)),(V(0,.52,.05),(262,232)),(V(-.40,.38,-.02),(165,262)),(V(-.5,-.2,-.05),(150,372))]
PB=[(V(0,0,0),(262,335)),(KN['top'],(262,202)),(V(0,.45,-.1),(262,238)),(KN['l'],(140,292)),(V(.42,.08,0),(172,305)),(KN['r'],(382,292)),(V(-.42,.08,0),(350,305)),(KN['ll'],(177,432)),(V(.3,-.34,0),(195,398)),(KN['rl'],(345,432)),(V(-.3,-.34,0),(330,398)),(V(0,-.52,0),(262,440)),(V(-.38,.38,0),(345,250)),(V(.38,.38,0),(178,250)),(V(.52,-.2,0),(158,370)),(V(-.52,-.2,0),(366,370))]
VR=View(S,'b',-50,PS,off=8);VL=View(S,'b',-50,PS,flip=True,off=-2);VB=View(B,'b',180,PB);VW=[VR,VL,VB]
R=Rig();A_=R.add;A_('root',V(0,0,0),V(0,.1,0));A_('body',C,C+Z*.2,'root')
for n,p in KN.items():A_('k_'+n,C+p*.62,C+p,'body')
bw={'body':1.};LS,LB=lum(S,'b',9,60),lum(B,'b',9,60);HD=nz(V(-.24,.03,.40))   # 구멍 방향(오른쪽), 왼쪽은 거울
kd={n:nz(p) for n,p in KN.items()};ang=lambda D,d:np.arccos(np.clip(D@d,-1,1));sm=lambda x:x*x*(3-2*x)
def relief(P,N,amt):
    o=0;s=0
    for v,L in ((VR,LS),(VL,LS),(VB,LB)):w=v.k(N)**14+1e-6;o=o+w*np.clip(pick(L,v.uv(P))/26,-1,1);s=s+w
    return amt*o/s
_g=np.random.RandomState(7);_n=74;_i=np.arange(_n)+.5;_f=np.arccos(1-2*_i/_n);_t=pi*(1+5**.5)*_i;CEL=np.stack([np.sin(_f)*np.cos(_t),np.cos(_f),np.sin(_f)*np.sin(_t)],1);CEL=nz(CEL+_g.normal(size=CEL.shape)*.035);CV_=_g.uniform(-1,1,_n)
HOLES=(HD,HD*V(-1,1,1))
def cells(D):
    """방향마다 (모서리까지 거리, 칸 번호, 칸 안에서 아래쪽 정도)"""
    d=np.asarray(D,np.float32);sh=d.shape[:-1];q=d.reshape(-1,3);a=np.arccos(np.clip(q@CEL.T.astype(np.float32),-1,1));k=np.argpartition(a,1,1)[:,:2];r=np.take_along_axis(a,k,1);o=np.argsort(r,1);k=np.take_along_axis(k,o,1);r=np.take_along_axis(r,o,1);lo=(q-CEL[k[:,0]])[:,1]
    return (r[:,1]-r[:,0]).reshape(sh),k[:,0].reshape(sh),lo.reshape(sh)
def honey(d,k,lo,hol=None):
    e=np.exp(-(d/.040)**2)[...,None];w=np.exp(-(d/.10)**2)[...,None];in_=np.clip(d/.30,0,1)[...,None];v=CV_[k][...,None];dn=np.clip(-lo/.16,-1,1)[...,None]
    # 칸 안은 깊을수록 붉게, 아래쪽 벽에는 비쳐 든 주황빛이 고인다
    c=np.array((196,92,20),np.float32)*(1+.20*v)*(1-.34*in_)+np.array((66,44,8),np.float32)*np.clip(dn,0,1)*(.4+in_)-np.array((44,26,6),np.float32)*np.clip(-dn,0,1)
    c=c*(1-w)+np.array((226,132,40),np.float32)*(1+.18*dn)*w+np.array((40,58,44),np.float32)*e*np.clip(.55-dn*.6,0,1)
    if hol is not None:c=c*(1-.90*hol[...,None])+np.array((52,16,6),np.float32)*hol[...,None]*.8
    return c
def bodyfn(c,H,W2,hm,wm,rs):
    f=np.linspace(.012,pi-.012,H)[:,None];t=np.linspace(0,2*pi,W2)[None]+pi;D_=np.stack([np.sin(f)*np.sin(t),np.cos(f)*np.ones_like(t),np.sin(f)*np.cos(t)],-1);
    h=0;rim=0
    for q in HOLES:a=ang(D_,q);h=np.maximum(h,sm(np.clip((.275-a)/.09,0,1)));rim=np.maximum(rim,np.exp(-((a-.30)/.035)**2))
    x=honey(*cells(D_),h);x=x+rim[...,None]*np.array((70,44,14),np.float32);l=c.mean(2,keepdims=True);return np.clip(x*(1+.22*np.clip((l-cv2.GaussianBlur(l,(0,0),max(3.,W2/50))[...,None])/60,-1,1)),0,255)
def knobfn(c,H,W2,hm,wm,rs):
    v=np.linspace(0,1,H)[:,None];u=np.linspace(0,2*pi,W2)[None];n=cv2.GaussianBlur(np.random.RandomState(4).normal(size=(H,W2)).astype(np.float32),(0,0),max(2.,W2/22));n/=n.std()+1e-6;k=.50+.52*sm(np.clip(v/.60,0,1))+.10*np.clip(n,-1.5,1.5)-.16*np.exp(-(n/.10)**2)*(1-v*.6);x=np.array((204,96,20),np.float32)*k[...,None];g=np.exp(-((v-.80)/.07)**2)*np.clip(np.cos(u*2.)*.6+.5,0,1);return np.clip(x+g[...,None]*np.array((60,74,54),np.float32),0,255)
def shape(D):
    r=1/np.sqrt((D[...,0]/.525)**2+(D[...,1]/.515)**2+(D[...,2]/np.where(D[...,2]>0,.47,.40))**2)
    for n,d in kd.items():r=r+(.085 if n!='top' else .07)*np.exp(-(ang(D,d)/.36)**2)
    return r
D=sph(62,112,pi);r=shape(D);P0=C+D*r[...,None];_d,_k,_l=cells(D);r=r+.020*np.exp(-(_d/.09)**2)-.010
for q in (HD,HD*V(-1,1,1)):a=ang(D,q);r=r-(.20 if q[0]<0 else .15)*sm(np.clip((.285-a)/.085,0,1))
P=C+D*r[...,None];P[:,-1]=P[:,0]
W_=lambda p,i,j:(lambda n,t:mix((1-t,bw),(t,{'k_'+n:1.})))(*max(((n,float(sm(np.clip((np.linalg.norm(p-C)-.50)/.22,0,1)))*float(np.clip((.50-ang(nz(p-C),d))/.25,0,1))) for n,d in kd.items()),key=lambda x:x[1]))
def amber(c,H,W2,hm,wm,rs):   # 속이 비치는 호박빛: 밝은 모서리는 더 밝게, 어두운 칸은 붉은 기로
    l=c.mean(2,keepdims=True);b=cv2.GaussianBlur(l[...,0],(0,0),max(3.,W2/70))[...,None];return c*(1+.36*np.clip((l-b)/(b+14),-1,1.3))
class Sh:   # 가운데를 옮긴 View
    def __init__(s,v):s.v,s.A,s.lay=v,v.A,v.lay
    def uv(s,P):return s.v.uv(P-C)
    def k(s,N):return s.v.k(N)
VC=[Sh(v) for v in VW];skin(M,P,D,VC,W_,1.0,True,2.6,'body',fn=bodyfn,soft=.55)
def knob(n):
    d=kd[n];L=np.linalg.norm(KN[n]);k=1.06 if n=='top' else 1.;pr=[(.36,.235),(.44,.178),(.50,.140),(.56,.118),(.61,.110),(.66,.114),(.71,.120),(.755,.115)];n0=len(pr);sc=L/.70*.985;rows=[(a*sc,b*k) for a,b in pr];rc=.115*k;base=rows[-1][0]
    for a in (.35,.7,1.05,1.35,1.55):rows.append((base+rc*math.sin(a)*.95,rc*math.cos(a)))
    t=np.linspace(0,len(rows)-1,20);q=np.stack([np.interp(t,range(len(rows)),[x[i] for x in rows]) for i in (0,1)],1);e1=nz(np.cross(d,Z if abs(d[2])<.9 else X));e2=np.cross(d,e1);th=np.linspace(0,2*pi,29);P=np.zeros((20,29,3));O=np.zeros_like(P)
    for i,(a,rr) in enumerate(q):
        for j,x in enumerate(th):o=e1*math.cos(x)+e2*math.sin(x);O[i,j]=o+d*(.05 if i<12 else (i-11)*.35);P[i,j]=C+d*a+o*rr*(1+.035*math.sin(3*x+a*30)+.02*math.sin(5*x-a*22))
    P=P+nz(O)*relief(P-C,nz(O),.010)[...,None];P[:,-1]=P[:,0];wf=lambda p,i,j:(lambda t:mix((1-t,bw),(t,{'k_'+n:1.})))(float(sm(np.clip((np.linalg.norm(p-C)-.50)/.22,0,1))))
    skin(M,P,O,VC,wf,1.06,True,2.2,'knob',fn=knobfn,soft=.4)
for n in KN:knob(n)
# 엿가시: 앞 아래에 부챗살로 뻗어 위로 휘는 가시 (방위, 높이, 길이, 뿌리 굵기, 휨)
SP=[('s0',0,-3,0.442,.062,.05),('s1',-27,-13,0.391,.055,.05),('s2',29,-10,0.383,.055,.05),('s3',-15,-31,0.357,.050,.08),('s4',18,-33,0.340,.050,.08),
    ('m',-42,2,0.230,.038,.03),('m',43,4,0.230,.038,.03),('m',-9,16,0.212,.036,.02),('m',12,19,0.196,.034,.02),('m',-37,-31,0.238,.038,.05),('m',38,-32,0.230,.038,.05),('m',2,-48,0.246,.040,.07)]
for n in ('s0','s1','s2','s3','s4','m'):A_('sp_'+n,C+V(0,-.02,.36),C+V(0,-.02,.6),'body')
R.scaled=('body',)+tuple('sp_'+n for n in ('s0','s1','s2','s3','s4','m'))
def horn(c,H,W2,hm,wm,rs):
    v=((np.arange(H)+.5)/H)[:,None];x=(np.arange(W2)+.5)/W2;g=.84+.30*np.cos(x*2*pi)[None];k=.62+.62*np.clip(v,0,1)**.9;l=c.mean(2,keepdims=True);c=c*(l.mean()/(l+18))**.45;x_=c*(k*g)[...,None];q_=(.62-.30*np.clip(v,0,1))[...,None];return np.clip(x_*(1-q_)+x_.mean(2,keepdims=True)*np.array((1.60,.82,.24),np.float32)*q_,0,255)   # 뿌리 쪽은 붉은 호박빛
for n,az,el,L,rb,bend in SP:
    a,e=math.radians(az),math.radians(el-6);d=V(math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e));s0=C+d*(float(shape(d[None])[0])-.075);up=nz(Y-d*(Y@d));f=nz(d*.72+Z*.28);t=np.linspace(0,1,9);path=np.array([s0+f*(L+.075)*x+up*bend*(2.2*x*x-1.0*x) for x in t]);rad=np.interp(t,[0,.12,.45,.8,1.],[rb*1.35,rb,rb*.62,rb*.30,.008]);T,A,U=frames(path);nu=10;th=np.linspace(0,2*pi,nu+1);P=np.zeros((9,nu+1,3));O=np.zeros_like(P);G=np.zeros((9,nu+1,2))
    for i in range(9):
        o=np.outer(np.cos(th),A[i])+np.outer(np.sin(th),U[i]);P[i]=path[i]+o*rad[i];O[i]=o;G[i,:,0]=328+64*t[i];G[i,:,1]=385-10*t[i]**2+np.cos(th)*7*(1-t[i]*.8)
    P[:,-1]=P[:,0];wb=lambda p,i,j,b='sp_'+n:mix((1-min(1,i/1.5),bw),(min(1,i/1.5),{b:1.}));M.add(P,wb,art([(S,'s1',G,np.ones(G.shape[:2]))],1.0,.35,.4,fn=horn),O,True,2.,'spike')
