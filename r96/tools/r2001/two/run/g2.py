# 눈금 원화 여러 장: python g2.py <원화 폴더> <out> x0,y0,x1,y1 파일:칸 ...   (512 화소 좌표)
import sys;from PIL import Image,ImageDraw
d,o,b=sys.argv[1],sys.argv[2],tuple(map(int,sys.argv[3].split(',')));V=sys.argv[4:];s=900/max(b[2]-b[0],b[3]-b[1]);w,h=int((b[2]-b[0])*s),int((b[3]-b[1])*s);W=Image.new('RGB',(w*len(V),h),(96,94,98))
import os
for k,v in enumerate(V):
    f,i=v.split(':');p=f'{d}/{f}.webp';p=p if os.path.exists(p) else p[:-4]+'png';im=Image.open(p).convert('RGBA');c=im.height;a=im.crop((c*int(i),0,c*int(i)+c,c)).crop(b).resize((w,h),3);W.paste(a,(k*w,0),a);g=ImageDraw.Draw(W)
    for x in range((b[0]//20+1)*20,b[2],20):
        X=k*w+int((x-b[0])*s);m=x%100==0;g.line((X,0,X,h if m else 7),fill=(255,200,0) if m else (190,190,90));g.text((X+2,0),str(x),fill=(255,255,0)) if x%40==0 or m else 0
    for y in range((b[1]//20+1)*20,b[3],20):
        Y=int((y-b[1])*s);m=y%100==0;g.line((k*w,Y,k*w+(w if m else 7),Y),fill=(255,200,0) if m else (190,190,90));g.text((k*w+2,Y),str(y),fill=(255,255,0)) if y%40==0 or m else 0
W.save(o,quality=90);print(W.size)
