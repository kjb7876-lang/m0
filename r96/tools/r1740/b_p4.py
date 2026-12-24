# 4부 자료 묶기: 지역마다 한 장(그 지역에 들어갈 때만 읽는다)
from build17 import *
CAPT['p4']='4부(환도 자아와 융합몽세 일곱 곳)'
import z_p4
from p4lib import dust
def go():
    dust(('l_birch','l_grass'));Z=[]
    for k in z_p4.ALL:s=z_p4.ALL[k]();s.report();Z.append((k,[s.z]))
    emit('p4',Z,{},q=86)
    for k in'nojib':
        f=f'p4{k}2.webp'
        if os.path.exists(f'{TILES}/{f}'):shutil.copyfile(f'{TILES}/{f}',f'{AD}/tiles/{f}')   # 언덕 윗면·길(R204 표가 읽는다)
if __name__=='__main__':go()
