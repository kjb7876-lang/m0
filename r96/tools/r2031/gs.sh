# 게임 크기로 보기(위 = 2D 원화, 아래 = 새 모델): bash gs.sh <작업칸> <옆 각도> <눈높이>. 원화 폴더는 <작업칸>/art 에 적혀 있다
cd /tmp/w; D=$1;Y=$2;E=$3; U=${4:-66}; NODE_PATH=$(npm root -g) node look.mjs $D/t/raw.glb $D/s0.png "Idle,0,$Y,$E,180,$U;Idle,0,-$Y,$E,180,$U;Idle,0,0,18,180,$U;Idle,0,180,18,180,$U;Walk,.3,$Y,$E,180,$U;Attack,.4,$Y,$E,180,$U;Attack,.5,$Y,$E,180,$U;Death,1,$Y,$E,180,$U" 8 | cut -c1-90
python3 -I - $D $U <<'P'
import sys
from PIL import Image,ImageEnhance
D=sys.argv[1];R=open('/tmp/w/'+D+'/art').read().strip();B=(R if R[0]=='/' else '/home/user/m0/r96/runtime-text/assets/'+R)+'/';W=Image.new('RGB',(1440,360),(77,75,80));x=0
for f,i,m in (('walk_side6',0,0),('walk_side6',0,1),('walk_down4',0,0),('walk_up4',0,0),('walk_side6',3,0),('atk_side6',2,0),('atk_side6',3,0)):
    a=Image.open(B+f+'.webp').convert('RGBA');c=a.height;a=a.crop((c*i,0,c*i+c,c));a=a.transpose(Image.FLIP_LEFT_RIGHT) if m else a;k=float(sys.argv[2])*2/200;a=a.resize((int(c*k/2),)*2,Image.LANCZOS);W.paste(a,(x+90-a.width//2,180-a.height-10+int(24*k/2)),a);x+=180
W.paste(Image.open('/tmp/w/'+D+'/s0.png').convert('RGB').crop((0,0,1440,180)),(0,180));W=W.resize((2160,540),Image.LANCZOS);W.save('/tmp/w/'+D+'/gs.png')
P
