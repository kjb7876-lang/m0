# 맘몬 두 지역 띠(가로로 되풀이, 2:1): 황동 갈래길 · 칼바람 · 산장 널길 · 아이 발자국
from f_p1 import *
def rail():
    """황동 갈래길: 화강암에 새긴 홈, 두 줄 레일, 줄 사이에 박힌 같은 얼굴의 동전"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x15171b);bar(c,a,-4,w+4,h*.10,h*.90,0x1b1e23,.92);bar(c,a,-4,w+4,h*.16,h*.84,0x343941,1)
    for y in(.16,.84):bar(c,a,-4,w+4,h*y-11,h*y+11,0x15120c,1);bar(c,a,-4,w+4,h*y-7,h*y+7,0x9c7a3e,1);bar(c,a,-4,w+4,h*y-6,h*y-2,0xe0be78,.9)
    for i in range(16):X=(i+.5)*w/16;poly(c,a,[(X-3,h*.20),(X+3,h*.20),(X+3,h*.80),(X-3,h*.80)],0x23272d,.8)
    for i in range(4):
        X=(i+.5)*w/4;R=h*.150;C=lambda r_:[(X+r_*math.cos(t),h*.5+r_*math.sin(t)) for t in np.linspace(0,6.2832,40,endpoint=False)];poly(c,a,C(R*1.16),0x121317,1);poly(c,a,C(R),0x7a5c2c,1);poly(c,a,C(R*.86),0xc49c54,1);poly(c,a,[(X+x*R*.86,h*.5+y*R*.86) for x,y in((-.48,-.50),(-.30,.02),(0,.56),(.30,.02),(.48,-.50),(.17,-.20),(-.17,-.20))],0x5a4320,1)
    N=wrapn(7,4,701,4);F=wrapn(120,60,702,2);c*=(.80+.18*N+.14*F)[...,None];save('mm-rail',c,a*.97)
def wind():
    """칼바람: 가늘고 긴 흰 줄기들과 날리는 눈"""
    n=wrapn(3,34,711,4);n2=wrapn(2,3,712,4);n3=wrapn(90,46,713,2);e=np.clip((n-.60)/.16,0,1)**1.4*np.clip((n2-.30)/.3,0,1)*np.clip((.96-np.abs(v))/.40,0,1)*.70;e=np.maximum(e,np.clip((n3-.80)/.08,0,1)*np.clip((n2-.42)/.2,0,1)*np.clip((.92-np.abs(v))/.3,0,1)*.75);save('mm-wind',np.zeros((h,w,3),np.float32)+rgb(0xcfe2f6),e)
def lodge():
    """산장 널길: 눈에 반쯤 덮인 마룻널, 드러난 못"""
    rs=np.random.RandomState(16);a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x2a1e16);bar(c,a,-4,w+4,h*.09,h*.92,0x231912,.70);F=wrapn(6,130,721,3);N=20
    for i in range(N):
        X=i*w/N;o0,o1=rs.uniform(-.040,.040,2);q=(0x8a6c50,0x775b43,0x9a7a5c,0x684f3a)[rs.randint(4)]
        if i in(5,13):poly(c,a,[(X+3,h*(.12+o0)),(X+w/N-4,h*(.12+o0)),(X+w/N-7,h*.44),(X+w/N*.5,h*.52),(X+5,h*.42)],q,1);continue
        poly(c,a,[(X+3,h*(.12+o0)),(X+w/N-4,h*(.12+o0+.01)),(X+w/N-4,h*(.88+o1)),(X+3,h*(.88+o1-.01))],q,1);poly(c,a,[(X+6,h*(.14+o0)),(X+12,h*(.14+o0)),(X+12,h*(.86+o1)),(X+6,h*(.86+o1))],min(0xffffff,q+0x1e1b17),.6);[poly(c,a,[(X+w/N*.5+6*math.cos(t),h*y_+6*math.sin(t)) for t in np.linspace(0,6.28,10)],0x2c241c,1) for y_ in(.20,.80)]
    c*=(.80+.36*F)[...,None];n=wrapn(6,4,722,5);n2=wrapn(30,16,723,3);d=np.abs(v);m=np.clip((n+.34*np.clip(d-.45,0,1)*2-.60+(n2-.5)*.08)/.07,0,1);sh=np.clip((n+.34*np.clip(d-.45,0,1)*2-.53)/.07,0,1)*(1-m);c*=(1-.35*sh)[...,None];s_=rgb(0xc4d2e2)*(.84+.22*n2[...,None]);c=c*(1-m[...,None])+s_*m[...,None];A=np.maximum(a*(1-0*m),m*np.clip((.97-d-(n2-.5)*.10)/.10,0,1));save('mm-lodge',c,A*.97)
def steps():
    """작은 발자국: 산장까지 오가던 아이의 걸음"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x56708f);yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    for i in range(10):
        X=(i+.5)*w/10;Y=h*(.5+(.17 if i%2 else -.17));t=.10 if i%2 else -.10
        for dx,rx,ry in((15,.066,.062),(-28,.036,.052)):
            u_=(xx-X-dx)*math.cos(t)+(yy-Y)*math.sin(t);v_=-(xx-X-dx)*math.sin(t)+(yy-Y)*math.cos(t);d=np.hypot(u_/(rx*w*.5),v_/(ry*h*.62));k=np.clip((1-d)/.22,0,1);rim_=np.clip(1-np.abs(d-1.10)/.16,0,1)*np.clip(.5+(v_-u_)/40,0,1);a=np.maximum(a,k*.95);c+=(rgb(0x3a4e6c)-c)*(k*np.clip(.55-v_/60,0,1))[...,None];a=np.maximum(a,rim_*.75);c+=(rgb(0xe6eef6)-c)*(rim_*(1-k))[...,None]
    save('mm-steps',c,a)
ALL=dict(rail=rail,wind=wind,lodge=lodge,steps=steps)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
