# M-1~M-3 바닥 깔개 그림
from tk2 import *
from dec17 import save,poly
import cv2,sys
def tostamp(name,f,alpha=None,size=640,q=86):
    a=cv2.resize(f,(size,size),interpolation=cv2.INTER_AREA);save(name,a*255,np.ones((size,size),np.float32) if alpha is None else alpha,q)
def edge(size=640,w=.012,soft=.004):
    m=np.zeros((size,size),np.float32);k=int(w*size);m[k:-k,k:-k]=1;return cv2.GaussianBlur(m,(0,0),soft*size)
def stitch(s,seed=1,inset=.10):
    """방 가장자리를 검은 실로 기운 이음새"""
    rs=np.random.RandomState(seed);a,b=inset,T-inset
    for P in([(a,a),(b,a)],[(b,a),(b,b)],[(b,b),(a,b)],[(a,b),(a,a)]):
        (x0,y0),(x1,y1)=P;L=[(x0+(x1-x0)*t+rs.uniform(-.015,.015),y0+(y1-y0)*t+rs.uniform(-.015,.015)) for t in np.linspace(0,1,24)];s.line(L,.06,0x1d1815,-.01)
        for t in np.arange(.04,1,.085):
            x=x0+(x1-x0)*t;y=y0+(y1-y0)*t;dx,dy=(0,.085) if y0==y1 else(.085,0);j=rs.uniform(-.03,.03);s.line([(x-dx+(j if dy else 0),y-dy+(j if dx else 0)),(x+dx+(-j if dy else 0),y+dy+(-j if dx else 0))],.05,0x14100f,.01)
def one():      # 단칸방 노란 장판
    s=Surf(0x9a7a44,51);
    for i in range(4):s.box(0,i*1.125,T,(i+1)*1.125,0xa88850 if i%2 else 0x9c7c46,.0,0)
    for i in range(1,4):s.line([(0,i*1.125),(T,i*1.125)],.014,0x4e3a1c,-.01)
    for i in range(9):
        for j in range(9):x=.25+i*.5;y=.25+j*.5;s.disc(x,y,.05,0x7e6236,0,0,.55);s.line([(x-.12,y),(x+.12,y)],.012,0x7e6236,0,.6);s.line([(x,y-.12),(x,y+.12)],.012,0x7e6236,0,.6)
    s.dirt(.24,2.4,3);s.cracks(2,4,.012,1.0,dark=.5);stitch(s,1);return s.finish(sat=1.05,mean=112,con=1.15)
def gyeong():   # 경성 전찻길: 박석 + 두 줄 철길
    s=Surf(0x5a554c,52);s.grid(.36,.26,pal=(0x77705f,0x6b6556,0x827a68,0x605b4f),gap=.035,dh=.03,bevel=.03,off=.5,grout=.38)
    for y in(1.45,2.95):
        s.box(0,y-.15,T,y+.15,0x3a3630,-.01,.01);s.box(0,y-.055,T,y+.055,0x9aa0a4,.05,.02);s.box(0,y+.075,T,y+.115,0x1c1a18,-.03,.01)
    s.dirt(.26,2,5);stitch(s,2);return s.finish(sat=.9,mean=98,con=1.2)
def future():   # 미래 강철 바닥 + 푸른 유도등
    s=Surf(0x2e3844,53);ph(s,'metal_plate_02',1.5,0x3a4654,.0,1.1,.02);s.grid(1.125,pal=(0x3c4856,0x354050,0x424f5e),gap=.035,dh=.02,bevel=.02,grout=.35,mask=np.full((S,S),.75,np.float32))
    for q in((.55,.55),(T-.55,.55),(.55,T-.55),(T-.55,T-.55)):
        s.disc(*q,.16,0x1c232b,-.01,.01);s.disc(*q,.10,0x4fd0e0,.0,.0)
    for y in(1.125,3.375):
        s.box(.9,y-.05,T-.9,y+.05,0x18202a,-.02,.01);s.box(1.0,y-.022,T-1.0,y+.022,0x58d8e8,0,0)
    for x in(1.125,3.375):
        for k in range(5):s.box(x-.10,1.45+k*.34,x+.10,1.62+k*.34,0xb08a38 if k%2==0 else 0x242c36,0,0,.75)
    s.dirt(.18,2.5,6);stitch(s,3);return s.finish(sat=1.1,mean=76,con=1.25)
def ward():     # 병원 바닥
    s=Surf(0x9aa8a0,54);s.grid(.5625,pal=(0xb2bdb4,0x8fa49c),chk=True,gap=.014,dh=.006,bevel=.008,grout=.6,var=.04);s.box(0,2.05,T,2.45,0x5f8f8c,.0,0,.8);s.box(0,2.14,T,2.36,0x79aaa4,0,0,.8);s.dirt(.20,2.4,7);s.cracks(2,9,.012,1.1,dark=.5);stitch(s,4);return s.finish(sat=1,mean=122,con=1.12)
def hole(name,seed,w=640,h=640):
    """무너져 내린 마루: 부러진 널 끝과 캄캄한 바닥 아래"""
    rs=np.random.RandomState(seed);im=np.zeros((h,w,3),np.float32);al=np.zeros((h,w),np.float32);n=60;ang=np.linspace(0,2*np.pi,n,endpoint=False);r=.30+.07*np.sin(ang*2+seed)+.05*np.sin(ang*3+seed*2)
    cx,cy=w/2,h/2;P=[(cx+w*q*np.cos(a),cy+h*q*np.sin(a)) for a,q in zip(ang,r)];inner=poly(h,w,P)
    # 널: 가로로 놓인 판이 구멍 가장자리에서 삐죽삐죽 부러졌다
    bw=h/13;edge_=np.zeros((h,w),np.float32)
    for j in range(13):
        y0,y1=j*bw,(j+1)*bw;row=inner[int((y0+y1)/2)];xs=np.where(row>.5)[0]
        if len(xs)<8:continue
        a,b=xs[0],xs[-1]
        for s,x in((-1,a),(1,b)):
            l=rs.uniform(.03,.10)*w;t=rs.uniform(.2,.8);p=[(x-s*l*.2,y0+1),(x-s*l,y0+bw*t),(x-s*l*.3,y1-1),(x+s*w*.10,y1-1),(x+s*w*.10,y0+1)];m=poly(h,w,p);c=np.array([(118,84,56),(98,68,46),(134,98,66)][rs.randint(3)],np.float32);im=im*(1-m[...,None])+c*m[...,None];al=np.maximum(al,m*(1 if True else 0));edge_=np.maximum(edge_,m)
    depth=cv2.GaussianBlur(inner,(0,0),w*.02);dark=np.float32((11,9,12))*np.ones((h,w,3),np.float32);yy=np.linspace(1.6,.6,h)[:,None,None];core=inner*(1-edge_);im=im*(1-core[...,None])+dark*yy*core[...,None];al=np.maximum(al,inner)
    fall=np.clip(1-np.hypot((np.arange(w)[None]-cx)/w,(np.arange(h)[:,None]-cy)/h)/.46,0,1);al=al*np.clip(fall*6,0,1)
    # 아래로 떨어진 빛 한 줄기
    ed=cv2.Canny((edge_*255).astype(np.uint8),60,160);ed=cv2.dilate(ed,np.ones((2,2),np.uint8)).astype(np.float32)/255;im=im*(1-ed[...,None]*.7)
    for k in range(9):
        a=rs.uniform(0,6.28);q=[(cx+w*.33*np.cos(a),cy+h*.33*np.sin(a))]
        for _ in range(5):a+=rs.uniform(-.5,.5);q.append((q[-1][0]+w*.035*np.cos(a),q[-1][1]+h*.035*np.sin(a)))
        m=np.zeros((h,w),np.uint8);cv2.polylines(m,[np.int32(q)],False,255,3,cv2.LINE_AA);m=m.astype(np.float32)/255;im=im*(1-m[...,None]);al=np.maximum(al,m*.8)
    save(name,cv2.GaussianBlur(im,(0,0),.7),al)
def core():
    """발밑의 몽세 코어: 금빛 겹고리, 문 일곱으로 뻗는 결"""
    w=1024;m=np.zeros((w,w),np.float32);c=w//2
    def ring(r,t,a):k=np.zeros((w,w),np.uint8);cv2.circle(k,(c,c),int(r*w/2),255,t,cv2.LINE_AA);np.maximum(m,k.astype(np.float32)/255*a,out=m)
    ring(.95,5,.75);ring(.90,2,.6);ring(.66,4,.75);ring(.62,2,.5);ring(.34,6,.9);ring(.27,2,.6);ring(.10,-1,.95)
    k=np.zeros((w,w),np.uint8)
    for i in range(72):
        a=i*2*np.pi/72;r0,r1=(.90,.95) if i%6 else(.80,.95);cv2.line(k,(int(c+r0*c*np.cos(a)),int(c+r0*c*np.sin(a))),(int(c+r1*c*np.cos(a)),int(c+r1*c*np.sin(a))),255,3 if i%6==0 else 2,cv2.LINE_AA)
    for i in range(12):
        a=i*2*np.pi/12;P=[(c+c*r*np.cos(a+.16*np.sin(r*7+i)),c+c*r*np.sin(a+.16*np.sin(r*7+i))) for r in np.linspace(.34,.66,14)];cv2.polylines(k,[np.int32(P)],False,255,3,cv2.LINE_AA)
    for i in range(6):
        a=i*np.pi/3+.26;q=[(c+c*.80*np.cos(a),c+c*.80*np.sin(a))];cv2.circle(k,(int(q[0][0]),int(q[0][1])),16,255,3,cv2.LINE_AA);cv2.circle(k,(int(q[0][0]),int(q[0][1])),5,255,-1,cv2.LINE_AA)
    np.maximum(m,k.astype(np.float32)/255*.7,out=m);g=cv2.GaussianBlur(m,(0,0),9)*.55;a=np.clip(np.maximum(m,g),0,1);save('m3-core',np.ones((w,w,3),np.float32)*np.float32((255,206,120)),a)
def path_():
    """흐르는 빛길: 가로 = 길 방향(되풀이), 세로 = 폭. 가장자리는 풀리고 가운데도 바닥결이 비친다"""
    w,h=768,256;x=np.arange(w);y=(np.arange(h)+.5)/h*2-1
    def per(cell_x,cell_y,seed,o=4):
        r=np.random.RandomState(seed);a=np.zeros((h,w),np.float32);t=0;k=1.
        for i in range(o):
            nx=max(2,int(round(w/cell_x*2**i)));ny=max(2,int(round(h/cell_y*2**i)));g=r.rand(ny+2,nx).astype(np.float32);g=np.concatenate([g[:,-2:],g,g[:,:2]],1);q=cv2.resize(g,(int(w*(nx+4)/nx),h),interpolation=cv2.INTER_CUBIC);o0=int(w*2/nx);a+=k*q[:,o0:o0+w];t+=k;k*=.55
        return a/t
    n=per(256,30,3);m=per(128,12,9);edge=np.clip(1-np.abs(y[:,None]+(per(192,120,5,2)-.5)*.30),0,1);soft=edge**1.7
    a=soft*(.34+.62*np.clip((n-.36)*2.2,0,1))+.30*np.exp(-(y[:,None]*7)**2)*(.55+.9*np.clip(m-.35,0,1))
    r=np.random.RandomState(4)
    for _ in range(46):                                         # 빛 알갱이
        X,Y=r.randint(0,w),int(h/2+r.normal(0,h*.17));R=r.uniform(1.2,3.0);d=np.exp(-(((x[None]-X+w/2)%w-w/2)**2+(np.arange(h)[:,None]-Y)**2)/(2*R*R));a=np.maximum(a,d*r.uniform(.5,1)*np.clip(1-abs(Y/h*2-1)*1.2,0,1))
    a*=np.clip((1-np.abs(y[:,None]))*7,0,1);save('m3-path',np.ones((h,w,3),np.float32)*np.float32((255,244,220)),np.clip(a,0,1),90)
def crackfloor():
    """들머리 방 바닥: 벽 쪽에서 뻗어 온 금과 회 가루"""
    w=h=768;rs=np.random.RandomState(12);dark=np.zeros((h,w),np.uint8);dust=np.zeros((h,w),np.float32);lite=np.zeros((h,w),np.uint8)
    def run(x,y,a,l,t,d=0):
        n=int(l/16)
        for i in range(n):
            a+=rs.normal(0,.30);nx=x+16*np.cos(a);ny=y+16*np.sin(a);k=max(1,int(round(t*(1-i/n)+.6)));cv2.line(dark,(int(x*8),int(y*8)),(int(nx*8),int(ny*8)),255,k,cv2.LINE_AA,3);cv2.line(lite,(int(x*8+10),int(y*8+12)),(int(nx*8+10),int(ny*8+12)),255,max(1,k-1),cv2.LINE_AA,3);x,y=nx,ny
            if d<2 and rs.rand()<.20:run(x,y,a+rs.choice((-1,1))*rs.uniform(.5,1.1),l*rs.uniform(.25,.5)*(1-i/n*.5),t*.6,d+1)
    for x,a,l,t in((370,1.45,520,7),(470,1.05,380,5),(250,2.0,340,5)):run(x,14,a,l,t)
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);g=cv2.resize(rs.rand(24,24).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);g2=cv2.resize(rs.rand(120,120).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);dust=np.clip(1-np.hypot((xx-370)/300,(yy-10)/230),0,1)*np.clip((g*.6+g2*.5-.35)*2.2,0,1)*.55
    D=dark.astype(np.float32)/255;Lt=lite.astype(np.float32)/255*.35;a=np.maximum(np.maximum(D*.92,dust),Lt*(1-D));c=np.ones((h,w,3),np.float32)*np.float32((198,182,156));c=c*(1-D[...,None])+np.float32((26,20,18))*D[...,None];save('m1-crack',c,a)
if __name__=='__main__':
    J={'one':lambda:tostamp('m2-one',one(),edge()),'kw':lambda:tostamp('m2-kw',gyeong(),edge()),'ft':lambda:tostamp('m2-ft',future(),edge()),'wd':lambda:tostamp('m2-wd',ward(),edge()),'h1':lambda:hole('m1-hole-a',3),'h2':lambda:hole('m1-hole-b',8),'core':core,'path':path_,'crack':crackfloor}
    for k in(sys.argv[1:] or J):J[k]()
