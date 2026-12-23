# 바닥·벽 그림(왼쪽 반 = 바닥, 오른쪽 반 = 벽)의 평균 색. 벽은 화면에 보이는 아래 3칸(4.5칸 중)만 잰다.
import sys,json
from PIL import Image
def mean(im):return [round(v,2) for v in im.resize((1,1),Image.BOX).getpixel((0,0))]
out=[]
for p in sys.argv[1:]:
    im=Image.open(p).convert('RGB');w,h=im.size;out.append({'floor':mean(im.crop((0,0,w//2,h))),'wall':mean(im.crop((w//2,h//3,w,h)))})
print(json.dumps(out))
