"""R1985 시간수문장 03 동작: 부채날을 뒤로 빼고 떠다니다가, 몸을 눕히며 부채날을 앞으로 꽂듯 내지른다. 왼팔 방패날은 앞을 가린다."""
from gmo import *
import model as m
SPR={'cR':('hips',.80,2.4,.34,60),'cL':('hips',.80,2.6,.34,60)}
H,CLIP=gate(m,{},wind=dict(aR=V(.05,.34,-.24,.7,.1),aL=V(-.05,.10,.08,.2),sp=V(-42,0,0,0,0)),hit=dict(aR=V(-.16,.72,.66,.3,.1),aL=V(.02,.06,-.10,.4),sp=V(150,0,45,0,0)),post=dict(aR=V(-.18,.66,.70,.3,.1),aL=V(.02,.04,-.12,.4),sp=V(166,0,45,0,0)),spr=SPR,T=(3.0,1.3),lean=(28,15),wave=13.,die=dict(sp=V(80,0,20,0,0)))
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
