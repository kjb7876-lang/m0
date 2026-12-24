# 5부 자료 묶기: 지역마다 한 장(그 지역에 들어갈 때만 읽는다)
from build17 import *
CAPT['p5']='5부(카이로노미콘 열·최초명령 재작성)'
import z_p5
def go():
    Z=[]
    for k in z_p5.ALL:s=z_p5.ALL[k]();s.report();Z.append((k,[s.z]))
    emit('p5',Z,{},q=86)
if __name__=='__main__':go()
