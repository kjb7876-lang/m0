"""7대죄 나머지 보스(R3382~R3386). python3 boss_gen.py 이름 [동작…]
 서기·걷기 = 사람 기록에서 다리와 몸통, 팔과 든 물건은 그 인물의 원래 자세(가슴에 견준 값)를 그대로 / 공격과 큰 동작 = 안무는 그대로 두고 몸 겹"""
import sys;sys.path[:0]=['/tmp/e1','/tmp/bkA'];from relay import *
import relay
cv=curve;name=sys.argv[1];only=sys.argv[2:]
STAND=lambda:Mix(Loop('113_21',136,134,12,face=0,walk=False),Loop('140_06',166,66,8,face=0,walk=False),.42)
C=dict(
 mammon=dict(ex='mammonR',walk=('105_27',206,52,10),gait=dict(pel=9.,che=11.,sway=.04,roll=3.,heel=.05,bob=.012,lift=0.09),TI=5.2,TW=1.12,STR=1.2,lean=0,drop=.0,idle=dict(amp=1.25,add=dict(pel=(0,0,0),che=(0,-2,0),hea=(0,-2,0))),up=.02,grip=1.,hold=.55,yaw=(24.,28.,30.)),
 boy=dict(ex='boyR',walk=('91_14',536,42,10),gait=dict(pel=9.,che=10.,sway=.05,roll=4.,heel=.04,bob=.014,lift=0.095),TI=4.8,TW=1.0,STR=1.4,lean=5,drop=-.03,idle=dict(amp=1.4,add=dict(che=(0,3,0),hea=(0,3,0))),up=.02,grip=1.,hold=.6,yaw=(24.,28.,30.)),
 wrath=dict(ex='wrathR',walk=('104_41',106,51,10),gait=dict(pel=9.,che=10.,sway=.05,roll=4.,heel=.045,bob=.014,lift=0.125),fx=.075,TI=5.,TW=1.04,STR=1.62,lean=5,drop=-.04,idle=dict(amp=1.3,add=dict(che=(0,2,0))),up=.02,grip=0.,hold=.35,yaw=(24.,28.,30.)),
 seoyun=dict(ex='seoyun',walk=('91_30',578,53,10),gait=dict(pel=12.,che=10.,sway=.05,roll=6.,heel=.06,bob=.010,lift=.115),TI=5.6,TW=1.16,STR=.74,lean=0,drop=0.,idle=dict(amp=1.2,add={}),up=.02,grip=1.,hold=.6,yaw=(24.,26.,30.)),
 beel=dict(ex='beel',walk=('105_27',206,52,10),gait=dict(pel=9.,che=10.,sway=.065,roll=5.,heel=.035,bob=.016,lift=.12),TI=5.6,TW=1.46,STR=1.32,lean=4,drop=-.03,idle=dict(amp=1.4,add={}),up=.02,grip=1.,hold=.5,yaw=(24.,28.,30.)),
)[name]
K=Glb(f"/tmp/e1/ex/{C['ex']}.json");F=Fig2(K,yaw=C['yaw']);O=Out(K);want=lambda n:not only or any(n.startswith(o) for o in only)
OP={v:F.hw/F.leg for v in 'SFB'}
IDLE=Stand(STAND(),keep=.12,up=C['up'],feet=(OP['S'],0.),**C['idle']);_W=Gait(Loop(*C['walk']),**C['gait']);TI,TW=C['TI'],C['TW'];person=lambda v,x:x if not K.swl[v] else dict(R='L',L='R')[x]   # 뼈 이름 → 사람의 좌우
# ---- 걷기에서 쓸 원화가 서기와 다르면(베엘제붑) 그 원화의 한 순간을 본으로 삼는다
class Ref(Glb):
    pass
def fig_for(c,v):
    if K.S.C[c+v][3][0][1]==K.vs[v]:return K,F
    k=Glb(f"/tmp/e1/ex/{C['ex']}.json");T0=float(k.S.C[c+v][0][-1]);best=min((abs(k.fk(c+v,t)[1]['ftR'][0]-k.fk(c+v,t)[1]['ftL'][0])+abs(k.fk(c+v,t)[1]['ftR'][1]-k.fk(c+v,t)[1]['ftL'][1]),t) for t in np.arange(0,T0,1/30))[1];W,P,_=k.fk(c+v,float(best));k.W0[v],k.P0[v]=W,P;return k,Fig2(k,yaw=C['yaw'])
# ---- 디딘 발의 본: 옛 걷기에서 발이 엉덩이 밑에 온 디딤 순간의 높이와 각
def foot_ref(k,f,v):
    T0=float(k.S.C['walk'+v][0][-1]);o={}
    for b in 'RL':
        q=[k.fk('walk'+v,float(t)) for t in np.arange(0,T0,1/30)];lo=min(P['ft'+b][1] for _,P,_ in q);W,P,_=min((x for x in q if x[1]['ft'+b][1]<lo+.03),key=lambda x:abs(x[1]['ft'+b][0]-x[1]['hips'][0]));P0,W0=k.P0[v],k.W0[v];hx=P0['hips'][0]+C.get('fx',0.) if v=='S' else P0['ft'+b][0]
        o[person(v,b)]=(np.array([hx-P0['ft'+b][0],lo+.004-P0['ft'+b][1],0.]),roll(W['ft'+b]@W0['ft'+b].T) if v=='S' else 0.)
    return o
def phase():
    """옛 걷기와 새 걷기의 발맞춤: 사람의 오른발이 가장 앞에 나간 때"""
    T0=float(K.S.C['walkS'][0][-1]);ts=np.arange(0,T0,1/60);r='R' if not K.swl['S'] else 'L';l='L' if r=='R' else 'R';f=[K.fk('walkS',float(t))[1] for t in ts];uo=ts[int(np.argmax([P['ft'+r][0]-P['ft'+l][0] for P in f]))]/T0;U=np.arange(120)/120;un=U[int(np.argmax([_W.at(u)['anR'][2]-_W.at(u)['anL'][2] for u in U]))];return uo-un
PH=phase()
class Walk:
    v=_W.v;n=_W.n
    def at(s,u,v,k,f,ref):
        p=dict(_W.at(u));p['hip']=p['hip']+np.array([0,C['drop'],0]);V=f.view(v)
        for x in 'RL':
            d,a=ref[x];p['an'+x]=p['an'+x]*[1,1,C['STR']]+V.T@d/f.leg;p['pi'+x]=p['pi'+x]+a
        L=C['lean'];p['che']=Rx(L)@p['che'];p['pel']=Rx(L*.45)@p['pel'];p['hea']=Rx(L*.6)@p['hea'];return p
WK=Walk()
def arms(k,W,P,old,v,sw=0.,sh=0.):
    """팔과 손은 옛 동작의 가슴에 견준 값. hold = 가슴 기울기를 따라갈 몫. grip=0 이면 두 손으로 쥔 것이 벌어지지 않게 두 어깨가 가슴과 한 덩어리"""
    W0,P0=old[:2];r=roll(W['chest']@W0['chest'].T);R=Rz(r);Q=Rz(r*C['hold'])
    for i,x in enumerate('RL'):
        a='arm'+x;g=P[a] if C['grip'] else P['chest']+R@(P0[a]-P0['chest']);P[a]=g;S=Rz(sw*(1 if i else -1)+sh)@Q
        for n in('arm','fore','hand'):W[n+x]=S@W0[n+x]
        P['fore'+x]=P[a]+S@(P0['fore'+x]-P0[a]);P['hand'+x]=P['fore'+x]+S@(P0['hand'+x]-P0['fore'+x])
    return W,P
sway=lambda a,n,ph,t,T:a*math.sin(2*math.pi*(n*t/T)+ph)
def mk(c,v):
    k,f=fig_for(c,v);T0=float(K.S.C[c+v][0][-1]);T=TI if c=='idle' else TW;ref=foot_ref(k,f,v) if c=='walk' else None;m=rebend(K.S.C[c+v][4],T/T0);off=PH if c=='walk' else 0.;m.pop('cut',None) if not m.get('cut') else 0
    if c=='walk':m['speed']=round(C['STR']*_W.v*_W.n/TW*f.leg*math.sin(math.radians(f.FACE['S'])),3)
    if 'bend' in m and off:   # 자락 휘는 표도 발맞춤을 따라 돌린다
        for a,b in m['bend'].items():
            b=np.array(b,float);t=(b[:,0]-off*T)%T;g=np.linspace(0,T,len(b));i=np.argsort(t);y=np.stack([np.interp(g,np.r_[t[i][-1]-T,t[i],t[i][0]+T],np.r_[b[i,j][-1],b[i,j],b[i,j][0]]) for j in range(1,b.shape[1])],1);m['bend'][a]=[[round(float(u),4),*[round(float(z),3) for z in q]] for u,q in zip(g,y)]
    def one(t):
        u=t/T;p=IDLE.at(u) if c=='idle' else WK.at(u,v,k,f,ref);W,P=f.pose(v,p,{});old=K.fk(c+v,((u+off)%1.)*T0);W,P=arms(k,W,P,old,v,sway(1.2,1,-.9,t,T) if c=='idle' else 0.,0.);return hang(K,W,P,old[:2])
    return T,one,m
for v in 'SFB':
    for c in('idle','walk'):
        if want(c):T,fn,m=mk(c,v);O.put(c+v,T,fn,m)
_st={}
def stand(v):
    if v not in _st:_st[v]=mk('idle',v)[1](0.)
    W,P=_st[v];return dict(W),dict(P)
# ---- 공격과 큰 동작
EX={}
try:exec(open(f'/tmp/e1/x_{name}.py').read())
except FileNotFoundError:pass
L=Layer(K,F,lag=dict(hips=.10,spine=.082,chest=.064,neck=.03,head=.008,arm=-.004,fore=-.02,hand=-.036,**{}) if not EX.get('lag') else EX['lag'])
AY={c:autoyaw(K,c+'S',amp=EX.get('amp',{}).get(c,20. if c[:3]=='atk' else 15.)) for c in('atk1','atk2','cast','hit','death','greet','form1','form2','kneel')};AY.update(EX.get('yaw',{}));SH=EX.get('shift',{})
for c,d in EX.get('early',{}).items():AY[c]=(lambda f,d:lambda t:f(t+d*min(1.,max(0.,t/.15))))(AY[c],d)
if 'hit' not in EX.get('yaw',{}):AY['hit']=cv([(0,0),(.07,-15),(.16,-17),(.32,-5),(.46,3),(.62,0)])
SH.setdefault('atk1',cv([(0,0),(.5,-.05),(.70,-.06),(.86,.06),(1.1,.06),(1.5,.01),(1.8,0)]));SH.setdefault('atk2',cv([(0,0),(.5,-.05),(.70,-.06),(.86,.06),(1.12,.06),(1.5,.01),(2.,0)]));SH.setdefault('hit',cv([(0,0),(.08,-.09),(.2,-.075),(.62,0)]))
for c in('atk1','atk2','cast','hit','death','greet','form1','form2','kneel'):
    for v in ('SFB' if c in('atk1','atk2','cast','hit','death') else 'S'):
        if not want(c):continue
        s=SH.get(c);sx=dict(S=1.,F=0.,B=0.)[v];o=dict(yaw=AY[c],shift=(lambda t,s=s,sx=sx:(s(t)*sx,0.)) if s and sx else None);o.update(EX.get('opt',{}).get(c+v,EX.get('opt',{}).get(c,{})));lay=EX.get('lay',{}).get(c+v,L)
        T,fn=lay.make(c+v,**o);O.put(c+v,T,dock(K,c+v,T,fn,lambda:stand(v),c!='death',head=.05 if c=='hit' else None),K.S.C[c+v][4])
O.save(f'/tmp/e1/out_{name}.json');print(name,len(O.clips),O.meta.get('walkS',{}).get('speed'),K.S.C['walkS'][4].get('speed'),'발맞춤',round(PH,3))
