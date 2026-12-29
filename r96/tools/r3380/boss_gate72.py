"""교만의 잔향 제72문(R3387): 다리 없이 떠다니는 겉옷. 서기·걷기까지 몸 겹으로"""
import sys;sys.path[:0]=['/tmp/e1','/tmp/bkA'];from relay import *
K=Glb('/tmp/e1/ex/gate72.json');O=Out(K);only=sys.argv[1:];want=lambda n:not only or any(n.startswith(o) for o in only);cv=curve
class F0:   # 다리가 없어 Fig 대신 어깨 폭만
    FACE=dict(B.FACE);sw=abs(K.P0['F']['armR'][0]-K.P0['F']['armL'][0])/2;hw=.1
F=F0();L=Layer(K,F,lag=dict(hips=.10,spine=.082,chest=.064,neck=.03,head=.008,arm=-.004,fore=-.02,hand=-.036));LL=Layer(K,F,lag=dict(hips=.16,spine=.13,chest=.09,neck=.05,head=0.,arm=-.06,fore=-.12,hand=-.17))
L2=Layer(K,F,lag=dict(hips=.11,spine=.098,chest=.088,neck=.035,head=.008,arm=-.02,fore=-.04,hand=-.06))   # 둘째 공격: 손이 원래 일찍 나가 차례를 더 벌린다
TT=lambda c:float(K.S.C[c][0][-1]);w=lambda a,n,ph,T:lambda t:a*math.sin(2*math.pi*(n*t/T)+ph)
def mk(c,v):
    T=TT(c+v)
    if c=='idle':o=dict(yaw=w(7.,1,.4,T),pel=w(-4.,1,.1,T),shift=lambda t:(.022*math.sin(2*math.pi*t/T),.012*math.sin(4*math.pi*t/T)),tilt=w(1.6,1,-.6,T))
    else:o=dict(yaw=w(10.,1,.5,T),pel=w(-9.,1,.2,T),shift=lambda t:(.03*math.sin(2*math.pi*t/T+.3) if v!='S' else 0.,.018*math.sin(4*math.pi*t/T)),tilt=w(2.4,1,-.7,T))
    return LL.make(c+v,loop=True,arm=.05,**o)
def stand(v):W,P=mk('idle',v)[1](0.);return dict(W),dict(P)
for v in 'SFB':
    for c in('idle','walk'):
        if want(c):T,fn=mk(c,v);O.put(c+v,T,fn,K.S.C[c+v][4])
YA=dict(atk1=cv([(0,0),(.22,-12),(.45,-24),(.68,-27),(.76,2),(.87,25),(1.15,26),(1.45,6),(1.8,0)]),atk2=cv([(0,0),(.25,-10),(.48,-21),(.62,-24),(.70,2),(.78,14),(.88,21),(1.15,22),(1.5,5),(2.,0)]),hit=cv([(0,0),(.07,-15),(.16,-17),(.32,-5),(.46,3),(.62,0)]))
SH=dict(atk1=cv([(0,0),(.5,-.05),(.70,-.06),(.86,.06),(1.1,.06),(1.5,.01),(1.8,0)]),atk2=cv([(0,0),(.5,-.05),(.70,-.06),(.86,.06),(1.12,.06),(1.5,.01),(2.,0)]),hit=cv([(0,0),(.08,-.09),(.2,-.075),(.62,0)]))
for c in('atk1','atk2','cast','hit','death','greet','form1','form2','kneel'):
    for v in ('SFB' if c in('atk1','atk2','cast','hit','death') else 'S'):
        if not want(c):continue
        s=SH.get(c) if v=='S' else None;T,fn=(L2 if c=='atk2' else L).make(c+v,yaw=YA.get(c) or autoyaw(K,c+'S',15.),shift=(lambda t,s=s:(s(t),0.)) if s else None);O.put(c+v,T,dock(K,c+v,T,fn,lambda:stand(v),c!='death',head=.05 if c=='hit' else None),K.S.C[c+v][4])
O.save('/tmp/e1/out_gate72.json');print(len(O.clips))
