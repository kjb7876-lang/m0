# 원고 종이 무늬(글자가 아닌 끄적임 줄): tex/page0~2.png, tex/spread.png(펼친 책 양쪽)
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import random,math
def page(seed,w=360,h=480,red=True,ink=True):
    r=random.Random(seed); im=Image.new('RGB',(w,h),(222,208,178)); n=Image.effect_noise((w//6,h//6),60).resize((w,h),Image.BICUBIC).convert('L'); im=Image.composite(im,Image.new('RGB',(w,h),(186,166,130)),n.point(lambda v:max(0,min(255,int(150+(v-128)*1.4)))))
    e=Image.new('L',(w,h),0); d=ImageDraw.Draw(e); d.rectangle((14,14,w-15,h-15),fill=255); e=e.filter(ImageFilter.GaussianBlur(16)); im=Image.composite(im,Image.new('RGB',(w,h),(128,98,64)),e.point(lambda v:min(255,int(v*.75+80))))
    d=ImageDraw.Draw(im); y=44; k=0
    while y<h-40:
        x=34+(18 if k%7==0 else 0); x1=w-34-(r.randint(40,170) if k%7==6 else r.randint(0,14))
        while x<x1:
            L=r.randint(12,44); L=min(L,x1-x); q=[(x+i,y+r.uniform(-3.2,3.2)+math.sin((x+i)*.9)*2.2) for i in range(0,max(4,L),3)]
            if len(q)>1: d.line(q,fill=(34,26,24),width=5)
            x+=L+r.randint(8,14)
        y+=22; k+=1
    if red:
        y=r.randint(120,300)
        for j in range(3): q=[(30+i*(w-60)/22,y+j*26+r.uniform(-4,4)+(i-11)*.9) for i in range(23)]; d.line(q,fill=(150,18,26),width=7)
    if ink:
        for _ in range(3):
            x,y,s=r.randint(30,w-30),r.randint(40,h-40),r.randint(9,22); d.ellipse((x-s,y-s*.8,x+s,y+s*.8),fill=(16,12,16)); 
            for _ in range(5): a=r.uniform(0,6.28); t=s*r.uniform(1.1,1.7); q=s*.22; d.ellipse((x+math.cos(a)*t-q,y+math.sin(a)*t-q,x+math.cos(a)*t+q,y+math.sin(a)*t+q),fill=(16,12,16))
    return im
for i in range(3): page(i+1).save('tex/page%d.png'%i)
s=Image.new('RGB',(720,480)); s.paste(page(11),(0,0)); s.paste(page(12,red=False),(360,0)); g=Image.linear_gradient('L').rotate(90).resize((60,480)); s.save('tex/spread.png')
