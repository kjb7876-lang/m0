cd /tmp/w; for w in $1; do bash q.sh $w "Idle,0,62,18,420,185;Attack,.38,62,18,420,185;Attack,.50,62,18,420,185;Attack,.64,62,18,420,185;Death,1,62,18,420,185" six 5 | cut -c1-90; done
python3 - $2 $1 <<'P'
import sys
from PIL import Image
I=[Image.open(f'/tmp/w/{w}/six.png').convert('RGB') for w in sys.argv[2:]]
W=max(i.width for i in I);o=Image.new('RGB',(W,sum(i.height for i in I)));y=0
for i in I:o.paste(i,(0,y));y+=i.height
o.resize((W*7//10,o.height*7//10)).save(f'/tmp/w/{sys.argv[1]}.png')
P
