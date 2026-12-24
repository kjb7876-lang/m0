# 구두 받침대 위에 보스방(r408)과 같은 붉은 하이힐 그림을 얹는다
import json,sys
from PIL import Image
D='/tmp/w/bl/fin/';j=json.load(open(D+'a_shoe.json'));im=Image.open(D+'a_shoe.png').convert('RGBA');h=Image.open('/home/user/m0/r96/runtime-text/assets/r408/props/red-heels.webp').convert('RGBA');h=h.crop(h.getbbox())
print(j,im.size)
if j.get('heel'):sys.exit('이미 얹음')
w=round(im.width*.94);h=h.resize((w,round(h.height*w/h.width)),Image.LANCZOS);up=round(h.height*.74);o=Image.new('RGBA',(im.width,im.height+up));o.paste(im,(0,up),im);o.alpha_composite(h,((im.width-w)//2,0 if up<h.height else up-h.height));j['h']=o.height;j['heel']=1
for k in('ay','oy'):
    if k in j:j[k]+=up
o.save(D+'a_shoe.png');json.dump(j,open(D+'a_shoe.json','w'));print(j)
