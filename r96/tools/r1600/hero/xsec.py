# horizontal cuts through the sub mesh coloured by texture: python3 xsec.py hero out.jpg y y y ...
import sys;sys.path.insert(0,'/tmp/w/h')
from see import *
from PIL import Image,ImageDraw
h,out=sys.argv[1:3];ys=[float(v) for v in sys.argv[3:]];D=f'/tmp/w/h/{h}/';d=np.load(D+'sub.npz');w=np.load(D+'weld.npz');V,F=d['V'],d['F'];col=w['col'][d['src']];L=np.load(D+'L.npy')
pal=np.array([[230,215,150],[90,130,235],[240,150,130],[180,70,190],[235,80,150],[240,120,50],[240,120,50],[60,220,110],[60,220,110],[235,80,150],[60,210,220],[60,210,220]])
S=1500;W=620;o=[]
for y0 in ys:
    im=Image.new('RGB',(W,520),(28,28,28));dr=ImageDraw.Draw(im);t=V[F];s=t[:,:,1]-y0;k=np.flatnonzero((s.min(1)<0)&(s.max(1)>=0))
    for f in k:
        p=[]
        for a,b in((0,1),(1,2),(2,0)):
            if (s[f,a]<0)!=(s[f,b]<0):u=s[f,a]/(s[f,a]-s[f,b]);p.append(t[f,a]+(t[f,b]-t[f,a])*u)
        q=[(W/2+v[0]*S,260+v[2]*S) for v in p[:2]];c=tuple(int(min(255,v*330)) for v in col[f]);dr.line(q,fill=tuple(int(v) for v in pal[L[f]]),width=2);dr.line([(q[0][0],q[0][1]+0),(q[1][0],q[1][1]+0)],fill=c,width=0)
    for i in range(-4,5):dr.line((W/2+i*.05*S,0,W/2+i*.05*S,520),fill=(48,48,48));dr.text((W/2+i*.05*S+2,2),f'{i*.05:.2f}',fill=(120,120,120))
    for i in range(-3,4):dr.line((0,260+i*.05*S,W,260+i*.05*S),fill=(48,48,48));dr.text((2,260+i*.05*S),f'{i*.05:.2f}',fill=(120,120,120))
    dr.text((10,500),f'y={y0}',fill=(255,255,0));o.append(np.array(im))
while len(o)%4:o.append(o[-1]*0)
Image.fromarray(np.concatenate([np.concatenate(o[i:i+4],1) for i in range(0,len(o),4)])).save(out,quality=90)
