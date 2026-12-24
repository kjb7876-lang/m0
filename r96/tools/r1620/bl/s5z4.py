# S-05 장 조형물 넷째 묶음: 불탄 거리(6)
from s5z3 import *
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
def one(n,f,rot=-45,s=1,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot,s),dict(kw))
ASH=lambda n='as6',c=(.21,.205,.20):mat(n,color=c,rough=.98,noise=.35,nscale=10,grime=.35)
BBR=lambda n='bb6',c=(.135,.082,.066):PAINT(n,c,rough=.95,noise=.6,nscale=8,grime=.9,edge=.35)
def ashheap(at,rx,ry,h,seed=0): return snow(at,rx,ry,h,seed,ASH())
def news_(at,w=.34,rot=0,curl=.03,seed=0):
    """불타지 않은 호외 한 장: 모서리만 말렸다"""
    x,y,z=at;a=math.radians(rot);c,s=math.cos(a),math.sin(a);h=w*1.34
    return uvgrid(lambda u,v:(x+(u-.5)*w*c-(.5-v)*h*s,y+(u-.5)*w*s+(.5-v)*h*c,z+.006+curl*((2*u-1)**2*.6+max(0,v-.6)*1.2+.25*math.sin(u*5+seed))),14,14,'s5news',.16,.9)
def brickface(W,H,top,m,k=.5,y0=-.18,d=.30,holes=(),seed=1):
    """위가 허물어진 벽돌 벽 한 장: 계단처럼 떨어져 나간 윗선, 벽돌 줄눈"""
    r=np.random.RandomState(seed);bh=.135;bw=.34;n=int(H/bh);mo=PAINT('gm7',(.060,.054,.050),rough=.98);box(W-.04,d-.05,min(top(x) for x in np.linspace(-W/2+.1,W/2-.1,15))-.05,(0,y0,0),mo,.004)
    for j in range(n):
        z=j*bh;x=-W/2-(.5*bw if j%2 else 0)
        while x<W/2-.02:
            a,b=max(-W/2,x+.010),min(W/2,x+bw-.010);xc=(a+b)/2
            if b-a>.06 and z+bh*.8<top(xc) and not any(q[0]<xc<q[1] and q[2]<z+bh/2<q[3] for q in holes): box(b-a,d+r.uniform(-.012,.012),bh-.016,(xc,y0,z+.008),m[r.randint(len(m))],.010)
            x+=bw
def ruinshop(k=0):
    """타고 남은 상점: 앞 벽돌만 서 있고 진열창은 뻥 뚫렸다. 안쪽은 숯이 된 기둥과 내려앉은 서까래"""
    W=3.1;m=[BBR('bb6'),BBR('bb7',(.105,.066,.056)),BBR('bb8',(.165,.100,.078)),BBR('bb9',(.060,.050,.048))];f=((2.7,1.0,.6),(3.1,1.4,2.2),(2.3,1.2,4.1))[k];top=lambda x:f[0]+.42*math.sin(x*f[1]*1.6+f[2])+.22*math.sin(x*4.3+k*2)-.35*max(0,abs(x)-1.1)
    holes=((-1.25,.35,.55,1.90),(.62,1.24,.0,1.96)) if k!=2 else ((-1.30,-.45,.55,1.80),(.30,1.10,.0,1.90));brickface(W,3.6,top,m,seed=3+k,holes=holes);c=CHR();dk=RUBR('ik5',(.010,.009,.009));box(W-.3,.02,1.95,(0,-.36,.02),dk,.0)
    for a,b,z,q in holes: box(b-a+.24,.36,.13,((a+b)/2,-.18,q-.02),c,.012);(box(b-a+.20,.40,.09,((a+b)/2,-.16,z-.05),PAINT('st6',(.16,.155,.15),rough=.95,noise=.4),.012) if z>0 else None)
    r=np.random.RandomState(6+k)
    for x in(-1.30,-.05,1.18): tube([(x,-.66,0),(x+.03,-.66,r.uniform(2.1,2.9))],.075,c,9,8,r_end=.045)
    [charlog([(x,-1.0,.10),(x+dx,-.45,z)],.06,q,glow=q==0) for q,(x,dx,z) in enumerate(((-1.1,1.0,1.5),(.2,.8,1.15),(1.05,-.7,1.3)))]
    if k<2:
        with group() as q: box(2.3,.10,.50,(0,0,0),CHR('sg5',(.050,.036,.032)),.012);plate(2.1,.38,(0,.054,.06),'s5sign%d'%(0 if k==0 else 3),.0)
        tilt(q.objs,'Y',(13,-9)[k]);move(q.objs,((-.35,.25)[k],.08,2.05))
    ashheap((-.5,.16,-.01),.95,.30,.24,3+k);ashheap((.9,.12,-.01),.55,.24,.17,6+k);rub((.35,.34),.42,12,m[3],20+k);rub((-1.0,.38),.32,8,m[0],30+k);[solid(ell((x,y,.05),(.05,.04,.025)),(x-.09,y-.09,.0),(x+.09,y+.09,.12),.012,EMB(1.3),'e',1) for x,y in((-.62,.40),(.62,.42))]
def brickstand(k=0):
    """거리 한가운데 홀로 선 벽: 0 창틀만 남은 모서리 1 굴뚝"""
    m=[BBR('bb6'),BBR('bb7',(.105,.066,.056)),BBR('bb8',(.165,.100,.078)),BBR('bb9',(.060,.050,.048))]
    if k==0:
        top=lambda x:1.75+.55*math.sin(x*1.9+.4)+.20*math.sin(x*6);brickface(1.9,2.6,top,m,seed=9,holes=((-.42,.32,.80,1.72),),y0=0)
        box(.90,.36,.11,(-.05,0,.72),PAINT('st6',(.16,.155,.15),rough=.95,noise=.4),.012);box(.90,.34,.10,(-.05,0,1.70),CHR(),.012);[box(.035,.05,.92,(x,0,.80),CHR(),.004) for x in(-.05,)];box(.74,.05,.035,(-.05,0,1.24),CHR(),.004);ashheap((-.2,.26,-.01),.80,.30,.22,4);rub((.45,.38),.45,14,m[0],5);rub((-.55,.40),.35,9,m[3],6)
    else:
        for j in range(21):
            z=j*.135;w=.62-.05*(j>7)-.05*(j>14)
            for s in(0,1): [box(w/2-.012,w-.01,.119,(q*w/4,0,z),m[(j*3+q+2)%4],.010) if s==0 else None for q in(-1,1)]
        box(.60,.60,.10,(0,0,21*.135-.01),m[3],.012);cyl(.15,.02,(0,0,21*.135+.085),RUBR(),18);box(.34,.05,.30,(0,.300,.18),RUBR(),.004);box(.42,.07,.07,(0,.305,.49),PAINT('st6',(.16,.155,.15),rough=.95,noise=.4),.01);ashheap((0,.34,-.01),.55,.26,.18,7);rub((-.25,.42),.36,10,m[0],7)
def extras(k=0):
    """호외 뭉치: 재 속에서 이것만 타지 않았다. 0 끈이 풀린 다발 1 흩어져 쌓인 낱장"""
    p=PAP('np5',(.46,.43,.37));r=np.random.RandomState(3+k)
    if k==0:
        [box(.40+r.uniform(-.01,.01),.53+r.uniform(-.01,.01),.030,(r.uniform(-.012,.012),r.uniform(-.012,.012),.031*q),PAP(('np5','np6')[q%2],((.46,.43,.37),(.36,.33,.28))[q%2]),.003,rot=r.uniform(-3,3)) for q in range(12)];news_((0,0,.374),.40,2,.012);news_((.34,.16,.02),.38,28,.03,2);tube([(-.21,.05,.0),(-.215,.05,.36),(-.05,.07,.40)],.008,mat('rp5',color=(.30,.23,.14),rough=.95),6);tube([(.21,-.05,.0),(.215,-.05,.36),(.30,-.02,.30),(.36,-.10,.02)],.008,mat('rp5',color=(.30,.23,.14),rough=.95),6,8)
    else:
        for q in range(9): a=q*2.4;R=.09+.045*q;news_((R*math.cos(a),R*.8*math.sin(a),.012*(9-q)),.40,r.uniform(0,360),.045,q)
def recorddesk():
    """잿더미 위에 홀로 멀쩡한 책상: 감시 기록과, 교주의 인장만 도려낸 약속 증서"""
    w=OAK('ok6',(.17,.105,.065));W=2.0;box(W,.96,.07,(0,0,.74),w,.012);[box(.50,.84,.70,(s*.68,0,.04),OAK(),.012) for s in(-1,1)];[(box(.42,.022,.17,(s*.68,-.425,.12+.21*i),w,.008),box(.42,.022,.17,(s*.68,.425,.12+.21*i),w,.008)) for s in(-1,1) for i in range(3)];z=.815;r=np.random.RandomState(2)
    for x,n in((-.66,9),(-.30,6)): [box(.30,.40,.026,(x+r.uniform(-.015,.015),.04+r.uniform(-.015,.015),z+.027*q),PAP(('pp5','pp6')[q%2],((.50,.45,.35),(.40,.35,.26))[q%2]),.003,rot=r.uniform(-4,4)) for q in range(n)];flat_(.28,.37,(x,.04,z+.027*n),'s5report' if n==6 else 's5label',3)
    flat_(.42,.57,(.30,.02,z),'s5seal',-6);flat_(.30,.40,(.72,.06,z),'s5news',9);b=BRS();cyl(.045,.055,(.60,-.34,z),mat('iw5',color=(.05,.06,.09),rough=.1,edge=.7),16)
    k=STEEL('kn5',(.50,.52,.54));prism([(-.17,-.012),(.10,-.014),(.20,.0),(.10,.014),(-.17,.012)],.006,(.40,-.27,z+.006),k,.001,rot=24);tube([(.24,-.34,z+.012),(.12,-.395,z+.012)],.014,DWD(),8)
def charlamp():
    """열에 휘어 고개를 떨군 가로등"""
    i=IRN('li6',(.045,.042,.042));lathe([(.0,0),(.20,0),(.20,.05),(.15,.08),(.13,.30),(.085,.36),(.060,.50),(.0,.50)],(0,0,0),i,24);tube([(0,0,.42),(.02,0,1.2),(.06,0,1.85),(.24,.02,2.30),(.55,.04,2.38),(.76,.05,2.10)],.045,i,12,14,r_end=.034)
    with group() as g: lathe([(.0,0),(.05,0),(.10,.06),(.115,.08),(.0,.08)],(0,0,0),i,20);[tube([(.108*math.cos(a),.108*math.sin(a),.08),(.158*math.cos(a),.158*math.sin(a),.40)],.011,i,6) for a in np.arange(6)*math.pi/3];lathe([(.185,.0),(.175,.03),(.08,.13),(.03,.16),(.018,.24),(.0,.25)],(0,0,.40),i,24)
    tilt(g.objs,'Y',158);move(g.objs,(.77,.05,2.13));ashheap((0,0,-.01),.42,.34,.12,4)
def gateruin():
    """불탄 관사 정문: 기둥 하나는 허리에서 꺾였고 쇠살문은 벌겋게 늘어졌다"""
    m=[BBR('bb6'),BBR('bb7',(.105,.066,.056)),BBR('bb8',(.165,.100,.078)),BBR('bb9',(.060,.050,.048))];s_=PAINT('st6',(.16,.155,.15),rough=.95,noise=.4);i=RST()
    box(2.10,.44,.075,(0,0,0),s_,.015)
    for s,n in((-1,15),(1,8)):
        X=s*1.22;box(.66,.60,.16,(X,0,0),s_,.02)
        for j in range(n): z=.14+j*.135;r=np.random.RandomState(j+int(X*9)+30);[box(.268,.50,.119,(X+q*.14,0,z),m[(j*3+q+2)%4],.010) for q in(-1,1) if not(j==n-1 and q==s)]
        if s<0: box(.68,.62,.12,(X,0,.14+n*.135),s_,.02);solid(ell((X,0,.14+n*.135+.22),(.125,.125,.13)),(X-.16,-.16,.14+n*.135+.08),(X+.16,.16,.14+n*.135+.38),.014,GLS('ob6',(.09,.09,.10)),'orb',2)
    with group() as q: [tube([(.06+.115*k,0,.08),(.06+.115*k+.03*k*.3,.02*k,.9),(.06+.115*k+.05*k,.035*k,1.62-.05*k)],.012,i,7,7) for k in range(8)];[tube([(.03,0,z),(.50,.05,z-.03),(1.0,.15,z-.16)],.016,i,7,7) for z in(.16,.92,1.52)]
    move(q.objs,(-.94,.05,0),-10);rub((1.0,.45),.55,16,m[0],4);rub((1.45,.30),.40,10,m[3],5);ashheap((.9,.38,-.01),.70,.36,.20,6);ashheap((-1.1,.36,-.01),.50,.22,.12,7)
def ashpile(k=0):
    """재 더미와 숯 토막"""
    ashheap((0,0,-.01),.90,.62,.30,2+k);ashheap((.50,.22,-.01),.52,.40,.20,5+k);[charlog(P,(.062,.052,.045)[q],q+k*3,glow=1) for q,P in enumerate((((-.62,.10,.17),(.34,.24,.40)),((-.20,.42,.16),(.24,-.30,.44)),((.02,.10,.36),(.70,.02,.24))))]
    if k: news_((-.34,-.16,.27),.40,24,.05,3)
def lastglass():
    """얼음이 다 녹아 식은 술잔 하나: 숯이 된 탁자 위에 그것만 온전하다"""
    c=mat('ch9',color=(.030,.028,.028),rough=.9,noise=.5,nscale=9,edge=.35);i=RST();cyl(.42,.035,(0,0,.70),PAINT('mt9',(.13,.125,.12),rough=.8,noise=.6,nscale=4),40);hoop(.42,.717,.013,i);cyl(.034,.64,(0,0,.06),c,14)
    for a in(.5,.5+2.094,.5+4.189): tube([(0,0,.16),(.16*math.cos(a),.16*math.sin(a),.12),(.30*math.cos(a),.30*math.sin(a),.022)],.026,c,9,7)
    ashheap((.02,.0,.728),.36,.33,.030,9);tumbler(.04,.02,.755,(.10,.070,.050),0,1,1.7)
one('s5_lastglass',lastglass)
[both('s5_ruinshop%d'%k,lambda k=k:ruinshop(k)) for k in range(3)];both('s5_brickstand0',lambda:brickstand(0));one('s5_brickstand1',lambda:brickstand(1),0);[one('s5_extra%d'%k,lambda k=k:extras(k),(-25,0)[k]) for k in range(2)];both('s5_recorddesk',recorddesk);one('s5_charlamp',charlamp,-10);both('s5_gateruin',gateruin);[one('s5_ashpile%d'%k,lambda k=k:ashpile(k),0) for k in range(2)]
if __name__=='__main__':
    import jobs;jobs.run('s5z4',sys.argv[1:])
