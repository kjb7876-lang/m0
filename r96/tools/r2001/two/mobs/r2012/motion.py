"""R2012 공중을 가르는 립스틱 탄환 동작: 허공에 떠서 천천히 흔들리다가, 뒤로 물러나 총구를 벌리고 앞으로 쏘아 나가며 립스틱을 혀처럼 길게 내민다. 쓰러지면 바닥에 떨어져 한 번 튀고 구른다."""
from art import *;from free import *;import model as m
from mo import E
O1=(1,1,1);F=Free(m.R,'body',M=m.M,hop=dict(Attack=None,Hit=None,Death=lambda t:float(np.interp(t,[0,.12,.44,.60,.74,.86,.94,1.5],[.45,.50,0,.13,0,.025,0,0]))))
def ax(v,d):
    """아무 축 v 둘레로 d 도 도는 회전을 (끄덕, 돌기, 기울기)로"""
    v=nz(np.asarray(v,float));a=math.radians(d);K_=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);W=np.eye(3)+math.sin(a)*K_+(1-math.cos(a))*K_@K_;from scipy.optimize import least_squares;r=least_squares(lambda e:(E(*e)-W).ravel(),[0,0,0],x_scale=30);return tuple(r.x)
TT=[nz(np.cross(Z,m.rad(a))) for a in m.TH]   # 꽃잎 접는 축
CL={}
def pet(o,l=None,ph=0.):
    """o = 0 접힘(총구 속), 1 활짝"""
    out={}
    for k in range(4):
        q=o if np.ndim(o)==0 else o[k];w=1-q;key=(round(w,3),k)
        if key not in CL:CL[key]=(ax(TT[k],-54*w),ax(TT[k],-62*w)) if w>1e-3 or w<-1e-3 else ((0,0,0),(0,0,0))
        r=m.rad(m.TH[k]);out['p%d'%k]=dict(t=tuple(-r*.045*w-Z*.085*w),e=CL[key][0],s=(1-.18*w,1-.18*w,1-.66*w));out['q%d'%k]=dict(e=CL[key][1])
    return out
def P(t=(0,0,0),e=(0,0,0),o=0.,l=0.,curl=(0,0,0),nzl=0.,s=O1):return add(dict(body=dict(t=t,e=e,s=s),noz=(nzl,0,0),l1=dict(t=(0,0,.17*l),e=(curl[0],0,0),s=(1,1,1+.55*l)),l2=dict(e=(curl[1],0,0),s=(1-.06*l,1-.06*l,1+.45*l)),l3=dict(e=(curl[2],0,0),s=(1,1,1+.25*l))),pet(o))
def idle(t):p=t/2.8;return add(P(l=.04+.05*S(p,.2)),dict(body=dict(t=(.02*S(p,.1),.045*S(p),0),e=(3.*S(p,.25),4*S(p,.4),6*S(p,.1)))))
def walk(t):p=t/.9;return add(P(l=.05),dict(body=dict(t=(.03*S(p,.1),.05*S(p,.1),.03*S(p,.35)),e=(5+4.5*S(p,.3),4*S(p,.05),10*S(p,.2)))))
KP=[(0,P()),(.16,P((0,.01,-.07),(-5,0,0),.0,-.10,(0,0,0),0)),(.36,P((0,.03,-.24),(-13,0,-10),.45,-.12,(0,0,0),-4)),(.43,P((0,.03,-.27),(-14,0,-13),.62,-.10,(0,0,0),-5)),(.50,P((0,-.01,-.09),(3,0,10),1.,1.,(4,-16,-26),0)),(.62,P((0,-.01,-.06),(4,0,13),1.06,.96,(6,8,18),0)),(.80,P((0,.01,.03),(1,0,4),.30,.25,(2,2,4),0)),(1.,P())]
def seq(K):
    """꽃잎은 도는 각이라 벌림 값(o)으로 이어서 다시 푼다"""
    body=keyed([(t,{b:v for b,v in d.items() if b[0] not in 'pq'}) for t,d in K]);return body
OP=keyed([(0,dict(x=(0,0,0))),(.16,dict(x=(0,0,0))),(.36,dict(x=(.45,0,0))),(.43,dict(x=(.62,0,0))),(.50,dict(x=(1.,0,0))),(.62,dict(x=(1.05,0,0))),(.80,dict(x=(.30,0,0))),(.92,dict(x=(0,0,0))),(1.,dict(x=(0,0,0)))])
B_=seq(KP)
def atk(t):return add(B_(t),pet(round(float(np.clip(OP(t)['x']['e'][0],0,1.08)),3)))
def nop(d):return {b:v for b,v in d.items() if b[0] not in 'pq'}
HK=[(0,P()),(.07,P((.03,.05,-.17),(-19,10,14),.35,.12,(-6,-8,-10),-6)),(.19,P((.01,-.01,-.06),(6,-3,-6),.1,0,(4,4,4),2)),(.42,P())];H_=seq(HK);HO=lambda t:float(np.interp(t,[0,.07,.19,.42],[0,.38,.1,0]))
def hit(t):return add(H_(t),pet(round(HO(t),3)))
DK=[(0,P()),(.12,P((0,0,-.14),(-22,8,10),.5,.1,(-6,-8,-8),-6)),(.44,P((.04,0,-.04),(17,14,40),.7,.15,(8,14,16),6)),(.60,P((.10,0,.02),(-7,20,80),.6,.2,(8,18,20),4)),(.74,P((.16,0,.04),(5,24,118),.5,.25,(10,22,26),6)),(.94,P((.22,0,.05),(3.5,26,146),.5,.28,(10,24,30),6)),(1.5,P((.23,0,.05),(3.5,27,150),.5,.28,(10,25,32),6))];D_=seq(DK);DO=lambda t:float(np.interp(t,[0,.12,.44,.6,.74,.94,1.5],[0,.4,.55,.45,.36,.34,.34]))
def death(t):return add(D_(t),pet(round(DO(t),3)))
CLIP=[('Idle',lambda t:idle(t),2.8,True),('Walk',lambda t:walk(t),.9,True),('Attack',atk,1.,False),('Hit',hit,.42,False),('Death',death,1.5,False)];LOG,LIFT=F.LOG,F.LIFT
def author(R,v=True):return F.author(CLIP,v)
