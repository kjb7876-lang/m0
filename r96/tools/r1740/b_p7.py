# 7부 자료 묶기: 지역마다 한 장(그 지역에 들어갈 때만 읽는다)
from build17 import *
CAPT['p7']='7부(윤하람·새빛호텔·청록빌라·옥상의 순환)'
import z_p7
def go():
    Z=[]
    for k in('murder01','murder02','murder04','murder03'):s=z_p7.ALL[k]();s.apron();s.report();Z.append((k,[s.z]))
    emit('p7',Z,{},q=86)
if __name__=='__main__':go()
