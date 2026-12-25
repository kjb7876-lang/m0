# 1부 자료 묶기: 지역마다 한 장(그 지역에 들어갈 때만 읽는다)
from build17 import *
import numpy as np
CAPT['p1']='1부(마지막 수호자 EGO 열두 곳과 첫 거점)'
import z_p1
LIFT={'p1-g-court':1.35,'p1-g-grave':1.5,'p1-g-water':1.4,'p1-g-cave':1.5,'p1-g-lawn':1.35}
def lift():
    """밤 지역(R810 달빛 곱하기)에서도 바닥이 읽히게 밝은 쪽을 부드럽게 올린다(원본은 그대로, 싣는 사본만)"""
    from PIL import Image
    for n,k in LIFT.items():
        a=np.array(Image.open(f'{DEC}/{n}.webp').convert('RGBA')).astype(np.float32);c=a[...,:3]/255;a[...,:3]=np.clip(c*k/(1+(k-1)*c),0,1)*255;Image.fromarray(a.astype(np.uint8)).save(f'{AD}/decal/{n}.webp',quality=86,method=6)
def one(k): s=z_p1.ALL[k]();return k,s.report()
def go():
    import multiprocessing as mp
    with mp.get_context('fork').Pool(4) as P:Z=[(k,[z]) for k,z in P.map(one,list(z_p1.ALL),chunksize=1)]
    emit('p1',Z,{'p1l':{'post':'assets/r1740/doors/post-wood.webp','frame':[1040,420,440,420]},'p1j':{'post':'assets/r1740/doors/post-wood.webp','frame':[1040,520,440,400]},'p1h':{'post':'assets/r1740/doors/post-wood.webp','frame':[1044,505,330,290]},'p1k':{'post':'assets/r1740/doors/post-wood.webp'}},q=86);lift()
    for k in'hjklm':
        f=f'p1{k}2.webp'
        if os.path.exists(f'{TILES}/{f}'):shutil.copyfile(f'{TILES}/{f}',f'{AD}/tiles/{f}')   # 언덕 윗면·길(R204 표가 읽는다)
if __name__=='__main__':go()
