"""R1985 시간수문장 05 동작: 초승달 도끼를 몸 뒤로 늘어뜨리고 떠다니다가, 머리 뒤로 돌려 올려 앞으로 크게 베어 넣는다."""
from gmo import *
import model as m
H,CLIP=gate(m,dict(aL=V(0,.02,.02,.2,-.2)),wind=dict(aR=V(.04,.62,-.14,.8,.1),aL=V(-.04,.12,.10,.2),sp=V(60,0,0,0,0)),hit=dict(aR=V(-.16,.78,.62,.3,.1),aL=V(.03,.16,.02,.4),sp=V(176,0,45,0,0)),post=dict(aR=V(-.18,.58,.68,.3,.1),aL=V(.03,.12,-.02,.4),sp=V(206,0,45,0,0)),rest=dict(aR=V(-.04,.20,.22,.3),aL=V(.01,.04,.0,.2),sp=V(90,0,0,0,0)),T=(3.4,1.45),lean=(27,16),wave=14.,die=dict(sp=V(70,0,20,0,0)))
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
