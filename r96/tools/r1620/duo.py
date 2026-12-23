import sys
from PIL import Image
o,*n=sys.argv[1:];W=980;ims=[Image.open(f'/tmp/w/out/{a}.jpg').resize((W,int(W*9/16)),1) for a in n];c=Image.new('RGB',(W*2+6,(len(n)+1)//2*(ims[0].height+6)))
for i,m in enumerate(ims):c.paste(m,((i%2)*(W+6),i//2*(m.height+6)))
c.save('/tmp/w/out/'+o,quality=90)
