# 7부 바닥 그림(투명 판): 횡단보도, 물웅덩이, 흩어진 교정지, 미끄러진 자국, 탄 자리, 로비 깔개, 주차선, 진술서, 옥상의 고리
from d_p8b import *
import sys
W_=0xd9dad2
def rough(p,k,lo,seed): p.wear(k,lo,seed,0);return p
def bars(p,x0,x1,y0,y1,n,col,al=.95,duty=.52):
    st=(x1-x0)/n
    for i in range(n):a=x0+i*st;p.fill([(a,y0),(a+st*duty,y0),(a+st*duty,y1),(a,y1)],col,al)
def cross():
    """횡단보도와 정지선(8×8칸). 닳은 흰 도료"""
    p=Pad(seed=21);bars(p,-.98,.99,-.52,.44,9,W_);p.fill([(-.98,.62),(.98,.62),(.98,.70),(-.98,.70)],W_,.92)
    for x in(-.5,.5):p.fill([(x-.022,-.98),(x+.022,-.98),(x+.022,-.74),(x+.075,-.74),(x,-.62),(x-.075,-.74),(x-.022,-.74)],W_,.85)
    rough(p,.40,.30,7);p.save('p7-cross',.96)
def crossteal():
    """옥상에 겹쳐 보이는 횡단보도: 파란불 빛깔 도료"""
    p=Pad(seed=22);bars(p,-.98,.99,-.52,.52,9,0x6fd0d8);rough(p,.55,.32,9);p.save('p7-cross-b',.9)
def blob(rs,r,k=5,n=80,amp=.16,sy=1):
    ph=[(rs.uniform(0,6.28),rs.uniform(.4,1)) for _ in range(k)];return [(r*(1+sum(amp/(j+1)*a*math.sin((j+2)*t+b) for j,(b,a) in enumerate(ph)))*math.cos(t),sy*r*(1+sum(amp/(j+1)*a*math.sin((j+2)*t+b) for j,(b,a) in enumerate(ph)))*math.sin(t)) for t in np.linspace(0,2*math.pi,n,endpoint=False)]
def puddle(name,seed,streaks,r=.78,sy=.8):
    """얇게 고인 빗물: 하늘빛이 어린 가장자리, 거꾸로 비친 불빛 줄기(화면 세로 = 바닥 대각선)"""
    p=Pad(N=768,seed=seed);rs=p.rs;P=blob(rs,r,6,120,.30,sy);q=np.zeros((p.K,p.K),np.uint8);cv2.fillPoly(q,[p.px(P)],255,cv2.LINE_AA,4)
    for a,b,c_ in((.62,.50,.13),(-.66,.30,.09),(.16,-.74,.08)):cv2.fillPoly(q,[p.px([(a+x_*c_*1.6,b+y_*c_*1.5) for x_,y_ in blob(rs,.9,5,40,.25,.8)])],255,cv2.LINE_AA,4)  # 곁에 고인 작은 물
    q=cv2.GaussianBlur(q,(0,0),p.K*.010);q=np.uint8(np.clip((q.astype(np.float32)-96)/64,0,1)*255);inn=cv2.GaussianBlur(q,(0,0),p.K*.0035).astype(np.float32)/255
    g=np.linspace(-1,1,p.K,dtype=np.float32);x,y=np.meshgrid(g,g);n=cv2.resize(fbm(3,seed+2,4),(p.K,p.K));u,v=(x+y)/1.4142,(x-y)/1.4142  # u = 화면 아래쪽, v = 화면 가로
    d=cv2.distanceTransform((q>127).astype(np.uint8)*255,cv2.DIST_L2,5)/p.K
    # 물낯: 가까운 쪽은 검게 비치고 먼 쪽은 하늘빛이 든다. 구름결이 화면 가로로 눕는다
    sky=np.clip((.56-u)/1.05,0,1)*(.62+.76*np.clip(cv2.resize(fbm(4,seed+7,4),(p.K,p.K))-.18,0,1));p.c=np.zeros_like(p.c)+rgb(0x12181f);k=np.clip(sky,0,1)[...,None]*.80;p.c=p.c*(1-k)+rgb(0xa9b9c0)*k
    for v0,w,u0,u1,c,a in streaks:
        rip=.012*np.sin(u*46+n*9);s_=np.exp(-((v-v0+rip)/w)**2)*np.clip((u-u0)/.10,0,1)*np.clip((u1-u)/.35,0,1)*(.65+.35*np.sin(u*62+n*14))*a;p.c=p.c*(1-s_[...,None])+rgb(c)*s_[...,None]
    # 물가: 먼 쪽 가장자리에 가는 빛, 가까운 쪽은 어두운 턱. 둘레 한 뼘은 젖어 짙다
    rim=np.exp(-((d-.006)/.0055)**2)*inn;hi=(rim*np.clip(.25-u*1.4,0,1)*.80)[...,None];p.c=p.c*(1-hi)+rgb(0xd3dde0)*hi;lo=(rim*np.clip(u*1.4-.05,0,1)*.70)[...,None];p.c=p.c*(1-lo)+rgb(0x06080b)*lo
    wet=np.clip(cv2.GaussianBlur(q,(0,0),p.K*.022).astype(np.float32)/255*1.5,0,1)*(.7+.5*n);p.c=np.where((inn<.5)[...,None],rgb(0x141a20),p.c);p.a=np.maximum(inn*.90,np.clip(wet,0,1)*.42*(1-inn))
    p.save(name,.92,84)
def sheets(p,L,ink=0x3a3c44,red=0xb03a30,paper=0xe6e0cf,lines=7,hand=False):
    """흩어진 종이들: (x,y,돌림,크기)"""
    rs=p.rs
    for x,y,a,k in L:
        c,s=math.cos(a),math.sin(a);R=lambda u,v:(x+k*(u*c-v*s),y+k*(u*s+v*c));j=lambda:rs.uniform(-.03,.03)
        p.fill([R(-.5+.05,-.7+.07),R(.5+.05,-.7+.07),R(.5+.05,.7+.07),R(-.5+.05,.7+.07)],0x15161a,.55);p.fill([R(-.5+j(),-.7+j()),R(.5+j(),-.7+j()),R(.5+j(),.7+j()),R(-.5+j(),.7+j())],paper,1)
        for i in range(lines):
            v=-.54+i*1.05/lines;e=.40 if i%3!=2 else rs.uniform(-.1,.25)
            if hand:p.line([R(-.40+t*(e+.40),v+.022*math.sin(t*26+i)) for t in np.linspace(0,1,22)],k*.045,ink,.9)
            else:p.line([R(-.40,v),R(e,v)],k*.055,ink,.8)
        if red:
            i=rs.randint(1,lines-1);v=-.54+i*1.05/lines;p.line([R(-.18,v),R(.18,v)],k*.075,red,.95);p.line([R(.05,v-.09),R(.12,v-.17),R(.26,v-.13),R(.30,v-.05)],k*.055,red,.9)
def proof():
    """먹물이 빗물에 번지는 교정지"""
    p=Pad(seed=25);rs=p.rs;P=blob(rs,.80,6,120,.26,.86);p.fill(P,0x1d232c,.70);m=cv2.GaussianBlur(p.a,(0,0),14);p.a=np.minimum(p.a,m*1.1)
    L=[(-.10,.06,.5,.30),(-.52,-.28,-.35,.26),(.42,-.36,1.15,.27),(.50,.38,-.2,.26),(-.40,.50,.95,.25),(.08,-.62,-.6,.22),(-.78,.18,.2,.19),(.10,.72,1.3,.20)]
    q=np.zeros((p.K,p.K),np.uint8)
    for x,y,a,k in L[:6]:
        for _ in range(5):
            t=rs.uniform(0,6.28);r=k*rs.uniform(.6,1.1);B=[(x+r*math.cos(t)*q_+.02*math.sin(q_*9),y+r*math.sin(t)*q_) for q_ in np.linspace(.3,1.25,10)];cv2.polylines(q,[p.px(B)],False,255,int(k*.22*p.K/2),cv2.LINE_AA,4)
    f=cv2.GaussianBlur(q,(0,0),16).astype(np.float32)/255;p.lay(np.clip(f*1.2,0,1),0x0c0e12,.8);sheets(p,L);p.save('p7-proof',.96)
def state():
    """이경의 진술서: 손글씨 종이와 찢은 조각, 그 이름을 다시 쓴 줄"""
    p=Pad(seed=26);L=[(-.05,.02,.35,.36),(-.55,-.30,-.4,.30),(.48,-.26,1.0,.30),(.44,.46,-.3,.28),(-.46,.52,1.2,.27)];sheets(p,L,ink=0x2b3350,red=0xa8362c,paper=0xe9e2cc,lines=8,hand=True);p.save('p7-state',.96)
def skid():
    """미끄러진 바퀴 자국 두 줄: 횡단보도 쪽으로 꺾인다"""
    p=Pad(seed=27);rs=p.rs
    for o in(-.085,.085):
        P=[(-.95+1.7*t,-.55+o+.10*math.sin(t*2)+.75*t**2.6-(o*.35*t)) for t in np.linspace(0,1,40)];p.line(P,.085,0x111318,.62,.35)
        for k in(-.026,0,.026):p.line([(x,y+k) for x,y in P],.012,0x0a0b0f,.8,.3)
    p.wear(.6,.40,11,0);p.save('p7-skid',.9)
def scorch(name,seed):
    """타 들어간 자리: 재 가운데, 누렇게 그을린 테"""
    p=Pad(N=768,seed=seed);g=np.linspace(-1,1,p.K,dtype=np.float32);x,y=np.meshgrid(g,g);n=cv2.resize(fbm(2.6,seed,6),(p.K,p.K));f=cv2.resize(fbm(16,seed+5,4),(p.K,p.K));r=np.hypot(x,y)+(n-.5)*1.05
    core=np.clip((.66-r)/.05,0,1);edge=np.clip((.86-r)/.20,0,1);p.a=np.maximum(core*.94,edge*.62);p.c=rgb(0x3a2619)*(1-core[...,None])+(rgb(0x17120f)*(.7+.9*f[...,None]))*core[...,None]
    ash=np.clip((f-.60)/.10,0,1)*core;p.c=p.c*(1-ash[...,None]*.55)+rgb(0x77706a)*ash[...,None]*.55;em=np.exp(-((r-.66)/.022)**2);p.c=p.c*(1-em[...,None]*.7)+rgb(0x7a4a28)*em[...,None]*.7
    q=np.hypot(x,y);p.a*=np.clip((.99-q)/.05,0,1);p.save(name,1.0,84)
def rug():
    """로비 깔개: 새 빛 무늬. 한쪽이 타서 사라졌다"""
    p=Pad(seed=30);R=0x7a2c28;G=0xc29a56;D=0x451a1a
    p.fill([pol(.94,t) for t in np.linspace(0,6.2832,90)],R);p.ring(.905,.026,G);p.ring(.845,.012,G);p.fill([pol(.70,t) for t in np.linspace(0,6.2832,80)],D);p.ring(.70,.020,G)
    for i in range(24):a=i*math.pi/12;p.fill([pol(.735,a-.05),pol(.80,a),pol(.735,a+.05),pol(.755,a)],G,.95)
    for i in range(16):
        a=i*math.pi/8;l=.62 if i%2==0 else .42;p.fill([pol(.20,a-.16),pol(l,a),pol(.20,a+.16)],G if i%2==0 else 0xa4503a)
    p.fill([pol(.22,t) for t in np.linspace(0,6.2832,50)],R);p.ring(.22,.022,G);p.fill([pol(.10,t) for t in np.linspace(0,6.2832,40)],G)
    g=np.linspace(-1,1,p.K,dtype=np.float32);x,y=np.meshgrid(g,g);n=cv2.resize(fbm(3,33,6),(p.K,p.K));r=np.hypot(x-.72,y+.50)+(n-.5)*1.1;p.c=p.c*(1-np.clip((.92-r)/.22,0,1)[...,None]*.88)+rgb(0x17110e)*np.clip((.92-r)/.22,0,1)[...,None]*.88;p.a*=1-np.clip((.50-r)/.03,0,1)
    p.wear(.30,.24,8,0);p.save('p7-rug',.96)
def park():
    """필로티 주차 칸: 칸 셋과 번호, 바퀴막이 자리"""
    p=Pad(seed=31);
    for i in range(4):x=-.93+.62*i;p.line([(x,-.62),(x,.62)],.026,W_,.9)
    p.line([(-.93,-.62),(.93,-.62)],.026,W_,.9)
    for i,q in enumerate(('1','2','3')):p.text(q,-.62+.62*i,.36,.20,W_,.85)
    for i in range(3):p.fill([(-.80+.62*i,-.52),(-.44+.62*i,-.52),(-.44+.62*i,-.46),(-.80+.62*i,-.46)],0xc8a03a,.9)
    rough(p,.55,.32,12);p.save('p7-park',.9)
def walker(p,x,y,h,col,al=1.0,rot=math.pi/4):
    """신호등 속 걷는 사람(화면에서 바로 서게)"""
    c,s=math.cos(-rot),math.sin(-rot);K=1.65;R=lambda u,v:(x+h*(u*c-v*K*s),y+h*(u*s+v*K*c))
    p.fill([R(.10*math.cos(t)+.02,.10*math.sin(t)*1-.40) for t in np.linspace(0,6.28,24)],col,al)
    for P,w in(([(0,-.25),(0,.06)],.17),([(0,-.22),(-.17,-.04),(-.14,.06)],.075),([(0,-.22),(.16,-.08),(.25,-.02)],.075),([(0,.05),(-.10,.26),(-.24,.44)],.095),([(0,.05),(.12,.22),(.13,.46)],.095)):p.line([R(*q) for q in P],h*w,col,al)
def loop():
    """옥상과 횡단보도가 둥글게 이어진 고리: 파란불 빛깔 줄무늬, 도는 방향, 걷는 사람 넷(지름 26칸, 가운데는 빈 구덩이)"""
    p=Pad(N=1536,seed=32);T=0x7fdce0;n=44
    for i in range(n):
        a0=2*math.pi*i/n;a1=a0+2*math.pi/n*.52;p.fill([pol(.62,a0),pol(.62,a1),pol(.84,a1),pol(.84,a0)],T,.95)
    p.ring(.905,.013,T,.9);p.ring(.555,.011,T,.85)
    for k in range(8):
        a=k*math.pi/4+.2;
        for d in(0,.05):p.line([pol(.93,a+d-.035),pol(.955,a+d),pol(.98,a+d-.035)] if 0 else [pol(.955,a+d-.030),pol(.93,a+d),pol(.955,a+d+.0)],.011,T,.0)
        p.fill([pol(.935,a),pol(.985,a),pol(.96,a+.055)],T,.9)
    p.wear(.52,.33,14,0);p.save('p7-loop',.92,84)
def sign():
    """바닥에 켜진 파란불: 걷는 사람 하나(둥근 테)"""
    p=Pad(N=512,seed=33);T=0x7fdce0;p.ring(.88,.045,T,.95);p.ring(.77,.018,T,.8);walker(p,0,0,1.0,T);p.wear(.40,.28,15,0);p.save('p7-walkman',.95)
def wide(name,draw,seed,al=.96,q=86,W=1024,H=512):
    """2:1 넓은 그림(구덩이 아래로 내려다보이는 장면). 점 단위로 그리고 가장자리를 어둠에 푼다"""
    K=2;im=np.zeros((H*K,W*K,3),np.float32);draw(im,W*K,H*K,np.random.RandomState(seed));y,x=np.mgrid[0:H*K,0:W*K].astype(np.float32);u=np.abs(x/(W*K)*2-1);v=np.abs(y/(H*K)*2-1);e=np.minimum((1-u)*2,(1-v))
    n=cv2.resize(fbm(6,seed,4),(W*K,H*K));a=np.clip((e-.02+.16*(n-.5))/.30,0,1);o=np.dstack([im,a*al]);p=o.copy();p[...,:3]*=p[...,3:];r=cv2.resize(p,(W,H),interpolation=cv2.INTER_AREA);A=r[...,3:];C=np.where(A>1/255,r[...,:3]/np.maximum(A,1/255),0)
    Image.fromarray((np.clip(np.dstack([C,A]),0,1)*255+.5).astype(np.uint8),'RGBA').save(OUT+name+'.webp',quality=q,method=6);print(name,os.path.getsize(OUT+name+'.webp')//1024,'KB')
def put(im,m,c,a=1.0): m=(m.astype(np.float32)/255*a)[...,None];im[:]=im*(1-m)+np.float32(c)*m
def shp(im,P,c,a=1.0,blur=0):
    m=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(m,[np.round(np.float32(P)*16).astype(np.int32)],255,cv2.LINE_AA,4)
    if blur:m=cv2.GaussianBlur(m,(0,0),blur)
    put(im,m,c,a)
def below(im,W,H,rs):
    """옥상 난간 너머로 내려다본 저녁 도로: 젖은 횡단보도, 은회색 승용차, 우산 넷"""
    n=cv2.resize(fbm(9,3,5),(W,H))[...,None];im[:]=np.float32((.115,.135,.165))*(.72+.6*n);R=lambda x0,y0,x1,y1:[(x0*W,y0*H),(x1*W,y0*H),(x1*W,y1*H),(x0*W,y1*H)]
    for y0,y1 in((0,.20),(.80,1)):shp(im,R(0,y0,1,y1),(.20,.21,.22),.9);shp(im,R(0,y1-.012 if y0==0 else y0,1,y1 if y0==0 else y0+.012),(.42,.44,.45))
    for i in range(24):
        for y in(.09,.91):
            if rs.rand()<.6:shp(im,R(i/24+.004,y-.07,i/24+.037,y+.07),(.17,.18,.19),.6)
    for i in range(26):
        x,y=rs.uniform(.03,.97)*W,rs.uniform(.24,.78)*H;l=np.zeros((H,W),np.uint8);cv2.ellipse(l,(int(x),int(y)),(int(rs.uniform(14,46)),int(rs.uniform(5,14))),0,0,360,255,-1,cv2.LINE_AA);put(im,cv2.GaussianBlur(l,(0,0),2),(.36,.44,.52),.30)
    for i in range(16):
        x=i/16
        if not .36<x<.62:shp(im,R(x,.492,x+.034,.508),(.80,.62,.22),.75)
    for i in range(9):shp(im,R(.40,.225+i*.064,.58,.225+i*.064+.034),(.82,.86,.86),.86)
    for x in(.355,.625):shp(im,R(x-.004,.215,x+.004,.785),(.74,.77,.77),.8)
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32([(.285*W,.60*H),(.62*W,.38*H),(.62*W,.84*H),(.285*W,.68*H)])],255);m=cv2.GaussianBlur(m,(0,0),26)*np.clip((.60-np.linspace(0,1,W,dtype=np.float32)[None,:])/.30,0,1);put(im,m,(1.0,.86,.56),.60)
    cx,cy=.235*W,.64*H;c=lambda u,v:(cx+u*W*.052,cy+v*H*.068)
    shp(im,[c(-1.12,-.9),c(1.12,-.9),c(1.12,1.25),c(-1.12,1.25)],(.02,.02,.03),.55,8)
    shp(im,[c(-1,-.72),c(-.86,-.94),c(.80,-.94),c(1,-.66),c(1,.66),c(.80,.94),c(-.86,.94),c(-1,.72)],(.70,.74,.78));shp(im,[c(-.62,-.74),c(.36,-.78),c(.36,.78),c(-.62,.74)],(.13,.15,.19));shp(im,[c(-.44,-.62),c(.12,-.62),c(.12,.62),c(-.44,.62)],(.76,.80,.84))
    for v in(-.66,.66):shp(im,[c(.92,v-.16),c(1.02,v-.16),c(1.02,v+.16),c(.92,v+.16)],(1,.95,.75))
    for x,y,k in((.655,.33,(.10,.11,.13)),(.672,.47,(.46,.16,.14)),(.70,.60,(.72,.58,.26)),(.652,.70,(.24,.32,.38))):
        r=.026*W;P=[(x*W+r*math.cos(t),y*H+r*math.sin(t)) for t in np.linspace(0,2*math.pi,9)[:-1]];shp(im,[(a+7,b+10) for a,b in P],(0,0,0),.5,6);shp(im,P,k)
        for i in range(8):
            l=np.zeros((H,W),np.uint8);cv2.line(l,(int(x*W*16),int(y*H*16)),(int(P[i][0]*16),int(P[i][1]*16)),255,2,cv2.LINE_AA,4);put(im,l,tuple(min(1,q*1.9+.08) for q in k),.7)
        P2=[(x*W+(a-x*W)*.5-3,y*H+(b-y*H)*.5-3) for a,b in P];shp(im,P2,tuple(min(1,q*1.35+.03) for q in k),.6)
    # 까마득한 아래: 옥상과 같은 높이로 보이지 않게 벽 밑을 어둡게 하고 저녁 안개를 깐다
    y,x=np.mgrid[0:H,0:W].astype(np.float32);v,u=y/H,x/W;f=cv2.resize(fbm(3.2,9,5),(W,H));m=np.clip(.20+.34*(f-.35),.06,.46)[...,None];im[:]=im*(1-m)+np.float32((.20,.25,.31))*m;im*=(1-.62*np.clip((.34-v)/.34,0,1)**1.3)[...,None]*(1-.50*np.clip((.16-u)/.16,0,1)**1.3)[...,None]
def emblem():
    """현관 바닥의 인조석 무늬: 황동 테, 청록 물결, 건물 이름"""
    p=Pad(N=768,seed=37);T=0x3f8a80;p.fill([(.95*math.cos(a),.95*math.sin(a)) for a in np.linspace(0,2*math.pi,90)],0xa9a694);p.fill([(.88*math.cos(a),.88*math.sin(a)) for a in np.linspace(0,2*math.pi,90)],T)
    p.fill([(.60*math.cos(a),.60*math.sin(a)) for a in np.linspace(0,2*math.pi,80)],0xb9b5a2)
    for r,w in((.95,.030),(.88,.022),(.60,.022)):p.ring(r,w,0xc09a4e,1)
    for i in range(24):a=i*math.pi/12;p.line([pol(.65,a),pol(.74,a+.06),pol(.83,a)],.022,0x8fd0c0,.95)
    p.wear(.26,.24,19,0);p.text('청록빌라',0,0,.29,0x24504a,1,45,1.5,'/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc');p.save('p7-emblem',.95)

def lane():
    """길 가운데 끊어진 노란 차선: 2.6칸마다 되풀이(칠 1.3칸), 폭 .5칸 띠의 가운데"""
    K=4;W,H=256*K,48*K;m=np.zeros((H,W),np.uint8);cv2.rectangle(m,(int(.25*W),int(.33*H)),(int(.75*W),int(.67*H)),255,-1);a=m.astype(np.float32)/255;f=cv2.resize(fbm(70,51,3),(1024,1024))[:H,:W];n=cv2.resize(fbm(16,52,4),(1024,1024))[:H,:W]
    a*=1-.55*np.clip((f-.52)/.10,0,1);c=rgb(0xe2ab3c)*(.80+.4*n)[...,None];o=np.dstack([c,a*.86]);p=o.copy();p[...,:3]*=p[...,3:];r=cv2.resize(p,(256,48),interpolation=cv2.INTER_AREA);A=r[...,3:];C=np.where(A>1/255,r[...,:3]/np.maximum(A,1/255),rgb(0xe2ab3c))
    Image.fromarray((np.clip(np.dstack([C,A]),0,1)*255+.5).astype(np.uint8),'RGBA').save(OUT+'p7-lane.webp',quality=90,method=6);print('p7-lane',os.path.getsize(OUT+'p7-lane.webp')//1024,'KB')

ALL=dict(cross=cross,crossteal=crossteal,pa=lambda:puddle('p7-puddle-a',41,[(-.10,.055,-.45,.62,0x9fe0dc,.85),(.26,.030,-.25,.45,0xf0c884,.6)]),pb=lambda:puddle('p7-puddle-b',43,[(.02,.060,-.5,.6,0xf0c884,.8)],.72,.7),proof=proof,state=state,skid=skid,sa=lambda:scorch('p7-burn-a',44),sb=lambda:scorch('p7-burn-b',52),rug=rug,park=park,loop=loop,sign=sign,below=lambda:wide('p7-below',below,3),lane=lane,emblem=emblem)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
    L=['p7-cross','p7-cross-b','p7-puddle-a','p7-puddle-b','p7-proof','p7-state','p7-skid','p7-burn-a','p7-burn-b','p7-rug','p7-park','p7-loop','p7-walkman'];o=Image.new('RGB',(5*384,3*384),(74,78,84))
    for i,n in enumerate(L):
        if os.path.exists(OUT+n+'.webp'):m=Image.open(OUT+n+'.webp').convert('RGBA').resize((380,380),Image.LANCZOS);o.paste(m,((i%5)*384,(i//5)*384),m)
    o.save('/tmp/w/r17/sheets/d_p7.jpg',quality=88)
