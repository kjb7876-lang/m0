# 맘몬 두 지역 자료 묶기: 지역마다 한 장(그 지역에 들어갈 때만 읽는다)
from b_p1 import *
CAPT['p2m']='2부 맘몬 두 곳(맘몬의 금고, 눈보라 속의 소년)'
LIFT.clear();LIFT['mm-g-snow']=1.25
import z_mam
def go2():
    Z=[]
    for k in z_mam.ALL:s=z_mam.ALL[k]();s.report();Z.append((k,[s.z]))
    emit('p2m',Z,{'p2z':{'frame':[1576,560,440,340]}},q=86);lift();shutil.copyfile(f'{TILES}/p2z2.webp',f'{AD}/tiles/p2z2.webp')   # 눈 쌓인 언덕 윗면(R204 표가 읽는다)
if __name__=='__main__':go2()
