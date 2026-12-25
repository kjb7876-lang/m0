"""다듬은 원화를 크게, 50칸 자와 함께: zoomv.py out "v x0 y0 x1 y1 배율 X Y" …"""
from paths30 import OUT9,ART9,HERE9
import sys
from PIL import Image,ImageDraw
A=ART9+'/'
def on(v,b,z,bg=(96,112,140)):
    im=Image.open(A+v+'.png').convert('RGBA');g=Image.new('RGBA',im.size,bg+(255,));g.alpha_composite(im);g=g.convert('RGB').crop(b);g=g.resize((int(g.width*z),int(g.height*z)),3);d=ImageDraw.Draw(g)
    for x in range((b[0]+49)//50*50,b[2],50):
        for y in range((b[1]+49)//50*50,b[3],50):
            X,Y=(x-b[0])*z,(y-b[1])*z;d.line([(X-4,Y),(X+4,Y)],fill='cyan');d.line([(X,Y-4),(X,Y+4)],fill='cyan')
    for x in range((b[0]+49)//50*50,b[2],50):d.text(((x-b[0])*z+2,1),str(x),fill='yellow')
    for y in range((b[1]+49)//50*50,b[3],50):d.text((1,(y-b[1])*z-5),str(y),fill='yellow')
    return g
if __name__=='__main__':
    T=[]
    for a in sys.argv[2:]:
        q=a.split();g=on(q[0],[int(t) for t in q[1:5]],float(q[5]));T.append((g,int(q[6]),int(q[7])))
    o=Image.new('RGB',(max(x+g.width for g,x,y in T),max(y+g.height for g,x,y in T)))
    for g,x,y in T:o.paste(g,(x,y))
    o.save(sys.argv[1],quality=92);print(o.size)
