"""R2025 육망성의 흑마술 실험체(R2782 현대판) — 호텔 지하 제단에서 끌려온 현대의 실험 피해자. 앞 +Z, 오른쪽 -X.
몸과 동작, 등의 척추 장치와 관은 옛 판 그대로 두고, 상투와 도포 자락을 걷어 냈다: 요즘 머리, 민무늬 병원 바지, 가슴에 육각으로 붙은 전극 여섯과 선, 관자놀이의 전극.
몸에 별 무늬를 그리지 않고 바지에 줄무늬를 넣지 않는다(실제 역사의 수용소 피해자를 떠올리게 하므로). 육망성은 이야기대로 바닥의 것이다."""
import base25;from base25 import *
from fab import fab
from art18 import shell,disc
OUT={'bun','ribbon','tail','skirt','skirtin','sash','strap','med','hem','pack','ring','hose'}   # 등의 상자와 굵은 관은 배낭으로 보였다(심사)
M.parts=[q for q in M.parts if q['tag'] not in OUT and not (q['P'][...,2].mean()<-.17 and abs(q['P'][...,0].mean())<.05 and 1.<q['P'][...,1].mean()<1.42) and not (q['tag']=='btn' and q['P'][...,2].mean()>.06 and q['P'][...,1].mean()<1.40 and abs(q['P'][...,0].mean())<.24 and q['P'][...,1].mean()>1.02) and not (q['tag']=='btn' and q['P'][...,2].mean()<-.06 and q['P'][...,1].mean()>.95) and not (q['tag']=='rim' and q['P'][...,1].mean()>1.60)]
dye=lambda t,p:[q.__setitem__('paint',p) for q in M.parts if q['tag']==t]
TH=lambda P:(lambda t:WT(cat(np.array(P),np.array([t*(len(P)-1)]))[0],0,0))
def wire(P,r,p,W=None,tag='cable',nv=14,nu=6,tip=None):
    P=[np.asarray(a,float) for a in P];tb(M,P,[r]*len(P),W or TH(P),F,'arm',(210,220),(200,280),nu=nu,nv=nv,tag=tag,tip=tip,dens=1.6);M.parts[-1]['paint']=p
RUB,STEEL,LEAD,PAD=fab((40,38,42),1.1,fold=.05),fab((138,140,146),1.,fold=.06,weave=.03),fab((122,44,40),1.1,fold=.05),fab((176,170,158),1.,fold=.05,weave=.02)
dye('hair',fab((50,46,48),1.1,fold=.10,weave=.20)) if 0 else None
# ---------- 가슴의 전극 ----------
C0,RH=1.245,.118
def skin(x,y,o=.004):
    lo,hi=0.,88.;y=float(y)
    for _ in range(24):
        m=(lo+hi)/2;lo,hi=(m,hi) if abs(sf(m,y,0)[0])<abs(x) else (lo,m)
    return sf(math.copysign(lo,x),y,o)
def tape(P,n,hw,th,p,tag,W=None,nv=16,dens=1.8,wob=0.,seed=0):
    """겉면을 따라가는 납작한 띠: P 가운데 줄, n 겉쪽, hw 반폭"""
    q=np.linspace(0,len(P)-1,nv);C=cat(np.array(P),q);o=nz(cat(np.array(n),q));T_=nz(np.gradient(C,axis=0));x=nz(np.cross(T_,o));r=np.random.RandomState(seed);w=np.interp(np.linspace(0,1,nv),np.linspace(0,1,len(hw)),hw)*(1+wob*r.uniform(-1,1,nv))
    Q=np.stack([C+x*(w*u)[:,None]+o*h for u,h in ((-1,-.004),(-.8,th),(0,th*1.15),(.8,th),(1,-.004))],1);M.add(Q,W or (lambda p,i,j:WT(p,0,0)),p,np.repeat(o[:,None],5,1),False,dens,tag)
VX=[(RH*math.sin(k*TAU/6),C0+RH*1.08*math.cos(k*TAU/6)) for k in range(6)];axn=lambda p:nz((p-V(0,0,at(TZ,float(p[1]))))*V(.75,0,1))
# ---------- 여섯 꼭짓점의 전극과 등으로 넘어가는 선 ----------
def pad(p,n,W,r=.027,up=Y):
    disc(M,p-n*.002,n,up,(r,r),[(0,.010),(.62,.010),(1.,.0)],W,F,'arm',(205,250),(4,4),nu=14,tag='pad',dens=2.);M.parts[-1]['paint']=PAD;disc(M,p+n*.008,n,up,(r*.46,r*.46),[(0,.016),(.7,.014),(1.,.0)],W,F,'arm',(205,250),(4,4),nu=10,tag='stud',dens=2.);M.parts[-1]['paint']=STEEL
for k,(x,y) in enumerate(VX):
    p=skin(x*1.10+(0 if abs(x)>.01 else 0),C0+(y-C0)*1.10,.004);n=axn(p);pad(p,n,WT(p,0,0));m=1 if (x>.01 or k==0) else -1
    if k in (0,3):Q=[p+n*.016,p+n*.030+V(m*.035,.004,0),sf(m*46,y+(.10 if k==0 else -.035),.020),sf(m*84,y+(.10 if k==0 else -.03),.026),sf(m*128,y+(.04 if k==0 else 0),.030),sf(m*166,min(y,1.36),.030)]
    else:Q=[p+n*.016,p+n*.026+V(m*.020,.0,0),sf(m*66,y+.015,.018),sf(m*98,y+.020,.024),sf(m*138,y+.01,.030),sf(m*166,y,.030)]
    wire(Q,.0082,RUB,nv=18)
for k in range(6):
    a,b=VX[k],VX[(k+1)%6];P=[skin(a[0]*1.1*(1-t)+b[0]*1.1*t,C0+((a[1]-C0)*(1-t)+(b[1]-C0)*t)*1.1-.012*math.sin(math.pi*t),.011) for t in np.linspace(.12,.88,7)];wire(P,.0062,LEAD,nv=9)
# ---------- 등뼈를 따라 박힌 쇠마디: 맨등이 보이게 좁게 ----------
VY=np.linspace(1.405,1.055,8);IRON=fab((112,112,120),1.05,fold=.10,weave=.05,dirt=.3)
for i,y in enumerate(VY):
    c=sf(180,y,.0);w=.040-.0016*i;n=nz(c*V(0,0,1));W=WT(c,0,0)
    limb(M,[c+Y*.021+n*.004,c+Y*.014+n*.014,c+n*.018,c-Y*.014+n*.014,c-Y*.021+n*.004],{'F':(F,'arm',[(210,220,4),(210,240,4)])},W,front=Z,nu=12,nv=8,wide=[w*.5,w,w*1.05,w,w*.5],deep=[.008,.016,.022,.016,.008],tag='vert',cap=(.004,.004),dens=2.2,sq=.7);M.parts[-1]['paint']=IRON
    tb(M,[c+n*.028-Y*.004,c+n*.076-Y*.014,c+n*.128-Y*.044],[.0150,.0110,.0035],W,F,'arm',(210,220),(205,250),nu=8,nv=6,tag='spur',tip=.7);M.parts[-1]['paint']=STEEL
    if i in (1,3,5):   # 갈비를 따라 굽은 가는 쇠살과 살에 박힌 자리
        for m in (1,-1):
            Q=[sf(m*a,y-.030*(1-(a-104)/76.),.012) for a in (176,162,146,128,110)];wire(Q,.0070,IRON,nv=14,tag='rib',tip=.8);e=sf(m*110,y-.028,.004);disc(M,e,nz(e*V(1,0,1)),Y,(.016,.016),[(0,.010),(.6,.009),(1.,.0)],WT(e,0,0),F,'arm',(205,250),(4,4),nu=10,tag='stud',dens=2.);M.parts[-1]['paint']=STEEL
# ---------- 관자놀이와 이마의 전극 ----------
for m in (1,-1):
    e=V(m*.083,1.600,HZ+.030);n=nz(V(m*1.,.10,.42));pad(e,n,H1,r=.021)
    wire([e+n*.014,e+n*.034+V(0,-.010,-.020),V(m*.104,1.540,HZ-.055),V(m*.090,1.470,HZ-.110),V(m*.060,1.420,-.130),sf(m*170,1.385,.034)],.0082,RUB,W=lambda t:ramp(t,[(.45,'head'),(.85,'chest')]),nv=16)
# ---------- 배를 조인 구속 벨트 하나 ----------
def belt(y,hw,p,tag,o=.012,th=.010,tilt=.0):
    P=[sf(a,y+tilt*math.cos(math.radians(a)),o) for a in np.linspace(-180,180,33)];tape(P,[nz(V(math.sin(math.radians(a))*1.1,0,math.cos(math.radians(a)))) for a in np.linspace(-180,180,33)],[hw,hw],th,p,tag,nv=33,dens=1.5)
belt(1.030,.024,fab((92,84,72),1.05,fold=.10,weave=.10),'belt');bx=sf(0,1.030,.026)
tb(M,[bx+V(-.034,-.024,0),bx+V(-.034,.024,0),bx+V(.034,.024,0),bx+V(.034,-.024,0),bx+V(-.034,-.024,0)],[.0075]*5,WT(bx,0,0),F,'arm',(210,220),(205,250),nu=6,nv=21,tag='buckle',tip=None);M.parts[-1]['paint']=STEEL
dye('cuff',fab((104,94,80),1.05,fold=.12,weave=.08));dye('btn',STEEL);dye('hose',RUB)
# ---------- 환자복 바지: 세로 줄무늬, 고무줄 허리와 끈 ----------
CLO=(99,115,111);ward=lambda c:fab(c,1.05,fold=.13,weave=.05,dirt=.34);dye('pants',ward(CLO));[M.add(q['P'][-4:]-q['N'][-4:]*.012,(lambda s:lambda p,i,j:{'si'+s:1.})('R' if q['P'][...,0].mean()<0 else 'L'),Paint('leg1',gain=.2,ao=.4),-q['N'][-4:],True,.4,'pantsin') for q in list(M.parts) if q['tag']=='pants']
i0=len(M.parts)
limb(M,[V(0,1.015,0),V(0,.985,0),V(0,.935,-.002),V(0,.880,-.004),V(0,.845,-.004)],{'F':(F,'cloth',[(257,300,30),(257,346,40)])},WK,nu=30,nv=10,wide=[.150,.156,.182,.196,.188],deep=[.110,.114,.134,.148,.142],tag='seat',dens=1.6,sq=.95);dye('seat',ward(CLO))
belt(1.000,.017,fab((96,112,108),1.,fold=.05,hem=1.),'band',o=.020,th=.014)
for m,L in ((1,.20),(-1,.16)):wire([V(m*.008,.992,.142),V(m*.020,.965,.156),V(m*.026,.965-L*.5,.170),V(m*.032,.965-L,.172)],.0072,PAD,W=lambda t:{'hips':1.},tag='string',nv=8,tip=.8)
if __name__=='__main__':print(M.tris(),len(M.parts))
