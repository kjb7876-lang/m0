import sys
from PIL import Image, ImageEnhance, ImageDraw, ImageFilter, ImageOps
src,dst=sys.argv[1],sys.argv[2]
im=Image.open(src).convert('RGBA'); n=im.size[0]//512; out=Image.new('RGBA',im.size,(0,0,0,0))
# 칸별 (앵커 x 이동, 배율, 섬광, 잔상, 뒤로 기울기°): 1칸 뒤로 크게 움츠림(약 9°) → 3칸 앞으로 크게 + 시계판 금빛 번쩍임 + 금빛 잔상
# r5b(QA 11-30 8.70): 움츠림 2~3% → 기울기 9°·축소 8%, 적중 칸 시계판 중심 금빛 번쩍임 1칸, 잔상은 금빛·가장자리 또렷하게
P={0:(0,1,1,0,0),1:(-18,.92,1,0,9),2:(6,1.03,1.1,1,-3),3:(-2,1.04,1.3,2,0),4:(4,1.02,1.12,1,0),5:(0,1,1,0,0)}
def tf(c,dx,k,tilt=0):
    bb=c.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); ax,ay=bb[0],bb[3]
    if tilt:  # 바닥 왼쪽(뒤) 기준으로 뒤로 젖힘, 젖힌 뒤 아래 끝을 원래 부유 높이에 다시 맞춤
        c=c.rotate(tilt,resample=Image.BICUBIC,center=(ax,ay)); nb=c.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox()
        c=c.transform(c.size,Image.AFFINE,(1,0,0,0,1,nb[3]-ay),resample=Image.BICUBIC)
    w,h=round(512*k),round(512*k); s=c.resize((w,h),Image.LANCZOS)
    o=Image.new('RGBA',(512,512),(0,0,0,0)); o.paste(s,(round(ax-ax*k+dx),round(ay-ay*k)),s); return o
def gold(g,alpha):
    L=ImageOps.autocontrast(g.convert('L')); col=ImageOps.colorize(L,(120,70,10),(255,226,120))
    a=g.getchannel('A').point(lambda v:int(alpha*255) if v>90 else int(v/90*alpha*120))  # 가장자리 또렷하게
    col=col.convert('RGBA'); col.putalpha(a); return col
for i in range(n):
    c=im.crop((i*512,0,i*512+512,512)); dx,k,fl,gh,tl=P.get(i,(0,1,1,0,0))
    b=tf(c,dx,k,tl)
    if fl>1:
        rgb=ImageEnhance.Brightness(b.convert('RGB')).enhance(fl); rgb=ImageEnhance.Color(rgb).enhance(1.15)
        b=Image.merge('RGBA',(*rgb.split(),b.getchannel('A')))
    o=Image.new('RGBA',(512,512),(0,0,0,0))
    for j in range(gh,0,-1):
        o.alpha_composite(gold(tf(c,dx-26*j,k),.42 if j==1 else .22))
    o.alpha_composite(b)
    if i==3:  # 시계판(밝고 채도 낮은 흰 면) 중심에 금빛 번쩍임
        hsv=b.convert('RGB').convert('HSV'); A=b.getchannel('A')
        px=[(x,y) for y in range(0,512,2) for x in range(0,512,2) if A.getpixel((x,y))>200 and hsv.getpixel((x,y))[2]>200 and hsv.getpixel((x,y))[1]<60]
        if px:
            cx=sum(p[0] for p in px)/len(px); cy=sum(p[1] for p in px)/len(px)
            f=Image.new('RGBA',(512,512),(0,0,0,0)); d=ImageDraw.Draw(f)
            for r,a in ((70,60),(46,110),(26,190),(12,240)): d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(255,214,110,a))
            for ang in range(0,360,45):  # 짧은 빛살 8갈래
                import math; L=95 if ang%90==0 else 60
                d.line((cx,cy,cx+math.cos(math.radians(ang))*L,cy+math.sin(math.radians(ang))*L),fill=(255,236,170,200),width=5)
            f=f.filter(ImageFilter.GaussianBlur(3)); f.putalpha(Image.fromarray(__import__('numpy').minimum(__import__('numpy').asarray(f.getchannel('A')),__import__('numpy').asarray(A.filter(ImageFilter.MaxFilter(31)))))) 
            o.alpha_composite(f); print('flash',round(cx),round(cy))
    out.paste(o,(i*512,0))
out.save(dst)
