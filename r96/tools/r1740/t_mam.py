# 맘몬 두 지역 바닥·벽: ep1b06 금고(검은 화강암과 황동 줄눈 · 대못 박은 강철 벽 · 대여 금고 벽) · ep1b06b 눈보라 속 산장(눈밭 · 통나무 벽 · 눈에 덮인 널길 · 눈 쌓인 지붕)
from t_p1 import *
from t_p2 import shine,mix,studs
BR,BR2,BRD=0xb08a48,0xd2ad66,0x6e5429
def coinf(s,x,y,r,c=BR,dh=.012):
    """바닥에 박힌 동전: 어느 것이나 같은 여우 얼굴이 위다"""
    s.disc(x,y,r*1.10,0x15171b,-.012,.01);s.disc(x,y,r,BRD,dh,.012);s.disc(x,y,r*.86,c,dh*.3,.010);s.add(s.mask([(x-r*.46,y+r*.50),(x-r*.28,y-r*.02),(x,y-r*.52),(x+r*.28,y-r*.02),(x+r*.46,y+r*.50),(x+r*.16,y+r*.20),(x-r*.16,y+r*.20)]),BRD,-.004,.006)
def v_floor():
    """금고 바닥: 검은 화강암 큰 판, 황동 줄눈, 판 모서리마다 박힌 동전, 칼날 지폐가 긁고 간 홈"""
    s=Surf(0x2a2d33,901);ph(s,'marble_01',2.25,0x42464e,.0,.9,.0);s.grid(1.125,pal=(0x565b64,0x4a4f58,0x606570),chk=True,gap=.030,dh=.012,bevel=.014,grout=.35,mask=np.full((S,S),.78,np.float32));rs=np.random.RandomState(51)
    ph(s,'concrete_floor_worn_001',2.25,0x575c66,.04,.8,.008,m=(np.full((S,S),.26,np.float32),(0,S,0,S)))
    for k in(0,2.25,4.5):s.line([(k,0),(k,T)],.034,BR,.010,.80,.008);s.line([(0,k),(T,k)],.034,BR,.010,.80,.008)
    x=y=2.25;s.line([(x-.50,y),(x,y-.50),(x+.50,y),(x,y+.50),(x-.50,y)],.016,BRD,.004,.85,.004)
    for x,y in((0,0),(0,4.5),(4.5,0),(4.5,4.5),(2.25,2.25)):s.disc(x,y,.17,0x1b1d22,-.004,.01);coinf(s,x,y,.135,BR2)
    shine(s,9,rs,0xaab4c4,.10,(.6,1.6),.05)
    for _ in range(9):   # 지폐가 스친 홈: 곧고 가늘고 한쪽만 밝다
        x,y=rs.uniform(.1,T-.1,2);a=rs.choice((.55,.70,2.4))+rs.uniform(-.12,.12);l=rs.uniform(.22,.60);P=[(x,y),(x+l*math.cos(a),y+l*math.sin(a))];s.line(P,.020,0x14161a,-.014,.9,.004);s.line([(u+.012,v+.012) for u,v in P],.008,0x9aa4b2,.004,.7)
    s.cracks(3,3,.014,1.0,dark=.4);s.dirt(.20,2.4,3,color=0x33363c);s.tone(.88+.24*fbm(1.5,6,4));return s.finish(sat=1.02,mean=108,con=1.16)
def v_floor2():
    """안쪽 금고 바닥: 같은 화강암에 갈래길 무늬가 황동으로 새겨졌다. 어디로 가도 가운데로 모인다"""
    return v_floor()
def v_wall():
    """금고 벽: 대못 박은 강철판, 황동 띠, 갈라진 이음매로 새는 찬 빛"""
    s=Surf(0x3b424b,902,wall=True);rs=np.random.RandomState(52);ph(s,'metal_plate',2.25,0x59626d,.05,.8,.01)
    for i in range(4):
        x0=i*1.125
        for y0,y1,c in((.40,1.36,0x5b6570),(1.42,2.30,0x525b66)):
            s.box(x0+.028,y0,x0+1.125-.028,y1,int(c),.05,.022,.90)
            for u in np.linspace(x0+.11,x0+1.015,5):[s.disc(u,v,.026,0x8792a0,.022,.018) for v in(y0+.075,y1-.075)]
            [s.disc(u,(y0+y1)/2,.026,0x8792a0,.022,.018) for u in(x0+.11,x0+1.015)]
        if i%2:s.line([(x0+.22,.55),(x0+.90,1.20)],.050,0x49525c,.026,.9,.014);s.line([(x0+.90,.55),(x0+.22,1.20)],.050,0x49525c,.026,.9,.014)
        else:   # 가운데 여우 얼굴 방패
            x,y=x0+.5625,.88;s.disc(x,y,.25,0x2b3037,-.01,.012);s.disc(x,y,.225,BR,.040,.016);s.disc(x,y,.185,0x4a3a22,-.012,.010);s.add(s.mask([(x-.105,y+.135),(x-.078,y+.0),(x,y-.135),(x+.078,y+.0),(x+.105,y+.135),(x+.040,y+.055),(x-.040,y+.055)]),BR2,.034,.012);[s.disc(x+q*.036,y+.012,.012,0x2a1c0c,-.02,.004) for q in(-1,1)]
    s.box(0,1.36,T,1.42,BR,.075,.024);s.box(0,2.30,T,2.44,0x6b7683,.10,.034);s.box(0,2.44,T,2.62,0x3a424c,.05,.024);s.box(0,2.345,T,2.375,BR,.030,.010);s.box(0,.30,T,.40,BR,.070,.026);s.box(0,0,T,.30,0x2f353d,.06,.026);studs(s,.15,18,.030,0x707b88)
    for x,sd in((1.125,1),(3.375,2)):   # 갈라진 이음매
        P=[(x+.030*math.sin(q*3.1+sd)+.012*math.sin(q*9),.42+1.86*q) for q in np.linspace(0,1,15)];W=[.012+.034*math.sin(math.pi*q)**1.5 for q in np.linspace(0,1,15)];s.add(s.mask([(u-w-.022,v) for(u,v),w in zip(P,W)]+[(u+w+.022,v) for(u,v),w in list(zip(P,W))[::-1]]),0x20252c,-.02,.006);s.add(s.mask([(u-w,v) for(u,v),w in zip(P,W)]+[(u+w,v) for(u,v),w in list(zip(P,W))[::-1]]),0xcfe2f6,.0,.0);halo(s,x,1.35,.55,0x7ea4cc,.11);s.line([(u+w+.026,v) for(u,v),w in zip(P,W)],.012,0x9aa7b6,.01,.8)
    s.dirt(.24,2.2,3,color=0x31363d,stretch=(.7,1.8));feet(s,.26);return s.finish(sat=1.04,mean=98,con=1.18)
def v_boxes():
    """대여 금고 벽: 번호판과 열쇠 구멍이 줄지었고 손잡이마다 가격표가 걸렸다"""
    s=Surf(0x2c3138,903,wall=True);rs=np.random.RandomState(53);W=T/10;H=.300;y0=.36
    for j in range(6):
        for i in range(10):
            x=i*W;y=y0+j*H;c=(0x606a76,0x57616c,0x68727e)[(i*3+j*2)%3];op=(i,j) in((2,3),(6,1),(8,4),(4,0))
            if op:s.box(x+.022,y+.020,x+W-.022,y+H-.020,0x14171c,-.05,.012);s.box(x+.05,y+.02,x+W-.05,y+.07,0x3a414a,.02,.01);continue
            s.box(x+.018,y+.016,x+W-.018,y+H-.016,c,.045,.016,.94);s.box(x+W*.30,y+H*.62,x+W*.70,y+H*.82,BR,.018,.006);[s.line([(x+W*(.36+.09*k),y+H*.66),(x+W*(.36+.09*k),y+H*.78)],.010,0x3a2c14,-.004) for k in range(4) if (i+j+k)%4];[s.disc(x+W*q,y+H*.32,.024,BR2,.014,.008) for q in(.32,.68)];[s.line([(x+W*q,y+H*.27),(x+W*q,y+H*.36)],.008,0x20180c,-.008) for q in(.32,.68)]
            if (i*7+j*3)%5==0:X=x+W*.5+rs.uniform(-.02,.02);s.line([(X,y+H*.30),(X+.01,y+H*.10)],.008,0x8c2020,.010);s.add(s.mask([(X-.045,y-.10),(X+.050,y-.095),(X+.052,y+.02),(X+.02,y+.050),(X-.02,y+.048),(X-.045,y+.018)]),0xcfc09a,.030,.008);s.line([(X-.028,y-.045),(X+.030,y-.042)],.012,0x4a3a2c,.0);s.line([(X-.028,y-.015),(X+.012,y-.013)],.010,0x4a3a2c,.0)
    s.box(0,0,T,.36,0x2f353d,.08,.03);s.box(0,.31,T,.37,BR,.05,.018);s.box(0,2.16,T,2.34,0x6b7683,.10,.034);s.box(0,2.34,T,2.62,0x3a424c,.05,.024);s.box(0,2.22,T,2.255,BR,.030,.010);studs(s,2.48,14,.034,0x7e8a98);studs(s,.16,18,.030,0x707b88)
    s.dirt(.24,2.2,3,color=0x31363d,stretch=(.7,1.8));feet(s,.26);return s.finish(sat=1.04,mean=98,con=1.18)
# ── ep1b06b ──
SN,SN2,SN3=0xccd8e6,0xb2c2d6,0x90a4bc
def b_floor():
    """바람이 쓸고 간 눈밭: 잔물결, 파인 골의 푸른 그늘, 눈 밑으로 비치는 마른 풀"""
    s=Surf(SN2,911);rs=np.random.RandomState(54);n=fbm(2,151,5);w=fbm(6,152,4,stretch=(.35,1.5));s.c*=(.84+.18*n+.12*w)[...,None]
    X=np.linspace(0,1,S,dtype=np.float32)[None]*2*np.pi;Y=np.linspace(0,1,S,dtype=np.float32)[:,None]*2*np.pi;rp=np.sin(2*Y+X+5.0*fbm(2,153,3)*2);k=np.clip(rp*.5+.5,0,1);q=np.sin(17*Y+4*X+9*fbm(3,158,3))*.5+.5;s.c*=(.95+.06*k+.018*q)[...,None];s.h+=(k*.012+q*.003).astype(np.float32);s.c+=(rgb(SN3)-s.c)*(np.clip((.22-k)/.22,0,1)*.16)[...,None]
    st=fbm(4,157,5,stretch=(2.0,.15));s.c+=(rgb(0xf4f8ff)-s.c)*(np.clip((st-.60)/.10,0,1)*np.clip((k-.35)/.4,0,1)*.24)[...,None]   # 바람 한 방향으로 누운 짧은 눈 결
    for _ in range(46):x,y=rs.uniform(0,T,2);l=rs.uniform(.06,.15);a=rs.uniform(-2.0,-1.1);s.line([(x,y),(x+l*.5*math.cos(a),y+l*.5*math.sin(a)),(x+l*math.cos(a+.4),y+l*math.sin(a+.4))],.012,int(rs.choice((0x7a705a,0x655c4c,0x8a8068))),.010,.8)
    for _ in range(30):x,y=rs.uniform(0,T,2);r=rs.uniform(.012,.026);s.disc(x,y,r,0xe6eef6,.008,.01)
    return s.finish(sat=1.0,mean=152,con=1.06)
def logs(s,rs,y0=0,y1=2.62,h=.30,pal=(0x6b5240,0x5c4636,0x775d48)):
    y=y0;j=0
    while y<y1-.02:
        c=np.clip(rgb(int(rs.choice(pal)))*rs.uniform(.86,1.10),0,1);s.box(0,y+.012,T,min(y1,y+h-.012),c,.085,.085,.95);[s.line([(x,y+h*q+.010*math.sin(x*2.3+j)) for x in np.linspace(0,T,24)],.010,0x3a2b20,-.010,.6) for q in(.28,.52,.72)]
        for _ in range(3):x=rs.uniform(.2,T-.2);s.disc(x,y+h*rs.uniform(.35,.65),.040,0x463426,-.004,.01,1,.028);s.disc(x,y+h*.5,.018,0x2c2018,-.004,.006,.6,.012)
        s.box(0,y-.014,T,y+.016,0x9a9182,.004,.008,.75);y+=h;j+=1
def b_wall():
    """산장의 통나무 벽: 이음 기둥, 눈이 비집고 든 틈, 처마 끝 고드름"""
    s=Surf(0x4a3a2e,912,wall=True);rs=np.random.RandomState(55);logs(s,rs)
    for x in(0,2.25,4.5):s.box(max(0,x-.13),0,min(T,x+.13),2.40,0x5a4535,.10,.05);[s.disc(min(T-.02,max(.02,x)),y,.055,0x8a6e54,.02,.02) for y in(.3,.9,1.5,2.1)]
    # 창 하나: 깨진 유리와 창턱의 눈
    for x in(1.125,):
        s.box(x-.42,.92,x+.42,1.84,0x3b2d22,.05,.03);s.box(x-.34,1.00,x+.34,1.76,0x23303f,-.05,.02);s.add(s.mask([(x-.34,1.00),(x+.02,1.00),(x-.12,1.30),(x-.34,1.46)]),0x6b86a4,.01,.004);s.add(s.mask([(x+.34,1.76),(x+.34,1.42),(x+.16,1.60),(x+.06,1.76)]),0x7d98b6,.01,.004);s.box(x-.02,1.00,x+.02,1.76,0x4a392b,.04,.012);s.box(x-.34,1.36,x+.34,1.40,0x4a392b,.04,.012);halo(s,x,1.38,.7,0x7fa2cc,.10)
        s.add(s.mask([(x-.50,.90)]+[(x-.50+1.0*q,1.02+.055*math.sin(q*3.1)+.018*math.sin(q*13)) for q in np.linspace(0,1,14)]+[(x+.50,.90)]),SN,.09,.05)
    s.line([(3.0,1.62),(3.0,1.40)],.016,0x2a2119,.02);s.disc(3.0,1.30,.12,0x6a5a3a,.03,.02);s.disc(3.0,1.30,.085,0x3b2d22,-.02,.012)   # 빈 못걸이에 남은 소쿠리 고리
    P=[(0,0)]+[(x,.24+.10*math.sin(x*2.8+.5)+.05*math.sin(x*6.98)) for x in np.linspace(0,T,60)]+[(T,0)];s.add(s.mask(P),SN2,.10,.08);P=[(0,2.80)]+[(x,2.38-.05*abs(math.sin(x*2.1*1.33))-.03*math.sin(x*6.98)) for x in np.linspace(0,T,70)]+[(T,2.80)];s.add(s.mask(P),SN,.12,.08)
    for x in np.arange(.10,T,.155):l=rs.uniform(.08,.30);y=2.36;s.add(s.mask([(x-.024,y),(x+.024,y),(x+.004,y-l),(x-.004,y-l)]),0xbdd2e8,.03,.012)
    s.dirt(.18,2.2,3,color=0x3a3029,stretch=(.7,1.8));return s.finish(sat=1.04,mean=100,con=1.16)
def b_path():
    """눈에 반쯤 덮인 마룻널: 산장 바닥이 눈밭까지 이어진다"""
    s=Surf(0x4c3a2c,913);rs=np.random.RandomState(56);s.boards(.375,(0x7b6049,0x6b523e,0x8a6d54),'x',.024,(1.5,3.0),.03,.26);n=fbm(2,154,5);k=(np.clip((n-.48)/.10,0,1)*.94)[...,None];s.c=s.c*(1-k)+rgb(SN2)*(.86+.24*fbm(9,155,3)[...,None])*k;s.h=(s.h*(1-.92*k[...,0])+k[...,0]*.055).astype(np.float32);s.dirt(.14,2.4,3);return s.finish(sat=1.0,mean=118,con=1.12)
def b_top():
    """눈이 두껍게 쌓인 지붕과 둔덕: 부드러운 언덕, 푸른 골, 드러난 너와 몇 장"""
    s=Surf(SN,914);rs=np.random.RandomState(57);n=fbm(2,156,5);m=fbm(5,157,4);s.h+=(n*.12+m*.03).astype(np.float32);s.c*=(.80+.22*n+.08*m)[...,None];s.c+=(rgb(SN3)-s.c)*(np.clip((.42-n)/.42,0,1)*.62)[...,None]
    for _ in range(9):x,y=rs.uniform(.2,T-.5,2);a=rs.uniform(-.3,.3);w,h=rs.uniform(.16,.26),rs.uniform(.26,.42);P=[(x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a)) for u,v in((0,0),(w,0),(w,h),(0,h))];s.add(s.mask(P),int(rs.choice((0x5c4a3c,0x6a5646,0x4e3f33))),.03,.02,.92)
    for _ in range(60):x,y=rs.uniform(0,T,2);s.disc(x,y,rs.uniform(.012,.03),0xe6eef6,.01,.01)
    return s.finish(sat=1.0,mean=126,con=1.12)
LOOKSM={'p2x':(v_floor,v_wall),'p2y':(v_floor,v_boxes),'p2z':(b_floor,b_wall)};TOPSM={'p2z2':(b_path,b_top)};GROUNDSM={'mm-g-snow':b_floor}
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x!='-s'] or list(LOOKSM)+list(TOPSM)
    for n in a:f,w=(LOOKSM.get(n) or TOPSM[n]);look(n,rim(f()),rim(w()) if n in TOPSM else w());print(n,flush=True)
    o=Image.new('RGB',(4*604,2*604))
    for i,n in enumerate([n for n in list(LOOKSM)+list(TOPSM) if os.path.exists(f'/tmp/w/bl/tiles/{n}.webp')]):
        im=Image.open(f'/tmp/w/bl/tiles/{n}.webp').convert('RGB');w=im.width//2;[o.paste(im.crop((k*w,0,k*w+w,im.height)).resize((600,600)),(i*604,k*604)) for k in(0,1)]
    o.save('/tmp/w/r17/sheets/t_mam.jpg',quality=88)
