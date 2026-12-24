# S-04 장(창 없는 탑) 바닥·벽 열네 벌: 공터 · 로비 · 식당 · 경비실 · 서고 · 그림 복도 · 무너지는 복도 · 판자집 · 기록실 · 반론과 장례와 객석 · 후원자실 · 벽 너머 · 불의 방 · 의자 열여섯
from l_s5 import *
def YW():
    """벽 좌표: 아래에서 위로 재는 높이"""
    yy,xx=YX();return T-yy,xx
def ties(s,xs,ys,r=.030,c=0x24272a): [s.disc(x,y,r,c,-.02,.012) for x in xs for y in ys]
# 1 공터 ---
def lotmud(seed,mean):
    """공터: 자갈이 섞인 젖은 흙, 배달 오토바이와 트럭이 지나간 바퀴 자국, 군데군데 얇은 물막"""
    s=Surf(0x5c564c,seed);s.tone(.86+.26*fbm(22,seed,5));f=fbm(9,seed+1,5);yy,xx=YX();r=s.rs;s.h+=(.030*fbm(16,seed+2,5)).astype(np.float32)
    for x in(.9,1.55,3.1,3.75):
        d=np.abs(xx-x-.07*np.sin(yy*2*math.pi/T+x));b=np.clip((.10-d)/.05,0,1);mixm(s,b*.42,0x3d3a35);s.h-=(.018*b*(.6+.4*np.sign(np.sin(yy*2*math.pi*16/T)))).astype(np.float32)
    for _ in range(420): x,y=r.uniform(.05,T-.05),r.uniform(.05,T-.05);q=r.uniform(.012,.040);s.disc(x,y,q,rgb((0x77746c,0x646059,0x85827a,0x57534c)[r.randint(4)])*r.uniform(.9,1.1),.016,.012,.92,ry=q*r.uniform(.6,.9))
    w=np.clip((f-.66)/.10,0,1);mixm(s,w*.46,0x4a5560);s.h*=(1-.7*w);s.dirt(.16,2.4,3,0x24221f,lo=.5,hi=.95);return s.finish(mean=mean,ao=.75)
def hoarding(seed,mean):
    """공터를 두른 가림막: 골 진 함석판, 이음마다 녹물, 밑동의 콘크리트 받침"""
    s=Surf(0x6b747a,seed,wall=True);yy,xx=YW();n=27;s.h+=(.030*(np.sin(xx*2*math.pi*n/T)*.5+.5)).astype(np.float32);s.c*=(.90+.14*(np.sin(xx*2*math.pi*n/T+.8)*.5+.5))[...,None]
    for i in range(3): x=i*T/3;s.box(x+.0,.36,x+.07,T-.12,0x4b5257,.030,.02);[s.disc(x+.035,z,.020,0x2a2e31,.012,.01) for z in np.arange(.7,T-.2,.55)];s.tone(1-.16*np.exp(-((xx-x-.10)/.10)**2)*(fbm(20,seed+i,3,(1,4))))
    for y in(1.28,2.9): s.box(0,y,T,y+.10,0x4b5257,.050,.02)
    for x,y in((.95,2.8),(2.35,1.2),(3.9,2.8),(2.9,4.1)): yy2=np.clip((y-yy)/.9,0,1)*(yy<y);k=np.exp(-((xx-x)/.07)**2)*yy2*(1-yy2)*2.6*(.5+.5*fbm(30,seed+int(x*7),3,(1,5)));mixm(s,np.clip(k,0,1)*.60,0x6a3a22)
    s.box(0,0,T,.40,0x6e6b65,.09,.04);s.box(0,T-.16,T,T,0x51585d,.05,.03);s.tone(.90+.16*fbm(12,seed+9,4));s.dirt(.24,2.4,3,0x23211f,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
# 2 로비 ---
def terrazzo(seed,mean,base=0x595d63,chips=(0x8a8f94,0x3d4147,0xa09a8c,0x6f757c),brass=0x9a8048,n=2):
    """로비 바닥: 잔돌이 박힌 어두운 인조석, 놋쇠 줄눈"""
    s=Surf(base,seed);s.tone(.93+.12*fbm(8,seed,4));r=s.rs
    for _ in range(2600): x,y=r.uniform(.02,T-.02),r.uniform(.02,T-.02);q=r.uniform(.010,.026);a=r.uniform(0,3.1);s.add(s.mask([(x+q*r.uniform(.6,1.1)*math.cos(a+t),y+q*r.uniform(.6,1.1)*math.sin(a+t)) for t in np.arange(5)*1.2566]),rgb(chips[r.randint(len(chips))]),0,.004,.62)
    for i in range(n+1): p=min(T-.012,max(.012,i*T/n));s.box(p-.016,0,p+.016,T,brass,.004,.006);s.box(0,p-.016,T,p+.016,brass,.004,.006)
    scuff(s,14,seed+5,0x34373b,(.2,.8),.010,.3);s.dirt(.16,2.4,3,0x202327,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def formwall(seed,mean,c=0x84888b,rows=4,cols=3,tie=1,wood=1):
    """거푸집 자국이 남은 콘크리트 벽: 판 이음매, 폼타이 구멍, 흘러내린 물때"""
    s=Surf(c,seed,wall=True);r=s.rs;s.tone(.88+.20*fbm(9,seed,5));
    if wood: s.tone(.95+.10*fbm(40,seed+1,3,(9,1)))
    for i in range(cols):
        for j in range(rows): s.box(i*T/cols+.012,j*T/rows+.012,(i+1)*T/cols-.012,(j+1)*T/rows-.012,None,.010*r.uniform(.6,1.4),.010);a=r.uniform(.93,1.07);s.box(i*T/cols+.012,j*T/rows+.012,(i+1)*T/cols-.012,(j+1)*T/rows-.012,rgb(c)*a,0,.01,.35)
    if tie: ties(s,[(i+q)*T/cols for i in range(cols) for q in(.22,.78)],[(j+.5)*T/rows for j in range(rows)])
    for _ in range(90): x,y=r.uniform(.05,T-.05),r.uniform(.05,T-.05);s.disc(x,y,r.uniform(.006,.018),0x4c5054,-.010,.006,.8)
    yy,xx=YW();[mixm(s,np.clip(np.exp(-((xx-x)/w)**2)*np.clip((T-yy)/T,0,1)**.0*np.clip((yy-(T-l))/l,0,1)*(.4+.6*fbm(26,seed+int(x*11),3,(1,6))),0,1)*.42,0x4a4e50) for x,w,l in((.7,.10,2.6),(1.9,.16,1.7),(3.3,.12,3.0),(4.1,.08,1.4))]
    s.dirt(.22,2.4,3,0x26292b,lo=.46,hi=.92);return s.finish(mean=mean,ao=.7)
# 3 식당 ---
def dinechk(seed,mean):
    """식당 바닥: 빛바랜 크림색과 검붉은 작은 바둑판 타일, 의자가 박힌 자리마다 닳은 때"""
    s=Surf(0x4b4642,seed);s.grid(T/12,pal=(0x8f8776,0x64433c),gap=.018,dh=.006,bevel=.010,var=.07,chk=True);s.tone(.90+.18*fbm(30,seed+1,3));scuff(s,24,seed+2,0x332c29,(.1,.4),.012,.45);s.dirt(.26,2.4,3,0x2b2623,lo=.46,hi=.92);return s.finish(mean=mean,ao=.55)
def dinewall(seed,mean):
    """식당 벽: 아래는 때 낀 흰 타일, 허리에 검붉은 띠, 위는 기름때 앉은 회벽"""
    s=Surf(0x8f8a7c,seed,wall=True);s.tone(.86+.22*fbm(12,seed,5));s.grid(T/14,T/14,pal=(0xa3a090,0x9a9787,0xaca999),gap=.020,dh=.014,bevel=.012,var=.05,x0=0,y0=.22,x1=T,y1=.22+T/14*6,grout=.55);y=.22+T/14*6;s.box(0,y,T,y+.13,0x5e322c,.035,.02);s.box(0,y+.13,T,y+.16,0x8a7a5a,.045,.01);s.box(0,0,T,.22,0x3e3a36,.05,.03);s.box(0,T-.18,T,T,0x5a554b,.05,.03)
    yy,xx=YW();[mixm(s,np.clip(np.exp(-((xx-x)/w)**2)*np.clip((y0-yy)/l,0,1)*(yy<y0)*np.clip(1-(y0-yy)/l,0,1)*2.6*(.4+.6*fbm(24,seed+int(x*9),3,(1,6))),0,1)*.44,0x5d4a30) for x,w,y0,l in((.9,.12,4.0,1.9),(2.5,.08,3.6,1.3),(3.7,.14,4.1,2.0))]
    s.dirt(.24,2.4,3,0x2c2822,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
# 4 경비실 ---
def decotile(seed,mean):
    """경비실 바닥: 청회색 데코타일, 순찰 돌던 구두가 낸 길"""
    s=Surf(0x3d454a,seed);s.grid(T/6,pal=(0x65727a,0x5d6a72,0x6c7981),gap=.010,dh=.004,bevel=.008,var=.05);r=s.rs;s.tone(.88+.24*fbm(70,seed+1,2));scuff(s,46,seed+2,0x31383d,(.08,.45),.012,.5);yy,xx=YX();s.tone(1+.10*np.exp(-((yy-T/2-.12*np.sin(xx*2*math.pi/T))/.30)**2));s.dirt(.22,2.4,3,0x20262a,lo=.48,hi=.94);return s.finish(mean=mean,ao=.45)
def guardwall(seed,mean):
    """경비실 벽: 아래는 짙은 청록 칠, 위는 회백 칠, 사이에 노란 안내선 한 줄"""
    s=Surf(0x979c9b,seed,wall=True);r=s.rs;s.tone(.88+.18*fbm(14,seed,5));s.box(0,0,T,1.70,0x3f5a5e,.010,.01);yy,xx=YW();m=(yy<1.70).astype(np.float32);s.c*=(1-m*.20*fbm(18,seed+4,4))[...,None];s.box(0,1.70,T,1.78,0xa08a3e,.006,.006);s.box(0,0,T,.24,0x2b3134,.05,.03);s.box(0,T-.18,T,T,0x5c6466,.05,.03);s.line([(1.5,.24),(1.5,T-.18)],.012,0x4a5254,-.01,.7);s.line([(3.1,.24),(3.1,T-.18)],.012,0x4a5254,-.01,.7)
    for _ in range(26): x,y=r.uniform(.1,T-.1),r.uniform(.3,1.6);s.add(s.mask([(x+r.uniform(.02,.07)*math.cos(t),y+r.uniform(.02,.06)*math.sin(t)) for t in np.arange(7)*.9]),0x84908f,-.006,.006,.7)
    for x in(.8,2.3,3.9): s.stain(x,3.9,.16,0x6b716c,.35,seed+int(x*9))
    s.dirt(.22,2.4,3,0x1f2527,lo=.46,hi=.92);return s.finish(mean=mean,ao=.7)
# 5 서고 ---
def parquet(seed,mean):
    """서고 바닥: 엇갈려 짠 쪽모이 마루(네 쪽씩 가로·세로)"""
    s=Surf(0x2b1e18,seed);n=6;w=T/n;pal=(0x62432f,0x563a29,0x6d4c36,0x4d3424)
    for i in range(n):
        for j in range(n):
            for q in range(4): a=q*w/4;b=(i*w+a+.004,j*w+.006,i*w+a+w/4-.004,j*w+w-.006) if (i+j)%2 else (i*w+.006,j*w+a+.004,i*w+w-.006,j*w+a+w/4-.004);s.box(*b,rgb(pal[s.rs.randint(4)])*s.rs.uniform(.92,1.08),.010,.007)
    s.tone(.88+.20*fbm(34,seed+1,3));scuff(s,22,seed+2,0x271a14,(.2,.8),.011,.4);s.dirt(.24,2.4,3,0x1a120e,lo=.48,hi=.94);return s.finish(mean=mean,ao=.65)
def librarywall(seed,mean):
    """서고 벽: 짙은 나무 판장과 청회색 벽지, 실타래 모양의 희미한 무늬"""
    s=Surf(0x4d5560,seed,wall=True);s.tone(.88+.18*fbm(30,seed,3))
    for i in range(9):
        for j in range(6):
            x,y=(i+.5+(j%2)*.5)*T/9,2.35+j*.36
            if y<T-.32 and .1<x<T-.1: [s.line([(x+.055*k*math.sin(t),y+.10*(t/3.14-1)) for t in np.linspace(0,6.28,17)],.010,0x6a7480,0,.6) for k in(-1,1)]
    s.box(0,0,T,1.95,0x43301f if 0 else 0x46301f,.05,.03);n=5
    for i in range(n): x=i*T/n;s.box(x+.09,.40,x+T/n-.09,1.70,0x36251a,-.025,.02);s.box(x+.15,.46,x+T/n-.15,1.64,0x50382a,.018,.022)
    s.box(0,1.88,T,2.04,0x583f2e,.075,.03);s.box(0,0,T,.26,0x2e2017,.075,.03);s.box(0,T-.22,T,T,0x3c2a1e,.06,.04);s.dirt(.22,2.4,3,0x17110d,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
# 6 그림 복도 ---
def paleoak(seed,mean):
    """전시실 마루: 옅은 참나무 긴 널"""
    s=Surf(0x4d4234,seed);s.boards(T/8,(0x94836a,0x8a7960,0x9e8d73),axis='x',gap=.012,ends=(1.6,2.8),dh=.008,grain=.16,var=.06);r=s.rs;scuff(s,16,seed+2,0x54493b,(.2,.8),.010,.35)
    for c in(0x6a2a26,0x2c3a52,0x7a6330): [s.disc(r.uniform(.3,T-.3),r.uniform(.3,T-.3),r.uniform(.008,.024),c,0,.003,.85) for _ in range(7)]
    s.dirt(.18,2.4,3,0x3a3126,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def gallerywall(seed,mean):
    """전시실 벽: 짙은 잿빛 칠, 그림을 거는 놋쇠 줄대, 떼어 낸 그림이 남긴 옅은 네모"""
    s=Surf(0x565b61,seed,wall=True);s.tone(.90+.14*fbm(10,seed,5))
    for x0,y0,x1,y1 in((.35,1.7,1.25,3.0),(1.8,1.9,2.5,2.9),(3.1,1.6,4.15,3.1)): s.box(x0,y0,x1,y1,0x666b71,0,.02,.55)
    s.box(0,T-.62,T,T-.55,0x8d7848,.035,.015);s.box(0,T-.20,T,T,0x44494e,.05,.03);s.box(0,0,T,.34,0x34383c,.05,.03);s.box(0,.34,T,.38,0x6d7277,.055,.01);s.dirt(.18,2.4,3,0x23272b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
# 7 무너지는 복도 ---
def brokeconc(seed,mean):
    """무너지는 복도 바닥: 금이 번진 콘크리트, 뜯긴 자리마다 드러난 자갈과 철근"""
    s=Surf(0x7d7b77,seed);s.tone(.88+.20*fbm(24,seed,5));r=s.rs;s.cracks(9,seed+1,.016,1.9,0x45433e)
    f=fbm(5,seed+6,6);m=np.clip((f-.735)/.018,0,1);mixm(s,m*.92,0x57524b);s.h-=(.035*m).astype(np.float32);peb=fbm(120,seed+7,2);mixm(s,m*np.clip((peb-.55)/.12,0,1)*.62,0x8a857b);s.h+=(.014*m*np.clip((peb-.5)/.2,0,1)).astype(np.float32);yy,xx=YX();bar=np.clip((.014-np.abs(((xx+.10*np.sin(yy*3))%.42)-.21))/.006,0,1)+np.clip((.014-np.abs(((yy+.06*np.sin(xx*4))%.60)-.30))/.006,0,1);mixm(s,np.clip(bar,0,1)*m*.75,0x6a4230)
    for _ in range(80): s.disc(r.uniform(.05,T-.05),r.uniform(.05,T-.05),r.uniform(.006,.022),0x9a978f,.012,.008,.8)
    s.dirt(.22,2.4,3,0x2c2a27,lo=.48,hi=.94);return s.finish(mean=mean,ao=.8)
def brokewall(seed,mean):
    """무너지는 복도 벽: 회칠이 떨어져 벽돌이 드러난 자리, 비스듬한 큰 금"""
    s=Surf(0x878683,seed,wall=True);r=s.rs;s.tone(.86+.22*fbm(10,seed,5));B=Surf(0x3f3733,seed+5,wall=True);h=T/20
    for j in range(20):
        for i in range(-1,10): x=(i+(j%2)*.5)*T/9;a,b=max(0,x+.012),min(T,x+T/9-.012);(B.box(a,j*h+.012,b,(j+1)*h-.012,rgb((0x6d463a,0x5f3c32,0x764f41)[r.randint(3)])*r.uniform(.9,1.08),.026,.016) if b-a>.05 else None)
    f=fbm(3,seed+7,6);yy,xx=YW();m=np.clip((f-.66)/.02,0,1)*np.clip(1-(yy-T*.75)/.5,0,1);k=blur(m,.02);s.c=s.c*(1-m[...,None])+B.c*m[...,None];s.h=s.h*(1-m)+(B.h-.045)*m
    s.cracks(4,seed+1,.026,3.2,0x34322f);s.box(0,0,T,.22,0x5b5a57,.03,.03);s.dirt(.24,2.4,3,0x292724,lo=.46,hi=.92);return s.finish(mean=mean,ao=.85)
# 8 판자집 ---
def plywood(seed,mean):
    """지수의 층 바닥: 크기가 제각각인 합판 조각을 이어 붙인 바닥, 못 자국과 톱밥"""
    s=Surf(0x3a2c1e,seed);r=s.rs;g=fbm(8,seed+1,4,(7,1));g2=fbm(8,seed+2,4,(1,7));X=(0,1.3,2.55,3.4,T);Y=(0,1.0,2.2,3.35,T)
    for i in range(4):
        for j in range(4):
            y0,y1=Y[j],Y[j+1];c=rgb((0x8d7350,0x9a805b,0x7f6646,0xa58b66)[r.randint(4)])*r.uniform(.94,1.06);s.box(X[i]+.010,y0+.010,X[i+1]-.010,y1-.010,c,.012*r.uniform(.6,1.3),.010);q=(slice(int(y0*U),int(y1*U)),slice(int(X[i]*U),int(X[i+1]*U)));s.c[q]*=(.88+.24*(g if (i+j)%2 else g2)[q])[...,None]
            for x in(X[i]+.07,X[i+1]-.07):
                for y in np.arange(y0+.08,y1-.04,.33): s.disc(x,y,.011,0x2f2a26,-.004,.004)
    [s.line([(x,y),(x+r.uniform(-.05,.05),y+r.uniform(-.03,.03))],.008,0xbfa57c,.004,.7) for x,y in zip(r.uniform(.1,T-.1,120),r.uniform(.1,T-.1,120))];s.dirt(.20,2.4,3,0x2b2016,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
def patchwall(seed,mean):
    """지수의 층 벽: 덧대고 또 덧댄 널, 비스듬히 못 박은 가새"""
    s=Surf(0x382a1e,seed,wall=True);r=s.rs;pal=(0x755c41,0x71583e,0x7a6144,0x6f563d);n=13
    for i in range(n):
        x=i*T/n;y=0
        while y<T: l=r.uniform(.9,2.4);s.box(x+.009,y+.009,x+T/n-.009,min(T,y+l)-.009,rgb(pal[r.randint(4)])*r.uniform(.97,1.03),.026*r.uniform(.6,1.4),.012);[s.disc(x+T/n*q,y+.07,.013,0x2a2623,.006,.004) for q in(.25,.75)];y+=l
    s.tone(.94+.11*fbm(8,seed+1,4,(1,8)))
    for (a,b),(c,d),w in(((.1,.6),(2.0,1.35),.17),((2.5,2.6),(4.3,2.1),.17),((1.0,3.5),(2.7,3.75),.16)): t=math.atan2(d-b,c-a);nx,ny=-math.sin(t)*w/2,math.cos(t)*w/2;s.add(s.mask([(a+nx,b+ny),(c+nx,d+ny),(c-nx,d-ny),(a-nx,b-ny)]),0x876c48,.055,.014);[s.disc(a+(c-a)*q,b+(d-b)*q,.015,0x2a2623,.008,.004) for q in(.04,.96)]
    s.dirt(.11,2.4,3,0x20170f,lo=.46,hi=.92);return s.finish(mean=mean,ao=.85)
# 9 기록실·계산실 ---
def slatelino(seed,mean):
    """기록실 바닥: 검푸른 리놀륨 큰 판, 빗물이 말라붙은 동그란 자국"""
    s=Surf(0x2e353c,seed);s.grid(T/3,pal=(0x4c5863,0x47535e,0x515d68),gap=.012,dh=.004,bevel=.008,var=.03);r=s.rs;s.tone(.92+.14*fbm(90,seed+1,2))
    for _ in range(60): x,y=r.uniform(.15,T-.15),r.uniform(.15,T-.15);q=r.uniform(.02,.06);s.line([(x+q*math.cos(t),y+q*math.sin(t)) for t in np.linspace(0,6.283,20)],.007,(0x6e7d88,0x5a2d2e)[r.rand()<.25],0,.45)
    scuff(s,18,seed+2,0x252b31,(.2,.7),.011,.4);s.dirt(.18,2.4,3,0x171b1f,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def ledgerwall(seed,mean):
    """기록실 벽: 천장까지 빼곡한 서류 서랍, 이름표마다 붉은 줄"""
    s=Surf(0x33383d,seed,wall=True);r=s.rs;nx,ny=7,11;w=T/nx;h=(T-.30-.24)/ny
    for i in range(nx):
        for j in range(ny):
            x,y=i*w,.30+j*h;c=rgb((0x5d676e,0x56606a,0x646e75)[r.randint(3)])*r.uniform(.94,1.05);s.box(x+.020,y+.018,x+w-.020,y+h-.018,c,.022*(1 if r.rand()<.93 else 2.6),.014);s.box(x+w*.30,y+h*.52,x+w*.70,y+h*.80,0xa59f8c,.026,.004);s.line([(x+w*.34,y+h*.62),(x+w*.66,y+h*.62)],.010,0x7a2a26 if r.rand()<.4 else 0x4b4a45,.027,.8);s.box(x+w*.38,y+h*.20,x+w*.62,y+h*.32,0x2c3034,.034,.008)
    s.box(0,0,T,.28,0x282c30,.05,.03);s.box(0,T-.22,T,T,0x3b4146,.05,.03);s.tone(.92+.14*fbm(10,seed+3,4));s.dirt(.20,2.4,3,0x16191c,lo=.48,hi=.94);return s.finish(mean=mean,ao=.8)
# 10 반론·장례·객석 ---
def hallcarpet(seed,mean):
    """반론실·장례식장·객석 바닥: 검붉은 양탄자, 재봉선처럼 이어진 마름모 줄무늬"""
    s=Surf(0x533238,seed);yy,xx=YX();p=2*math.pi/T;d=np.minimum(np.abs(((xx+yy)*3/T)%1-.5),np.abs(((xx-yy)*3/T)%1-.5));l=np.clip((.030-d)/.014,0,1);mixm(s,l*.55,0x7b5a4c);n=T/6
    for i in range(6):
        for j in range(6): s.disc((i+.5)*n,(j+.5)*n,.050,0x7b5a4c,0,.006,.5) if (i+j)%2 else s.disc((i+.5)*n,(j+.5)*n,.024,0x2c1b20,0,.006,.8)
    s.h+=(.008*fbm(170,seed+1,2)).astype(np.float32);s.tone(.88+.24*fbm(190,seed+2,2));s.tone(.92+.14*fbm(9,seed+3,4));s.dirt(.18,2.4,3,0x22151a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.5)
def slatwall(seed,mean):
    """객석 벽: 소리를 삼키는 세로 나무 살, 군데군데 천을 씌운 네모 판"""
    s=Surf(0x1f1a1b,seed,wall=True);n=36;g=fbm(6,seed+1,4,(1,9))
    for i in range(n): x=i*T/n;s.box(x+.022,.30,x+T/n-.022,T-.24,rgb((0x5a4236,0x523b30,0x634a3c)[s.rs.randint(3)])*s.rs.uniform(.93,1.07),.050,.014)
    s.tone(.86+.24*g)
    for i in range(2): x=(i+.5)*T/2;s.box(x-.52,1.75,x+.52,3.35,0x3b2f31,.075,.03);s.box(x-.45,1.82,x+.45,3.28,0x50343a,.088,.05)
    s.box(0,0,T,.30,0x2a2021,.075,.03);s.box(0,T-.24,T,T,0x36292a,.075,.03);s.box(0,1.36,T,1.42,0x8a7346,.080,.010);s.dirt(.18,2.4,3,0x130e0f,lo=.48,hi=.94);return s.finish(mean=mean,ao=.85)
# 11 후원자실 ---
def patronmarble(seed,mean):
    """후원자실 바닥: 검은 대리석 넓은 판, 금빛 실금"""
    s=Surf(0x26282d,seed);s.grid(T/2,pal=(0x3a3c44,0x40424a),gap=.008,dh=.002,bevel=.006,var=.03,chk=True)
    for q,(k,a,w) in enumerate(((3,.55,.030),(5,.30,.022))): v=fbm(k,seed+4+q,6);m=np.clip(1-np.abs(v-.5)/w,0,1)*np.clip((fbm(3,seed+8+q)-.35)/.3,0,1);mixm(s,m*a,(0xa5874c,0x8d929c)[q])
    s.tone(.93+.12*fbm(9,seed+1,4));s.dirt(.12,2.4,3,0x121317,lo=.5,hi=.95);return s.finish(mean=mean,ao=.35)
def walnutpanel(seed,mean):
    """후원자실 벽: 천장까지 짠 호두나무 판, 가는 놋쇠 선, 위쪽의 간접 조명 띠"""
    s=Surf(0x3a2419,seed,wall=True);n=3
    for i in range(n):
        x=i*T/n;s.box(x+.03,.34,x+T/n-.03,T-.42,0x4e3222,.030,.02);s.box(x+.11,.46,x+T/n-.11,T-.56,0x9a7d44,.034,.006);s.box(x+.125,.475,x+T/n-.125,T-.575,0x573a29,.030,.012)
    s.tone(.84+.30*fbm(5,seed+1,5,(1,7)));s.box(0,0,T,.30,0x241610,.07,.03);s.box(0,.30,T,.335,0x9a7d44,.075,.006);s.box(0,T-.34,T,T,0x2f1d14,.09,.03);s.box(0,T-.40,T,T-.35,0xcaa565,.04,.008);yy,xx=YW();s.tone(1+.34*np.exp(-((T-.42-yy)/.55)**2)*(yy<T-.40));s.dirt(.12,2.4,3,0x120b08,lo=.5,hi=.95);return s.finish(mean=mean,ao=.75)
# 12 벽 너머 ---
def rawcement(seed,mean):
    """14층 바닥: 미장이 덜 끝난 시멘트, 흙손 자국의 부채꼴과 발에 밟힌 가루"""
    s=Surf(0x777672,seed);r=s.rs;s.tone(.90+.16*fbm(20,seed,5));yy,xx=YX()
    for _ in range(46):
        x,y=r.uniform(.2,T-.2),r.uniform(.2,T-.2);a=r.uniform(0,6.28);R=r.uniform(.30,.62)
        for q in range(4): rr=R-.05*q;P=[(x+rr*math.cos(t),y+rr*math.sin(t)) for t in np.linspace(a,a+1.5,14)];s.line(P,.010,0x8d8c87 if q%2 else 0x62615d,.004 if q%2 else -.004,.45)
    f=fbm(7,seed+3,5);mixm(s,np.clip((f-.62)/.2,0,1)*.35,0x9b9992);s.cracks(4,seed+1,.012,1.2,0x4a4946);s.dirt(.20,2.4,3,0x34332f,lo=.48,hi=.94);return s.finish(mean=mean,ao=.6)
def bareblock(seed,mean):
    """14층 벽: 시멘트 블록을 쌓고 미장하지 않은 벽, 삐져나온 줄눈, 손바닥으로 문지른 자국"""
    s=Surf(0x5f5e5a,seed,wall=True);r=s.rs;rows=12;h=T/rows
    for j in range(rows):
        for i in range(-1,6): x=(i+(j%2)*.5)*T/5;a,b=max(0,x+.018),min(T,x+T/5-.018);(s.box(a,j*h+.018,b,(j+1)*h-.018,rgb((0x7c7b77,0x72716d,0x868580)[r.randint(3)])*r.uniform(.93,1.06),.030,.016) if b-a>.05 else None)
    s.h+=(.010*fbm(70,seed+1,3)).astype(np.float32);s.tone(.88+.22*fbm(60,seed+2,3))
    for _ in range(26): x=r.uniform(.1,T-.1);y=(r.randint(1,rows))*h;s.add(s.mask([(x+r.uniform(.03,.09)*math.cos(t),y+r.uniform(.015,.04)*math.sin(t)-.02) for t in np.arange(8)*.785]),0x8f8e88,.050,.016)
    s.dirt(.24,2.4,3,0x2b2a28,lo=.46,hi=.92);return s.finish(mean=mean,ao=.85)
# 13 불의 방 ---
def scorchtile(seed,mean):
    """불의 방 바닥: 열에 갈라진 벽돌 타일, 틈마다 식지 않은 보랏빛 숯"""
    s=Surf(0x231b1f,seed);s.grid(T/8,T/8,pal=(0x54474a,0x4b3f43,0x5e5052),gap=.034,dh=.022,bevel=.020,var=.10);s.tone(.86+.26*fbm(26,seed+1,4));s.cracks(12,seed+2,.016,.9,0x1a1417);f=fbm(6,seed+3,5);e=np.clip((f-.60)/.14,0,1);g=np.clip((blur(s.h,.02)-s.h)/.008,0,1);mixm(s,e*g*.62,0x9a4a4e);mixm(s,np.clip((fbm(9,seed+5,5)-.62)/.2,0,1)*.30,0x827a7c);s.dirt(.20,2.4,3,0x141013,lo=.5,hi=.95);return s.finish(mean=mean,ao=.75)
def scorchwall(seed,mean):
    """불의 방 벽: 그을음이 아래에서 위로 핥고 지나간 콘크리트, 터져 나간 자리"""
    s=Surf(0x6d666a,seed,wall=True);s.tone(.86+.22*fbm(12,seed,5));yy,xx=YW();n=fbm(6,seed+1,5,(1,3));L=np.clip((1.9+1.5*(n-.5)*2+.4*np.sin(xx*2*math.pi*3/T)-yy)/1.1,0,1);mixm(s,L*.80,0x1f181c);r=s.rs
    f=fbm(4,seed+6,6);m=np.clip((f-.76)/.02,0,1);mixm(s,m*.75,0x4c4144);s.h-=(.030*m).astype(np.float32)
    s.cracks(5,seed+2,.018,1.8,0x241c1f);s.line([(0,2.3),(T,2.3)],.020,0x2a2226,-.012,.8);s.box(0,0,T,.20,0x2a2125,.03,.03);s.dirt(.20,2.4,3,0x150f13,lo=.48,hi=.94);return s.finish(mean=mean,ao=.8)
# 14 의자 열여섯 ---
def pureconc(seed,mean):
    """16층 바닥: 갈아서 윤을 낸 옅은 콘크리트, 가는 줄눈"""
    s=Surf(0x868b8f,seed);s.tone(.94+.11*fbm(10,seed,5));s.tone(.95+.10*fbm(110,seed+1,2))
    for i in range(3): p=min(T-.008,max(.008,i*T/2));s.box(p-.010,0,p+.010,T,0x4d5256,-.008,.006);s.box(0,p-.010,T,p+.010,0x4d5256,-.008,.006)
    scuff(s,10,seed+2,0x63686c,(.2,.7),.010,.35);s.dirt(.12,2.4,3,0x3c4145,lo=.52,hi=.96);return s.finish(mean=mean,ao=.4)
def silverwall(seed,mean):
    """16층 벽: 매끈한 콘크리트 사이에 세로로 끼운 흐린 거울 띠"""
    s=Surf(0x7d8387,seed,wall=True);s.tone(.92+.14*fbm(9,seed,5));yy,xx=YW();n=3
    for i in range(n):
        x=(i+.5)*T/n;s.box(x-.30,.30,x+.30,T-.34,0x3a4046,.012,.012);s.box(x-.26,.34,x+.26,T-.38,0x52606e,-.012,.010);m=((np.abs(xx-x)<.26)&(yy>.34)&(yy<T-.38)).astype(np.float32);t=(xx-x)+(T-yy)*.42;s.c*=(1+m*(np.clip(1-np.abs(t-.6-.3*i)/.10,0,1)*.40+np.clip(1-np.abs(t-1.3)/.04,0,1)*.28+.22*(fbm(20,seed+i,3,(1,3))-.5)))[...,None];s.line([(x-T/n/2+.004,.24),(x-T/n/2+.004,T-.2)],.014,0x50565a,-.01,.8)
    s.box(0,0,T,.24,0x4a5054,.04,.03);s.box(0,T-.20,T,T,0x5b6165,.05,.03);s.dirt(.14,2.4,3,0x25292d,lo=.5,hi=.95);return s.finish(mean=mean,ao=.65)
LOOKS={'towerlot':lambda:(E(E(lotmud(601,104))),hoarding(602,104)),'towerlobby':lambda:(E(terrazzo(611,104)),formwall(612,122)),'towermeal':lambda:(E(dinechk(621,112)),dinewall(622,122)),'towerguard':lambda:(E(decotile(631,108)),guardwall(632,118)),
 'towerbook':lambda:(E(parquet(641,88)),librarywall(642,88)),'towergallery':lambda:(E(paleoak(651,126)),gallerywall(652,98)),'towerbreak':lambda:(E(E(brokeconc(661,116))),brokewall(662,112)),'towerplank':lambda:(E(plywood(671,118)),patchwall(672,104)),
 'towerledger':lambda:(E(slatelino(681,92)),ledgerwall(682,100)),'towerhall':lambda:(E(hallcarpet(691,88)),slatwall(692,86)),'towerpatron':lambda:(E(patronmarble(701,84)),walnutpanel(702,88)),'towerraw':lambda:(E(rawcement(711,122)),bareblock(712,116)),
 'towerfire':lambda:(E(E(scorchtile(721,86))),scorchwall(722,88)),'towersixteen':lambda:(E(pureconc(731,136)),silverwall(732,120))}
if __name__=='__main__':
    import multiprocessing as mp
    want=sys.argv[1:] or list(LOOKS)
    def job(k):
        try: look(k,*LOOKS[k]());print(k,'ok',flush=True)
        except Exception as e: import traceback;traceback.print_exc()
    with mp.get_context('fork').Pool(2) as p: p.map(job,want,1)
