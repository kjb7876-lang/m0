bash /tmp/h/v3.sh "$@" | cut -c1-90 >/dev/null; while [ $# -gt 0 ]; do /tmp/w/venv/bin/python -c "
from PIL import Image;import sys
a=[Image.open('/tmp/v_%s.png'%n).convert('RGB') for n in sys.argv[1:]];o=Image.new('RGB',(a[0].width,a[0].height*len(a)));[o.paste(x,(0,i*a[0].height)) for i,x in enumerate(a)];o.save('/tmp/w_%s.jpg'%sys.argv[1],quality=88)" $1 $2; shift; shift; done
