"""타락천사 기사(last301) 4판 — 원화의 큰 조각을 그대로 입힌 입체. 앞 +Z, 왼손 쪽 +X.
옛 치수(두건 끝 2.0)로 몸을 짓고 마지막에 원화 비율(긴 다리, 두건 끝 2.21)로 편다. 날개는 새 치수로 바로 짓는다."""
import sys
from kit import *
from knight_art import SW,cut,A,even,sharpen
import art4,art5,art6,cv2,os
from paths import OUT
HERE=os.path.dirname(os.path.abspath(__file__))
RS=np.random.RandomState(29)
V=lambda *a:np.array(a,float)
X,Y,Z=V(1,0,0),V(0,1,0),V(0,0,1)
R=Rig()
YK=([0,.12,1.05,1.73,3.],[0,.126,1.31,1.949,3.219])
GY=lambda y:np.interp(y,*YK)
# ================= 뼈대 =================
R.add('root',V(0,0,0),V(0,.2,0))
R.add('hips',V(0,1.05,0),V(0,1.17,0),'root');R.add('spine',V(0,1.17,-.005),V(0,1.33,-.015),'hips');R.add('chest',V(0,1.33,-.015),V(0,1.46,-.015),'spine');R.add('chest2',V(0,1.46,-.015),V(0,1.63,-.005),'chest')
R.add('neck',V(0,1.63,-.005),V(0,1.73,.015),'chest2');R.add('head',V(0,1.73,.015),V(0,2.0,.03),'neck');R.add('halo',V(0,2.015,-.02),V(0,2.12,-.02),'head')
D30=V(.5,-.866,0);SN=.018   # 어깨를 좁힌 만큼
for s,q in (('L',1),('R',-1)):
    m=V(q,1,1);R.add('clav'+s,V(.03,1.575,0)*m,V(.2-SN,1.565,-.015)*m,'chest2');R.add('arm'+s,V(.2-SN,1.565,-.015)*m,V(.36-SN,1.288,-.015)*m,'clav'+s);R.add('fore'+s,V(.36-SN,1.288,-.015)*m,V(.5-SN,1.046,.02)*m,'arm'+s);R.add('hand'+s,V(.5-SN,1.046,.02)*m,V(.55-SN,.955,.03)*m,'fore'+s)
    R.add('thigh'+s,V(.1,1.0,0)*m,V(.115,.545,.02)*m,'hips');R.add('shin'+s,V(.115,.545,.02)*m,V(.12,.095,-.015)*m,'thigh'+s);R.add('foot'+s,V(.12,.095,-.015)*m,V(.125,.03,.115)*m,'shin'+s);R.add('toe'+s,V(.125,.03,.115)*m,V(.13,.02,.2)*m,'foot'+s)
GRIP=V(-.5+SN,1.046,.02)+V(-.5,-.866,.08)*.062
R.add('sword',GRIP,GRIP+Z*.9,'handR');R.add('claw',V(.535-SN,.98,.03),V(.575-SN,.9,.05),'handL');R.add('thumb',V(.508-SN,1.0,.055),V(.52-SN,.95,.1),'handL')
# ---- 날개 뼈: 팔 3 + 부챗살(밑·끝)
WA,WB,WC,WT=V(.07,1.5,-.1),V(.30,1.64,-.24),V(.46,2.06,-.30),V(.84,2.17,-.34)
# ---- 옷자락 사슬
def ell(a,rx,rz,y,zc=0):return V(math.sin(a)*rx,y,math.cos(a)*rz+zc)
CT_A=[math.radians(a) for a in (24,66,110,156,-156,-110,-66,-24)]
def lin(x,xs,ys):return float(np.interp(x,xs,ys)+max(0,x-xs[-1])*(ys[-1]-ys[-2])/(xs[-1]-xs[-2]))
def coat(a,v,off=0.):
    """허리 갑옷 자락 바깥면. a 각(0 앞), v 0 허리 → 1 자락 끝(1 넘으면 곧게 이어진다)"""
    back=(1-math.cos(a))/2;yb=1.17-(.60+.20*back)*v;rx=lin(v,[0,.18,.5,1],[.172,.212,.258,.322])+off;rz=lin(v,[0,.18,.5,1],[.142,.172,.218,.285])+off;return ell(a,rx,rz,yb,-.01-.06*back*v)
for i,a in enumerate(CT_A):
    p=[coat(a,v) for v in (.03,.36,.68,1.)]
    for j in range(3):R.add(f'ct{i}_{j}',p[j],p[j+1],'hips' if j==0 else f'ct{i}_{j-1}')
SH_A=[math.radians(a) for a in (180,142,-142,104,-104,58,-58)]
def mant(a,v,off=0.):
    """어깨 덮개. v 0 목 → 1 자락 끝. 옆은 어깨와 윗팔을 덮을 만큼 넓다"""
    back=(1-math.cos(a))/2;sd=abs(math.sin(a))**1.5;y=lin(v,[0,.25,.5,1],[1.655,1.622,1.545,1.24+.0*sd-.05*back+.05*(1-back)]);rx=lin(v,[0,.25,.5,1],[.085,.192,.262,.326])+off;rz=lin(v,[0,.25,.5,1],[.08,.130,.168,.212])+off;return ell(a,rx,rz,y,-.012)
for i,a in enumerate(SH_A):
    p=[mant(a,v) for v in (.5,.75,1.)]
    for j in range(2):R.add(f'sh{i}_{j}',p[j],p[j+1],'chest2' if j==0 else f'sh{i}_{j-1}')
# ================= 무게 =================
def mix(*a):
    o={}
    for w,q in a:
        for b,v in q.items():
            if w*v>1e-3:o[b]=o.get(b,0)+w*v
    return o
def ramp(x,pts):
    """[(값,뼈)...] 사이를 부드럽게"""
    if x<=pts[0][0]:return {pts[0][1]:1.}
    for (a,p),(b,q) in zip(pts,pts[1:]):
        if x<=b:t=smooth((x-a)/(b-a));return mix((1-t,{p:1.}),(t,{q:1.}))
    return {pts[-1][1]:1.}
TW=lambda y:ramp(y,[(1.06,'hips'),(1.2,'spine'),(1.37,'chest'),(1.5,'chest2')])
def chain(names,x):
    """사슬을 따라 x 0..1 → 마디 무게"""
    k=len(names);s=x*k-.5;i=int(np.clip(math.floor(s),0,k-1));f=smooth(s-i) if 0<=s<k-1 else 0.;return {names[i]:1.} if f<=0 else mix((1-f,{names[i]:1.}),(f,{names[i+1]:1.}))
def ringw(a,ang,mk,cut=1.45):
    """둘레 각 a 를 이웃 두 사슬로 나눈다. mk(i)→무게"""
    d=[(((a-b+math.pi)%(2*math.pi))-math.pi,i) for i,b in enumerate(ang)];lo=max([t for t in d if t[0]>=0],key=lambda t:-t[0],default=min(d,key=lambda t:abs(t[0])));hi=max([t for t in d if t[0]<0],key=lambda t:t[0],default=lo)
    sp=lo[0]-hi[0]
    if lo is hi or sp<1e-6 or sp>cut:return mk(lo[1] if abs(lo[0])<abs(hi[0]) else hi[1])
    f=smooth(lo[0]/sp);return mix((1-f,mk(lo[1])),(f,mk(hi[1])))
def wcoat(a,v):
    r=max(0,1-v/.14);return mix((r,{'hips':1.}),(1-r,ringw(a,CT_A,lambda i:chain([f'ct{i}_{j}' for j in range(3)],v))))
def wmant(a,v):
    r=smooth((.72-v)/.3);return mix((r,{'chest2':1.}),(1-r,ringw(a,SH_A,lambda i:chain([f'sh{i}_{j}' for j in range(2)],np.clip((v-.5)/.5,0,1)),cut=9.)))   # 앞가슴 한가운데(좌우 사슬 사이 116도)도 이어서 나눈다: 전에는 여기서 천이 0.5m 찢어졌다
# ================= 그림 =================
at=Atlas(2048,2048)
KEEP='fE fF fR1 fR3 fR5 fA fC fD fG fH pA pB pC pD pE pF pG pH pI cA cB cC cD cE cF wA wB wC tA tB tC arm cuff blade grip bark sE'.split()
def calm(c,k):c=np.asarray(c,float);lu=(c@[.3,.59,.11])[...,None];return lu+(c-lu)*k      # 원화의 차분한 회갈색
for n in KEEP:
    c,m=cut(n)
    if n in ('arm','cuff','blade','grip','bark','tB','tC'):m=np.ones_like(m)
    at.put(n,calm(c,.88 if n[0]=='p' else .72),m)
WARM=np.array([1.03,.985,.98])
for n in art4.LAME:c,m=art4.cutlame(n);at.put(n,calm(c,1.05)*WARM,m)
for n in ('lC','lB','lD','lA','lM1','lM2','lM3','lM4'):   # 팔다리 띠: 원화의 팔다리처럼 명암을 눌러 한 덩어리로 읽히게
    c,m=art4.cutlame(n);c=calm(c,.95);mu=(c*m[...,None]).sum((0,1))/m.sum();at.put('k'+n[1:],(mu*.55+np.array([72.,65,68])*.45)+(c-mu)*.60,m)
for n in ('lU1','lU2','lU3','lU4','lF1','lF2','lF3'):c,m=art4.cutlame(n);at.put(n,calm(c,1.)*WARM,m)
for n in art6.STRIP:c=art6.strip2(n);at.put(n,calm(c,1. if n[:2] in('sh','vn') else .9),np.ones(c.shape[:2]))
c,m=art4.strip_raw(art4.WD,art4.LEG);at.put('leg',calm(c,1.)*WARM,m)
for n in ('wOut','wIn'):c,m=art4.wing(n);at.put(n,calm(c,.80),m)
BX={}
for n in ('flB','flC','flD','flF','flE','flM','flK','flP','ctR','ctF','ctG','ctL','cpT','cpR','gvF'):c,m,BX[n]=art5.body(n);at.put(n,calm(c,1.)*(1 if n[:2]=='fl' else WARM),m)
def ruled(rim,back,size,t=106,k=.35):
    W,H=size;v=(np.arange(H)+.5)/H;a=((np.arange(W)+.5)/W)[None,:];p=cat(rim,v*(len(rim)-1))[:,None,:];q=cat(back,v*(len(back)-1))[:,None,:];xy=p*(1-a[...,None])+q*a[...,None]
    c=cv2.remap(A.fill,xy[...,0].astype(np.float32),xy[...,1].astype(np.float32),cv2.INTER_LANCZOS4);return sharpen(even(np.clip(c,0,255),np.ones((H,W)),t,k),.4,.9)
hd=ruled([(577,243),(566,246),(555,257),(547,271),(541,287),(538,298)],[(556,222),(543,217),(527,230),(515,247),(503,262),(493,271)],(168,168),t=92,k=.75)
def clothgrain(W,H):
    """보라 천 조각들의 꽉 찬 자리에서 붓결만 떠서(큰 명암은 나눠 없앤다) 나란히 잇는다"""
    it={n:(c.astype(float),a) for n,c,a in at.items};out=[]
    for n in ('pC','pI','pG','pB','pD','pE'):
        c,a=it[n];h,w=a.shape;ww=max(24,int(w*.40));best=None
        for x in range(2,w-ww-2,4):
            for y0 in range(0,h-150,12):
                sc=(a[y0:y0+150,x:x+ww]>240).mean()
                if best is None or sc>best[0]:best=(sc,x,y0,ww)
        sc,x,y0,ww=best;l=(c@[.3,.59,.11])[y0:y0+150,x:x+ww].astype(np.float32);r=l/(cv2.GaussianBlur(l,(0,0),8)+1);out.append(cv2.resize(np.clip(r,.55,1.6),(max(1,W//5),H),interpolation=cv2.INTER_LANCZOS4))
    g=out[0]
    for r in out[1:]:
        k=10;u=np.linspace(0,1,k)[None];g=np.hstack([g[:,:-k],g[:,-k:]*(1-u)+r[:,:k]*u,r[:,k:]])
    return g[:,:W] if g.shape[1]>=W else cv2.resize(g,(W,H))
hd=ruled([(576,243),(566,246),(555,257),(547,271),(541,287),(537,300)],[(548,219),(538,218),(524,228),(512,245),(501,260),(494,269)],(256,256),t=84,k=.45)
hd=84+(hd-84)*.80;g_=clothgrain(256,256);hd=np.clip(hd*(1+.85*(g_[...,None]-1)),0,255);at.put('hood',calm(hd,.74),np.ones((256,256)))
rr=np.random.RandomState(5).normal(size=(40,40));at.put('dark',np.dstack([cv2.GaussianBlur(rr,(0,0),2)*14+q for q in (44,40,45)]),np.ones((40,40)))
# 장화 옆면: 뒤꿈치→코
bt=ruled([(700,846),(722,850),(748,876),(775,898),(795,908),(803,917)],[(688,934),(712,932),(742,934),(770,937),(792,936),(803,933)],(96,176),t=92,k=.3);at.put('boot',bt,np.ones((176,96)))
# 등뼈 갑주·투박한 쇠
iron=ruled([(640,664),(652,656),(668,652),(684,660)],[(644,700),(656,694),(672,690),(688,702)],(72,64),t=108,k=.3);at.put('iron',iron,np.ones((64,72)))
u_=np.abs(np.linspace(-1,1,64));v_=np.linspace(0,1,512)[:,None];bl=np.where(np.linspace(-1,1,64)<0,92.,70.)[None]*np.ones((512,1))+62*np.exp(-(u_/.05)**2)-20*np.exp(-((u_-.16)/.07)**2)+66*smooth((u_-.80)/.16)[None]
nr=cv2.GaussianBlur(np.random.RandomState(3).normal(size=(512,64)),(0,0),sigmaX=.8,sigmaY=14)*46+cv2.GaussianBlur(np.random.RandomState(4).normal(size=(512,64)),(0,0),5)*40;bl=np.clip(bl+nr+18*v_,20,235);at.put('steel',bl[...,None]*np.array([1.,.955,.985]),np.ones((512,64)))
at.pack()
def tone(names,fn):
    for n in names:
        x,y,w,h=at.box[n];p=at.pad;r=at.im[y-p:y+h+p,x-p:x+w+p,:3];r[:]=np.clip(fn(r.astype(float)),0,255).astype(np.uint8)
def lum(c):return (c@[.3,.59,.11])[...,None]
def knee(c,t,k):l=lum(c);return c*np.where(l>t,(t+(l-t)*k)/np.maximum(l,1),1.)
def sat(c,k):l=lum(c);return l+(c-l)*k
AL=list(at.box);tone([n for n in AL if n[0]=='p' or n[:2]=='fl'],lambda c:sat(c,1.14)*np.array([.93,.90,.95]))
tone([n for n in AL if n[0]=='l' and n!='leg'],lambda c:knee(c,112,.42));tone(['ctR','ctF','ctG','ctL','cpR','cpT','gvF'],lambda c:knee(c,104,.50))
tone(['shR','shL','arm','amF','cuff','hdR','vnF','vnC','leg','boot'],lambda c:knee(c,104,.46));tone(['wOut'],lambda c:knee(c,150,.62));tone(['swB'],lambda c:104+(c-88)*1.12)
M=Mesh();G_CLOTH,G_LEAF,G_METAL,G_FEATH=.06,.34,.95,.16
# ================= 몸통 =================
def ring(y,a,b,z=0,cx=0,ax=X,ay=Z):return (V(cx,y,z),a,b,ax,ay)
TR=[(1.665,.07,.065,0),(1.6,.12,.085,-.005),(1.55,.18,.118,-.01),(1.47,.198,.140,-.008),(1.37,.184,.138,-.004),(1.26,.160,.124,0),(1.17,.162,.128,0),(1.07,.18,.142,-.005),(.96,.18,.142,-.01),(.9,.1,.09,-.01)]
loft(M,at,'dark',[ring(y,a*.97,b*.97,z) for y,a,b,z in TR],lambda v:TW(np.interp(v*(len(TR)-1),range(len(TR)),[t[0] for t in TR])),nu=18,tint=(.7,.66,.7),tag='torso')
def torso_at(a,y):
    ys=[t[0] for t in TR][::-1];f=lambda k:np.interp(y,ys,[t[k] for t in TR][::-1]);rx,rz,zc=f(1),f(2),f(3);p=ell(a,rx,rz,y,zc);n=nz(V(math.sin(a)/rx,.0,math.cos(a)/rz));return p,n
def leaf(p,n,d,L,w,W,tex=None,lift=(.008,.03),tint=None,gloss=G_LEAF,bul=.16,k=4,curl=.0,tag='scale',soft=.35):
    """작은 잎 조각: 뿌리 p, 바깥 n, 끝 방향 d (손마디에만 쓴다)"""
    n=nz(n);d=nz(d-n*(d@n));t=np.linspace(0,1,k);off=lift[0]+(lift[1]-lift[0])*t**.8+curl*t**3
    C=p[None]+d[None]*(t[:,None]*L)+n[None]*off[:,None];x=np.cross(d,n);ti=np.array(tint if tint is not None else (1,.985,.985))
    if callable(W):W=[W(c) for c in C]
    card(M,at,tex,C,np.tile(x,(k,1)),np.tile(n,(k,1)),w,W,nc=3,bulge=bul,tint=ti,gloss=gloss,soft=(n,soft),flip=RS.rand()<.5,tag=tag)
def surf(fn,a,v):
    e=.02;p=fn(a,v);da=fn(a+e,v)-fn(a-e,v);dv=fn(a,v+e)-fn(a,max(v-e,0));n=nz(np.cross(da,dv));n=n if n@V(math.sin(a),0,math.cos(a))>0 else -n;return p,n,nz(da),nz(dv)
def lame(fn,wf,a0,v0,a1,v1,w,tex,off=.012,beta=.24,k=9,curve=1.15,flare=0.,tint=1.,tag='lame',gloss=.30,droop=0.):
    """비늘띠: 면 fn 위를 (a0,v0)→(a1,v1) 로 비스듬히 내려가는 긴 판. 위 가장자리는 앞 띠 밑에 들고 아래 톱니가 들린다"""
    t=np.linspace(0,1,k);C=[];N=[];Dn=[]
    for x in t:
        a=a0+(a1-a0)*x;v=v0+(v1-v0)*x**curve;p,n,ta,tv=surf(fn,a,v);C.append(p+n*(off+flare*max(0,x-.55)**2/.2)-Y*droop*max(0,x-.6)**2);N.append(n);Dn.append(tv)
    C=np.array(C);N=np.array(N);Dn=np.array(Dn);T=nz(np.gradient(C,axis=0));N=nz(N-T*(N*T).sum(1,keepdims=True));D=np.cross(N,T);D*=np.sign((D*Dn).sum(1,keepdims=True));cb,sb=math.cos(beta),math.sin(beta)
    card(M,at,tex,C,D*cb+N*sb,N*cb-D*sb,w*np.interp(t,[0,.15,1],[.92,1,1]),[wf(a0+(a1-a0)*x,v0+(v1-v0)*x**curve) for x in t],nc=4,bulge=.05,tint=np.repeat(np.ones((k,3))*tint*(.94+.12*RS.rand()),4,0)*np.tile([.34,.80,1.,1.04],k)[:,None],gloss=gloss,tag=tag,soft=(N,.45),asp=False)
fnT=lambda a,v:torso_at(a,1.60-.44*v)[0]
D_=math.radians
LN=['lC','lB','lD','lA','lM3','lM4','lM1','lM2']
for q in (1,-1):
    for r in range(6):   # 앞가슴: 가운데에서 옆구리로 내려가는 띠
        v0=.02+.150*r;lame(fnT,lambda a,v:TW(1.60-.44*v),D_(1.5)*q,v0,D_(88)*q,v0+.34,.098,['lK1','lK2','lC','lB','lD','lA'][(r+(q<0))%6],off=.008,tint=.74,tag='chest')
    for r in range(5):   # 등
        v0=.10+.165*r;lame(fnT,lambda a,v:TW(1.60-.44*v),D_(178)*q,v0,D_(92)*q,v0+.32,.104,LN[(r*2+(q<0))%8],off=.008,tint=.70,tag='chest')
# ================= 허리띠·주머니 =================
def band(tex,path,up,w,W,nc=3,bulge=-.0,rep=1,tint=(1,1,1),gloss=.2,closed=False,n=None,mirror=False,tag='band',out=None,soft=.2,vr=(0,1)):
    """천 띠: path[k,3], up[k,3] 너비 방향"""
    k=len(path);T=nz(np.gradient(path,axis=0));N=nz(np.cross(up,T)) if out is None else nz(out)
    P=[];U=[];VV=[];Wt=[]
    for r in range(k):
        for c in range(nc):
            e=c/(nc-1)*2-1;P.append(path[r]+up[r]*(e*.5*w*(1 if np.ndim(w)==0 else 1))+N[r]*bulge*(1-e*e));U.append((e+1)/2);t=r/(k-1)*rep;t=1-abs((t%2)-1) if mirror else t%1.0001;VV.append(vr[0]+(vr[1]-vr[0])*t);Wt.append(W(path[r]) if callable(W) else W)
    P=np.array(P);F=quads(k,nc);Nn=normals(P,F)
    if (Nn*np.repeat(N,nc,0)).sum()<0:F=F[:,[0,2,1]];Nn=-Nn
    M.add(P,F,at.uv(tex,np.array(U),np.array(VV)),Wt,nz(Nn*(1-soft)+np.repeat(N,nc,0)*soft),tint,gloss,tag)
def hoop(tex,y,rx,rz,w,tilt=(0,0),z=0,k=33,**kw):
    a=np.linspace(-math.pi,math.pi,k);path=np.stack([np.sin(a)*rx,y+tilt[0]*np.cos(a)+tilt[1]*np.sin(a),np.cos(a)*rz+z],1);out=np.stack([np.sin(a)/rx,0*a,np.cos(a)/rz],1);band(tex,path,np.tile(Y,(k,1)),w,kw.pop('W',lambda c:TW(c[1])),out=out,bulge=.008,mirror=True,tag='belt',**kw)
hoop('tA',1.235,.182,.147,.056,(-.012,.012),rep=4,tint=(.74,.67,.66),vr=(.02,.55));hoop('tA',1.185,.186,.151,.05,(-.02,-.022),rep=4,tint=(.68,.62,.62),vr=(.05,.5));hoop('tB',1.145,.198,.162,.054,(-.035,.028),rep=7,tint=(1.,.95,.95),vr=(.1,.8))
def tube(path,rad,tex,W,nu=6,tint=(1,1,1),gloss=.3,rep=1.,cap=True,tag='tube',up0=None):
    path=np.asarray(path,float);k=len(path);rad=np.broadcast_to(np.asarray(rad,float),(k,));T=nz(np.gradient(path,axis=0));u=up0 if up0 is not None else (Y if abs(T[0]@Y)<.9 else X);P=[];U=[];VV=[];Wt=[];N=[]
    for r in range(k):
        a=nz(np.cross(T[r],u));u=np.cross(a,T[r])
        for c in range(nu+1):
            th=2*math.pi*c/nu;d=a*math.cos(th)+u*math.sin(th);P.append(path[r]+d*rad[r]);N.append(d);U.append(abs(c/nu*2-1));VV.append(1-abs((r/(k-1)*rep%2)-1));Wt.append(W(path[r]) if callable(W) else W)
    F=quads(k,nu+1);P=np.array(P);Nn=normals(P,F);N=np.array(N)
    if (Nn*N).sum()<0:F=F[:,[0,2,1]]
    M.add(P,F,at.uv(tex,np.array(U)*.9+.05,np.array(VV)*.96+.02),Wt,N,tint,gloss,tag)
def circle(c,r,a,b,k=13):t=np.linspace(0,2*math.pi,k);return c+np.outer(np.cos(t)*r,a)+np.outer(np.sin(t)*r,b)
tube(circle(V(.012,1.23,.158),.021,X,nz(V(0,1,.12))),.0055,'blade',{'spine':1.},nu=5,gloss=.9,tint=(1.1,1.02,.95));tube(circle(V(-.008,1.165,.170),.019,X,nz(V(0,1,.1))),.005,'blade',{'hips':1.},nu=5,gloss=.9,tint=(1.1,1.02,.95))
def box(c,h,ax,tex,W,tint=(1,1,1),r=.75,tag='pouch'):
    """둥근 네모 주머니: 위아래 3단"""
    a,b,d=ax;P=[]
    loft(M,at,tex,[(c+b*h[1],h[0]*.86,h[2]*.7,a,d),(c+b*h[1]*.55,h[0],h[2],a,d),(c-b*h[1]*.5,h[0]*1.04,h[2]*1.06,a,d),(c-b*h[1],h[0]*.9,h[2]*.8,a,d)],W,nu=8,nv=5,tint=tint,gloss=.18,caps=(.004,.004),tag=tag)
# 허리 주머니는 원화에 없는 군더더기라 넣지 않는다
# ================= 허리 갑옷 자락 =================
k=41;aa=np.radians(np.linspace(9,351,k));P=[];U=[];Wt=[];nv=8;NN=[]
for r in range(nv):
    for a in aa:
        a=(a+math.pi)%(2*math.pi)-math.pi;f_=abs(math.degrees(a));v=r/(nv-1)*np.interp(f_,[0,38,72,105,180],[.10,.12,.34,.62,.66])*(1-.14*abs((f_/17)%1*2-1))   # 앞트임 옆은 짧게, 끝은 톱니로: 다리를 내디딜 때 검은 네모판이 드러나지 않게
        P.append(coat(a,v,-.016));U.append((abs(((a/math.pi*3)%2)-1),v));Wt.append(wcoat(a,v))
P=np.array(P);U=np.array(U);F=quads(nv,k);N=normals(P,F);o=P*V(1,0,1)
if (N*o).sum()<0:F=F[:,[0,2,1]];N=-N
M.add(P,F,at.uv('pI',.2+.6*U[:,0],.25+.45*U[:,1]),Wt,N,(.34,.31,.36),.04,'coatback')
# ================= 보라 천 =================
def cuffs(p,q,rad,wf,rows,ax0,tint,tag,tilt=.0,flare=.16,w0=.075,rz=1.04,phase=0.):
    """팔다리를 감는 톱니 갑옷띠. rows [(자리 0~1, 그림)], 아래 톱니가 살짝 들린다"""
    d=nz(q-p);ax=nz(ax0-d*(ax0@d));fw=np.cross(d,ax);k=17
    for i,(t,tex) in enumerate(rows):
        th=np.linspace(0,2*math.pi,k)+phase+i*2.4;sg=1 if i%2 else -1;r=rad(t);out=np.outer(np.cos(th),ax)+np.outer(np.sin(th),fw)*rz;out=nz(out);C=p+(q-p)*t+out*(r+.002)[...,None] if np.ndim(r) else p+(q-p)*t+out*(r+.002);C=C+d*(tilt*sg*np.sin(th))[:,None];sb=flare;cb=math.sqrt(1-sb*sb);T=nz(np.gradient(C,axis=0));D=nz(d-T*(T@d)[:,None]);N=nz(np.cross(T,D));N*=np.sign((N*out).sum(1,keepdims=True))
        card(M,at,tex,C+D*(w0*.42),D*cb+N*sb,N*cb-D*sb,w0*np.ones(k),[wf(t+w0*.3/np.linalg.norm(q-p))]*k,nc=4,bulge=.04,tint=np.repeat(np.ones((k,3))*tint*(.92+.16*RS.rand()),4,0)*np.tile([.42,.84,1.,1.06],k)[:,None],gloss=.16,tag=tag,soft=(N,.35),asp=False)
# ================= 다리 =================
for s,q in (('L',1),('R',-1)):
    m=V(q,1,1);h,kn,an=R.J['thigh'+s],R.J['shin'+s],R.J['foot'+s];lw=lambda v,a='thigh'+s,b='shin'+s,c='foot'+s,ys=(1.,.105):ramp(1-(ys[0]+(ys[1]-ys[0])*v),[(1-.62,a),(1-.47,b),(1-.17,b),(1-.08,c)]) if v>.05 else {a:.7,'hips':.3}
    SL_=.87
    rr=[(y_,a_*SL_,b_*SL_,z_) for y_,a_,b_,z_ in [(1.,.118,.118,.0),(.88,.120,.122,.006),(.74,.108,.112,.014),(.62,.098,.104,.022),(.545,.092,.100,.026),(.47,.084,.090,.014),(.39,.084,.092,-.002),(.29,.074,.082,-.010),(.19,.062,.070,-.012),(.105,.064,.074,-.008)]]
    cx=lambda y:np.interp(y,[.095,.545,1.],[.12,.115,.1])*q
    ED=[.0,.127,.345,.555,.80,.925,1.001]   # 원화 다리판의 아래 끝 자리: 그 자리마다 턱이 진다
    def step(th,v,ED=ED):
        i=min(int(np.searchsorted(ED,v,side='right'))-1,len(ED)-2);u=(v-ED[i])/(ED[i+1]-ED[i]);return 1.+(.01+.05*u**1.5)*(.55+.45*np.cos(th))*(1 if i<4 else .6)
    # 허벅지는 원화 큰 그림의 감은 천(선명), 무릎 아래는 정강이 덮개 속이라 바탕만
    sp_=lambda y0,y1:[(y,*[float(np.interp(-y,[-q_[0] for q_ in rr],[q_[j] for q_ in rr])) for j in (1,2,3)]) for y in np.linspace(y0,y1,8)]
    loft(M,at,'amF',[ring(y,a,b,z,cx(y)) for y,a,b,z in sp_(1.,.50)],lambda v:lw(v*.50/.895),nu=20,nv=30,vr=(.03,.97),ur=(.03,.97),gloss=.08,tint=(.80,.78,.80),tag='thigh',mirror='ang')
    loft(M,at,'leg',[ring(y,a*.985,b*.985,z,cx(y)) for y,a,b,z in sp_(.53,.105)],lambda v:lw((.47+.425*v)/.895),nu=16,nv=24,vr=(.52,.995),gloss=.08,tint=(.74,.74,.76),tag='leg')
    # 장화
    fr=[(-.078,.024,.036,.058),(-.066,.037,.054,.066),(-.03,.042,.068,.076),(.03,.042,.062,.07),(.075,.045,.046,.055),(.12,.048,.036,.045),(.165,.044,.031,.04),(.2,.031,.023,.033),(.215,.012,.011,.028)]
    fx=lambda z:np.interp(z,[-.08,.2],[.119,.129])*q
    loft(M,at,'boot',[(V(fx(z),yc+.012,z-.012),a,b,X,Y) for z,a,b,yc in fr],lambda v:ramp(-.078+.29*v,[(.07,'foot'+s),(.13,'toe'+s)]),nu=12,nv=15,mirror='fold',ur=(1,0),gloss=.12,tag='boot',caps=(.004,.004),tint=(.43,.42,.45))
    zz=np.r_[np.linspace(-.088,.2,12),.21];ha=np.interp(zz,[-.088,-.075,-.03,.03,.09,.14,.18,.2,.21],[.018,.035,.041,.04,.046,.047,.036,.02,.004]);out=[(fx(z)+h*1.02,z) for z,h in zip(zz,ha)]+[(fx(z)-h*1.02,z) for z,h in list(zip(zz,ha))[::-1]];no=len(out)
    P=[];U=[]
    for y,sc in ((.036,.93),(.029,1.010),(.017,1.012),(.013,.97)):
        for i,(x,z) in enumerate(out+out[:1]):P.append(V(fx(z)+(x-fx(z))*sc,(y if y>.02 else y-.012*smooth((.004-z)/.012)-.012*smooth((z-.062)/.02)+.010*smooth((z-.15)/.06)),.06+(z-.06)*(1+(sc-1)*.6)));U.append((.1+.8*(i%4)/3,.1+.8*y/.026))
    P=np.array(P);F=quads(4,no+1);N=normals(P,F);o=(P-np.array([[fx(.06),0,.06]]))*V(1,0,1)
    if (N*o).sum()<0:F=F[:,[0,2,1]];N=-N
    M.add(P,F,at.uv('dark',np.array(U)[:,0],np.array(U)[:,1]),[ramp(p[2],[(.07,'foot'+s),(.13,'toe'+s)]) for p in P],N,(.55,.5,.5),.1,'sole')
    k0=3*(no+1);ctr=[(no//2-1-i,no//2+i) for i in range(no//2)];qb=P[k0:k0+no];f=[]
    for (a,b),(c,d) in zip(ctr,ctr[1:]):f+=[(a,b,c),(b,d,c)]
    M.add(qb,np.array(f),at.uv('dark',np.full(no,.5),np.full(no,.5)),[ramp(p[2],[(.07,'foot'+s),(.13,'toe'+s)]) for p in qb],np.tile(-Y,(no,1)),(.5,.45,.45),0.,'solebot')
    for i in range(4):   # 끈
        z=.02+.022*i;yy=np.interp(z,[p[0]-.012 for p in fr],[p[2]+p[3] for p in fr])+.006;w=.036+.003*i;t=np.linspace(-1,1,7);tube(np.stack([fx(z)+t*w,yy-.022*t*t+.002,z+.008*t*(1 if i%2 else -1)],1),.0036,'bark',{'foot'+s:1.},nu=4,gloss=.2,tint=(.8,.74,.72),tag='lace')
limb_=lambda p,q,t:p*(1-t)+q*t
for s,q in (('L',1),('R',-1)):
    h,kn,an=R.J['thigh'+s],R.J['shin'+s],R.J['foot'+s];ta=lambda t,s=s:ramp(t,[(-.05,'hips'),(.12,'thigh'+s),(.84,'thigh'+s),(1.12,'shin'+s)]);sa_=lambda t,s=s:ramp(t,[(-.16,'thigh'+s),(.10,'shin'+s),(.92,'shin'+s),(1.05,'foot'+s)])
    # 원화의 다리 그림 한 짝씩: 오른 정강이는 톱니띠, 왼다리는 허벅지 덮개와 엇갈려 감은 끈. 톱니 끝마다 턱이 지게 한다
    d_=nz(an-kn);f_=nz(Z-d_*(Z@d_));x_=nz(np.cross(f_,d_));x_=x_*np.sign(x_@X);f_=nz(f_*math.cos(q*.20)+x_*math.sin(q*.20));x_=nz(np.cross(d_,f_));x_=x_*np.sign(x_@X)
    if s=='L':
        ax_=[(limb_(h,kn,.52),.100,.104),(limb_(h,kn,.72),.099,.104),(limb_(h,kn,.90),.092,.100),(kn,.086,.097),(limb_(kn,an,.16),.081,.092),(limb_(kn,an,.38),.076,.086),(limb_(kn,an,.62),.069,.079),(limb_(kn,an,.84),.063,.073),(limb_(kn,an,1.02),.064,.078)];tex='shL';ED=[(0.,0.),(.085,.05),(.29,.06),(.50,-.05),(.62,-.06),(.75,-.06),(.88,-.05),(1.02,0.)];w_=lambda v:ramp(v,[(.10,'thigh'+s),(.36,'thigh'+s),(.52,'shin'+s),(.93,'shin'+s),(1.03,'foot'+s)])
    else:
        ax_=[(limb_(h,kn,.84),.088,.095),(kn,.089,.100),(limb_(kn,an,.18),.084,.094),(limb_(kn,an,.40),.078,.087),(limb_(kn,an,.62),.073,.082),(limb_(kn,an,.84),.069,.078),(limb_(kn,an,1.02),.071,.084)];tex='shR';ED=[(0.,0.),(.12,.06),(.225,.05),(.375,.06),(.465,.05),(.645,.13),(.825,.10),(1.03,0.)];w_=lambda v:ramp(v,[(-.02,'thigh'+s),(.24,'shin'+s),(.92,'shin'+s),(1.04,'foot'+s)])
    def legstep(th,v,ED=ED):
        out=np.ones_like(th)
        for (e0,c0),(e1,c1) in zip(ED,ED[1:]):
            lo=e0+c0*(1-np.cos(th));hi=e1+c1*(1-np.cos(th));u=(v-lo)/np.maximum(hi-lo,.02);out=np.where((u>=0)&(u<1),1.+.085*np.clip(u,0,1)**1.6-.02,out)
        return out
    loft(M,at,tex,[(c,a,b,x_,f_) for c,a,b in ax_],w_,nu=20,nv=58,vr=(.012,.988),ur=(.02,.98),gloss=.12,tint=(.98,.98,.98),tag='greave',disp=legstep,mirror='ang')
# 장화는 원화처럼 두툼하게
for i_,(t_,a_,b_) in enumerate(M.tag):
    if t_ in('boot','bootcap','sole','solebot','lace','wrap'):
        p_=M.P[i_];sg=np.sign(p_[:,0].mean());c_=np.interp(p_[:,2],[-.08,.2],[.119,.129])*sg;M.P[i_]=np.stack([c_+(p_[:,0]-c_)*1.10,p_[:,1]*1.13,-.005+(p_[:,2]+.005)*1.13],1)
for s in 'LR':   # 발 뼈도 장화 크기에 맞춘다
    f=lambda p:V(p[0],p[1]*1.13,-.005+(p[2]+.005)*1.13);R.J['toe'+s]=f(R.J['toe'+s]);R.T['foot'+s]=R.J['toe'+s].copy();R.T['toe'+s]=f(R.T['toe'+s])
SEC_ARM=len(M.P)
# ================= 팔 =================
def limb(p,q,t):return p*(1-t)+q*t
def plate(p,q,rad,wf,t0,drop,a0,a1,w,tex,tag,ax0=Z,flare=.20,off=.004,k=13,tint=1.,rz=1.04,gloss=.16,tip=0.):
    """원화의 톱니판 한 장을 팔에 비스듬히 두른다. 각 0 앞, 양수는 몸 바깥쪽. 뿌리(a0)는 앞 판 밑에 들고 끝(a1)은 아래로 처진다"""
    d=nz(q-p);f=nz(ax0-d*(ax0@d));o=nz(np.cross(d,f));o=o*np.sign(o@X)*(1 if p[0]>0 else -1);t=np.linspace(0,1,k);a=np.radians(a0+(a1-a0)*t);tt=t0+drop*t**1.15;out=nz(np.outer(np.cos(a),f)*rz+np.outer(np.sin(a),o));r=np.array([rad(x) for x in tt])
    C=p+np.outer(tt,q-p)+out*(r+off+tip*np.maximum(0,t-.7)**2/.09)[:,None];T=nz(np.gradient(C,axis=0));D=nz(d-T*(T@d)[:,None]);N=nz(np.cross(T,D));N*=np.sign((N*out).sum(1,keepdims=True));cb,sb=math.cos(flare),math.sin(flare)
    card(M,at,tex,C+D*(w*.40),D*cb+N*sb,N*cb-D*sb,w*np.ones(k),[wf(x+w*.35/np.linalg.norm(q-p)) for x in tt],nc=4,bulge=.03,tint=np.repeat(np.ones((k,3))*tint*(.95+.10*RS.rand()),4,0)*np.tile([.50,.90,1.,1.04],k)[:,None],gloss=gloss,tag=tag,soft=(N,.30),asp=False)
for s,q in (('L',1),('R',-1)):
    sh,el,wr=R.J['arm'+s],R.J['fore'+s],R.J['hand'+s];d=nz(el-sh);d2=nz(wr-el);fw=Z;ax=nz(np.cross(d,fw));ax2=nz(np.cross(d2,fw));f2=nz(np.cross(ax2,d2))
    ua=lambda t,s=s:ramp(t,[(-.10,'clav'+s),(.10,'arm'+s),(.80,'arm'+s),(1.15,'fore'+s)]);fa=lambda t,s=s:ramp(t,[(-.2,'arm'+s),(.10,'fore'+s),(.95,'fore'+s),(1.08,'hand'+s)])
    # 속팔(어두운 바탕): 판 사이 틈으로만 보인다
    loft(M,at,'amF',[(sh-d*.02,.036,.041,ax,fw),(sh+d*.04,.045,.049,ax,fw),(limb(sh,el,.5),.045,.048,ax,fw),(limb(sh,el,.9),.043,.046,ax,fw),(limb(el,wr,.06),.043,.046,ax2,f2)],lambda v,s=s:ramp(v,[(-.02,'clav'+s),(.14,'arm'+s),(.76,'arm'+s),(1.02,'fore'+s)]),nu=12,nv=14,gloss=.03,tint=(.52,.50,.51),tag='arm',vr=(.05,.95))
    ur_=lambda t:np.interp(t,[0,.5,1],[.049,.050,.046])
    for i,(t0,tx,w) in enumerate([(-.05,'lU2',.105),(.17,'lU1',.105),(.42,'lU3',.092),(.66,'lU4',.082)]):   # 윗팔: 아래로 갈수록 안에 드는 톱니판. 앞뒤 두 장이 바깥에서 끝이 만난다
        plate(sh,el,ur_,ua,t0,.20,-112,132,w,tx,'cuffA',off=.0065-.0006*i,tip=.012);plate(sh,el,ur_,ua,t0+(.03 if i<3 else -.06),.20 if i<3 else .10,-100,-286,w if i<3 else .070,('lU1','lU3','lU2','lU4')[i],'cuffA',off=.0060-.0006*i,tint=.90 if i<3 else .74,tip=.012 if i<3 else .002)
    if s=='R':
        fr_=lambda t:np.interp(t,[0,.3,.7,1],[.050,.049,.041,.037])
        def armstep(th,v):
            out=np.ones_like(th)
            for e0,c0,e1,c1 in ((0.,.0,.10,.05),(.10,.05,.27,.09),(.27,.09,.42,.10),(.42,.10,.70,.10),(.70,.10,.93,.07),(.93,.07,1.1,.07)):
                lo=e0+c0*(1-np.cos(th)*np.cos(.5));hi=e1+c1*(1-np.cos(th)*np.cos(.5));u=(v-lo)/np.maximum(hi-lo,.02);out=np.where((u>=0)&(u<1),1.+.10*np.clip(u,0,1)**1.5-.02,out)
            return out
        loft(M,at,'amF',[(limb(el,wr,t),fr_(t)*.97,fr_(t)*1.02,ax2,f2) for t in (-.10,.04,.2,.4,.6,.8,.94,1.03)],lambda v:fa(-.10+1.13*v),nu=18,nv=40,vr=(.02,.99),ur=(.02,.98),gloss=.12,tint=(.96,.95,.96),tag='arm',disp=armstep,mirror='ang')
        plate(el,wr,fr_,fa,.10,.34,-70,205,.050,'lF1','cuffA',flare=.24,off=.005,tip=.016,k=17);plate(el,wr,fr_,fa,.36,.26,-100,110,.046,'lF2','cuffA',flare=.22,off=.004,tip=.008);plate(el,wr,fr_,fa,.30,.28,-60,-270,.048,'lF2','cuffA',flare=.22,off=.004,tint=.93)
        plate(el,wr,fr_,fa,.86,.0,-96,96,.052,'lF3','cuff',flare=.34,off=.004,k=11);plate(el,wr,fr_,fa,.86,.0,84,276,.052,'lF3','cuff',flare=.34,off=.004,tint=.93,k=11)
# 오른손: 자루를 쥔 주먹
hw,sw={'handR':1.},{'sword':1.}
wrR=R.J['handR'];dR=nz(V(-.5,-.866,.08));axR=nz(np.cross(dR,Z));
g=GRIP;sideR=nz(np.cross(Z,dR))   # 손등 쪽/손바닥 쪽
loft(M,at,'hdR',[(wrR+dR*-.012,.033,.031,axR,Z),(wrR+dR*.022,.034,.041,axR,Z),(wrR+dR*.05,.03,.046,axR,Z),(wrR+dR*.066,.02,.04,axR,Z)],hw,nu=12,nv=7,gloss=.12,tint=(.94,.90,.90),caps=(0,.006),tag='palm',mirror='ang',vr=(.02,.72))
for i in range(4):
    z=-.034+.0225*i;c=g+Z*z;r0=.03-.0012*abs(i-1.5);ph=np.linspace(-1.25,2.75,9);path=np.array([c+(dR*math.cos(a)+axR*math.sin(a))*r0*(1 if a<2.2 else .93) for a in ph]);rad=np.interp(ph,[-1.25,-.2,.5,1.3,2.2,2.75],[.0130,.0145,.0125,.0140,.012,.007]);tube(path,rad,'vnC',hw,nu=6,gloss=.14,tag='finger',tint=(.80,.76,.76),up0=Z)
    leaf(path[2]-dR*.0,nz(path[2]-c),nz(path[4]-path[2]),.034,.024,hw,tex='sE',lift=(.010,.013),k=3,gloss=.3,tint=(.66,.62,.60),tag='knuckle')
tube(np.array([wrR+dR*.015+Z*.035,wrR+dR*.035+Z*.055-axR*.012,g+Z*.052-axR*.03,g+Z*.046-axR*.034-dR*-.02]),[.015,.014,.012,.007],'vnC',hw,nu=6,gloss=.14,tag='thumb',tint=(.80,.76,.76))
# 왼손: 갈퀴
wL=R.J['handL'];dL=nz(V(.5,-.866,.08));aL=nz(np.cross(dL,Z))
el,wr=R.J['foreL'],R.J['handL'];sh=R.J['armL'];d2=nz(wr-el);ax2=nz(np.cross(d2,Z));f2=nz(np.cross(ax2,d2));fa=lambda t:ramp(t,[(-.2,'armL'),(.10,'foreL'),(.95,'foreL'),(1.08,'handL')])
def gnarl(th,v):return 1.+.10*np.sin(5*th+9*v)+.06*np.sin(3*th-14*v+1.)
loft(M,at,'vnF',[(limb(el,wr,t),r,r*1.05,ax2,f2) for t,r in ((-.10,.043),(.05,.047),(.25,.045),(.5,.040),(.75,.035),(.94,.031),(1.04,.032))],lambda v:fa(-.10+1.14*v),nu=20,nv=34,vr=(.02,.98),gloss=.14,tint=(.98,.96,.95),tag='arm',disp=gnarl,mirror='ang')
loft(M,at,'vnF',[(wL-dL*.012,.030,.033,aL,Z),(wL+dL*.022,.026,.040,aL,Z),(wL+dL*.058,.024,.050,aL,Z),(wL+dL*.080,.016,.044,aL,Z)],{'handL':1.},nu=16,nv=9,gloss=.16,tint=(1.,.97,.96),caps=(0,.006),tag='palmL',mirror='ang',vr=(.42,.80),disp=lambda th,v:1.+.07*np.sin(5*th+6*v))
for i,(L_,sp) in enumerate(((.92,-.031),(1.16,-.010),(1.22,.012),(1.00,.034))):   # 갈고리로 굽은 긴 손가락. 마디가 불거지고 끝은 안쪽을 향한다
    b=wL+dL*.070+Z*sp;fan=Z*sp*.55
    c1=b+(dL*.052-aL*.014)*L_+fan*.6;c2=c1+(dL*.052+aL*.004)*L_+fan*.4;c3=c2+nz(dL*.50+aL*.90)*.054*L_;c4=c3+nz(-dL*.10+aL*1.+Z*.10)*.036*L_;c5=c4+nz(-dL*.55+aL*.80+Z*.05)*.032*L_
    tube(cat(np.array([b,c1,c2,c3,c4,c5]),np.linspace(0,5,16)),np.interp(np.linspace(0,1,16),[0,.17,.24,.38,.46,.60,.66,.84,1],[.0165,.0132,.0168,.0118,.0150,.0108,.0112,.0066,.0006]),'vnC',lambda p,b=b:mix((1-smooth(((p-b)@dL)/.022),{'handL':1.}),(smooth(((p-b)@dL)/.022),{'claw':1.})),nu=7,gloss=.26,tint=(1.04,1.,.98),tag='clawL')
b=wL+dL*.020+Z*.034;tube(cat(np.array([b,b+dL*.030+Z*.030+aL*.012,b+dL*.066+Z*.040+aL*.026,b+dL*.098+Z*.030+aL*.046,b+dL*.120+Z*.012+aL*.056]),np.linspace(0,4,13)),np.interp(np.linspace(0,1,13),[0,.3,.42,.62,.72,1],[.0160,.0125,.0155,.0112,.0098,.0006]),'vnC',{'thumb':1.},nu=7,gloss=.26,tint=(1.04,1.,.98),tag='clawL')
# 왼팔 가시덩굴: 마디에서 팔에 붙고 마디 사이에서 고리처럼 뜬다
vf=lambda p:fa(((p-el)@d2)/np.linalg.norm(wr-el))
def vine(ph,tw,x0,x1,lift,r0,seed,nodes=(0,.36,.70,1.)):
    t=np.linspace(0,1,25);x=x0+(x1-x0)*t;pp=[]
    for u,xx in zip(t,x):
        j=max(i for i,n in enumerate(nodes[:-1]) if u>=n-1e-9);f=(u-nodes[j])/(nodes[j+1]-nodes[j]);up=lift[j]*math.sin(math.pi*f)**1.3;rad=np.interp(xx,[-.1,.05,.5,1.05],[.047,.050,.043,.034])+.003+up;a=ph+tw*u;pp.append(limb(el,wr,xx)+(ax2*math.sin(a)+f2*math.cos(a))*rad+f2*.006*math.sin(7*u+seed))
    pp=np.array(pp);tube(pp,np.interp(t,[0,.08,.36,.45,.70,.8,1],[.003,.0085,.0095,.0072,.0088,.0066,.0024]),'bark',vf,nu=6,rep=4,gloss=.18,tag='vine',tint=(.80,.75,.74));return pp
VP=[vine(-1.2,3.4,-.10,1.02,(.030,.006,.020),0,0.),vine(1.0,-3.0,-.04,1.04,(.006,.036,.010),0,1.),vine(2.6,3.2,-.08,.98,(.024,.010,.030),0,2.),vine(-2.6,-3.6,.02,1.05,(.010,.026,.016),0,3.),vine(.1,2.6,-.12,.96,(.012,.022,.008),0,4.)]
def hook(p,dr,L,bend,r=.0075):   # 굽은 가시 가지
    dr=nz(dr);pa=np.array([p,p+dr*L*.36,p+dr*L*.68+bend*L*.16,p+dr*L*.92+bend*L*.46]);tube(cat(pa,np.linspace(0,3,10)),np.interp(np.linspace(0,1,10),[0,.4,1],[r,r*.72,.0006]),'bark',vf(p),nu=5,rep=2,tag='thorn',tint=(.84,.79,.77),gloss=.18)
oL=-ax2 if ax2[0]<0 else ax2   # 몸 바깥쪽
hook(limb(el,wr,.02)+oL*.040,oL*1.+Y*.10,.105,-Y);hook(limb(el,wr,.90)+oL*.030,oL*1.+Y*.42,.125,-Y*1.2);hook(limb(el,wr,.86)+f2*.028,f2*.6+Y*1.+oL*.25,.085,oL*.7);hook(limb(el,wr,.42)-oL*.036,-oL*1.-Y*.15,.070,-Y*.8)
for pp in VP:
    for j in (5,11,16,21):
        o=nz(pp[j]-limb(el,wr,np.clip(((pp[j]-el)@d2)/np.linalg.norm(wr-el),0,1)));tube(np.array([pp[j],pp[j]+o*.012+Y*.003,pp[j]+o*.026+Y*.012]),[.0050,.0034,.0005],'bark',vf(pp[j]),nu=4,tag='thorn',tint=(.86,.81,.79))
SEC_ARM2=len(M.P)
# ================= 어깨 덮개·목도리 =================
k=49;aa=np.linspace(-math.pi,math.pi,k);P=[];U=[];Wt=[];nv=8
for r in range(nv):
    v=r/(nv-1)*.52
    for i,a in enumerate(aa):P.append(mant(a,v,-.006+.010*v*math.sin(9*a+1.3)));U.append((abs(((a/math.pi*3.5+.2)%2)-1),v));Wt.append(wmant(a,v))
P=np.array(P);U=np.array(U);F=quads(nv,k);N=normals(P,F);o=P*V(1,0,1)
if (N*o).sum()<0:F=F[:,[0,2,1]];N=-N
M.add(P,F,at.uv('hood',.05+.9*U[:,0],.05+.9*U[:,1]),Wt,N,(.42,.39,.41),.03,'mantbase')
for q in (1,-1):
    for r in range(5):   # 앞: 목도리 밑에서 어깨를 넘어 팔 위로
        v0=.66-.125*r;lame(mant,wmant,D_(16+3*r)*q,v0,D_(97-3*r)*q,min(1.20,v0+.46),.140,['lN2','lN3','lN1','lN2','lN1'][(r+(q<0))%5],off=.002+.004*r,beta=.12,k=11,flare=.01,tint=.66,tag='mantle',gloss=.12,curve=1.05)
k=41;a=np.linspace(-math.pi,math.pi,k)
def scarf(tex,y,rx,rz,w,front,shift,tint,rep=2,bul=.02,z=.0,wav=.01):
    aa=a+shift;c=np.cos(aa);path=np.stack([np.sin(aa)*rx*(1+.03*np.sin(3*aa+shift)),y-front*smooth((c+1)/2)+wav*np.sin(aa*2+shift*3),c*rz+z],1);out=nz(np.stack([np.sin(aa)/rx,.7/rx+0*aa,c/rz],1));up=nz(np.cross(np.gradient(path,axis=0),out));up*=np.sign((up@Y).sum());ww=w*(1+.18*np.sin(aa*2+shift));band(tex,path,up*ww[:,None],1.,lambda p:mix((.35,{'neck':1.}),(.65,{'chest2':1.})),nc=6,out=out,bulge=bul,rep=rep,mirror=True,tint=tint,gloss=.06,tag='scarf',soft=.15)
scarf('wA',1.645,.178,.152,.122,.06,.5,(.66,.62,.66),bul=.036,z=.005);scarf('wC',1.675,.150,.134,.104,.075,-.8,(.70,.65,.69),bul=.032,z=.012);scarf('wB',1.70,.128,.120,.082,.085,2.2,(.66,.61,.65),bul=.026,z=.02)
def tuck(tags,gap=.010):
    """목도리 안쪽으로 들어가야 하는 비늘잎·천의 뿌리가 목도리를 뚫고 나오지 않게, 목도리 겉면의 안쪽 방향으로 눌러 넣는다"""
    from scipy.spatial import cKDTree
    AP=np.vstack(M.P);AN=np.vstack(M.N);S=np.concatenate([np.arange(a,b) for t,a,b in M.tag if t=='scarf']);T=cKDTree(AP[S]);n=0
    for t,a,b in M.tag:
        if t not in tags:continue
        q=AP[a:b]
        for _ in range(3):
            d,j=T.query(q,k=4,distance_upper_bound=.055);ok=np.isfinite(d[:,0]);jj=S[np.minimum(j,len(S)-1)];w=np.where(np.isfinite(d),1/(d+1e-4),0);ws=np.maximum(w.sum(1,keepdims=True),1e-9);sp=(AP[jj]*w[...,None]).sum(1)/ws;sn=nz((AN[jj]*w[...,None]).sum(1)+1e-9);h=((q-sp)*sn).sum(1);side=np.linalg.norm(q-sp-sn*h[:,None],axis=1);mv=ok&(h>-gap)&(side<.02);n+=mv.sum();q=q-sn*np.where(mv,(h+gap)*np.clip(1.4-side/.02,0,1),0)[:,None]
        AP[a:b]=q
    o=0
    for i,p_ in enumerate(M.P):M.P[i]=AP[o:o+len(p_)];o+=len(p_)
    print('목도리 밑으로 눌러 넣은 점',n)
tuck(('mantle','chest'))
# ================= 두건 =================
hr=[(0,1.962,.146),(.044,1.908,.146),(.082,1.842,.128),(.098,1.776,.112),(.090,1.716,.108),(.056,1.662,.124)];hb=[(0,1.984,.080),(0,1.972,-.012),(0,1.925,-.086),(0,1.852,-.126),(0,1.765,-.146),(0,1.655,-.15)];hw_=[0,.052,.088,.114,.135,.160]
def hfold(q,a,t):
    """두건 주름: 봉우리에서 갈라져 목으로 흘러내리는 골. 0 골 … 1 마루"""
    x=a*3.6+.55*t+(.18 if q>0 else 0)+.10*math.sin(t*6+a*3);return (.5+.5*math.sin(2*math.pi*x))**1.5
def hoodp(q,a,t):
    rm=cat(hr,[t*5])[0]*V(q,1,1);bk=cat(hb,[t*5])[0];w=np.interp(t*5,range(6),hw_);mm=V((2*w-.5*abs(rm[0]))*q,(rm[1]+bk[1])/2+.006,(rm[2]+bk[2])/2);p=rm*(1-a)**2+mm*2*a*(1-a)+bk*a*a
    o=nz(p-V(0,1.80+.3*(p[1]-1.80),0));e=smooth((a-.80)/.20);f=hfold(q,a,t)*(1-e)+.5*(hfold(1,1.,t)+hfold(-1,1.,t))*e   # 뒤 한가운데는 두 쪽이 같은 자리에서 만나야 금이 안 간다
    return p+o*(f-.45)*(.003+.019*t**.9)*smooth(a/.16)*smooth(t/.12),o
def hoodw(p):return ramp(p[1],[(1.62,'chest2'),(1.68,'neck'),(1.75,'head')])
def hood(inner=False):
    nt,na=(25,27) if not inner else (13,13)
    for q in (1,-1):
        P=[];U=[];W=[];FO=[]
        for i in range(nt):
            for j in range(na):
                t=i/(nt-1);a=j/(na-1);p,o=hoodp(q,a,t)
                if inner:f=smooth(a/.22);p=p+(V(0,1.82,.02)+(p-V(0,1.82,.02))*V(.88,.93,.85)-p)*f
                P.append(p);U.append((a,t));W.append(hoodw(p));FO.append(hfold(q,a,t))
        P=np.array(P);U=np.array(U);F=quads(nt,na);N=normals(P,F);o=P-V(0,1.8,0)
        if ((N*o).sum()<0)!=inner:F=F[:,[0,2,1]];N=-N
        if not inner:
            for i in range(nt):n=N[i*na+na-1];N[i*na+na-1]=nz(n*V(0,1,1))
        ti=np.ones((len(P),3))*((.86,.79,.86) if not inner else (.07,.062,.07));
        if not inner:ti=ti*1.02*((.80+.28*np.array([smooth((p[1]-1.62)/.3) for p in P]))*(.56+.44*np.array(FO)))[:,None]
        M.add(P,F,at.uv('hood',U[:,0]*.96+.02,U[:,1]*.96+.02),W,N,ti,.07 if not inner else 0.,'hood' if not inner else 'hoodin')
        t=np.linspace(.0,.97,22);rim=np.array([hoodp(q,.0,x)[0] for x in t]);tube(rim,np.interp(t,[0,.1,.8,1],[.008,.0125,.0135,.011]),'wC',lambda p:hoodw(p),nu=6,rep=2.5,gloss=.04,tint=(.66,.60,.65),tag='rim')
hood();hood(True)
loft(M,at,'dark',[(V(0,1.93,-.01),.01,.01,X,Z),(V(0,1.905,.0),.052,.066,X,Z),(V(0,1.84,.010),.086,.086,X,Z),(V(0,1.75,.008),.096,.088,X,Z),(V(0,1.64,.015),.096,.094,X,Z)],lambda v:ramp(1.93-.3*v,[(1.66,'neck'),(1.74,'head')]),nu=12,nv=7,tint=(.2,.17,.2),tag='void')
for i_,(t_,a_,b_) in enumerate(M.tag):
    if t_ in('hood','hoodin','rim','void','voidcap'):M.P[i_]=V(0,1.635,-.01)+(M.P[i_]-V(0,1.635,-.01))*(V(.85,.93,.89) if t_ not in('void','voidcap') else V(.90,.91,.78))+(V(0,0,.016) if t_ in('void','voidcap') else 0)
# ================= 가시 고리 =================
HTILT=.27
HC=R.J['halo']+V(0,-.135,-.225);ti=rot(X,HTILT)   # 뒤통수 뒤 위에 기울어 뜬 고리. 실행 때 늘 화면을 마주 보게 돌려 어느 방향에서도 원화의 납작한 타원으로 읽힌다
for j in range(3):
    t=np.linspace(0,2*math.pi,61);ph=j*2.094;r=.205+.012*np.cos(7*t+ph);h=.011*np.sin(7*t+ph)+.006*np.sin(3*t+j);p=np.stack([np.sin(t)*r,h,np.cos(t)*r],1)@ti.T+HC;tube(p,.0066,'bark',{'halo':1.},nu=5,rep=12,gloss=.25,tag='halo',tint=(.60,.55,.55))
for i in range(44):
    t=i/44*2*math.pi+.08*RS.randn();el=RS.uniform(-.5,1.3);o=V(math.sin(t),0,math.cos(t));d=nz(o*math.cos(el)*(1 if RS.rand()>.25 else -1)+Y*math.sin(el)+.4*V(math.cos(t),0,-math.sin(t))*RS.randn());L=RS.uniform(.030,.074);p=o*.205+Y*.006*math.sin(3*t);pa=np.array([p,p+d*L*.5,p+d*L+V(math.cos(t),0,-math.sin(t))*L*.25])@ti.T+HC;tube(pa,[.0056,.0036,.0005],'bark',{'halo':1.},nu=4,tag='thorn',tint=(.78,.72,.70))
# ================= 검 =================
bz=.085;BL=1.2
def blade():
    n=15;P=[];U=[]
    t=np.linspace(0,1,n);w=np.interp(t,[0,.05,.5,.80,.93,1],[.040,.038,.0305,.0205,.0125,.001]);th=np.interp(t,[0,.8,1],[.0105,.0075,.001])
    for side in (1,-1):
        P=[];U=[];N=[]
        for i in range(n):
            for e in (-1,-.28,0,.28,1):
                P.append(g+Z*(bz+BL*t[i])+Y*0+V(0,1,0)*(e*w[i])+X*side*(th[i]*(1 if e==0 else .55 if abs(e)<.5 else 0)));U.append(((e+1)/2,t[i]));N.append(nz(X*side+Y*e*.55))
        P=np.array(P);F=quads(n,5);Nn=normals(P,F)
        if (Nn@X).sum()*side<0:F=F[:,[0,2,1]]
        M.add(P,F,at.uv('swB',np.array([u[0] for u in U])*.96+.02,np.array([u[1] for u in U])*.985+.005),sw,np.array(N),(1.02,1.,1.03),1.,'blade')
blade()
def lathe(c,ax,prof,tex,W,tint=(1,1,1),gloss=.8,nu=14,tag='lathe'):
    a=nz(np.cross(ax,Y if abs(ax@Y)<.9 else X));b=np.cross(ax,a);loft(M,at,tex,[(c+ax*h,r,r,a,b) for h,r in prof],W,nu=nu,nv=len(prof),tint=tint,gloss=gloss,tag=tag)
lathe(g,Z,[(bz-.012,.014),(bz-.012,.044),(bz-.008,.057),(bz+.002,.062),(bz+.011,.056),(bz+.009,.040),(bz+.016,.026),(bz+.02,.014)],'iron',sw,tint=(.56,.53,.53),gloss=.5,nu=18,tag='guard')
loft(M,at,'grip',[(g+Z*(bz-.012),.0165,.0145,X,Y),(g+Z*.0,.0175,.0155,X,Y),(g-Z*.1,.0155,.0135,X,Y),(g-Z*.112,.019,.018,X,Y)],sw,nu=8,nv=9,gloss=.3,tag='grip')
lathe(g-Z*.112,-Z,[(0,.012),(.002,.026),(.012,.031),(.024,.027),(.032,.014),(.034,.002)],'iron',sw,tint=(.56,.53,.53),gloss=.5,nu=12,tag='pommel')
# ================= 원화 비율로 펴기 =================
def warp(p):p=np.array(p,float);y=p[...,1].copy();p[...,1]=GY(y);return p
SH={s:warp(R.J['arm'+s])-R.J['arm'+s] for s in 'LR'}
ARMB={n:n[-1] for n in R.order if n[:3]=='arm' or n[:4] in('fore','hand')};ARMB.update(sword='R',claw='L',thumb='L')
SEC_SW=[i for i,(t,a,b) in enumerate(M.tag) if t in('blade','guard','grip','pommel')]
for i,(t,a_,b_) in enumerate(M.tag):
    if SEC_ARM<=i<SEC_ARM2 or i in SEC_SW:M.P[i]=M.P[i]+SH['L' if M.P[i][:,0].mean()>0 else 'R']
    else:M.P[i]=warp(M.P[i])
for n in R.order:
    if n in ARMB:R.J[n]=R.J[n]+SH[ARMB[n]];R.T[n]=R.T[n]+SH[ARMB[n]]
    else:R.J[n]=warp(R.J[n]);R.T[n]=warp(R.T[n])
for s in 'LR':R.T['clav'+s]=R.J['arm'+s].copy()
# ================= 날개(새 치수, 쉬는 자세 = 원화의 접은 날개) =================
PX=346.;w01=lambda x:np.clip(x,0,1)
def WZ(px,py):return -.31+.15*smooth((np.asarray(px,float)-300)/170)-.06*w01((300-np.asarray(px,float))/240)+.12*w01((np.asarray(py,float)-66)/580)**2
def WP(px,py,q=1,dz=0.):px,py=np.asarray(px,float),np.asarray(py,float);return np.stack([q*(.43+(385-px)/PX),2.50-(py-66)/PX,WZ(px,py)+dz],-1)
WA=V(.07,1.74,-.09);WB=WP(456,268);WC=WP(378,80);WTp=WP(252,126)
FL=np.array([[(300,88),(245,112),(185,150),(130,200),(94,250)],[(285,110),(225,155),(165,215),(105,290),(65,360)],[(270,135),(205,205),(145,290),(92,385),(65,456)],[(255,165),(190,265),(135,370),(98,480),(88,576)],[(245,195),(195,310),(160,425),(142,540),(153,647)],[(240,225),(212,320),(200,400),(198,470),(207,532)],
 [(325,215),(290,290),(262,350),(242,410),(233,467)],[(365,235),(335,300),(312,355),(295,405),(285,454)],[(405,250),(388,300),(372,345),(360,390),(350,442)]],float)
FN=['pf0','pf1','pf2','pf3','pf4','sf0','sf1','sf2','tf0'];FP=['wc']*6+['wb','wb','wa']
def flow(s,t):
    """깃 결 위의 자리(원화 픽셀): s 0(맨 바깥 칼깃)~8(안쪽), t 0 뿌리~1 끝"""
    s=float(np.clip(s,0,8));i=min(int(s),7);u=s-i;g=lambda P,t:(cat(P,[np.clip(t,0,1)*4])[0]+(P[1]-P[0])*4*min(0,t)*1.+(P[4]-P[3])*4*max(0,t-1));return g(FL[i],t)*(1-u)+g(FL[i+1],t)*u
for s,q in (('L',1),('R',-1)):
    m=V(q,1,1);R.add('wa'+s,WA*m,WB*m,'chest2');R.add('wb'+s,WB*m,WC*m,'wa'+s);R.add('wc'+s,WC*m,WTp*m,'wb'+s)
    for i,(n,pa) in enumerate(zip(FN,FP)):a_,b_,c_=(WP(*flow(i,t),q) for t in (0,.48,1.));R.add(n+s,a_,b_,pa+s);R.add(n+'t'+s,b_,c_,n+s)
SG=[(s,t) for s in np.linspace(0,8,129) for t in np.linspace(-.1,1.05,47)]
from scipy.spatial import cKDTree
SGT=cKDTree(np.array([flow(s,t) for s,t in SG]));SG=np.array(SG)
ARMPX=np.array([(384,78),(362,112),(346,150),(350,184),(366,214),(392,240),(422,258),(452,272),(470,280)],float)
def armd(p):return np.sqrt(((p[None]-cat(ARMPX,np.linspace(0,8,80)))**2).sum(1)).min()
def wfan(side,s,t):
    """깃 결 (s,t) → 부챗살 뼈 무게"""
    i=min(int(s),7);u=s-i
    k=smooth((t-.30)/.34);par=smooth(t/.16);o={}
    for j,w in ((i,1-u),(i+1,u)):
        if w<1e-3:continue
        for b,x in ((FP[j],1-par),(FN[j],par*(1-k)),(FN[j]+'t',par*k)):
            if x*w>1e-3:o[b+side]=o.get(b+side,0)+x*w
    return o
def wsheet(side,q,name,face,step,h0,h1,rad,tint):
    """원화 깃면 한 장: 불투명한 칸만 남긴 그물. face +1 앞 · -1 뒤. 날개 팔 가까이는 두툼하고 깃 끝은 얇다"""
    x0,y0,x1,y1=art4.SHEETS[name][1:];nx=int(math.ceil((x1-x0)/step));ny=int(math.ceil((y1-y0)/step));xs=np.linspace(x0,x1,nx+1);ys=np.linspace(y0,y1,ny+1);bx,by,bw,bh=at.box[name];al=at.im[by:by+bh,bx:bx+bw,3]
    vid={};P=[];U=[];W=[];F=[]
    def vert(i,j):
        if (i,j) in vid:return vid[i,j]
        p=np.array([xs[i],ys[j]]);d,k=SGT.query(p);s,t=SG[k]
        if name=='wIn':
            s=max(s,6.);d2=armd(p);w=wfan(side,s,max(t,0));ar={('wb' if p[0]<440 else 'wa')+side:1.};kk=smooth((d2-14)/46);w=mix((1-kk,ar),(kk,w))
        else:s=min(s,5.);w=wfan(side,s,max(t,0));d2=math.hypot(*(p-(372,84)));kk=smooth((d2-30)/70);w=mix((1-kk,{'wc'+side:1.}),(kk,w))
        h=h1+(h0-h1)*math.exp(-(armd(p)/rad)**2);v=WP(p[0],p[1],q,face*(h+.006*math.cos(s*2*math.pi*2)*smooth(t*3)));vid[i,j]=len(P);P.append(v);U.append(((p[0]-x0)/(x1-x0),(p[1]-y0)/(y1-y0)));W.append(w);return vid[i,j]
    for j in range(ny):
        for i in range(nx):
            a_=al[int((ys[j]-y0)):int(math.ceil(ys[j+1]-y0)),int(xs[i]-x0):int(math.ceil(xs[i+1]-x0))]
            if a_.size and (a_>90).any():a,b,c,d=vert(i,j),vert(i+1,j),vert(i,j+1),vert(i+1,j+1);F+=[(a,c,b),(b,c,d)]
    P=np.array(P);F=np.array(F);N=normals(P,F)
    if N[:,2].sum()*face<0:F=F[:,[0,2,1]];N=-N
    N=nz(N*.55+V(0,.22,face)*.45);M.add(P,F,at.uv(name,np.array(U)[:,0],np.array(U)[:,1]),W,N,tint,.0,'wsheet')
PRIM=['fR3','fE','fR1','fF','fR3','fR5','fE','fR1','fF','fR3'];COV=['fA','fC','fD','fG','fH','fA','fD','fC']
def fcard(side,q,s,t0,t1,w,tex,tint,dz,k=11,tag='feather',nc=3):
    """깃 결을 따라 흐르는 깃 한 장"""
    ts=np.linspace(t0,t1,k);px=np.array([flow(s,t) for t in ts]);C=np.array([WP(p[0],p[1],q,dz) for p in px]);T=nz(np.gradient(C,axis=0));N=np.tile(V(0,.18,1.),(k,1));XX=nz(np.cross(T,N));card(M,at,tex,C,XX,N,w*np.interp(np.linspace(0,1,k),[0,.1,.25,1],[.4,.75,1,1]),[wfan(side,s,max(0,t)) for t in ts],nc=nc,bulge=.07,tint=tint,gloss=0.,flip=RS.rand()<.3,tag=tag,soft=(N,.4),asp=False)
for s,q in (('L',1),('R',-1)):
    for face in (1,-1):
        wsheet(s,q,'wOut',face,20,.046,.014,80,(1.12,1.10,1.12));wsheet(s,q,'wIn',face,20,.050,.007,46,(1.12,1.10,1.12))
    for i in range(12):   # 깃면 사이의 낱깃: 날개를 펼 때 벌어지는 틈을 메운다
        f=(i+.5)/12*4.9;fcard(s,q,f,.05,.99+.03*RS.rand(),.125,PRIM[i%10],np.ones(3)*(.50+.10*(i%2)),.005*(i%3-1),k=12)
    for i in range(10):   # 손목에서 부챗살로 퍼지는 깃: 손을 들 때 팔 쪽 깃과의 사이를 메운다. 쉴 때는 두 깃면 사이에 숨는다
        u=(i+.5)/10;px=np.array([flow(5+u,t) for t in (.30,.55,.80,1.0+.05*RS.rand())]);px=cat(np.vstack([[(374,88)],px]),np.linspace(0,4,12));C=np.array([WP(p[0],p[1],q,-.004+.004*(i%3)) for p in px]);T=nz(np.gradient(C,axis=0));N=np.tile(V(0,.18,1.),(12,1));w_={'wc'+s:1-u,'wb'+s:u}
        card(M,at,PRIM[(i*3+1)%10],C,nz(np.cross(T,N)),N,.165*np.interp(np.linspace(0,1,12),[0,.08,.3,1],[.55,.9,1.05,1]),w_,nc=3,bulge=.07,tint=np.ones(3)*(.44+.08*(i%2)),gloss=0.,flip=RS.rand()<.3,tag='feather',soft=(N,.4),asp=False)
        for r_ in range(3):   # 부챗살 뿌리를 덮는 짧은 깃(앞뒤로)
            for face in (1,-1):
                t0=(.05,.17,.30)[r_]+.03*(i%2);n5=np.linspace(t0,t0+.24,5)*11;c5=cat(C,n5)+N[0]*face*(.012+.004*(2-r_));card(M,at,COV[(i*3+r_*5)%8],c5,nz(np.cross(nz(np.gradient(c5,axis=0)),np.tile(N[0]*face,(5,1)))),np.tile(N[0]*face,(5,1)),(.10,.13,.15)[r_],w_,nc=3,bulge=.10,tint=np.ones(3)*(.62-.06*r_),gloss=0.,flip=RS.rand()<.5,tag='fluff',soft=(N[0]*face,.4))
    for i in range(7):f=6.1+1.9*i/6;fcard(s,q,f,.05,1.0+.06*RS.rand(),.105,['fH','fF','fR1'][i%3],np.ones(3)*.46,.004*(i%2)-.002,k=9)
    for i in range(0):    # (뺌) 등에 붙는 안쪽 깃: 옆에서 막대처럼 보였다. 덮깃과 덮개가 이미 메운다
        f=i/5;b=WA*V(q,1,1)*(1-f)+WB*V(q,1,1)*f;t=np.linspace(0,1,8);L_=.62-.10*f;d=nz(V(q*(.10+.26*f),-1,-.05));C=np.array([b+V(0,.02,-.01-.008*(i%2))+d*L_*x+V(q*.05*x*x,0,.05*x*x) for x in t]);N=np.tile(nz(V(-q*.1,.1,-1)),(8,1));card(M,at,['fH','fF','fR1'][i%3],C,nz(np.cross(np.tile(d,(8,1)),N)),N,.15,{'wa'+s:.3,'chest2':.7},nc=3,bulge=.07,tint=np.ones(3)*.50,gloss=0.,tag='feather',soft=(N,.4),asp=False)
    # 날개 팔: 깃털 덮인 굵은 관(옆·뒤에서 두께가 보인다)
    tp=np.linspace(0,8,20);ap=np.vstack([WP(p[0]-6*np.clip(1-i/4,0,1),p[1]+8,q) for i,p in zip(tp,cat(ARMPX,tp))]);ap=np.vstack([ap,WP(470,284,q)*.45+WA*V(q,1,1)*.55,WA*V(q,1,1)]);rad=np.r_[np.interp(tp,[0,1,3,5,8],[.034,.045,.045,.045,.05]),.046,.012]
    wv=lambda i:ramp(i,[(.0,'wc'+s),(1.6,'wb'+s),(15.5,'wb'+s),(19.5,'wa'+s)]);n_=len(ap);T=nz(np.gradient(ap,axis=0))
    loft(M,at,'fH',[(p,r,r,nz(np.cross(t,Z)),Z) for p,r,t in zip(ap,rad,T)],lambda v:wv(v*(n_-1)),nu=8,nv=30,tint=(.62,.58,.60),vr=(.1,.8),gloss=0.,tag='wingarm',caps=(.012,.0))
    for i in range(66):
        f=((i*.618034)%1)*(n_-2)+.4 if i<44 else n_-2.2-4.6*((i-44)/22);j=int(f);u=f-j;pa=ap[j]*(1-u)+ap[min(j+1,n_-1)]*u;tg=T[j];rd=rad[j]*(1-u)+rad[min(j+1,n_-1)]*u;an=RS.uniform(0,2*math.pi);ax_=nz(np.cross(tg,Z));o=nz(ax_*math.cos(an)+np.cross(ax_,tg)*math.sin(an));dn=nz(V(q*.55,-.75,0));d=nz(dn*.8+tg*.55+o*.12);d=nz(d-o*(d@o)*.8);t=np.linspace(0,1,4);L_=(.10 if i<44 else .15)+.035*RS.rand();C=pa+o*rd*1.02+d[None]*(t[:,None]*L_)+o[None]*(.012*np.sin(t*2.2))[:,None];card(M,at,COV[RS.randint(8)],C,np.tile(nz(np.cross(d,o)),(4,1)),np.tile(o,(4,1)),.060 if i<44 else .085,wv(f),nc=3,bulge=.12,tint=np.array((.98,.95,.97))*(.52+.22*RS.rand()),gloss=0.,tag='fluff',soft=(o,.35))
    for i in range(34):
        f=.15+(i//2)/17*11.5;j=int(f);u=f-j;pa=ap[j]*(1-u)+ap[min(j+1,n_-1)]*u;tg=T[j];side_=1 if i%2 else -1;o=nz(V(-q*(.9+.2*RS.rand()),0,side_*(.35+.55*RS.rand())));o=nz(o-tg*(o@tg));d=nz(tg+o*.10+V(q*.25,-.1,0));d=nz(d-o*(d@o)*.9);t=np.linspace(0,1,5);L_=.17+.05*RS.rand();C=pa+o*(.052+.004*(i%3))+d[None]*((t[:,None]-.12)*L_)+o[None]*(.010*np.sin(t*2.4))[:,None];card(M,at,COV[(i*5+3)%8],C,np.tile(nz(np.cross(d,o)),(5,1)),np.tile(o,(5,1)),.095,wv(f+.5),nc=3,bulge=.20,tint=np.array((1.,.98,1.))*(.78+.20*RS.rand()),gloss=0.,flip=RS.rand()<.5,tag='fluff',soft=(o,.3))
# ================= 큰 조각: 불꽃천 · 자락 · 어깨 덮개 =================
def new(fn):
    def f(a,v,off=0.):p=fn(a,v,off);p[1]=GY(p[1]);return p
    return f
mantN=new(mant)
def lay(name,fn,wf,ref,a0,v0,L,rot=0.,sc=1.,off=.02,mir=1,tint=1.12,rip=.0,rmin=.24,tag='sheet',back=.42,lift=0.,maps=None,th=.007,seed=0):
    '''원화 조각을 몸을 두른 면에 눕힌다. ref 뿌리 자리(원화 픽셀) → 각 a0(도)·높이 v0. L 은 v 1 의 길이(m), rot 은 아래로 처지는 각'''
    x0,y0,x1,y1=BX[name];src=art5.BODY[name][0];s_=(1/330. if src is art5.CO else 1/152.7)*sc;step=.045/s_/sc;nx=int(math.ceil((x1-x0)/step));ny=int(math.ceil((y1-y0)/step));xs=np.linspace(x0,x1,nx+1);ys=np.linspace(y0,y1,ny+1);bx,by,bw,bh=at.box[name];al=at.im[by:by+bh,bx:bx+bw,3];cr,sr=math.cos(rot*D2),math.sin(rot*D2);ph=seed*1.7
    if maps is not None:
        from scipy.interpolate import RBFInterpolator
        q=np.array(maps,float);tps=RBFInterpolator(q[:,:2],q[:,2:]*[1/60.,1.],kernel='thin_plate_spline',smoothing=.5)
    for face in (1,-1):
        vid={};Pp=[];U=[];Wt=[];Ff=[]
        def vert(i,j):
            if (i,j) in vid:return vid[i,j]
            px,py=xs[i],ys[j]
            if maps is not None:a,v=tps(np.array([[px,py]]))[0];a=a*60*D2;d=max(0,v-.4)
            else:
                dx,dy=(px-ref[0])*s_,(py-ref[1])*s_;du=dx*cr+dy*sr;dw=dy*cr-dx*sr;v=v0+dw/L;r=max(rmin,.5*(np.linalg.norm((fn(math.pi/2,v)-fn(-math.pi/2,v)))*.5+abs((fn(0,v)-fn(math.pi,v))[2])*.5));a=a0*D2+du/r;d=math.hypot(du,dw)
            a*=mir;rr_=rip*math.sin(d*7.5+ph+a*3)*smooth(d/.35)+rip*.6*math.sin(d*13+ph*2-a*5)*smooth(d/.5);p=fn(a,v,off+lift*d+rr_-(th if face<0 else 0));vid[i,j]=len(Pp);Pp.append(p);U.append(((px-x0)/(x1-x0),(py-y0)/(y1-y0)));Wt.append(wf((a+math.pi)%(2*math.pi)-math.pi,min(max(v,0),1.)));return vid[i,j]
        for j in range(ny):
            for i in range(nx):
                a_=al[int(ys[j]-y0):int(math.ceil(ys[j+1]-y0)),int(xs[i]-x0):int(math.ceil(xs[i+1]-x0))]
                if a_.size and (a_>90).any():a,b,c,d=vert(i,j),vert(i+1,j),vert(i,j+1),vert(i+1,j+1);Ff+=[(a,c,b),(b,c,d)]
        Pp=np.array(Pp);Ff=np.array(Ff);N=normals(Pp,Ff);o=Pp*V(1,0,1);o=nz(o+1e-9)*face
        if (N*o).sum()<0:Ff=Ff[:,[0,2,1]];N=-N
        U=np.array(U);M.add(Pp,Ff,at.uv(name,U[:,0],U[:,1]),Wt,nz(N*.6+(o+Y*.25)*.4),np.ones(3)*(tint if face>0 else tint*back),0.,tag)
D2=math.pi/180
def wcape(a,v):
    sd='L' if a>0 else 'R';k=smooth(1-abs(abs(a)-95*D2)/(62*D2))*smooth((v-.42)/.45)*.30;return mix((1-k,wmant(a,v)),(k,{'arm'+sd:1.}))
# ---- 자락: 원화 조각 하나하나가 제 사슬로 길이 방향으로만 휜다(그림이 옆으로 늘어나거나 뭉치지 않는다)
def belt(a,y):K=[.95,1.20,1.34,1.46];return V(math.sin(a)*np.interp(y,K,[.232,.222,.198,.186]),y,math.cos(a)*np.interp(y,K,[.200,.186,.162,.150])-.012)
def flap(gid,name,root,tip,a0,y0,sc=1.,mir=1,off=.02,fl=((0,6),(.3,20),(.7,26),(1,18)),drift=0.,swirl=0.,n=4,tint=1.,back=.56,rip=.012,share=None,seed=0,rmin=.20,tag='sheet',th=.006,cu=0.,base=None,parent='hips',ro=.10):
    """원화 조각을 뿌리(root)→끝(tip) 축으로 허리에 건다. fl [(길이, 바깥으로 벌어지는 각)], drift 뒤로 흐르는 정도, cu 가운데가 밖으로 부푸는 정도"""
    x0,y0_,x1,y1=BX[name];src=art5.BODY[name][0];m=sc/(330. if src is art5.CO else 152.7);root=np.array(root,float);e=np.array(tip,float)-root;L=np.linalg.norm(e);e/=L;L*=m;a0=a0*D2;K=33;C=[(base or belt)(a0,y0)];Ts=[];Ss=[];Ns=[]
    for i in range(K):
        u=i/(K-1);az=a0+swirl*D2*u;rad=V(math.sin(az),0,math.cos(az));f=np.interp(u,[q[0] for q in fl],[q[1] for q in fl])*D2;T=nz(-Y*math.cos(f)+rad*math.sin(f)-Z*drift*u**.7);ta=V(math.cos(az),0,-math.sin(az));S_=nz(ta-T*(ta@T));Ts.append(T);Ss.append(S_);Ns.append(np.cross(T,S_))
        if i<K-1:C.append(C[-1]+T*L/(K-1))
    C,Ts,Ss,Ns=map(np.array,(C,Ts,Ss,Ns));at_=lambda A_,u:np.array([np.interp(np.clip(u,0,1)*(K-1),range(K),A_[:,k]) for k in range(3)])
    if share is None:
        names=[f'{gid}_{j}' for j in range(n)]
        for j in range(n):R.add(names[j],at_(C,j/n),at_(C,(j+1)/n),parent if j==0 else names[j-1])
    else:names=share
    step=.042/m;nx=int(math.ceil((x1-x0)/step));ny=int(math.ceil((y1-y0_)/step));xs=np.linspace(x0,x1,nx+1);ys=np.linspace(y0_,y1,ny+1);bx,by,bw,bh=at.box[name];al=at.im[by:by+bh,bx:bx+bw,3];ph=seed*1.7
    for face in (1,-1):
        vid={};Pp=[];U=[];Wt=[];Ff=[];Nn=[]
        def vert(i,j):
            if (i,j) in vid:return vid[i,j]
            d=np.array([xs[i],ys[j]])-root;s_=(d@e)*m;l=-(e[0]*d[1]-e[1]*d[0])*m*mir;u=s_/L;c=at_(C,u);T,S_,N=nz(at_(Ts,u)),nz(at_(Ss,u)),nz(at_(Ns,u))
            if u<0:c=c+T*s_-N*.02*min(1,-s_/.05)
            elif u>1:c=c+T*(s_-L)
            rc=max(rmin,math.hypot(c[0],c[2]+.012));th_=np.clip(l/rc,-1.9,1.9);p=c+S_*rc*math.sin(th_)-N*rc*(1-math.cos(th_))+N*(rip*math.sin(l*11+ph+u*4)*smooth(u*1.6)+.5*rip*math.sin(l*21-u*7+ph*2)*smooth(u)+cu*math.sin(math.pi*np.clip(u,0,1))+off*(.25+.75*smooth(u/.16)))
            if face<0:p=p-N*th
            vid[i,j]=len(Pp);Pp.append(p);Nn.append(N*face);U.append(((xs[i]-x0)/(x1-x0),(ys[j]-y0_)/(y1-y0_)));k=smooth(u/ro);Wt.append(mix((1-k,{parent:1.}),(k,chain(names,min(max(u,0),1.)))));return vid[i,j]
        for j in range(ny):
            for i in range(nx):
                a_=al[int(ys[j]-y0_):int(math.ceil(ys[j+1]-y0_)),int(xs[i]-x0):int(math.ceil(xs[i+1]-x0))]
                if a_.size and (a_>90).any():a,b,c,d=vert(i,j),vert(i+1,j),vert(i,j+1),vert(i+1,j+1);Ff+=[(a,c,b),(b,c,d)]
        Pp=np.array(Pp);Ff=np.array(Ff);Nn=np.array(Nn);N=normals(Pp,Ff)
        if (N*Nn).sum()<0:Ff=Ff[:,[0,2,1]];N=-N
        U=np.array(U);M.add(Pp,Ff,at.uv(name,U[:,0],U[:,1]),Wt,nz(N*.6+(Nn+Y*.2)*.4),np.ones(3)*(tint if face>0 else tint*back),0.,tag)
    return names
AX=dict(cpT=((428,401),(228,518)),ctG=((412,628),(262,764)),flP=((313,519),(247,638)),flE=((535,768),(470,920)),flM=((560,590),(549,738)),flK=((467,664),(430,808)),ctL=((632,588),(722,704)),flB=((392,612),(92,800)),flC=((250,722),(160,930)),flA=((330,492),(205,650)),flS=((220,322),(82,455)),flW=((236,308),(112,440)),flX=((228,305),(112,290)),flY=((205,318),(160,415)),flT=((205,336),(50,440)),flD=((250,320),(182,455)),flF=((284,276),(318,418)),flU=((268,364),(190,440)),ctR=((452,655),(268,832)),ctF=((556,512),(508,664)),ctB=((262,254),(247,350)),ctS=((262,356),(140,413)),ctT=((270,350),(112,388)),ctU=((280,335),(156,367)),tlA=((430,632),(262,760)))
TAIL=((0,5),(.22,18),(.5,40),(.75,44),(1,32));SIDE=((0,8),(.25,22),(.6,33),(1,26));BACK=((0,8),(.3,20),(.7,30),(1,24));FRNT=((0,4),(.4,9),(1,7))
def F_(gid,name,a,y=1.385,**k):return flap(gid,name,*AX[name],a,y,**k)
def midb(a,y):return V(math.sin(a)*.178,y,math.cos(a)*.150-.014)
def H_(gid,name,a,y,**k):return flap(gid,name,*AX[name],a,y,base=midb,rmin=.22,**k)   # 허리 자락 밑에서 나오는 짧고 선명한 조각
# 불꽃천: 아래 겹(어둡고 길다) → 위 겹
UNDR=((0,1),(.18,7),(.40,24),(.70,33),(1,24))
H_('fl0','flE',-116,1.15,off=.004,sc=1.86,fl=UNDR,drift=.22,seed=1,tint=.90);H_('fl1','flE',112,1.15,off=.004,sc=1.81,mir=-1,fl=UNDR,drift=.22,seed=2,tint=.90)
F_('fl2','flD',168,off=.004,sc=1.24,fl=BACK,seed=3,tint=.84);H_('fl3','flE',-162,1.17,off=.006,sc=1.82,mir=-1,fl=UNDR,drift=.05,seed=4,tint=.84)
SID2=((0,4),(.22,15),(.55,34),(1,26))
F_('fl4','flB',-74,off=.012,sc=1.14,fl=SID2,drift=.30,seed=5,tint=.94);F_('fl5','flB',78,off=.012,sc=1.1,mir=-1,fl=SID2,drift=.30,seed=6,tint=.94)
H_('fl6','flK',-38,1.14,off=.010,sc=1.85,fl=SIDE,drift=.18,n=3,seed=7,tint=.92);F_('fl7','flC',46,off=.028,sc=1.36,mir=-1,fl=SIDE,drift=.18,seed=8)
F_('fl8','flC',-98,off=.022,sc=1.36,fl=SID2,drift=.22,seed=9);H_('fl9','flP',150,1.19,off=.008,sc=2.10,mir=-1,fl=UNDR,drift=.1,n=3,seed=10,tint=.84)
F_('fl10','flF',13,off=.006,sc=1.06,fl=FRNT,n=3,seed=11,tint=.86);F_('fl11','flF',-15,off=.004,sc=1.0,mir=-1,fl=FRNT,n=3,seed=12,tint=.80)
F_('fl12','flB',-128,off=.012,sc=1.18,fl=TAIL,drift=.36,seed=13,tint=.90);F_('fl13','flC',-150,off=.020,sc=1.40,fl=TAIL,drift=.36,seed=14,tint=.84);F_('fl14','flB',138,off=.012,sc=1.06,mir=-1,fl=TAIL,drift=.36,seed=15,tint=.86)
# 갑옷 자락: 불꽃천 위
CS=((0,8),(.35,17),(1,14));CB=((0,10),(.22,24),(.6,34),(1,26))
F_('cf0','ctG',-146,1.415,off=.052,sc=1.26,fl=CB,drift=.30,n=3,seed=1);F_('cf1','ctG',148,1.415,off=.052,sc=1.24,mir=-1,fl=CB,drift=.30,n=3,seed=2)
CO=((0,11),(.28,23),(.7,26),(1,20))
F_('cf2','ctR',-112,1.42,off=.058,sc=1.12,fl=CO,drift=.28,n=3,seed=3);F_('cf3','ctR',110,1.42,off=.058,sc=1.10,mir=-1,fl=CO,drift=.28,n=3,seed=4)
F_('cf4','ctR',-46,1.42,off=.040,sc=1.17,fl=CS,drift=.08,n=3,seed=5);F_('cf5','ctR',45,1.42,off=.040,sc=1.13,mir=-1,fl=CS,drift=.08,n=3,seed=6)
F_('cf6','ctG',-80,1.425,off=.064,sc=1.10,fl=CO,drift=.30,n=4,seed=7,tint=.86);F_('cf7','ctG',76,1.425,off=.064,sc=1.06,mir=-1,fl=CO,drift=.22,n=3,seed=8,tint=.90)
F_('cf8','ctR',-170,1.425,off=.064,sc=.98,fl=CB,drift=.22,n=3,seed=9);F_('cf11','ctR',168,1.425,off=.072,sc=.95,mir=-1,fl=CB,drift=.22,n=3,seed=12)
F_('cf9','ctF',-13,1.42,off=.030,sc=1.32,fl=FRNT,n=3,seed=10);F_('cf10','ctF',13,1.42,off=.034,sc=1.28,mir=-1,fl=FRNT,n=3,seed=11)
# 어깨 덮개
CPM=[(476,266,-95,.20),(505,285,-58,.22),(561,331,-4,.52),(520,331,-34,.55),(500,342,-47,.62),(448,285,-115,.40),(430,299,-128,.54),(414,346,-122,.74),(396,366,-127,.86),(377,394,-132,.98),(430,399,-100,1.02),(453,383,-82,.94),(492,361,-57,.76)]
def neckb(a,y):return V(math.sin(a)*.125,y,math.cos(a)*.115-.02)
def G_(gid,name,a,y,fl,**k):return flap(gid,name,*AX[name],a,y,fl=fl,base=neckb,parent='chest2',rmin=.24,ro=.30,**k)
BK=((0,52),(.18,40),(.36,14),(.6,3),(1,2));SD=((0,64),(.22,56),(.40,30),(.62,8),(1,4))
G_('cb0','ctR',-163,1.845,BK,sc=.88,off=.004,n=2,seed=21,tint=.82);G_('cb1','ctR',160,1.845,BK,sc=.86,off=.004,mir=-1,n=2,seed=22,tint=.82)
G_('cb5','ctR',-178,1.845,BK,sc=.92,off=-.004,n=2,seed=26,tint=.74)
G_('cb2','ctR',-136,1.85,BK,sc=.76,off=.018,n=2,seed=23);G_('cb3','ctR',137,1.85,BK,sc=.75,off=.018,mir=-1,n=2,seed=24)
G_('cb4','ctF',-172,1.86,BK,sc=1.36,off=.030,n=2,seed=25);G_('cb6','ctF',171,1.86,BK,sc=1.32,off=.036,mir=-1,n=2,seed=27)
for q in (-1,1):lay('cpR',mantN,wcape,None,0,0,.47,sc=1.,off=.024,lift=.05,mir=-q,seed=2,maps=CPM)
def relax(P,F,W,tags,how):
    """큰 천과 깃면의 뼈 무게를 이웃끼리 고르게 퍼뜨린다: 뼈 경계 한 칸에 몰리던 늘어남이 여러 칸으로 나뉜다. 겹친 이음 꼭짓점은 같은 값"""
    for t,a,b in tags:
        n=how.get(t,0)
        if not n:continue
        f=F[(F[:,0]>=a)&(F[:,0]<b)]-a
        if not len(f):continue
        bn=sorted({k for w in W[a:b] for k in w})
        if len(bn)<2:continue
        ix={k:i for i,k in enumerate(bn)};A=np.zeros((b-a,len(bn)))
        for i,w in enumerate(W[a:b]):
            q=sum(w.values())
            for k,v in w.items():A[i,ix[k]]=v/q
        key=np.unique(np.round(P[a:b]/2e-4).astype(np.int64),axis=0,return_inverse=True)[1].ravel();m=key.max()+1
        e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);e=key[np.vstack([e,e[:,::-1]])];e=np.unique(e[e[:,0]!=e[:,1]],axis=0)
        B=np.zeros((m,len(bn)));c=np.zeros(m);np.add.at(B,key,A);np.add.at(c,key,1);B/=c[:,None];d=np.zeros(m);np.add.at(d,e[:,0],1);d=np.maximum(d,1)
        for _ in range(n):
            S=np.zeros_like(B);np.add.at(S,e[:,0],B[e[:,1]]);B=.45*B+.55*S/d[:,None]
        A=B[key]
        if A.shape[1]>4:
            lim=np.sort(A,1)[:,-4][:,None];A=np.where(A>=lim,A,0)
        A/=A.sum(1,keepdims=True)
        for i in range(b-a):W[a+i]={bn[j]:float(A[i,j]) for j in np.nonzero(A[i]>1e-3)[0]}
if __name__=='__main__':
    import time;t0=time.time();NODIRT='--fast' in sys.argv
    if not NODIRT:declutter(M)
    P,N,U,T,W,F=M.arrays();relax(P,F,W,M.tag,{'wsheet':7,'coatback':4,'mantle':4,'sheet':2,'hoodin':2,'coat':2,'lag':1});print('verts',len(P),'tris',len(F),'bones',len(R.order),'atlas rows',at.used)
    ao=shade_bake(P,N,F,far=.40) if not NODIRT else np.ones(len(P));print('ao',round(time.time()-t0,1),np.percentile(ao,[5,50,95]).round(2))
    np.savez(OUT+'/mesh.npz',P=P,N=N,U=U,F=F,T=T);json.dump(M.tag,open(OUT+'/tags.json','w'));import pickle;pickle.dump(W,open(OUT+'/w.pkl','wb'))
    # 색: rgb = 물감 톤 × 그늘, a = 윤기. 원화 붓질이 이미 명암을 품은 큰 조각에는 그늘을 옅게 얹는다
    k=.46+.54*np.clip(ao*1.15,0,1)**.9;o=0
    for t_,a_,b_ in M.tag:
        if t_=='wsheet':k[a_:b_]=.97
        elif t_=='sheet':k[a_:b_]=1-(1-k[a_:b_])*.30
        elif t_=='feather':k[a_:b_]=.95
        elif t_ in('fluff','wingarm'):k[a_:b_]=np.maximum(k[a_:b_],.74)
        elif t_ in('arm','cuff','leg','thigh','cuffA','cuffL','greave'):k[a_:b_]=np.maximum(k[a_:b_],.66)
        elif t_ in('lame','tail','mantle','chest','leg'):k[a_:b_]=1-(1-k[a_:b_])*.72
    # 날개 밑 그늘: 등 쪽에서 본 팔과 어깨 덮개는 날개에 덮여 어둡다
    for t_,a_,b_ in M.tag:
        if t_ in('arm','cuff','cuffA','sheet','lame','mantle'):
            p_,n__=P[a_:b_],N[a_:b_];k[a_:b_]*=1-.46*np.array([smooth(x) for x in np.clip((-n__[:,2]-.05)/.6,0,1)*(p_[:,1]>1.15)*np.clip((np.abs(p_[:,0])-.13)/.06,0,1)*(p_[:,2]<.06)])
        if t_=='arm':k[a_:b_]*=np.where(P[a_:b_,1]>1.66,.42,1.)   # 어깨 덮개 밑으로 들어간 윗팔 끝
        elif t_=='scarf':k[a_:b_]*=np.interp(P[a_:b_,2],[-.09,.02],[.66,1.])
        if t_ in('sheet','mantle'):k[a_:b_]*=1-.34*np.array([smooth(x) for x in np.clip((P[a_:b_,1]-1.60)/.16,0,1)*np.clip((np.abs(P[a_:b_,0])-.10)/.10,0,1)])
    # 게임 안 밝기를 2D 그림과 부위별로 맞춘다(결투장에서 잰 값: 몸통·다리가 2D 보다 10~25% 어두웠다)
    LIFT=dict(wsheet=1.09,sheet=1.0,coatback=.96,chest=1.05,mantle=1.16,torso=.98,arm=.92,cuff=.98,cuffA=1.0,palm=.92,palmL=.62,clawL=.74,vine=.92,blade=1.12,guard=1.1,belt=1.10,scarf=1.16,hood=1.40,rim=1.75,thigh=.88,leg=1.18,cuffL=1.16,greave=.96,boot=1.14,wrap=1.10)
    for t_,a_,b_ in M.tag:
        if t_ in LIFT:k[a_:b_]*=LIFT[t_]
        if t_ in('boot','leg'):k[a_:b_]*=np.interp(P[a_:b_,1],[.13,.17,.24,.30],[1.,.55,.55,1.])   # 발목 끈 사이로 비치던 밝은 맨살색
    for ti in M.TI:n=len(ti);ti[:,:3]=np.clip(ti[:,:3]*.70*k[o:o+n,None],0,1);o+=n
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1)
    pickle.dump(R,open(OUT+'/rig.pkl','wb'))
    import hashlib;key=hashlib.md5(open(HERE+'/knight_mo.py','rb').read()+open(HERE+'/mo.py','rb').read()+pickle.dumps({n:(R.J[n].round(6).tolist(),R.T[n].round(6).tolist(),R.P[n]) for n in R.order})).hexdigest()
    try:kk,clips,X=pickle.load(open(OUT+'/motion.pkl','rb'));assert kk==key;print('동작은 전과 같아 다시 굽지 않음')
    except Exception:
        import knight_mo;clips,X=knight_mo.author(R);pickle.dump((key,clips,X),open(OUT+'/motion.pkl','wb'))
    def ub(n,m=.02):(u0,v0),(u1,v1)=at.uv(n,m,.01),at.uv(n,1-m,.99);return [round(float(x),5) for x in (u0,v0,u1,v1)]
    X['blade']=dict(b='sword',face=0.,p=[0,0,.09],q=[0,0,1.285],window=.075,head=[2.75,2.66,2.58],tail=[1.05,.98,1.16],strands=[dict(uv=ub('fR3'),v=[.74,.90],len=.62,a=.42),dict(uv=ub('fE'),v=[.88,1.02],len=1.,a=1.)])   # 심사 1차: 자취는 칼끝에 얇게, 닿는 순간 앞뒤로만
    h1,h2,hc=[round(X['clips'][n]['hit'],3) for n in ('atk1','atk2','cast')]
    X['paint']=dict(far=.66,spec=.62)
    X['turn']=dict(b=[['spine',.25],['chest',.3],['chest2',.3],['head',.85]],max=.40,atk=.35,root=.42,rootAtk=.45,rootWalk=.14)
    X['shed']={'cast':[[hc-.02,6,['pf0tL','pf2tL','pf0tR','pf2tR'],1,1.1]],'hit':[[.02,2,['wbL','wbR'],-1,.9]],'death':[[.05,2,['wbL','wbR'],-1,.8],[1.02,4,['wcL','wcR','pf2tL','pf2tR'],0,.8]]}   # 깃은 크게, 적게: 작은 깃은 게임 크기에서 검은 고리로만 보인다
    X['feathers']=[ub(n)+[round(at.box[n][2]/at.box[n][3]*k_,3)] for n,k_ in (('fA',1),('fC',1),('fD',1),('fG',1.1),('fH',1),('fR1',1.1))]
    print(glb(OUT+'/knight.glb',R,M,b.getvalue(),clips,X),round(time.time()-t0,1))