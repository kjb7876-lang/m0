"""R1985 시간수문장 04 동작: 단검을 늘어뜨리고 떠다니다가, 어깨 뒤로 감아 든 단검을 앞으로 곧게 찔러 넣는다. 손목의 톱니 추가 따라 흔들린다."""
from gmo import *
import model as m
H,CLIP=gate(m,dict(aL=V(0,.02,.03,.2,-.2)),wind=dict(aR=V(.06,.36,-.22,.7,.1),aL=V(-.04,.10,.08,.2),sp=V(-60,0,0,0,0)),hit=dict(aR=V(-.18,.74,.56,.3,.1),aL=V(.02,.04,-.10,.4),sp=V(-86,0,0,0,0)),post=dict(aR=V(-.20,.70,.60,.3,.1),aL=V(.02,.02,-.12,.4),sp=V(-90,0,0,0,0)),spr={'pd':('handR',.9,2.2,.30,70)},T=(3.3,1.4),lean=(24,15),die=dict(sp=V(-70,0,-20,0,0)))
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
