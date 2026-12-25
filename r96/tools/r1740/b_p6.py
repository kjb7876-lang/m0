# 6부 자료 묶기: 지역마다 한 장(그 지역에 들어갈 때만 읽는다)
from build17 import *
CAPT['p6']='6부(두 사람의 성 셋·기록실)'
import z_p6
def go():
    Z=[]
    for k in('hando01','hando02','hando03','restHando'):s=z_p6.ALL[k]();s.z.d.get('apron') or s.apron();s.report();Z.append((k,[s.z]))
    emit('p6',Z,{},q=86)
if __name__=='__main__':go()
