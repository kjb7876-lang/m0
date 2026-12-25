"""넓은 사진에서 '바닥 결이 사라진 납작한 빛 웅덩이'를 센다: python3 flatlight.py 사진.jpg … (0칸이어야 통과)
빛이 겹쳐 흰색까지 넘친 뒤 시야 어둠이 곱해지면 12x12 칸이 한 밝기(보통 103)로 굳는다."""
import sys
from PIL import Image
bad=0
for f in sys.argv[1:]:
    im=Image.open(f).convert('L');px=im.load();W,H=im.size;hit=[]
    for y in range(0,H-12,12):
        for x in range(0,W-12,12):
            v=[px[x+i,y+j] for i in range(0,12,3) for j in range(0,12,3)]
            if min(v)>90 and max(v)-min(v)<=2:hit.append((x,y,v[0]))
    bad+=len(hit);print(f.split('/')[-1],len(hit),hit[:6])
sys.exit(bool(bad))
