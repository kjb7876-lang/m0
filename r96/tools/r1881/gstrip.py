"""gstrip.py kid out.jpg 제목 "클립 t1,t2,…[:꼬리말]" … : 촬영한 새 3D 게임 화면에서 그 동작의 그 순간들을 한 줄씩 붙인다(자세 바꿈·닿는 순간을 게임 화면으로 보일 때)"""
import sys,json,os
from PIL import Image,ImageDraw,ImageFont
kid,out,title,*Q=sys.argv[1:];D=f'/tmp/w/fm_{kid}_3d';L=[r for r in json.load(open(D+'/log.json'))['log'] if len(r)>6 and r[5]]
have=sorted(int(f[:5]) for f in os.listdir(D) if f.endswith('.jpg') and f[:5].isdigit());F=lambda s,b=0:ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',s)
S=400;C=(330,280,150);R=[]
for q in Q:
    q,_,cap=q.partition(':');c,ts=q.split()[:2];row=[]
    for t in map(float,ts.split(',')):
        r=min((r for r in L if r[5]==c),key=lambda r:abs(r[6]-t));k=min(have,key=lambda i:abs(i-r[0]*120));im=Image.open(f'{D}/{k:05d}.jpg').convert('RGB');w,h=im.size;x,y,d=C;im=im.crop((w//2-d,h//2-d+10,w//2+d,h//2+d+10)).resize((S,S),Image.LANCZOS);row.append((im,f'{r[6]:.2f}초'))
    R.append((cap or c,row))
W=max(len(r) for _,r in R)*(S+8)+8;H=54+len(R)*(S+40);o=Image.new('RGB',(W,H),(30,28,34));d=ImageDraw.Draw(o);d.text((12,12),title,font=F(24,1),fill=(240,232,216));y=54
for cap,row in R:
    d.text((12,y+4),cap,font=F(17),fill=(214,204,190))
    for i,(im,t) in enumerate(row):o.paste(im,(8+i*(S+8),y+30));d.text((16+i*(S+8),y+36),t,font=F(16,1),fill=(255,226,150))
    y+=S+40
o.save(out,quality=90);print(o.size)
