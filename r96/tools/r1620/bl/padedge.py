# 반듯한 기둥이 그림 끝 칸에 딱 맞아떨어진 것: 둘레에 투명한 한 줄을 덧댄다(렌더에는 여백이 있어 잘린 것이 아님을 먼저 확인)
import sys,json,numpy as np;sys.path.insert(0,'/tmp/w/bl');import paint
from PIL import Image
for n in sys.argv[1:]:
    f=f'/tmp/w/bl/fin/{n}';im=Image.open(f+'.png').convert('RGBA');m=json.load(open(f+'.json'));w,h=im.size;a=im.getchannel('A')
    if a.point(lambda v:255 if v>8 else 0).getbbox()!=(0,0,w,h) : print(n,'이미 여백 있음');continue
    A=paint.get(paint.read(f'/tmp/w/bl/out/{n}.exr'),'Combined','RGBA')[...,3];ys,xs=np.nonzero(A>.01);H,W=A.shape;b=(xs.min(),ys.min(),xs.max(),ys.max());assert b[0]>1 and b[1]>1 and b[2]<W-2 and b[3]<H-2,(n,'렌더가 잘렸다',b,(W,H))
    o=Image.new('RGBA',(w+2,h+2),(0,0,0,0));o.paste(im,(1,1));o.save(f+'.png');m['w']+=2;m['h']+=2;m['ox']+=1;m['oy']+=1;json.dump(m,open(f+'.json','w'));print(n,'덧댐',b,(W,H))
