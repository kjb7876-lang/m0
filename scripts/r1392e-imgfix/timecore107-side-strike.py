import sys
from PIL import Image, ImageEnhance, ImageChops
src,dst=sys.argv[1],sys.argv[2]
im=Image.open(src).convert('RGBA'); n=im.size[0]//512; out=Image.new('RGBA',im.size,(0,0,0,0))
# 칸별 (앵커 x 이동, 배율, 섬광, 잔상): 1칸 뒤로 움츠림 → 3칸 앞으로 크게 + 섬광 + 잔상
P={0:(0,1,1,0),1:(-14,.95,1,0),2:(6,1.03,1.1,1),3:(-2,1.04,1.3,2),4:(4,1.02,1.12,1),5:(0,1,1,0)}
def tf(c,dx,k):
    bb=c.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); ax,ay=bb[0],bb[3]
    w,h=round(512*k),round(512*k); s=c.resize((w,h),Image.LANCZOS)
    o=Image.new('RGBA',(512,512),(0,0,0,0)); o.alpha_composite(s,(round(ax-ax*k+dx),round(ay-ay*k))) if False else o.paste(s,(round(ax-ax*k+dx),round(ay-ay*k)),s); return o
for i in range(n):
    c=im.crop((i*512,0,i*512+512,512)); dx,k,fl,gh=P.get(i,(0,1,1,0))
    b=tf(c,dx,k)
    if fl>1:
        rgb=ImageEnhance.Brightness(b.convert('RGB')).enhance(fl); rgb=ImageEnhance.Color(rgb).enhance(1.15)
        b=Image.merge('RGBA',(*rgb.split(),b.getchannel('A')))
    o=Image.new('RGBA',(512,512),(0,0,0,0))
    for j in range(gh,0,-1):  # 뒤로 남는 잔상(따뜻한 금빛, 옅게)
        g=tf(c,dx-26*j,k); a=g.getchannel('A').point(lambda v:int(v*(.32 if j==1 else .16)))
        t=Image.new('RGBA',(512,512),(235,190,120,0)); t.putalpha(a); o.alpha_composite(t)
    o.alpha_composite(b); out.paste(o,(i*512,0))
out.save(dst)
