# R-04 구역 바닥·벽
from l_re import *
def lacquerrail(seed,mean):
    """붉은 다리 난간: 옻칠 벗겨진 붉은 널벽, 굵은 가로대 셋, 놋 못과 이음 기둥. 아래는 물때"""
    s=Surf(0x5c2a24,seed,wall=True);n=15;w=T/n
    for i in range(n): c=rgb((0x7e2f28,0x742a24,0x88372e)[int(s.rs.randint(3))])*(1+s.rs.uniform(-.05,.05));s.add(s.mask(s.rect(i*w+.014,.0,(i+1)*w-.014,T)),c,.012,.02)
    s.tone(.93+.13*fbm(9,seed+2,4,(1,8)));k=np.clip((fbm(13,seed+5,5,(1,3))-.63)/.06,0,1);s.c=s.c*(1-k[...,None]*.75)+rgb(0x5d463a)*k[...,None]*.75;s.h-=k*.004        # 옻이 벗겨진 자리의 나뭇결
    for y0,y1 in((.0,.20),(1.30,1.52),(2.62,2.84)): s.box(0,y0,T,y1,0x5f2620,.045,.04)
    for i in range(3):
        x=i*T/3+T/6;s.box(x-.13,0,x+.13,T,0x66271f,.060,.05)
        for y in(1.41,2.73): s.disc(x,y,.070,0xa98b52,.024,.03);s.disc(x,y,.036,0xc9ab6c,.010,.02)
    s.dirt(.34,2.4,3,0x2c211d,lo=.50,hi=.95);yy=np.mgrid[0:S,0:S].astype(np.float32)[0]/U;s.tone(1-.16*np.clip((fbm(3,seed+4,4,(1,5))-.5)/.4,0,1));return s.finish(mean=mean,ao=.8,sat=.92)
def blackwater_floor(seed,mean):
    """검은 얕은 물: 멀리서 번져 온 동그란 물결이 군데군데 끊겨 보이고, 하늘빛이 옅게 어린다"""
    s=Surf(0x2c3539,seed);rs=s.rs;yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/U;br=fbm(6,seed+3,3);ss=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
    for cx,cy,R in((.9,1.1,.95),(3.2,.7,.62),(2.5,2.9,1.10),(.6,3.6,.60),(4.0,3.5,.55)):
        dx=np.abs(xx-cx);dy=np.abs(yy-cy);dx=np.minimum(dx,T-dx);dy=np.minimum(dy,T-dy);d=np.hypot(dx,dy)
        for k,(q,a) in enumerate(((1.0,.20),(.72,.26),(.46,.30))):
            w=.030-.004*k;r=np.exp(-((d-R*q)/w)**2)*ss((br-.40)/.22);dk=np.exp(-((d-R*q+w*1.9)/w)**2)*ss((br-.40)/.22);s.c=s.c*(1-r[...,None]*a)+rgb(0x9fb0b8)*r[...,None]*a;s.c=s.c*(1-dk[...,None]*a*.9)
    g=fbm(3,seed+8,3);s.tone(.95+.10*ss((g-.35)/.4));return s.finish(mean=mean,ao=.0,edge=.0,hi=.2)
def stageflat(seed,mean):
    """무대 그림판 벽: 늪의 마른 갈대와 물안개를 그린 광목, 나무 틀과 버팀대, 이어 붙인 솔기"""
    s=Surf(0xb9b092,seed,wall=True);q=T/2;yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/U;Y=yy;rs=s.rs
    k=np.clip((Y-.9)/1.6,0,1);s.c=s.c*(1-k[...,None])+rgb(0x6f9490)*k[...,None]                                   # 붓으로 칠한 하늘: 아래는 누런 물안개, 위는 청록
    for a,b,c,al in((1.42,.16,0x7d9a90,.75),(1.16,.12,0x5f8078,.85)): m=np.clip((a+b*np.sin(xx*2*np.pi/T*2+a*9)+.05*np.sin(xx*2*np.pi/T*5+a)-Y)/.02,0,1)*np.clip((Y-.55)/.25,0,1)*al;s.c=s.c*(1-m[...,None])+rgb(c)*m[...,None]      # 먼 숲 두 겹
    s.tone(.95+.08*fbm(26,seed+1,3,(5,1)))
    for L,(col,h,n,a) in enumerate(((0x4f6a5c,2.05,22,.80),(0x36503f,1.60,18,.90),(0x233529,1.15,14,.95))):   # 세 겹 갈대: 뒤는 옅고 앞은 짙다
        for i in range(n):
            x=rs.uniform(0,T);hh=h*rs.uniform(.75,1.35);b=rs.uniform(-.22,.22);w=.034+.012*L
            for dx in(-T,0,T): s.line([(x+dx,0),(x+dx+b*.3,hh*.5),(x+dx+b,hh)],w,col,0,a)
            if i%3==0:
                for dx in(-T,0,T): s.line([(x+dx+b,hh-.02),(x+dx+b*1.1,hh+.17)],w*2.6,rgb(col)*.82,0,a)
    for i in range(2):
        x=i*q;s.box(x-.001,0,x+.13,T,0x96683f,.045,.03);s.box(x+q-.13,0,x+q,T,0x8b6039,.045,.03)
    s.box(0,0,T,.18,0x7d5533,.05,.03);s.box(0,2.60,T,2.80,0x96683f,.05,.03);s.dirt(.14,2.6,3,0x4a4636,lo=.5,hi=.95);return s.finish(mean=mean,ao=.75)
def cobbles(seed,pal,mean,n=96,base=0x56524a,gap=.040):
    """막돌 포장: 크기가 다른 둥근 돌을 빈틈없이 박고 틈은 젖은 진흙. 이어 붙도록 감아서 나눈다"""
    from scipy.spatial import cKDTree
    s=Surf(base,seed);rs=s.rs;m=S//2;yy,xx=np.mgrid[0:m,0:m].astype(np.float32);G=np.stack([xx,yy],-1).reshape(-1,2)*(T/m);P=rs.uniform(0,T,(n,2))
    for _ in range(5):
        _,i=cKDTree(P,boxsize=T).query(G);D=(G-P[i]+T/2)%T-T/2;c=np.bincount(i,minlength=n)+1e-6;P=(P+np.stack([np.bincount(i,D[:,k],n)/c for k in(0,1)],-1)*.8)%T
    G2=(G+np.stack([fbm(9,seed+k,3,n=m).ravel()-.5 for k in(1,2)],-1)*.10)%T;d,i=cKDTree(P,boxsize=T).query(G2,k=2);e=(d[:,1]-d[:,0])/2;up=lambda a:cv2.resize(a.reshape(m,m).astype(np.float32),(S,S),interpolation=cv2.INTER_LINEAR)
    E=up(e);col=np.array([rgb(int(rs.choice(pal)))*(1+rs.uniform(-.07,.07)) for _ in range(n)],np.float32)[i[:,0]];col=np.stack([up(col[:,k]) for k in range(3)],-1);a=np.clip((E-gap)/.014,0,1);dome=np.clip((E-gap)/.12,0,1);s.c=s.c*(1-a[...,None])+col*a[...,None];s.h=s.h+.030*np.sqrt(np.maximum(dome,0));s.tone(.97+.06*fbm(30,seed+6,3));return s.finish(mean=mean,ao=.55)
def mossywall(seed,mean):
    """마을의 낮은 돌담: 막돌을 쌓고 틈마다 이끼"""
    return block(seed,(0x8d8a80,0x7f7c74,0x99958a,0x86806f),mean,.46,(.5,1.0),.060,0x4a473f,moss=0x53603f,cap=None,crack=0,drip=.14,top=.3)
def lessonwall(seed,mean):
    """옛 저택의 수업 방: 짙은 나무 허리판 위 초록 줄무늬 벽지"""
    return panel(seed,mean,0x5a4130,0x3e2b20,(0x5f6f5c,0x52624f),1.42,4,rail=0x6d5038)
def gallerywall(seed,mean):
    """매달린 것들의 긴 복도: 검붉은 벽, 그림걸이대와 걸레받이, 떼어 낸 액자의 네모 자국"""
    s=Surf(0x6e3532,seed,wall=True);s.tone(.95+.09*fbm(34,seed+1,3));s.tone(.95+.08*fbm(4,seed+2,4,(1,3)))
    for x0,y0,x1,y1 in((.46,1.02,1.28,2.10),(2.02,1.20,2.62,2.02),(3.30,.96,4.08,2.06)): s.box(x0,y0,x1,y1,0x824642,0,0,.55);s.disc((x0+x1)/2,y1+.10,.022,0x9a8a68,.012,.01)
    s.box(0,0,T,.30,0x4a2c24,.045,.03);s.box(0,.28,T,.34,0x8a6a48,.050,.02);s.box(0,2.56,T,2.70,0x5a382a,.045,.03);s.box(0,2.66,T,2.71,0x9a7a50,.050,.02);s.dirt(.24,2.4,3,0x33201c,lo=.5,hi=.95);s.tone(1-.12*np.clip((fbm(3,seed+4,4,(1,5))-.5)/.4,0,1));return s.finish(mean=mean,ao=.6)
def pagefloor(seed,mean):
    """책장 바닥: 커다란 종이 판, 옅은 글줄 뭉치, 판마다 접힌 이음. 글줄은 멀리서 고른 잿빛으로 읽힌다"""
    s=Surf(0x8f8672,seed);q=T/2;rs=s.rs
    for j in range(2):
        for i in range(2): s.add(s.mask(s.rect(i*q+.022,j*q+.022,(i+1)*q-.022,(j+1)*q-.022)),rgb((0xcfc6ae,0xc8bfa7)[(i+j)%2])*(1+rs.uniform(-.02,.02)),.006,.03)
    for j in range(2):
        for i in range(2):
            x0,y0=i*q+.24,j*q+.24;w=q-.48
            for c in range(2):
                X=x0+c*(w/2+.05);W=w/2-.05;k=0
                while k<6:
                    y=y0+k*.305;L=W*(rs.uniform(.35,.7) if rs.rand()<.18 else 1);x=X
                    while x<X+L-.03: l=min(rs.uniform(.16,.42),X+L-x);s.add(s.mask(s.rect(x,y,x+l,y+.125)),rgb(0x5d5444),0,.014,.62);x+=l+.075
                    k+=1
    s.tone(.96+.07*fbm(40,seed+1,3));s.c=np.stack([blur(s.c[...,i],.010) for i in range(3)],-1);return s.finish(mean=mean,ao=.45,edge=.3)
def pageedge(seed,mean):
    """쌓아 올린 종이 단면 벽: 두꺼운 책 여러 권의 배. 층마다 색이 조금 다르고 갈피끈이 삐져나온다"""
    s=Surf(0xb3a88e,seed,wall=True);rs=s.rs;y=0.;P=(0xc6bb9f,0xb8ad93,0xcfc5ab,0xada38b)
    while y<T:
        h=rs.uniform(.36,.62);s.box(0,y+.055,T,min(T,y+h),int(rs.choice(P)),.012,.02);s.box(0,y,T,y+.060,(0x5c3a34,0x3f4a55,0x54503c,0x4a3a4e)[rs.randint(4)],.045,.02);y+=h
    g=fbm(3,seed+2,3,(1,1));yy=np.mgrid[0:S,0:S].astype(np.float32)[0]/U;ln=.5+.5*np.sin(yy*2*np.pi*(60/T)+2.2*g);s.tone(.93+.10*ln);s.tone(.94+.11*fbm(30,seed+5,3,(9,1)))
    for x,y in((.8,1.4),(2.6,.9),(3.7,2.2)): s.line([(x,y),(x+.03,y-.22),(x-.02,y-.44)],.035,0x7c2f2b,.02)
    s.dirt(.20,2.6,3,0x5a4c3a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def cathedral(seed,mean):
    """검은 대성당 벽: 큰 마름돌, 반기둥 둘, 뾰족한 벽감"""
    s=Surf(0x57545a,seed,wall=True);rs=s.rs;h=.56
    for j in range(9):
        x=-(.55 if j%2 else 0)
        while x<T: w=T/4;s.add(s.mask(s.rect(x+.018,j*h+.018,x+w-.018,(j+1)*h-.018)),rgb((0x716d73,0x68646b,0x79757a)[int(rs.randint(3))])*(1+rs.uniform(-.05,.05)),.016,.03);x+=w
    for x in(T/4,3*T/4):
        n=9;a=np.linspace(0,np.pi,n);arc=[(x-.46+.92*(1-t)**1,.0) for t in(1,0)];L=[(x-.46,.42),(x-.46,1.62),(x-.36,1.98),(x-.18,2.26),(x,2.46),(x+.18,2.26),(x+.36,1.98),(x+.46,1.62),(x+.46,.42)]
        s.add(s.mask(L),rgb(0x3c393f),-.05,.06);s.line(L+[L[0]],.060,0x86818a,.03)
    for x in(0,T/2,T):
        s.box(x-.19,0,x+.19,T,0x7b777e,.075,.08);s.box(x-.27,0,x+.27,.30,0x6a666d,.090,.05);s.box(x-.26,2.55,x+.26,2.78,0x837f86,.095,.05)
    s.box(0,0,T,.16,0x57535a,.05,.03);s.tone(.95+.09*fbm(20,seed+1,4));s.dirt(.24,2.4,3,0x2b272b,lo=.5,hi=.95);s.tone(1-.14*np.clip((fbm(3,seed+4,4,(1,5))-.5)/.4,0,1));return s.finish(mean=mean,ao=.8)
LOOKS={
 # R-04-1 붉은 다리: 물에 젖은 검붉은 널 / 붉은 옻칠 난간벽
 'redbridge':lambda:(even(calm(boards,211,(0x7d4a40,0x74433a,0x86534a),92,.5625,0x44271f,ends=(2.6,4.4))),lacquerrail(212,150)),
 # R-04-2 문의 늪: 검은 얕은 물 / 늪을 그린 무대 그림판
 'swampdoor':lambda:(even(blackwater_floor(221,94)),stageflat(222,156)),
 # R-04-3 기우는 집들: 진흙 섞인 자갈길 / 이끼 낀 막돌 담
 'leanvillage':lambda:(even(cobbles(231,(0x77736a,0x6e6a61,0x7d786d,0x716a5c),86)),mossywall(232,150)),
 # R-04-4 교주의 수업: 오래된 좁은 널마루 / 초록 줄무늬 벽지
 'lessonroom':lambda:(even(calm(boards,241,(0x6b5341,0x634c3b,0x745b47),88,.28125,0x3b2c22)),lessonwall(242,142)),
 # R-04-5 매달린 것들: 닳은 두 색 장판 / 검붉은 그림 벽
 'hangcorridor':lambda:(even(calm(checker,251,0x5d6b60,0x8f8b78,90,4,.05,crack=0)),gallerywall(252,136)),
 # R-04-6 결말을 먹는 도시: 펼친 책장 / 책 단면
 'popupstreet':lambda:(even(pagefloor(261,100)),pageedge(262,168)),
 # R-04-7 발록의 제단: 검은 돌판 / 대성당 벽
 'balrogcath':lambda:(even(calm(marble,271,(0x66636a,0x5b585f),84,2,0x3d3a40,.10,gap=.05)),cathedral(272,142)),
}
if __name__=='__main__':
    import multiprocessing as mp,time
    want=sys.argv[1:] or list(LOOKS)
    def job(k): t=time.time();look(k,*LOOKS[k]());print(k,round(time.time()-t,1),flush=True)
    for k in want: p=mp.Process(target=job,args=(k,));p.start();p.join()
    sheet(want,'/tmp/w/out/tkrd.jpg',cols=3,w=700,h=400)
