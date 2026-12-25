# 사몽 서문·S-01·S-02 의 광장·길 여덟 곳 바닥·벽: 뿌리 갱도 · 지하 통로 · 다과회 잔디 · 조각보 길 · 정원 벽돌길 · 밤 운동장 · 물 빠진 수영장 · 등굣길
from l_s1 import *
from l_s2 import drips,chips,polish
from l_xb import stones,scuff
def wob(x,y,a,l,step,r,bend=.5):
    P=[(x,y)];t=0
    while t<l: q=step*r.uniform(.7,1.3);a+=r.uniform(-bend,bend);x+=q*math.cos(a);y+=q*math.sin(a);P.append((x,y));t+=q
    return P
def rootpit(seed,mean):
    """뿌리 갱도 바닥: 깨진 콘크리트 판 사이로 검은 흙이 드러나고 실뿌리가 틈을 따라 뻗었다"""
    s=Surf(0x463a34,seed);r=np.random.RandomState(seed);s.tone(.75+.5*fbm(60,seed,4));stones(s,700,.016,.045,(0x4a3d36,0x3d322d,0x5a4c43),seed+3,.010)
    # 판: 큼직한 콘크리트 판. 모서리 몇 군데가 떨어져 나가 흙이 드러났다
    n=3;q=T/n;J=lambda i,j:(i*q+(0 if i in(0,n) else .10*math.sin(i*5.1+j*3.7)),j*q+(0 if j in(0,n) else .10*math.sin(i*2.3+j*6.1+1)))
    CUT={(1,1):(0,.62),(0,1):(2,.55),(2,0):(3,.45),(1,2):(1,.40),(2,2):(0,.30),(0,0):(1,.28)}
    for j in range(n):
        for i in range(n):
            P=[J(i,j),J(i+1,j),J(i+1,j+1),J(i,j+1)];cx,cy=np.mean(P,0);P=[(cx+(x-cx)*.975,cy+(y-cy)*.975) for x,y in P];cu=CUT.get((i,j));Q=[]
            for k in range(4):
                p,a,b=(np.array(P[z%4]) for z in(k,k-1,k+1));c=cu[1] if cu and cu[0]==k else r.uniform(.03,.08);u,v=p+(a-p)*c,p+(b-p)*c*r.uniform(.8,1.1)
                if c<.2: Q+=[u,v]
                else: Q+=[u+(v-u)*t+(p-(u+v)/2)*(.22*math.sin(t*7+i)*(0<t<1)) for t in(0,.18,.4,.55,.8,1)]
            s.add(s.mask([tuple(z) for z in Q]),rgb((0x77706a,0x6d6762,0x807870)[r.randint(3)])*r.uniform(.92,1.06),.045,.022)
    s.tone(.90+.18*fbm(26,seed+5,4));s.cracks(9,seed+2,.016,1.6,0x2b2624)
    for x,y,a,l,w in((.2,1.9,.3,3.4,.060),(2.5,.2,1.2,3.0,.052),(4.3,3.0,2.6,2.8,.046),(1.2,4.3,-1.0,2.2,.040)):
        P=wob(x,y,a,l,.22,r);s.line(P,w*1.9,0x1d1615,0,.55);s.line(P,w,0x3d2a26,.030,1,.02);s.line([(u-.008,v-.010) for u,v in P],w*.30,0x6d5247,0,.75)
        for k in range(2,len(P)-1,2): Q=wob(*P[k],a+r.choice((-1,1))*r.uniform(.6,1.4),r.uniform(.35,.9),.13,r,.6);s.line(Q,w*.36,0x33231f,.012,1,.008)
    s.dirt(.26,3,3,0x1a1413,lo=.5,hi=.94);return s.finish(mean=mean,ao=.95)
def pitwall(seed,mean):
    """갱도 벽: 부서진 콘크리트 아래로 드러난 흙층. 철근이 삐져나오고 뿌리가 아래로 흘러내린다"""
    s=Surf(0x3a2d27,seed,wall=True);r=np.random.RandomState(seed);yy,xx=YW();s.tone(.72+.5*fbm(24,seed,5,(3,1)));stones(s,260,.03,.10,(0x5d4f45,0x4a3e37,0x6b5b4e),seed+1,.025)
    e=1.9+.35*np.sin(xx*2*math.pi/T+1)+.55*(fbm(9,seed+2,5)-.5)*2;m=np.clip((yy-e)/.03,0,1);mixm(s,m,0x837d75);s.h+=.06*m;s.tone(1-.35*np.exp(-((yy-e+.10)/.10)**2));
    for x in(.55,1.5,2.4,3.35,4.1): L=[(x,2.5),(x+r.uniform(-.05,.05),1.75),(x+r.uniform(-.18,.18),1.45)];s.line(L,.040,0x5a3222,.030,1,.02)
    for x,a,l,w in((.9,-1.45,3.6,.13),(2.0,-1.75,3.9,.17),(3.0,-1.4,3.2,.11),(3.9,-1.7,3.8,.14)):
        P=wob(x,T,a,l,.24,r,.30);s.line(P,w*1.5,0x15100f,0,.6);s.line(P,w,0x35241f,.060,1,.05);s.line([(u-w*.2,v) for u,v in P],w*.22,0x6a4d41,0,.6)
        for k in range(3,len(P)-1,3): s.line(wob(*P[k],a+r.choice((-1,1))*.8,r.uniform(.5,1.1),.15,r,.5),w*.32,0x2e1f1b,.025,1,.015)
    s.box(0,0,T,.16,0x1f1816,.03,.05);s.dirt(.28,2.4,3,0x181210,lo=.46,hi=.92);return s.finish(mean=mean,ao=.95)
def undercroft(seed,mean):
    """지하 통로 바닥: 넓게 부어 만든 콘크리트에 쓸린 자국, 가로 줄눈, 가운데는 걸음에 반들거린다"""
    s=Surf(0x6f7470,seed);s.tone(.88+.22*fbm(120,seed,3,(8,1)));s.tone(.90+.20*fbm(5,seed+1,5));h=T/3
    for k in range(4): s.box(0,k*h-.030,T,k*h+.030,0x575c59,-.004,.010);s.box(0,k*h-.012,T,k*h+.012,0x232624,-.030,.006)
    s.box(T/2-.012,0,T/2+.012,T,0x2a2d2b,-.025,.006)
    r=np.random.RandomState(seed)
    for k in range(3):
        for x in(.35,T/2-.35,T/2+.35,T-.35): s.disc(x,k*h+.35,.030,0x3b3f3c,-.012,.008);s.disc(x,(k+1)*h-.35,.030,0x3b3f3c,-.012,.008)
    s.stain(1.2,2.3,.55,0x474c4c,.45,seed);s.stain(3.4,.8,.42,0x4c4a42,.40,seed+2);s.cracks(4,seed+4,.011,1.5,0x2d302e);scuff(s,30,seed+5,0x4b4f4c,(.2,.8),.010,.35);s.dirt(.22,3,3,0x2b2e2c,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def undercroftwall(seed,mean):
    """지하 통로 벽: 아래는 닳은 옥빛 칠, 위는 흰 회칠. 경계에 붉은 줄 하나, 전선관이 지나고 칠이 비늘처럼 일었다"""
    s=Surf(0xb3b1a4,seed,wall=True);yy,xx=YW();s.tone(.90+.16*fbm(10,seed,5));H=1.36
    s.box(0,0,T,H,0x5b837a,.006,.02);s.box(0,H,T,H+.075,0x8a3f34,.008,.01);n=fbm(16,seed+3,5);m=np.clip((n-.60)/.03,0,1)*np.clip((yy-.25)/.1,0,1);mixm(s,m*.92,0x857f73);s.h-=.012*m
    for y,w,c in((2.55,.075,0x6b706c),(2.70,.050,0x7d4a3c)): s.line([(0,y),(T,y)],w,c,.05,1,.03);s.line([(0,y+w*.28),(T,y+w*.28)],w*.22,0xc4c4b8,0,.5)
    for x in np.arange(.55,T,1.12): s.box(x-.035,2.46,x+.035,2.78,0x54584f,.065,.015)
    s.box(0,0,T,.20,0x34403d,.05,.02);drips(s,((1.0,.10,2.5,1.9),(2.7,.13,2.5,1.5),(3.9,.08,2.5,2.0)),seed,0x5a4a37,.40);s.cracks(3,seed+1,.010,1.4,0x5f5b50);s.dirt(.22,2.4,3,0x262a27,lo=.48,hi=.93);return s.finish(mean=mean,ao=.6)
def tealawn(seed,mean):
    """다과회 잔디: 짧게 깎은 풀이 네모난 천 조각처럼 이어 붙었고, 이음마다 굵은 실땀이 지나간다"""
    s=Surf(0x4c5f3c,seed);r=np.random.RandomState(seed);n=3;q=T/n
    for j in range(n):
        for i in range(n):
            c=rgb((0x526a40,0x465c39,0x5f7347,0x4d6545)[(i*2+j*3)%4]);s.box(i*q,j*q,(i+1)*q,(j+1)*q,c,.0,.02);a0=(0 if (i+j)%2 else 1.57)
            for _ in range(1300): x,y=(i+r.uniform(.02,.98))*q,(j+r.uniform(.02,.98))*q;a=a0+r.uniform(-.5,.5)-1.0;l=r.uniform(.04,.09);s.line([(x,y),(x+l*math.cos(a),y+l*math.sin(a))],.011,c*r.uniform(.72,1.38),.004,.85)
    for k in range(n+1):
        p=k*q
        for a in(0,1):
            f=(lambda u,v:(u,v)) if a==0 else (lambda u,v:(v,u));s.line([f(0,p),f(T,p)],.055,0x26331f,-.02,.8,.02)
            for u in np.arange(.11,T,.225): s.line([f(u-.045,p-.085),f(u+.045,p+.085)],.030,0xc9bd9c,.022,1,.012)
    for _ in range(20):
        x,y=r.uniform(.2,T-.2),r.uniform(.2,T-.2);c=(0xb08a86,0xc4b9a0)[r.randint(2)];[s.disc(x+.028*math.cos(t),y+.024*math.sin(t),.019,c,.006,.008) for t in np.arange(5)*1.257];s.disc(x,y,.013,0x7c4a42,.008,.006)
    s.dirt(.24,3,3,0x1f2a1a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def rosewall(seed,mean):
    """장미 울타리 벽: 각지게 깎은 울타리에 시든 분홍 장미. 가지마다 흰 실이 감겨 꿰매였다"""
    s=Surf(0x1c2a1c,seed,wall=True);r=np.random.RandomState(seed);yy,xx=YW();s.tone(.7+.6*fbm(26,seed,4))
    for _ in range(4200):
        x,y=r.uniform(-.05,T+.05),r.uniform(.12,T);q=r.uniform(.045,.080);a=r.uniform(0,6.28);P=[(x+q*u*math.cos(a)-q*v*math.sin(a),y+q*u*math.sin(a)+q*v*math.cos(a)) for u,v in((1,0),(.4,.42),(-.3,.42),(-.9,0),(-.3,-.42),(.4,-.42))];s.add(s.mask(P),rgb((0x3b5a34,0x2f4a2d,0x486a3c,0x55744a)[r.randint(4)])*r.uniform(.72,1.15),.018,.018)
    for _ in range(26):
        x,y=r.uniform(.15,T-.15),r.uniform(.55,T-.2);q=r.uniform(.080,.125);c=rgb((0xa8676a,0x8f5054,0xbd8a80,0x9c7060)[r.randint(4)])
        for k in range(3):
            R=q*(1-.30*k)
            for t in np.arange(5)*1.257+k*.6: s.disc(x+R*.55*math.cos(t),y+R*.55*math.sin(t),R*.62,c*(.78+.16*k)*r.uniform(.92,1.08),.020,.02)
        s.disc(x,y,q*.22,c*.55,-.01,.01)
    for y0 in(.95,2.1,3.2):
        P=[(x,y0+.05*math.sin(x*2*math.pi/T*2+y0*3)) for x in np.linspace(0,T,24)];s.line(P,.020,0xcfc4a8,.02,.95,.01);[s.line([(x-.045,y0+.05*math.sin(x*2*math.pi/T*2+y0*3)-.075),(x+.045,y0+.05*math.sin(x*2*math.pi/T*2+y0*3)+.075)],.018,0xcfc4a8,.02,.95,.01) for x in np.arange(.15,T,.30)]
    s.box(0,0,T,.16,0x2a221b,.02,.04);s.tone(1-.30*np.clip((.8-yy)/.8,0,1));s.dirt(.24,2.4,3,0x121a12,lo=.48,hi=.94);return s.finish(mean=mean,ao=.95)
def quilt(seed,mean):
    """조각보 바닥: 색 바랜 천 조각을 이어 붙였다. 조각마다 무늬가 다르고 솜이 도톰하게 솟았다"""
    s=Surf(0x5a4f49,seed);r=np.random.RandomState(seed);n=5;q=T/n;yy,xx=YX();pal=(0x7d6a62,0x8d7f6c,0x5f6a6d,0x8a5f5a,0x6b6176,0x757c66,0xa09480);last=None
    lay=r.randint(0,7,(n,n))
    for j in range(n):
        for i in range(n):
            c=rgb(pal[(lay[j,i]+i*2+j*3)%7]);x0,y0=i*q,j*q;s.box(x0+.008,y0+.008,x0+q-.008,y0+q-.008,c,.0,.01);k=(i*3+j*2+lay[j,i])%5;d=c*.72;l=np.minimum(1,c*1.28)
            if k==0: [s.line([(x0+.03,y0+t),(x0+q-.03,y0+t)],.030,d,0,.8) for t in np.arange(.09,q-.04,.105)]
            elif k==1: [s.disc(x0+.11+a*.165,y0+.11+b*.165,.032,l,.0,.006,.85) for a in range(5) for b in range(5)]
            elif k==2: [s.line([(x0+.02+t,y0+.02),(x0+.02+t,y0+q-.02)],.018,l,0,.7) for t in np.arange(.06,q-.04,.13)];[s.line([(x0+.02,y0+.02+t),(x0+q-.02,y0+.02+t)],.018,d,0,.7) for t in np.arange(.06,q-.04,.13)]
            elif k==3:
                for a in range(3):
                    for b in range(3): cx,cy=x0+.17+a*.28,y0+.17+b*.28;[s.disc(cx+.036*math.cos(t),cy+.036*math.sin(t),.026,l,0,.005,.85) for t in np.arange(5)*1.257];s.disc(cx,cy,.018,d,0,.004)
            u,v=(xx-x0)/q,(yy-y0)/q;M=((u>0)&(u<1)&(v>0)&(v<1));pf=np.where(M,np.sin(np.clip(u,0,1)*math.pi)*np.sin(np.clip(v,0,1)*math.pi),0)**.45;s.h+=.075*pf*M
    for k in range(n+1):
        p=k*q
        for a in(0,1):
            f=(lambda u,v:(u,v)) if a==0 else (lambda u,v:(v,u));[s.line([f(u,p-.055),f(u+.055,p-.055)],.014,0xd2c7ae,.004,.85) for u in np.arange(.03,T,.105)]
    s.tone(.86+.26*fbm(40,seed+2,4));s.dirt(.24,3,3,0x2c2320,lo=.5,hi=.95);return s.finish(mean=mean,ao=.85)
def tufted(seed,mean):
    """조각보 길 벽: 마름모로 누빈 도톰한 천 벽. 단추마다 주름이 모이고, 허리 높이에 레이스 띠"""
    s=Surf(0x7a5f60,seed,wall=True);yy,xx=YW();w,h=T/6,T/7;u,v=xx/w,yy/h;a=(u+v)%1;b=(u-v)%1;pf=(np.sin(a*math.pi)*np.sin(b*math.pi))**.5;s.h+=.13*pf;s.tone(.70+.42*pf);s.tone(.93+.12*fbm(70,seed,3))
    for j in range(8):
        for i in range(14):
            x,y=i*w/2,j*h/1+(0 if i%2==0 else h/2);s.disc(x,y,.045,0x9d8866,.03,.03);s.disc(x-.012,y+.012,.016,0xd4c39c,0,.008,.7)
    s.box(0,1.18,T,1.42,0xb3a78f,.03,.02);[s.disc(x,1.18,.075,0xb3a78f,.03,.02) for x in np.arange(.075,T,.15)];[s.disc(x,1.20,.024,0x6a5450,-.02,.008) for x in np.arange(.075,T,.15)];[s.disc(x,1.31,.030,0x6a5450,-.02,.008) for x in np.arange(0,T,.15)]
    s.box(0,0,T,.24,0x45302b,.05,.02);s.box(0,.24,T,.28,0x7a5b42,.06,.01);s.dirt(.24,2.4,3,0x2a1c1b,lo=.48,hi=.93);return s.finish(mean=mean,ao=.8)
def gardenbrick(seed,mean):
    """정원 벽돌길: 헤링본으로 깐 낡은 붉은 벽돌, 이음마다 이끼"""
    s=Surf(0x3b4431,seed);r=np.random.RandomState(seed);b=T/12;pal=(0x8f6555,0x82594b,0x9b7160,0x755247,0x8a6f60)
    for j in range(-3,15):
        for i in range(-3,15):
            m=(i-j)%4
            if m==0: R=(i*b,j*b,(i+2)*b,(j+1)*b)
            elif m==2+1: R=(i*b,(j-0)*b,(i+1)*b,(j+2)*b)
            else: continue
            s.box(R[0]+.014,R[1]+.014,R[2]-.014,R[3]-.014,rgb(pal[r.randint(5)])*r.uniform(.88,1.12),.030*r.uniform(.6,1.1),.022)
    s.tone(.86+.26*fbm(18,seed+1,5));n=fbm(9,seed+2,5);mixm(s,np.clip((n-.60)/.10,0,1)*.55,0x56663f)
    for _ in range(12): x,y=r.uniform(.1,T-.1),r.uniform(.1,T-.1);[s.disc(x+.05*math.cos(t),y+.04*math.sin(t),.034,0xa88a80,.004,.01,.9) for t in np.arange(3)*2.1+r.rand()*3]
    s.dirt(.22,3,3,0x23251b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.85)
def clapboard(seed,mean):
    """정원집 벽: 희게 칠한 비늘판. 칠이 들떠 갈라졌고 돌 굽 위로 덩굴이 오른다"""
    s=Surf(0xb4afa1,seed,wall=True);r=np.random.RandomState(seed);yy,xx=YW();h=(T-.42)/14;v=((yy-.42)/h)%1;M=yy>.42;s.h+=np.where(M,.05*(1-v),0);s.tone(np.where(M,1-.42*np.clip((v-.86)/.14,0,1)+.06*(1-v),1));s.tone(.92+.12*fbm(80,seed,3,(6,1)));j=np.floor((yy-.42)/h).astype(int)
    for k in range(14): x=(k*1.7+.6)%T;y=.42+k*h;s.box(x-.006,y,x+.006,y+h,0x67635a,-.012,.004)
    n=fbm(24,seed+3,5,(3,1));m=np.clip((n-.63)/.02,0,1)*M;mixm(s,m*.8,0x7d7466);s.h-=.008*m
    s.grid(T/7,.42,pal=(0x6c6a63,0x625f58,0x77746b),gap=.024,dh=.05,bevel=.04,y1=.42,var=.08)
    for x,l in((.7,2.6),(3.2,1.9)):
        P=wob(x,.2,1.5,l,.2,r,.45);s.line(P,.035,0x4b3b2b,.03,1,.02)
        for u,w in P*1:
            for _ in range(7): X,Y=u+r.normal(0,.12),w+r.normal(0,.10);q=r.uniform(.04,.07);a=r.uniform(-.6,.6)-1.57;s.add(s.mask([(X+q*c*math.cos(a)-q*d*math.sin(a),Y+q*c*math.sin(a)+q*d*math.cos(a)) for c,d in((1,0),(.3,.5),(-.6,.55),(-.4,0),(-.6,-.55),(.3,-.5))]),rgb((0x4c6440,0x3f5637,0x5e7549)[r.randint(3)])*r.uniform(.85,1.15),.03,.02)
    drips(s,((1.8,.09,3.6,2.4),(4.0,.07,3.4,2.0)),seed,0x6d6656,.32);s.dirt(.18,2.4,3,0x4a463b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
def schoolyard(seed,mean):
    """밤 운동장: 마사토 바닥. 빗자루로 쓴 결과 잔돌, 수많은 운동화 자국, 마른 물길"""
    s=Surf(0x8b7d68,seed);s.tone(.84+.26*fbm(200,seed,2));s.tone(.88+.24*fbm(6,seed+1,5));r=np.random.RandomState(seed);s.tone(.95+.10*fbm(60,seed+2,3,(10,1)));stones(s,900,.008,.022,(0xa79a85,0x75695a,0xb5a993,0x5f564b),seed+3,.006)
    for _ in range(26):
        x,y,a=r.uniform(.2,T-.2),r.uniform(.2,T-.2),r.uniform(0,6.28);f=lambda u,v:(x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a));s.add(s.mask([f(.13*math.cos(t)*(1),.052*math.sin(t)*(1.15 if math.cos(t)>0 else .85)) for t in np.linspace(0,6.28,18)[:-1]]),0x6f6251,-.010,.012,.55);[s.line([f(u,-.04),f(u,.04)],.010,0x5a4f42,-.002,.55) for u in(-.08,-.04,.03,.07,.10)]
    P=wob(.1,3.6,-.5,4.6,.25,r,.3);s.line(P,.10,0x74674f,-.015,.6,.04);s.dirt(.24,3,3,0x4b4234,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def blockfence(seed,mean):
    """운동장 담: 큰 시멘트 벽돌에 아래만 하늘빛 칠, 비바람에 벗겨졌고 윗단에 구멍 벽돌"""
    s=Surf(0x5c5f61,seed,wall=True);h=T/11;s.grid(T/5.5,h,pal=(0x8d9191,0x83888a,0x979b99),gap=.028,dh=.020,bevel=.02,off=.5,var=.06);yy,xx=YW();n=fbm(13,seed+1,5);m=np.clip((n-.36)/.05,0,1)*(yy<4*h)*(yy>.18);mixm(s,m*.70,0x6f93a6);m=np.clip((n-.40)/.05,0,1)*(yy>=4*h)*(yy<4*h+.11);mixm(s,m*.8,0xc6c4b6)
    for i in range(11):
        x=(i+.5)*T/11
        for y in(7.5*h,8.5*h): s.disc(x,y,.095,0x1b1d20,-.05,.03);s.disc(x+.01,y-.02,.075,0x111215,-.02,.02)
    s.box(0,10*h,T,T,0x9fa19b,.05,.02);s.box(0,0,T,.18,0x4a4c4c,.04,.02);drips(s,((.8,.11,3.9,2.6),(2.2,.09,3.9,2.0),(3.5,.14,3.9,3.0)),seed,0x35383a,.42);s.cracks(3,seed+4,.012,1.4,0x34373a);s.dirt(.24,2.4,3,0x24282b,lo=.48,hi=.93);return s.finish(mean=mean,ao=.75)
def pooltile(seed,mean):
    """물 빠진 수영장 바닥: 작은 물빛 네모 타일. 군데군데 떨어져 나갔고, 말라붙은 물때가 둥글게 남았다"""
    s=Surf(0x5e6e6e,seed);n=20;s.grid(T/n,T/n,pal=(0x7fb0b6,0x76a7b0,0x8abac0,0x6f9ea9),gap=.022,dh=.012,bevel=.012,var=.06);r=np.random.RandomState(seed);q=T/n
    for cx,cy,g in((3,4,11),(14,9,13),(7,16,8),(17,1,6)):
        for _ in range(g): i,j=cx+int(r.normal(0,1.1)),cy+int(r.normal(0,1.1));s.box(i*q+.006,j*q+.006,(i+1)*q-.006,(j+1)*q-.006,rgb(0x7d7c72)*r.uniform(.85,1.05),-.012,.008)
    for x,y,R in((1.5,2.9,.62),(3.4,3.5,.44),(2.9,.9,.5)):
        n_=fbm(9,seed+int(R*100),4);yy,xx=YX();d=np.hypot(xx-x,(yy-y)*1.2)+.30*(n_-.5);m=np.exp(-((d-R)/.030)**2)*.6+np.exp(-((d-R*.8)/.020)**2)*.35;mixm(s,m,0xc2cbc2);mixm(s,np.clip((R-d)/.2,0,1)*.16,0x3d5558)
    s.cracks(3,seed+4,.012,1.5,0x2c3a3c);s.dirt(.24,3,3,0x2c3b36,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def poolwall(seed,mean):
    """수영장 안벽: 흰 타일과 남빛 띠, 물이 차 있던 높이의 누런 선, 물넘이 홈"""
    s=Surf(0x6d7672,seed,wall=True);h=T/18;s.grid(T/9,h,pal=(0xb9c8c4,0xb0c0bd,0xc3d0cb),gap=.018,dh=.012,bevel=.012,var=.05);yy,xx=YW();b=lambda a,c:((yy>=a)&(yy<c)).astype(np.float32)
    s.grid(T/18,h,mask=b(9*h,11*h),pal=(0x2f5c7c,0x356688,0x29516f),gap=.018,dh=.012,bevel=.012,y0=9*h,y1=11*h,var=.07);s.box(0,12*h,T,12.7*h,0x1d2a2c,-.10,.03);s.box(0,12.7*h,T,13.2*h,0xcfd6cf,.05,.02);[s.box(x-.012,12*h,x+.012,12.7*h,0x7c8a86,.02,.01) for x in np.arange(.15,T,.30)]
    n=fbm(12,seed+2,4);w=8.3*h+.10*(n-.5);mixm(s,np.exp(-((yy-w)/.035)**2)*.75,0x9a8a5c);mixm(s,np.clip((w-yy)/2.0,0,1)*.26,0x46614f);r=np.random.RandomState(seed)
    for _ in range(12): i,j=r.randint(0,9),r.randint(1,8);x=i*T/9+(0);s.box(x+.01,j*h+.008,x+T/9-.01,(j+1)*h-.008,0x857f70,-.014,.006)
    s.box(0,0,T,.10,0x51686a,.03,.03);drips(s,((1.1,.12,12*h,2.2),(2.8,.09,12*h,1.8),(3.9,.11,12*h,2.4)),seed,0x4f6a58,.42);s.dirt(.20,2.4,3,0x29342f,lo=.5,hi=.94);return s.finish(mean=mean,ao=.6)
def sidewalk(seed,mean):
    """등굣길: 물결 모양으로 맞물린 보도블록, 붉은빛과 잿빛이 섞였다. 틈마다 새벽 이슬과 잡초"""
    s=Surf(0x2f3130,seed);r=np.random.RandomState(seed);w,h=T/8,T/16;pal=(0x8a7f7c,0x7d7a7a,0x967a72,0x86827f,0x8d6f68)
    for j in range(-1,17):
        for i in range(-1,9):
            x,y=i*w+(w/2 if j%2 else 0),j*h;a=.020;P=[(x+.010,y+.010),(x+w*.25,y+.010+a),(x+w*.5,y+.010),(x+w*.75,y+.010+a),(x+w-.010,y+.010),(x+w-.010-a,y+h/2),(x+w-.010,y+h-.010),(x+w*.75,y+h-.010+a),(x+w*.5,y+h-.010),(x+w*.25,y+h-.010+a),(x+.010,y+h-.010),(x+.010-a,y+h/2)];s.add(s.mask(P),rgb(pal[r.randint(5)])*r.uniform(.90,1.10),.026*r.uniform(.6,1.1),.018)
    s.tone(.86+.24*fbm(24,seed+1,5));s.tone(.92+.16*fbm(5,seed+2,4))
    for _ in range(34):
        x,y=r.uniform(.05,T-.05),r.randint(0,16)*h
        for k in range(6): a=-1.57+r.uniform(-.9,.9);l=r.uniform(.04,.09);s.line([(x+r.uniform(-.05,.05),y),(x+l*math.cos(a),y+l*math.sin(a))],.012,rgb((0x5e7a4a,0x4d6640)[r.randint(2)]),.01,.95)
    for _ in range(7): s.disc(r.uniform(.2,T-.2),r.uniform(.2,T-.2),r.uniform(.03,.05),0x3c3d3e,.0,.01,.7)
    s.dirt(.22,3,3,0x25282a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
def schoolrail(seed,mean):
    """학교 바깥 담: 붉은 벽돌 기둥 사이 흰 콘크리트 판, 덮개돌. 판에는 벗겨진 아이들 그림(꽃과 해)이 남았다"""
    s=Surf(0xaaa798,seed,wall=True);s.tone(.90+.16*fbm(10,seed,5));w=T/2
    for x,y,q,c in((1.15,1.35,.24,0xb89a4a),(3.4,1.5,.17,0xa8685c),(3.05,1.05,.13,0x6f8a96),(3.75,1.0,.14,0xb89a4a)):
        [s.line([(x+q*1.2*math.cos(t),y+q*1.2*math.sin(t)),(x+q*1.75*math.cos(t),y+q*1.75*math.sin(t))],.035,c,0,.62) for t in np.arange(8)*.785];s.disc(x,y,q,c,0,.02,.62)
    [s.line([(x,.42),(x+.02,y-.16)],.034,0x6f8559,0,.6) for x,y in((3.4,1.45),(3.05,1.0),(3.75,.95))]
    n=fbm(18,seed+3,5);yy,xx=YW();mixm(s,np.clip((n-.55)/.05,0,1)*.55*(yy<2.6),0x9b978a)
    for x in(0,w,T): s.box(x-.33,0,x+.33,2.78,0x3b2a25,.05,.02);r=np.random.RandomState(seed);[s.box(x-.33+(k+(.5 if j%2 else 0))*.22+.008-.11*(0),j*.125+.008,x-.33+(k+1+(.5 if j%2 else 0))*.22-.008,(j+1)*.125-.008,rgb((0x8a5646,0x7c4b3e,0x955f4d)[r.randint(3)])*r.uniform(.9,1.1),.014,.008) for j in range(22) for k in range(-1,3) if x-.33<=x-.33+(k+(.5 if j%2 else 0))*.22+.05 and x-.33+(k+1+(.5 if j%2 else 0))*.22<=x+.34]
    s.box(0,2.78,T,2.98,0xb9b5a6,.09,.03);s.box(0,2.98,T,T,0x33373b,-.02,.02);s.box(0,0,T,.24,0x6d6b63,.06,.02);drips(s,((.9,.09,2.7,1.8),(2.9,.08,2.7,1.5),(3.9,.07,2.7,1.9)),seed,0x5b584d,.36);s.dirt(.2,2.4,3,0x3a392f,lo=.5,hi=.94);return s.finish(mean=mean,ao=.7)
LOOKS={'xc_rootpit':lambda:(E(rootpit(1101,92)),pitwall(1102,84)),'xc_undercroft':lambda:(E(undercroft(1111,112)),undercroftwall(1112,122)),'xc_tealawn':lambda:(E(tealawn(1121,98)),rosewall(1122,88)),'xc_quilt':lambda:(E(quilt(1131,112)),tufted(1132,100)),
 'xc_gardenbrick':lambda:(E(gardenbrick(1141,102)),clapboard(1142,142)),'xc_schoolyard':lambda:(E(schoolyard(1151,112)),blockfence(1152,112)),'xc_pooltile':lambda:(E(pooltile(1161,122)),poolwall(1162,132)),'xc_sidewalk':lambda:(E(sidewalk(1171,108)),schoolrail(1172,126))}
if __name__=='__main__':
    import multiprocessing as mp
    want=sys.argv[1:] or list(LOOKS)
    POP={k:(1.3,1.35) for k in LOOKS}|{'xc_pooltile':(1.45,1.4),'xc_rootpit':(1.25,1.3),'xc_schoolyard':(1.15,1.4),'xc_quilt':(1.7,1.4)}
    def job(k):
        from PIL import Image,ImageEnhance as IE
        try:
            look(k,*LOOKS[k]());f=f'/tmp/w/bl/tiles/{k}.webp';im=Image.open(f).convert('RGB');a,b=POP[k];w,h=im.size;im.paste(IE.Color(im.crop((0,0,w//2,h))).enhance(a),(0,0));im.paste(IE.Color(im.crop((w//2,0,w,h))).enhance(b),(w//2,0));im.save(f,quality=90,method=6);print(k,'ok',flush=True)
        except Exception as e: import traceback;traceback.print_exc()
    with mp.get_context('fork').Pool(2) as p: p.map(job,want,1)
