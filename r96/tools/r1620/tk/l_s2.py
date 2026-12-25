# S-02 장(밤의 학교) 바닥·벽 여덟 벌: 현관 · 순찰 복도 · 서른 책상 교실 · 교무실 · 분필 복도 · 음악실 · 불 꺼진 교실과 보건실 · 방송실과 자료실
from l_s4 import *
def polish(s,cx,cy,rx,ry,a): yy,xx=YX();s.tone(1+a*np.exp(-((xx-cx)/rx)**2-((yy-cy)/ry)**2))
def drips(s,xs,seed,c,a=.4):
    yy,xx=YW()
    for x,w,y0,l in xs: mixm(s,np.clip(np.exp(-((xx-x)/w)**2)*(yy<y0)*np.clip(1-(y0-yy)/l,0,1)*np.clip((y0-yy)/.12,0,1)*(.35+.65*fbm(26,seed+int(x*9),3,(1,7))),0,1)*a,c)
def chips(s,n,area,c,seed,q=(.02,.07)):
    r=np.random.RandomState(seed)
    for _ in range(n): x,y=r.uniform(area[0],area[2]),r.uniform(area[1],area[3]);a=r.uniform(0,6);s.add(s.mask([(x+r.uniform(*q)*math.cos(a+t),y+r.uniform(*q)*.8*math.sin(a+t)) for t in np.arange(8)*.785]),c,-.007,.006,.8)
# 1 현관 ---
def dokkidashi(seed,mean):
    """현관 바닥: 도끼다시(갈아 낸 인조석). 풀빛 도는 잿빛 판에 검은 줄눈, 가장자리마다 팥빛 띠"""
    s=Surf(0x7c8375,seed);yy,xx=YX();r=s.rs
    b=((xx%2.25<.30)|(yy%2.25<.30)).astype(np.float32);mixm(s,b,0x6a5a4e);s.tone(.93+.12*fbm(7,seed,4))
    for _ in range(3800): x,y=r.uniform(.02,T-.02),r.uniform(.02,T-.02);q=r.uniform(.010,.030);a=r.uniform(0,3.1);s.add(s.mask([(x+q*r.uniform(.6,1.1)*math.cos(a+t),y+q*r.uniform(.6,1.1)*math.sin(a+t)) for t in np.arange(5)*1.2566]),rgb((0xb6b5a4,0x3f443d,0x9a8f78,0x596153,0xc8c5b4)[r.randint(5)]),0,.004,.55)
    for p in(0,.30,2.25,2.55): s.box(p-.007,0,p+.007,T,0x4a463a,-.003,.005);s.box(0,p-.007,T,p+.007,0x4a463a,-.003,.005)
    s.cracks(3,seed+1,.010,1.3,0x3a3d36);scuff(s,18,seed+5,0x3a3f38,(.2,.8),.010,.3);s.dirt(.18,2.4,3,0x23271f,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def mintwall(seed,mean):
    """현관 벽: 허리까지 옥빛 유성 칠, 위는 누렇게 바랜 수성 칠, 경계의 짙은 줄과 갈아 낸 돌 걸레받이"""
    s=Surf(0xa9a48f,seed,wall=True);s.tone(.88+.18*fbm(10,seed,5));H=1.42;s.box(0,0,T,H,0x6c9484,.012,.008);yy,xx=YW();m=(yy<H).astype(np.float32);s.c*=(1-m*.20*fbm(16,seed+4,4))[...,None];s.h+=(m*.004*fbm(60,seed+5,2)).astype(np.float32)
    s.box(0,H,T,H+.055,0x2f4a40,.016,.004);s.box(0,0,T,.26,0x5d6158,.045,.02);chips(s,34,(.1,.32,T-.1,H-.08),0xa7a48f,seed+1);chips(s,10,(.1,1.6,T-.1,2.9),0x7f7b69,seed+2,(.03,.10))
    drips(s,((.7,.10,2.9,1.5),(2.3,.07,2.6,1.0),(3.6,.13,2.95,1.8)),seed,0x6b6247,.36);s.cracks(3,seed+3,.012,1.3,0x5d5a4c,area=(0,1.6,T,3.2));s.dirt(.18,2.4,3,0x2b2d25,lo=.48,hi=.94);return s.finish(mean=mean,ao=.7)
# 2 순찰 복도 ---
def waxvinyl(seed,mean):
    """복도 바닥: 왁스를 먹인 쪽빛 도는 장판 타일, 가운데에 발길로 닳아 번들거리는 길"""
    s=Surf(0x2e3947,seed);s.grid(T/8,pal=(0x57677a,0x4f5f72,0x5f7083),gap=.010,dh=.004,bevel=.007,var=.05);s.tone(.93+.12*fbm(60,seed+1,2));yy,xx=YX()
    s.tone(1+.16*np.exp(-((yy-T/2)/.75)**2)*(.6+.6*fbm(5,seed+3,4,(5,1))));scuff(s,34,seed+2,0x252e39,(.15,.7),.010,.42);s.box(0,.10,T,.20,0x8b7d4a,0,.004,.65);s.dirt(.18,2.4,3,0x161c24,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def navydado(seed,mean):
    """복도 벽: 아래는 남빛 칠, 위는 푸르스름한 흰 칠, 허리에 나무 손잡이대, 어깨가 스친 검은 자국"""
    s=Surf(0x97a0a8,seed,wall=True);s.tone(.90+.15*fbm(12,seed,5));yy,xx=YW();H=1.16;s.box(0,0,T,H,0x33445f,.010,.008);m=(yy<H).astype(np.float32);s.c*=(1-m*.18*fbm(20,seed+4,4))[...,None]
    s.box(0,H-.02,T,H+.12,0x6d5236,.070,.03);s.box(0,H+.055,T,H+.075,0x8f6f4a,.074,.006,.7);s.box(0,0,T,.20,0x1f2734,.045,.02)
    for k in range(9): x=.25+k*.5;s.box(x-.012,.20,x+.012,H-.02,0x2a3950,.004,.004)
    r=s.rs;[s.line([(x,1.5+r.uniform(0,.5)),(x+r.uniform(.2,.8),1.5+r.uniform(0,.5))],.014,0x6a727b,0,.35) for x in r.uniform(.1,3.6,14)];chips(s,18,(.1,.25,T-.1,H-.1),0x8a94a0,seed+1);drips(s,((1.2,.10,2.9,1.2),(3.3,.08,2.7,1.0)),seed,0x5d6a74,.34);s.dirt(.18,2.4,3,0x1b212a,lo=.48,hi=.94);return s.finish(mean=mean,ao=.75)
# 3 교실 ---
def stripfloor(seed,mean):
    """교실 바닥: 좁고 긴 마루널, 왁스와 책상 다리가 남긴 점, 옹이"""
    s=Surf(0x33231a,seed);s.boards(T/18,(0x9d7446,0x91693d,0xa87e4e,0x865f38),axis='y',gap=.010,ends=(1.2,2.6),dh=.008,grain=.20,var=.07);r=s.rs
    for _ in range(26): x,y=r.uniform(.1,T-.1),r.uniform(.1,T-.1);s.disc(x,y,r.uniform(.012,.024),0x4a311e,-.002,.004,.8,ry=r.uniform(.02,.04))
    for _ in range(46): s.disc(r.uniform(.1,T-.1),r.uniform(.1,T-.1),.020,0x4d3725,-.003,.004,.55)
    scuff(s,30,seed+2,0x54391f,(.1,.5),.010,.4);s.tone(1+.10*(fbm(4,seed+6,4)-.5)*2);s.dirt(.22,2.4,3,0x2b1a10,lo=.48,hi=.94);return s.finish(mean=mean,ao=.6)
def sagepanel(seed,mean):
    """교실 벽: 쑥빛 칠을 한 세로 널 징두리, 위는 상앗빛 회벽, 게시물을 떼어 낸 네모와 압정 자국"""
    s=Surf(0xb0a78e,seed,wall=True);s.tone(.90+.15*fbm(10,seed,5));H=1.28;n=15
    for i in range(n): x=i*T/n;s.box(x+.008,.20,x+T/n-.008,H,rgb((0x6e7a62,0x68745c,0x758168)[s.rs.randint(3)])*s.rs.uniform(.96,1.04),.028,.012)
    s.box(0,H,T,H+.10,0x59654f,.060,.02);s.box(0,0,T,.20,0x4a5442,.050,.02);r=s.rs
    for x0,y0,x1,y1 in((.4,1.7,1.0,2.4),(1.15,1.8,1.6,2.35),(2.9,1.75,3.5,2.5)): s.box(x0,y0,x1,y1,0xc0b89f,0,.01,.45);[s.disc(x,y1-.04,.012,0x5e5646,-.004,.003) for x in(x0+.05,x1-.05)]
    chips(s,20,(.1,.3,T-.1,H-.05),0xa39d86,seed+1);s.cracks(2,seed+3,.012,1.2,0x6d6653,area=(0,1.5,T,3.0));drips(s,((2.2,.10,2.95,1.3),(4.0,.08,2.8,1.2)),seed,0x75684a,.34);s.dirt(.18,2.4,3,0x2c261c,lo=.48,hi=.94);return s.finish(mean=mean,ao=.75)
# 4 교무실 ---
def ptile(seed,mean):
    """교무실 바닥: 누런 베이지와 올리브빛을 엇갈려 깐 비닐 타일, 의자 바퀴 자국"""
    s=Surf(0x3a372b,seed);s.grid(T/6,pal=(0x9b9278,0x6d6b4e),gap=.012,dh=.004,bevel=.008,var=.05,chk=True);s.tone(.90+.20*fbm(80,seed+1,2));r=s.rs
    for _ in range(9):
        x,y,a=r.uniform(.4,T-.4),r.uniform(.4,T-.4),r.uniform(0,6);R=r.uniform(.3,.8);s.line([(x+R*math.cos(t),y+R*math.sin(t)) for t in np.linspace(a,a+r.uniform(.8,2),16)],.012,0x4c4836,0,.45)
    s.tone(1-.10*(fbm(5,seed+7,4)>.75));scuff(s,18,seed+2,0x45412f,(.1,.5),.011,.35);s.dirt(.22,2.4,3,0x28261c,lo=.48,hi=.94);return s.finish(mean=mean,ao=.5)
def woodwains(seed,mean):
    """교무실 벽: 무늬목 합판 징두리에 졸대, 위는 담배 연기에 누레진 벽지"""
    s=Surf(0xa89a78,seed,wall=True);yy,xx=YW();s.tone(.90+.15*fbm(9,seed,5));[s.line([(x,1.4),(x,T)],.006,0x978a6a,0,.6) for x in np.arange(.15,T,.30)];H=1.34;n=5;g=fbm(6,seed+1,5,(1,8))
    s.box(0,0,T,H,0x7a5232,.02,.01);m=(yy<H).astype(np.float32);s.c*=(1-m*(.26*g))[...,None]
    for i in range(n+1): x=i*T/n;s.box(x-.03,0,x+.03,H,0x5a3a22,.035,.01)
    s.box(0,H-.02,T,H+.10,0x5a3a22,.06,.02);s.box(0,0,T,.18,0x3c2616,.05,.02);s.tone(1-.16*np.clip((yy-2.1)/1.0,0,1));drips(s,((1.0,.09,2.95,.9),(3.1,.12,2.95,1.3)),seed,0x6a5530,.36);s.dirt(.18,2.4,3,0x271c11,lo=.48,hi=.94);return s.finish(mean=mean,ao=.75)
# 5 분필 복도 ---
def chalklino(seed,mean):
    """분필 복도 바닥: 칠판처럼 짙은 풀빛 장판, 쓸고 문지른 분필 가루"""
    s=Surf(0x2c4238,seed);s.grid(T/3,pal=(0x33493f,0x2f443a),gap=.010,dh=.003,bevel=.006,var=.03);yy,xx=YX();r=s.rs
    for i in range(16):
        x,y,a=r.uniform(.4,T-.4),r.uniform(.4,T-.4),r.uniform(-.6,.6);R=r.uniform(.5,1.2);P=[(x+t,y+math.sin(a)*t+.12*math.sin(t*3+i)) for t in np.linspace(-R/2,R/2,14)];s.line(P,r.uniform(.08,.22),0x86948a,0,.10)
    mixm(s,np.clip((fbm(6,seed+1,5,(2,1))-.52)/.35,0,1)*.42,0x8c9a90);mixm(s,np.clip((fbm(46,seed+4,3)-.66)/.3,0,1)*.16,0xa4b0a6);scuff(s,18,seed+2,0x1f2f28,(.2,.6),.012,.45);s.dirt(.16,2.4,3,0x14201a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def boardwall(seed,mean):
    """분필 복도 벽: 벽 자체가 칠판이 된 듯 풀빛으로 칠한 벽, 지우고 또 지운 가로 자국과 나무 분필 턱"""
    s=Surf(0x3a5347,seed,wall=True);yy,xx=YW();s.tone(.90+.16*fbm(8,seed,5));r=s.rs
    for i in range(34):
        x,y=r.uniform(-.2,T),r.uniform(1.15,2.95);l=r.uniform(.4,1.4);P=[(x+t,y+.05*math.sin(t*4+i)) for t in np.linspace(0,l,10)];s.line(P,r.uniform(.05,.14),0x92a198,0,.10)
    mixm(s,np.clip((fbm(7,seed+2,5,(3,1))-.5)/.4,0,1)*.34*np.clip((yy-1.0)/.3,0,1),0x9aa89e);s.box(0,.98,T,1.10,0x6e5338,.07,.02);s.box(0,1.10,T,1.13,0xb8bfb4,.072,.004,.55);H=.98;n=6;s.box(0,0,T,H,0x4c3a28,.02,.01);g=fbm(6,seed+3,5,(1,8));m=(yy<H).astype(np.float32);s.c*=(1-m*.28*g)[...,None]
    for i in range(n+1): x=i*T/n;s.box(x-.012,.16,x+.012,H,0x32261a,-.01,.006)
    s.box(0,0,T,.16,0x2a2016,.04,.02);s.dirt(.16,2.4,3,0x141c17,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
# 6 음악실 ---
def carpettile(seed,mean):
    """음악실 바닥: 결을 엇갈려 깐 어스름 남빛 양탄자 타일"""
    s=Surf(0x2c3048,seed);n=5;w=T/n;a=fbm(200,seed+1,2,(6,1));b=fbm(200,seed+2,2,(1,6));yy,xx=YX();chk=((np.floor(xx/w)+np.floor(yy/w))%2);s.c*=(.80+.42*np.where(chk>0,a,b))[...,None];mixm(s,chk.astype(np.float32)*.30,0x4b4664);s.h+=(.006*np.where(chk>0,a,b)).astype(np.float32)
    for i in range(1,n): s.box(i*w-.006,0,i*w+.006,T,0x191b2a,-.004,.004);s.box(0,i*w-.006,T,i*w+.006,0x191b2a,-.004,.004)
    s.tone(.90+.18*fbm(7,seed+3,5));f=fbm(5,seed+9,5);mixm(s,np.clip((f-.70)/.2,0,1)*.30,0x6b6880);s.dirt(.18,2.4,3,0x12131e,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def acoustic(seed,mean):
    """음악실 벽: 구멍이 줄지어 난 흡음판, 이음 졸대, 아래는 나무 징두리"""
    s=Surf(0x8f7f68,seed,wall=True);yy,xx=YW();s.tone(.93+.10*fbm(9,seed,5));H=1.10;px=np.abs((xx*8)%1-.5);py=np.abs((yy*8)%1-.5);hole=np.clip((.20-np.hypot(px,py))/.07,0,1)*(yy>H+.14);mixm(s,hole*.85,0x3c3226);s.h-=(.014*hole).astype(np.float32)
    for i in range(4): x=min(T-.02,max(.02,i*T/3));s.box(x-.022,H,x+.022,T,0x65543f,.022,.008)
    s.box(0,2.62,T,2.67,0x65543f,.022,.008);s.box(0,0,T,H,0x5a3b2c,.03,.01);g=fbm(6,seed+3,5,(1,8));m=(yy<H).astype(np.float32);s.c*=(1-m*.28*g)[...,None]
    for i in range(3): x=i*T/3;s.box(x+.10,.30,x+T/3-.10,H-.14,0x65432f,.040,.02)
    s.box(0,H-.02,T,H+.10,0x47302a,.075,.02);s.box(0,0,T,.18,0x2c1c17,.05,.02);s.dirt(.16,2.4,3,0x20170f,lo=.5,hi=.95);return s.finish(mean=mean,ao=.75)
# 7 불 꺼진 교실과 보건실 ---
def tealino(seed,mean):
    """불 꺼진 교실·보건실 바닥: 차가운 청회빛 리놀륨, 의자 다리가 한꺼번에 밀린 긁힌 자국"""
    s=Surf(0x4b5e62,seed);s.grid(T/2,pal=(0x52676b,0x4d6166),gap=.012,dh=.003,bevel=.006,var=.03);s.tone(.92+.14*fbm(26,seed+1,4));r=s.rs
    for _ in range(26):
        x,y=r.uniform(.2,T-.6),r.uniform(.2,T-.2);l=r.uniform(.25,.6);[s.line([(x,y+q),(x+l,y+q+r.uniform(-.03,.03))],.009,0x2b393c,-.002,.6) for q in(0,.16)]
    s.tone(1+.12*(fbm(4,seed+6,4,(3,1))-.5)*2);s.cracks(2,seed+3,.010,1.2,0x2e3b3e);s.dirt(.24,2.4,3,0x1a2426,lo=.46,hi=.92);return s.finish(mean=mean,ao=.5)
def peelteal(seed,mean):
    """불 꺼진 교실·보건실 벽: 물이 배어 부풀고 벗겨진 청회색 칠, 밑에 드러난 옛 흰 칠"""
    s=Surf(0x6f8386,seed,wall=True);yy,xx=YW();s.tone(.86+.20*fbm(10,seed,5));f=fbm(5,seed+7,6);k=np.clip((yy-.4)/1.2,0,1);m=np.clip((f*(.72+.34*k)-.70)/.016,0,1);e=np.clip((f*(.72+.34*k)-.675)/.02,0,1)*(1-m);mixm(s,m*.86,0xa8aca4);s.h-=(.016*m).astype(np.float32);s.h+=(.012*e).astype(np.float32)
    s.box(0,1.20,T,1.25,0x3b4d50,.006,.004);s.box(0,0,T,.22,0x33423f,.045,.02);drips(s,((.8,.14,2.95,2.2),(2.0,.09,2.8,1.4),(3.5,.16,2.95,2.4)),seed,0x3e4a45,.48);s.cracks(3,seed+3,.012,1.5,0x39474a);s.dirt(.22,2.4,3,0x1a2324,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
# 8 방송실과 자료실 ---
def cablecarpet(seed,mean):
    """방송실 바닥: 숯빛 양탄자 판을 결이 엇갈리게 깔았다. 발길 닿은 자리만 눌려 반들거린다"""
    s=Surf(0x33302f,seed);a=fbm(210,seed+1,2);s.c*=(.80+.40*a)[...,None];s.grid(T/3,pal=(0x3f3b3a,0x393635),gap=.014,dh=.006,bevel=.008,var=.04);s.c*=(.86+.28*fbm(180,seed+2,2))[...,None]
    s.tone(.92+.14*fbm(8,seed+3,5));s.dirt(.16,2.4,3,0x131212,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def wedgefoam(seed,mean):
    """방송실 벽: 골이 진 검은 흡음 스펀지 판을 엇갈려 붙이고, 허리에 호두나무 띠"""
    s=Surf(0x3a3a40,seed,wall=True);yy,xx=YW();w=.75;v=(np.floor(xx/w)+np.floor((yy-1.2)/w))%2;q=8;a=np.where(v>0,(xx%w)/w,((yy-1.2)%w)/w);t=np.abs(((a*q/2)%1)-.5)*2;up=(yy>1.32);s.h+=(.055*t*up).astype(np.float32);s.c*=(1-up*.42*(1-t))[...,None]
    for k in range(7): x=k*w;s.box(x-.008,1.32,x+.008,T,0x151518,-.02,.004)
    for k in range(4): s.box(0,1.2+k*w-.008,T,1.2+k*w+.008,0x151518,-.02,.004)
    s.box(0,0,T,1.32,0x3b2820,.03,.01);g=fbm(6,seed+3,5,(1,8));m=(yy<1.32).astype(np.float32);s.c*=(1-m*.24*g)[...,None]
    for i in range(4): x=i*T/4;s.box(x+.05,.26,x+T/4-.05,1.12,0x4e3528,.040,.012)
    s.box(0,1.20,T,1.34,0x6a4833,.09,.02);s.box(0,0,T,.20,0x1f1512,.05,.02);s.dirt(.14,2.4,3,0x100e0d,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
LOOKS={'s2_entry':lambda:(E(dokkidashi(801,112)),mintwall(802,122)),'s2_patrol':lambda:(E(waxvinyl(811,102)),navydado(812,112)),'s2_class':lambda:(E(stripfloor(821,106)),sagepanel(822,124)),'s2_staff':lambda:(E(ptile(831,114)),woodwains(832,112)),
 's2_chalk':lambda:(E(chalklino(841,84)),boardwall(842,88)),'s2_music':lambda:(E(carpettile(851,90)),acoustic(852,104)),'s2_dark':lambda:(E(tealino(861,96)),peelteal(862,112)),'s2_onair':lambda:(E(cablecarpet(871,86)),wedgefoam(872,88))}
if __name__=='__main__':
    import multiprocessing as mp
    want=sys.argv[1:] or list(LOOKS)
    def job(k):
        try: look(k,*LOOKS[k]());print(k,'ok',flush=True)
        except Exception as e: import traceback;traceback.print_exc()
    with mp.get_context('fork').Pool(2) as p: p.map(job,want,1)
