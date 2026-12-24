# 1부 문 열하나: 갈라진 가면 문 · 구급 셔터 · 금빛 봉인문 · 주사실 미닫이 · 마지막 봉인 · 일곱 자물쇠 문 · 묘지 쇠문 · 불탄 성문 · 늪의 수문 · 거미줄 문 · 정원 덩굴문
from door_p2 import *
from door_p6 import chains
from PIL import ImageFont,ImageDraw
def vlum(s,x,y,r,col,a=.12):
    yy,xx=np.mgrid[0:s.c.shape[0],0:s.c.shape[1]].astype(np.float32);p=s.P([(x,y)])[0];d=np.hypot(xx-p[0],yy-p[1])/U/r;s.c=(s.c+rgb(col)*(a*np.exp(-d*d*2.2))[...,None]).astype(np.float32)
def wing(s,X,x,y,k,c0,c1,n=6,L=1.0,dh=.03):
    """문짝에 새긴 날개: 겹친 깃"""
    for i in range(n):
        a=1.25-i*.27;l=L*(1-.07*i);dx,dy=math.cos(a),math.sin(a);bx,by=x+.02*i,y-.05*i;f=lambda t,o:(X(bx+(dx*l*t-dy*o)*k),by+dy*l*t+dx*o);w=.085;Q=[f(t,w*math.sin(math.pi*t**.65)) for t in np.linspace(0,1,12)]+[f(t,-w*math.sin(math.pi*t**.65)) for t in np.linspace(1,0,12)];s.add(s.mask(Q),c0 if i%2 else c1,dh,.03);s.line([f(.06,0),f(.92,0)],.014,0x4a4a52,-.006)
def m11():
    """천사의 가면 문: 왼 짝은 흰 문에 흰 얼굴, 오른 짝은 검게 물든 문에 뿔 달린 얼굴. 이음매가 가면의 금이다"""
    s=Surf(0x181a24,901,wall=True);s.box(.05,.06,2.23,H-.05,0xb9bcc4,.03,.03);s.box(2.27,.06,T-.05,H-.05,0x2c2938,.03,.03)
    for a,c in((.05,0x9a9ca6),(2.27,0x3b3748)):s.box(a+.12,.18,a+2.04,.72,c,-.01,.03);s.box(a+.20,.26,a+1.96,.64,c,.03,.03)
    wing(s,lambda x:M-x,.62,1.30,1,0xe4e6ec,0xcdd0d9);wing(s,lambda x:M+x,.62,1.30,1,0x1c1a26,0x403c50)
    y0=1.78;G=[(0,-.80),(.18,-.70),(.36,-.46),(.50,-.12),(.53,.24),(.44,.58),(.24,.76),(0,.80)]
    for q,c,d in((-1,0xeeece4,0xb4b4ba),(1,0x211e2c,0x4a4460)):
        s.add(s.mask([(M+q*u*1.07,y0+v*1.05) for u,v in G]),0x14141c,.05,.03);s.add(s.mask([(M+q*u,y0+v) for u,v in G]),c,.07,.10);s.add(s.mask([(M+q*u,y0+v) for u,v in((.10,.14),(.24,.24),(.40,.20),(.30,.08))]),0x23263a if q<0 else 0xff8a48,-.04,.02);s.line([(M+q*(.08+.34*t),y0+.33+.05*math.sin(t*3.1)) for t in np.linspace(0,1,10)],.030,d,.01);s.line([(M+q*.05,y0+.16),(M+q*.10,y0-.10),(M+q*.02,y0-.15)],.026,d,.01);s.line([(M+q*.02,y0-.38),(M+q*.16,y0-.36),(M+q*.24,y0-.32 if q<0 else y0-.27)],.034,0x6a3a42,-.01)
    s.add(s.mask([(M+.22,y0+.72),(M+.44,y0+.52),(M+.66,y0+.86),(M+.62,y0+1.18),(M+.46,y0+.92)]),0x5b4c62,.08,.05)
    C=[(M,.0),(M-.03,.5),(M+.04,.96),(M-.04,1.22),(M+.05,1.5),(M-.05,1.8),(M+.05,2.1),(M-.03,2.4),(M,H)];s.line(C,.085,0x0f1016,-.03,1,.02);s.line(C,.034,0xffd890,.0);vlum(s,M,1.7,.7,0xffc870,.10);s.dirt(.14,2.6,4);save(s,'ep1a11',sat=1.05,mean=96,con=1.14)
def m10():
    """구급 셔터: 반쯤 일그러진 철제 셔터에 붙은 응급 표지와 되풀이된 문장"""
    s=Surf(0x22262c,902,wall=True)
    for i in range(17):s.box(.05,.06+i*.175,T-.05,.06+i*.175+.150,(0x5c6b76,0x536069,0x64747f)[i%3],.04,.05)
    rs=np.random.RandomState(4);F_=ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',60)
    def txt(t,x,y,h_,c,a=0,al=.8):
        F1=ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',int(h_*U));w=int(F1.getlength(t))+20;g=Image.new('L',(w,int(h_*U*1.5)),0);ImageDraw.Draw(g).text((10,int(h_*U*.1)),t,font=F1,fill=255);g=g.rotate(a,expand=True,resample=Image.BICUBIC);m=np.asarray(g).astype(np.float32)/255*al;P0=s.P([(x,y)])[0];x0,y0=int(P0[0]),int(P0[1]);a0,b0=max(0,y0),max(0,x0);h1=min(m.shape[0]-(a0-y0),s.c.shape[0]-a0);w1=min(m.shape[1]-(b0-x0),s.c.shape[1]-b0);k=m[a0-y0:a0-y0+h1,b0-x0:b0-x0+w1][...,None];s.c[a0:a0+h1,b0:b0+w1]=s.c[a0:a0+h1,b0:b0+w1]*(1-k)+rgb(c)*k
    txt('이번이 진짜 마지막',.16,2.96,.27,0xd8d6cc,2);txt('마음만 먹으면',2.55,2.70,.24,0xb8bcc0,-3);txt('나는 다르다',.22,.74,.25,0xa8acb2,4);txt('한 번만 더',2.75,.62,.24,0xc8c6bc,-2)
    s.box(M-.62,1.10,M+.62,2.16,0x16181c,.05,.03);s.box(M-.56,1.16,M+.56,2.10,0x2f8a63,.02,.02);s.box(M-.12,1.28,M+.12,1.98,0xf0f4ee,.02,.02);s.box(M-.35,1.51,M+.35,1.75,0xf0f4ee,.0,.02);vlum(s,M,1.6,1.0,0x6af0b0,.10)
    [s.box(M+q*1.9-.07,.10,M+q*1.9+.07,.34,0xb0a48c,.05,.03) for q in(-1,1)];s.box(.05,.0,T-.05,.10,0x2b3036,.08,.03);s.cracks(3,4,.02,1.0,dark=.5,area=(.2,.2,4.3,2.8));seam(s,w=.02);s.dirt(.22,2.6,4,stretch=(.6,1.9));save(s,'ep1a10',sat=1.02,mean=88,con=1.16)
def m9b():
    """금빛 봉인문: 흰 대리석 두 짝에 걸친 큰 고리와 날개, 이음매에서 새는 흰빛"""
    s=Surf(0x4a4438,903,wall=True);leaf(s,0xd3d0c4);ph(s,'marble_01',2.25,0xd3d0c4,.0,.6,.0,m=(np.full((S,S),.30,np.float32),(0,S,0,S)))
    for a in(.05,2.28):
        for r_,c in((.08,0xb8924a),(.12,0xc4c0b2),(.24,0xb8924a),(.27,0xd9d6ca)):s.box(a+r_,.06+r_,a+2.17-r_,H-.05-r_,c,.010,.02)
    y=H/2+.02
    for r_,w,c in((1.02,.20,0x3a3226),(1.02,.155,0xc39a48),(.98,.030,0x7a5c28),(1.07,.030,0x7a5c28),(.74,.06,0x3a3226),(.74,.036,0xc39a48)):ring(s,M,y,r_,w,c,.03)
    for i in range(20):a=i*math.pi/10+.15;p=P(M,y,1.02,a);s.line([(p[0]-.030,p[1]-.03),(p[0]+(.03 if i%3 else -.03),p[1]+.035)],.020,0x5a4420,-.01);i%2 or s.line([(p[0]-.03,p[1]+.01),(p[0]+.03,p[1]+.01)],.018,0x5a4420,-.01)
    for q in(-1,1):
        wing(s,lambda x,q=q:M+q*x,.08,y-.02,1,0xe0c078,0xc39a48,5,.60,.04)
        s.box(M+q*1.72-.035,1.02,M+q*1.72+.035,1.98,0xc39a48,.08,.04);[s.disc(M+q*1.72,v,.06,0xe0b868,.05,.04) for v in(1.02,1.98)]
    s.box(M-.05,y-.62,M+.05,y+.62,0xe0c078,.05,.03);s.box(M-.024,0,M+.024,H,0xfffbea,.0,.004);vlum(s,M,y,1.1,0xfff0c8,.20);s.cracks(3,5,.022,1.2,dark=.4);s.dirt(.12,2.6,4);save(s,'ep1a09b',sat=1.05,mean=126,con=1.13)
def m09a():
    """주사실 미닫이: 옥빛 철문, 젖빛 유리 너머의 금빛, 안에서 걸린 빗장"""
    s=Surf(0x2c3a34,904,wall=True);leaf(s,0x86a898)
    def f(X,d):
        R(s,X,.16,.18,2.10,1.00,0x7a9a8a,-.01,.03);R(s,X,.22,.24,2.04,.94,0x8cae9e,.02,.03);R(s,X,.34,1.20,1.92,H-.26,0x3a4c44,.04,.03);R(s,X,.42,1.28,1.84,H-.34,0xf0d08a,-.04,.02);[R(s,X,.42+i*.355,1.28,.445+i*.355,H-.34,0xd9b870,.004,.006) for i in range(1,4)]
        s.line([(X(.55),2.55),(X(1.02),1.40)],.05,0xfff2cc,0,.45);s.line([(X(.70),2.62),(X(1.20),1.40)],.022,0xfff2cc,0,.45)
    both(f)
    # 유리에 비친 손과 링거 줄
    x,y=1.55,1.86;s.add(s.mask([(x-.10,y-.16),(x+.09,y-.16),(x+.12,y+.04),(x-.12,y+.04)]),0x9a7a48,0,.01,.75);[s.line([(x+q,y+.02),(x+q*1.5,y+.24-abs(q)*.5)],.050,0x9a7a48,0,.75) for q in(-.09,-.03,.03,.09)];s.line([(x+.11,y-.06),(x+.21,y+.05)],.050,0x9a7a48,0,.75);s.line([(3.1,2.70),(3.1,2.30),(3.0,2.0),(3.2,1.6),(3.1,1.30)],.022,0x7a6a4a,0,.7);s.add(s.mask([(2.98,2.70),(3.22,2.70),(3.20,2.36),(3.10,2.28),(3.0,2.36)]),0xa88a58,0,.01,.7)
    s.box(M-.70,1.02,M+.70,1.14,0x1b2420,.07,.03);s.box(M-.66,1.045,M+.66,1.115,0xc9cfca,.03,.03);[s.box(M+q*.46-.06,.96,M+q*.46+.06,1.20,0x55796c,.05,.03) for q in(-1,1)];s.box(M-.55,H-.22,M+.55,H-.08,0xe8ece4,.03,.02);s.box(M-.48,H-.19,M+.48,H-.11,0x3a7a64,.0,.01);seam(s,w=.03);s.dirt(.16,2.6,4);save(s,'ep1a09',sat=1.02,mean=112,con=1.13)
def md6():
    """마지막 봉인: 금 간 왕궁 문을 굵은 사슬이 엇갈려 죄고, 틈으로 불빛이 샌다"""
    s=Surf(0x120e1a,905,wall=True);leaf(s,0x584c66);rs=np.random.RandomState(5)
    def f(X,d):
        for y0,y1 in((.20,1.02),(1.20,H-.22)):R(s,X,.22,y0,2.04,y1,0x443a52,-.02,.03);R(s,X,.32,y0+.10,1.94,y1-.10,0x64566f,.03,.04)
        bolts(s,[(X(x),y) for x in(.14,2.12) for y in np.linspace(.2,H-.2,7)],.034,0x9a8658)
    both(f)
    for P_ in([(M,.0),(M-.06,.7),(M+.10,1.3),(M-.14,1.9),(M+.06,2.5),(M,H)],[(M+.10,1.3),(3.1,1.05),(3.5,.5)],[(M-.14,1.9),(1.3,2.2),(.7,2.7)],[(M-.06,.7),(1.4,.6),(.9,.2)]):s.line(P_,.12,0x0c0912,-.04,1,.03);s.line(P_,.060,0xe06a30,0);s.line(P_,.022,0xffd090,0)
    chains(s,[(.05,2.65),(1.4,1.95),(M,1.50),(3.1,1.05),(T-.05,.45)],.13);chains(s,[(.05,.45),(1.4,1.05),(M,1.50),(3.1,1.95),(T-.05,2.65)],.13)
    D_=lambda q:s.mask([(M+q*math.cos(a),1.50+q*math.sin(a)) for a in np.linspace(0,6.2832,40)]);s.add(D_(.42),0x0f0c14,.02,.03,1,set_h=.14);s.add(D_(.37),0x8a7f96,.05,.06,1,set_h=.18);s.disc(M,1.50,.26,0x4c4358,-.01,.02);s.disc(M,1.55,.065,0xffa050,-.02,.01);s.add(s.mask([(M-.035,1.53),(M+.035,1.53),(M+.06,1.36),(M-.06,1.36)]),0xffa050,-.02,.01);vlum(s,M,1.5,1.2,0xff7030,.13);s.dirt(.16,2.6,4);save(s,'dist06',sat=1.12,mean=74,con=1.18)
def md5():
    """일곱 자물쇠 문: 검은 돌 두 짝, 세로로 늘어선 일곱 빛틈"""
    s=Surf(0x171110,906,wall=True);leaf(s,0x51453f);ph(s,'castle_wall_slates',2.25,0x51453f,.05,.8,.0,m=(np.full((S,S),.30,np.float32),(0,S,0,S)))
    def f(X,d):
        R(s,X,.14,.14,2.14,H-.14,0x3a312d,-.02,.03);R(s,X,.24,.24,2.04,H-.24,0x5a4d46,.03,.04)
        for i,x in enumerate((.56,1.10,1.64)):R(s,X,x-.15,.44,x+.15,H-.44,0x2a2220,-.02,.03);R(s,X,x-.055,.58,x+.055,H-.58,0xff7a34,-.03,.01);R(s,X,x-.022,.64,x+.022,H-.64,0xffe0a0,0,.004);[R(s,X,x-.13,.60+k*.29,x+.13,.65+k*.29,0x6a5c54,.05,.02) for k in range(7)]
    both(f);s.box(M-.20,.30,M+.20,H-.30,0x15100f,.05,.04);s.box(M-.15,.36,M+.15,H-.36,0x6a5c54,.04,.04)
    for k in range(7):y=.60+k*.315;s.disc(M,y,.105,0x15100f,.03,.02);s.disc(M,y,.082,0xb06a34,.03,.03);s.disc(M,y+.012,.026,0xffd890,-.01,.006);s.box(M-.012,y-.045,M+.012,y+.01,0xffd890,-.01,.004)
    for x in(.56,1.10,1.64):vlum(s,x,1.5,.5,0xff6a28,.07);vlum(s,T-x,1.5,.5,0xff6a28,.07)
    s.dirt(.18,2.6,4);save(s,'dist05',sat=1.12,mean=72,con=1.18)
def md4():
    """묘지 쇠문: 창살 두 짝에 새긴 날개 문장, 안개 낀 어둠"""
    s=Surf(0x1a2628,907,wall=True);yy=np.linspace(1,0,s.c.shape[0],dtype=np.float32)[:,None]*H;n=cv2.resize(fbm(2.2,61,5,(2,1)),(s.c.shape[1],s.c.shape[0]));k=np.clip((1.3-yy)/1.3,0,1)*np.clip(n*1.6-.2,0,1);s.c=(s.c+(rgb(0x6f949a)-s.c)*(k*.75)[...,None]).astype(np.float32)
    for x,h_ in((.9,.62),(1.5,.44),(3.0,.52),(3.7,.70)):s.add(s.mask([(x-.17,0),(x+.17,0),(x+.17,h_*.75),(x+.10,h_),(x-.10,h_),(x-.17,h_*.75)]),0x2f4246,.01,.02)
    def f(X,d):
        R(s,X,.05,.06,.19,H-.06,0x3c464a,.08,.05);R(s,X,2.08,.06,2.21,H-.10,0x3c464a,.08,.05)
        for y in(.22,.98,H-.42):R(s,X,.10,y,2.18,y+.10,0x4a565a,.07,.04)
        for i in range(7):x=.42+i*.26;R(s,X,x-.030,.10,x+.030,H-.20,0x4a565a,.06,.03);Pg(s,X,[(x-.07,H-.22),(x+.07,H-.22),(x,H-.02)],0x5d6b70,.06,.02)
        for i in range(6):x=.55+i*.26;s.line([(X(x+.09*math.cos(t)),.60+.24*math.sin(t)) for t in np.linspace(0,6.28,26)],.030,0x4a565a,.05,1,.012)
    both(f);y=1.62
    for w,c in((.13,0x10181a),(.075,0x9fc4cc)):
        ring(s,M,y,.62,w,c,.05);s.line([(M,y-.50),(M,y+.50)],w*1.2,c,.04,1,.02)
        for q in(-1,1):
            for j in range(4):s.line([(M+q*.06,y+.03-j*.10),(M+q*(.27-.02*j),y+.15-j*.085),(M+q*(.47-.065*j),y+.32-j*.11)],w*(.95-.10*j),c,.04,1,.02)
    seam(s,w=.03);s.dirt(.18,2.6,4);save(s,'dist04',sat=1.04,mean=76,con=1.18)
def md3():
    """불탄 성문: 쇠띠를 두른 숯 널, 뚫린 자리로 보이는 불빛"""
    s=Surf(0xc05a24,908,wall=True);rs=np.random.RandomState(7);n=cv2.resize(fbm(2.4,71,5),(s.c.shape[1],s.c.shape[0]));s.c=(s.c*(.5+.9*n[...,None])).astype(np.float32)
    for q in range(2):planks(s,.05+q*2.23,2.22+q*2.23,.06,H-.05,6,0x54443a,rs)
    for x,y,r_ in((1.45,2.35,.30),(3.35,.85,.34),(2.9,2.55,.20),(.62,.70,.18)):
        A=np.linspace(0,6.28,14)[:-1];Q=[(x+r_*rs.uniform(.65,1.15)*math.cos(a),y+r_*rs.uniform(.8,1.4)*math.sin(a)) for a in A];s.add(s.mask([(x+(u-x)*1.28,y+(v-y)*1.24) for u,v in Q]),0x1a1311,-.01,.03);s.add(s.mask(Q),0x2a1410,-.12,.02);s.add(s.mask([(x+(u-x)*.74,y+(v-y)*.78-.02) for u,v in Q]),0xff8a3c,0,.02);s.add(s.mask([(x+(u-x)*.40,y+(v-y)*.44-.04) for u,v in Q]),0xffd890,0,.02);vlum(s,x,y,.6,0xff7030,.10)
    for y in(.36,1.44,H-.52):
        for z in(.05,2.28):s.box(z,y,z+2.17,y+.17,0x4a4644,.06,.03);bolts(s,[(z+.18+i*.45,y+.085) for i in range(5)],.036,0x9a9490)
    for q in(-1,1):ring(s,M+q*.38,1.16,.15,.050,0x8f8984,.07)
    m=cv2.resize(fbm(3,73,6),(s.c.shape[1],s.c.shape[0]));k=np.clip((m-.56)/.14,0,1)*.55;s.c=(s.c*(1-k[...,None])+rgb(0x14100e)*k[...,None]).astype(np.float32);seam(s,w=.04);s.dirt(.18,2.6,4);save(s,'dist03',sat=1.0,mean=74,con=1.18)
def md2():
    """늪의 수문: 이끼 낀 널 두 짝, 물금과 북쪽 화살표"""
    s=Surf(0x16262a,909,wall=True);rs=np.random.RandomState(8)
    for q in range(2):planks(s,.05+q*2.23,2.22+q*2.23,.06,H-.05,5,0x5f6250,rs)
    for z in(.05,2.28):
        for y in(.44,H-.50):s.box(z,y,z+2.17,y+.19,0x3f4a48,.06,.03);bolts(s,[(z+.20+i*.59,y+.095) for i in range(4)],.038,0x8a9a94)
    s.line([(.20,.70),(2.06,H-.56)],.15,0x4a4d40,.05,1,.04);s.line([(T-.20,.70),(T-2.06,H-.56)],.15,0x4a4d40,.05,1,.04)
    y=1.60;s.disc(M,y,.60,0x101c1e,.06,.03);s.disc(M,y,.54,0x6f8684,.05,.06);s.disc(M,y,.44,0x334a4c,-.01,.02);s.add(s.mask([(M,y+.50),(M+.17,y+.08),(M,y-.02),(M-.17,y+.08)]),0xc8fff0,.03,.02);s.add(s.mask([(M,y-.36),(M+.09,y-.02),(M-.09,y-.02)]),0x8aa6a2,.02,.02);vlum(s,M,y+.2,.7,0x8af0d8,.12)
    yy=np.linspace(1,0,s.c.shape[0],dtype=np.float32)[:,None]*H;n=cv2.resize(fbm(3,81,6),(s.c.shape[1],s.c.shape[0]));g=cv2.resize(fbm(60,83,2),(s.c.shape[1],s.c.shape[0]));k=np.clip((n-.36-yy*.13)/.06,0,1)*.88;s.c=(s.c*(1-k[...,None])+rgb(0x5d7a4c)*(.5+.9*g)[...,None]*k[...,None]).astype(np.float32);s.line([(0,.40),(T,.40)],.03,0x9ac6be,0,.6)
    for i in range(9):x=.3+i*.48;L=rs.uniform(.25,.6);s.line([(x,H),(x+.03,H-L*.5),(x-.02,H-L)],.05,0x55704a,.03,1,.02)
    seam(s,w=.035);s.dirt(.16,2.6,4);save(s,'dist02',sat=1.06,mean=82,con=1.17)
def md1():
    """거미줄 문: 뼈로 엮은 문틀에 두껍게 친 거미줄, 한가운데 보라 수정"""
    s=Surf(0x120e18,910,wall=True);ph(s,'rock_wall_10',2.25,0x3f364a,.08,.9,.05);s.box(.30,.0,T-.30,H-.28,0x0d0a12,-.10,.05)
    def f(X,d):
        for k,(x,l) in enumerate(((.24,H-.30),)):s.line([(X(x+.10),.0),(X(x),.9),(X(x+.04),1.9),(X(x+.42),H-.24),(X(1.3),H-.08)],.24,0x1a1420,.07,1,.06);s.line([(X(x+.10),.0),(X(x),.9),(X(x+.04),1.9),(X(x+.42),H-.24),(X(1.3),H-.08)],.17,0xc4b99e,.07,1,.07)
        for j in range(5):y=.35+j*.48;s.line([(X(.26),y),(X(.70),y+.12),(X(1.02),y-.04)],.095,0x1a1420,.06,1,.04);s.line([(X(.26),y),(X(.70),y+.12),(X(1.02),y-.04)],.060,0xb8ad94,.05,1,.04)
    both(f);c=(M,1.50);n=18;A=[i*2*math.pi/n+.09 for i in range(n)];E_=lambda a:min(1.95/max(.02,abs(math.cos(a))),(1.42 if math.sin(a)>0 else 1.46)/max(.02,abs(math.sin(a))))
    for w,cc in((.040,0x17121e),(.018,0xd6cfe2)):
        for a in A:s.line([c,P(*c,E_(a),a)],w,cc,.03,1,.01)
        for r_ in(.18,.32,.46,.60,.75,.90):
            for i in range(n):
                a,b=A[i],A[(i+1)%n]+(6.2832 if i==n-1 else 0);r0,r1=r_*min(1.8,E_(a)),r_*min(1.8,E_(b));s.line([P(*c,(r0+(r1-r0)*q)*(1-.10*math.sin(math.pi*q)),a+(b-a)*q) for q in np.linspace(0,1,8)],w,cc,.03,1,.01)
    s.add(s.mask([(M,1.98),(M+.20,1.62),(M+.13,1.10),(M-.13,1.10),(M-.20,1.62)]),0x17121e,.05,.03);s.add(s.mask([(M,1.92),(M+.155,1.61),(M+.10,1.15),(M-.10,1.15),(M-.155,1.61)]),0x9a68e0,.06,.05);s.add(s.mask([(M-.02,1.86),(M+.03,1.60),(M-.02,1.18),(M-.09,1.60)]),0xe0c4ff,.02,.02);vlum(s,M,1.5,.8,0xa070ff,.13);save(s,'dist01',sat=1.08,mean=66,con=1.18)
def md0():
    """정원 덩굴문: 흰 쇠살 두 짝에 새긴 천사, 검은 뿌리와 시든 장미가 감았다"""
    s=Surf(0x1c2618,911,wall=True);n=cv2.resize(fbm(3,91,5),(s.c.shape[1],s.c.shape[0]));s.c=(rgb(0x33432a)[None,None]*(.45+.9*n[...,None])).astype(np.float32);rs=np.random.RandomState(9)
    def f(X,d):
        R(s,X,.06,.06,.20,H-.06,0xb9b6a2,.08,.05);R(s,X,2.08,.06,2.21,H-.06,0xb9b6a2,.08,.05)
        for y in(.16,.86,H-.26):R(s,X,.10,y,2.18,y+.11,0xa8a592,.07,.04)
        for i in range(5):x=.52+i*.34;R(s,X,x-.028,.20,x+.028,H-.20,0xb9b6a2,.06,.03)
        for i in range(4):x=.69+i*.34;s.line([(X(x+.12*math.cos(t)),.52+.22*math.sin(t)) for t in np.linspace(0,6.28,24)],.032,0xa8a592,.05,1,.012)
    both(f)
    for q in(-1,1):wing(s,lambda x,q=q:M+q*x,.30,1.36,1,0xd9d6c4,0xb9b6a2,6,.98,.05)
    s.disc(M,2.12,.17,0x2a2f22,.05,.03);s.disc(M,2.12,.145,0xd9d6c4,.05,.06);s.add(s.mask([(M-.17,1.94),(M+.17,1.94),(M+.30,1.02),(M-.30,1.02)]),0x2a2f22,.04,.03);s.add(s.mask([(M-.14,1.92),(M+.14,1.92),(M+.26,1.05),(M-.26,1.05)]),0xcac7b4,.05,.05);[s.line([(M+u*.4,1.88),(M+u,1.08)],.020,0x8f8c7a,-.01) for u in(-.14,0,.14)];ring(s,M,2.12,.27,.030,0xd8b868,.05)
    for x0,sg,y0 in((.1,1,.0),(T-.1,-1,.0),(.1,1,1.2),(T-.1,-1,1.5)):
        P_=[(x0,y0)];a=1.0
        for _ in range(12):a+=rs.uniform(-.45,.40);P_.append((P_[-1][0]+sg*.17*math.cos(a),P_[-1][1]+.17*abs(math.sin(a))))
        s.line(P_,.115,0x0e0c0a,.07,1,.04);s.line(P_,.070,0x3a332b,.06,1,.05)
        for i in range(2,12,2):
            x,y=P_[i];a=rs.uniform(0,6.28);[s.add(s.mask([(x+.03*math.cos(b)+.12*t*math.cos(b)-w_*math.sin(b),y+.03*math.sin(b)+.12*t*math.sin(b)+w_*math.cos(b)) for t,w_ in((0,0),(.5,.045),(1,0),(.5,-.045))]),0x5f7a42,.03,.02) for b in(a,a+2.2)]
        for i in(4,9):
            x,y=P_[i];c_=int(rs.choice((0x8d5a62,0xa88a8a)));[s.disc(x+.055*math.cos(b),y+.055*math.sin(b),.058,c_,.04,.03) for b in np.linspace(0,6.28,6)[:-1]];s.disc(x,y,.038,0x4a2c34,.02,.02)
    seam(s,w=.03);s.dirt(.14,2.6,4);save(s,'dist00',sat=1.02,mean=90,con=1.16)
ALL=dict(ep1a11=m11,ep1a10=m10,ep1a09b=m9b,ep1a09=m09a,dist06=md6,dist05=md5,dist04=md4,dist03=md3,dist02=md2,dist01=md1,dist00=md0)
if __name__=='__main__':
    for n in([x for x in sys.argv[1:] if x!='-b'] or ([] if '-b' in sys.argv else ALL)):ALL[n]()
    if '-b' in sys.argv:board([n for n in ALL if os.path.exists(f'{OUT}/{n}.webp')],'/tmp/w/r17/sheets/doors1.jpg',cols=3)
