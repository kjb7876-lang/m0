# 속 빈 기둥을 감싸는 덩어리의 옆면·윗면(맘몬의 금고 대여금고 더미 · 원형 발판 공동의 연산 기둥). 옆면 한 장이 남·동 두 면에 그대로 들어가 모서리에서 결이 이어진다
from tilekit import *
W,H=3.30,3.78
def out(s,name,w,h,tint,mean,ao=.8):
    o=s.finish(ao=ao);n=1024/T;o=o[int(1024-h*n):,:int(w*n)] if s.wall else o[:int(w*n),:int(w*n)];o=o*(mean/255/o.mean())*np.array(tint,np.float32)/255;x=512;y=int(round(512*h/w)) if s.wall else 512
    o=cv2.resize(np.clip(o,0,1),(x,y),interpolation=cv2.INTER_AREA);Image.fromarray((o*255+.5).astype(np.uint8)).save(f'/tmp/w/bl/decal/{name}.webp',quality=92,method=5);print(name,x,y,o.mean()*255)
def vaultside(seed=371):
    s=Surf(0x2c2620,seed,wall=True);rs=s.rs;e=.13;nx,ny=6,6;w=(W-2*e)/nx;y00=.30;h=(H-.24-y00)/ny
    for j in range(ny):
        for i in range(nx):
            x0,y0=e+i*w+.020,y00+j*h+.020;x1,y1=x0+w-.040,y0+h-.040;c=rgb(int(rs.choice((0x8b6f3e,0x7f6538,0x957846,0x86693a))))*(1+rs.uniform(-.05,.05));s.add(s.mask(s.rect(x0,y0,x1,y1)),c,.024,.035);s.add(s.mask(s.rect(x0+.05,y0+.05,x1-.05,y1-.05)),c*1.06,-.006,.02);cx=(x0+x1)/2;s.box(cx-.10,y1-.21,cx+.10,y1-.12,0xb7ad92,.008,.01)
            for d in(-.07,.07): s.disc(cx+d,y0+.22,.036,0xb08f52,.014,.02);s.disc(cx+d,y0+.22,.014,0x15110d,-.01,.005)
    for x in(0,W-e): s.box(x,0,x+e,H,0x6e5630,.050,.035)
    s.box(0,0,W,.28,0x3a3028,.060,.035);s.box(0,H-.24,W,H,0x4c4a50,.070,.04);s.box(0,H-.26,W,H-.20,0xa88442,.078,.02)
    s.dirt(.22,2.4,3,0x2a1f16,lo=.5,hi=.95);out(s,'vaultside',W,H,(236,214,176),112)
def vaulttop(seed=372):
    s=Surf(0x35343a,seed);q=(W-.36)/2;rs=s.rs;s.box(0,0,W,W,0x3a393f,.0,.02);
    for a in(0,1):
        for b in(0,1): s.box(.18+a*q+.03,.18+b*q+.03,.18+(a+1)*q-.03,.18+(b+1)*q-.03,(0x55545b,0x504f56)[(a+b)%2],.030,.05)
    for r in((0,0,W,.12),(0,W-.12,W,W),(0,0,.12,W),(W-.12,0,W,W)): s.box(*r,0xa07c3c,.050,.04)
    c=W/2;s.disc(c,c,.62,0xa07c3c,.040,.04);s.disc(c,c,.53,0x47464d,.012,.04);s.box(c-.30,c-.045,c+.30,c+.045,0x2a292d,.040,.03);[s.disc(c+d,c,.075,0xa07c3c,.030,.03) for d in(-.30,.30)]
    [s.disc(x,y,.045,0x8f6f38,.020,.03) for x in(.32,W-.32) for y in(.32,W-.32)]
    s.tone(.92+.16*fbm(24,seed+1,3,(5,1)));s.dirt(.24,2.3,3,0x1c1a1c,lo=.45,hi=.95);out(s,'vaulttop',W,W,(232,222,206),74)
def coreside(seed=373):
    """연산 기둥: 가운데는 세로 방열판, 양옆은 두꺼운 강철 기둥, 그 사이에 푸른 빛줄기"""
    s=Surf(0x2b333b,seed,wall=True);f=fbm(5,seed,5);s.tone(.80+.35*f)
    for x in(0,W-.46): s.box(x,0,x+.46,H,0x5c6772,.060,.05);s.box(x+.12,.55,x+.34,H-.50,0x49545f,-.020,.03);bolts=[(x+.23,y) for y in(.44,H-.36)];[s.disc(a,b,.05,0x7b8793,.018,.02) for a,b in bolts]
    n=9;x0,x1=.62,W-.62;w=(x1-x0)/n;s.box(x0-.06,.42,x1+.06,H-.38,0x1c2228,-.03,.04)
    for i in range(n): s.box(x0+i*w+.035,.48,x0+(i+1)*w-.035,H-.44,(0x66727e,0x5e6a76)[i%2],.055,.05)
    for x in(.52,W-.56): s.box(x,.60,x+.04,H-.60,0x9ee6ee,.0,.0);m,(a,b,c,d)=s.mask(s.rect(x-.012,.60,x+.052,H-.60));s.lum[a:b,c:d]+=m*.30
    s.box(0,0,W,.36,0x333c45,.080,.05);s.box(0,H-.30,W,H,0x414c57,.080,.05)
    s.box(1.25,1.65,W-1.25,2.35,0x2f3841,.075,.04);s.box(1.33,1.73,W-1.33,2.27,0x10181d,-.01,.03)
    for k in range(5): s.line([(1.40+j*.055,2.0+.16*math.sin(j*.9+k)*(1 if k==2 else .0)+.0) for j in range(10)],.022,0x8fdfe6,0,.9) if k==2 else None
    s.dirt(.24,2.3,3,0x12171c,lo=.46,hi=.95);out(s,'coreside',W,H,(200,216,226),92)
def coretop(seed=374):
    s=Surf(0x38424c,seed);c=W/2;s.box(0,0,W,W,0x3a444e,.0,.02)
    for r in((0,0,W,.16),(0,W-.16,W,W),(0,0,.16,W),(W-.16,0,W,W)): s.box(*r,0x55616c,.050,.05)
    for a in(0,1):
        for b in(0,1):
            x,y=.30+a*(W/2-.10),.30+b*(W/2-.10);z=W/2-.50;s.box(x,y,x+z,y+z,0x4b5661,.030,.04)
            for i in range(6): s.box(x+.12,y+.12+i*(z-.24)/6+.035,x+z-.12,y+.12+(i+1)*(z-.24)/6-.035,0x161c21,-.030,.02)
    s.disc(c,c,.60,0x4b5661,.050,.05);s.disc(c,c,.40,0x1a2127,-.03,.04)
    for q in np.linspace(0,2*np.pi,90,endpoint=False): pass
    s.line([(c+.49*math.cos(q),c+.49*math.sin(q)) for q in np.linspace(0,6.3,90)],.05,0xa6ecf2,0,1);yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/U;s.lum+=.30*np.exp(-((np.hypot(xx-c,yy-c)-.49)/.035)**2)
    s.tone(.92+.16*fbm(24,seed+1,3));s.dirt(.24,2.3,3,0x12171c,lo=.45,hi=.95);out(s,'coretop',W,W,(200,216,226),84)
if __name__=='__main__': [f() for f in(vaultside,vaulttop,coreside,coretop) if len(sys.argv)<2 or f.__name__ in sys.argv[1:]]
