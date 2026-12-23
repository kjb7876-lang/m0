# 8부 큰 방 바닥 그림(투명 판): 신경 그물·배양 열병장·작전 지도·세 겹 문턱·갈라진 두 현실·뒤집힌 핏줄. 한 칸 = 화면 약 28px 이라 줄은 .085칸 이상으로 그린다
from tk2 import *
import sys
from PIL import Image,ImageFont,ImageDraw
OUT='/tmp/w/bl/decal/'
class Pad:
    """1024 점 투명 판. 좌표는 −1..1, 폭도 같은 눈금. 두 배로 그려 줄인다"""
    def __init__(s,N=1024,seed=1): s.N=N;s.K=N*2;s.c=np.zeros((s.K,s.K,3),np.float32);s.a=np.zeros((s.K,s.K),np.float32);s.rs=np.random.RandomState(seed)
    def lay(s,m,col,al=1.0):
        x,y,w,h=cv2.boundingRect((m>0).astype(np.uint8))   # 칠해지는 네모만 계산(결과는 같다)
        if not w:return
        q=(slice(y,y+h),slice(x,x+w));m=m[q]*al;s.c[q]=s.c[q]*(1-m[...,None])+rgb(col)*m[...,None];s.a[q]=np.maximum(s.a[q],m)
    def px(s,P): return np.round((np.float32(P)*.5+.5)*s.K*16).astype(np.int32)
    def line(s,P,w,col,al=1.0,taper=0,closed=False):
        m=np.zeros((s.K,s.K),np.uint8);q=s.px(P)
        if taper:
            n=len(P)-1
            for i in range(n):cv2.line(m,tuple(int(v) for v in q[i]),tuple(int(v) for v in q[i+1]),255,max(1,int(w*s.K/2*(1-taper*i/n))),cv2.LINE_AA,4)
        else:cv2.polylines(m,[q],closed,255,max(1,int(w*s.K/2)),cv2.LINE_AA,4)
        s.lay(m.astype(np.float32)/255,col,al)
    def fill(s,P,col,al=1.0):
        m=np.zeros((s.K,s.K),np.uint8);cv2.fillPoly(m,[s.px(P)],255,cv2.LINE_AA,4);s.lay(m.astype(np.float32)/255,col,al)
    def ring(s,r,w,col,al=1.0,a0=0,a1=6.2832,n=120): s.line([(r*math.cos(t),r*math.sin(t)) for t in np.linspace(a0,a1,n)],w,col,al)
    def text(s,q,x,y,h,col,al=1.0,rot=45,sq=1.75,font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'):
        """바닥 글자: 화면에서 바로 서게(rot=45, 위아래로 늘림) 또는 바닥 축을 따라(rot=0, sq=1)"""
        S=int(h*s.K/2*4);F=ImageFont.truetype(font,int(h*s.K/2));im=Image.new('L',(S,S),0);ImageDraw.Draw(im).text((S/2,S/2),q,font=F,fill=255,anchor='mm');t=np.asarray(im)
        M=np.float32([[1,0,0],[0,sq,S/2*(1-sq)]]);t=cv2.warpAffine(t,M,(S,S),flags=cv2.INTER_LINEAR);M=cv2.getRotationMatrix2D((S/2,S/2),rot,1);t=cv2.warpAffine(t,M,(S,S),flags=cv2.INTER_LINEAR);m=np.zeros((s.K,s.K),np.float32);X,Y=int((x*.5+.5)*s.K-S/2),int((y*.5+.5)*s.K-S/2);x0,y0=max(0,X),max(0,Y);x1,y1=min(s.K,X+S),min(s.K,Y+S);m[y0:y1,x0:x1]=t[y0-Y:y1-Y,x0-X:x1-X]/255.;s.lay(m,col,al)
    def wear(s,k=.45,lo=.30,seed=5,rim=.10):
        """닳은 자리와 바깥 테두리 풀림"""
        n=cv2.resize(fbm(16,seed,4),(s.K,s.K));f=cv2.resize(fbm(70,seed+1,3),(s.K,s.K));s.a*=1-k*np.clip((f-lo)/-.12+1,0,1);s.a*=np.clip((n-.16)/.14,.35,1)
        if rim:
            g=np.linspace(-1,1,s.K,dtype=np.float32);r=np.hypot(*np.meshgrid(g,g));s.a*=np.clip((1-r)/rim,0,1)
        s.c*=(.84+.32*n)[...,None]
    def save(s,name,al=.9,q=86):
        o=np.dstack([s.c,s.a*al]);p=o.copy();p[...,:3]*=p[...,3:];r=cv2.resize(p,(s.N,s.N),interpolation=cv2.INTER_AREA);A=r[...,3:];C=np.where(A>1/255,r[...,:3]/np.maximum(A,1/255),0)
        Image.fromarray((np.clip(np.dstack([C,A]),0,1)*255+.5).astype(np.uint8),'RGBA').save(OUT+name+'.webp',quality=q,method=6);print(name,os.path.getsize(OUT+name+'.webp')//1024,'KB')
def pol(r,a): return (r*math.cos(a),r*math.sin(a))
def weave():
    """신도들에게서 뽑은 신경을 한가운데로 짜 넣은 그물. 지름 16칸: 줄 .10칸 = .0125"""
    p=Pad(seed=3);rs=p.rs;D=0x120b10;R=0xc03a34;P=0x6a3a4c
    for k,r in enumerate((.90,.70,.50,.31)):
        q=[(r*(1+.018*math.sin(9*t+k)+.03*abs(math.sin(9*t)))*math.cos(t),r*(1+.018*math.sin(9*t+k)+.03*abs(math.sin(9*t)))*math.sin(t)) for t in np.linspace(0,2*math.pi,220)];p.line(q,.017,D,.95);p.line(q,.006 if k else .008,P,.9)
    for i in range(18):
        a=2*math.pi*i/18;tw=.55;Q=[pol(r,a+tw*(1-r)+.035*math.sin(r*14+i)) for r in np.linspace(.17,.985,34)];p.line(Q,.030 if i%3==0 else .021,D,.97,.45);
        if i%3==0:p.line(Q[:-3],.0105,R,.95,.5)
        for r0 in(.40,.60,.80):
            r=r0+rs.uniform(-.05,.05);s=1 if rs.rand()<.5 else -1;b=a+tw*(1-r);p.line([pol(r,b),pol(r+.05,b+s*.07),pol(r+.07,b+s*.15)],.012,D,.9,.7)
    for i in range(9):a=2*math.pi*i/9+.18;p.fill([pol(.90+.035*math.cos(t),a+.04*math.sin(t)) for t in np.linspace(0,6.28,18)],D);p.fill([pol(.90+.018*math.cos(t),a+.021*math.sin(t)) for t in np.linspace(0,6.28,14)],R)
    p.ring(.165,.030,D);p.ring(.165,.010,R);p.wear(.30,.26,5,.06);p.save('p8-weave',.92)
def bay():
    """열병장: 배양조가 줄 맞춰 섰던 자리. 칸 번호와 한 방향으로 난 화살표"""
    p=Pad(seed=4);W=0xf0ead6;Y=0xe8aa30;B=0x7a2c20;n=1
    for j in range(3):
        for i in range(3):
            x,y=-.62+.62*i,-.62+.62*j;q=.235;p.line([(x-q,y-q),(x+q,y-q),(x+q,y+q),(x-q,y+q)],.019,W,.92,0,True);[p.line([(x+sx*q*1.18,y+sy*q*.45),(x+sx*q*1.18,y+sy*q*1.18),(x+sx*q*.45,y+sy*q*1.18)],.016,Y,.9) for sx in(-1,1) for sy in(-1,1)]
            c=[(x+.135*math.cos(t),y+.135*math.sin(t)) for t in np.linspace(0,6.2832,40)];p.fill(c,B,.62);p.line(c,.016,W,.85);p.text('%02d'%n,x,y,.125,W,.95);n+=1
    for k in(-.31,.31):
        for t in(-.62,0,.62):p.line([(k,t-.13),(k,t+.10)],.018,Y,.85);p.fill([(k-.042,t+.07),(k+.042,t+.07),(k,t+.15)],Y,.85)
    p.wear(.38,.28,8,0);p.save('p8-bay',1.0)
def ops():
    """바닥 작전도: 붉은 화살표는 바깥으로 뻗다 지워졌고, 푸른 화살표가 사람들 쪽으로 되돌아온다"""
    p=Pad(seed=6);rs=p.rs;L=0xdde6e2;R=0xd23a2e;B=0x58b4ec;W=0xf2eedd
    for k in np.linspace(-.8,.8,9):e=math.sqrt(max(0,.93**2-k*k));p.line([(k,-e),(k,e)],.0095,L,.60);p.line([(-e,k),(e,k)],.0095,L,.60)
    p.ring(.95,.018,L,.85);p.ring(.905,.008,L,.7)
    for i in range(36):a=2*math.pi*i/36;p.line([pol(.905,a),pol(.95,a)],.010 if i%3 else .018,L,.8)
    def blob(cx,cy,r,s):
        t=np.linspace(0,6.2832,90);return [(cx+r*(1+.16*math.sin(3*a+s)+.10*math.sin(5*a+2*s))*math.cos(a),cy+r*(1+.16*math.sin(3*a+s)+.10*math.sin(5*a+2*s))*math.sin(a)) for a in t]
    for cx,cy,r,s in((-.50,-.42,.24,1),(.50,-.48,.20,2.4),(-.46,.50,.21,4),(.52,.46,.25,5.2),(0,0,.17,.4)):p.fill(blob(cx,cy,r,s),0x2b3436,.62);p.line(blob(cx,cy,r,s),.014,L,.9,0,True);p.line(blob(cx,cy,r*.62,s+.3),.008,L,.65,0,True)
    def arrow(P,w,c,al):
        p.line(P[:-1],w,c,al);(x0,y0),(x1,y1)=P[-3],P[-1];a=math.atan2(y1-y0,x1-x0);h=w*3.0;bx,by=P[-2];p.fill([(x1,y1),(bx+h*.62*math.cos(a+1.571),by+h*.62*math.sin(a+1.571)),(bx+h*.62*math.cos(a-1.571),by+h*.62*math.sin(a-1.571))],c,al)
    def curve(a,b,bend,n=14):
        mx,my=(a[0]+b[0])/2-(b[1]-a[1])*bend,(a[1]+b[1])/2+(b[0]-a[0])*bend;return [((1-t)**2*a[0]+2*t*(1-t)*mx+t*t*b[0],(1-t)**2*a[1]+2*t*(1-t)*my+t*t*b[1]) for t in np.linspace(0,1,n)]
    for i,(x,y) in enumerate(((-.42,-.34),(.42,-.40),(-.38,.42),(.44,.38))):
        d=math.hypot(x,y);u=(x/d,y/d);arrow(curve((u[0]*.20,u[1]*.20),(u[0]*(d+.02),u[1]*(d+.02)),.10),.036,R,.80)
        m=(u[0]*d*.62,u[1]*d*.62);[p.line([(m[0]-.07,m[1]-s*.07),(m[0]+.07,m[1]+s*.07)],.020,W,.9) for s in(-1,1)]
        arrow(curve((u[0]*.89+u[1]*.10,u[1]*.89-u[0]*.10),(u[0]*.24+u[1]*.13,u[1]*.24-u[0]*.13),.20),.050,B,.95)
    p.ring(.10,.020,W,.95);p.fill([pol(.055,t) for t in np.linspace(0,6.28,24)],W,.95);p.wear(.45,.32,9,.03);p.save('p8-ops',.97)
def rings():
    """세 겹 문턱: 붉은 고리, 금빛 고리, 보랏빛 고리. 안쪽 고리로 갈수록 문이 좁다"""
    p=Pad(seed=7);G=0xc49a48;C=(0xa83430,0xd0a040,0x7a6cc8);K=0x17130f
    for r,w in((.955,.020),(.905,.008)):p.ring(r,w,G,.95)
    for j,(r,g) in enumerate(((.78,.24),(.53,.30),(.30,.42))):
        for q in range(4):
            a0=q*math.pi/2+math.pi/4+g/2;a1=a0+math.pi/2-g;p.ring(r,.080-.012*j,K,.62,a0,a1,50);p.ring(r+.052-.007*j,.012,G,.95,a0,a1,50);p.ring(r-.052+.007*j,.012,G,.95,a0,a1,50);p.ring(r,.022,C[j],.95,a0+.05,a1-.05,40)
            for t in(a0,a1):p.line([pol(r-.060+.007*j,t),pol(r+.060-.007*j,t)],.014,G,.95)
            n=9-2*j
            for i in range(n):t=a0+(a1-a0)*(i+.5)/n;p.fill([pol(r+.026,t),pol(r,t+.020/r),pol(r-.026,t),pol(r,t-.020/r)],G,.9)
    for q in range(4):
        a=q*math.pi/2+math.pi/4
        for r0,r1 in((.60,.71),(.37,.46),(.84,.90)):p.line([pol(r0,a),pol(r1,a)],.016,G,.9)
    p.ring(.155,.016,G,.95);T=[pol(.135,-math.pi*3/4+2*math.pi*i/3) for i in range(3)];p.line(T,.014,G,.95,0,True);[p.fill([(x+.030*math.cos(t),y+.030*math.sin(t)) for t in np.linspace(0,6.28,20)],c) for (x,y),c in zip(T,C)];p.wear(.35,.28,12,.0);p.save('p8-rings',.90)
def split():
    """두 현실이 만난 자리: 널마루와 잿빛 장판이 갈라진 틈을 사이에 두고 맞닿았다"""
    from PIL import Image as I
    p=Pad(seed=8);K=p.K;f=lambda n:cv2.resize(np.asarray(I.open(OUT+n+'.webp').convert('RGB')).astype(np.float32)/255,(K//3,K//3),interpolation=cv2.INTER_AREA);a,b=[np.tile(f(n),(3,3,1)) for n in('p8-wood','p8-vinyl')];H=min(a.shape[0],K);C0=np.zeros((K,K,3),np.float32);C1=C0.copy();C0[:H,:H]=a[:H,:H];C1[:H,:H]=b[:H,:H]
    if H<K:C0[H:]=C0[H-1];C1[H:]=C1[H-1];C0[:,H:]=C0[:,H-1:H];C1[:,H:]=C1[:,H-1:H]
    g=np.linspace(-1,1,K,dtype=np.float32);X,Y=np.meshgrid(g,g);rs=p.rs;t=np.linspace(-1,1,41);z=np.cumsum(rs.uniform(-.06,.06,41));z-=np.linspace(z[0],z[-1],41);z+=.05*np.sin(t*5);S=(X-Y)/math.sqrt(2);U=(X+Y)/math.sqrt(2);e=np.interp(U.ravel(),t*1.42,z).reshape(K,K).astype(np.float32);d=S-e
    r=np.hypot(X,Y);an=np.arctan2(Y,X);n=cv2.resize(fbm(9,21,4),(K,K));edge=.90+.12*(n-.5)*2+.03*np.sin(an*7);m=np.clip((edge-r)/.012,0,1);p.c=np.where((d<0)[...,None],C0,C1);p.a=m*.97;w=np.clip(1-np.abs(d)/.050,0,1);p.c*=(1-.72*np.clip(w*1.6,0,1))[...,None];k=np.clip(1-np.abs(d)/.013,0,1);p.c=p.c*(1-k[...,None])+rgb(0xf3e6c4)*k[...,None]
    q=np.clip(1-np.abs(edge-r-.012)/.016,0,1);p.c*=(1-.55*q)[...,None]
    for s in(-1,1):
        for i in range(7):
            u=-.72+.24*i+rs.uniform(-.05,.05);e0=np.interp(u,t*1.42,z);l=rs.uniform(.10,.26);P=[]
            for v in np.linspace(0,1,6):D=e0+s*l*v+rs.uniform(-.012,.012);V=u+rs.uniform(-.02,.02)+.10*v*rs.uniform(-1,1);P.append(((V+D)/math.sqrt(2),(V-D)/math.sqrt(2)))
            p.line(P,.014,0x1c1712,.85,.85)
    p.a*=np.clip((edge-r)/.012,0,1);p.save('p8-split',1.0)
def flip():
    """뒤집힌 제단의 핏줄: 가운데 거꾸로 선 제단 자국에서 핏줄이 사방으로 되흘러 나간다"""
    p=Pad(seed=9);rs=p.rs;D=0x1a0a0e;R=0xa62a34;K=0x5e1a24
    def vein(x,y,a,l,w,d=0):
        P=[(x,y)];n=int(l/.03)
        for i in range(n):
            a+=rs.uniform(-.30,.30);x+=.03*math.cos(a);y+=.03*math.sin(a);P.append((x,y))
            if d<2 and rs.rand()<.13 and i>2:vein(x,y,a+rs.choice([-1,1])*rs.uniform(.5,.95),l*(1-i/n)*.75,w*(1-.7*i/n)*.72,d+1)
        if len(P)>2:p.line(P,w,D,.95,.85);p.line(P,w*.45,R if d<2 else K,.92,.85)
    for i in range(12):a=2*math.pi*i/12+rs.uniform(-.1,.1);vein(.21*math.cos(a),.21*math.sin(a),a,.72,.040 if i%2 else .030)
    p.fill([pol(.225,t) for t in np.linspace(0,6.28,60)],D,.92);p.ring(.225,.018,R,.95);p.ring(.185,.009,K,.95)
    q=lambda P:[((x*.5-y*.875)*.0+ (x+y*1.0)*.7071*1.0,(-x+y*1.0)*.7071) for x,y in P]
    # 화면에서 거꾸로 선 제단: 상판이 아래, 기둥이 위
    for a in([(-.085,-.10),(.085,-.10),(.085,-.07),(-.085,-.07)],[(-.045,-.07),(.045,-.07),(.045,.06),(-.045,.06)],[(-.13,.06),(.13,.06),(.13,.12),(-.13,.12)]):p.fill(q([(x*1.0,y*1.3) for x,y in a]),0xc8a878,.92)
    p.wear(.30,.26,15,.05);p.save('p8-flip',.92)
ALL=dict(weave=weave,bay=bay,ops=ops,rings=rings,split=split,flip=flip)
if __name__=='__main__':
    for n in sys.argv[1:] or ALL:ALL[n]()
    W=[Image.open(OUT+f'p8-{n}.webp').convert('RGBA').resize((560,560)) for n in ALL];o=Image.new('RGB',(560*3,560*2+280*2))
    for i,im in enumerate(W):
        bg=Image.new('RGBA',(560,560),(104,98,100,255));bg.alpha_composite(im);o.paste(bg.convert('RGB'),(560*(i%3),560*(i//3)))
        r=bg.rotate(-45,expand=True,resample=Image.BICUBIC);r=r.resize((r.width//2,r.height//4)).convert('RGB');o.paste(r.resize((396,198)),(410*(i%4),1120+(i//4)*230))
    o.save('/tmp/w/r17/sheets/d_p8b.jpg',quality=88)
