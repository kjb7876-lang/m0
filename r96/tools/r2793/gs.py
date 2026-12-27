"""원화 네 장(앞·옆·공격·뒤)과 공개판 모델 두 자세를 나란히: python gs.py <이름=폴더>…"""
import sys,subprocess,os
from PIL import Image,ImageDraw
RT='/tmp/w/wts/r96/runtime-text/assets/';A=[a.split('=') for a in sys.argv[1:]];S=280;W=Image.new('RGB',(6*S,S*len(A)),(76,76,80))
env={**os.environ,'NODE_PATH':subprocess.check_output(['npm','root','-g'],text=True).strip()}
for r,(g,f) in enumerate(A):
    for j,(q,i) in enumerate((('walk_down4',0),('walk_side6',1),('atk_side6',3),('walk_up4',0))):
        a=Image.open(RT+f+'/'+q+'.webp').convert('RGBA');h=a.height;a=a.crop((i*h,0,i*h+h,h)).resize((S,S),3);W.paste(a,(j*S,r*S),a)
    m=g if g[0]=='/' else RT+'mob3d/'+g+'.glb'
    subprocess.run(['node','look.mjs',m,'/tmp/h/tmp/g.png','Idle,0,30,10,420,200;Attack,.52,50,18,420,180','2'],cwd='/tmp/w',env=env,stdout=subprocess.DEVNULL)
    v=Image.open('/tmp/h/tmp/g.png').convert('RGB').resize((2*S,S),3);W.paste(v,(4*S,r*S))
    ImageDraw.Draw(W).text((4,r*S+4),g[-12:],fill='white')
W.save('/tmp/o.jpg',quality=88)
