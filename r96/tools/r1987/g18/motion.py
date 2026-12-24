"""R1987 시간수문장 18 동작: 막을 숨 쉬듯 오므렸다 펴며 떠 있다가, 뒤로 물러나 막을 바짝 접은 다음 앞으로 덮치며 부챗살을 길게 터뜨려 펼친다."""
from gmo import *
import model as m
# x = (막 끝을 내미는 길이, 위아래로 벌어지는 길이, 양옆 물결)
B=-m.X0
H,CLIP=gate(m,dict(x=V(B,0,0),hip=V(0,.050,0)),wind=dict(x=V(B+.005,-.02,0)),hit=dict(x=V(.44,.10,0)),post=dict(x=V(.40,.13,.02)),rest=dict(x=V(B+.10,.03,.01)),T=(3.4,1.45),ov=(1.,1.02,1.),lean=(3,3),twist=(9,5),dive=.02,lunge=.34,cpw=8,cph=(12,6),wave=8.,
 idle=lambda p:dict(x=V(.030*S_(p,.1),.012*S_(p,.3),.016*S_(p))),walk=lambda p:dict(x=V(.045*S_(p,.1),.015*S_(p,.3),.030*S_(p))),die=dict(x=V(-.02,-.04,0)))
def xf(s,c,P,W,fk,q):
    a,b,w=c['x'][:3]
    for k in 'RL':
        for n,u,i in (('U',1,0),('M',0,1),('D',-1,2)):
            o='f'+n+k;fk(o);P[o]=P[o]+W['chest']@V(SX[k]*(w*(1-i*.8)-a*.10),b*u,a*(1.,1.06,.80)[i])
H.xf=xf
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
