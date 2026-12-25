# 여러 줄을 동시에: par.sh  "out clip yaw span cy cx cell times cols" …
cd /tmp/gt
i=0;for a in "$@";do i=$((i+1));set -- $a;( node cells.mjs /tmp/w/shd/_p$$_$i- "[[\"0\",\"$2\",$3,[$8],$7,$4,$5,$6]]" && python3 -I -c "
from PIL import Image,ImageDraw
import sys
a=Image.open('/tmp/w/shd/_p$$_$i-0.png').convert('RGB');n=a.width//a.height;h=a.height;t='$8'.split(',');c=int(sys.argv[1]);r=-(-n//c);o=Image.new('RGB',(c*h,r*h))
for i in range(n):o.paste(a.crop((i*h,0,(i+1)*h,h)),(i%c*h,i//c*h));ImageDraw.Draw(o).text((i%c*h+6,i//c*h+4),t[i],fill='yellow')
o.save('$1',quality=88)" ${9:-6} ) & done; wait; rm -f /tmp/w/shd/_p$$_*
