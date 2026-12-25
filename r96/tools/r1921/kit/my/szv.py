# szv.py 그림이름 [x0 y0 x1 y1] : 2D·새 3D 영웅 곁 화면에서 보스 둘레를 크게(원본 2560x1440 좌표)
import sys
from PIL import Image
k=sys.argv[1];B=[int(x) for x in sys.argv[2:6]] or [600,340,1360,960];w,h=B[2]-B[0],B[3]-B[1];z=min(1000/w,900/h)
S=Image.new('RGB',(int(w*z)*2+8,int(h*z)))
for i,n in enumerate(('2d','3d')):
    b=Image.open(f'/tmp/w/{k}_{n}.png').convert('RGB').crop(B);S.paste(b.resize((int(w*z),int(h*z)),3),(i*(int(w*z)+8),0))
S.save(f'/tmp/w/{k}_view.jpg',quality=90)
