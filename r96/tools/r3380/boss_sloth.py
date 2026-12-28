"""나태(R3381): 무거운 더미를 진 청년. 서기·걷기는 사람 기록으로 새로 굽고, 공격과 큰 동작은 안무를 두고 몸 겹을 얹는다"""
import sys;sys.path[:0]=['/tmp/e1','/tmp/bkA'];from relay import *
K=Glb('/tmp/e1/ex/sloth.json');F=Fig2(K,yaw=(24.,28.,30.));O=Out(K);import relay;relay.FLAT.add('load');only=sys.argv[1:]
want=lambda n:not only or any(n.startswith(o) for o in only)
DN=dict(armR=(-.36,-.92,.06),foreR=(-.16,-.95,.28),handR=(-.12,-.93,.35),armL=(.36,-.92,.10),foreL=(.14,-.94,.32),handL=(.10,-.92,.38))   # 힘없이 늘어뜨린 두 팔
_ID=Mix(Loop('113_21',136,134,12,face=0,walk=False),Loop('140_06',166,66,8,face=0,walk=False),.42)
IDLE=Stand(_ID,keep=.2,up=-.008,feet=(.13,.05),amp=1.5,add=dict(pel=(0,3,0),che=(0,9,0),hea=(0,12,3)),d=DN,dk=.85)
_W=Gait(Loop('105_14',206,45,10),pel=8.,che=9.,sway=.06,roll=4.,heel=.03,bob=.012)
STR=1.34   # 보폭: 게임이 옮기는 빠르기에 맞춰 넓게 딛고 천천히 걷는다
class Walk:
    """짐에 눌린 걸음: 윗몸을 숙이고 무릎을 굽힌 채 팔은 축 늘어져 조금만 흔들린다"""
    v=_W.v;n=_W.n
    def at(s,u):
        p=dict(_W.at(u));p['hip']=p['hip']+np.array([0,-.11,0]);p['anR']=p['anR']*[1,1,STR];p['anL']=p['anL']*[1,1,STR];p['che']=Ry(0)@Rx(13)@p['che'];p['pel']=Rx(6)@p['pel'];p['hea']=Rx(10)@p['hea'];w=math.sin(2*math.pi*u)
        p['d']={n:nz(q*.42+nz(np.array(DN[n]))*.58) for n,q in p['d'].items()};return p
WK=Walk();TI,TW=6.,1.5;sway=lambda a,n,ph,t,T:a*math.sin(2*math.pi*(n*t/T)+ph)
def ld_idle(v,t):return dict(_add=dict(load=sway(1.6,1,-.7,t,TI),loadT=sway(1.4,1,-1.3,t,TI)))
def ld_walk(v,t):   # 더미는 디딜 때마다 한 박자 늦게 쏠렸다가 내려앉는다
    s=1 if v!='B' else -1
    return dict(_add=dict(load=(sway(3.2,2,.9,t,TW) if v=='S' else s*sway(4.5,1,.6,t,TW),0,sway(.022,2,-.8,t,TW)),loadT=(sway(3.4,2,.2,t,TW) if v=='S' else s*sway(4.,1,0.,t,TW),0,0)))
for v in 'SFB':
    if want('idle'):fresh(K,F,O,'idle',v,TI,lambda t:IDLE.at(t/TI),ld_idle)
    if want('walk'):fresh(K,F,O,'walk',v,TW,lambda t:WK.at(t/TW),ld_walk,speed=round(STR*_W.v*_W.n/TW*F.leg*math.sin(math.radians(F.FACE['S'])),3))
def stand(v):
    W,P=F.pose(v,IDLE.at(0),{});q=ld_idle(v,0.)['_add'];W,P=hang(K,W,P,K.fk('idle'+v,0.)[:2],q);behind(K,v,W,P);return W,P
# ---- 공격과 큰 동작: 안무는 그대로, 몸 겹
L1=Layer(K,F,lag=dict(hips=.115,spine=.095,chest=.078,neck=.05,head=.02),load=dict(load=.025,loadT=.05))
L=Layer(K,F,load=dict(load=.045,loadT=.075,bag=-.0));cv=curve
AY={c:autoyaw(K,c+'S',amp=15.) for c in('hit','death','greet','form1','form2','kneel','cast')}
YA={'atk1':cv([(0,0),(.30,10),(.50,17),(.62,19),(.73,-8),(.85,-17),(1.08,-15),(1.40,-8),(1.68,4),(1.9,0)]),   # 더미를 오른어깨 뒤로 감았다가 왼어깨 앞으로 넘겨 친다
 'atk2':cv([(0,0),(.26,10),(.48,24),(.62,28),(.73,0),(.86,-24),(1.10,-28),(1.36,-16),(1.70,3),(2.,0)]),
 'cast':cv([(0,0),(.30,8),(.60,13),(.88,14),(.98,-8),(1.12,-13),(1.5,-6),(1.9,3),(2.3,0)]),
 'hit':cv([(0,0),(.07,-15),(.16,-17),(.32,-5),(.46,3),(.62,0)])}
SH={'atk1':cv([(0,0),(.52,-.07),(.70,-.08),(.86,.09),(1.10,.10),(1.5,.02),(1.9,0)]),'atk2':cv([(0,0),(.5,-.07),(.70,-.08),(.86,.08),(1.12,.10),(1.5,.02),(2.,0)]),'hit':cv([(0,0),(.08,-.09),(.2,-.075),(.62,0)])}
TI2={'atk1':cv([(0,0),(.30,5),(.60,9),(.74,-3),(.86,-9),(1.15,-8),(1.5,0),(1.9,0)]),'atk2':cv([(0,0),(.30,-6),(.60,-10),(.74,-2),(.88,9),(1.15,8),(1.5,1),(2.,0)])}
def step2(t,x,s):   # 앞뒤에서 볼 때: 당길 때 뒷발에 싣고 칠 때 한 발을 내디딘다(화면 아래쪽 = 보는 사람 쪽)
    k=ease(t,.66,.80)*(1-ease(t,1.32,1.62));up=math.sin(math.pi*min(1.,max(0.,(t-.66)/.14)))*.05+math.sin(math.pi*min(1.,max(0.,(t-1.32)/.30)))*.05
    return np.array([-.02*k,-.075*k*s+up]) if x=='L' else np.array([.0,.03*k*s])
for c in('atk1','atk2','cast','hit','death'):
    for v in 'SFB':
        if not want(c):continue
        y=YA.get(c) or AY[c];sh=SH.get(c);sx=dict(S=1.,F=0.,B=0.)[v]
        T,fn=(L1 if c+v=='atk1S' else L).make(c+v,yaw=y,arm=.05 if c+v=='atk1S' else .026,shift=(lambda t,sh=sh,sx=sx,g=(TI2[c] if c in TI2 else None),v=v:(sh(t)*sx+(-.0095*g(t)*(1 if v=='F' else -1) if g and sx<1 else 0.),0.)) if sh else None,**(dict(tilt=cv([(0,0),(.07,9),(.15,10),(.30,3),(.45,-2),(.62,0)])) if c+v=='hitS' else dict(tilt=(lambda t,g=TI2[c],v=v:g(t)*(1 if v=='F' else -1)),rise=.38,feet=(lambda t,x,v=v:step2(t,x,1 if v=='F' else -1))) if v!='S' and c in TI2 else {}),armt=cv([(0,0),(.5,.5),(.60,.655),(.76,.765),(.86,.86),(1.9,1.9)]) if c+v=='atk1S' else None);O.put(c+v,T,dock(K,c+v,T,fn,lambda:stand(v),c!='death',head=.05 if c=='hit' else None),K.S.C[c+v][4])
for c in('greet','form1','form2','kneel'):
    if want(c):T,fn=L.make(c+'S',yaw=AY[c],k=.5 if c=='greet' else 1.);O.put(c+'S',T,dock(K,c+'S',T,fn,lambda:stand('S')),K.S.C[c+'S'][4])
O.save('/tmp/e1/out_sloth.json');print(len(O.clips),O.meta.get('walkS',{}).get('speed'))
