import cv2
# S-03 장(백태강 무도 학원) 바닥·벽 일곱 벌: 대련장 · 시험장 · 흰 매트 · 멎은 장 · 빗속 거리 · 관람석 뒤 천막 · 검은 고리
from l_s4 import *
INKC=0x17131a
def seep(s,seed,f0=6,lo=.60,hi=.72,amt=.80,c=INKC,rim=0x3a1a20,st=(1,1)):
    """나뭇결·솔기를 타고 스며든 먹빛: 검붉은 테 안쪽이 먹으로 죽었다"""
    f=fbm(f0,seed,6,st);r=np.clip((f-lo+.045)/(hi-lo),0,1);k=np.clip((f-lo)/(hi-lo),0,1);mixm(s,r*(1-k)*amt*.55,rim);mixm(s,k*amt,c);return k
# 1 대련장 ---
def gymmaple(seed,mean):
    """대련장: 좁은 단풍나무 마루, 발에 닳아 허옇게 뜬 길, 널 사이로 먹빛이 스몄다"""
    s=Surf(0x33271d,seed);s.boards(T/20,pal=(0xa58c68,0x9b815e,0xb09672,0x927a58),gap=.010,dh=.008,grain=.13,ends=(1.1,2.6),var=.06);yy,xx=YX();d=np.abs(((yy*20/T)%1)-.5)*2;f=fbm(7,seed+3,5);mixm(s,np.clip((d-.72)/.28,0,1)*np.clip((f-.50)/.22,0,1)*.78,INKC);seep(s,seed+5,16,.84,.95,.46,st=(5,1));scuff(s,30,seed+2,0xc2ab86,(.15,.6),.008,.24);scuff(s,16,seed+6,0x3a2f27,(.1,.35),.010,.30);s.dirt(.18,2.4,3,0x241c17,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def gymwall(seed,mean):
    """대련장 벽: 아래는 짙은 나무 판벽, 위는 바랜 크림색 회벽. 판벽 위로 먹빛이 거꾸로 번져 오른다"""
    s=Surf(0x9a937f,seed,wall=True);s.tone(.88+.18*fbm(12,seed,5));yy,xx=YW();n=6;H=1.75
    s.box(0,0,T,H,0x4a3020,.030,.02)
    for i in range(n): x=i*T/n;s.box(x+.05,.34,x+T/n-.05,H-.16,rgb(0x573a27)*s.rs.uniform(.92,1.08),-.030,.03);s.box(x+.13,.42,x+T/n-.13,H-.24,rgb(0x5f412c)*s.rs.uniform(.92,1.08),.022,.04)
    s.tone(1-(yy<H)*.16*(fbm(14,seed+2,4,(1,6))));s.box(0,H-.02,T,H+.10,0x3b261a,.050,.02);s.box(0,0,T,.24,0x2c1e17,.050,.03);s.box(0,T-.20,T,T,0x3f2a1d,.060,.03)
    e=H+.05+.80*fbm(13,seed+7,4,(1,6))**1.6;k=np.clip((e-yy)/.55,0,1)*(yy>H+.10);mixm(s,k*.52,INKC)
    s.cracks(2,seed+4,.014,1.5,0x5a5446);s.dirt(.22,2.4,3,0x2a231b,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
# 2 시험장 ---
def exammat(seed,mean):
    """시험장: 톱니로 맞물린 회청색 고무 매트, 가장자리마다 눌린 발자국"""
    s=Surf(0x23282f,seed);n=4;w=T/n;r=s.rs
    s.grid(w,pal=(0x5e6975,0x55606c),gap=0,dh=0,chk=True,var=.03)
    def seam(a,b,ax):   # 톱니로 물린 이음매 한 줄
        o=[];q=6
        for t in range(q):
            for u,v in((0,0),(.30,0),(.24,1),(.76,1),(.70,0)): d=(1 if t%2 else -1)*v*.050;p=(t+u)/q*w;o.append((a+p,b+d) if ax else (b+d,a+p))
        return o+[((a+w,b) if ax else (b,a+w))]
    for i in range(n):
        for j in range(1,n): s.line(seam(i*w,j*w,1),.016,0x20262d,-.012);s.line(seam(i*w,j*w,0),.016,0x20262d,-.012)
    [s.box(*q,0x20262d,-.012,.006) for q in((0,0,T,.008),(0,T-.008,T,T),(0,0,.008,T),(T-.008,0,T,T))]
    s.tone(.95+.10*fbm(120,seed+1,2));scuff(s,40,seed+2,0x7d8894,(.1,.4),.010,.22);scuff(s,18,seed+3,0x2c3139,(.1,.35),.012,.34);seep(s,seed+5,9,.90,.98,.09);s.dirt(.20,2.4,3,0x1c2025,lo=.5,hi=.95);return s.finish(mean=mean,ao=.50)
def examwall(seed,mean):
    """시험장 벽: 칠한 콘크리트 블록. 아래 남색, 위 회백, 허리에 붉은 줄 하나, 오래된 땀때"""
    s=Surf(0x5a5e63,seed,wall=True);yy,xx=YW();n=14;h=T/n;H=h*6
    for j in range(n):
        for i in range(-1,6): x=(i+(j%2)*.5)*T/5;a,b=max(0,x+.010),min(T,x+T/5-.010);(s.box(a,j*h+.010,b,(j+1)*h-.010,rgb(0x33404f if j<6 else 0x8b8f90)*s.rs.uniform(.95,1.05),.014,.014) if b-a>.05 else None)
    s.box(0,H-.05,T,H+.07,0x74332f,.004,.006);s.tone(.90+.16*fbm(40,seed+1,3));m=(yy<H).astype(np.float32);s.c*=(1-m*.18*fbm(16,seed+4,4,(1,2)))[...,None]
    for x,w,y0,l in((.8,.12,4.2,1.8),(2.6,.09,4.0,1.2),(3.8,.14,4.2,2.2)): mixm(s,np.clip(np.exp(-((xx-x)/w)**2)*np.clip((y0-yy)/l,0,1)*(yy<y0)*np.clip(1-(y0-yy)/l,0,1)*2.4*(.4+.6*fbm(24,seed+int(x*9),3,(1,6))),0,1)*.36,0x565a5a)
    s.box(0,0,T,.20,0x20262d,.045,.03);s.box(0,T-.18,T,T,0x4d5256,.05,.03);s.dirt(.22,2.4,3,0x202428,lo=.46,hi=.92);return s.finish(mean=mean,ao=.70)
# 3 흰 매트 ---
def canvasmat(seed,mean):
    """재인과의 대련: 두 겹으로 꿰맨 흰 광목 매트, 올이 닳고 군데군데 먹빛이 튀었다"""
    s=Surf(0x8f8a7e,seed);yy,xx=YX();s.tone(.94+.07*np.sin(xx*U*.42)*np.sin(yy*U*.42)*.5+.06*fbm(150,seed,2));s.tone(.90+.18*fbm(12,seed+1,4));s.h+=(.020*fbm(7,seed+2,4)).astype(np.float32)
    for i in range(3): p=min(T-.03,max(.03,i*T/2));[s.box(*q,0x69655b,-.012,.010) for q in((p-.012,0,p+.012,T),(0,p-.012,T,p+.012))];[[s.box(p+d-.006,y,p+d+.006,y+.055,0x5c574d,.004,.004) for y in np.arange(.02,T,.10)] for d in(-.055,.055) if 0<p+d<T];[[s.box(x,p+d-.006,x+.055,p+d+.006,0x5c574d,.004,.004) for x in np.arange(.02,T,.10)] for d in(-.055,.055) if 0<p+d<T]
    r=s.rs
    for _ in range(7):
        x,y=r.uniform(.4,T-.4),r.uniform(.4,T-.4);[s.disc(x+a*math.cos(t),y+a*math.sin(t),q,INKC,0,0,.62,ry=q*.8) for a,t,q in [(r.uniform(.0,.24),r.uniform(0,6.3),r.uniform(.008,.034)) for _ in range(9)]]
    scuff(s,34,seed+3,0x5f5b52,(.12,.5),.012,.26);s.dirt(.24,2.4,3,0x4a453b,lo=.48,hi=.94);return s.finish(mean=mean,ao=.55)
def webwall(seed,mean):
    """대련장 벽: 어두운 회벽 가득 거미줄 금, 밑동에는 검붉은 완충띠"""
    s=Surf(0x74736f,seed,wall=True);r=s.rs;s.tone(.86+.22*fbm(11,seed,5));yy,xx=YW()
    for cx,cy,R in((1.55,2.55,1.35),):
        n=9;A=[2*math.pi*i/n+r.uniform(-.30,.30) for i in range(n)];L=[R*r.uniform(.35,1.10) for _ in A];s.tone(1-.26*np.exp(-(((xx-cx)/.30)**2+((yy-cy)/.30)**2)))
        for a,l in zip(A,L):
            P=[(cx,cy)];b=a
            for t in range(6): b+=r.uniform(-.38,.38);b=a+(b-a)*.7;P.append((P[-1][0]+l/6*math.cos(b),P[-1][1]+l/6*math.sin(b)))
            s.line(P[:4],.022,0x2b2a2a,-.016);s.line(P[3:],.011,0x353433,-.008);q=P[r.randint(2,5)];b=a+r.choice((-1,1))*r.uniform(.6,1.0);s.line([q,(q[0]+.16*math.cos(b),q[1]+.16*math.sin(b)),(q[0]+.30*math.cos(b+.3),q[1]+.30*math.sin(b+.3))],.010,0x353433,-.006)
        f=fbm(9,seed+3,5);m=np.clip((f-.30-np.hypot(xx-cx,(yy-cy))/.75*.62)/.03,0,1);mixm(s,m*.85,0x4a4745);s.h-=(.030*m).astype(np.float32)
    s.cracks(3,seed+4,.014,1.7,0x35333a)
    H=1.10;n=5
    for i in range(n): x=i*T/n;s.box(x+.012,.12,x+T/n-.012,H,rgb(0x57242a)*r.uniform(.93,1.06),.055,.06);s.line([(x+T/n/2,.30),(x+T/n/2,H-.16)],.010,0x3c191e,-.006)
    s.box(0,0,T,.12,0x1f1c1d,.03,.02);s.box(0,T-.18,T,T,0x45433f,.05,.03);s.dirt(.24,2.4,3,0x232120,lo=.46,hi=.92);return s.finish(mean=mean,ao=.80)
# 4 멎은 장 ---
HOLE={}
def stopfloor(seed,mean):
    """죽음의 시간: 빛을 잃은 마루. 널이 부러지고 빠져 밑의 장선과 어둠이 드러났다"""
    s=Surf(0x101216,seed);yy,xx=YX();[s.box(x,0,x+.10,T,0x2a2b2e,.004,.01) for x in np.arange(.35,T,.75)];D=Surf(0x101216,seed);D.c=s.c.copy();D.h=s.h.copy();s.boards(T/15,pal=(0x6e7077,0x63666e,0x787a80,0x5a5d65),gap=.018,dh=.030,grain=.20,ends=(.8,2.2),var=.09)
    f=fbm(5,seed+8,5);jag=.05*np.sign(np.sin(yy*2*math.pi*15/T))*fbm(20,seed+9,2);m=np.clip((f+jag-.865)/.012,0,1);s.c=s.c*(1-m[...,None])+D.c*m[...,None];m2=blur(m,.05);s.h=s.h*(1-m2)+(D.h-.012)*m2;e=np.clip(blur(m,.05)*1.6,0,1)*(1-m);mixm(s,e*.42,0x2c2d31);HOLE['m']=m
    r=s.rs
    for _ in range(60): s.disc(r.uniform(.05,T-.05),r.uniform(.05,T-.05),r.uniform(.008,.026),rgb((0x9a9ca0,0x85878b)[r.randint(2)]),.014,.010,.85)
    mixm(s,np.clip((fbm(8,seed+4,5)-.55)/.35,0,1)*.24,0x9aa0a8);s.cracks(5,seed+5,.018,1.8,0x15161a);s.dirt(.18,2.4,3,0x1a1b1f,lo=.5,hi=.95);return s.finish(mean=mean,ao=.85)
def stopwall(seed,mean):
    """죽음의 시간 벽: 회칠이 통째로 떨어져 가로 욋가지(라스)가 갈비뼈처럼 드러났다"""
    s=Surf(0x7f838a,seed,wall=True);s.tone(.86+.22*fbm(10,seed,5));B=Surf(0x0f1013,seed+5,wall=True);n=34;h=T/n;r=s.rs
    for j in range(n):
        x=-r.rand()*1.4
        while x<T: l=r.uniform(.9,1.9);a,b=max(0,x),min(T,x+l-.03);(B.box(a,j*h+.022,b,(j+1)*h-.022,rgb((0x6a5a48,0x5c4e3f,0x756450)[r.randint(3)])*r.uniform(.88,1.08),.022,.012) if b-a>.04 else None);x+=l
    for x in(.55,1.65,2.75,3.85): B.tone(1-.34*np.exp(-((YW()[1]-x)/.09)**2))
    f=fbm(3,seed+7,6);yy,xx=YW();m=np.clip((f-.52)/.014,0,1)*np.clip((T-.35-yy)/.1,0,1)*np.clip((yy-.30)/.1,0,1);rim=np.clip(blur(m,.03)*(1-m)*2.2,0,1);s.c=s.c*(1-m[...,None])+B.c*m[...,None];s.h=s.h*(1-m)+(B.h-.060)*m;mixm(s,rim*.24,0xa2a4a6)
    s.cracks(5,seed+1,.020,2.4,0x35373b);s.box(0,0,T,.24,0x3b3d42,.05,.03);s.box(0,T-.20,T,T,0x4a4d53,.05,.03);s.dirt(.22,2.4,3,0x1d1f23,lo=.46,hi=.92);return s.finish(mean=mean,ao=.85)
# 5 빗속 ---
def rainroad(seed,mean):
    """스물세 해 전의 아스팔트: 빗물막이 번들거리고 덧댄 자국과 금 사이로 검은 물이 고였다"""
    s=Surf(0x34383f,seed);s.tone(.84+.30*fbm(230,seed,2));r=s.rs;s.h+=(.010*fbm(210,seed+1,2)).astype(np.float32)
    for _ in range(1500): x,y=r.uniform(.02,T-.02),r.uniform(.02,T-.02);s.disc(x,y,r.uniform(.006,.015),rgb((0x5d636c,0x4c525a,0x6d737b)[r.randint(3)]),.004,.004,.60)
    for x,y,w,h in((.55,.70,1.25,.85),(2.75,2.55,1.10,1.45),(1.35,3.35,.80,.60)): s.box(x,y,x+w,y+h,0x292c32,.010,.02,.70);s.line([(x,y),(x+w,y),(x+w,y+h),(x,y+h),(x,y)],.030,0x1c1e22,.006,.8)
    s.cracks(6,seed+3,.018,1.8,0x17181c);f=fbm(5,seed+5,5);w=np.clip((f-.62)/.10,0,1);mixm(s,w*.58,0x1b2028);s.h*=(1-.85*w);hl=np.clip((fbm(10,seed+6,4)-.60)/.3,0,1)*w;mixm(s,hl*.26,0x66727f);s.dirt(.20,2.4,3,0x15171b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.60)
def rainwall(seed,mean):
    """도시 남부의 뒷골목 벽: 아래는 붉은 벽돌, 위는 시멘트 칠. 빗물 자국과 뜯긴 전단, 가스관 한 줄"""
    s=Surf(0x5d6469,seed,wall=True);s.tone(.86+.22*fbm(12,seed,5));r=s.rs;n=24;h=T/n;K=13;H=h*K
    for j in range(K):
        for i in range(-1,10): x=(i+(j%2)*.5)*T/9;a,b=max(0,x+.012),min(T,x+T/9-.012);(s.box(a,j*h+.012,b,(j+1)*h-.012,rgb((0x5a3a34,0x4d322e,0x664239)[r.randint(3)])*r.uniform(.88,1.08),.022,.016) if b-a>.05 else None)
    s.box(0,H-.02,T,H+.07,0x4a4f54,.045,.02);yy,xx=YW()
    for x,y,w,hh,c in((.55,2.75,.50,.68,0x8b8570),(1.12,2.62,.46,.62,0x5e7078),(3.05,2.80,.52,.70,0x8a7d45)):
        P=[(x,y),(x+w*.55,y+r.uniform(-.02,.03)),(x+w,y+.12),(x+w-.02,y+hh),(x+w*.4,y+hh-.02),(x+.02,y+hh*.92)];s.add(s.mask(P),c,.006,.006,.80);[s.box(x+.07,y+.18+q*.10,x+w-.10-.08*(q%2),y+.205+q*.10,0x3a3a38,0,0,.55) for q in range(4)]
    s.box(3.92,0,4.02,T,0x3d4347,.060,.04);[s.box(3.86,y,4.08,y+.07,0x2d3236,.075,.02) for y in(.9,2.3,3.7)]
    for x,w,l in((.35,.10,2.6),(1.9,.16,3.2),(2.6,.07,1.9),(3.5,.12,2.8)): mixm(s,np.clip(np.exp(-((xx-x)/w)**2)*np.clip((yy-(T-l))/l,0,1)*(.4+.6*fbm(26,seed+int(x*11),3,(1,6))),0,1)*.55,0x24292d)
    s.box(0,0,T,.20,0x34393d,.05,.03);s.box(0,T-.18,T,T,0x4a4f53,.06,.03);s.dirt(.24,2.4,3,0x1a1d20,lo=.46,hi=.92);return s.finish(mean=mean,ao=.80)
# 6 천막 ---
def tentfloor(seed,mean):
    """관람석 뒤: 다져진 흙 위에 깐 바랜 방수포, 이어 꿰맨 자리와 쇠고리, 그 위로 번진 흙발자국"""
    s=Surf(0x55534a,seed);s.tone(.92+.12*fbm(170,seed,2,(1,1)));yy,xx=YX();wr=fbm(9,seed+1,5,(3,1));s.h+=(.030*wr).astype(np.float32);s.tone(.86+.26*wr);r=s.rs
    for i in range(4):
        p=min(T-.05,max(.05,i*T/3));s.box(0,p-.050,T,p+.050,0x48463e,.012,.012);[s.box(x,p+d-.006,x+.07,p+d+.006,0x7a766a,.003,.004) for x in np.arange(.02,T,.13) for d in(-.030,.030)]
        [(s.disc(x,p,.034,0x8a8576,.010,.010),s.disc(x,p,.018,0x16151a,-.02,.004)) for x in np.arange(.30,T,.75)]
    f=fbm(5,seed+5,6);m=np.clip((f-.64)/.12,0,1);mixm(s,m*.62,0x3d342a);s.h+=(.010*m*fbm(80,seed+6,2)).astype(np.float32);scuff(s,30,seed+2,0x2f2a23,(.1,.4),.016,.36);seep(s,seed+9,8,.92,.99,.40);s.dirt(.24,2.4,3,0x1f1c18,lo=.48,hi=.94);return s.finish(mean=mean,ao=.70)
def tentwall(seed,mean):
    """천막 벽: 바랜 검붉은 띠와 잿빛 띠가 번갈아 드리운 두꺼운 범포, 쇠고리마다 꿰어 맨 줄"""
    s=Surf(0x4d3034,seed,wall=True);yy,xx=YW();n=6;b=((xx*n/T).astype(int)%2)[...,None];s.c=np.where(b>0,rgb(0x6f6b69),rgb(0x43232a)).astype(np.float32);fo=np.sin(xx*2*math.pi*18/T+.5*np.sin(yy*1.7+seed))+.5*np.sin(xx*2*math.pi*31/T+1.3);s.h+=(.014*fo).astype(np.float32);s.tone(.92+.070*fo);s.tone(.88+.20*fbm(30,seed,3,(1,5)))
    z=2.55;s.box(0,z-.09,T,z+.09,0x39312d,.030,.02)
    for i in range(12): x=(i+.5)*T/12;s.disc(x,z,.045,0x6d6348,.016,.012);s.disc(x,z,.022,0x100e10,-.03,.004);(s.line([(x,z),(x+T/24,z-.18),(x+T/12,z)],.022,0x5f553f,.012,.95) if i<11 else None)
    s.box(0,0,T,.16,0x2a2320,.02,.03);k=np.clip((.75*fbm(8,seed+3,4)+.16-yy)/.35,0,1);mixm(s,k*.60,0x2a221c);s.box(0,T-.14,T,T,0x2e2422,.05,.03);s.dirt(.24,2.4,3,0x18130f,lo=.46,hi=.92);return s.finish(mean=mean,ao=.85)
# 7 검은 고리 ---
def ringfloor(seed,mean):
    """검은 고리: 먹빛에 절어 새까맣게 죽은 대련장 마루. 흰 마루는 몇 자락만 남았고 금 간 틈으로 붉은 빛이 스민다"""
    s=Surf(0x0e0c10,seed);s.boards(T/20,pal=(0x39343a,0x322e34,0x403a40,0x2c282e),gap=.014,dh=.012,grain=.18,ends=(1.1,2.6),var=.09);W=Surf(0x33271d,seed+1);W.boards(T/20,pal=(0x8b775c,0x806d53,0x957f62),gap=.014,dh=.012,grain=.14,ends=(1.1,2.6),var=.06);f=fbm(5,seed+3,6);m=np.clip((f-.80)/.07,0,1);r=np.clip((f-.74)/.06,0,1)*(1-m);s.c=s.c*(1-m[...,None]*.36)+W.c*m[...,None]*.36;mixm(s,r*.42,0x4a1f25)
    s.cracks(6,seed+4,.026,2.0,0x070608);s.cracks(3,seed+5,.012,1.5,0x6d1f1c,area=None);s.dirt(.18,2.4,3,0x0a090b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.70)
def ringwall(seed,mean):
    """검은 고리 벽: 관람석 뒤를 막은 검은 장막, 나무 기둥 사이로 무겁게 접혔고 아래가 붉게 젖었다"""
    s=Surf(0x2a262d,seed,wall=True);yy,xx=YW();fo=np.sin(xx*2*math.pi*14/T+.6*np.sin(yy*1.3+seed))+.45*np.sin(xx*2*math.pi*25/T+.8);s.h+=(.016*fo).astype(np.float32);s.tone(.94+.085*fo);s.tone(.86+.24*fbm(24,seed,3,(1,5)));sw=1.15+.18*np.sin(xx*2*math.pi*2/T);mixm(s,np.clip((sw+.55*fbm(9,seed+3,4)-yy)/.8,0,1)*.52,0x4a171c)
    for i in range(3): x=i*T/3;s.box(x+.02,0,x+.20,T,0x2a2224,.020,.02)
    s.box(0,T-.34,T,T-.14,0x2e2526,.080,.03);[s.disc((i+.5)*T/15,T-.38,.032,0x7d6a4a,.030,.012) for i in range(15)];s.box(0,0,T,.18,0x1c181b,.04,.03);s.box(0,T-.14,T,T,0x1f1a1d,.03,.02);s.dirt(.20,2.4,3,0x0c0a0d,lo=.46,hi=.92);return s.finish(mean=mean,ao=.90)
def holes(s):
    """꺼진 마루 구멍: 안쪽과 둘레의 흰 테를 눌러 깊고 어둡게"""
    o=E(s);m=cv2.resize(HOLE['m'].astype(np.float32),(1024,1024),interpolation=cv2.INTER_AREA);d=cv2.dilate(m,np.ones((9,9),np.uint8));d=cv2.GaussianBlur(d,(0,0),2.0);L=o.max(-1,keepdims=True);cap=np.where(m[...,None]>.5,.15,.30);k=np.minimum(1,cap/np.maximum(L,1e-3));o=o*(1-d[...,None])+o*k*d[...,None]
    for _ in range(3): g=o.mean(-1);q=np.pad(g,256,mode='symmetric');q=cv2.GaussianBlur(q,(0,0),52)[256:-256,256:-256];o=np.clip(o*np.clip(g.mean()/q,.80,1.28)[...,None],0,1)   # 구름 같은 큰 얼룩을 고른다
    return o
LOOKS={'gymmaple':lambda:(E(gymmaple(801,116)),gymwall(802,102)),'gymexam':lambda:(E(E(exammat(811,104))),examwall(812,102)),'gymcanvas':lambda:(E(E(canvasmat(821,132))),webwall(822,98)),'gymstopped':lambda:(holes(stopfloor(831,98)),stopwall(832,108)),
 'gymrain':lambda:(E(E(rainroad(841,88))),rainwall(842,96)),'gymtent':lambda:(E(E(tentfloor(851,96))),tentwall(852,106)),'gymring':lambda:(E(ringfloor(861,92)),ringwall(862,92))}
if __name__=='__main__':
    import multiprocessing as mp
    want=sys.argv[1:] or list(LOOKS)
    def job(k):
        try: look(k,*LOOKS[k]());print(k,'ok',flush=True)
        except Exception as e: import traceback;traceback.print_exc()
    with mp.get_context('fork').Pool(1) as p: p.map(job,want,1)
