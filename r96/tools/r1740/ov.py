# ov.py OUT zone… : 지역 평면 한눈에(바닥·문·입구·집결·보스·노드)
import sys;from auto import *
from PIL import Image,ImageDraw
o=[]
for z in sys.argv[2:]:
    s=Auto(z,'p8goal',1);k=7;im=Image.new('RGB',(s.W*k,s.H*k),(20,20,26));d=ImageDraw.Draw(im)
    for x,y in s.C:d.rectangle([x*k,y*k,x*k+k-1,y*k+k-1],fill=(92,96,100))
    for n in s.g['nodes']:d.text((n[1]*k-10,n[2]*k-5),str(n[0])[-6:],fill=(255,230,120))
    for n,x,y,w,ax in s.g['doors']:d.ellipse([x*k-6,y*k-6,x*k+6,y*k+6],fill=(255,80,60));d.text((x*k+7,y*k-6),n,fill=(255,140,120))
    for q in('entry','gather','boss'):
        if s.g.get(q):x,y=s.g[q]['x'],s.g[q]['y'];d.ellipse([x*k-7,y*k-7,x*k+7,y*k+7],outline=(90,200,255),width=2);d.text((x*k+8,y*k+4),q,fill=(120,220,255))
    d.text((6,6),z+f' {s.W}x{s.H} cells {len(s.C)} pits {[(round(a,1),b,c) for a,b,c in s.pits(2)][:5]}',fill=(255,255,255));o.append(im)
W=max(i.width for i in o);H=max(i.height for i in o);n=2 if len(o)>1 else 1;S_=Image.new('RGB',(W*n+8,(H+8)*((len(o)+n-1)//n)))
for i,m in enumerate(o):S_.paste(m,((i%n)*(W+8),(i//n)*(H+8)))
S_.save(sys.argv[1],quality=85);print(S_.size)
