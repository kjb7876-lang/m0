import sys
from PIL import Image
out,W,F=sys.argv[1],int(sys.argv[2]),[int(x) for x in sys.argv[3].split(',')];N=sys.argv[4:];o=Image.new('RGB',(W*len(F),W*len(N)))
for r,n in enumerate(N):
    im=Image.open(f'out/c-{n}.jpg');s=im.width//8
    for c,f in enumerate(F): o.paste(im.crop((f%8*s,f//8*s,f%8*s+s,f//8*s+s)).resize((W,W),Image.LANCZOS),(c*W,r*W))
o.save(out,quality=90)
