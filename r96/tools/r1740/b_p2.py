# 2부 자료 묶기: 지역마다 한 장(그 지역에 들어갈 때만 읽는다)
from build17 import *
CAPT['p2']='2부(일곱 개의 귀와 하이테크 축귀 여덟 곳, 쉼터 두 곳)'
import z_p2
def go():
    Z=[]
    for k in z_p2.ALL:s=z_p2.ALL[k]();s.report();Z.append((k,[s.z]))
    emit('p2',Z,{},q=86)
if __name__=='__main__':go()
