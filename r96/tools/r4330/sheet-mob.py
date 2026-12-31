import sys,json,io,base64,subprocess
from PIL import Image,ImageDraw,ImageFont
fp=subprocess.run("fc-list :lang=ko file | head -1",shell=True,capture_output=True,text=True).stdout.strip().rstrip(':');F=ImageFont.truetype(fp,12)
S=125;fs=sys.argv[2:];im=Image.new('RGB',(S*16,(S+15)*len(fs)));d=ImageDraw.Draw(im)
for r,f in enumerate(fs):
  j=json.load(open(f));y=r*(S+15);d.text((3,y),j['z']+' '+j['name']+' '+j['kid']+'   칸: 서기 / 당김 끝 / 닿음 / 맞음  × 오른쪽·왼쪽·앞·뒤',font=F,fill='#ffe');x=0
  for q in j['rows']:
    C=q[2]
    for c in (C[0],C[2],C[3],C[-1]):
      i=Image.open(io.BytesIO(base64.b64decode(c[0].split(',')[1]))).resize((S,S)).point(lambda v:min(255,int((v/255)**.75*255)));im.paste(i,(x,y+15));x+=S
im.save(sys.argv[1],quality=88);print(im.size)
