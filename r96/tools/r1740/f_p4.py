# 4부 띠(가로로 되풀이, 2:1): 수레바퀴 진흙길, 낙엽 숲길, 박석길, 약초 마을 흙길, 두 세계의 경계, 검은 안개, 밀물 거품, 성벽 물매
from f_p5 import *
def poly(img,al,P,c,a=1.,soft=0):
    """가로로 이어지는 다각형 하나"""
    K=np.zeros((h,w),np.uint8)
    for k in(-1,0,1):cv2.fillPoly(K,[np.round((np.array(P,np.float32)+[k*w,0])*16).astype(np.int32)],255,cv2.LINE_AA,4)
    m=K.astype(np.float32)/255
    if soft:m=cv2.GaussianBlur(np.concatenate([m]*3,1),(0,0),soft)[:,w:2*w]
    img+=(rgb(c)-img)*(m*a)[...,None];np.maximum(al,m*a,out=al);return m
def edge(seed,r=.78,s=.20,amp=(.36,.18)):
    e=wrapn(5,2,seed,5);e2=wrapn(24,10,seed+1,3);d=np.abs(v)+(e-.5)*amp[0]+(e2-.5)*amp[1];return np.clip((r-d)/s,0,1)**.8,d
def leafs(rs,n,img,al,cs,vr=.6,l=(.010,.018)):
    for _ in range(n):
        X,Y=rs.uniform(0,w),h*(.5+.5*rs.uniform(-vr,vr));a=rs.uniform(0,6.28);L=rs.uniform(*l)*w;c,s=math.cos(a),math.sin(a);P=[(X+c*L*q-s*L*r,Y+s*L*q+c*L*r) for q,r in((-1,0),(-.3,.34),(.4,.30),(1,0),(.4,-.30),(-.3,-.34))];poly(img,al,P,cs[rs.randint(len(cs))],rs.uniform(.75,1));poly(img,al,[(X-c*L,Y-s*L),(X-c*L+s*2,Y-s*L-c*2),(X+c*L*.8,Y+s*L*.8)],0x3a2c1c,.6)
def pebs(rs,n,img,al,cs,vr=.7,r=(.006,.016)):
    for _ in range(n):
        X,Y=rs.uniform(0,w),h*(.5+.5*rs.uniform(-vr,vr));R=rs.uniform(*r)*h*2;P=[(X+R*rs.uniform(.8,1.15)*math.cos(a),Y+R*.8*rs.uniform(.8,1.15)*math.sin(a)) for a in np.linspace(0,6.28,9)[:-1]];poly(img,al,[(x_+R*.18,y_+R*.30) for x_,y_ in P],0x1c1812,.55);c=int(cs[rs.randint(len(cs))]);poly(img,al,P,c);poly(img,al,[(X+(x_-X)*.55-R*.15,Y+(y_-Y)*.5-R*.18) for x_,y_ in P],min(0xffffff,c+0x141414),.7)
def dirt(seed,c0,c1,f=.35):
    n=wrapn(5,3,seed,5);q=wrapn(110,60,seed+3,2);k=np.clip(.10+.72*n+f*(q-.5),0,1)[...,None];return rgb(c0)*(1-k)+rgb(c1)*k
def mud():
    """수레바퀴 자국이 난 젖은 길"""
    rs=np.random.RandomState(4);a,d=edge(41);c=dirt(42,0x3c3022,0x7d6848)
    m=np.clip(1-np.abs(v)/.16,0,1)*np.clip(wrapn(16,6,47,4)*2.2-.6,0,1);c+=(rgb(0x66703c)*(.7+.5*wrapn(150,60,48,2)[...,None])-c)*(m*.85)[...,None]
    for q in(-.36,.36):
        yy=q+.045*np.sin(2*np.pi*u+q*9)+.02*np.sin(6*np.pi*u);k=np.clip(1-np.abs(v-yy)/.105,0,1);c*=(1-.52*k)[...,None];g=np.clip(1-np.abs(v-yy)/.060,0,1)*np.clip(wrapn(7,2,50+int(q*10),4)*3-1.35,0,1);c+=(rgb(0x7f8d98)-c)*(g*.75)[...,None];e=np.clip(1-np.abs(np.abs(v-yy)-.125)/.030,0,1);c+=(rgb(0x94805a)-c)*(e*.45)[...,None]
    pebs(rs,60,c,a*0+a,(0x8b8676,0x767264,0x9a917a),.62);save('p4-road-mud',c,a*.96)
def leafy():
    """낙엽이 밟힌 숲길"""
    rs=np.random.RandomState(6);a,d=edge(61);c=dirt(62,0x33261a,0x6d5236);A=a.copy()
    for x0,k_ in((w*.16,1),(w*.60,-1)):
        P=[(x0-70*k_,h*.04),(x0+40*k_,h*.33),(x0+10*k_,h*.60),(x0+190*k_,h*.97)];L=np.array([[np.interp(t,[0,.33,.66,1],[p[j] for p in P]) for j in(0,1)] for t in np.linspace(0,1,40)]);T=[16*(1-.55*t) for t in np.linspace(0,1,40)];U=[(x_-t,y_) for (x_,y_),t in zip(L,T)]+[(x_+t,y_) for (x_,y_),t in zip(L[::-1],T[::-1])];poly(c,A*0+1,[(x_+7,y_+4) for x_,y_ in U],0x1a120c,.5);poly(c,A*0+1,U,0x4a3626,.95);poly(c,A*0+1,[(x_-t*.4,y_) for (x_,y_),t in zip(L,T)]+[(x_+t*.05,y_) for (x_,y_),t in zip(L[::-1],T[::-1])],0x775a40,.7)
    leafs(rs,210,c,A,(0x9a6a30,0xb08a44,0x7c4a26,0x5d6a34,0x8a7a3e),.78);save('p4-road-leaf',c,np.maximum(a,(A>.5)*np.clip(a*2,0,1))*.97)
def stones(name,seed,cs,gap,nr=5,moss=0,base=None,vr=.62,sz=1.):
    """막돌을 깐 길: 돌마다 결과 그늘, 사이는 흙"""
    rs=np.random.RandomState(seed);a,d=edge(seed+1,.80,.16);c=dirt(seed+2,*(base or (0x3b3226,0x6b5c46)));A=a*.80;F=wrapn(130,64,seed+4,3);S=wrapn(9,5,seed+5,4);X0=0
    for j in range(nr):
        y0=h*(.5+.5*vr*((j+.5)/nr*2-1));x_=rs.uniform(0,80)
        x1=x_+w
        while x_<x1-60:
            L=min(rs.uniform(150,250)*sz,x1-x_);hh=h*vr/nr*.5*rs.uniform(.86,1.04)
            if x1-x_-L<90:L=x1-x_
            cx,cy=x_+L/2,y0+rs.uniform(-9,9);rx,ry=L/2-gap,hh-gap*.5;P=[(cx+rx*math.copysign(abs(math.cos(t))**.62,math.cos(t))*rs.uniform(.90,1.03),cy+ry*math.copysign(abs(math.sin(t))**.62,math.sin(t))*rs.uniform(.86,1.04)) for t in np.linspace(0,6.283,15)[:-1]];x_+=L
            if rs.rand()<.10:continue
            poly(c,A,[(p+6,q+9) for p,q in P],0x14110d,.75,3);t=c.copy();col=rgb(int(cs[rs.randint(len(cs))]))*rs.uniform(.90,1.10);tex=(col*(.74+.34*F[...,None]+.22*S[...,None]));K=np.zeros((h,w),np.uint8)
            for k in(-1,0,1):cv2.fillPoly(K,[np.round((np.array(P,np.float32)+[k*w,0])*16).astype(np.int32)],255,cv2.LINE_AA,4)
            m=K.astype(np.float32)/255;c+=(tex-c)*m[...,None];np.maximum(A,m,out=A);er=cv2.GaussianBlur(np.concatenate([m]*3,1),(0,0),7)[:,w:2*w];lit=np.clip(m-np.roll(np.roll(er,9,0),6,1),0,1);sh=np.clip(m-np.roll(np.roll(er,-9,0),-6,1),0,1);c+=(rgb(0xe8dfc8)-c)*(lit*.42)[...,None];c*=(1-sh*.52)[...,None]
    if moss:m=np.clip(wrapn(14,7,seed+8,5)*2.6-1.55,0,1)*moss;c+=(rgb(0x5d6a3c)*(.7+.5*F[...,None])-c)*m[...,None]
    save(name,c,A)
def seamline():
    """두 세계의 경계: 왼쪽은 서양 성의 다듬은 판석 끝, 오른쪽은 다진 마당 흙과 짚. 사이로 빛이 샌다"""
    rs=np.random.RandomState(9);mid=.07*np.sin(2*np.pi*u)+.05*np.sin(4*np.pi*u+1)+.10*(wrapn(12,1.2,91,4)-.5);A=np.zeros((h,w),np.float32);c=dirt(92,0x3b3226,0x7a6a4e);a,_=edge(93,.86,.16);F=wrapn(130,64,95,3)
    X=0;L=[]
    for j in range(3):
        x_=-60*j
        while x_<w-1-60*j:
            l=rs.uniform(150,230);L.append((x_,j,l));x_+=l
    for x_,j,l in L:
        y0,y1=h*(.5-.5*(.92-.30*j)),h*(.5-.5*(.64-.30*j))
        if j==0 and rs.rand()<.45:continue
        P=[(x_+6,y0+rs.uniform(0,10)),(x_+l-6,y0+rs.uniform(0,10)),(x_+l-6-rs.uniform(0,9),y1-5),(x_+6+rs.uniform(0,9),y1-5)];col=int((0x7f8794,0x6d7582,0x8f959c)[rs.randint(3)]);poly(c,A,[(p+5,q+8) for p,q in P],0x101216,.7,3);poly(c,A,P,col);poly(c,A,[(p*.5+(P[0][0]+P[2][0])*.25,q*.45+(P[0][1]+P[2][1])*.275) for p,q in P],min(0xffffff,col+0x0a0a0a),.5)
    right=np.clip((v-mid)/.05,0,1);A=np.maximum(A*np.clip((mid-v)/.04+.6,0,1),a*right);c*=(.80+.40*F)[...,None];leafs(rs,70,c,A*0+1,(0xb39a58,0x9a8448),.95,(.007,.013))
    k=np.clip(1-np.abs(v-mid)/.085,0,1);c+=(rgb(0x0a0d14)-c)*np.clip(k*2,0,1)[...,None];A=np.maximum(A,np.clip(k*2,0,1));g=np.clip(1-np.abs(v-mid)/.036,0,1);c+=(rgb(0xbfe0ff)-c)*g[...,None];save('p4-seam',c,A*.97)
    e=np.clip(1-np.abs(v-mid)/.34,0,1)**2*.6+g*.7;save('p4-seam-glow',np.zeros((h,w,3),np.float32)+rgb(0x9ccfff),np.clip(e,0,1))
def mist():
    """바닥을 기는 검은 안개"""
    n=wrapn(3,2.4,101,5);n2=wrapn(9,6,102,4);d=np.abs(v)+(n-.5)*.9+(n2-.5)*.35;a=np.clip((.72-d)/.62,0,1)**1.3;k=np.clip(n2*1.2-.2,0,1)[...,None];c=rgb(0x0b0d14)*(1-k)+rgb(0x2b3040)*k;save('p4-mist',c,a*.80)
def surf():
    """밀물: 위쪽은 검푸른 바다, 아래로 갈수록 얇아지며 흰 거품 줄이 두 겹 남는다"""
    n=wrapn(4,1.4,111,4);n2=wrapn(16,5,112,4);line=.42+.22*(n-.5)*2;t=v-line;sea=np.clip(-t/.10,0,1);dep=np.clip((-t)/1.1,0,1);wv=.5+.5*np.sin(v*34+wrapn(5,3,113,4)*9);c=rgb(0x3c5560)*(1-dep[...,None])+rgb(0x111d29)*dep[...,None];c+=(rgb(0x6d8794)-c)*(np.clip(wv*1.6-1.05,0,1)*.45)[...,None];a=sea*(.52+.42*dep)
    for o,wd,al in((.0,.055,.95),(-.26,.035,.6),(.20,.020,.35)):
        q=np.abs(t-o+(n2-.5)*.10);f=np.clip(1-q/wd,0,1)*np.clip(n2*2.6-.55 if o else n2*2+.1,0,1);c+=(rgb(0xd5dedb)-c)*np.clip(f*1.3,0,1)[...,None];a=np.maximum(a,f*al)
    wet_=np.clip(1-np.abs(t-.14)/.24,0,1)*.42;m=wet_>a;c=np.where(m[...,None],rgb(0x2b2a26),c);a=np.maximum(a,wet_);save('p4-surf',c,a*np.clip((1-np.abs(v))/.05,0,1)**.5)
def rag():
    """성벽 위 빗물: 물매를 따라 흐르는 얇은 물줄기"""
    a,d=edge(121,.62,.5,(.7,.3));n=wrapn(4,14,122,4);k=np.clip(n*2.4-.9,0,1)[...,None];c=rgb(0x232a35)*(1-k)+rgb(0x8a9bac)*k;save('p4-rain',c,a*(.45+.35*k[...,0]))
ALL=dict(mud=mud,leaf=leafy,stone=lambda:stones('p4-road-stone',71,(0x8e8a80,0x7a786f,0xa09a8b,0x6f7276),10,4,.35,(0x46402f,0x7d7258)),yard=lambda:stones('p4-road-yard',81,(0x7d7a70,0x92897a,0x6c6b66),16,3,.6,(0x43382a,0x7d694c),.50,.8),seam=seamline,mist=mist,surf=surf,rain=rag)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
    L='p4-road-mud p4-road-leaf p4-road-stone p4-road-yard p4-seam p4-seam-glow p4-mist p4-surf p4-rain'.split();o=Image.new('RGB',(3*640,3*326),(92,98,80))
    for i,n in enumerate(L):
        m=Image.open(OUT+n+'.webp').convert('RGBA').resize((632,316));o.paste(m,((i%3)*640,(i//3)*326),m)
    o.save('/tmp/w/r17/sheets/f_p4.jpg',quality=88)
