# 3부 문 여섯: 방공호 널문 · 겹성벽 · 총안 문 · 녹슨 손잡이 문 · 이주실 문 · 갑옷 두른 기억의 문
from door_p5 import *
from door_p4 import planks
def leaf(s,c,d=.03): [s.box(a,.06,b,H-.05,c,d,.04) for a,b in((.05,2.22),(2.28,T-.05))]
def k201():
    """방공호 널문: 통나무를 가로지르고 모래주머니를 괴었다"""
    s=Surf(0x2a2119,701,wall=True);rs=np.random.RandomState(4);planks(s,.05,2.22,.06,H-.05,5,0x67523a,rs);planks(s,2.28,T-.05,.06,H-.05,5,0x67523a,rs)
    for y in(.52,1.42,H-.62):s.box(.05,y,T-.05,y+.20,0x17120d,.03,.02);s.box(.05,y+.02,T-.05,y+.18,0x3d4032,.05,.03);bolts(s,[(.24+i*(T-.48)/9,y+.10) for i in range(10)],.032,0xa3a184)
    for q in(-1,1):s.line([(M+q*.24,.62),(M+q*1.95,H-.55)],.17,0x17120d,.04,1,.03);s.line([(M+q*.24,.62),(M+q*1.95,H-.55)],.12,0x57442f,.05,1,.05)
    for j in range(2):
        for i in range(9-j):
            x=(i+.5*j)*.56-.2;c=np.clip(rgb((0x8f8262,0x7d7154,0x9a8d6b)[(i+j)%3])*rs.uniform(.92,1.06),0,1);s.add(s.mask([(x+.28+.27*math.copysign(abs(math.cos(t))**.55,math.cos(t)),.14+j*.24+.13*math.copysign(abs(math.sin(t))**.6,math.sin(t))) for t in np.linspace(0,6.2832,28,endpoint=False)]),c,.12,.10)
    seam(s,w=.04);s.dirt(.24,2.6,4);save(s,'u201',sat=1.0,mean=92,con=1.15)
def k202():
    """겹성벽: 네모 성벽이 겹겹이 두른 강철 문, 틈마다 붉은 빛"""
    s=Surf(0x1b1f26,702,wall=True);cy=H/2+.02;leaf(s,0x4d5663)
    for i,(rx,ry) in enumerate(((2.06,H/2-.16),(1.60,H/2-.42),(1.12,H/2-.68),(.62,H/2-.94))):s.box(M-rx,cy-ry,M+rx,cy+ry,0x0c0e12,.03,.02);s.box(M-rx+.03,cy-ry+.03,M+rx-.03,cy+ry-.03,(0x667080,0x59636f,0x727d8c,0x4c5562)[i],.06,.05);bolts(s,[(M+a*(rx-.11),cy+b*(ry-.11)) for a in(-1,1) for b in(-1,1)]+[(M+a*(rx-.11),cy) for a in(-1,1)],.034,0xb4bfcc)
    s.box(M-.36,cy-.05,M+.36,cy+.05,0x0c0e12,-.03,.01);s.box(M-.30,cy-.022,M+.30,cy+.022,0xff8258,.0,.004);seam(s,w=.03);s.dirt(.22,2.6,4,stretch=(.6,1.9));save(s,'u202',sat=1.04,mean=94,con=1.16)
def k204():
    """총안 문: 양쪽에서 문턱을 겨눈 총안 둘, 빗금 띠"""
    s=Surf(0x23261f,703,wall=True);rs=np.random.RandomState(6);leaf(s,0x6a7163)
    for a in(.05,2.28):
        w_=2.17;s.box(a+.10,.56,a+w_-.10,H-.20,0x575e51,.02,.03);[s.add(s.mask([(a+.06+i*.36,.12),(a+.24+i*.36,.12),(a+.40+i*.36,.42),(a+.22+i*.36,.42)]),0xb09048,.006,.006) for i in range(5)];x=a+w_/2;y=1.52
        s.add(s.mask([(x-.56,y-.34),(x+.56,y-.34),(x+.40,y+.34),(x-.40,y+.34)]),0x3f4539,.05,.03);s.add(s.mask([(x-.42,y-.22),(x+.42,y-.22),(x+.28,y+.22),(x-.28,y+.22)]),0x0b0d0a,-.09,.02)
        for q in(-.13,.13):ring(s,x+q,y-.05,.085,.04,0x7d8478,.04);s.disc(x+q,y-.05,.050,0x050604,-.02,.01)
        s.disc(x,y+.14,.055,0xff5a3a,.02,.02);s.disc(x,y+.14,.022,0xffd8b0,.004,.006);bolts(s,[(a+u,v) for u in(.20,w_-.20) for v in(.66,1.52,H-.30)],.034,0xaab0a2)
    for _ in range(18):x,y,r=rs.uniform(.2,T-.2),rs.uniform(.6,2.3),rs.uniform(.022,.038);s.disc(x,y,r*1.9,0xa9ae9d,-.004,.02,.7);s.disc(x,y,r,0x0d0f0b,-.03,.01)
    seam(s,w=.05);s.dirt(.24,2.6,4,stretch=(.6,1.9));save(s,'u204',sat=1.04,mean=96,con=1.15)
def k205():
    """녹슨 손잡이 문: 누렇게 칠한 나무 두 짝, 바깥에서만 걸리는 빗장 셋"""
    s=Surf(0x4a402a,704,wall=True);rs=np.random.RandomState(7)
    def f(X,d):
        R(s,X,.05,.06,2.21,H-.05,0x9a8a5c,.03,.03)
        for y0,y1 in((.22,.92),(1.08,1.66),(1.82,H-.22)):
            for x0 in(.24,1.18):R(s,X,x0,y0,x0+.80,y1,0x6d6040,-.02,.03);R(s,X,x0+.07,y0+.07,x0+.73,y1-.07,0x8d7e52,.02,.05)
        s.disc(X(1.98),1.16,.13,0x4c2a17,.02,.03);s.disc(X(1.98),1.16,.085,0xa8603a,.07,.08);R(s,X,1.955,.90,2.005,1.0,0x0c0906,-.02,.005)
    both(f)
    for y in(.62,1.42,2.10):s.box(M-.62,y,M+.62,y+.13,0x1c1a16,.03,.02);s.box(M-.60,y+.02,M+.60,y+.11,0x6b6a62,.06,.04);[s.box(M+q-.05,y-.04,M+q+.05,y+.17,0x8a5a3a,.08,.03) for q in(-.46,.46)]
    for x,y,r in((.6,1.9,.3),(3.6,.7,.34),(2.8,2.2,.26)):s.stain(x,y,r,0x4a3a20,.34,int(x*9),drip=1)
    seam(s,w=.03);s.dirt(.24,2.6,4);save(s,'u205',sat=1.0,mean=100,con=1.13)
def k206():
    """이주실 문: 흰 강철 두 짝, 사람 자리와 기계 자리가 한 줄로 이어졌다"""
    s=Surf(0x2f383f,705,wall=True);leaf(s,0x9daab0)
    for a in(.05,2.28):s.box(a+.14,.20,a+2.03,H-.20,0x87949b,-.01,.03);bolts(s,[(a+u,v) for u in(.08,2.09) for v in(.20,1.0,1.8,H-.24)],.030,0xd0dadd)
    y=1.42
    for q,x in((-1,1.14),(1,T-1.14)):
        s.disc(x,y,.66,0x1b2227,.03,.02);ring(s,x,y,.60,.08,0xc6d1d5,.05);s.disc(x,y,.50,0x2b363d,.01,.03);[s.line([P(x,y,.50,k*math.pi/6),P(x,y,.57,k*math.pi/6)],.030,0x8fe6f6,.01) for k in range(12)]
        if q<0:s.disc(x,y+.13,.105,0xe8d8ae,.02,.04);s.add(s.mask([(x-.19,y-.30),(x-.15,y-.02),(x+.15,y-.02),(x+.19,y-.30)]),0xe8d8ae,.02,.04)
        else:
            s.box(x-.10,y+.04,x+.10,y+.24,0xaebcc3,.03,.03);s.box(x-.07,y+.13,x+.07,y+.165,0x10161a,.0,.004);s.box(x-.18,y-.30,x+.18,y-.01,0xaebcc3,.03,.03);s.disc(x,y-.14,.050,0x8fe6f6,.004,.01)
    for k in(-1,0,1):s.line([(1.76,y+k*.15),(2.0,y+k*.24),(T-2.0,y+k*.24),(T-1.76,y+k*.15)],.070,0x1b2227,.02,1,.02);s.line([(1.76,y+k*.15),(2.0,y+k*.24),(T-2.0,y+k*.24),(T-1.76,y+k*.15)],.032,0x8fe6f6,.02,1,.01)
    for yy in(.40,H-.44):s.box(.05,yy,T-.05,yy+.12,0x4d5a62,.03,.03);s.line([(.1,yy+.06),(T-.1,yy+.06)],.024,0x8fe6f6,.004)
    seam(s,w=.03);s.dirt(.16,2.6,4,color=0x46525a);save(s,'u206',sat=1.04,mean=112,con=1.12)
def k203():
    """갑옷 두른 기억의 문: 작은 나무 문 위로 비늘 장갑이 덮이다 말았다. 끊긴 고리 하나"""
    s=Surf(0x221d28,706,wall=True);rs=np.random.RandomState(9);planks(s,.05,2.22,.06,H-.05,5,0x68452f,rs);planks(s,2.28,T-.05,.06,H-.05,5,0x68452f,rs)
    for j in range(6,-1,-1):
        for i in range(-1,8):
            x=i*.66+(.33 if j%2 else 0);y=.02+j*.40;e=abs(x+.33-M)/M
            if e<.34+.12*math.sin(j*1.7):continue
            c=np.clip(rgb((0x6c6277,0x61576b,0x786d85)[(i+j)%3])*rs.uniform(.9,1.08),0,1);P_=[(x+.02,y+.56),(x+.02,y+.18),(x+.33,y-.02),(x+.64,y+.18),(x+.64,y+.56)];s.add(s.mask(P_),c,.07,.05);s.line(P_[1:4],.024,0xa398b0,.008,1,.008);s.disc(x+.33,y+.16,.030,0xb39c5c,.02,.014)
    y=1.42;n=20
    for i in range(n):
        if i in(2,3):continue
        a=2*math.pi*i/n;h_=math.pi/n*.86;r0,r1=(.60,.76) if i%2 else (.57,.79);s.add(s.mask([P(M,y,r1+.03,a-h_*1.1),P(M,y,r1+.03,a+h_*1.1),P(M,y,r0-.03,a+h_*1.1),P(M,y,r0-.03,a-h_*1.1)]),0x120e16,.05,.01);s.add(s.mask([P(M,y,r1,a-h_),P(M,y,r1,a+h_),P(M,y,r0,a+h_),P(M,y,r0,a-h_)]),(0xb7a7a0,0x8a7e94)[i%2],.06,.03)
    s.disc(M,y,.40,0x120e16,.03,.02);s.disc(M,y,.36,0xcfc0b0,.02,.04);[s.line([P(M,y,.27,k*math.pi/6),P(M,y,.33,k*math.pi/6)],.024,0x2b2230,.0) for k in range(12)];s.line([(M,y),(M-.10,y+.22)],.036,0x2b2230,.01);s.line([(M,y),(M+.16,y-.06)],.044,0x2b2230,.01)
    for q in(-1,1):s.disc(M+q*1.02,1.30,.055,0xc29f58,.05,.04)
    seam(s,w=.03);s.dirt(.22,2.6,4);save(s,'u203',sat=1.06,mean=92,con=1.16)
ALL=dict(u203=k203,u206=k206,u205=k205,u204=k204,u202=k202,u201=k201)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
    board([n for n in ALL if os.path.exists(f'{OUT}/{n}.webp')],'/tmp/w/r17/sheets/doors3.jpg',cols=3)
