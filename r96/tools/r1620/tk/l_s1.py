# S-01 장(찻잔 안의 집)과 사몽 서문 바닥·벽 여덟 벌: 찻잔 속 · 봉합 정원 · 식탁 밑 · 앞치마의 방 · 코어 곁 · 굵은 뿌리 · 바닥 아래 · 여섯 물건의 계단
from l_s4 import *
def E1(a): return E(a)
def stitch(s,P,w=.018,l=.075,st=.16,c=0x16110f,run=.010):
    """검은 실로 꿰맨 줄: P 를 따라 가는 실 한 줄과 가로지르는 땀"""
    P=np.array(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s.line([tuple(p) for p in P],run,c,0,.75)
    for t in np.arange(st*.5,d[-1],st):
        x,y=np.interp(t,d,P[:,0]),np.interp(t,d,P[:,1]);x2,y2=np.interp(min(d[-1],t+.03),d,P[:,0]),np.interp(min(d[-1],t+.03),d,P[:,1]);a=math.atan2(y2-y,x2-x)+1.35;s.line([(x-l*math.cos(a),y-l*math.sin(a)),(x+l*math.cos(a),y+l*math.sin(a))],w,c,.006,.95)
def bloom(s,x,y,r,c0,c1,leaf,mix=.9,a0=.4):
    """붓으로 그린 장미: 바깥 꽃잎 여섯, 안쪽 넷, 소용돌이 심, 잎 셋"""
    for a in(a0+2.2,a0+4.3,a0): t=np.linspace(0,1,9);L=[(x+math.cos(a)*r*(.9+1.05*u)-math.sin(a)*r*.36*math.sin(u*math.pi)*q,y+math.sin(a)*r*(.9+1.05*u)+math.cos(a)*r*.36*math.sin(u*math.pi)*q) for q,T_ in((1,t),(-1,t[::-1])) for u in T_];s.add(s.mask(L),leaf,0,0,mix)
    for k,(rr,n) in enumerate(((1.0,6),(.70,5),(.40,4))): [s.disc(x+math.cos(i*6.283/n+k*.6)*r*rr*.50,y+math.sin(i*6.283/n+k*.6)*r*rr*.50,r*rr*.52,(rgb(c0)*(1-k*.36)+rgb(c1)*k*.36)*(1+.09*((i%2)*2-1)),0,0,mix) for i in range(n)]
    s.line([(x+r*.22*q/9*math.cos(q*.9),y+r*.22*q/9*math.sin(q*.9)) for q in range(10)],r*.10,c1,0,mix)
# 1 찻잔 안의 집 ---
def cupfloor(seed,mean):
    """찻잔 바닥: 흑백 도자기 타일. 유약 아래로 식은 찻물이 비치고, 금 간 자리를 검은 실로 꿰맸다"""
    s=Surf(0x3b3431,seed);s.grid(T/4,pal=(0xb4aa9c,0x3b3633),gap=.022,dh=.012,bevel=.030,var=.012,chk=True,grout=.6);s.tone(.96+.07*fbm(5,seed+1,4));yy,xx=YX();q=T/4;fx,fy=(xx/q)%1,(yy/q)%1
    s.lum+=(.045*np.clip(1-np.abs(fx+fy-.62)/.16,0,1)*np.clip(fx/.12,0,1)*np.clip(fy/.12,0,1)).astype(np.float32)   # 유약의 빛줄기
    t=fbm(3.2,seed+4,4);m=np.clip((t-.60)/.18,0,1);mixm(s,m*.08,0x6b4c34);ring=np.exp(-((t-.60)/.012)**2);mixm(s,ring*.16,0x4d3524)
    s.cracks(3,2,.012,1.3);P=[(.35,1.05),(.8,1.35),(1.25,1.28),(1.8,1.72),(2.2,1.65)];s.line(P,.014,0x1c1715,-.01,.9);stitch(s,P);P=[(3.1,3.9),(3.35,3.4),(3.8,3.15),(3.95,2.7)];s.line(P,.014,0x1c1715,-.01,.9);stitch(s,P)
    s.dirt(.12,2.4,3,0x2a1d14,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def cupwall(seed,mean):
    """찻잔 안쪽 벽: 둥근 백자에 금이 간 꽃띠, 입술 언저리의 금테, 아래에 찻물이 남긴 갈색 띠"""
    s=Surf(0xc6beb0,seed,wall=True);yy,xx=YW();s.tone(.95+.07*fbm(3,seed,4));s.lum+=(.05*np.exp(-((xx-T*.30)/.22)**2)).astype(np.float32)
    n=fbm(6,seed+2,4,(3,1));e=.62+.20*(n-.5);m=np.clip((e-yy)/.10,0,1);mixm(s,m*.62,0x6f4526);mixm(s,np.exp(-((yy-e)/.030)**2)*.60,0x45290f);mixm(s,np.clip((.26-yy)/.2,0,1)*.45,0x2c1a10);mixm(s,np.exp(-((yy-e-.22-.05*n)/.022)**2)*.28,0x6f4526)
    for z,w,c in((1.10,.040,0x8d7a4c),(1.19,.014,0x7f8a94),(2.52,.014,0x7f8a94),(2.60,.040,0x8d7a4c)): s.box(0,z-w/2,T,z+w/2,c,.004,.01)
    # 꽃띠: 물결치는 줄기, 장미 넷, 봉오리
    V=[(x,1.86+.20*math.sin(x*2*math.pi/T*2+.4)) for x in np.linspace(-.1,T+.1,60)];s.line(V,.030,0x64705a,0,.9)
    for i in range(4): x=T*(i+.5)/4;y=1.86+.20*math.sin(x*2*math.pi/T*2+.4);bloom(s,x,y,.235 if i%2 else .20,0x9c4a50,0x5e1f2a,0x64705a,.88,i*1.3)
    for i in range(8): x=T*(i+.25)/8+.12;y=1.86+.20*math.sin(x*2*math.pi/T*2+.4);a=1.2 if i%2 else -1.2;s.line([(x,y),(x+.08,y+a*.18)],.016,0x64705a,0,.9);s.disc(x+.09,y+a*.20,.050,0x9c4a50,0,0,.85,ry=.066)
    r=s.rs   # 금: 꽃띠를 가로지르는 가는 금들, 하나는 검은 실로 꿰맸다
    for k,(x0,z0) in enumerate(((.55,3.6),(2.05,.75),(3.0,3.4),(3.95,1.2))):
        P=[(x0,z0)];d=-1 if z0>2 else 1
        for _ in range(8): P.append((P[-1][0]+r.uniform(-.16,.20),P[-1][1]+d*r.uniform(.18,.34)))
        s.line(P,.020,0x4a3c33,-.012,.9);[s.line([P[j],(P[j][0]+r.uniform(-.4,.4),P[j][1]+d*r.uniform(.05,.3))],.012,0x5c4d42,-.008,.8) for j in(2,4,6)]
        if k in(1,2): stitch(s,P[1:],.024,.085,.20)
    s.box(0,0,T,.10,0x5b4a3e,.03,.03);s.box(0,T-1.2,T,T-1.12,0x8d7a4c,.012,.02);s.dirt(.12,2.4,3,0x4a3c30,lo=.5,hi=.95);return s.finish(mean=mean,ao=.55)
# 2 봉합 정원 ---
def lawn(seed,mean):
    """잔디: 자로 잰 듯 깎은 줄무늬, 짧은 풀결, 잘려 떨어진 꽃잎 몇 장"""
    s=Surf(0x454c39,seed);r=s.rs;yy,xx=YX();n=fbm(80,seed,2,(1,2));s.tone(.78+.38*n);s.h+=(.018*n).astype(np.float32);b=(np.sin(xx*2*math.pi*3/T)>0).astype(np.float32);b=blur(b,.05);s.tone(.86+.24*b)
    for _ in range(2600): x,y=r.uniform(.03,T-.03),r.uniform(.03,T-.03);a=r.uniform(-.5,.5)+(1.57 if (int(x/(T/6))%2) else -1.57);l=r.uniform(.05,.11);s.line([(x,y),(x+l*math.cos(a),y+l*math.sin(a))],.010,rgb((0x535d44,0x3d4632,0x5e684d)[r.randint(3)]),.004,.7)
    for _ in range(26): x,y=r.uniform(.1,T-.1),r.uniform(.1,T-.1);a=r.uniform(0,6.28);s.disc(x,y,.030,0x83464c,.006,.008,.85,ry=.018)
    s.dirt(.20,2.4,3,0x232a1b,lo=.46,hi=.92);return s.finish(mean=mean,ao=.6)
def hedge(seed,mean):
    """깎아 세운 산울타리: 빽빽한 잎, 벌어진 자리마다 검은 실로 여민 자국, 꿰매진 봉오리"""
    s=Surf(0x26301f,seed,wall=True);r=s.rs;pal=(0x454f3a,0x394330,0x525d45,0x2f3829,0x5c664d)
    for k in range(5200):
        x,y=r.uniform(-.02,T+.02),r.uniform(.0,T);a=r.uniform(0,6.28);l=r.uniform(.055,.10);w=l*.42;c=rgb(pal[min(4,int(5*r.rand()**1.0))])*(.72+.5*k/5200);ca,sa=math.cos(a),math.sin(a);P=[(-l,0),(-l*.3,-w),(l*.4,-w*.8),(l,0),(l*.4,w*.8),(-l*.3,w)];s.add(s.mask([(x+p*ca-q*sa,y+p*sa+q*ca) for p,q in P]),c,.010,.02,.95)
    for x0,z0,z1,b in((.85,.35,2.3,.16),(2.6,1.2,3.4,-.18),(3.75,.3,1.7,.12)): P=[(x0+b*math.sin((z-z0)/(z1-z0)*math.pi),z) for z in np.linspace(z0,z1,16)];s.line(P,.075,0x11160d,-.03,.9);stitch(s,P,.026,.115,.19,0x0c0a0a)
    for x,z in((1.6,2.55),(3.2,.95),(4.1,2.75),(.35,1.55),(2.1,.7)):   # 웃는 입꼬리로 꿰맨 봉오리
        bloom(s,x,z,.125,0x8f3f48,0x541a25,0x4a5b38,.95,x);P=[(x-.12,z+.045),(x-.06,z-.020),(x,z-.040),(x+.06,z-.020),(x+.12,z+.045)];s.line(P,.018,0x0c0a0a,.004,.95);[s.line([(p-.004,q-.030),(p+.004,q+.030)],.013,0x0c0a0a,.004,.95) for p,q in P[1:-1]]
    yy,xx=YW();s.tone(.70+.36*np.clip(yy/1.2,0,1));s.box(0,0,T,.10,0x2c241b,.03,.03);s.dirt(.18,2.4,3,0x12160e,lo=.48,hi=.94);return s.finish(mean=mean,ao=.7)
# 4 식탁 밑 ---
def dustboards(seed,mean):
    """몸이 작아져 내려다본 마룻장: 결이 굵은 넓은 널, 널 사이의 깊은 틈, 뽀얗게 앉은 먼지"""
    s=Surf(0x2b211c,seed);s.boards(T/3,pal=(0x5c4d42,0x53453b,0x65564a),axis='x',gap=.055,ends=(2.4,4.5),dh=.035,grain=.42,var=.05);yy,xx=YX();r=s.rs
    for i in range(3):   # 굵은 나뭇결과 옹이
        c=(i+.5)*T/3;n=fbm(3,seed+i,4,(5,1));m=np.abs(yy-c)<T/6-.05;g=np.sin((yy-c)*34+n*9+np.sin(xx*1.6+i)*1.8);mixm(s,(np.clip((g-.55)/.45,0,1)*.42*m).astype(np.float32),0x3a2b22)
        x,y=r.uniform(.6,T-.6),c+r.uniform(-.3,.3);[s.disc(x,y,q,k,d,.02,.8,ry=q*.66) for q,k,d in((.20,0x4a372b,-.004),(.13,0x3a2a21,-.004),(.06,0x231813,-.006))]
    f=fbm(5,seed+9,5);mixm(s,np.clip((f-.46)/.3,0,1)*.52,0x847c72);[s.line([(x,y),(x+r.uniform(-.12,.12),y+r.uniform(-.12,.12)),(x+r.uniform(-.2,.2),y+r.uniform(-.2,.2))],.010,0x9a9082,.004,.55) for x,y in r.uniform(.2,T-.2,(22,2))]
    s.dirt(.20,2.4,3,0x1a1310,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
def clothwall(seed,mean):
    """식탁보 안쪽: 바닥까지 늘어진 흰 아마포의 세로 주름, 검은 땀으로 덧댄 자리, 밑단의 레이스와 그 아래 새어 드는 틈"""
    s=Surf(0xa89d8a,seed,wall=True);yy,xx=YW();w=.05*np.sin(yy*1.3)+.03*np.sin(yy*2.7+1);f=sum(a*np.sin((xx+w)*2*math.pi*k/T+p) for a,k,p in((.5,5,.3),(.32,9,1.9),(.18,14,.7)));d=np.gradient(f,axis=1)*U/9;s.tone((1+.20*np.clip(-d,-1.6,1.6)-.09*np.clip(-f,0,1)).astype(np.float32));s.h+=(.020*f).astype(np.float32)
    s.tone((.97+.03*np.sign(np.sin(xx*2*math.pi*96/T))*np.sign(np.sin(yy*2*math.pi*96/T))).astype(np.float32));n=fbm(3,seed+3,4);mixm(s,np.clip((n-.62)/.2,0,1)*.26,0x7b5b3a)
    for x,z,a,b in((.55,2.25,.62,.52),(3.05,1.35,.52,.66)):   # 덧댄 천
        s.box(x,z,x+a,z+b,0x9a8a86 if x<1 else 0x8d9296,.012,.02);stitch(s,[(x,z),(x+a,z),(x+a,z+b),(x,z+b),(x,z)],.018,.050,.13)
    P=[(2.05+.05*math.sin(z*2),z) for z in np.linspace(.6,3.6,24)];stitch(s,P,.022,.09,.19)
    # 밑단 레이스: 겹친 반달과 구멍
    s.box(0,0,T,.13,0x17110e,-.03,.03);n=15
    for i in range(n+1): x=i*T/n;s.disc(x,.27,T/n*.60,0xb5ab98,.012,.02,.96);s.disc(x,.225,.048,0x2a211c,-.012,.01,.9);[s.disc(x+.085*math.cos(a),.295+.050*math.sin(a),.016,0x3a2f28,-.008,.006,.85) for a in(.3,1.57,2.84)]
    s.box(0,.40,T,.47,0xb9ae9a,.014,.02);[s.disc(x,.435,.012,0x4a3e34,-.006,.005,.8) for x in np.arange(.06,T,.12)]
    s.dirt(.18,2.4,3,0x4a3c2e,lo=.48,hi=.94);return s.finish(mean=mean,ao=.6)
# 5 봉합부인의 방 ---
def herringplum(seed,mean):
    """안주인의 방 바닥: 검붉은 자두빛 널을 빗대어 마름모로 짠 마루, 이음 기둥은 가는 놋쇠 줄"""
    s=Surf(0x21161a,seed);r=s.rs;n=4;q=T/n;w=.225;pal=(0x584048,0x4d383f,0x634951,0x45323a)
    for i in range(n):
        x0,x1=i*q,(i+1)*q;d=1 if i%2 else -1
        for j in range(-8,30):
            y=j*w*1.4142;y0,y1=(y,y+q) if d>0 else (y+q,y);P=[(x0+.012,y0+.008),(x1-.012,y1+.008),(x1-.012,y1+w*1.4142-.008),(x0+.012,y0+w*1.4142-.008)]
            if max(p[1] for p in P)<0 or min(p[1] for p in P)>T: continue
            s.add(s.mask(P),rgb(pal[r.randint(4)])*r.uniform(.93,1.07),.012,.018)
    s.tone(.88+.22*fbm(18,seed+1,4));scuff(s,20,seed+2,0x271c20,(.1,.4),.010,.4);s.dirt(.20,2.4,3,0x130d0f,lo=.46,hi=.92);return s.finish(mean=mean,ao=.6)
def quiltwall(seed,mean):
    """수백 장의 앞치마를 기워 만든 벽: 줄무늬·격자·물방울·꽃무늬 조각과 검은 땀, 아래는 짙은 징두리널"""
    s=Surf(0x3a2a2c,seed,wall=True);r=s.rs;yy,xx=YW();z0=.86;rows=[z0]
    while rows[-1]<T: rows.append(rows[-1]+r.uniform(.62,.86))
    pal=(0x85736c,0x6a7076,0x8e8575,0x6f484c,0x5f665b,0x887862,0x6d5f69,0x50535a)
    for j in range(len(rows)-1):
        x=-r.uniform(0,.3)
        while x<T:
            w=r.uniform(.62,1.02);a,b=x,x+w;c,d=rows[j],rows[j+1];P=[(a+r.uniform(-.03,.03),c+r.uniform(-.02,.02)),(b,c+r.uniform(-.02,.02)),(b+r.uniform(-.03,.03),d),(a,d)];co=rgb(pal[r.randint(8)]);s.add(s.mask(P),co,.010,.03);m,(y0,y1,x0,x1)=s.mask(P);k=r.randint(6);X,Y=xx[y0:y1,x0:x1],yy[y0:y1,x0:x1];C=s.c[y0:y1,x0:x1]
            pt={0:np.sin(X*2*math.pi*11)>.45,1:(np.sin(X*2*math.pi*7)>.3)|(np.sin(Y*2*math.pi*7)>.3),2:(np.sin(X*2*math.pi*6)*np.sin(Y*2*math.pi*6)>.72),3:np.sin(Y*2*math.pi*9)>.55}.get(k)
            if pt is not None: q=(m*pt*.34)[...,None];C[:]=C*(1-q)+np.minimum(1,co*(1.28 if k%2 else .62))*q
            elif k==4: [bloom(s,a+w*fx,c+(d-c)*fy,.055,0x8a4048,0x4e1a24,0x5d6a50,.75,fx*7) for fx,fy in((.3,.3),(.7,.68))]
            else: s.box(a+w*.28,c+(d-c)*.30,a+w*.72,c+(d-c)*.72,co*.88,.008,.015);s.line([(a+w*.28,c+(d-c)*.72),(a+w*.72,c+(d-c)*.72)],.014,co*.6,0,.8)
            stitch(s,[(b,c+.02),(b,d-.02)],.018,.042,.095,0x140d0e);x=b
        stitch(s,[(0,rows[j]),(T,rows[j])],.018,.042,.095,0x140d0e)
    s.box(0,0,T,z0,0x4a2d2e,.0,0);p=T/5
    for i in range(5): s.box(i*p+.08,.22,(i+1)*p-.08,z0-.14,0x55363667>>8,-.02,.02);s.box(i*p+.15,.29,(i+1)*p-.15,z0-.21,0x5e3c3b,.03,.03)
    s.box(0,0,T,.17,0x38211f,.05,.02);s.box(0,z0-.08,T,z0+.03,0x5e3c3b,.06,.025);s.dirt(.20,2.4,3,0x1d1213,lo=.46,hi=.92);return s.finish(mean=mean,ao=.7)
# P-1 코어 곁 ---
def vein(s,r,x,y,a,l,w,c,dh=.03,br=.10,mix=1.0,turn=.32):
    P=[(x,y)];t=0
    while t<l:
        st=r.uniform(.10,.18);a+=r.uniform(-turn,turn);x+=math.cos(a)*st;y+=math.sin(a)*st;P.append((x,y));t+=st
        if r.rand()<br and l>.7: vein(s,r,x,y,a+r.choice([-1,1])*r.uniform(.5,1.0),(l-t)*.6,w*.6,c,dh*.6,br*.7,mix,turn)
    n=len(P)
    for i in range(n-1): s.line(P[i:i+2],w*(1-.65*i/n),c,dh*(1-.5*i/n),mix,.02)
def corefloor(seed,mean):
    """코어 곁 바닥: 검푸른 쇠판을 여덟모로 맞물렸고, 이음새마다 마른 뿌리가 파고들어 판을 들어 올렸다"""
    s=Surf(0x1d2024,seed);q=T/3;h=.62;r=s.rs
    for i in range(4):
        for j in range(4):
            x,y=i*q,j*q;e=q/2-.02;c=.30;P=[(x-e+c,y-e),(x+e-c,y-e),(x+e,y-e+c),(x+e,y+e-c),(x+e-c,y+e),(x-e+c,y+e),(x-e,y+e-c),(x-e,y-e+c)];s.add(s.mask(P),rgb((0x4d545c,0x565d65,0x474e56)[(i*2+j)%3])*r.uniform(.96,1.04),.022,.03);s.add(s.mask([(x+(a-x)*.80,y+(b-y)*.80) for a,b in P]),rgb(0x545b63),-.006,.02,.6);[s.disc(x+(a-x)*.88,y+(b-y)*.88,.022,0x6d747a,.010,.012) for a,b in P[::2]]
    for i in range(3):
        for j in range(3): x,y=(i+.5)*q,(j+.5)*q;s.add(s.mask([(x+.26,y),(x,y+.26),(x-.26,y),(x,y-.26)]),0x3a4047,.030,.03);s.disc(x,y,.07,0x232a30,-.02,.02)
    s.tone(.86+.24*fbm(30,seed+1,3));[vein(s,r,x,y,a,l,.060,0x2a2220,.045,.16) for x,y,a,l in((.0,.75,.1,2.2),(T,2.2,3.0,2.0),(2.2,T,-1.4,1.9),(3.7,0,1.7,1.5))]
    yy,xx=YX();n=fbm(6,seed+3,4);mixm(s,np.clip((n-.64)/.16,0,1)*.32,0x5a3f33);s.dirt(.22,2.4,3,0x101215,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
def corewall(seed,mean):
    """코어 곁 벽: 갈비뼈처럼 늘어선 쇠 늑골과 그 사이 겹친 판, 늑골을 감고 오르는 마른 뿌리, 허리의 흐린 푸른 눈금"""
    s=Surf(0x3a4148,seed,wall=True);yy,xx=YW();r=s.rs;s.tone(.86+.22*fbm(18,seed,4));n=4
    for j in range(5): s.box(0,j*.92+.02,T,(j+1)*.92-.03,rgb(0x434b53)*r.uniform(.94,1.05),.016,.03)
    for i in range(n+1): x=i*T/n;s.box(x-.17,0,x+.17,T,0x59626b,.055,.05);s.box(x-.06,0,x+.06,T,0x333a41,-.02,.02);[s.disc(x+d,z,.026,0x767e84,.012,.014) for z in np.arange(.35,T,.62) for d in(-.115,.115)]
    for i in range(n): x=(i+.5)*T/n;s.box(x-.30,1.44,x+.30,1.52,0x20272d,-.012,.01);[s.box(x-.27+.09*k,1.455,x-.23+.09*k,1.505,0x5c8796,.004,.004) for k in range(6)]
    [vein(s,r,x,0,1.57,l,.085,0x2c2320,.050,.20,1,.24) for x,l in((.35,3.4),(1.05,2.0),(2.35,3.9),(3.15,1.7),(4.2,2.9))]
    s.box(0,0,T,.22,0x2a3036,.05,.04);s.dirt(.24,2.4,3,0x121518,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
# P-2 굵은 뿌리 ---
def rootweave(seed,mean):
    """뿌리가 밀어 올린 땅: 말라 갈라진 검붉은 흙판이 조각조각 벌어졌다"""
    s=Surf(0x100d0d,seed);r=s.rs;yy,xx=YX();n=7;wx=xx+.16*(fbm(5,seed+3,4)-.5)*2;wy=yy+.16*(fbm(5,seed+4,4)-.5)*2;pts=np.array([((i+.5+r.uniform(-.40,.40))*T/n,(j+.5+r.uniform(-.40,.40))*T/n) for i in range(-1,n+1) for j in range(-1,n+1)],np.float32)
    d1=np.full((S,S),9.,np.float32);d2=d1.copy();id_=np.zeros((S,S),np.int32)
    for k,(px,py) in enumerate(pts): d=np.hypot(wx-px,wy-py);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));id_[m]=k;d1=np.where(m,d,d1)
    e=np.clip((d2-d1-.012-.05*np.clip(fbm(6,seed+7,3)-.45,0,1))/.050,0,1);e=e*e*(3-2*e);tone=np.array([r.uniform(.86,1.14) for _ in pts],np.float32)[id_];hue=np.array([[(0x4a3b38),(0x443634),(0x50403a)][r.randint(3)] for _ in pts]);C=np.stack([((hue>>q)&255)/255. for q in(16,8,0)],1).astype(np.float32)[id_]*tone[...,None]
    s.c[:]=s.c*(1-e[...,None])+C*e[...,None];s.h+=e*.055-.012*np.clip(d1/.35,0,1)*e;s.tone(.82+.36*fbm(22,seed,5))
    s.dirt(.22,2.4,3,0x0e0b0c,lo=.48,hi=.92);return s.finish(mean=mean,ao=.8)
def barkwall(seed,mean):
    """뿌리 줄기가 울타리처럼 빽빽이 선 벽: 세로로 뒤틀린 굵은 줄기, 갈라진 껍질, 틈의 어둠"""
    s=Surf(0x120e0d,seed,wall=True);yy,xx=YW();r=s.rs;x=-.25;k=0
    while x<T+.2:
        w=r.uniform(.42,.78);a,b,p=r.uniform(.03,.09),r.uniform(.6,1.2),r.uniform(0,6.28);c=x+w/2;f=lambda z,c=c,a=a,b=b,p=p:c+a*np.sin(z*b+p)+.4*a*np.sin(z*2.6+p);Z=np.linspace(-.05,T+.05,30);P=[(float(f(z))-w*.52,z) for z in Z]+[(float(f(z))+w*.52,z) for z in Z[::-1]];co=rgb((0x5b4a40,0x4e3f37,0x67554a)[k%3]);m,(y0,y1,x0,x1)=s.mask(P);u=(xx[y0:y1,x0:x1]-f(yy[y0:y1,x0:x1]))/(w*.5);sh=np.clip(1-u*u,0,1)**.5;C=s.c[y0:y1,x0:x1];g=fbm(16,seed+k,4,(1,7))[y0:y1,x0:x1];cr=np.clip((np.abs(np.sin(u*9+3*g+np.sin(yy[y0:y1,x0:x1]*1.4)))-.0)/.22,0,1);v=co*((.40+.66*sh)*(.72+.5*g)*(.55+.45*cr)*(1-.18*u))[...,None];C[:]=C*(1-m[...,None])+v*m[...,None];s.h[y0:y1,x0:x1]=np.maximum(s.h[y0:y1,x0:x1],(.07*sh+.012*g)*m);x+=w*r.uniform(.80,.92);k+=1
    [vein(s,r,x,z,a,l,.055,0x3a2e28,.03,.16,1,.3) for x,z,a,l in((.2,.5,.6,2.2),(2.4,2.8,2.6,2.0),(3.0,.9,.9,1.8))]
    for x,z in((1.2,1.3),(3.55,2.2)): [s.disc(x,z,q,c,d,.03,.95,ry=q*1.35) for q,c,d in((.17,0x6a584c,.03),(.115,0x3a2d27,-.03),(.06,0x140f0e,-.03))]
    s.tone(.72+.34*np.clip(yy/1.1,0,1));s.dirt(.18,2.4,3,0x0d0a09,lo=.48,hi=.94);return s.finish(mean=mean,ao=.75)
# P-3 바닥 아래 ---
def beamslab(seed,mean):
    """불빛이 닿은 만큼만 있는 바닥: 창백한 돌판이 어둠에서 떠오르고, 가장자리부터 아직 없는 자리로 부서진다"""
    s=Surf(0x14161b,seed);q=T/3;r=s.rs;n=fbm(14,seed,5);n2=fbm(5,seed+1,4);yy,xx=YX()
    for i in range(3):
        for j in range(3):
            x,y=i*q,j*q;m,(y0,y1,x0,x1)=s.mask(s.rect(x+.015,y+.015,x+q-.015,y+q-.015));X,Y=xx[y0:y1,x0:x1],yy[y0:y1,x0:x1];d=np.minimum(np.minimum(X-x,x+q-X),np.minimum(Y-y,y+q-Y));e=.035+.17*np.clip((n2[y0:y1,x0:x1]-.42)/.4,0,1);k=np.clip((d-e*n[y0:y1,x0:x1]*1.6)/.016,0,1)*m;co=rgb((0x84888e,0x777b82,0x8d9094)[(i+2*j)%3])*r.uniform(.95,1.05);C=s.c[y0:y1,x0:x1];C[:]=C*(1-k[...,None])+co*k[...,None];s.h[y0:y1,x0:x1]=np.maximum(s.h[y0:y1,x0:x1],.05*k)
    s.tone(.86+.22*fbm(34,seed+3,3));s.cracks(4,1,.012,.9);s.dirt(.24,2.4,3,0x1a1c22,lo=.44,hi=.9);return s.finish(mean=mean,ao=.8)
def voidwall(seed,mean):
    """불빛 가장자리의 벽: 아래쪽만 벽돌로 맺히고 위로 갈수록 낱장으로 흩어져 어둠이 된다. 틈으로 가는 뿌리가 드리운다"""
    s=Surf(0x2b2e37,seed,wall=True);r=s.rs;w,h=T/5,T/11
    for j in range(11):
        for i in range(-1,6):
            z=j*h;pz=max(0,1-(z/3.4)**1.5)
            if r.rand()>pz+.06: continue
            x=i*w+(w/2 if j%2 else 0);sh=min(.10,max(0,(z-1.0))*.05);dx,dz=r.uniform(-sh,sh),r.uniform(-sh,sh)*.6;s.box(x+.018+dx,z+.018+dz,x+w-.018+dx,z+h-.018+dz,rgb((0x767a82,0x6a6e76,0x80848a)[r.randint(3)])*(.52+.48*pz)*r.uniform(.93,1.07),.045,.03)
    [vein(s,r,x,T,-1.57,l,.050,0x2a2422,.03,.16,1,.26) for x,l in((.3,2.6),(1.3,1.8),(2.05,3.1),(3.0,2.2),(3.9,2.9))]
    yy,xx=YW();s.tone(1.0-.35*np.clip((yy-1.6)/2.2,0,1));s.dirt(.22,2.4,3,0x0e0f13,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
# P-4 여섯 물건의 계단 ---
def treadfloor(seed,mean):
    """층계참 바닥: 긴 회청색 점판암 디딤돌, 앞코마다 놋쇠 띠, 수많은 걸음에 가운데가 닳았다"""
    s=Surf(0x23272b,seed);r=s.rs;n=4;w=T/n
    for j in range(n):
        x=-(.0 if j%2 else T/4)
        while x<T: L=T/2;s.box(max(0,x)+.012,j*w+.012,min(T,x+L)-.012,(j+1)*w-.012,rgb((0x5d6569,0x566066,0x656c6e)[r.randint(3)])*r.uniform(.95,1.05),.026,.03);x+=L
        s.box(0,j*w+.085,T,j*w+.145,0x7d6a44,.008,.012);s.box(0,j*w+.108,T,j*w+.120,0x4c4029,-.004,.004)
    yy,xx=YX();n_=fbm(5,seed+7,5);f=yy*2.3+.42*np.sin(xx*1.9+4*n_)+1.7*n_;v=np.clip(1-np.abs((f%1)-.5)/.085,0,1)*np.clip((fbm(9,seed+8,4)-.34)/.2,0,1);mixm(s,(v*.42).astype(np.float32),0x9aa3a4);g=np.clip(1-np.abs(((f*3.7+.5*fbm(40,seed+9,3))%1)-.5)/.16,0,1);mixm(s,(g*.26).astype(np.float32),0x2c3236)   # 점판암의 흐르는 돌결
    for _ in range(46): x,y=r.uniform(0,T),(r.randint(0,n)+.03)*w+r.uniform(-.01,.05);s.disc(x,y,r.uniform(.018,.050),0x33393c,-.018,.01,.9,ry=r.uniform(.012,.028))          # 앞코의 이 빠진 자리
    s.tone(.80+.34*fbm(20,seed+1,5,(3,1)));[s.tone(1+.20*np.exp(-((xx-x)/.42)**2)) for x in(1.15,3.35)];s.cracks(3,3,.012,1.2);s.dirt(.22,2.4,3,0x15181b,lo=.46,hi=.92);return s.finish(mean=mean,ao=.7)
def overpaint(seed,mean):
    """덧칠한 벽: 여러 빛깔로 그려졌던 장면 위를 같은 검은 붓질이 지나갔다. 아래는 회녹색 회벽과 놋쇠 난간대"""
    s=Surf(0x7b7f78,seed,wall=True);yy,xx=YW();r=s.rs;s.tone(.86+.24*fbm(10,seed,5))
    # 그림을 떼어 낸 자리: 덜 바랜 네모 하나와 못 자국(벽 그림이 두 번 되풀이되므로 하나만, 옅게)
    s.box(1.52,1.66,2.30,2.66,0x868b82,-.003,.05);s.box(1.58,1.72,2.24,2.60,0x7e837a,.0,.06);s.disc(1.91,2.76,.022,0x26241f,-.004,.01,.9)
    for x in(1.05,2.3,3.5): s.line([(x,1.6),(x+.01,1.25)],.018,0x14110f,0,.75)
    s.box(0,0,T,.86,0x474f4d,.008,.01);m=(yy<.86).astype(np.float32);s.c*=(1-m*.18*fbm(20,seed+4,4))[...,None];s.box(0,.86,T,.93,0x3a3f3d,.02,.015);s.box(0,1.04,T,1.13,0x86714a,.055,.04);s.box(0,1.10,T,1.12,0xb79f6a,.0,0,.6);[(s.box(x-.03,.93,x+.03,1.06,0x5f5136,.03,.02)) for x in(.7,2.25,3.8)];s.box(0,0,T,.18,0x2c312f,.05,.03);s.dirt(.24,2.4,3,0x1d201e,lo=.46,hi=.92);return s.finish(mean=mean,ao=.7)
LOOKS={'s1_teacup':lambda:(E(cupfloor(801,112)),cupwall(802,146)),'s1_garden':lambda:(E(lawn(811,96)),hedge(812,92)),'s1_undertable':lambda:(E(dustboards(821,104)),clothwall(822,126)),'s1_apron':lambda:(E(herringplum(831,86)),quiltwall(832,112)),
 's1_core':lambda:(E(corefloor(841,92)),corewall(842,98)),'s1_rootweave':lambda:(E(rootweave(851,86)),barkwall(852,84)),'s1_beamslab':lambda:(E(beamslab(861,112)),voidwall(862,86)),'s1_tread':lambda:(E(treadfloor(871,98)),overpaint(872,108))}
if __name__=='__main__':
    import multiprocessing as mp
    want=sys.argv[1:] or list(LOOKS)
    # 게임 빛이 색을 많이 죽이므로 바닥·벽 그림의 채도와 밝기를 미리 올린다: (바닥 채도, 벽 채도, 벽 밝기)
    POP={'s1_teacup':(1.15,1.35,1.12),'s1_garden':(1.70,1.55,1.30),'s1_undertable':(1.25,1.20,1.08),'s1_apron':(1.60,1.60,1.12),'s1_core':(1.25,1.25,1.12),'s1_rootweave':(1.30,1.40,1.25),'s1_beamslab':(1.20,1.20,1.22),'s1_tread':(1.30,1.45,1.10)}
    def even(L,p=.75):
        # 큰 얼룩만 고르게: 넓게 뭉갠 밝기의 차이를 거의 지운다(게임에서 되풀이될 때 구름 무늬가 보이지 않게)
        from PIL import Image
        a=np.asarray(L).astype(np.float32);g=a.mean(-1);b=cv2.GaussianBlur(np.pad(g,256,mode='symmetric'),(0,0),58)[256:-256,256:-256];return Image.fromarray(np.clip(a*((g.mean()/b)**p)[...,None],0,255).astype(np.uint8))
    def pop(k):
        from PIL import Image,ImageEnhance as IE
        f=f'/tmp/w/bl/tiles/{k}.webp';im=Image.open(f).convert('RGB');a,b,c=POP[k];w,h=im.size;L=IE.Color(im.crop((0,0,w//2,h))).enhance(a);L=even(L) if k=='s1_beamslab' else L;R=IE.Brightness(IE.Color(im.crop((w//2,0,w,h))).enhance(b)).enhance(c);im.paste(L,(0,0));R=IE.Contrast(R).enhance(.70) if k=='s1_beamslab' else R;im.paste(R,(w//2,0));im.save(f,quality=90,method=6)
    def job(k):
        try: look(k,*LOOKS[k]());pop(k);print(k,'ok',flush=True)
        except Exception as e: import traceback;traceback.print_exc()
    with mp.get_context('fork').Pool(2) as p: p.map(job,want,1)
