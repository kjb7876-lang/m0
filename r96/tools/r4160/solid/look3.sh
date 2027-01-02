# look3.sh glb출력이름 모델 : 다섯 줄(기본 공격 셋, form1, form2)
cd /tmp/w; unset NODE_OPTIONS; export Z=${Z:-1}; B=/tmp/wtF/r96/runtime-text/assets/r1590/$2.glb; M=${3:-}
l(){ bash va/ex.sh $B l$1_$2.png 8 $3 >/dev/null 2>&1; }
l $1 1 "atk1$M:.3,.5,.66,.86 atk2$M:.3,.5,.66,.86" & l $1 2 "cast$M:.3,.5,.74,.98 form1$M:.5,1,1.5,2" & l $1 3 "form1$M:2.3,2.5,2.6,2.8 greet$M:.6,1.4,2.2,3" & wait; l $1 4 "form2$M:.4,.8,1.2,1.6,2,2.4,2.8,3" & l $1 5 "form2$M:3.14,3.2,3.5,4 kneel$M:.6,1,1.4,3.8" & wait
python3 -c "
from PIL import Image
I=[Image.open(f'/tmp/w/l$1_{i}.png') for i in range(1,6)];o=Image.new('RGB',(I[0].width,sum(i.height for i in I)));y=0
for i in I:o.paste(i,(0,y));y+=i.height
o.save('/tmp/w/look_$1.png')"
