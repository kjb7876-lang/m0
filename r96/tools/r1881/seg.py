"""seg.py <spec> [보기…] : 나눈 모습 확인 그림 out/<spec>/j0.jpg (짓기 전에 5초 안에 본다)"""
import sys,os
sys.path.insert(0,'/tmp/bk')
import bk
from PIL import Image
B=bk.Boss(sys.argv[1]);os.makedirs(B.out+'/cache',exist_ok=True)
L=[B.show(v,None) for v in (sys.argv[2:] or [v for v in ('S','F','B') if v in B.J])]
im=Image.new('RGB',(sum(i.width for i in L),max(i.height for i in L)));x=0
for i in L:im.paste(i,(x,0));x+=i.width
im.save(B.out+'/j0.jpg',quality=88);print(im.size)
