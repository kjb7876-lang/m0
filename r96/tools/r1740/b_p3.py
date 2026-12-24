# 3부 자료 묶기: 지역마다 한 장(그 지역에 들어갈 때만 읽는다)
from build17 import *
CAPT['p3']='3부(통제자의 열일곱 단계 여섯 곳)'
import z_p3
def go():
    Z=[]
    for k in z_p3.ALL:s=z_p3.ALL[k]();s.report();Z.append((k,[s.z]))
    emit('p3',Z,{},q=86)
if __name__=='__main__':go()
