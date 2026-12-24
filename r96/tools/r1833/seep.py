from paths33 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
src=open(HERE9+'/root.py').read();i=src.index("def lift(im");exec(src[:i])
from PIL import Image
W=Image.new("RGB",(2000,1000),(96,96,104));x=0;y=0
for n in sys.argv[2:]:
    im=np.clip(D[n]['im'],0,255).astype('uint8');q=Image.fromarray(im).convert('RGBA');s=min(320/q.width,320/q.height,2.2);q=q.resize((int(q.width*s),int(q.height*s)),3);W.paste(q,(x,y),q);x+=333;y,x=(y+333,0) if x>1700 else (y,x)
W.save(sys.argv[1],quality=90)
