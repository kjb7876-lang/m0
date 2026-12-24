# 심사 자료: bash solo.sh <순서표 번호> <assets/..glb> <원화 폴더> → /mnt/project-files/r2001/mNN/{solo.png,original.png,game.jpg,game.mp4}
cd /tmp/w; O=/mnt/project-files/r2001/m$1; mkdir -p $O; A=/home/user/m0/r96/runtime-text/$2
NODE_PATH=$(npm root -g) node look.mjs $A /tmp/w/k/solo$1.png "Idle,0,90,12,480,215;Idle,0,0,12,480,215;Idle,0,180,12,480,215;Idle,0,-90,12,480,215;Walk,.25,65,12,480,215;Attack,.4,65,12,480,215;Attack,.5,65,12,480,215;Death,1,65,12,480,215" 4 | cut -c1-120
cp k/solo$1.png $O/solo.png; cp cmpo/m$1.jpg $O/game.jpg; cp cmpo/m$1.mp4 $O/game.mp4
python3 -I - "$3" $O/original.png <<'P'
import sys;from PIL import Image
R='/home/user/m0/r96/runtime-text/assets/'+sys.argv[1]+'/';b=Image.new('RGB',(512*4,512),(76,75,80))
import os
for i,s in enumerate(('walk_side6','walk_down4','walk_up4','atk_side6')):
    im=Image.open(R+s+'.webp').convert('RGBA');c=im.crop((512*(3 if s=='atk_side6' else 0),0,512*(4 if s=='atk_side6' else 1),512));b.paste(c,(512*i,0),c)
b.save(sys.argv[2])
P
