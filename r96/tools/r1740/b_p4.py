# 4부 자료 묶기: 지역마다 한 장(그 지역에 들어갈 때만 읽는다)
from build17 import *
import numpy as np
CAPT['p4']='4부(환도 자아와 융합몽세 일곱 곳)'
import z_p4
from p4lib import dust
LIFT={'p4-g-grass':1.20,'p4-g-forest':1.2,'p4-g-sand':1.62,'p4-g-yard':1.7,'p4-road-mud':2.1,'p4-road-leaf':4.6,'p4-road-stone':1.45,'p4-road-yard':1.38}
def lift():
    """밤 지역(R810 달빛 곱하기)에서도 바닥이 읽히게 밝은 쪽을 부드럽게 올린다(원본은 그대로, 싣는 사본만)"""
    from PIL import Image
    for n,k in LIFT.items():
        a=np.array(Image.open(f'{DEC}/{n}.webp').convert('RGBA')).astype(np.float32);c=a[...,:3]/255;a[...,:3]=np.clip(c*k/(1+(k-1)*c),0,1)*255;Image.fromarray(a.astype(np.uint8)).save(f'{AD}/decal/{n}.webp',quality=86,method=6)
def go():
    dust(('l_birch','l_birchb','l_grass'));Z=[]
    for k in z_p4.ALL:s=z_p4.ALL[k]();s.report();Z.append((k,[s.z]))
    emit('p4',Z,{k:{'post':'assets/r1740/doors/post-wood.webp'} for k in('p4i','p4j','p4n','p4o')},q=86)   # 바깥 네 곳의 문틀 = 나무 기둥(post.py)
    lift()
    for k in'nojib':
        f=f'p4{k}2.webp'
        if os.path.exists(f'{TILES}/{f}'):shutil.copyfile(f'{TILES}/{f}',f'{AD}/tiles/{f}')   # 언덕 윗면·길(R204 표가 읽는다)
if __name__=='__main__':go()
