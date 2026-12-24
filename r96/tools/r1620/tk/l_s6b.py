# S-06 앞 열한 구역 바닥·벽(엔딩에서 거꾸로 11 → 1)
from l_s6 import *
def curve(f,n=60): return [f(t*2*math.pi/n) for t in range(n+1)]
def mixm(s,m,c): s.c=s.c*(1-m[...,None])+rgb(c)*m[...,None]
# 11 ---
def rotunda(seed,mean):
    """원형 발판의 공동: 부채꼴로 맞물린 짙은 금속판, 겹겹의 가는 원, 식은 푸른 눈금"""
    s=Surf(0x3c434c,seed);cx=cy=T/2;R=[.55,1.05,1.6,2.2]
    s.grid(T/4,pal=(0x525b66,0x5a636f),gap=.018,dh=.006,bevel=.012,var=.05)
    for i,r in enumerate(R[::-1]): s.disc(cx,cy,r,(0x4c5560,0x5b6672,0x525c68,0x64707d)[i],.008,.02,1)
    for r in R: s.line([(cx+r*math.cos(a),cy+r*math.sin(a)) for a in np.linspace(0,6.284,90)],.030,0x23282f,-.014,1,.01);s.line([(cx+(r-.05)*math.cos(a),cy+(r-.05)*math.sin(a)) for a in np.linspace(0,6.284,90)],.010,0x6fa3b2,0,.6)
    for k in range(24): a=k*math.pi/12;r0,r1=(1.05,2.2) if k%2 else (.55,2.2);s.line([(cx+r0*math.cos(a),cy+r0*math.sin(a)),(cx+r1*math.cos(a),cy+r1*math.sin(a))],.014,0x2a3038,-.008,1)
    for k in range(60): a=k*math.pi/30;s.line([(cx+1.66*math.cos(a),cy+1.66*math.sin(a)),(cx+(1.80 if k%5 else 1.90)*math.cos(a),cy+(1.80 if k%5 else 1.90)*math.sin(a))],.012,0x8fb6c0,0,.65)
    s.tone(.88+.22*fbm(50,seed+1,3));scuff(s,16,seed+2,0x8f9aa6,mix=.25);s.dirt(.22,2.4,3,0x181b20,lo=.48,hi=.92);return s.finish(mean=mean,ao=.6)
def bedrock(seed,mean):
    """해저 암반과 맞닿은 벽: 젖은 검푸른 바위를 두꺼운 원통 살이 눌러 버틴다. 물이 스며 흐른 자국"""
    s=Surf(0x47525c,seed,wall=True);f=fbm(4,seed,6);g=fbm(9,seed+1,5);s.h+=(.16*f+.05*g).astype(np.float32);s.tone(.62+.62*f)
    for i in range(3):
        x=i*T/3+.18;s.box(x,0,x+.42,T,0x5d6875,.10,.10);[s.box(x-.05,y,x+.47,y+.13,0x3b444e,.13,.03) for y in(.55,1.75,2.95,4.05)];bolts(s,[(x+.21,y+.065) for y in(.55,1.75,2.95)],.024)
    for x in(1.05,2.55,4.0): s.stain(x,3.1,.10,0x8fa6b0,.30,seed+int(x*9));s.line([(x,3.2),(x+.03,2.3),(x-.02,1.2),(x+.02,.4)],.040,0x90a6b0,-.002,.28)
    s.box(0,0,T,.30,0x2c333b,.05,.04);s.box(0,T-.26,T,T,0x39424c,.05,.04);s.dirt(.24,2.3,3,0x14181d,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
# 10 ---
def ashfall(seed,mean):
    """고가도로 밑 땅: 갈라진 아스팔트를 덮은 잿가루, 발자국을 덮은 바람결"""
    s=Surf(0x575654,seed);yy,xx=YX();s.tone(.80+.40*fbm(60,seed,4));f=fbm(4,seed+1,5);w=np.clip((f-.42)/.34,0,1)*.62;mixm(s,w,0x8b8984);s.h+=(.012*w).astype(np.float32);s.cracks(5,seed+2,.030,2.0,0x1f1f20)
    r=s.rs
    for _ in range(90): x,y,q=r.uniform(.1,T-.1),r.uniform(.1,T-.1),r.uniform(.02,.055);s.add(s.mask([(x+q*r.uniform(.6,1.1)*math.cos(a),y+q*r.uniform(.6,1.1)*math.sin(a)) for a in(0,1.1,2.3,3.5,4.9)]),rgb((0x77756f,0x3d3c3b,0x8a8780)[r.randint(3)]),.02,.012,.95)
    s.dirt(.24,2.4,3,0x262626,lo=.46,hi=.92);return s.finish(mean=mean,ao=.7)
def shoring(seed,mean):
    """무너진 다리 아래를 막은 벽: 켜켜이 눌린 콘크리트 토막과 휜 철근, 그 앞을 버틴 흙막이 널"""
    s=Surf(0x5a5753,seed,wall=True);r=s.rs;y=0;k=0
    while y<T-.2:
        h=r.uniform(.42,.72);x=-r.uniform(0,.6)
        while x<T: w=r.uniform(.7,1.5);j=r.uniform(-.05,.05);a,b=max(0,x+.02),min(T,x+w-.02);(s.add(s.mask([(a,y+.02),(b,y+.02+j),(b,min(T,y+h-.03)),(a,min(T,y+h-.03+j))]),rgb((0x716e69,0x656360,0x7c7973,0x5c5a57)[r.randint(4)])*r.uniform(.9,1.08),r.uniform(.02,.07),.05,1) if b-a>.15 else None);x+=w
        y+=h
    for i in range(7): x=r.uniform(.2,T-.4);y=r.uniform(.6,T-.8);s.line([(x,y),(x+.12,y+.16),(x+.34,y+.13),(x+.5,y+.30)],.026,0x6b4632,.03,1,.012)
    s.tone(.86+.26*fbm(30,seed+1,4));s.box(0,0,T,.34,0x3c3a37,.05,.03);s.dirt(.30,2.2,3,0x232221,lo=.44,hi=.9);return s.finish(mean=mean,ao=.8)
# 9 ---
def bridgedeck(seed,mean):
    """고가도로 상판: 결 고운 아스팔트, 두 줄 노란 선과 흰 토막 선이 갈라졌다. 이음쇠 한 줄"""
    s=Surf(0x4b4c4e,seed);s.tone(.80+.40*fbm(110,seed,3));m=np.clip((fbm(20,seed+3,4)-.34)/.18,0,1);yy,xx=YX()
    for y in(.34,.50): b=blur((np.abs(yy-y)<.040).astype(np.float32),.004)*m*.80;mixm(s,b,0xa88a3c)
    b=((np.abs(yy-T*.52)<.050)&((xx%1.5)<.95)).astype(np.float32);b=blur(b,.004)*m*.75;mixm(s,b,0xa9a8a2)
    s.box(3.36,0,3.58,T,0x2c2d2f,-.012,.02);[s.box(3.38+.10*(k%2),k*T/22,3.48+.10*(k%2),k*T/22+T/22-.02,0x77797b,.012,.01) for k in range(22)]
    s.cracks(5,seed+2,.026,1.9,0x1c1c1e);scuff(s,14,seed+5,0x2a2a2c,(.5,1.3),.05,.4);s.dirt(.24,2.4,3,0x232324,lo=.46,hi=.92);return s.finish(mean=mean,ao=.6)
def parapet(seed,mean):
    """고가도로 난간벽: 낮은 콘크리트 난간 위로 방음판이 뜯겨 하늘빛이 샌다. 총탄 자국"""
    s=Surf(0x6b6c6b,seed,wall=True);r=s.rs;s.tone(.88+.22*fbm(40,seed,4));s.box(0,0,T,1.40,0x7f7f7b,.05,.06);s.box(0,1.40,T,1.54,0x5f605e,.075,.03);n=3
    for i in range(n):
        x=i*T/n;s.box(x+.02,1.54,x+.14,T,0x4a4e50,.05,.02);s.box(x+.16,1.60,x+T/n-.02,T-.20,(0x7d8b92,0x74828a,0x848f94)[i],.012,.015)
        for k in range(5): s.box(x+.20,1.78+k*.50,x+T/n-.06,1.84+k*.50,0x59666d,-.012,.012)
    s.add(s.mask([(1.75,2.5),(2.0,3.3),(2.35,3.1),(2.7,3.7),(2.85,2.9),(2.55,2.3),(2.2,2.55)]),rgb(0x2a3036),-.04,.03,1)
    for _ in range(18): x,y=r.uniform(.2,T-.2),r.uniform(.2,1.25);s.disc(x,y,.045,0x4c4b48,-.02,.02);s.disc(x,y,.020,0x1f1f1f,-.02,.01)
    s.box(0,T-.18,T,T,0x44484a,.03,.02);[s.stain(x,1.3,.14,0x4b4540,.45,seed+int(x*7)) for x in(.9,2.4,3.7)];s.dirt(.26,2.3,3,0x252627,lo=.46,hi=.92);return s.finish(mean=mean,ao=.7)
# 8 ---
def paradegrid(seed,mean):
    """기계가 다스리는 거리: 부서진 보도를 똑같은 간격으로 다시 깐 회색 판과 붉은 칸 번호 점"""
    s=Surf(0x555a5e,seed);s.grid(T/6,pal=(0x6b7175,0x646a6e,0x72787c),gap=.024,dh=.010,bevel=.014,var=.05);n=T/3
    for i in range(3):
        for j in range(3): x,y=(i+.5)*n,(j+.5)*n;[s.line([(x+a*.20,y+b*.09),(x+a*.20,y+b*.20),(x+a*.09,y+b*.20)],.024,0x9d4a3f,0,.62) for a in(-1,1) for b in(-1,1)]
    m=np.clip((fbm(5,seed+3,5)-.62)/.10,0,1);mixm(s,m*.55,0x3a3c3e);s.h-=(.02*m).astype(np.float32);s.tone(.86+.26*fbm(60,seed+1,3));s.cracks(3,seed+2,.018,1.6,0x222427);s.dirt(.26,2.3,3,0x222527,lo=.46,hi=.92);return s.finish(mean=mean,ao=.6)
def takenwall(seed,mean):
    """함락된 거리의 벽: 그을린 벽돌 건물에 덧댄 강판과 감시 눈, 붉은 통제선 한 줄"""
    s=Surf(0x5d5451,seed,wall=True);s.grid(T/9,T/20,pal=(0x6f5f59,0x665751,0x786862),gap=.016,dh=.010,bevel=.012,off=.5,var=.10);r=s.rs
    for x,w in((.25,1.25),(2.55,1.45)):
        s.box(x,.35,x+w,T-.55,0x59626a,.040,.025);bolts(s,[(x+a,y) for a in(.10,w-.10) for y in(.5,1.4,2.3,3.2,T-.70)],.028);s.box(x+.12,2.35,x+w-.12,2.95,0x3c444b,-.012,.02);s.disc(x+w/2,2.65,.17,0x2a2f35,.03,.03);s.disc(x+w/2,2.65,.075,0xb4483a,.012,.02)
    s.box(0,1.52,T,1.60,0x93402f,.006,.004,.8);m=np.clip((fbm(5,seed+4,5,(1,1.6))-.55)/.20,0,1);s.c*=(1-.45*m)[...,None]
    s.box(0,0,T,.26,0x34383c,.04,.03);s.box(0,T-.30,T,T,0x474c50,.04,.03);s.dirt(.26,2.3,3,0x201f20,lo=.46,hi=.92);return s.finish(mean=mean,ao=.72)
# 7 ---
def glassfloor(seed,mean):
    """몽세의 유리 감옥 바닥: 두꺼운 유리판 아래로 신경 가지가 푸르게 가라앉아 있다"""
    s=Surf(0x35404c,seed);r=s.rs;s.tone(.86+.28*fbm(4,seed,4));yy,xx=YX()
    def br(x,y,a,l,w,d):
        if d<0 or l<.05: return
        x2,y2=x+l*math.cos(a),y+l*math.sin(a);s.line([(x,y),((x+x2)/2+r.uniform(-.04,.04),(y+y2)/2+r.uniform(-.04,.04)),(x2,y2)],w,0x7ea4b8,0,.30+.10*d);[br(x2,y2,a+q+r.uniform(-.25,.25),l*r.uniform(.62,.82),w*.72,d-1) for q in((-.5,.45) if r.rand()<.85 else (0,))]
    for x,y in((.8,1.0),(3.4,.7),(2.2,2.4),(.9,3.6),(3.7,3.4)): [br(x,y,a0+r.uniform(-.3,.3),.42,.030,4) for a0 in(.3,2.3,4.4)];s.disc(x,y,.075,0x9dc0d0,0,.02,.6)
    s.c=np.stack([blur(s.c[...,i],.008) for i in range(3)],-1);n=T/2
    for k in(0,n): s.line([(k+.012,0),(k+.012,T)],.030,0x1b2129,-.02,1,.012);s.line([(0,k+.012),(T,k+.012)],.030,0x1b2129,-.02,1,.012);s.line([(k+.040,0),(k+.040,T)],.010,0xb9d2dc,0,.55);s.line([(0,k+.040),(T,k+.040)],.010,0xb9d2dc,0,.55)
    scuff(s,16,seed+4,0xb4c9d3,(.3,1.0),.008,.30);s.dirt(.16,2.4,3,0x151a20,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def glasscellwall(seed,mean):
    """유리 감옥의 벽: 두꺼운 유리판 셋, 안쪽에서 문지른 손자국과 실금. 뒤는 텅 빈 어둠"""
    s=Surf(0x2b343e,seed,wall=True);n=3;w=T/n;r=s.rs;s.tone(.90+.20*fbm(5,seed,3))
    for i in range(n):
        x=i*w;s.box(x+.07,.32,x+w-.07,T-.34,(0x4b5c69,0x465662,0x506270)[i],.010,.03);[s.add(s.mask([(x+.16+q,.40),(x+.34+q,.40),(x+.98+q,T-.42),(x+.80+q,T-.42)]),rgb(0x7d95a3),0,.01,.34) for q in(0,.24)]
        s.box(x-.05 if i else 0,0,x+.06,T,0x67747f,.05,.03);s.box(x+w-.05,0,min(T,x+w+.001),T,0x67747f,.05,.03)
    def hand(x,y,q,a):
        c,d=math.cos(a),math.sin(a);R_=lambda u,v:(x+q*(u*c-v*d),y+q*(u*d+v*c));k=0xc9d6dc;s.add(s.mask([R_(.20*math.cos(t),.22*math.sin(t)) for t in np.linspace(0,6.283,18)]),rgb(k),0,.01,.55)
        for u,v,l in((-.17,.24,.30),(-.06,.28,.36),(.05,.28,.34),(.16,.23,.27),(.27,.02,.22)): e=(u*1.5,v+l) if v>.1 else (u+l*.8,v+l*.8);s.line([R_(u,v),R_(*e)],.075*q,k,0,.5)
    for x,y,a in((.62,2.0,.10),(1.02,2.25,-.2),(2.25,1.55,.05),(3.45,2.35,-.12),(3.85,2.0,.2)): hand(x,y,.55,a)
    s.cracks(2,seed+5,.012,1.2,0xc8d8de,area=(1.7,1.2,2.8,2.4));s.box(0,0,T,.30,0x39434d,.05,.03);s.box(0,T-.32,T,T,0x3f4a54,.05,.03);s.dirt(.18,2.4,3,0x12161b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
# 6 ---
def vaultfloor(seed,mean):
    """기밀 금고 바닥: 짙은 초록 인조 대리석에 놋쇠 줄. 무거운 서류 수레가 다닌 길"""
    s=Surf(0x47544e,seed);v=fbm(3,seed+7,6);k=np.clip(1-np.abs(v-.5)/.035,0,1);s.grid(T/4,pal=(0x55645c,0x4f5d56,0x5b6b62),gap=.008,dh=.004,bevel=.006,var=.05,chk=True);mixm(s,k*.35,0x93a298)
    for q in(0,T/2): s.line([(q+.02,0),(q+.02,T)],.040,0x8f7c4c,.006,1,.01);s.line([(0,q+.02),(T,q+.02)],.040,0x8f7c4c,.006,1,.01)
    yy,xx=YX();[s.tone(1-.12*np.exp(-((yy-y)/.07)**2)) for y in(1.0,1.5)];s.tone(.92+.16*fbm(50,seed+1,2));s.dirt(.18,2.4,3,0x1f2723,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def sealwall(seed,mean):
    """기밀 금고 벽: 천장까지 짠 철제 서류함. 칸마다 놋쇠 손잡이와 이름표, 셋에 하나는 붉은 봉인"""
    s=Surf(0x3f4844,seed,wall=True);nx,ny=6,7;w,h=T/nx,(T-.5)/ny;r=s.rs
    for i in range(nx):
        for j in range(ny):
            x,y=i*w,.28+j*h;s.box(x+.025,y+.025,x+w-.025,y+h-.025,(0x67736c,0x606c65,0x6e7a73)[(i*2+j)%3],.022,.02);s.box(x+w/2-.14,y+h*.60,x+w/2+.14,y+h*.80,0xbdb59c,.006,.006);s.box(x+w/2-.10,y+h*.25,x+w/2+.10,y+h*.36,0x9a8450,.024,.014)
            if (i*5+j*3)%7==0: s.disc(x+w-.15,y+h*.34,.055,0xa03a30,.012,.012)
    s.box(0,0,T,.28,0x2a312e,.045,.03);s.box(0,T-.22,T,T,0x343d39,.045,.03);s.tone(.92+.16*fbm(30,seed+1,3));s.dirt(.22,2.4,3,0x191f1c,lo=.48,hi=.93);return s.finish(mean=mean,ao=.72)
# 5 ---
def twinfloor(seed,mean):
    """중앙 통제실(무너지기 전): 반듯한 검은 이중 바닥판, 가는 푸른 줄과 붉은 줄이 서로 마주 달린다"""
    s=Surf(0x363c44,seed);s.grid(T/4,pal=(0x525a64,0x4b535d,0x58606a),gap=.018,dh=.010,bevel=.014,var=.04);n=T/4;bolts(s,[(i*n+dx,j*n+dy) for i in range(4) for j in range(4) for dx in(.09,n-.09) for dy in(.09,n-.09)],.015)
    for y,c in((n*1+.5*n,0x5f9fb4),(n*3+.5*n,0xa8503f)): s.box(0,y-.055,T,y+.055,0x23272d,-.010,.012);s.box(0,y-.018,T,y+.018,c,.004,.006,.9);[s.box(k*T/6+.2,y-.10,k*T/6+.32,y+.10,0x5d6670,.010,.01) for k in range(6)]
    s.tone(.92+.16*fbm(70,seed+1,2));scuff(s,10,seed+3,0x8a939c,mix=.25);s.dirt(.16,2.4,3,0x15171b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def livewall(seed,mean):
    """통제실 벽(온전할 때): 짙은 강판과 세로 등줄, 가지런한 환기 살과 계기 창"""
    s=Surf(0x434b55,seed,wall=True);n=3;w=T/n
    for i in range(n):
        x=i*w;s.box(x+.05,.36,x+w-.05,T-.40,0x5b6570,.022,.03);s.box(x+.16,2.35,x+w-.16,3.55,0x262c34,-.016,.02);[s.line([(x+.22+k*.13,2.52),(x+.22+k*.13,2.52+.25+.55*abs(math.sin(k*1.7+i)))],.052,(0x6fb2c4,0x6fb2c4,0xb5604e)[k%3],0,.62) for k in range(8)]
        [s.box(x+.20,.60+k*.16,x+w-.20,.67+k*.16,0x2f363f,-.012,.01) for k in range(8)];bolts(s,[(x+a,y) for a in(.13,w-.13) for y in(.50,2.1,T-.55)],.024);s.box(x-.025 if i else 0,0,x+.025,T,0x87b6c4,.010,.006,.7)
    s.box(0,0,T,.32,0x2c323a,.045,.03);s.box(0,T-.34,T,T,0x38404a,.045,.03);s.box(0,T-.42,T,T-.36,0xa65443,.008,.008,.8);s.tone(.92+.16*fbm(30,seed+1,2));s.dirt(.18,2.4,3,0x15181d,lo=.5,hi=.95);return s.finish(mean=mean,ao=.72)
# 4 ---
def slaughterfloor(seed,mean):
    """생체 공장 바닥: 물 빠지는 골이 난 젖은 철판과 배수 쇠살. 엎질러진 풀빛 배양액이 말라붙었다"""
    s=Surf(0x3e4644,seed);n=T/3;s.grid(n,pal=(0x525c58,0x4c5652,0x58635f),gap=.024,dh=.010,bevel=.016,var=.05)
    s.box(0,T/2-.20,T,T/2+.20,0x1f2523,-.03,.025);[s.box(k*T/30+.02,T/2-.17,k*T/30+T/30-.03,T/2+.17,0x66716c,.026,.012) for k in range(30)]
    f=fbm(5,seed+3,5);w=np.clip((f-.60)/.05,0,1)*.42;mixm(s,w,0x5d8a5c);e=np.clip(1-np.abs(f-.60)/.012,0,1)*.4;mixm(s,e,0x86a878);g=T/20;s.tone(.86+.28*fbm(50,seed+1,3));s.cracks(1,seed+2,.012,1.0,0x1a1f1d);s.dirt(.26,2.3,3,0x1a201d,lo=.46,hi=.92);return s.finish(mean=mean,ao=.65)
def pipewall(seed,mean):
    """생체 공장 벽: 시꺼먼 강철판에 굵은 관 셋이 지나고, 이음 고리 밑으로 풀빛 물이 흘렀다"""
    s=Surf(0x3a4242,seed,wall=True);n=4;[s.box(i*T/n+.02,.30,(i+1)*T/n-.02,T-.30,(0x4b5555,0x455050)[i%2],.018,.03) for i in range(n)];bolts(s,[(i*T/n+a,y) for i in range(n) for a in(.10,T/n-.10) for y in(.45,2.0,T-.45)],.024);yy,xx=YX();y=T-yy
    for y0,r_,c in((1.05,.20,0x5f6c69),(1.62,.13,0x6e6250),(3.20,.24,0x596664)):
        d=np.clip(1-np.abs(y-y0)/r_,0,1);k=np.sqrt(np.clip(1-(1-d)**2,0,1));m=(d>0).astype(np.float32);s.h=np.maximum(s.h,(m*(.03+k*r_*.55)).astype(np.float32));mixm(s,m,c);s.tone(1-.30*m*np.clip((y0-y)/r_,0,1))
        for x in(.55,2.05,3.55): s.box(x,y0-r_-.05,x+.16,y0+r_+.05,0x39413f,.05,.025);s.line([(x+.08,y0-r_-.05),(x+.09,y0-r_-.45),(x+.07,max(.1,y0-r_-1.0))],.05,0x5d8a5c,0,.40)
    s.box(0,0,T,.26,0x262c2b,.05,.03);s.box(0,T-.28,T,T,0x303838,.05,.03);s.tone(.90+.20*fbm(30,seed+1,3));s.dirt(.26,2.3,3,0x151a19,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
# 3 ---
def frontmud(seed,mean):
    """북부 방어선: 짓이겨진 흙과 자갈, 무한궤도가 눌러 놓은 두 줄, 얼룩진 재"""
    s=Surf(0x5b5246,seed);yy,xx=YX();f=fbm(7,seed,6);s.h+=(.05*f).astype(np.float32);s.tone(.72+.52*f);r=s.rs
    for y0 in(1.15,2.35):
        a=y0+.08*np.sin(xx*2*np.pi/T*1);m=np.clip((.24-np.abs(yy-a))/.03,0,1);t=(((xx+.02*np.sin(yy*30))%(T/26))<T/52).astype(np.float32);t=blur(t,.006);s.h+=(-.020*m+.026*m*t).astype(np.float32);mixm(s,m*.35,0x3c352d)
    for _ in range(120): x,y,q=r.uniform(.1,T-.1),r.uniform(.1,T-.1),r.uniform(.018,.055);s.add(s.mask([(x+q*r.uniform(.6,1.1)*math.cos(a),y+q*r.uniform(.6,1.1)*math.sin(a)) for a in(0,1.1,2.3,3.5,4.9)]),rgb((0x7a7163,0x4a443b,0x8a8172)[r.randint(3)]),.022,.012,.95)
    s.dirt(.26,2.4,3,0x25211c,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
def bastion(seed,mean):
    """마지막 방어벽: 모래 채운 철망 상자를 쌓고 그 위에 콘크리트 방호판을 세웠다"""
    s=Surf(0x5e574b,seed,wall=True);r=s.rs;nx,ny=3,2
    for j in range(ny):
        for i in range(-1,nx+1):
            w,h=T/nx,1.02;x=i*w+(w/2 if j else 0);y=.12+j*h;a,b=max(0,x+.02),min(T,x+w-.02)
            if b-a<.2: continue
            s.box(a,y,b,y+h-.03,(0x83775f,0x786d57,0x8b7f67)[(i+j)%3],.060,.12)
            for k in range(1,8): q=x+k*w/8;(s.line([(q,y+.03),(q,y+h-.06)],.012,0x3d3a33,.012,.8,.006) if a<q<b else None)
            for k in range(1,6): s.line([(a+.03,y+k*h/6),(b-.03,y+k*h/6)],.012,0x3d3a33,.012,.8,.006)
    s.box(0,2.18,T,T-.10,0x76746c,.03,.03);[s.box(k*T/2+.02,2.24,(k+1)*T/2-.02,T-.18,(0x817f76,0x79776f)[k],.030,.05) for k in range(2)];[s.box(k*T/2+1.0,2.9,k*T/2+1.25,3.15,0x24231f,-.05,.03) for k in range(2)]
    for _ in range(16): x,y=r.uniform(.2,T-.2),r.uniform(2.4,T-.4);s.disc(x,y,.05,0x5a5850,-.018,.02);s.disc(x,y,.020,0x242320,-.015,.01)
    s.tone(.84+.30*fbm(34,seed+1,4));s.dirt(.28,2.3,3,0x272420,lo=.46,hi=.92);return s.finish(mean=mean,ao=.78)
# 2 ---
def coolfloor(seed,mean):
    """방폭 격벽 안 복도: 물기 밴 짙은 비닐 바닥, 벽을 따라 도는 푸른 안내선과 하얀 안내선"""
    s=Surf(0x5a6468,seed);s.grid(T/3,pal=(0x6a757a,0x647074,0x707b80),gap=.010,dh=.003,bevel=.006,var=.04,chk=True);yy,xx=YX()
    for y,c in((3.55,0x4f86a0),(3.72,0xb3b8b6),(3.89,0x9a5a4a)): mixm(s,blur((np.abs(yy-y)<.045).astype(np.float32),.004)*.72,c)
    f=fbm(4,seed+3,5);w=np.clip((f-.60)/.10,0,1)*.30;mixm(s,w,0x94a6ac);scuff(s,22,seed+2,0x363d40,(.12,.5),.012,.4);s.tone(.93+.14*fbm(60,seed+1,2));s.dirt(.20,2.4,3,0x2a3033,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def coolwall(seed,mean):
    """방폭 격벽 안 벽: 회백색 판에 서버 냉각관 두 줄과 바람 살, 땀처럼 맺힌 물자국"""
    s=Surf(0x868f90,seed,wall=True);n=3;w=T/n
    for i in range(n): x=i*w;s.box(x+.03,.24,x+w-.03,T-.26,(0x959e9e,0x8e9797,0x9aa3a3)[i],.012,.02);(s.box(x+.24,.55,x+w-.24,1.45,0x4a5356,-.014,.02),[s.box(x+.29,.62+k*.13,x+w-.29,.69+k*.13,0x7f898b,.016,.012) for k in range(6)]) if i!=1 else None
    yy,xx=YX();y=T-yy
    for y0,c in((3.35,0x5c8194),(3.72,0x7d8587)):
        r_=.13;d=np.clip(1-np.abs(y-y0)/r_,0,1);k=np.sqrt(np.clip(1-(1-d)**2,0,1));m=(d>0).astype(np.float32);s.h=np.maximum(s.h,(m*(.03+k*r_*.55)).astype(np.float32));mixm(s,m,c);s.tone(1-.28*m*np.clip((y0-y)/r_,0,1));[s.box(x,y0-r_-.03,x+.10,y0+r_+.03,0x4b5558,.045,.02) for x in(.7,2.3,3.9)]
    r=s.rs
    for _ in range(26): x,y1=r.uniform(.1,T-.1),r.uniform(1.6,3.1);s.line([(x,y1),(x+r.uniform(-.02,.02),y1-r.uniform(.15,.6))],.012,0x6d787a,0,.5)
    s.box(0,0,T,.20,0x474f52,.03,.02);s.box(0,T-.22,T,T,0x5c6568,.03,.02);s.tone(.94+.12*fbm(24,seed+1,2));s.dirt(.20,2.4,3,0x353c3e,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
# 1 ---
def mallstreet(seed,mean):
    """원반 그림자 아래의 상가 거리: 물결로 깐 보도블록 위에 유리 가루와 회벽 가루. 같은 간격으로 떨린 금"""
    s=Surf(0x625c57,seed);s.grid(T/12,T/24,pal=(0x7d736a,0x736a62,0x857b72,0x6c645d),gap=.014,dh=.010,bevel=.010,off=.5,var=.09);yy,xx=YX()
    for k in range(4): y0=T*(k+.5)/4;d=np.abs(yy-y0-.09*np.sin(xx*2*np.pi/T*3+k*1.5));m=np.clip(1-d/.022,0,1);s.c=s.c*(1-.62*m[...,None]);s.h-=(.016*m).astype(np.float32)
    f=fbm(5,seed+2,5);mixm(s,np.clip((f-.52)/.30,0,1)*.42,0x9b9791);r=s.rs
    for _ in range(140): x,y,q=r.uniform(.05,T-.05),r.uniform(.05,T-.05),r.uniform(.014,.036);a=r.uniform(0,6);s.add(s.mask([(x+q*math.cos(a),y+q*math.sin(a)),(x+q*.7*math.cos(a+2),y+q*.7*math.sin(a+2)),(x+q*math.cos(a+4),y+q*math.sin(a+4))]),rgb((0xa9bcc2,0x8ea3aa)[r.randint(2)]),.004,.004,.75)
    s.tone(.90+.20*fbm(50,seed+1,2));s.dirt(.24,2.4,3,0x2b2826,lo=.46,hi=.92);return s.finish(mean=mean,ao=.6)
def shopwall(seed,mean):
    """무너지는 상가 벽: 타일 붙인 기둥 사이로 유리 빠진 진열창, 내려오다 멎은 셔터, 글씨 바랜 차양 띠"""
    s=Surf(0x7a736b,seed,wall=True);s.tone(.90+.2*fbm(26,seed,3));m=np.ones((S,S),np.float32);s.grid(T/18,T/18,pal=(0x968d82,0x8b8278,0x9e958a),gap=.010,dh=.006,bevel=.008,var=.06,mask=m);n=2;w=T/n
    for i in range(n):
        x=i*w;s.box(x+.24,.36,x+w-.24,2.55,0x24282c,-.05,.03);s.box(x+.30,.42,x+w-.30,2.49,(0x323a40,0x2c3238)[i],0,.01)
        if i==0: s.add(s.mask([(x+.34,.46),(x+.62,.46),(x+.95,1.5),(x+.55,2.0),(x+.34,1.3)]),rgb(0x7f98a2),.004,.01,.55);s.add(s.mask([(x+w-.34,2.45),(x+w-.95,2.45),(x+w-.62,1.8),(x+w-.34,1.55)]),rgb(0x7f98a2),.004,.01,.50)
        else: [s.box(x+.30,1.35+k*.115,x+w-.30,1.45+k*.115,(0x7f8384,0x777b7c)[k%2],.030,.02) for k in range(10)]
        s.box(x+.14,2.62,x+w-.14,3.22,(0x6d4640,0x44595c)[i],.050,.04);[s.box(x+.45+k*.27,2.80,x+.60+k*.27,3.04,0xb5a88f,.004,.004,.42) for k in range(5)]
    for k in range(6): y=.55+k*.62;s.line([(t*T/40,y+.05*math.sin(t*2*math.pi/40*5+k)) for t in range(41)],.010,0x2f2c29,-.006,.55)
    s.box(0,0,T,.24,0x4b4640,.03,.03);s.box(0,T-.34,T,T,0x6a635b,.045,.03);s.cracks(4,seed+3,.018,1.6,0x2a2725);s.dirt(.26,2.3,3,0x2a2725,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
E=lambda o:even(even(even(o,.9),.9),.9)
LOOKS={'timerotunda':lambda:(E(rotunda(811,100)),bedrock(812,104)),'underpass':lambda:(E(ashfall(821,104)),shoring(822,108)),'cutbridge':lambda:(E(bridgedeck(831,100)),parapet(832,116)),'paradetown':lambda:(E(paradegrid(841,106)),takenwall(842,106)),
 'glassjail':lambda:(E(glassfloor(851,96)),glasscellwall(852,104)),'sealvault':lambda:(E(vaultfloor(861,98)),sealwall(862,112)),'twincontrol':lambda:(E(twinfloor(871,94)),livewall(872,104)),'fleshplant':lambda:(E(slaughterfloor(881,96)),pipewall(882,100)),
 'northline':lambda:(E(frontmud(891,104)),bastion(892,112)),'coolward':lambda:(E(coolfloor(901,112)),coolwall(902,128)),'discmall':lambda:(E(mallstreet(911,108)),shopwall(912,118))}
if __name__=='__main__':
    import time
    from concurrent.futures import ProcessPoolExecutor
    want=sys.argv[1:] or list(LOOKS)
    def job(k): t=time.time();look(k,*LOOKS[k]());return k,round(time.time()-t,1)
    globals()['job']=job
    with ProcessPoolExecutor(2) as ex:
        for k,f in [(k,ex.submit(job,k)) for k in want]:
            try: print(*f.result(),flush=True)
            except Exception as e: import traceback;print('ERR',k,repr(e)[:300],flush=True)
