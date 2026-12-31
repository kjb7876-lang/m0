# sheet-boss.py out.jpg a.json … : 보스 한 줄 = 서기·당김 끝·닿음 × (R1 R2 F1 F2 B1 B2) + 시전
import sys,json,io,base64
from PIL import Image,ImageDraw,ImageFont
S=135;fs=sys.argv[2:];im=Image.new('RGB',(S*15,(S+14)*len(fs)));d=ImageDraw.Draw(im)
import subprocess
F=ImageFont.truetype(subprocess.run("fc-list :lang=ko file | head -1",shell=True,capture_output=True,text=True).stdout.strip().rstrip(":"),12)
def op(u):
  i=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])));w,h=i.size;return i.crop((int(w*.1),int(h*.04),int(w*.94),int(h*.88))).resize((S,S))
for r,f in enumerate(fs):
  j=json.load(open(f));y=r*(S+14);d.text((3,y),j['z']+' '+j['name']+' '+j['kid'],font=F,fill='#ffe');seen={};x=0
  for dd in 'RFB':
    rows=[q for q in j['rows'] if q[0]==dd and q[1]=='m']
    C=[(rows[0][2][0])]+[c for q in rows[:2] for c in(q[2][2],q[2][4])]
    for c in C:im.paste(op(c[0]),(x,y+14));d.text((x+2,y+15),c[1],font=F,fill='#ff0');x+=S
im.save(sys.argv[1],quality=88);print(im.size)
