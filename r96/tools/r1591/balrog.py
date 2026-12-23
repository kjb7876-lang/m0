"""발록 2판 — 원화에서 뜬 조각을 뼈에 단 입체 인형. 몸은 보는 쪽마다 그 쪽 원화 조각이 나오고, 날개와 칼은 온전한 입체다. 앞 +Z, 보스 왼쪽 +X, 1 = 1m."""
import os,sys;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','r1590')]
import os;from paths import ART,OUT,HERE
from kit import *
import bparts as BP, bart, cv2, pieces as PCS, fire_art
from relaxw import relax
from scipy.ndimage import gaussian_filter, maximum_filter
V=lambda *a:np.array(a,float)
X,Y,Z=V(1,0,0),V(0,1,0),V(0,0,1);PX=323.;EL=math.radians(18);REL=.8333;PY=PX*math.cos(EL)   # 원화는 18도 내려다본 그림: 세로 1m = PY px
R=Rig();at=Atlas(2048,1536,3)
class SMesh(Mesh):
    def __init__(s):super().__init__();s.slot=[]
    def add(s,P,*a,slot=0,**k):super().add(P,*a,**k);s.slot.append(np.full(len(P),slot))
M=SMesh()
def ramp(x,K):
    x=float(x)
    if x<=K[0][0]:return {K[0][1]:1.}
    for (a,p),(b,q) in zip(K,K[1:]):
        if x<=b:
            t=(x-a)/(b-a);t=t*t*(3-2*t);return {p:1.} if p==q else {p:1-t,q:t}
    return {K[-1][1]:1.}
def mixw(a,b,t):
    o={k:v*(1-t) for k,v in a.items()}
    for k,v in b.items():o[k]=o.get(k,0)+v*t
    return {k:v for k,v in o.items() if v>1e-3}
# ================= 뼈대 =================
R.add('root',V(0,0,0),V(0,.2,0));R.add('hips',V(0,1.19,-.02),V(0,1.36,-.02),'root');R.add('spine',V(0,1.36,-.02),V(0,1.57,-.02),'hips');R.add('chest',V(0,1.57,-.02),V(0,1.80,-.02),'spine');R.add('chest2',V(0,1.80,-.02),V(0,2.02,0),'chest')
R.add('neck',V(0,2.02,.03),V(0,2.13,.10),'chest2');R.add('head',V(0,2.13,.10),V(0,2.42,.14),'neck');R.add('jaw',V(0,2.15,.16),V(0,2.05,.32),'head')
SH,EB,WR=V(.50,1.97,-.03),V(.66,1.575,-.08),V(.71,1.09,.03);F0=nz(WR-EB)
HP,KN_,AN=V(.17,1.19,-.02),V(.205,.687,.22),V(.235,.25,-.02)
for s,q in (('L',1),('R',-1)):
    m=V(q,1,1);R.add('clav'+s,V(.10,2.0,0)*m,SH*m,'chest2');R.add('arm'+s,SH*m,EB*m,'clav'+s);R.add('fore'+s,EB*m,WR*m,'arm'+s);R.add('hand'+s,WR*m,(WR+F0*.2)*m,'fore'+s)
    R.add('thigh'+s,HP*m,KN_*m,'hips');R.add('shin'+s,KN_*m,AN*m,'thigh'+s);R.add('foot'+s,AN*m,V(.24,.05,.17)*m,'shin'+s)
GRIP=(WR+F0*.108)*V(-1,1,1);R.add('sword',GRIP,GRIP+Z*2.0,'handR')
BETA=math.radians(28);WS=1/math.cos(BETA)*.98
def wpos(px,py,bow=0.):
    x=-(np.asarray(px,float)-512)/PX;y=(960-np.asarray(py,float))/PY;d=(x-.215)*WS;return np.stack([.215+d*math.cos(BETA),y,-.19-d*math.sin(BETA)-bow],-1)
FG={0:[(292,150),(250,150),(168,214),(95,320),(72,385),(74,440)],1:[(294,155),(232,232),(165,338),(119,470),(113,580),(161,681)],2:[(292,170),(236,300),(208,400),(205,500),(224,545)]}
KN={0:(168,214),1:(165,338),2:(208,400)}
wj=dict(a=wpos(440,335),b=wpos(310,262),c=wpos(296,150))
for s,q in (('L',1),('R',-1)):
    m=V(q,1,1);R.add('wa'+s,wj['a']*m,wj['b']*m,'chest2');R.add('wb'+s,wj['b']*m,wj['c']*m,'wa'+s);R.add('wc'+s,wj['c']*m,wpos(387,99)*m,'wb'+s)
    for k in range(3):R.add(f'pf{k}{s}',wj['c']*m,wpos(*KN[k])*m,'wc'+s);R.add(f'pf{k}t{s}',wpos(*KN[k])*m,wpos(*FG[k][-1])*m,f'pf{k}{s}')
# 화면을 보는 잎뼈: 팔다리는 제 축을 따라 구르고(xl), 어깨 덮개는 통째로 마주 본다(xd), 발은 세운 축으로 돈다(xf)
PSI=math.radians(28);NS=V(-math.sin(PSI),0,math.cos(PSI));roll=[]
def leaf(n,par,j,ax,kind,n0,**k):
    ax=nz(ax);n0=nz(n0-ax*(n0@ax));R.add(n,j,j+ax*.1,par);roll.append(dict(b=n,ax=ax.round(5).tolist(),n=n0.round(5).tolist(),k=kind,**k));return n0
N0={}
for s,q in (('L',1),('R',-1)):
    m=V(q,1,1)
    for n,a,b in (('arm',SH,EB),('fore',EB,WR),('hand',WR,WR+F0*.2),('thigh',HP,KN_),('shin',KN_,AN)):N0[n+s]=leaf('x'+n+s,n+s,a*m,(b-a)*m,'l',Z)
    N0['foot'+s]=leaf('xfoot'+s,'foot'+s,AN*m,Y,'f',Z);N0['del'+s]=leaf('xdel'+s,'clav'+s,SH*m,Y,'d',Z,arm='arm'+s,aa=nz((EB-SH)*m).round(5).tolist())
# ================= 그림 =================
D=PCS.allp();wg=BP.wing();sw=BP.sword()
def put(n,a,al=None,**k):a=np.clip(a,0,255);at.put(n,a[...,:3],(a[...,3]/255 if a.shape[2]==4 else np.ones(a.shape[:2])) if al is None else al,**k)
for n,p in D.items():put(n,p['im'])
lift=lambda a,k,c=(1,1,1):np.clip(a[...,:3]*k*np.array(c),0,255)
nl,lb,st,_=cv2.connectedComponentsWithStats((wg[...,3]>40).astype(np.uint8));big=1+int(np.argmax(st[1:,4]));wg[...,3]*=cv2.dilate((lb==big).astype(np.uint8),np.ones((3,3)))
put('wing',np.dstack([np.clip(wg[...,:3]*1.06,0,255),wg[...,3]]))
sg=bart.fill_alpha(np.dstack([sw[...,:3],np.maximum(BP.gridpoly(BP.UP+BP.LO[::-1]),BP.gridpoly(BP.GUARD))]),200);put('blade',sg[:, -BP.SX0-32:])
put('grip',lift(sw[BP.SY-13:BP.SY+13,BP.SX0*-1-168:-BP.SX0-124],1.25));PM=sw[BP.SY-34:BP.SY+26,0:52];put('pommel',lift(bart.fill_alpha(PM),1.1))
FP=fire_art.pieces()
for n,p in FP.items():im=np.clip(p['im'],0,255);put('F_'+n,cv2.resize(im.astype(np.float32),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA) if n=='sm' else im,lo=26)
at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;print('atlas',at.W,at.H)
# ================= 조각 판 =================
def grid(p,gs):
    """비치지 않는 칸만 남긴 바둑판 → 꼭짓점 px(그림 칸 좌표), 부풀 높이, 면"""
    h_,w_=p['im'].shape[:2];nx=max(3,int(round(w_/gs))+1);ny=max(3,int(round(h_/gs))+1);gx=np.linspace(0,w_,nx);gy=np.linspace(0,h_,ny);al=p['im'][...,3];keep=np.zeros((ny-1,nx-1),bool)
    for r in range(ny-1):
        for c in range(nx-1):b=al[max(0,int(gy[r])-1):int(gy[r+1])+2,max(0,int(gx[c])-1):int(gx[c+1])+2];keep[r,c]=(b>60).any()
    ID=-np.ones((ny,nx),int);Q=[]
    for r in range(ny):
        for c in range(nx):
            if keep[max(r-1,0):r+1,max(c-1,0):c+1].any():ID[r,c]=len(Q);Q.append((gx[c],gy[r]))
    F=[]
    for r in range(ny-1):
        for c in range(nx-1):
            if keep[r,c]:a,b,d,e=ID[r,c],ID[r,c+1],ID[r+1,c],ID[r+1,c+1];F+=[(a,d,b),(b,d,e)] if (r+c)%2 else [(a,d,e),(a,e,b)]
    Q=np.array(Q);h=bart.samp(p['h'],np.clip(Q[:,0],0,w_-1),np.clip(Q[:,1],0,h_-1));return Q,h,np.array(F),Q/np.array([w_,h_])
def plate(n,place,W,slot,tag,gs=14,flip=False,nout=None,tint=1.,kh=1.):
    p=D[n];Q,h,F,uv=grid(p,gs);q=Q+np.array([p['x0'],p['y0']]);P,nn=place(q,h*kh);N=normals(P,F)
    if (N@nn).sum()<0:F=F[:,[0,2,1]];N=-N
    M.add(P,F,at.uv(n,uv[:,0],uv[:,1]),W(P,q) if callable(W) else W,N,(tint,)*3,0.,tag,slot=slot)
def limb(n,JA,JB,n0,bone,slot,flip=False,dz=0.,kw=1.,dzb=None,tint=1.,L=None,gs=14):
    p=D[n];A,B=np.array(p['A'],float),np.array(p['B'],float);f=np.array([-1 if flip else 1,1.]);u=(B-A)*f;l=np.linalg.norm(u);u/=l;up=np.array([-u[1],u[0]]);a=JB-JA;Lb=np.linalg.norm(a);a=a/Lb;L=L or Lb;e2=np.cross(a,n0);dzb=dz if dzb is None else dzb
    def place(q,h):
        d=(q-A)*f;t=(d@u)/l;s=(d@up)/p['PX']*kw;z=dz+(dzb-dz)*np.clip(t,0,1);return JA+a*(t*L)[:,None]+e2*s[:,None]+n0*(h+z)[:,None],n0
    plate(n,place,{bone:1.},slot,n,gs=gs,tint=tint)
def disc(n,J,c,bone,slot,flip=False,dz=0.,k=1.,tint=1.):
    p=D[n];f=-1 if flip else 1
    def place(q,h):return J+X*((q[:,0]-c[0])*f/p['PX']*k)[:,None]-Y*((q[:,1]-c[1])/p['PX']*k)[:,None]+Z*(h+dz)[:,None],Z
    plate(n,place,{bone:1.},slot,n,tint=tint)
def foot(n,J,bone,slot,zb,flip=False,k=1.,tint=1.):
    p=D[n];f=-1 if flip else 1;A,B=np.array(p['A'],float),np.array(p['B'],float);yb=J[1]
    def place(q,h):   # 발끝(B) 아래 그림은 바닥을 따라 앞으로 눕힌다: 화면에서는 원화 그대로 보이고 바닥 밑으로는 안 들어간다
        t=(q[:,1]-A[1])/(B[1]-A[1]);lo=np.maximum(q[:,1]-B[1],0)/p['PX']*k;t=np.minimum(t,1);return J+X*((q[:,0]-A[0])*f/p['PX']*k)[:,None]-Y*(t*yb-.004)[:,None]+Z*(h*.8+t*zb+lo/math.sin(EL))[:,None],Z
    plate(n,place,{bone:1.},slot,n,gs=11,tint=tint)
TW=[(1.06,'hips'),(1.27,'hips'),(1.47,'spine'),(1.68,'chest'),(1.89,'chest2'),(2.3,'chest2')]
def torsoW(P,q):
    o=[]
    for p in P:
        w=ramp(p[1],TW);k=float(smooth((abs(p[0])-.24)/.20)*smooth((p[1]-1.70)/.18)*.6);o.append(mixw(w,{'clavL' if p[0]>0 else 'clavR':1.},k) if k>.01 else w)
    return o
def body(n,psi,cx,W,slot,dz=0.,mirror=False,kh=1.,tint=1.,gs=15):
    r=V(math.cos(psi),0,math.sin(psi));nn=V(-math.sin(psi),0,math.cos(psi));m=V(-1 if mirror else 1,1,1);p_=D[n]
    def place(q,h):return (r*((q[:,0]-cx)/p_['PX'])[:,None]+Y*((960-q[:,1])/PY)[:,None]+nn*(h+dz)[:,None]+V(0,0,-.02))*m,nn*m
    plate(n,place,W,slot,n,kh=kh,gs=gs,tint=tint)
def headW(jy,jx=None):
    """턱 아래는 jaw 로"""
    def f(P,q):
        o=[]
        for a in q:
            k=float(smooth((a[1]-jy)/16));k*=1. if jx is None else float(smooth((26-abs(a[0]-jx))/10+.5));o.append({'head':1-k,'jaw':k} if k>.01 else {'head':1.})
        return o
    return f
CS,CF,CB=560.,517.,512.5
for sl,mi in ((1,False),(2,True)):
    a,b=('R','L') if not mi else ('L','R');body('torsoS',PSI,CS,torsoW,sl,mirror=mi);body('headS',PSI,CS,headW(312,642),sl,dz=.15,mirror=mi,gs=12)
    disc('dN',R.J['arm'+a],(413,350),'xdel'+a,sl,flip=mi,dz=.06);disc('dF',R.J['arm'+b],(700,372),'xdel'+b,sl,flip=mi,dz=.05,tint=.92)
body('torsoF',0,CF,torsoW,3);body('headF',0,CF,headW(318,520),3,dz=.16,gs=12);disc('dFl',R.J['armR'],(356,352),'xdelR',3,dz=.13);disc('dFr',R.J['armL'],(678,352),'xdelL',3,dz=.13)
body('torsoB',math.pi,CB,torsoW,4);body('headB',math.pi,CB,{'head':1.},4,dz=.06,gs=13)
# 팔 앞: 오른팔은 주먹, 왼팔은 갈퀴. 뒤: 뒷모습 원화
G_=lambda s:(R.J['arm'+s],R.J['fore'+s],R.J['hand'+s],R.T['hand'+s])
a,b,c,d=G_('R');limb('bN',a,b,N0['armR'],'xarmR',5,dz=.015);limb('fN',b,c,N0['foreR'],'xforeR',5,dz=-.035,dzb=.055);limb('fist',c,d,N0['handR'],'xhandR',5,dz=.0,L=60/PX)
a,b,c,d=G_('L');limb('bF',a,b,N0['armL'],'xarmL',5,dz=.015);limb('fF',b,c,N0['foreL'],'xforeL',5,dz=-.035,dzb=.0);limb('claw',c,d,N0['handL'],'xhandL',5,dz=.0,L=92.2/PX)
a,b,c,d=G_('L');limb('bBl',a,b,N0['armL'],'xarmL',6,dz=.015);limb('fBl',b,c,N0['foreL'],'xforeL',6,dz=-.035,dzb=.0);limb('hBl',c,d,N0['handL'],'xhandL',6,L=81/PX)
a,b,c,d=G_('R');limb('bBr',a,b,N0['armR'],'xarmR',6,dz=.015);limb('fBr',b,c,N0['foreR'],'xforeR',6,dz=-.035,dzb=.0);limb('hBr',c,d,N0['handR'],'xhandR',6,dz=.03,L=76/PX)
# 다리: 앞(발톱이 보는 쪽) · 오른쪽 봄 · 왼쪽 봄 · 뒤
for s,base,q in (('R',7,-1),('L',11,1)):
    h,k,an=R.J['thigh'+s],R.J['shin'+s],R.J['foot'+s];n1,n2=N0['thigh'+s],N0['shin'+s];z=dict(dz=-.09,dzb=.012)
    for i,(t,sh_,ft,fl,zb,kf) in enumerate((('thN','shN','ftN',s=='L',.45,1.),('thF','shF','ftF',False,.16,1.),('thF','shF','ftF',True,.16,1.),('thBl','shBl','ftBl',s=='R',.16,.92))):
        limb(t,h,k,n1,'xthigh'+s,base+i,flip=fl,**z);limb(sh_,k,an,n2,'xshin'+s,base+i,flip=fl,dz=-.03,dzb=.0);foot(ft,an,'xfoot'+s,base+i,zb,flip=fl,k=kf)
print('조각 판',M.n,sum(len(f) for f in M.F))
# ================= 칼 =================
def loft2(tex,C,a,b,AX,AY,uv,W,nu,tint=(1,1,1),gloss=.12,tag='',k=None,post=None,cap=(False,False)):
    """줄마다 자리를 그대로 주는 몸통. uv(th[],v)→(u,v). k(th,v) 반지름 배율"""
    n=len(C);C=np.asarray(C,float);th=np.linspace(-np.pi,np.pi,nu+1);P=[];U=[];Wt=[]
    AX=np.broadcast_to(np.asarray(AX,float),(n,3));AY=np.broadcast_to(np.asarray(AY,float),(n,3))
    for r in range(n):
        v=r/(n-1);kk=1. if k is None else k(th,v);p=C[r]+np.outer(np.sin(th)*a[r]*kk,AX[r])+np.outer(np.cos(th)*b[r]*kk,AY[r]);P.append(p);u_,v_=uv(th,v);U.append(np.stack([np.broadcast_to(u_,th.shape),np.broadcast_to(v_,th.shape)],-1));w=W(v,p) if callable(W) else W;Wt+=[w]*(nu+1) if isinstance(w,dict) else w
    P=np.vstack(P);U=np.vstack(U)
    if post is not None:P=post(P)
    F=quads(n,nu+1);N=normals(P,F)
    for r in range(n):i,j=r*(nu+1),r*(nu+1)+nu;m=nz(N[i]+N[j]);N[i]=N[j]=m
    if (N*(P-np.repeat(C,nu+1,0))).sum()<0:F=F[:,[0,2,1]];N=-N
    M.add(P,F,at.uv(tex,U[:,0],U[:,1]),Wt,N,tint,gloss,tag)
    for e,on in enumerate(cap):
        if on:
            r=0 if e==0 else n-1;q=np.vstack([P[r*(nu+1):r*(nu+1)+nu+1],P[r*(nu+1):r*(nu+1)+nu].mean(0)]);ax=nz(C[0]-C[1]) if e==0 else nz(C[-1]-C[-2]);f=np.array([(nu+1,c,c+1) for c in range(nu)]);nn=normals(q,f)
            if nn[nu+1]@ax<0:f=f[:,[0,2,1]];nn=-nn
            uu=np.vstack([U[r*(nu+1):r*(nu+1)+nu+1],U[r*(nu+1):r*(nu+1)+nu].mean(0)]);w=Wt[r*(nu+1):r*(nu+1)+nu+1];M.add(q,f,at.uv(tex,uu[:,0],uu[:,1]),w+[w[0]],nz(nn+ax*.5),tint,gloss,tag+'cap')
def angu(th,m=.97):a=(th+np.pi)%(2*np.pi)-np.pi;return .5+.5*m*(.30*np.sin(a)+.70*np.arcsin(np.clip(np.sin(a),-1,1))/(np.pi/2))
sz=lambda s:(np.asarray(s,float)+100)/PX
def fnpoly(P):
    q=BP.tosw(P);o=[q[0]]
    for a in q[1:]:
        if a[0]>o[-1][0]+.8:o.append(a)
    return np.array(o)
U_,L_=fnpoly(BP.UP),fnpoly(BP.LO);ss=np.unique(np.r_[np.linspace(18,546.5,64),U_[:,0].clip(18,546.5),L_[:,0].clip(18,546.5)]);ss=ss[np.r_[True,np.diff(ss)>2.2]];up=np.interp(ss,U_[:,0],U_[:,1]);lo=np.interp(ss,L_[:,0],L_[:,1])
bw,bh=at.box['blade'][2:];buv=lambda s,p:(np.clip((np.asarray(s,float)+32)/bw,0,1),np.clip((np.asarray(p,float)+BP.SY)/bh,0,1))
for sd in (1,-1):
    e=np.array([-1,-.62,0,.62,1.]);P=[];Q=[]
    for s_,u_,l_ in zip(ss,up,lo):
        mid=0. if u_<0<l_ else (u_+l_)/2;tk_=np.interp(s_,[18,200,420,546],[.036,.034,.026,.002])
        for x in e:p=mid+(l_-mid)*x if x>0 else mid+(mid-u_)*x;P.append(V(sd*tk_*(1-abs(x))**.85,-p/PX,sz(s_)));Q.append(buv(s_,p))
    P=np.array(P)+GRIP;F=quads(len(ss),5);N=normals(P,F)
    if N[:,0].sum()*sd<0:F=F[:,[0,2,1]];N=-N
    M.add(P,F,at.uv('blade',*np.array(Q).T),{'sword':1.},N,(1,1,1),0.,'blade')
# 코등이: 위 뿔에서 아래 뿔까지 줄마다 앞뒤 끝
g=BP.gridpoly(BP.GUARD)>128;rows=np.where(g.any(1))[0];rows=np.unique(np.linspace(rows[0],rows[-1],30).astype(int))
for sd in (1,-1):
    P=[];Q=[]
    for r in rows:
        c=np.where(g[r])[0]
        br=np.where(np.diff(c)>3)[0];c=c[:br[0]+1] if len(br) else c   # 날 쪽에 끼어든 조각은 뺀다
        s0,s1=c[0]+BP.SX0,c[-1]+1+BP.SX0;p=r-BP.SY+.5;tk_=np.interp(abs(p),[0,40,80],[.050,.032,.006])
        for x in (0,.3,.7,1):P.append(V(sd*tk_*(1 if x in(.3,.7) else .18),-p/PX,sz(s0+(s1-s0)*x)));Q.append(buv(s0+(s1-s0)*x,p))
    P=np.array(P)+GRIP;F=quads(len(rows),4);N=normals(P,F)
    if N[:,0].sum()*sd<0:F=F[:,[0,2,1]];N=-N
    M.add(P,F,at.uv('blade',*np.array(Q).T),{'sword':1.},N,(1,1,1),0.,'guard')
t=np.linspace(0,1,9);loft2('grip',[GRIP+Z*z for z in np.interp(t,[0,1],[sz(-178),sz(-20)])],np.full(9,.027),np.full(9,.032),X,Y,lambda th,v:((v*3)%1*.96+.02 if v<1 else .98,.5-.38*np.cos(th)),{'sword':1.},14,gloss=0.,tag='grip')
pc=np.array([1.5,6,11,16,21,26,31,35,39,42,45,48,51.]);pa=PM[...,3]>120;pt=np.array([np.where(pa[:,int(c)])[0][[0,-1]] for c in pc])+[0,1.];pm,ph=pt.mean(1),np.diff(pt,axis=1)[:,0]/2   # 원화의 자루 끝 윤곽을 칸마다 그대로 따른다
f9=lambda v,a:np.interp(v,np.linspace(0,1,len(pc)),a);loft2('pommel',[GRIP+Z*sz(c+BP.SX0)+Y*(34-m)/PX for c,m in zip(pc,pm)],np.minimum(ph*.6,9)/PX,ph/PX,X,Y,lambda th,v:(f9(v,pc)/52,(f9(v,pm)-np.cos(th)*f9(v,ph)*.985)/60),{'sword':1.},14,gloss=0.,tag='pommel',cap=(True,True))
# ================= 날개 =================
def pdist(p,L):
    L=np.asarray(L,float);sl=np.linalg.norm(np.diff(L,axis=0),axis=1);c=np.r_[0,np.cumsum(sl)];best=np.full(len(p),1e9);tt=np.zeros(len(p))
    for i in range(len(L)-1):
        d=L[i+1]-L[i];t=np.clip(((p-L[i])@d)/(d@d),0,1);D=np.linalg.norm(p-L[i]-t[:,None]*d,axis=1);k=D<best;best[k]=D[k];tt[k]=(c[i]+t[k]*sl[i])/c[-1]
    return best,tt
al=wg[...,3];gs=10.5;gx=np.arange(0,418+gs,gs);gy=np.arange(0,604+gs,gs);ny,nx=len(gy),len(gx);mx=maximum_filter(al,5);keep=np.zeros((ny-1,nx-1),bool)
for r in range(ny-1):
    for c in range(nx-1):b=mx[int(gy[r]):int(gy[r+1])+1,int(gx[c]):int(gx[c+1])+1];keep[r,c]=b.size>0 and (b>90).sum()>3
ID=-np.ones((ny,nx),int);uvp=[]
for r in range(ny):
    for c in range(nx):
        if keep[max(r-1,0):r+1,max(c-1,0):c+1].any():ID[r,c]=len(uvp);uvp.append((gx[c]+BP.WX0,gy[r]+BP.WY0))
uvp=np.array(uvp);Fw=[]
for r in range(ny-1):
    for c in range(nx-1):
        if keep[r,c]:a,b,d,e=ID[r,c],ID[r,c+1],ID[r+1,c],ID[r+1,c+1];Fw+=[(a,d,b),(b,d,e)] if (r+c)%2 else [(a,d,e),(a,e,b)]
Fw=np.array(Fw);BL=[('wa',[(440,335),(310,262)],(24,19)),('wb',[(310,262),(296,150)],(19,16)),('wc',[(296,150),(325,115),(387,99)],(15,4))]
for k in range(3):f=FG[k];i=f.index(KN[k]);BL+=[(f'pf{k}',f[:i+1],(13,9)),(f'pf{k}t',f[i:],(9,3))]
dd=[];rr=[]
for n,L,(r0,r1) in BL:D_,t=pdist(uvp,L);dd.append(D_);rr.append(r0+(r1-r0)*t)
dd=np.array(dd);rr=np.array(rr);h_=np.sqrt(np.maximum(rr**2-dd**2,0)).max(0)/PX;h_=np.maximum(h_,.0045);near=(dd-rr*.6).min(0).clip(0);bow=.085*(1-np.exp(-(near/52)**2));ww=1/(np.maximum(dd-rr*.5,1.5))**2.6;ww/=ww.sum(0);Pw=wpos(uvp[:,0],uvp[:,1]);nrm=V(math.sin(BETA),0,math.cos(BETA))
for s,q in (('L',1),('R',-1)):
    m=V(q,1,1);Wv=[{BL[k][0]+s:float(w) for k,w in enumerate(c) if w>.02} for c in ww.T]
    for sd in (1,-1):
        P=(Pw-V(0,0,1)*bow[:,None]+nrm*(sd*h_)[:,None])*m;N=normals(P,Fw);F=Fw
        if (N@(nrm*m)).sum()*sd<0:F=F[:,[0,2,1]];N=-N
        M.add(P,F,at.uv('wing',(uvp[:,0]-BP.WX0)/418,(uvp[:,1]-BP.WY0)/604),Wv,N,(1,1,1) if sd<0 else (.90,.86,.86),0.,'wing' if sd<0 else 'wingin')
# ================= 마무리 =================
if __name__=='__main__':
    import time,pickle,os,hashlib;t0=time.time();FAST='--fast' in sys.argv
    P,N,U,T,W,F=M.arrays()
    if not FAST:relax(P,F,W,M.tag,{'wing':3,'wingin':3})
    M.SET=np.concatenate(M.slot);k=np.ones(len(P));np.savez(os.path.join(OUT,'mesh.npz'),P=P,N=N,U=U,F=F,T=T,S=M.SET);json.dump(M.tag,open(os.path.join(OUT,'tags.json'),'w'))
    if not FAST:
        c0=np.where(M.SET==0)[0];inv=-np.ones(len(P),int);inv[c0]=np.arange(len(c0));Fc=inv[F[(M.SET[F]==0).all(1)]];ao=shade_bake(P[c0],N[c0],Fc,far=.40);k[c0]=.44+.56*np.clip(ao*1.15,0,1)**.9
        for t_,a_,b_ in M.tag:
            if t_ in('wing','wingin'):k[a_:b_]=.94+.06*k[a_:b_]
            elif t_ in('blade','guard'):k[a_:b_]=1-(1-k[a_:b_])*.45
    o=0
    for ti in M.TI:n=len(ti);ti[:,:3]=np.clip(ti[:,:3]*.70*k[o:o+n,None],0,1);o+=n
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(os.path.join(OUT,'atlas.png'),compress_level=1);pickle.dump(R,open(os.path.join(OUT,'rig.pkl'),'wb'))
    def ub(n,m=.0):(u0,v0),(u1,v1)=at.uv(n,m,.0),at.uv(n,1-m,1.);return [round(float(x),5) for x in (u0,v0,u1,v1)]
    clips,XX=None,{}
    if os.path.exists(os.path.join(HERE,'balrog_mo.py')) and '--still' not in sys.argv:
        key=hashlib.md5(os.environ.get('ONLY','').encode()+open(os.path.join(HERE,'balrog_mo.py'),'rb').read()+open(os.path.join(HERE,'..','r1590','mo.py'),'rb').read()+pickle.dumps({n:(R.J[n].round(6).tolist(),R.T[n].round(6).tolist(),R.P[n]) for n in R.order})).hexdigest()
        try:kk,clips,XX=pickle.load(open(os.path.join(OUT,'motion.pkl'),'rb'));assert kk==key;print('동작은 전과 같아 다시 굽지 않음')
        except Exception:
            import balrog_mo;clips,XX=balrog_mo.author(R);pickle.dump((key,clips,XX),open(os.path.join(OUT,'motion.pkl'),'wb'))
    if clips is None:clips={'idle':([0,.5,1.],{'head':(None,np.tile([0,0,0,1.],(3,1)))})};XX.update(clips={'idle':{'loop':1}},chains=[],tails={},cols=[])
    # ---- 불: 그림마다 [왼, 뿌리, 오른, 끝] 자리. 몸의 불꽃은 원화에서 뜬 바로 그 자리에 보는 쪽마다 따로 붙인다
    def rc(n):(u0,v0),(u1,v1)=at.uv('F_'+n,0.,0.),at.uv('F_'+n,1.,1.);return [round(float(x),5) for x in (u0,v1,u1,v0)]
    XX['fire']={n:rc(n) for n in FP};r3=lambda P:[round(float(x),4) for x in P]
    def onbody(n,v,b,psi,cx,dz,ph,bend=1.,warp=1.):
        p=FP[n];h_,w_=p['im'].shape[:2];r=V(math.cos(psi),0,math.sin(psi));nn=V(-math.sin(psi),0,math.cos(psi));P=r*((p['x0']+w_/2-cx)/PX)+Y*((960-p['y0']-h_)/PY)+nn*dz+V(0,0,-.02);o=[]
        for v_,m in ((v,1),) if v!=1 else ((1,1),(2,-1)):o.append(dict(b=b,p=r3(P*V(m,1,1)-R.J[b]),tex=n,w=round(w_/PX,3),h=round(h_/PY,3),v=v_,ph=ph,**(dict(flip=1) if m<0 else {}),**(dict(bend=bend) if bend!=1 else {}),**(dict(warp=warp) if warp!=1 else {})))
        return o
    FF=onbody('fnS',1,'chest2',PSI,CS,-.05,1.3)+onbody('fcS',1,'head',PSI,CS,.10,0.)
    for q in onbody('fnS',1,'chest2',PSI,CS,-.09,3.9):m=1 if q['v']==1 else -1;q['p']=r3(V(*q['p'])+V(math.cos(PSI)*m,0,math.sin(PSI))*.17+V(0,-.075,0));q['h']=round(q['h']*.86,3);q['w']=round(q['w']*.90,3);q['flip']=0 if q.get('flip') else 1;FF.append(q)   # 목덜미 불을 한 겹 더: 고개를 숙여도 안쪽 끝이 잘려 보이지 않게
    FF+=onbody('fnFl',3,'chest2',0,CF,-.05,1.9)+onbody('fnFr',3,'chest2',0,CF,-.05,.7)+onbody('fcF',3,'head',0,CF,.10,0.)+onbody('fcB',4,'head',math.pi,CB,.20,.4)
    # 칼의 혀: 서 있을 때는 셋만(원화), 힘을 모으면 칼 전체. i 평소 크기, h 타오를 때 크기(m), z 칼뿌리에서의 자리, 앞뒤로 엇갈려 칼을 감싼다
    for k,(z,tex,i0,h1) in enumerate(((.38,'l2',.18,.24),(.55,'l1',0,.44),(.70,'l0',0,.28),(.93,'l1',0,.58),(1.06,'l2',0,.30),(1.27,'l0',.30,.66),(1.46,'l1',0,.36),(1.60,'l0',0,.74),(1.74,'l1',.34,.44),(1.90,'l0',0,.58))):
        h_,w_=FP[tex]['im'].shape[:2];FF.append(dict(b='sword',p=[0,0,z],tex=tex,h=h1,w=round(h1*w_/h_,3),i=i0,ph=round(.83*k+.2,2),blade=1,z=.05 if k%2 else -.05,**(dict(flip=1) if k in(2,3,6,8) else {})))
    XX['flames']=FF;tr=XX['fire']['tr'];tr=[tr[0],tr[3],tr[2],tr[1]]
    XX['blade']=dict(b='sword',face=0.,dead=.6,p=[0,0,.34],q=[0,0,1.99],window=.056,cap=.66,only=1,stay=.22,**{'from':dict(atk2=.085)},soft=dict(cast=.55),strands=[dict(uv=[tr[2],tr[1],tr[0],tr[3]],v=[.30,.74],w=[.70,.80],len=.60,a=.80),dict(uv=tr,v=[.56,1.10],w=[.99,1.045],len=1.,a=1.)],head=[1.22,1.06,.86],tail=[1.08,.60,.34])
    asz=lambda n:[round(FP[n]['im'].shape[1]/257,3),round(FP[n]['im'].shape[0]/257/math.cos(EL),3)]
    XX['burst']=dict(clips={n:[dict(t=.862,b='sword',p=[0,0,1.80],s=1.22)] for n in('atk1','atk1m')},bu=asz('bu'),bk=asz('bk'))
    XX['ember']=dict(b=['head','chest2','sword'],rate=5.);XX['ash']=dict(b='hips',md=asz('md'),sm=asz('sm'))
    XX['foot']=dict(p=[0,-.20,.19],y=.20,l=.36,w=.27);XX['paint']=dict(puppet=1,hot=1)
    XX['puppet']=dict(roll=roll,n=16,torso=dict(S=1,M=2,F=3,B=4),arms=dict(F=5,B=6),legs=dict(R=[7,8,9,10],L=[11,12,13,14]))
    os.makedirs(os.path.join(OUT,'out'),exist_ok=True);print(glb(os.path.join(OUT,'out/balrog.glb'),R,M,b.getvalue(),clips,XX),round(time.time()-t0,1),'초')
