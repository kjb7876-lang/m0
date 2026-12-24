# 원화 여섯 시트를 한 장에: python3 kit/sheet6.py <원화 폴더> <출력>
import sys
from PIL import Image
A='/home/user/m0/r96/runtime-text/assets/'+sys.argv[1]+'/';W=Image.new('RGB',(1920,1920),(90,90,96))
for r,s in enumerate(('walk_side6','walk_down4','walk_up4','atk_side6','atk_down6','atk_up6')):
    a=Image.open(A+s+'.webp').convert('RGBA');h=a.height
    for i in range(min(6,a.width//h)):c=a.crop((h*i,0,h*i+h,h)).resize((320,320),Image.LANCZOS);W.paste(c,(i*320,r*320),c)
W.save(sys.argv[2])
