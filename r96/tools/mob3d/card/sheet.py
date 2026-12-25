import sys;from PIL import Image,ImageDraw
I=[(n,Image.open(f'/tmp/w/tmpv/s-{n}.png').convert('RGB')) for n in sys.argv[2:]];W=Image.new('RGB',(I[0][1].width,sum(i.height for _,i in I)));y=0;d=ImageDraw.Draw(W)
for n,i in I:W.paste(i,(0,y));d.text((4,y+3),n,fill=(255,230,120));y+=i.height
W.save(sys.argv[1])
