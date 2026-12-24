cd /tmp/w; venv/bin/python -c "
from PIL import Image
a=Image.open('$1/q.png').convert('RGB');b=Image.open('$1/gs.png').convert('RGB');b=b.resize((a.width,int(b.height*a.width/b.width)));W=Image.new('RGB',(a.width,a.height+b.height));W.paste(a,(0,0));W.paste(b,(0,a.height));W.save('$1/v.jpg',quality=90)"
