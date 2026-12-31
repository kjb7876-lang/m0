# 영웅 한 명을 두 장으로: 평타(네 방향), 기술(QWER 두 방향). 칸을 잘라 크게
import sys,json,base64,io,subprocess
from PIL import Image,ImageDraw,ImageFont
fp=subprocess.run("fc-list :lang=ko file | head -1",shell=True,capture_output=True,text=True).stdout.strip().rstrip(':');F=ImageFont.truetype(fp,14)
h=sys.argv[1];j=json.load(open(f'h/{h}.json'))
def mk(rows,cols,out,w,c):
    H=int(w*.9);I=Image.new('RGB',(w*len(cols),(H+0)*len(rows)),(20,20,24));d=ImageDraw.Draw(I)
    for y,r in enumerate(rows):
        for x,k in enumerate(cols):
            if k>=len(r[2]):continue
            im=Image.open(io.BytesIO(base64.b64decode(r[2][k][0].split(',')[1]))).point(lambda v:min(255,int((v/255)**.75*255)));im=im.crop((c,20,230-c,20+int((230-2*c)*.9))).resize((w,H),3);I.paste(im,(x*w,y*H));d.text((x*w+3,y*H+1),f"{r[0]}{r[1]} {r[2][k][1]}",font=F,fill=(255,255,120))
    I.save(out,quality=86)
mk(j['rows'][:4],[0,1,2,3,4,5,7,9,10,11],f'h/{h}-a.jpg',200,12)
mk(j['rows'][4:],[0,1,2,3,4,5,6,8,10,12],f'h/{h}-s.jpg',200,2)
