import sys
from PIL import Image,ImageDraw
D,o,box=sys.argv[1],sys.argv[2],tuple(map(int,sys.argv[3].split(',')));V=[a.split(':') for a in sys.argv[4:]]
W=Image.new('RGB',(1700,1900),(77,75,80));s=1900/(box[3]-box[1])
for k,(f,i) in enumerate(V):
    im=Image.open(D+'/'+f+'.webp').convert('RGBA');c=im.height;a=im.crop((c*int(i),0,c*int(i)+c,c)).crop(box);w=min(1700,int(a.width*s));b=a.resize((int(a.width*s),1900),3).crop((0,0,w,1900));x,y=0,0;W.paste(b,(x,y),b);g=ImageDraw.Draw(W)
    st=20*max(1,round(c/512))
    for v in range(box[0]//st*st+st,box[2],st):
        X=x+int((v-box[0])*s)
        if X-x<1700:g.line((X,y,X,y+(1900 if v%(5*st)==0 else 8)),fill=(255,200,0) if v%(5*st)==0 else (160,160,90));g.text((X+2,y),str(v),fill=(255,255,0))
    for v in range(box[1]//st*st+st,box[3],st):
        Y=y+int((v-box[1])*s);g.line((x,Y,x+(1700 if v%(5*st)==0 else 8),Y),fill=(255,200,0) if v%(5*st)==0 else (160,160,90));g.text((x+2,Y),str(v),fill=(255,255,0))
W.save(o)
