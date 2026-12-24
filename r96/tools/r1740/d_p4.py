# 4부 바닥 그림(투명 판): 칼 울림, 여섯 날개 문장, 금 간 장미 인장, 웅덩이, 검은 안개 못, 밀물 자락, 붉은 실 뭉치, 검은 틈, 두 꿈의 문장
from d_p5 import *
from dress import cr as crv
STL,STD,BLU,SIL=0x8f9bb0,0x4a5468,0x9cc6f2,0xc3ccda
def grd(p): g=np.linspace(-1,1,p.K,dtype=np.float32);return np.meshgrid(g,g)
def ringy():
    """칼 울림(지름 8칸): 갈림길에서 칼이 울 때 젖은 땅에 번진 세 겹 떨림. 눌린 풀결"""
    p=Pad(N=768,seed=91);x,y=grd(p);r=np.hypot(x,y);t=np.arctan2(y,x);n=cv2.resize(fbm(6,3,5),(p.K,p.K));f=cv2.resize(fbm(120,4,2),(p.K,p.K));A=np.zeros_like(r);L=np.zeros_like(r)
    for R,w in((.30,.040),(.56,.050),(.84,.060)):q=r-R-(n-.5)*.05-.012*np.sin(9*t+R*20);A=np.maximum(A,np.clip(1-np.abs(q)/w,0,1)**.7);L=np.maximum(L,np.clip(1-np.abs(q+w*.55)/(w*.40),0,1))
    A*=np.clip(.45+.9*n,0,1);p.a=(np.clip(A,0,1)*.80).astype(np.float32);p.c=(rgb(0x1d2420)*(1-L[...,None])+rgb(0xaebdc4)*L[...,None])*(.8+.4*f[...,None]);p.c=p.c.astype(np.float32);p.save('p4-ring',.95)
    p=Pad(N=512,seed=92);x,y=grd(p);r=np.hypot(x,y);A=sum(np.clip(1-np.abs(r-R)/w,0,1)**2*k for R,w,k in((.30,.030,.9),(.56,.034,.7),(.84,.040,.5)));p.a=np.clip(A,0,1).astype(np.float32);p.c=(np.zeros((p.K,p.K,3),np.float32)+rgb(BLU));p.save('p4-ring-glow',1)
def six():
    """여섯 날개 문장(지름 14칸): 한 문장이 여섯 조각으로 갈라져 조금씩 벌어졌다"""
    p=Pad(seed=93);rs=np.random.RandomState(3)
    for k in range(6):
        a0=math.pi/6+k*math.pi/3;off=.030+.014*(k%3);ox,oy=pol(off,a0);T=lambda r,a:(pol(r,a0+a)[0]+ox,pol(r,a0+a)[1]+oy);H=math.pi/6-.030
        arc=lambda r,h=H,n=14:[T(r,a) for a in np.linspace(-h,h,n)]
        p.fill(arc(.925)+arc(.175,H*.72)[::-1],INK,.92);p.fill(arc(.905)+arc(.20,H*.70)[::-1],(0x3c4659,0x424c60,0x363f52)[k%3],.96);p.line(arc(.875),.022,STL);p.line(arc(.800),.010,STL);cc=[T(.838,a) for a in np.linspace(-H*.86,H*.86,5)]
        for c in cc:circ(p,*c,.013,SIL)
        for j in range(5):   # 날개깃: 안쪽 한 점에서 바깥으로 펼친다
            for s_ in(-1,1):
                a=s_*(.045+.085*j);r1=.76-.045*j;P=[T(.245+.02*j,s_*.02),T(.46,a*.80-s_*.022),T(r1-.05,a-s_*.030),T(r1,a),T(r1-.06,a+s_*.026),T(.46,a*.80+s_*.026)];p.fill(P,INK);P2=[T(.265+.02*j,s_*.02),T(.46,a*.80-s_*.012),T(r1-.055,a-s_*.018),T(r1-.015,a),T(r1-.065,a+s_*.014),T(.46,a*.80+s_*.014)];p.fill(P2,(SIL,STL)[j%2],.95);p.line([T(.29+.02*j,s_*.02),T(.46,a*.80),T(r1-.05,a)],.0045,INK)
        circ(p,*T(.235,0),.034,INK);circ(p,*T(.235,0),.021,0xb79a5a)
        for _ in range(2):
            a=rs.uniform(-H*.7,H*.7);P=[T(rs.uniform(.80,.92),a)];r=.80
            while r>.42:r-=rs.uniform(.05,.10);a+=rs.uniform(-.07,.07);P.append(T(r,a))
            p.line(P,.0075,INK)
    p.fill([pol(.165+.012*math.sin(7*t),t) for t in np.linspace(0,6.2832,60,endpoint=False)],0x08090e,.96);p.ring(.168,.010,STL);p.wear(.22,.22,9,.02);p.save('p4-six',.97)
def rosea():
    """장미 인장(지름 13칸): 마른 장밋빛 꽃잎과 놋쇠 가시 고리, 한가운데부터 금이 갔다"""
    p=Pad(seed=94);rs=np.random.RandomState(5);DR,MR,LR,TH=0x4c2a2c,0x7a4644,0xa06a5e,0x8f7a48
    p.ring(.90,.058,INK,.92);p.ring(.90,.034,0x3a3a2e)
    for q in(0,1):p.line([pol(.90+.030*math.sin(9*t+q*math.pi),t) for t in np.linspace(0,6.2832,260)],.020,INK);p.line([pol(.90+.030*math.sin(9*t+q*math.pi),t) for t in np.linspace(0,6.2832,260)],.011,TH)
    for i in range(27):a=i*2*math.pi/27+.06;s_=1 if i%2 else -1;p.fill([pol(.90+s_*.022,a-.018),pol(.90+s_*.022,a+.018),pol(.90+s_*.072,a+.022)],TH)
    for R,n,o,c in((.76,9,.0,DR),(.62,8,.35,MR),(.47,7,.1,DR),(.34,6,.5,MR),(.21,5,.2,LR)):
        for i in range(n):
            a=2*math.pi*i/n+o;w=math.pi/n*1.30;P=[pol(R*.42,a-w*.5)]+[pol(R*(.86+.14*math.sin(math.pi*(q+w)/(2*w))+.025*math.cos(3*math.pi*q/w)),a+q) for q in np.linspace(-w,w,16)]+[pol(R*.42,a+w*.5)];p.fill(P,INK);cx,cy=pol(R*.62,a);p.fill([(cx+(u-cx)*.93,cy+(v_-cy)*.93) for u,v_ in P],c);p.line([pol(R*(.80+.10*math.sin(math.pi*(q+w)/(2*w))),a+q) for q in np.linspace(-w*.72,w*.72,10)],.008,LR if c!=LR else 0xc99a86,.8)
    p.line([pol(.012+.100*(t/12.6),t) for t in np.linspace(0,12.6,90)],.016,INK)
    for a0 in(.4,1.5,2.7,3.6,4.6,5.6):
        a=a0;P=[pol(.02,a)];r=.05
        while r<.97:r+=rs.uniform(.05,.11);a+=rs.uniform(-.13,.13);P.append(pol(r,a))
        for i,(q,e) in enumerate(zip(P[:-1],P[1:])):p.line([q,e],.022*(1-i/len(P))+.007,INK)
    p.wear(.24,.24,12,.02);p.save('p4-rose',.96)
def puddle(name,seed,sky=(0x2c3843,0x71818c)):
    """빗물 웅덩이: 젖은 테와 하늘빛"""
    p=Pad(N=640,seed=seed);x,y=grd(p);n=cv2.resize(fbm(2.6,seed,5),(p.K,p.K));n2=cv2.resize(fbm(9,seed+2,4),(p.K,p.K));d=np.hypot(x*.95,y*1.15)+(n-.5)*.95+(n2-.5)*.14;f=cv2.resize(fbm(5,seed+4,5,(3,1)),(p.K,p.K))[...,None];w=np.clip((.60-d)/.035,0,1);wt=np.clip((.80-d)/.20,0,1);p.a=np.maximum(w*.90,wt*.50).astype(np.float32)*np.clip((.99-np.maximum(np.abs(x),np.abs(y)))/.10,0,1);c=rgb(sky[0])*(1-f)+rgb(sky[1])*f;e=np.clip(1-np.abs(d-.585)/.020,0,1)[...,None];p.c=np.where(w[...,None]>.02,c*w[...,None]+rgb(0x2a261e)*(1-w[...,None]),rgb(0x2a261e)).astype(np.float32);p.c+=(rgb(0xb8c6cd)-p.c)*e*.55;p.save(name,.95,84)
def gloom():
    """검은 안개 못: 한약 냄새에 섞여 든 어둠"""
    p=Pad(N=768,seed=96);x,y=grd(p);n=cv2.resize(fbm(3,5,6),(p.K,p.K));n2=cv2.resize(fbm(8,6,5),(p.K,p.K));t=np.arctan2(y,x);r=np.hypot(x,y);sw=.5+.5*np.sin(3*t+8*np.log(r+.12)+n*7);d=r+(n-.5)*.7;p.a=(np.clip((.80-d)/.55,0,1)**1.2*np.clip((.98-r)/.12,0,1)*(.62+.38*sw)).astype(np.float32);k=np.clip(sw*n2*1.8-.35,0,1)[...,None];p.c=(rgb(0x0a0b12)*(1-k)+rgb(0x343a4e)*k).astype(np.float32);p.save('p4-gloom',.92)
def tide():
    """밀물이 남긴 물 자락(지름 11칸): 거품 테와 물결, 바닥의 조개"""
    p=Pad(seed=97);x,y=grd(p);n=cv2.resize(fbm(2.4,7,5),(p.K,p.K));n2=cv2.resize(fbm(12,8,4),(p.K,p.K));d=np.hypot(x,y)+(n-.5)*.75;w=np.clip((.66-d)/.030,0,1);wt=np.clip((.86-d)/.22,0,1);dp=np.clip((.62-d)/.5,0,1)[...,None];c=rgb(0x3f5862)*(1-dp)+rgb(0x142330)*dp;rp=.5+.5*np.sin(d*60+n2*7);c=c+(rgb(0x7f9aa5)-c)*(np.clip(rp*1.7-1.15,0,1)*.45)[...,None];p.a=(np.maximum(w*.88,wt*.50)*np.clip((.99-np.maximum(np.abs(x),np.abs(y)))/.08,0,1)).astype(np.float32);p.c=np.where(w[...,None]>.02,c*w[...,None]+rgb(0x2b2820)*(1-w[...,None]),rgb(0x2b2820)).astype(np.float32)
    for o,s_,al in((.645,.020,.95),(.52,.012,.5),(.40,.010,.3)):q=np.clip(1-np.abs(d-o+(n2-.5)*.05)/s_,0,1)*np.clip(n2*2.4-.45,0,1);p.c+=(rgb(0xdbe4e0)-p.c)*np.clip(q*1.3,0,1)[...,None]*al;p.a=np.maximum(p.a,(q*al).astype(np.float32))
    p.save('p4-tide',.95)
def knot():
    """붉은 실 뭉치(지름 6칸): 집집마다 이어진 실이 한곳에서 얽힌다"""
    p=Pad(N=640,seed=98);rs=np.random.RandomState(4)
    for k in range(26):
        a=2*math.pi*k/26+rs.uniform(-.1,.1);b=a+rs.uniform(1.6,3.4);R=rs.uniform(.70,.97);P=[pol(R,a),pol(R*.72,a+rs.uniform(-.35,.35)),pol(.40,a+rs.uniform(-.7,.7)),pol(rs.uniform(.08,.26),(a+b)/2+rs.uniform(-.6,.6)),pol(rs.uniform(.12,.30),(a+b)/2+rs.uniform(1.5,3)),pol(.42,b+rs.uniform(-.7,.7)),pol(rs.uniform(.6,.95),b)];Q=crv(P,10);p.line(Q,.017,0x1c0a0c,.8);p.line(Q,.009,(0x8c2f2c,0x6f2224,0xa8453c)[k%3])
    for _ in range(9):q=pol(rs.uniform(.05,.30),rs.uniform(0,6.28));circ(p,*q,.020,0x1c0a0c);circ(p,*q,.013,0xa8453c)
    p.save('p4-knot',.96)
def rift():
    """검은 틈(가로로 긴 갈라짐): 바닥이 벌어져 다른 시간이 비친다"""
    p=Pad(N=896,seed=99);x,y=grd(p);n=cv2.resize(fbm(4,9,5),(p.K,p.K));n1=np.interp(x[0],np.linspace(-1,1,22),np.random.RandomState(6).uniform(-.10,.10,22));w=.16*np.clip(1-np.abs(x)**2.2,0,1)**.6;d=np.abs(y-n1[None])-w*(.72+.7*n);core=np.clip(-d/.012,0,1);rim=np.clip(1-np.abs(d-.012)/.022,0,1)*(np.abs(x)<.95);p.a=np.maximum(core,rim*.95).astype(np.float32);dp=np.clip(-d/.12,0,1)[...,None];p.c=(rgb(0x23304a)*(1-dp)+rgb(0x040408)*dp).astype(np.float32);p.c+=(rgb(0xb9b2a4)-p.c)*(rim*np.clip(d/.01,0,1))[...,None];rs=np.random.RandomState(8)
    for i in range(16):
        x0=rs.uniform(-.8,.8);s_=rs.choice((-1,1));Y=np.interp(x0,x[0],n1)+s_*.10;P=[(x0,Y)]
        for _ in range(4):P.append((P[-1][0]+rs.uniform(-.06,.06),P[-1][1]+s_*rs.uniform(.03,.09)))
        for j,(a,b) in enumerate(zip(P[:-1],P[1:])):p.line([a,b],.012-.0025*j,0x14121a)
    for _ in range(60):
        x0=rs.uniform(-.75,.75);Y=np.interp(x0,x[0],n1)+rs.uniform(-.09,.09);i,j=int((Y*.5+.5)*p.K),int((x0*.5+.5)*p.K)
        if core[i,j]>.9:circ(p,x0,Y,rs.uniform(.002,.005),(0x9fc8ff,0xffd9a0)[rs.randint(2)],rs.uniform(.4,1),8)
    p.save('p4-rift',.96)
def twins():
    """두 꿈의 문장(지름 12칸): 왼쪽 반은 별과 성, 오른쪽 반은 구름과 단청. 가운데 칼 한 자루가 둘을 잇고 고리 셋이 번진다"""
    p=Pad(seed=100);A_,B_,GO=0x46587e,0x7e4a3e,0xc2a462;p.ring(.95,.030,INK,.9);p.ring(.95,.014,GO)
    h=lambda r,s_,n=60:[pol(r,t) for t in (np.linspace(math.pi*.25,math.pi*1.25,n) if s_<0 else np.linspace(-math.pi*.75,math.pi*.25,n))]
    p.fill(h(.90,-1),A_,.90);p.fill(h(.90,1),B_,.90)
    q=lambda u,v_:((u-v_)*.70711,(u+v_)*.70711)   # u = 칼날 방향(화면 세로), v = 가로
    for u,v_,r in((-.55,.42,.085),(-.10,.62,.060),(.38,.50,.075),(.05,.36,.045),(-.30,.72,.040),(.62,.26,.045)):
        P=[(u+(r if i%2==0 else r*.42)*math.cos(i*math.pi/5),v_+(r if i%2==0 else r*.42)*math.sin(i*math.pi/5)) for i in range(10)];p.fill([q(*e) for e in P],INK);p.fill([q(u+(a-u)*.76,v_+(b-v_)*.76) for a,b in P],0xe4d3a0)
    for u,v_,r in((-.48,-.46,.13),(.10,-.62,.12),(.46,-.36,.12),(-.06,-.34,.085)):
        for o in(0,1,2):t=np.linspace(0,4.6,40);P=[q(u+(r*(1-.16*k_))*math.cos(k_+o*2.1)*.9,v_+(r*(1-.16*k_))*math.sin(k_+o*2.1)) for k_ in t];p.line(P,.030,INK);p.line(P,.016,(0xd8b36a,0x7fa79a,0xd8c9a4)[o])
    p.line([q(-.88,0),q(.88,0)],.022,INK);p.line([q(-.88,0),q(.88,0)],.010,GO)
    for R in(.24,.42,.62):p.ring(R,.020,INK,.85);p.ring(R,.009,0xdfe8f2)
    p.fill([q(-.52,-.026),q(-.52,.026),q(.42,.036),q(.56,.006),q(.44,-.020)],INK);p.fill([q(-.50,-.013),q(-.50,.013),q(.41,.022),q(.52,.006),q(.43,-.008)],0xdde5ee);p.fill([q(-.54,-.070),q(-.54,.070),q(-.50,.070),q(-.50,-.070)],GO);p.fill([q(-.74,-.022),q(-.74,.022),q(-.54,.022),q(-.54,-.022)],0x23222a)
    p.wear(.22,.24,13,.02);p.save('p4-twins',.96)
ALL=dict(ring=ringy,six=six,rose=rosea,pa=lambda:puddle('p4-puddle-a',31),pb=lambda:puddle('p4-puddle-b',52),pc=lambda:puddle('p4-puddle-c',43,(0x1f2a36,0x5c6f82)),gloom=gloom,tide=tide,knot=knot,rift=rift,twins=twins)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
    L='p4-ring p4-ring-glow p4-six p4-rose p4-puddle-a p4-puddle-b p4-puddle-c p4-gloom p4-tide p4-knot p4-rift p4-twins'.split();o=Image.new('RGB',(4*480,3*480),(96,100,84))
    for i,n in enumerate(L):
        if os.path.exists(OUT+n+'.webp'):m=Image.open(OUT+n+'.webp').convert('RGBA');m.thumbnail((474,474),Image.LANCZOS);o.paste(m,((i%4)*480,(i//4)*480),m)
    o.save('/tmp/w/r17/sheets/d_p4.jpg',quality=88)
