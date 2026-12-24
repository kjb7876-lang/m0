# 5부 흐르는 띠(가로로 되풀이, 가로:세로 = 2:1): 검은 모래 물길, 명령이 지나는 신경, 공방 바닥의 관. 문 쪽으로 천천히 흐른다
import numpy as np,cv2,math,sys
from PIL import Image
W,H,Q=768,384,2;w,h=W*Q,H*Q;OUT='/tmp/w/bl/decal/'
rgb=lambda c:np.array([c>>16&255,c>>8&255,c&255],np.float32)
def wrapn(cx,cy,seed,o=4,g=.55):
    """가로로 이어지는 얼룩 0..1"""
    rs=np.random.RandomState(seed);s=np.zeros((h,w),np.float32);a=1;t=0
    for i in range(o):
        x,y=max(2,int(cx*2**i)),max(2,int(cy*2**i));G=rs.rand(y+3,x).astype(np.float32);G=np.concatenate([G]*3,1);b=cv2.resize(G,(w*3,int(h*(y+3)/y)),interpolation=cv2.INTER_CUBIC)[:h,w:2*w];s+=a*b;t+=a;a*=g
    s/=t;lo,hi=np.percentile(s,1),np.percentile(s,99);return np.clip((s-lo)/(hi-lo),0,1)
def save(name,c,a,q=88):
    o=np.dstack([np.clip(c,0,255)*a[...,None],a*255]);r=cv2.resize(o.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA);A=r[...,3:]/255;C=np.where(A>1/255,r[...,:3]/np.maximum(A,1/255),0);Image.fromarray(np.clip(np.dstack([C,A*255]),0,255).astype(np.uint8),'RGBA').save(OUT+name+'.webp',quality=q,method=6);print(name)
y,x=np.mgrid[0:h,0:w].astype(np.float32);v=y/h*2-1;u=x/w
def spots(rs,n,vr,l,t,img,al,col,amax=1.):
    """흐름 방향으로 늘어난 알갱이(가로로 이어진다)"""
    for _ in range(n):
        X,Y=rs.uniform(0,w),h*(.5+.5*rs.uniform(-vr,vr));L=rs.uniform(*l)*w;T=rs.uniform(*t)*h;K=np.zeros((h,w),np.uint8)
        for k in(-1,0,1):cv2.ellipse(K,((X+k*w)*16//1 and (int((X+k*w)*16),int(Y*16))),(int(L*16),int(T*16)),0,0,360,255,-1,cv2.LINE_AA,4)
        m=K.astype(np.float32)/255*rs.uniform(.45,amax);img+= (rgb(col)-img)*m[...,None]
def sand():
    rs=np.random.RandomState(5);e=wrapn(5,2,1,5);e2=wrapn(26,10,2,3);d=np.abs(v+(wrapn(2,1.2,9,2)-.5)*.16)+(e-.5)*.34+(e2-.5)*.16;a=np.clip((.80-d)/.20,0,1)**.8
    n=wrapn(3,9,3,5);f=wrapn(90,50,4,2);rip=.5+.5*np.sin(v*17+n*7+2*np.pi*2*u+wrapn(4,3,6,3)*5);k=np.clip(.16+.44*rip+.34*(f-.5)+.24*(n-.4),0,1)[...,None];c=rgb(0x0f0d13)*(1-k)+rgb(0x3a3442)*k
    g=np.clip(1-np.abs(d-.60)/.13,0,1)[...,None]*.42;c=c*(1-g)+rgb(0x5b5262)*g                      # 도톰한 물길 가장자리
    for q,(b,col) in enumerate(((.0,0xd9a24c),(.34,0xa87b38),(-.30,0xa87b38))):                      # 빛줄기: 끊겼다 이어지는 금빛
        yy=b+.09*np.sin(2*np.pi*(u+.13*q))+.05*np.sin(2*np.pi*(2*u+.3*q));m=np.clip(1-np.abs(v-yy)/(.030 if q==0 else .018),0,1)*np.clip(wrapn(6,1.2,20+q,3)*2.4-.75,0,1);c=c+(rgb(col)-c)*(m*.85)[...,None]
    spots(rs,120,.55,(.0016,.0040),(.004,.008),c,a,0xe8bc66);spots(rs,60,.62,(.0012,.0025),(.003,.006),c,a,0xfff0c8)
    save('p5-flow-sand',c,a*.97)
    A=np.zeros((h,w),np.float32);C=np.zeros((h,w,3),np.float32)+rgb(0xffb640)                         # 모래에 섞인 빛 알갱이와 가는 빛줄기(더하기로 섞는다)
    for q,b in enumerate((0,.32,-.30)):yy=b+.09*np.sin(2*np.pi*(u+.13*q))+.05*np.sin(2*np.pi*(2*u+.3*q));A=np.maximum(A,np.clip(1-np.abs(v-yy)/(.05 if q==0 else .03),0,1)*np.clip(wrapn(6,1.2,20+q,3)*2.6-1.0,0,1)*(.75 if q==0 else .5))
    for _ in range(90):
        X,Y=rs.uniform(0,w),h*(.5+.5*rs.uniform(-.55,.55));R=rs.uniform(.010,.020)*h;K=np.zeros((h,w),np.uint8);[cv2.circle(K,(int((X+k*w)*16),int(Y*16)),int(R*16),255,-1,cv2.LINE_AA,4) for k in(-1,0,1)];A=np.maximum(A,K.astype(np.float32)/255*rs.uniform(.5,1))
    save('p5-flow-gold',C,A)
def drain():
    """물길이 시작되는 둥근 쇠 배수구"""
    N=768;g=np.linspace(-1,1,N,dtype=np.float32);X,Y=np.meshgrid(g,g);r=np.hypot(X,Y);c=np.zeros((N,N,3),np.float32)+rgb(0x4b4e58);l=np.clip(.80-.35*(X+Y),.4,1.25);c*=l[...,None];inn=r<.70;bar=(np.abs(((Y*4.5)%1)-.5)<.24)&(r<.66);c[inn]=rgb(0x10131a);c[bar]=rgb(0x6a6e79)*.9
    for a in np.arange(8)*np.pi/4+.2:c[np.hypot(X-.82*np.cos(a),Y-.82*np.sin(a))<.05]=rgb(0x9aa0ac)
    e=np.clip(1-np.abs(r-.70)/.02,0,1)+np.clip(1-np.abs(r-.94)/.02,0,1);c=c+(rgb(0x101116)-c)*np.clip(e,0,1)[...,None];o=np.dstack([c*np.clip((.96-r)/.02,0,1)[...,None],np.clip((.96-r)/.02,0,1)*255]);q=cv2.resize(o,(256,256),interpolation=cv2.INTER_AREA);A=q[...,3:]/255;Image.fromarray(np.clip(np.dstack([np.where(A>1/255,q[...,:3]/np.maximum(A,1/255),0),A*255]),0,255).astype(np.uint8),'RGBA').save(OUT+'p5-drain.webp',quality=90,method=6)
def nerve():
    c=np.zeros((h,w,3),np.float32)+rgb(0x2b2440);yy=.07*np.sin(2*np.pi*u)+.035*np.sin(4*np.pi*u+1);d=np.abs(v-yy);seg=np.abs(((u*4)%1)-.5)*2;R=.40-.13*np.clip((seg-.80)/.20,0,1)**1.5   # 말이집 네 마디
    a=np.clip((R-d)/.035,0,1);t=np.clip(d/R,0,1);sh=np.sqrt(np.clip(1-t*t,0,1));side=np.clip(.5-(v-yy)/R*.5,0,1);c=rgb(0x3a3158)*(1-sh[...,None])+rgb(0x8f80b8)*sh[...,None];c=c*(.62+.52*side[...,None]);fib=.5+.5*np.sin((v-yy)*70+wrapn(3,6,31,3)*5);c*=(.90+.16*fib)[...,None]
    nd=np.clip((seg-.90)/.08,0,1)*a;c=c+(rgb(0x1a1528)-c)*(nd*.8)[...,None]
    core=np.clip(1-np.abs(v-yy)/.075,0,1);c=c+(rgb(0x4d6f9e)-c)*(core*.7)[...,None]
    o=np.clip((R+.045-d)/.03,0,1)*.9;c=np.where((a>.02)[...,None],c,rgb(0x15111f));save('p5-flow-nerve',c,np.maximum(a,o))
    p=np.clip(1-np.abs(((u*1)%1)-.5)/.15,0,1);k=np.clip(1-np.abs(v)/.10,0,1)**.7*p;g=np.clip(1-np.abs(v)/.40,0,1)**2*p**1.5*.5;A=np.clip(k+g,0,1);save('p5-flow-pulse',np.zeros((h,w,3),np.float32)+rgb(0x9fe0ff)*(1-k)[...,None]+rgb(0xe8fbff)*k[...,None],A)   # 신경을 타고 가는 신호(더하기로 섞는다)
def pipe():
    rs=np.random.RandomState(8);c=np.zeros((h,w,3),np.float32)+rgb(0x24262c);A=np.abs(v);a=np.clip((.86-A)/.03,0,1)
    rail=(A>.56);t=np.clip((A-.56)/.30,0,1);s=np.sin(t*np.pi);c=np.where(rail[...,None],rgb(0x50545e)*(1-s[...,None])+rgb(0xb4bac4)*s[...,None]*np.where(v<0,1.15,.85)[...,None],c)
    n=wrapn(3,8,3,5);wv=.5+.5*np.sin(v*20+n*7+4*np.pi*u);k=np.clip(.15+.5*wv+.3*(wrapn(60,40,5,2)-.5),0,1)[...,None];liq=rgb(0x07090e)*(1-k)+rgb(0x18242f)*k;c=np.where(rail[...,None],c,liq)
    for q in range(3):
        yy=-.28+.28*q+.05*np.sin(2*np.pi*(u+.3*q));m=np.clip(1-np.abs(v-yy)/.026,0,1)*np.clip(wrapn(5,1.2,40+q,3)*2.6-.9,0,1);c=c+(rgb(0x8fc6f2)-c)*(m*.8*(~rail))[...,None]
    for i in range(7):                                                                             # 떠내려가는 편지 조각
        X=(i+.5)/7*w+rs.uniform(-20,20);Y=h*(.5+rs.uniform(-.17,.17));g=rs.uniform(-.6,.6);r=np.array([[-1,-.7],[1,-.7],[1,.7],[-1,.7]])*rs.uniform(17,26);R=np.array([[math.cos(g),-math.sin(g)],[math.sin(g),math.cos(g)]]);P=r@R.T+[X,Y];K=np.zeros((h,w),np.uint8);[cv2.fillConvexPoly(K,((P+[j*w,0])*16).astype(np.int32),255,cv2.LINE_AA,4) for j in(-1,0,1)];m=K.astype(np.float32)/255;c=c+(rgb(0xd8d2c0 if i%3 else 0xd9a66a)-c)*(m*.9)[...,None]
        for z in(-.3,.1):
            q0,q1=np.array([[-.65,z],[.5,z]])*np.abs(r).max()@R.T+[X,Y];K=np.zeros((h,w),np.uint8);cv2.line(K,tuple(int(e*16) for e in q0),tuple(int(e*16) for e in q1),255,3,cv2.LINE_AA,4);c=c+(rgb(0x4a5568)-c)*(K.astype(np.float32)/255*.8)[...,None]
    e=np.clip(1-np.abs(A-.56)/.035,0,1)+np.clip(1-np.abs(A-.85)/.035,0,1);c=c+(rgb(0x121318)-c)*np.clip(e,0,1)[...,None]*.9
    for i in range(0):                                                                             # 못은 그리지 않는다(물길과 함께 흘러가 보인다)
        for s_ in(-1,1):
            K=np.zeros((h,w),np.uint8);cv2.circle(K,(int((i+.5)/8*w*16),int(h*(.5+.5*s_*.71)*16)),int(9*16),255,-1,cv2.LINE_AA,4);m=K.astype(np.float32)/255;c=c+(rgb(0x2b2e35)-c)*m[...,None];K[:]=0;cv2.circle(K,(int((i+.5)/8*w*16)-32,int(h*(.5+.5*s_*.71)*16)-40),int(5*16),255,-1,cv2.LINE_AA,4);c=c+(rgb(0xb9c0ca)-c)*(K.astype(np.float32)/255*.8)[...,None]
    save('p5-flow-pipe',c,a);A2=np.zeros((h,w),np.float32);C=np.zeros((h,w,3),np.float32)+rgb(0x9ed4ff)      # 물 위의 푸른 빛줄기(더하기로 섞는다)
    for q in range(3):
        yy=-.28+.28*q+.05*np.sin(2*np.pi*(u+.3*q));A2=np.maximum(A2,np.clip(1-np.abs(v-yy)/.05,0,1)*np.clip(wrapn(5,1.2,40+q,3)*2.6-1.0,0,1)*.9)
    glo=np.clip(1-np.abs(v)/.50,0,1)*np.clip(wrapn(3,1,51,3)*1.6-.5,0,1)*.32;save('p5-flow-ink',C,np.clip(A2+glo,0,1))
def wire():
    """작업장 바닥의 전선 묶음: 검은 피복 세 가닥과 놋쇠 조임쇠"""
    c=np.zeros((h,w,3),np.float32)+rgb(0x131117);a=np.zeros((h,w),np.float32)
    for q,(b,R,col) in enumerate(((-.27,.15,0x57525f),(.27,.15,0x4c4854),(0,.19,0x6e3a34))):
        yy=b+.035*np.sin(2*np.pi*(u+.31*q))+.02*np.sin(4*np.pi*u+q);d=np.abs(v-yy);m=np.clip((R-d)/.03,0,1);t=np.clip((v-yy)/R,-1,1);sh=np.clip(.95-.55*(t+.35)**2-.25*np.clip(t,0,1),.18,1.1);o=np.clip((R+.05-d)/.03,0,1)*.92;c=c+(rgb(0x131117)-c)*o[...,None];a=np.maximum(a,o);cc=rgb(col)*sh[...,None];c=c+(cc-c)*m[...,None];a=np.maximum(a,m)
    for x0 in(.18,.68):
        m=np.clip((.022-np.abs(u-x0))/.004,0,1)*np.clip((.52-np.abs(v))/.03,0,1);o=np.clip((.028-np.abs(u-x0))/.004,0,1)*np.clip((.56-np.abs(v))/.03,0,1);s_=np.clip(1.05-.8*(v+.25)**2,.35,1.1);c=c+(rgb(0x131117)-c)*o[...,None];c=c+(rgb(0x9a7c44)*s_[...,None]-c)*m[...,None];a=np.maximum(a,o)
    save('p5-flow-wire',c,a);yy=.035*np.sin(2*np.pi*(u+.62))+.02*np.sin(4*np.pi*u+2)
    p=np.clip(1-np.abs(((u*2)%1)-.5)/.22,0,1);k=np.clip(1-np.abs(v)/.08,0,1)**.7*p;g=np.clip(1-np.abs(v)/.42,0,1)**2*p**1.5*.45;save('p5-flow-rpulse',np.zeros((h,w,3),np.float32)+rgb(0xff6a48)*(1-k)[...,None]+rgb(0xffd0a8)*k[...,None],np.clip(k+g,0,1))
if __name__=='__main__':
    for f in(sand,nerve,pipe,wire,drain):
        if len(sys.argv)<2 or f.__name__ in sys.argv:f()
    o=Image.new('RGB',(1536,1536),(120,112,98))
    for i,k in enumerate(('sand','nerve','pipe','wire')):
        m=Image.open(OUT+f'p5-flow-{k}.webp')
        for j in range(2):o.paste(m,(j*768,i*384),m)
    o.save('/tmp/w/r17/sheets/f_p5.jpg',quality=88)
