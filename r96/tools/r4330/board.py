# board.py out.jpg "이름|b/x.json|클립" ... : 한 줄 = 서기·당김 끝·닿음·뒤 + 견줄 앞모습 닿음
import sys,json,base64,io,subprocess
from PIL import Image,ImageDraw,ImageFont
fp=subprocess.run("fc-list :lang=ko file | head -1",shell=True,capture_output=True,text=True).stdout.strip().rstrip(':');F=ImageFont.truetype(fp,17)
out=sys.argv[1];w=300;L=sys.argv[2:];h=w+26;I=Image.new('RGB',(w*5+10,h*len(L)),(20,20,24));d=ImageDraw.Draw(I)
for y,a in enumerate(L):
    t,f,c=a.split('|');j=json.load(open(f));o=c.replace('B','F') if c.endswith('B') else c.replace('F','S')
    pick=lambda c:next(r for r in j['rows'] if r[2][3][1].startswith(c+' '))
    r,q=pick(c),pick(o);d.text((6,y*h+4),t+'  ('+c+')',font=F,fill=(255,230,150))
    for x,(R,k,n) in enumerate([(r,0,'서기'),(r,2,'당김 끝'),(r,4,'닿음'),(r,5,'닿은 뒤'),(q,4,'견줌: '+('앞' if o.endswith('F') else '옆')+'모습 닿음')]):
        im=Image.open(io.BytesIO(base64.b64decode(R[2][k][0].split(',')[1]))).point(lambda v:min(255,int((v/255)**.72*255))).resize((w,w),3);I.paste(im,(x*w+(10 if x==4 else 0),y*h+26));d.text((x*w+8+(10 if x==4 else 0),y*h+28),n,font=F,fill=(255,255,120))
I.save(out,quality=85)
