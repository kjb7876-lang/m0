# 문짝 공방: 정면 쌍문 한 장(1024×704, 가운데 512 가 이음매). 벽 그림과 같은 높이그림 → 손그림 마감. 좌표: x 0..4.5, y 0..3.09(바닥 0)
from tk2 import *
H=T*704/1024;M=T/2
OUT='/tmp/w/bl/doors'
def both(f): f(lambda x:x,1);f(lambda x:T-x,-1)
def R(s,X,x0,y0,x1,y1,*a,**k): x0,x1=sorted((X(x0),X(x1)));return s.box(x0,y0,x1,y1,*a,**k)
def Pg(s,X,pts,*a,**k): return s.add(s.mask([(X(x),y) for x,y in pts]),*a,**k)
def arch(x0,y0,x1,y1,rise=None,n=18):
    """위가 둥근 창틀 모양"""
    w=(x1-x0)/2;r=rise or w;c=(x0+x1)/2;return [(x0,y0),(x1,y0)]+[(c+w*math.cos(a),y1-r+r*math.sin(a)) for a in np.linspace(0,math.pi,n)]
def bolts(s,pts,r=.028,c=0xb0a48c): 
    for x,y in pts:s.disc(x,y,r*1.35,0x16110f,-.004,.004);s.disc(x,y,r,c,.018,r*.8)
def seam(s,c=0x0b0809,w=.035): s.box(M-w/2,0,M+w/2,H,c,-.05,.01)
def ground(s,h=.35,k=.30):
    y=np.linspace(1,0,S,dtype=np.float32)*T;s.tone((1-k*np.clip(1-y/h,0,1))[:,None]*np.ones((1,S),np.float32));top=np.clip((y-(H-.30))/.30,0,1);return s.tone((1-.22*top)[:,None]*np.ones((1,S),np.float32))
def save(s,n,q=88,**k):
    ground(s);o=s.finish(**k)[1024-704:];os.makedirs(OUT,exist_ok=True);f=f'{OUT}/{n}.webp';Image.fromarray((o*255+.5).astype(np.uint8)).save(f,quality=q,method=6);print(n,os.path.getsize(f)//1024,'KB')
def board(names,out,cols=3):
    ims=[Image.open(f'{OUT}/{n}.webp') for n in names];r=(len(ims)+cols-1)//cols;o=Image.new('RGB',(620*cols,430*r),(30,28,30))
    for i,im in enumerate(ims):o.paste(im.resize((600,412)),(10+620*(i%cols),9+430*(i//cols)))
    o.save(out,quality=88)
