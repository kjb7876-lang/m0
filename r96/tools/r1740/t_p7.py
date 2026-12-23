# 7부 바닥·벽: 비 그친 길 / 불탄 호텔 / 낡은 빌라 / 방수칠한 옥상. (바닥 왼쪽, 벽 오른쪽) → bl/tiles/<이름>.webp, 방별 벽·바닥은 bl/decal
from tk2 import *
from t_end import wallfile
from d_p8 import stamp
import sys
def curve(s,P,w,c,dh=0,mix=1,bv=.01): return s.line(P,w,c,dh,mix,bv)
# ── 윤하람: 비 그친 차도. 때운 자리와 역청 줄, 얇게 고인 물빛 ──────────────────────
def w_floor():
    s=Surf(0x565d66,101);ph(s,'concrete_floor_02',2.25,0x59606a,.0,.9,.010);g=fbm(90,4,3);s.tone(.86+.28*g);s.h+=(g-.5)*.010;s.box(.55,.9,1.95,2.35,0x474d56,-.004,.02,.8);s.box(2.9,3.0,4.0,3.75,0x4d535b,-.004,.02,.7)
    # 메운 자리 한 줄: 판 끝에서 끝까지 이어지게(가운데 끊긴 줄은 뒤집혀 이어 붙으면 육각형 고리가 된다)
    rs=np.random.RandomState(4);P=[(x,1.22+.10*math.sin(x*1.9)+rs.uniform(-.035,.035)) for x in np.linspace(0,T,19)];s.line(P,.085,0x33383f,.003,.62,.02)
    n=fbm(1.5,9,5);k=np.clip((n-.56)/.10,0,1);s.c=s.c*(1-.55*k[...,None])+rgb(0x3d4a5a)*.55*k[...,None];s.h*=(1-.7*k);e=np.clip(1-np.abs(n-.58)/.035,0,1);s.tone(1+.16*e)
    s.dirt(.16,2.6,3);s.tone(.88+.24*fbm(2,6,4));return s.finish(sat=.95,mean=88,con=1.14)
def w_wall():
    """문 닫은 가게 줄: 주름 셔터, 빈 간판, 벽돌 기둥과 홈통"""
    s=Surf(0x7a6258,102,wall=True);ph(s,'red_brick_03',2.25,0x86695c,.15,1.0,.014)
    # 셔터 두 짝
    for x0,x1,c in((.34,2.06,0x7d868c),(2.44,4.16,0x6c7d86)):
        s.box(x0-.08,.10,x1+.08,2.18,0x33383c,-.03,.02);s.box(x0,.12,x1,2.10,c,.005,.01)
        for i in range(17):y=.16+i*.115;s.box(x0,y,x1,y+.085,None,.026,.035);s.line([(x0,y+.10),(x1,y+.10)],.020,0x3f464b,-.006)
        s.box(x0,.12,x1,.24,0x4b5257,.03,.015);s.box((x0+x1)/2-.10,.15,(x0+x1)/2+.10,.21,0x20262a,.02,.01)
    m=np.zeros((S,S),np.float32)
    # 간판
    s.box(.18,2.24,2.22,2.72,0xa79a7c,.07,.02);s.box(.26,2.31,2.14,2.65,0xb9ad8e,-.01,.02);s.box(2.30,2.24,4.32,2.72,0x54707c,.07,.02);s.box(2.38,2.31,4.24,2.65,0x628390,-.01,.02)
    for x,w,c in((.42,.30,0x8c3f34),(.82,.24,0x8c3f34),(1.14,.34,0x8c3f34),(2.62,.52,0xc9c2ac),(3.26,.28,0xc9c2ac)):s.box(x,2.40,x+w,2.56,c,.0,.01,.75)
    s.box(0,0,T,.12,0x474c50,.03,.02)
    for y in(.0,):s.box(2.18,.0,2.32,T,None,.05,.02)
    s.line([(2.25,.05),(2.25,2.9)],.085,0x8e9494,.06,1,.04);[s.box(2.17,y,2.33,y+.07,0x5c6264,.09,.02) for y in(.5,1.35,2.12)]
    for x,y,r in((.9,.55,.28),(3.5,.75,.30)):s.stain(x,y,r,0x5a3b2a,.30,int(x*9))
    s.dirt(.28,2.4,6,stretch=(.6,1.9));feet(s,.34);return s.finish(sat=1,mean=108,con=1.14)
def w_brick():
    """주택가 벽: 붉은 벽돌, 안에서 불이 켜진 젖빛 창과 방범 창살"""
    s=Surf(0x8a5846,103,wall=True);s.grid(.42,.14,pal=(0x94604c,0x85523f,0xa06b56),gap=.022,dh=.020,bevel=.012,off=.5,grout=.44,var=.09)
    for x,lit in((.75,1),(3.0,0)):
        s.box(x-.07,1.02,x+1.17,2.32,0x8f8a7e,.05,.02);s.box(x,1.10,x+1.10,2.24,0x3a4148,-.04,.01);s.add(s.mask(s.rect(x+.05,1.15,x+.52,2.19)),0xe6bd74 if lit else 0x5f7078,0,.01,set_h=.0);s.add(s.mask(s.rect(x+.58,1.15,x+1.05,2.19)),0xd8a85c if lit else 0x55666e,0,.01,set_h=.0)
        for i in range(7):s.line([(x+.08+i*.157,1.06),(x+.08+i*.157,2.28)],.026,0x24282b,.05,1,.01)
        for y in(1.40,1.94):s.line([(x-.02,y),(x+1.12,y)],.026,0x24282b,.05,1,.01)
        s.box(x-.10,.94,x+1.20,1.04,0xa09a8c,.07,.02)
    s.box(0,0,T,.40,0x6d6a64,.03,.02);s.box(0,2.62,T,2.76,0x9a9488,.05,.02);s.line([(2.42,.05),(2.42,2.7)],.07,0x8f8a5a,.06,1,.03);s.stain(1.3,.75,.3,0x4d3a30,.35,3);s.dirt(.24,2.4,6,stretch=(.6,1.9));feet(s,.32);return s.finish(sat=1.05,mean=112,con=1.14)
def w_hoard():
    """공사장 가림막: 골 진 흰 철판, 노랑 검정 띠"""
    s=Surf(0xa4a9a8,104,wall=True);ph(s,'painted_plaster_wall',2.25,0xb0b5b3,.0,.6,.005)
    for i in range(30):x=i*.15;s.box(x+.01,.30,x+.09,2.62,None,.028,.03)
    for x in(0,1.5,3.0,4.5):s.box(x-.05,.1,x+.05,2.76,0x6d7475,.06,.02)
    s.box(0,.10,T,.30,0x5d6364,.04,.02);s.box(0,2.60,T,2.74,0x5d6364,.05,.02);m=s.mask(s.rect(0,1.12,T,1.46));s.add(m,0xc99a30,.004,.01)
    for i in range(-1,16):s.add(s.mask([(i*.36,1.12),(i*.36+.18,1.12),(i*.36+.40,1.46),(i*.36+.22,1.46)]),0x2c2c2a,0,.004)
    s.stain(1.0,.55,.42,0x6d5038,.26,2,drip=1);s.stain(3.7,2.3,.36,0x6d5038,.24,4,drip=1);s.dirt(.30,2.4,6,stretch=(.6,1.9));feet(s,.32);return s.finish(sat=1,mean=124,con=1.12)
def w_walk():
    """인도: 보도블록과 노란 점자 길"""
    s=Surf(0x8b8a84,105);ph(s,'concrete_floor_02',2.25,0x8f8e87,.0,.8,.006);s.grid(.75,.375,pal=(0x98958c,0x87857d,0xa39f95),gap=.030,dh=.018,bevel=.02,off=.5,grout=.42,var=.08)
    s.dirt(.24,2.6,3);s.tone(.88+.24*fbm(2,6,4));return s.finish(sat=.9,mean=138,con=1.10)
# ── 새빛호텔: 타다 남은 붉은 양탄자와 그을음이 위에서 내려온 벽지 ───────────────────
def burn(s,seed,lo=.60,ash=0x16110f,edge=0x6e4a34,under=None,k0=.05):
    """타 들어간 자리: 가운데는 재, 가장자리는 누렇게 그을림"""
    n=fbm(1.35,seed,6);k=np.clip((n-lo)/k0,0,1)[...,None];r=np.clip(1-np.abs(n-lo+.015)/.045,0,1)[...,None]
    s.c=s.c*(1-r*.6)+rgb(edge)*r*.6
    if under is not None:s.c=s.c*(1-k)+rgb(under)*(.7+.6*fbm(6,seed+4,4)[...,None])*k
    s.c=s.c*(1-k*.75)+rgb(ash)*k*.75;s.h-=k[...,0]*.020;return s
def n_floor():
    """호텔 양탄자: 짙은 붉은 바탕에 덩굴과 꽃송이. 바탕과 무늬의 밝기를 가깝게 두어 타일 줄눈처럼 읽히지 않는다"""
    s=Surf(0x74322d,111);L=(0x451817,0x35110f,0x5c3a2a);s.tone(.97+.06*fbm(26,3,3))
    for i in range(2):
        for j in range(2):
            x,y=i*2.25+1.125,j*2.25+1.125;q=1 if (i+j)%2 else -1
            for a in range(4):   # 꽃송이에서 다음 꽃송이로 굽이치는 덩굴
                t=a*math.pi/2;c,d=math.cos(t),math.sin(t);R=lambda u,v:(x+u*c-v*d,y+u*d+v*c);P=[R(.34+.80*k,.30*q*math.sin(k*math.pi*1.0)*(1-.35*k)) for k in np.linspace(.06,.74,16)];s.line(P,.070,L[0],.002,.85)
                for k in(.30,.62):
                    u,v=.34+.80*k,.30*q*math.sin(k*math.pi)*(1-.35*k)
                    for g in(-1,1):s.add(s.mask([R(u,v),R(u+.10,v+g*.16),R(u+.27,v+g*.21),R(u+.17,v+g*.07)]),L[0],.002,.012,.85)
                s.add(s.mask([R(.10,-.17),R(.30,-.13),R(.40,0),R(.30,.13),R(.10,.17)]),L[0] if a%2 else L[2],.003,.014,.8)
                t+=math.pi/4;c,d=math.cos(t),math.sin(t);R2=lambda u,v:(x+u*c-v*d,y+u*d+v*c);s.add(s.mask([R2(.10,-.11),R2(.27,-.09),R2(.35,0),R2(.27,.09),R2(.10,.11)]),L[1],.002,.012,.85)
            s.disc(x,y,.125,L[1],.003,.014);s.disc(x,y,.060,L[2],.003,.012)
    for x,y in((0,0),(T,0),(0,T),(T,T),(T/2,T/2),(T/2,0),(0,T/2),(T/2,T),(T,T/2)):s.disc(x,y,.20,L[1],.002,.016);s.disc(x,y,.105,L[0],.002,.012)
    s.dirt(.30,2.4,4,color=0x1c1614);s.tone(.93+.13*fbm(1.1,6,4));return s.finish(sat=.90,mean=68,con=1.0)  # 탄 자국은 깔개(p7-burn)로만: 타일에 넣으면 거울로 이어져 같은 얼룩이 되풀이된다
def soot(s,k=.8,seed=3,y0=1.1,y1=2.7,c=0x15110f):
    """그을음: 연기가 고인 위쪽일수록 짙다"""
    y=np.linspace(1,0,S,dtype=np.float32)[:,None]*T;n=fbm(1.6,seed,5,(1.6,.7));f=np.clip((y-y0+ (n-.5)*1.5)/(y1-y0),0,1)*k;s.c=s.c*(1-f[...,None])+rgb(c)*f[...,None];return s
def n_wall():
    s=Surf(0xa58a62,112,wall=True);ph(s,'painted_plaster_wall',2.25,0xb09468,.1,.6,.005)
    for i in range(7):
        for j in range(5):
            x,y=i*.75+(.375 if j%2 else 0),1.18+j*.42;c=0x84663e
            for a in range(6):t=a*math.pi/3+.52;s.add(s.mask([(x+.03*math.cos(t-.8),y+.03*math.sin(t-.8)),(x+.15*math.cos(t-.22),y+.15*math.sin(t-.22)),(x+.15*math.cos(t+.22),y+.15*math.sin(t+.22)),(x+.03*math.cos(t+.8),y+.03*math.sin(t+.8))]),c,0,.004,.55)
            s.disc(x,y,.035,c,0,.004,.7)
    s.box(0,0,T,.98,0x5c3c28,.02,.01)
    for i in range(5):x=i*.9;s.box(x+.09,.22,x+.81,.84,0x6a4630,-.02,.03);s.box(x+.16,.29,x+.74,.77,0x744e36,.02,.04)
    s.box(0,.95,T,1.07,0x7d5637,.055,.02);s.box(0,0,T,.17,0x3f2a1d,.05,.02);s.box(0,2.60,T,2.76,0x6d4a30,.055,.02)
    # 벽지가 타 들어가 드러난 콘크리트
    n=fbm(1.4,21,6);y=np.linspace(1,0,S,dtype=np.float32)[:,None]*T;k=(np.clip((n-.60)/.04,0,1)*np.clip((y-1.05)/.2,0,1))[...,None];r=(np.clip(1-np.abs(n-.585)/.03,0,1)*np.clip((y-1.05)/.2,0,1))[...,None];s.c=s.c*(1-r*.8)+rgb(0x2a1a12)*r*.8;s.c=s.c*(1-k)+rgb(0x77726a)*(.8+.4*fbm(5,8,4)[...,None])*k;s.h-=k[...,0]*.02
    soot(s,.86);s.dirt(.26,2.4,6,color=0x1b1512);feet(s,.36);return s.finish(sat=1,mean=92,con=1.16)
def n_lobby():
    """로비: 그을린 흰·검정 대리석"""
    s=Surf(0x8d8880,113);ph(s,'marble_01',2.25,0x979188,.0,.9,.004);s.grid(1.125,pal=(0xa8a298,0x4a4643),chk=True,gap=.02,dh=.008,bevel=.012,grout=.45,mask=np.full((S,S),.82,np.float32));s.cracks(3,4,.02,1.3,dark=.5);s.dirt(.30,2.4,3,color=0x201a17);s.tone(.84+.30*fbm(2,6,4));return s.finish(sat=.95,mean=104,con=1.14)
def n_serv():
    """설비 구역 바닥: 에폭시 콘크리트와 노란 안전선"""
    s=Surf(0x6f7472,114);ph(s,'concrete_floor_02',2.25,0x757b78,.0,1.0,.008);s.cracks(3,7,.022,1.4,dark=.5);s.stain(1.3,1.2,.6,0x2c2723,.5,3);s.stain(3.4,3.2,.55,0x4a3628,.4,5);s.dirt(.28,2.4,3,color=0x241f1b);s.tone(.86+.28*fbm(2,6,4));return s.finish(sat=.9,mean=92,con=1.14)
def n_wserv():
    """설비 구역 벽: 콘크리트, 붉은 소화 배관과 전선관"""
    s=Surf(0x868a87,115,wall=True);ph(s,'concrete_wall_006',2.25,0x8d918d,.0,1.0,.010);s.box(0,0,T,1.0,0x5d6b66,.004,.01,.8);s.box(0,.98,T,1.04,0x3d4643,.01,.01)
    s.box(0,2.22,T,2.40,0xa03a2c,.075,.09);[s.box(x-.05,2.18,x+.05,2.44,0x5a221c,.095,.02) for x in(.4,1.9,3.4)]
    for y in(2.06,1.97):s.box(0,y-.03,T,y+.03,0x5a6060,.05,.03)
    for x in(1.15,3.35):s.line([(x,2.3),(x,1.78)],.09,0xa03a2c,.07,1,.04);s.disc(x,1.72,.09,0xb8a45c,.05,.03)
    s.box(0,0,T,.14,0x3a3f3d,.03,.02);soot(s,.60,9,1.6,3.1);s.dirt(.26,2.4,6);feet(s,.32);return s.finish(sat=1,mean=104,con=1.14)
# ── 청록빌라: 인조석 물갈기 복도, 아래는 청록 칠 위는 누런 회칠 ─────────────────────
def terrazzo(s,cols,n=5200,seed=5):
    rs=np.random.RandomState(seed);K=S/T;im=np.zeros((S,S,3),np.float32);m=np.zeros((S,S),np.float32)
    for i in range(n):
        x,y=rs.uniform(0,S,2);r=rs.choice([.010,.016,.024,.036],p=[.35,.35,.2,.1])*K;q=np.array([(x+r*rs.uniform(.6,1.2)*math.cos(a),y+r*rs.uniform(.6,1.2)*math.sin(a)) for a in np.sort(rs.uniform(0,6.28,6))],np.float32);c=rgb(int(rs.choice(cols)))*rs.uniform(.88,1.12);cv2.fillPoly(im,[np.round(q*16).astype(np.int32)],tuple(float(v) for v in c),cv2.LINE_AA,4);cv2.fillPoly(m,[np.round(q*16).astype(np.int32)],1.0,cv2.LINE_AA,4)
    w=np.clip(m,0,1)[...,None]*.78;s.c=s.c*(1-w)+im*w;return s
def v_floor():
    s=Surf(0x8f938a,121);s.tone(.94+.12*fbm(8,3,4));terrazzo(s,(0xc9c4b4,0x5c5f5a,0x7d6a56,0xb7b0a0,0x4f6b66,0xa3a196))
    for k in(0,2.25,4.5):s.line([(k,0),(k,T)],.040,0xb39a5c,.004);s.line([(0,k),(T,k)],.040,0xb39a5c,.004)
    s.cracks(3,4,.020,1.5,dark=.45);s.stain(1.1,3.3,.5,0x5d5a4c,.30,3);s.dirt(.24,2.6,3);s.tone(.86+.28*fbm(2,6,4));return s.finish(sat=.95,mean=110,con=1.12)
def flake(s,seed,lo,under,y0,y1,edge=.02):
    """칠이 벗겨진 자리"""
    n=fbm(2.2,seed,6);y=np.linspace(1,0,S,dtype=np.float32)[:,None]*T;b=np.clip((y-y0)/.05,0,1)*np.clip((y1-y)/.05,0,1);k=(np.clip((n-lo)/.015,0,1)*b)[...,None];s.c=s.c*(1-k)+rgb(under)*(.85+.3*fbm(6,seed+2,4)[...,None])*k;s.h-=k[...,0]*edge;return s
def v_wall():
    s=Surf(0xb8ad8e,122,wall=True);ph(s,'painted_plaster_wall',2.25,0xc2b797,.05,.9,.008);s.box(0,.14,T,1.36,0x3f8a80,.006,.01);s.tone(.96+.08*fbm(14,4,3))
    s.box(0,1.34,T,1.42,0x2f655e,.008,.008);flake(s,31,.60,0x8f8a7c,.16,1.34);flake(s,37,.62,0x857d6c,1.44,2.7)
    s.box(0,0,T,.15,0x4a5552,.045,.02);s.box(0,2.60,T,2.74,0xa59b80,.03,.02)
    s.box(0,2.38,T,2.45,0xa89c78,.045,.03);[s.box(x-.04,2.35,x+.04,2.49,0x6a6250,.06,.01) for x in(.5,1.9,3.3)]
    for x,r in((1.2,.36),(3.6,.42)):s.stain(x,2.2,r,0x7d6844,.36,int(x*7),drip=1)
    s.cracks(3,8,.018,1.2,dark=.5);s.dirt(.26,2.4,6,stretch=(.6,1.8));feet(s,.30);return s.finish(sat=1.15,mean=118,con=1.13)
def v_jang():
    """방바닥: 누런 장판, 겹쳐 붙인 이음매와 눌어붙은 자리"""
    s=Surf(0xb08a4a,123);ph(s,'old_linoleum_flooring_01',2.25,0xb8904e,.0,.6,.003);s.grid(.5625,pal=(0xbc9654,0xb48c4a),chk=True,gap=.010,dh=.003,bevel=.006,grout=.72,mask=np.full((S,S),.55,np.float32));s.line([(0,2.25),(T,2.25)],.05,0x8c6a34,.006);s.stain(3.3,3.2,.55,0x6a4a24,.42,3);s.stain(1.0,1.0,.4,0x7d5a2c,.35,6);s.dirt(.20,2.6,3);s.tone(.88+.24*fbm(2,6,4));return s.finish(sat=1.05,mean=118,con=1.1)
def v_paper():
    """방 벽: 누렇게 바랜 꽃무늬 벽지"""
    s=Surf(0xc2b08c,124,wall=True);ph(s,'painted_plaster_wall',2.25,0xcab894,.05,.4,.003)
    for i in range(9):s.box(i*.5+.235,0,i*.5+.265,T,0xb7a27a,0,0,.6)
    for i in range(9):
        for j in range(6):
            x,y=i*.5+(.25 if j%2 else 0),.42+j*.46
            for a in range(5):t=a*1.2566+j;s.disc(x+.055*math.cos(t),y+.055*math.sin(t),.040,0xa8644e,0,.004,.75)
            s.disc(x,y,.026,0xd9b05c,0,.003,.9);s.line([(x+.03,y-.06),(x+.10,y-.17)],.024,0x6d7a4c,0,.7)
    s.box(0,0,T,.20,0x7a5436,.045,.02);s.box(0,2.60,T,2.74,0x8a6240,.045,.02);s.stain(3.5,2.3,.5,0x7d6236,.46,3,drip=1);s.stain(.7,.5,.34,0x6d5834,.34,5);flake(s,41,.655,0x9a9484,1.4,2.6,.01);s.dirt(.22,2.4,6);feet(s,.26);return s.finish(sat=1.05,mean=126,con=1.1)
# ── 옥상의 순환: 초록 방수칠이 갈라진 옥상, 시멘트 난간벽 ─────────────────────────
def r_floor():
    s=Surf(0x5a7a62,131);ph(s,'concrete_floor_02',2.25,0x5f8268,.0,.9,.008);s.tone(.94+.12*fbm(30,2,3))
    n=fbm(1.8,15,6);k=np.clip((n-.655)/.02,0,1)[...,None];r=np.clip(1-np.abs(n-.650)/.018,0,1)[...,None];s.c=s.c*(1-r*.5)+rgb(0x3c5243)*r*.5;s.c=s.c*(1-k)+rgb(0x8d8a80)*(.8+.4*fbm(6,4,4)[...,None])*k;s.h-=k[...,0]*.014
    for q in(0,4.5):s.line([(q,0),(q,T)],.12,0x4c6a54,.008,.9,.02);s.line([(0,q),(T,q)],.12,0x4c6a54,.008,.9,.02)
    s.cracks(4,9,.026,1.8,dark=.5);s.stain(1.2,1.2,.6,0x3a4a48,.36,2);s.stain(3.5,2.8,.5,0x4a4638,.34,6);s.dirt(.26,2.4,3);s.tone(.86+.28*fbm(2,6,4));return s.finish(sat=1.05,mean=104,con=1.14)
def r_wall():
    s=Surf(0x9a9890,132,wall=True);ph(s,'concrete_wall_006',2.25,0xa3a198,.0,.9,.010);s.box(0,2.46,T,2.76,0xaeaba0,.07,.03);s.line([(0,2.46),(T,2.46)],.05,0x4d4c47,-.01)
    s.box(0,0,T,.52,0x5b7d64,.012,.02);s.line([(0,.53),(T,.53)],.035,0x3f5847,-.004)
    for x in(0,2.25,4.5):s.box(x-.11,.0,x+.11,2.46,0x9b998f,.05,.03)
    rs=np.random.RandomState(6)
    for i in range(16):
        x=rs.uniform(.1,4.4);l=rs.uniform(.5,1.7);w=rs.uniform(.05,.14);P=[(x+.03*math.sin(q*6+i),2.44-q*l) for q in np.linspace(0,1,10)];s.line(P,w,0x45443f,0,.22+.2*rs.rand(),0)
    n=fbm(2.6,19,5);y=np.linspace(1,0,S,dtype=np.float32)[:,None]*T;k=(np.clip((n-.52)/.1,0,1)*np.clip((.95-y)/.7,0,1))[...,None]*.7;s.c=s.c*(1-k)+rgb(0x55633f)*k
    s.box(1.0,1.02,1.34,1.36,0x6a6962,-.05,.02);[s.line([(1.0,1.07+.08*i),(1.34,1.07+.08*i)],.03,0x34332f,.01) for i in range(4)]
    s.cracks(3,5,.022,1.4,dark=.5);s.dirt(.22,2.4,6);feet(s,.30);return s.finish(sat=1,mean=118,con=1.13)
LOOKS={'p7road':(w_floor,w_wall),'p7hotel':(n_floor,n_wall),'p7villa':(v_floor,v_wall),'p7roof':(r_floor,r_wall)}
WALLS={'p7-w-brick':w_brick,'p7-w-hoard':w_hoard,'p7-w-serv':n_wserv,'p7-w-paper':v_paper}
def w_asph():
    """다른 지역의 바닥에 겹쳐 놓는 젖은 도로"""
    return vivid(w_floor(),'p7road')
FLOORS={'p7-asph':w_asph,'p7-walk':w_walk,'p7-lobby':n_lobby,'p7-serv':n_serv,'p7-jang':v_jang}
VIV={'p7road':(1.5,1.16),'p7hotel':(1.7,1.20),'p7villa':(1.7,1.08),'p7roof':(1.12,1.10)}
def vivid(o,n):
    sat,gain=VIV[n];L=(o*np.array([.3,.59,.11],np.float32)).sum(-1,keepdims=True);mx=o.max(-1,keepdims=True);Q=(mx-o.min(-1,keepdims=True))/np.maximum(mx,.05);w=np.clip(1-(Q-.22)*3.2,0,1);return np.clip((L+(o-L)*(1+(sat-1)*w))*(1+(gain-1)*np.maximum(w,.35)),0,1)
def rim(o,k=5):
    o=o.copy();o[:k]=o[k:2*k][::-1];o[-k:]=o[-2*k:-k][::-1];o[:,:k]=o[:,k:2*k][:,::-1];o[:,-k:]=o[:,-2*k:-k][:,::-1];return o
if __name__=='__main__':
    a=sys.argv[1:] or list(LOOKS)+list(WALLS)+list(FLOORS)
    for n in a:
        if n in LOOKS:look(n,rim(vivid(LOOKS[n][0](),n)),vivid(LOOKS[n][1](),n))
        elif n in WALLS:wallfile(n,WALLS[n]())
        else:stamp(n,rim(FLOORS[n]()))
    show([n for n in LOOKS if os.path.exists(f'/tmp/w/bl/tiles/{n}.webp')],'/tmp/w/r17/sheets/t_p7.jpg',cols=2)
    L=[n for n in list(WALLS)+list(FLOORS) if os.path.exists(f'/tmp/w/bl/decal/{n}.webp')];o=Image.new('RGB',(4*484,2*484))
    for i,n in enumerate(L):o.paste(Image.open(f'/tmp/w/bl/decal/{n}.webp').convert('RGB').resize((480,480)),((i%4)*484,(i//4)*484))
    o.save('/tmp/w/r17/sheets/t_p7b.jpg',quality=86)
