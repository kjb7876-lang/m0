# 넓은 원화 여러 칸을 눈금과 함께 세로로: gw.py <폴더> <out> <배율> 시트:칸:x0,y0,x1,y1 ...
import sys
from PIL import Image,ImageDraw
D,o,s=sys.argv[1],sys.argv[2],float(sys.argv[3]);R=D+'/' if D[0]=='/' else '/home/user/m0/r96/runtime-text/assets/'+D+'/';L=[]
for a in sys.argv[4:]:
    f,i,b=a.split(':');x0,y0,x1,y1=map(int,b.split(','));im=Image.open(R+f+'.webp').convert('RGBA');h=im.height;c=im.crop((int(i)*h+x0,y0,int(i)*h+x1,y1)).resize((int((x1-x0)*s),int((y1-y0)*s)),Image.LANCZOS)
    W=Image.new('RGB',c.size,(77,75,80));W.paste(c,(0,0),c);g=ImageDraw.Draw(W)
    for x in range((x0+19)//20*20,x1,20):g.line([((x-x0)*s,0),((x-x0)*s,W.height if x%100==0 else 8)],fill=(255,220,0) if x%100==0 else (200,180,60));g.text(((x-x0)*s+2,8),str(x),fill=(255,255,0))
    for y in range((y0+19)//20*20,y1,20):g.line([(0,(y-y0)*s),(W.width if y%100==0 else 8,(y-y0)*s)],fill=(255,220,0) if y%100==0 else (200,180,60));g.text((10,(y-y0)*s-6),str(y),fill=(255,255,0))
    L.append(W)
T=Image.new('RGB',(max(w.width for w in L),sum(w.height+6 for w in L)));y=0
for w in L:T.paste(w,(0,y));y+=w.height+6
T.save(o,quality=88) if o.endswith('jpg') else T.save(o);print(T.size)
