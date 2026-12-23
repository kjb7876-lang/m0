# R-07 바닥 깔개: 눈 위 발자국 두 줄, 횡단보도, 검은 물웅덩이, 흰 도화지, 붉은 진액 자국
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
import os,math
OUT='/tmp/w/bl/decal';os.makedirs(OUT,exist_ok=True);rs=np.random.RandomState(7);K=52
def noise(w,h,c,seed=0):
    r=np.random.RandomState(seed);a=np.zeros((h,w));amp=1
    for s in(c,c//2,c//4):
        s=max(3,s);g=r.rand(h//s+3,w//s+3).astype('f4');a+=amp*np.asarray(Image.fromarray(g).resize((w,h),3));amp*=.5
    return (a-a.min())/(a.max()-a.min())
def save(rgb,al,name):
    im=np.dstack([np.clip(rgb,0,255),np.clip(al,0,1)*255]).astype('u1');Image.fromarray(im,'RGBA').save(f'{OUT}/{name}.webp',quality=88,method=6);print(name,im.shape)
def footprints(L=12,W=2.6):
    S=3;im=Image.new('L',(int(L*K*S),int(W*K*S)),0);d=ImageDraw.Draw(im);k=K*S
    def sole(x,y,l,w,a=0):
        d.ellipse((x*k,(y-w/2)*k,(x+l*.62)*k,(y+w/2)*k),fill=255);d.rounded_rectangle(((x-l*.36)*k,(y-w*.42)*k,(x+l*.02)*k,(y+w*.42)*k),int(w*.4*k),fill=235)
    for lane,(cy,st,l,w,ph) in enumerate(((.62,1.02,.36,.155,.35),(1.86,.74,.25,.115,.55))):   # 어른의 큰 발자국 한 줄, 아이의 작은 발자국 한 줄
        x=ph;i=0
        while x<L-.3: sole(x,cy+(.15 if i%2 else -.15)*(1 if lane==0 else .72)+.05*math.sin(x*.8+lane*2),l,w);x+=st*.5;i+=1
    m=np.asarray(im.filter(ImageFilter.GaussianBlur(2.2)).resize((int(L*K),int(W*K)),1)).astype('f4')/255
    up=np.roll(np.roll(m,2,0),2,1);rim=np.clip(up-m,0,1);rgb=np.zeros(m.shape+(3,));rgb[...]=(74,84,104);rgb+=rim[...,None]*np.array((90,92,96));save(rgb,m*.62+rim*.28,'footprints')
def crosswalk(L=11,W=4.4):
    w,h=int(L*K),int(W*K);a=np.zeros((h,w));n=9;p=w/n
    for i in range(n): a[:,int(i*p+p*.22):int(i*p+p*.80)]=1
    wear=noise(w,h,60,2);cr=noise(w,h,14,5);m=a*np.clip(1.35-1.25*wear,0,1)*np.clip(1.3-.8*cr,0,1);e=np.minimum(1,np.minimum(np.arange(h),np.arange(h)[::-1])/6.)[:,None];rgb=np.zeros((h,w,3));rgb[...]=(150,147,138);save(rgb,np.asarray(Image.fromarray((m*e*255).astype('u1')).filter(ImageFilter.GaussianBlur(.8)))/255*.62,'crosswalk')
def puddle(name,W,H,seed,col,sheen):
    w,h=int(W*K),int(H*K);y,x=np.mgrid[0:h,0:w];u=(x/w-.5)*2;v=(y/h-.5)*2;an=np.arctan2(v,u);r=np.hypot(u,v);R=.80+.07*np.sin(3*an+seed)+.05*np.sin(5*an+seed*2)+.03*np.sin(8*an+seed*3);t=np.clip((R-r)/.06,0,1);t=t*t*(3-2*t);rim=np.clip(1-abs(R-r)/.035,0,1)
    g=np.clip(1-np.hypot(u+.22,(v+.28)*1.6)/.62,0,1)**2*noise(w,h,90,int(seed*10));rgb=np.zeros((h,w,3))+np.array(col);rgb+=g[...,None]*np.array(sheen)+rim[...,None]*np.array(sheen)*.35;save(rgb,t*.86,name)
def paper(W=15,H=15,n=5):
    """이어 붙인 흰 도화지 바닥: 가장자리는 찢기고 땅이 비친다"""
    k=40;w,h=int(W*k),int(H*k);y,x=np.mgrid[0:h,0:w];u=(x/w-.5)*2;v=(y/h-.5)*2;an=np.arctan2(v,u);d=np.maximum(abs(u),abs(v))*.55+np.hypot(u,v)*.45;R=.84+.035*np.sin(5*an+1)+.03*np.sin(9*an+2)+.05*(noise(w,h,40,3)-.5);t=np.clip((R-d)/.012,0,1);f=noise(w,h,120,4);g=noise(w,h,6,6)
    L=118+16*(f-.5)+7*(g-.5);c=w/n
    for i in range(1,n): L-=16*np.exp(-((x-i*c+4*np.sin(y/60+i))/1.6)**2)+16*np.exp(-((y-i*c+4*np.sin(x/70+i))/1.6)**2)
    rim=np.clip(1-(R-d)/.05,0,1)*t;L-=26*rim;rgb=np.dstack([L*1.0,L*.985,L*.93]);save(rgb,t*.80,'drawpaper')
if __name__=='__main__': footprints();crosswalk();puddle('blackwater',9,6.4,1.3,(10,12,17),(46,56,72));puddle('blacksap',5.2,3.4,4.1,(24,9,12),(70,34,36));paper()
def shade(name,W,H,polys,blur=.22,a=.62,k=40):
    """뿌리·줄기 모양대로 진 그늘(네모·둥근 그림자 없이)"""
    im=Image.new('L',(int(W*k),int(H*k)),0);d=ImageDraw.Draw(im)
    for P,w0,w1 in polys:
        n=24
        for i in range(n+1):
            t=i/n*(len(P)-1);j=min(int(t),len(P)-2);u=t-j;x=P[j][0]+(P[j+1][0]-P[j][0])*u+W/2;y=P[j][1]+(P[j+1][1]-P[j][1])*u+H/2;r=(w0+(w1-w0)*i/n);d.ellipse(((x-r)*k,(y-r)*k,(x+r)*k,(y+r)*k),fill=255)
    m=np.asarray(im.filter(ImageFilter.GaussianBlur(blur*k))).astype('f4')/255;save(np.zeros(m.shape+(3,))+np.array((5,5,7)),m*a,name)
if __name__=="__main__":
  ang=[-172,-140,-108,-66,-34,-6,88,120,152];L=(3.6,3.1,3.7,3.2,3.5,3.9,3.3,3.6,3.4)
  shade('rootshade',10,10,[([(0,0),(.01,0)],2.15,2.15)]+[([(1.2*math.cos(math.radians(a)),1.2*math.sin(math.radians(a))),(l*.95*math.cos(math.radians(a)),l*.95*math.sin(math.radians(a)))],.75,.14) for a,l in zip(ang,L)])
  shade('logshade',15,6,[([(5.4,.25),(2,.3),(-1.3,.2),(-5.5,.1)],1.35,.55)]+[([(x,y*.6),(x+dx,y+dy)],.30,.10) for x,y,dx,dy in((-.8,.75,-1.0,1.3),(-3.4,.5,-1.5,1.3),(-4.4,-.35,-1.5,-1.0))])
