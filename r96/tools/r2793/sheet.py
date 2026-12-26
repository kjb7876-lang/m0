import sys;from PIL import Image
import os;D=os.environ.get('D','o');o,c,*K=sys.argv[1:];c=int(c);I=[Image.open(f'/tmp/h/{D}/{k}.v.png').convert('RGB') for k in K];w,h=I[0].size;W=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for i,im in enumerate(I):W.paste(im,(i%c*w,i//c*h))
W.save(o,quality=88)
