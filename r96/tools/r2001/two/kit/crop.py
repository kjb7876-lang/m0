# 게임 화면 비교에서 2D 와 새 3D 를 크게: python3 kit/crop.py mNN → k/cNN.png (위 두 줄 서기·걷기, 아래 두 줄 공격·피격·누운 자세)
import sys;from PIL import Image
m=sys.argv[1];a=Image.open('/tmp/w/cmpo/'+m+'.jpg');W=Image.new('RGB',(1960,1000));xs=[110+280*i for i in range(10)]
R=((84,548),(820,1284)) if a.height>1200 else ((84,316),(588,820))
for row,(y0,y1) in enumerate(R):
    for j,c in enumerate((0,2,3,4) if row==0 else (1,3,5,9)):
        for q,y in enumerate((y0,y1)):W.paste(a.crop((xs[c],y,xs[c]+276,y+226)).resize((484,396),3).crop((0,60,484,310)),(j*490,(row*2+q)*250))
W.save('/tmp/w/k/c'+m[1:]+'.png')
