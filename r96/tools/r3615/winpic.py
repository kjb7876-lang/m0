# p_win_day / p_win_night 창밖 그림: 저녁 바다, 달밤의 눈밭
import numpy as np,cv2
W,H=636,1128
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);rs=np.random.RandomState(5)
def grad(st):y=yy/H;return np.dstack([np.interp(y,[s[0] for s in st],[s[1][i] for s in st]) for i in range(3)]).astype(np.float32)
def fbm(sx,sy,n=5,seed=1):
    r=np.random.RandomState(seed);o=np.zeros((H,W),np.float32);a=1
    for i in range(n):o+=a*cv2.resize(r.rand(max(2,int(H/sy)+2),max(2,int(W/sx)+2)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC);sx/=2;sy/=2;a*=.55
    return (o-o.min())/(o.max()-o.min())
ss=lambda a,b,v:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
mix=lambda im,c,m:im*(1-m[...,None])+np.float32(c)*m[...,None]
def save(n,im):
    im=np.clip(im,0,255);g=im@np.float32((.3,.59,.11));im=(g[...,None]+(im-g[...,None])*.80)*.80;cv2.imwrite(f'/tmp/w/r17/pano/{n}.png',np.clip(im,0,255).astype(np.uint8)[...,::-1])
hz=int(H*.60)
im=grad([(0,(120,84,122)),(.22,(196,116,112)),(.42,(244,170,112)),(.60,(255,218,150)),(1,(255,218,150))]);sx_,sy_=W*.64,H*.52
im+=np.float32((90,60,20))*(np.clip(1-np.hypot(xx-sx_,yy-sy_)/420,0,1)**2)[...,None]
c=fbm(300,70,6,3);m=ss(.50,.72,c)*ss(H*.55,H*.25,yy);im=mix(im,(246,170,140),m*.8);im=mix(im,(150,92,112),ss(.58,.80,np.roll(c,-14,0))*ss(H*.5,H*.2,yy)*.55)
im=mix(im,(255,246,206),ss(66,62,np.hypot(xx-sx_,yy-sy_)))
sea=grad([(0,(0,0,0)),(.60,(196,136,122)),(.68,(120,92,120)),(1,(52,50,84))]);w=fbm(150,9,5,8);sea*=(.78+.44*w)[...,None]
d=(yy-hz)/(H-hz);gl=np.exp(-((xx-sx_)/(34+150*np.clip(d,0,1)))**2)*ss(.50,.66,fbm(90,7,4,9));sea=mix(sea,(255,222,150),np.clip(gl*1.1,0,1));im=np.where((yy>hz)[...,None],sea,im);save('win_day',im)
im=grad([(0,(18,26,62)),(.35,(38,58,112)),(.60,(98,124,172)),(1,(98,124,172))]);n=fbm(260,120,5,4);im*=(.88+.24*n)[...,None]
for _ in range(170):
    x,y,b=rs.randint(W),rs.randint(int(H*.5)),rs.rand();cv2.circle(im,(x,y),1 if b<.8 else 2,(200+50*b,)*3,-1,cv2.LINE_AA)
mx,my=W*.27,H*.19;im+=np.float32((40,50,60))*(np.clip(1-np.hypot(xx-mx,yy-my)/230,0,1)**2)[...,None];im=mix(im,(250,248,226),ss(50,47,np.hypot(xx-mx,yy-my))*(1-ss(46,43,np.hypot(xx-mx+22,yy-my+10))))
r1=H*.52-120*fbm(210,2000,6,11)[0];r2=H*.60-80*fbm(150,2000,6,12)[0]
sn=fbm(40,60,5,13);im=mix(im,(92,112,156),(yy>r1).astype(np.float32));im=mix(im,(186,200,226),((yy>r1)&(yy<r1+60*sn+8)).astype(np.float32)*.8);im=mix(im,(66,84,128),(yy>r2).astype(np.float32));im=mix(im,(168,186,218),((yy>r2)&(yy<r2+44*sn+5)).astype(np.float32)*.7)
gy=H*.63+18*np.sin(xx/130);g=(yy>gy).astype(np.float32);snow=grad([(0,(0,0,0)),(.6,(168,186,220)),(1,(224,234,250))])*(.86+.2*fbm(260,60,5,15))[...,None];im=np.where((g>0)[...,None],snow,im)
def fir(x,y,h):
    cv2.ellipse(im,(int(x+h*.30),int(y)),(int(h*.42),int(h*.05)),0,0,360,(140,158,198),-1,cv2.LINE_AA)
    for k in range(7):
        t=k/7;w=h*.24*(t*.9+.16);a=y-h*(1-t)
        P=np.int32([(x,a-h*.10),(x+w,a+h*.10),(x+w*.4,a+h*.085),(x,a+h*.12),(x-w*.5,a+h*.085),(x-w,a+h*.10)]);cv2.fillPoly(im,[P],(30,44,70),cv2.LINE_AA);cv2.fillPoly(im,[np.int32([(x,a-h*.10),(x-w,a+h*.10),(x-w*.62,a+h*.03),(x-w*.12,a+h*.01)])],(176,194,224),cv2.LINE_AA)
    cv2.rectangle(im,(int(x-h*.02),int(y-h*.05)),(int(x+h*.02),int(y)),(34,30,40),-1)
im=np.ascontiguousarray(im.astype(np.float32))
for x,y,h in sorted([(60,790,150),(200,770,120),(330,800,170),(470,778,130),(585,800,160),(120,900,230),(400,930,260),(560,990,300),(250,1040,300)],key=lambda t:t[1]):fir(x,y,h)
save('win_night',im)
