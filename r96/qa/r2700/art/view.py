import sys,os;sys.path.insert(0,'/tmp/r1640/art')
from post import finish
from PIL import Image,ImageDraw
ns=sys.argv[2].split(',') if sys.argv[2]!='all' else sorted(os.listdir('/tmp/fx27/raw'));fs=[int(x) for x in sys.argv[3].split(',')];S=int(sys.argv[4]) if len(sys.argv)>4 else 200;C=int(sys.argv[5]) if len(sys.argv)>5 else 9
L=[(n,f) for n in ns for f in fs if os.path.exists(f'/tmp/fx27/raw/{n}/{f:02d}.png')];W=Image.new('RGB',(S*C,S*((len(L)+C-1)//C)),(104,100,92));g=ImageDraw.Draw(W)
for i,(n,f) in enumerate(L):
    im=finish(f'/tmp/fx27/raw/{n}/{f:02d}.png',S);x,y=i%C*S,i//C*S;W.paste(im,(x,y),im);g.text((x+4,y+4),n,fill=(255,255,120))
W.save(sys.argv[1],quality=88)
