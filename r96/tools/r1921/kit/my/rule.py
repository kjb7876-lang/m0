# rule.py 그림 "clip yaw span cy cx cell times ncol" : 미리보기 칸마다 자(바닥 줄, 0.5 m 눈금, 영웅이 서는 1.2~1.9 m 띠)를 얹는다
import sys,math
from PIL import Image,ImageDraw
f=sys.argv[1];q=sys.argv[2].split();clip,yaw,span,cy,cx,cell=q[0],float(q[1]),*map(float,q[2:6]);im=Image.open(f).convert('RGB');C=int(cell);o=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(o);k=C/span
for r in range(im.height//C):
    for c in range(im.width//C):
        X=lambda x:c*C+C/2+(x-cx)*k;Y=lambda y:r*C+C/2-(y-cy)*math.cos(math.radians(18))*k;g=Y(0);L,R=c*C,(c+1)*C-1
        if clip[-1]=='S' and 'atk' in clip or clip.startswith('castS'):d.rectangle([max(L,X(1.2)),r*C,min(R,X(1.9)),(r+1)*C-1],fill=(80,255,140,34)) if X(1.2)<R else 0
        d.line([(L,g),(R,g)],fill=(255,255,255,120))
        for i in range(-8,9):
            x=X(i/2)
            if L<x<R:d.line([(x,g-(7 if i%2==0 else 4)),(x,g+(7 if i%2==0 else 4))],fill=(255,255,255,190))
        for h in (1,2):
            if r*C<Y(h)<(r+1)*C:d.line([(L,Y(h)),(L+10,Y(h))],fill=(255,220,90,220));d.text((L+12,Y(h)-6),f'{h}m',fill=(255,220,90,255))
        d.rectangle([L,r*C,R,(r+1)*C-1],outline=(0,0,0,90))
im=im.convert('RGBA');im.alpha_composite(o);im.convert('RGB').save(f,quality=92)
