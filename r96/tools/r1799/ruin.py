"""R1799 중독의 폐허핵 — 2D 원화(r1395/057) 그대로의 입체. 앞 +Z, 그림 오른쪽 +X. 1 m = 원화 200 화소, 바닥 = 원화 470 줄.
떠 있는 무너진 도시: 앞에 검은 구멍을 두른 붉은 분화구, 둘레에 층층이 선 고딕 건물, 아래로 모이는 뿌리, 주위를 도는 부서진 집."""
from lib import *
from swt import SW,F as AF,S as AS,B as AB
rs=np.random.RandomState(1799);R=Rig();M=Model();A_=R.add
f1=lambda t,*k:np.interp(t,np.linspace(0,1,len(k)),k)
py=lambda v:(470-v)/200.
# ================= 뼈대 =================
C0=V(0,.98,.0)
A_('root',V(0,0,0),V(0,.1,0));A_('body',C0,C0+Y*.2,'root')
GA=[-150,-90,-32,32,90,150]                                     # 건물 묶음: 뒤에서 본 둘레를 여섯으로(0 = 뒤)
for i,a in enumerate(GA):d=V(math.sin(math.radians(a)),0,-math.cos(math.radians(a)));A_(f'g{i}',C0+d*.18+Y*-.25,C0+d*.4+Y*.2,'body')
RT=[V(0,.56,-.02),V(0,.38,-.03),V(0,.22,-.03),V(0,.09,-.03)]
for i in range(3):A_(f'rt{i}',RT[i],RT[i+1],'body' if i==0 else f'rt{i-1}')
# 떠다니는 집 (x, y, z, 크기, 기울기)
DB=[(-.60,1.42,.06,.100,28),(-.70,1.12,.16,.092,-12),(.63,1.27,.05,.080,10),(-.44,.42,.20,.110,-38),(.50,.42,.18,.110,42),(.10,1.70,.0,.062,0),(.66,.88,-.12,.070,-8),(-.56,.98,-.36,.085,20),(.30,1.62,-.30,.060,12)]
for i,(x,y,z,s,_) in enumerate(DB):A_(f'd{i}',V(x,y,z),V(x,y+.1,z),'body')
# ================= 물감 =================
RED=np.array([232,58,30],np.float32);STONE=[np.array(c,np.float32) for c in ((110,103,95),(88,84,81),(120,110,99),(77,74,73))]
def stonegrain(H,W,r,k=.24):
    n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),max(.8,W/40));n/=n.std()+1e-6;m=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),max(1.5,W/9));m/=m.std()+1e-6;return np.clip(1+k*n*.9+k*m*1.1,.35,1.7)
def facade(wf,h,col,red,seed,roof=0.,lit=0.):
    """벽 넷을 한 줄로: 층마다 처마 띠, 아치 창, 모서리 빛. 칸(면) 사이는 접힌 자리라 건너뛴다. red = 면마다 분화구 붉은빛"""
    def f(o,H,W,hm,wm,r):
        r=np.random.RandomState(seed);im=np.zeros((H,W,3),np.float32);yy=(np.arange(H)+.5)/H*h;gr=stonegrain(H,W,r)
        for k in range(4):
            a,b=int(round(W*2*k/7)),int(round(W*(2*k+1)/7));a0,b0=max(0,a-int(W/14)),min(W,b+int(W/14)) if k<3 else W;n=max(1,b-a);w=wf[k%2];x=(np.arange(a0,b0)+.5-a)/n*w;x=np.clip(x,0,w);xx,Yy=np.meshgrid(x,yy)
            nx=max(1,int(round(w/.052)));ny=max(1,int(round(h/.098)));cx=w/nx;cy=h/ny;u=(xx/cx)%1-.5;v=(Yy/cy)%1;ix=np.floor(xx/cx).astype(int);iy=np.floor(Yy/cy).astype(int)
            g=np.ones_like(xx)*(1.02-.34*(Yy/h)**1.2)
            hw=.27;top=.30;arch=np.where(v<top+.14,np.sqrt(np.clip(1-((top+.14-v)/.14)**2,0,1)),1.)*hw;win=(np.abs(u)<arch)&(v>top)&(v<.86);fr=(np.abs(u)<arch+.10)&(v>top-.08)&(v<.92)&~win
            g=np.where(fr,g*1.22,g);tb=np.random.RandomState(seed*7+k).rand(ny+2,nx+2);lw=tb[np.clip(iy,0,ny),np.clip(ix,0,nx)];brk=(lw>.80)&(np.abs(u)<.44)&(v>.16)&(v<.98);g=np.where(win|brk,.12,g);st=cv2.GaussianBlur(np.random.RandomState(seed+k).normal(size=xx.shape).astype(np.float32),(0,0),sigmaX=max(1.,xx.shape[1]/22),sigmaY=max(2.,H/4.));st/=st.std()+1e-6;g=g*np.clip(1-.26*np.clip(st,0,2),.4,1)
            band=np.exp(-((v-.06)/.07)**2);g=g*(1+.42*band)*(1-.36*np.exp(-((v-.19)/.05)**2))
            ed=np.minimum(xx,w-xx);g=g*(1+.70*np.exp(-(ed/.008)**2)-.25*np.exp(-((ed-.017)/.007)**2));c=g[...,None]*col
            rd=red[k];c=c*(1-.45*rd)+c*rd*np.array([1.9,.62,.50],np.float32);hot=(win&(lw<lit*(.3+rd)))[...,None];c=np.where(hot,RED*(.75+.5*rd),c);im[:,a0:b0]=c
        return im*gr[...,None]
    return Paint('leg1',fn=f,grain=0,ao=.75,top=.55)
def flatp(col,gain=1.,edge=.5,ao=.7):
    def f(o,H,W,hm,wm,r):
        gr=stonegrain(H,W,r,.2);e=np.minimum((np.arange(H)+.5)/H,1-(np.arange(H)+.5)/H);return np.ones((H,W,3),np.float32)*col*gain*gr[...,None]*(1+edge*np.exp(-(e/.12)**2))[:,None,None]
    return Paint('leg1',fn=f,grain=0,ao=ao,top=.7)
def tile(col,gain=1.):
    def f(o,H,W,hm,wm,r):
        v=(np.arange(H)+.5)/H*hm/.022;k=(.80+.45*((v%1)<.30)-.30*((v%1)>.82))[:,None];x=((np.arange(W)+.5)/W*7);e=np.minimum(x%2,np.abs(1-x%2));k=k*(1+.8*np.exp(-(e/.07)**2))[None];return np.ones((H,W,3),np.float32)*col*gain*(k*stonegrain(H,W,r,.26))[...,None]
    return Paint('leg1',fn=f,grain=0,ao=.7,top=.6)
# ================= 건물 =================
CR=V(0,.985,.20)                                                # 분화구 가운데
def rot(yaw,rx=0,rz=0):
    y,a,b=map(math.radians,(yaw,rx,rz));c,s=math.cos,math.sin
    return np.array([[c(b),-s(b),0],[s(b),c(b),0],[0,0,1]])@np.array([[1,0,0],[0,c(a),-s(a)],[0,s(a),c(a)]])@np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]])
def block(p0,Q,prof,wd,W,paint,tag,dens=1.):
    """네모 회전체: prof [(높이, 배율)], wd (가로,앞뒤) 반폭. 모서리마다 두 줄이라 면이 또렷하다"""
    cs=[(-1,1),(1,1),(1,1),(1,-1),(1,-1),(-1,-1),(-1,-1),(-1,1)];nf=[(0,1)]*2+[(1,0)]*2+[(0,-1)]*2+[(-1,0)]*2;P=np.zeros((len(prof),8,3));O=np.zeros_like(P)
    for i,(y,k) in enumerate(prof):
        for j,((a,b),(m,n)) in enumerate(zip(cs,nf)):P[i,j]=p0+Q@V(a*wd[0]*k,y,b*wd[1]*k);O[i,j]=Q@nz(V(m+.28*a,.12,n+.28*b))
    q=M.add(P,W,paint,O,False,dens,tag,nb=1.)
    M.parts[q]['flip']=True if np.linalg.det(Q)>0 else False
    # 바깥으로 도는지 확인
    f=np.cross(P[-1,1]-P[-1,0],P[-1,0]-(p0+Q@V(-wd[0]*prof[-1][1],prof[0][0],wd[1]*prof[-1][1])));M.parts[q]['flip']=bool(f@(Q@V(0,0,1))<0);return q
def bld(x,y0,z,w,d,h,yaw=0,rx=0,rz=0,roof='pyr',col=0,W=None,lit=.18,seed=None,tag='bld',cor=1.10,dens=1.,redk=1.):
    seed=seed if seed is not None else rs.randint(1e6);Q=rot(yaw,rx,rz);p0=V(x,y0,z);r_=np.random.RandomState(seed);c=STONE[col]*(.88+.2*r_.rand())
    red=[]
    for n in ((0,1),(1,0),(0,-1),(-1,0)):
        nn=Q@V(n[0],0,n[1]);pc=p0+Q@V(n[0]*w/2,h*.5,n[1]*d/2);t=CR-pc;L=np.linalg.norm(t);red.append(redk*float(np.clip(nn@(t/L)*1.2+.15,0,1)*np.clip(1.35-L/.46,0,1)))
    block(p0,Q,[(h,1.),(0,1.)],(w/2,d/2),W,facade((w,d),h,c,red,seed,lit=lit),tag,1.25*dens)
    t=min(w,d);rc=c*np.array([1.18,1.16,1.12]);mr=max(red)*.5;rc=rc*(1-mr*.4)+rc*mr*np.array([1.7,.55,.45])
    block(p0+Q@V(0,h-.004,0),Q,[(.020*t/.12,cor),(0,cor),(-.026*t/.12,1.0)],(w/2,d/2),W,flatp(rc,.88,.22),tag,.8)   # 처마
    if roof=='pyr':block(p0+Q@V(0,h+.02*t/.12,0),Q,[(t*1.25,.03),(t*.35,.62),(0,1.06)],(w/2,d/2),W,tile(rc,.66),tag,.8)
    elif roof=='spire':
        block(p0+Q@V(0,h+.02,0),Q,[(t*1.55,.02),(t*.62,.34),(t*.58,.60),(0,.80)],(w/2,d/2),W,tile(rc,.66),tag,.8)
        for a,b in ((-1,1),(1,1),(1,-1),(-1,-1)):block(p0+Q@V(a*w*.46,h+.01,b*d*.46),Q,[(t*.55,.05),(0,1.)],(t*.085,t*.085),W,flatp(rc,1.1,.3),tag,.6)
    elif roof=='gable':
        block(p0+Q@V(0,h+.015,0),Q@np.array([[1,0,0],[0,1,0],[0,0,1.]]),[(t*.62,.0),(0,1.08)],(w/2,d/2),W,tile(rc,.62),tag,.8);p=M.parts[-1]['P'];p[0]=np.array([p0+Q@V((-1 if a in(0,5,6,7) else 1)*w*.5,h+.015+t*.62,0) for a in range(8)])
    elif roof=='broken':   # 무너진 꼭대기: 벽 조각 둘과 어두운 속
        block(p0+Q@V(0,h+.012,0),Q,[(.004,.88),(0,.9)],(w/2,d/2),W,flatp(rc*.30,1.,.0),tag,.6)
        for a,b,k in ((-.36,-.30,.55),(.34,-.34,.85),(-.38,.34,.30)):block(p0+Q@V(a*w,h+.01,b*d),Q,[(t*k,.7),(0,1.)],(w*.14,d*.14),W,flatp(rc,1.12,.4),tag,.7)
    top=p0+Q@V(0,h+.012,0);return top
def grp(x,z):
    a=math.degrees(math.atan2(x,-z));i=int(np.argmin([abs((a-g+180)%360-180) for g in GA]));return {f'g{i}':1.}
# ================= 속 덩이: 앞이 오목한 어두운 바위 =================
HY=np.array([1.42,1.36,1.22,1.05,.88,.72,.58,.46,.36,.26,.17,.08,.015]);HA=np.array([.05,.26,.40,.46,.46,.42,.345,.25,.165,.100,.055,.026,.003]);HB=np.array([.05,.22,.33,.38,.38,.35,.29,.22,.15,.092,.052,.026,.003])
LX,LYu,LYd=.335,.385,.375                                         # 분화구 테 반지름(가로, 위, 아래)
def bowl(x,y):
    dy=y-CR[1];r=np.sqrt((x/LX)**2+(dy/np.where(dy>0,LYu,LYd))**2);return r
def zlip(y):return .335-.10*np.clip((y-CR[1])/LYu,-1,1)          # 테의 앞뒤: 위가 조금 뒤로
def rtw(y):return ramp(-y,[(-.56,'body'),(-.42,'rt0'),(-.27,'rt1'),(-.12,'rt2')])
nu=36;th=np.linspace(-np.pi,np.pi,nu+1);P=np.zeros((len(HY),nu+1,3));O=np.zeros_like(P);rr=np.random.RandomState(5).rand(len(HY),nu+1);rr[:,-1]=rr[:,0]
for i,y in enumerate(HY):
    k=1-.16*rr[i]*(.3 if y>.5 else 1.);x=np.sin(th)*HA[i]*k;z=np.cos(th)*HB[i]*k-.02;b=bowl(x,y);zc=np.where(b<.97,-.10,.10);z=np.where((np.cos(th)>0)&(b<1.05),np.minimum(z,zc),z);P[i]=np.stack([x,np.full(nu+1,y),z],-1);O[i]=np.stack([np.sin(th),0*th+.1,np.cos(th)],-1)
def hullp(o,H,W,hm,wm,r):
    c=SW['rub'].astype(np.float32);u=((np.arange(W)+.5)/W*6)%2;u=1-np.abs(u-1);v=((np.arange(H)+.5)/H*5)%2;v=1-np.abs(v-1);q=cv2.remap(c,np.tile((u*(c.shape[1]-1))[None],(H,1)).astype(np.float32),np.tile((v*(c.shape[0]-1))[:,None],(1,W)).astype(np.float32),cv2.INTER_LINEAR)*.85+8
    n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=W/110,sigmaY=H/9);n/=n.std()+1e-6;k=(np.exp(-(n/.075)**2)*(cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=W/30,sigmaY=H/9)>0))[...,None]*np.interp(np.linspace(0,1,H),[0,.15,.45,.62],[.2,.9,.8,0])[:,None,None];return q*(1-k)+np.array([215,48,26],np.float32)*k
M.add(P,lambda p,i,j:rtw(HY[i]),Paint('leg1',fn=hullp,grain=0,ao=.6,top=.3),O,True,.75,'hull')
# ================= 분화구: 원화의 금 간 불길을 동그랗게 편다 =================
LV=[(.0,.0,-.02),(.055,.06,.0),(.115,.125,.03),(.150,.160,.052),(.20,.225,.085),(.26,.295,.150),(.305,.345,.225),(.335,.385,.300),(.372,.425,.325)]     # 가로·세로 반지름, z
PXR=[(1,1),(9,10),(20,20),(27,28),(38,42),(48,56),(56,66),(62,74),(70,82)]
nu=40;th=np.linspace(-np.pi,np.pi,nu+1);P=np.zeros((len(LV),nu+1,3));jag=np.random.RandomState(9).rand(nu+1);jag[-1]=jag[0]
for i,(a,b,z) in enumerate(LV):
    k=1+(.13*(jag-.5) if i in (2,3) else .10*(jag-.5)*(i>5));P[i]=np.stack([np.sin(th)*a*k,CR[1]+np.cos(th)*b*k,z-.10*np.cos(th)*(b/.385)*(z>.1)],-1)
P[:,-1]=P[:,0]
def crater(o,H,W,hm,wm,r):
    t=(np.arange(H)+.5)/H*(len(LV)-1);q=np.array(PXR,float);rx,ry=[np.interp(t,np.arange(len(LV)),q[:,k])[:,None] for k in (0,1)];a=((np.arange(W)+.5)/W*2-1)*np.pi;x=265+rx*np.sin(a)[None];y=271-ry*np.cos(a)[None]
    c=cv2.remap(AF.fill.astype(np.float32),x.astype(np.float32),y.astype(np.float32),cv2.INTER_CUBIC);l=c.max(-1);R_=c[...,0]-c[...,2];h=np.clip((R_-60)/110,0,1)[...,None];c=c*(1+.50*h)+h*np.array([26,8,2],np.float32);k=np.interp(t,[0,1.7,2.3,8],[.10,.18,1.,1.])[:,None,None];return np.clip(c*k*1.12,0,255)
M.add(P,{'body':1.},Paint('leg1',fn=crater,grain=0,ao=.12,top=.0),np.tile(V(0,0,1),(len(LV),nu+1,1)),True,1.9,'crater')
# ================= 뿌리 =================
for i in range(11):
    a=2*np.pi*(i+.3*rs.rand())/11;d=V(math.sin(a),0,math.cos(a));r0=.30+.05*rs.rand();y0=.56+.05*rs.rand();e=.07+.07*rs.rand() if i%2 else .03
    c=[d*r0*V(1,1,.85)+Y*y0,d*(r0*.86)+Y*(y0-.13),d*(r0*.60+.03*rs.rand())+Y*(y0-.25),d*(r0*(.44 if i%2 else .24))+Y*(.24 if i%2 else .19),d*(.10 if i%2 else .012)+Y*e];c=[q+V(0,0,-.03) for q in c]
    tube(M,c,[.050,.038,.026,.018,.003],lambda t,c=c:rtw(float(np.interp(t,np.linspace(0,1,5),[q[1] for q in c]))),flatp(np.array([92,84,80],np.float32),1.,.0),nu=5,nv=9,tag='root',dens=.8)
# ================= 건물 자리 =================
# 앞 아래 테라스와 양옆 탑(원화 앞모습 자리)
FR=[# x, 바닥, z, 가로, 앞뒤, 높이, 돌림, 앞기울, 옆기울, 지붕, 돌색
 (-.425,.85,.15,.125,.125,.36,-12,2,4,'spire',0),        # 왼 붉은 벽 탑
 (-.52,.80,.08,.13,.14,.30,-30,0,6,'pyr',1),
 (-.265,.52,.36,.20,.15,.26,-14,-4,3,'broken',0),        # 왼 아래 큰 집
 (-.215,.76,.40,.055,.055,.135,0,0,0,'pyr',2),
 (-.44,.50,.22,.17,.15,.33,-28,-4,8,'gable',1),
 (-.075,.475,.40,.13,.12,.185,0,-6,2,'gable',3),
 (.125,.445,.40,.14,.12,.195,8,-6,-3,'broken',2),
 (.29,.50,.335,.16,.13,.235,20,-4,-6,'pyr',0),
 (.255,.70,.39,.052,.052,.115,0,0,0,'pyr',2),
 (.43,.55,.215,.14,.14,.30,34,-3,-9,'gable',2),
 (.375,.80,.27,.095,.095,.16,20,0,-3,'spire',0),
 (.50,.84,.07,.13,.13,.24,40,0,-8,'pyr',1),
 # 위쪽: 왼쪽 높은 시계탑, 오른쪽 기운 탑, 가운데 부서진 집들
 (-.265,1.285,.05,.165,.165,.315,-14,-2,3,'spire',0),
 (-.075,1.36,.05,.125,.11,.155,8,0,-3,'broken',2),
 (.115,1.35,.02,.095,.095,.17,-6,0,-3,'broken',0),
 (.405,1.20,.05,.125,.12,.36,18,-3,-13,'broken',2),
 (.265,1.29,.08,.085,.085,.125,14,0,-9,'pyr',1),
 (-.41,1.18,.05,.12,.11,.17,-20,0,16,'gable',1)]
for x,y0,z,w,d,h,yw,rx,rz,rf,cl in FR:bld(x,y0,z,w,d,h,yw,rx,rz,rf,cl,grp(x,z) if z<.10 else {'body':1.},lit=.35)
# 뒤와 옆: 원화 뒷모습의 두 층(각은 뒤 = 0, + 는 +X 쪽)
BK=[# 각, 반지름, 바닥, 가로, 앞뒤, 높이, 지붕, 색
 (0,.375,.50,.135,.12,.66,'pyr',0),(-24,.365,.55,.13,.12,.42,'broken',1),(24,.365,.58,.125,.12,.50,'gable',3),(-47,.40,.56,.17,.13,.40,'gable',0),(47,.40,.50,.16,.13,.56,'gable',2),(-70,.43,.60,.13,.12,.50,'pyr',1),(70,.43,.58,.13,.12,.44,'pyr',0),(-93,.45,.55,.13,.13,.42,'gable',2),(93,.45,.56,.13,.13,.46,'spire',1),
 (0,.20,1.20,.13,.12,.36,'pyr',0),(-40,.27,1.10,.16,.15,.46,'spire',0),(38,.27,1.08,.17,.15,.54,'spire',2),(-78,.34,1.02,.11,.11,.36,'pyr',1),(80,.34,1.04,.10,.10,.42,'pyr',3),
 (-22,.34,.90,.11,.09,.36,'broken',1),(20,.345,1.0,.10,.09,.30,'spire',2),(-3,.40,.44,.10,.10,.30,'gable',2),
 (-14,.33,.98,.085,.08,.22,'pyr',3),(16,.33,.96,.085,.08,.26,'pyr',1),(-60,.37,.90,.10,.09,.26,'broken',2),(62,.37,.94,.10,.09,.24,'gable',0)]
for a,r,y0,w,d,h,rf,cl in BK:
    t=math.radians(a);x,z=r*1.02*math.sin(t),-r*.86*math.cos(t)-.01;bld(x,y0,z,w,d,h,180-a,rs.rand()*5-2.5,-6*math.sin(t)+rs.rand()*6-3,rf,cl,grp(x,z),lit=.05,redk=0.)
# 아래로 매달린 층: 밑이 가운데로 모이는 비스듬한 집
for i in range(12):
    a=2*np.pi*(i+.5)/12;x,z=.315*math.sin(a),.265*math.cos(a);h=.20+.06*rs.rand();Q=rot(math.degrees(a),-20,0);p=V(x,.37+.03*rs.rand(),z)-V(math.sin(a),0,math.cos(a))*.045
    bld(p[0],p[1],p[2],.115,.10,h,math.degrees(a),20*math.cos(a),-20*math.sin(a),'broken' if i%2 else 'gable',[1,3][i%2],{'body':.6,'rt0':.4},lit=.0,redk=0.,dens=.8)
# 분화구 테의 부서진 돌: 위쪽은 붉게 달아오름
for i in range(30):
    a=2*np.pi*(i+.5*rs.rand())/30;up=math.cos(a)
    if up<-.55:continue
    s=.040+.028*rs.rand();k=.98+.20*rs.rand();p=V(math.sin(a)*LX*k,CR[1]+math.cos(a)*LYu*k,.27-.10*up+.03*rs.rand());Q=rot(rs.rand()*90,rs.rand()*50-25,rs.rand()*50-25);col=np.array([104,40,32],np.float32) if rs.rand()<.62 else np.array([112,100,92],np.float32)
    block(p-Q@V(0,s*.6,0),Q,[(s*1.3,.05 if i%3==0 else .72),(s*1.1,.85),(0,1.)],(s*(.7+.3*rs.rand()),s*.6),{'body':1.},flatp(col,1.05,.5),'rim',.8)
# 떠다니는 부서진 집
for i,(x,y,z,s,rz) in enumerate(DB):
    Q=rot(20*i,12*(-1)**i,rz);p=V(x,y,z)-Q@V(0,s*.55,0);bld(p[0],p[1],p[2],s*.95,s*.85,s*1.05,20*i,12*(-1)**i,rz,('gable','broken','pyr')[i%3],[2,0,2][i%3],{f'd{i}':1.},lit=.1,tag='debris',redk=.6)
if __name__=='__main__':print(M.tris(),len(M.parts))
