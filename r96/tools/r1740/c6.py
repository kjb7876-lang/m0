# c6.py TAG zone… : 여섯 장 묶음 → c-<zone>.jpg
import sys
from PIL import Image
for z in sys.argv[2:]:
    L=[Image.open(f'/tmp/w/r17/shots/{z}-{sys.argv[1]}-{i}.jpg') for i in range(6)];w,h=L[0].size;W=960;H=int(h*W/w);o=Image.new('RGB',(W*2+6,(H+6)*3))
    for i,m in enumerate(L):o.paste(m.resize((W,H),Image.LANCZOS),((i%2)*(W+6),(i//2)*(H+6)))
    o.save(f'/tmp/w/r17/c-{z}.jpg',quality=86)
