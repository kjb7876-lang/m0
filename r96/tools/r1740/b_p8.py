# 8부 자료 묶기: 지역마다 한 장(그 지역에 들어갈 때만 읽는다)
from build17 import *
CAPT['p8']='8부(하나로 묶인 악몽~남겨진 몽세)'
import z_p8
def go():
    Z=[]
    for k in('cult01','cult02','cult05','cult06','cult03','cult04','village'):s=z_p8.ALL[k]();s.z.d.get('apron') or s.apron();s.report();Z.append((k,[s.z]))
    emit('p8',Z,{'p8real':{'frame':[1040,40,470,440]}},q=86)
if __name__=='__main__':go()
