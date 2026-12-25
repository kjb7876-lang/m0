# 맘몬 두 지역 문: 황동 살이 물린 금고 문 · 눈에 막힌 산장 널문
from door_p3 import *
from door_p1 import ring
def vault():
    """금고 두 짝: 가운데 큰 다이얼에 여우 얼굴, 걸쇠 여섯, 서리가 낀 틈"""
    s=Surf(0x14171c,961,wall=True);rs=np.random.RandomState(5)
    for a in(.05,2.28):
        s.box(a,.05,a+2.17,H-.05,0x3a414b,.03,.03);s.box(a+.12,.17,a+2.05,H-.17,0x2b3038,-.02,.03);s.box(a+.20,.25,a+1.97,H-.25,0x454d58,.02,.03)
        for y in(.40,H-.40):[s.disc(a+x,y,.040,0xc79a4c,.03,.03) for x in(.34,1.83)]
        s.box(a+.20,1.02,a+1.97,1.09,0x9c7a3e,.02,.02);s.box(a+.20,H-1.09,a+1.97,H-1.02,0x9c7a3e,.02,.02)
    y=H/2
    for q in(-1,1):
        for v in(-.62,0,.62):x0,x1=sorted((M+q*.98,M+q*2.06));s.box(x0,y+v-.085,x1,y+v+.085,0x14171c,.03,.02);s.box(x0,y+v-.060,x1,y+v+.060,0xc49c54,.05,.05);s.box(x0,y+v+.020,x1,y+v+.040,0xf0d692,.0,.01)
        s.box(M+q*2.06-.07,y-.82,M+q*2.06+.07,y+.82,0x1c2026,.05,.03)
    s.disc(M,y,1.06,0x0e1013,.05,.02);s.disc(M,y,1.00,0x59626e,.05,.05);s.disc(M,y,.82,0x9c7a3e,.02,.03);s.disc(M,y,.76,0x23272e,-.02,.02)
    for k in range(40):a=k*2*math.pi/40;s.line([P(M,y,.66 if k%5 else .60,a),P(M,y,.73,a)],.022,0xe4c47e,.005)
    s.disc(M,y,.52,0x7a5c2c,.05,.05);s.disc(M,y,.47,0xc49c54,.02,.05)
    F_=lambda k:[(M+u*k,y+v*k) for u,v in((-.60,.72),(-.44,.06),(-.52,-.10),(0,-.78),(.52,-.10),(.44,.06),(.60,.72),(.20,.34),(-.20,.34))]
    s.add(s.mask(F_(.50)),0x2a1f10,.03,.02);s.add(s.mask(F_(.43)),0xe4c47e,.03,.05);[s.add(s.mask([(M+q*.045,y-.03),(M+q*.135,y+.035),(M+q*.150,y-.005),(M+q*.070,y-.065)]),0x14100a,-.01) for q in(-1,1)]
    for k in range(6):a=k*math.pi/3+math.pi/6;s.line([P(M,y,.84,a),P(M,y,1.20,a)],.13,0x14171c,.05);s.line([P(M,y,.84,a),P(M,y,1.18,a)],.085,0xb9c2cc,.05);s.disc(*P(M,y,1.18,a),.075,0xc79a4c,.05,.05)
    s.box(M-.030,.05,M+.030,y-1.06,0x9fc4ee,-.02,.01);s.box(M-.030,y+1.06,M+.030,H-.05,0x9fc4ee,-.02,.01)
    for _ in range(13):   # 틈에서 번진 서리
        q=rs.choice((-1,1));y0=rs.choice((rs.uniform(.1,y-1.1),rs.uniform(y+1.1,H-.1)));a=rs.uniform(-.7,.7);L=rs.uniform(.16,.46);e=(M+q*L*math.cos(a),y0+L*math.sin(a));s.line([(M+q*.03,y0),e],.016,0xc6dcf4,.006,.85);[s.line([(M+q*L*f*math.cos(a),y0+L*f*math.sin(a)),(M+q*L*(f+.18)*math.cos(a+w),y0+L*(f+.18)*math.sin(a+w))],.011,0xc6dcf4,.004,.8) for f in(.4,.7) for w in(-.6,.6)]
    s.dirt(.12,2.6,4);save(s,'ep1b06',sat=1.05,mean=92,con=1.16)
def lodge():
    """산장 널문: 가로대로 버틴 두 짝, 문턱에 쌓인 눈, 문틈의 등불빛"""
    s=Surf(0x17120e,962,wall=True);rs=np.random.RandomState(6)
    for a,n in((.05,5),(2.28,5)):
        planks(s,a,a+2.17,.05,H-.05,n,0x6a4f3a,rs)
        for y in(.52,H-.62):s.box(a+.06,y-.13,a+2.11,y+.13,0x1c140e,.04,.02);s.box(a+.06,y-.10,a+2.11,y+.10,0x8a6a4c,.05,.05);[s.disc(a+x,y,.030,0x2a2622,.02,.01) for x in(.26,.70,1.10,1.50,1.92)]
        s.line([(a+.18,.70),(a+1.99,H-.80)] if a<1 else [(a+1.99,.70),(a+.18,H-.80)],.24,0x1c140e,.04);s.line([(a+.18,.70),(a+1.99,H-.80)] if a<1 else [(a+1.99,.70),(a+.18,H-.80)],.18,0x7d5f45,.05,1,.05)
    s.box(M-.05,.05,M+.05,H-.05,0xffb050,-.03,.01);s.box(M-.018,.05,M+.018,H-.05,0xffe2a0,0,.01)
    for y in(.86,1.62):
        if y>H-.4:continue
        s.box(M-.86,y-.12,M+.86,y+.12,0x14100c,.06,.02);s.box(M-.84,y-.09,M+.84,y+.09,0x9a7a5a,.06,.05);[s.box(M+q*.62-.09,y-.17,M+q*.62+.09,y+.17,0x33353a,.06,.03) for q in(-1,1)]
    for x0 in(M-1.55,M+1.55):ring(s,x0,1.24,.13,.040,0x55585e,.06);s.disc(x0,1.37,.05,0x33353a,.06,.03)
    p=[(0,0)]+[(x,.24+.13*math.sin(x*1.7+.6)+.05*math.sin(x*5)) for x in np.linspace(0,T,80)]+[(T,0)];s.add(s.mask([(x,y+.03 if y else 0) for x,y in p]),0x4a5a70,.03,.03);s.add(s.mask(p),0xc4d2e4,.10,.10)
    p=[(0,H)]+[(x,H-.13-.05*abs(math.sin(x*2.3+1))-.03*math.sin(x*6)) for x in np.linspace(0,T,80)]+[(T,H)];s.add(s.mask(p),0xc4d2e4,.10,.08)
    for i in range(17):x=.18+i*.255+rs.uniform(-.05,.05);l=rs.uniform(.10,.34);s.add(s.mask([(x-.035,H-.14),(x+.035,H-.14),(x,H-.16-l)]),0xaecbe8,.05,.03)
    for y in(.52,H-.62):
        for a in(.05,2.28):p=[(a+.08,y+.085)]+[(x,y+.12+.035*math.sin(x*4+y*3)) for x in np.linspace(a+.08,a+2.09,30)]+[(a+2.09,y+.085)];s.add(s.mask(p),0xc4d2e4,.05,.04)
    s.dirt(.14,2.6,4);save(s,'ep1b06b',sat=1.0,mean=96,con=1.14)
ALL=dict(ep1b06=vault,ep1b06b=lodge)
if __name__=='__main__':
    for n in([x for x in sys.argv[1:] if x!='-b'] or ([] if '-b' in sys.argv else ALL)):ALL[n]()
    board([n for n in ALL if os.path.exists(f'{OUT}/{n}.webp')],'/tmp/w/r17/sheets/doorsm.jpg',cols=2)
