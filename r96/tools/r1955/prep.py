"""원화 여덟 장 떼기: 큰 그림은 그대로, 나머지는 게임 시트에서 한 칸씩 → OUT/raw/<이름>.png"""
from paths955 import OUT,SRC,SHEET
import shutil
from PIL import Image
CUT=dict(SA=('b3-seventh-trumpet/atk_side6',3),SC=('s17-seventh-trumpet/cast/atk_side6',3),SH=('b3-seventh-trumpet/hit_side3',0),F=('b3-seventh-trumpet/walk_down4',0),FA=('b3-seventh-trumpet/atk_down6',3),B=('b3-seventh-trumpet/walk_up4',0),BA=('b3-seventh-trumpet/atk_up6',3))
if __name__=='__main__':
    shutil.copyfile(f'{SRC}/concept.png',f'{OUT}/raw/S.png')
    for n,(f,i) in CUT.items():
        im=Image.open(f'{SHEET}/{f}.webp').convert('RGBA');h=im.height;im.crop((i*h,0,i*h+h,h)).save(f'{OUT}/raw/{n}.png');print(n,f,i+1,'칸')
