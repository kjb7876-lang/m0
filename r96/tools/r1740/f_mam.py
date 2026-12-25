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
    """산장 마룻바닥 널 틈에 낀 눈: 널은 밑의 마룻바닥 그림(mm-planks)이 그대로 비치고, 이음선 세 줄을 따라 들이친 눈이 가늘게 쌓였다(폭 = 널 네 장)"""
    m=np.zeros((h,w),np.float32);yy=(np.arange(h,dtype=np.float32)+.5)[:,None]/h
    for i,y_ in enumerate((.25,.5,.75)):
        n=wrapn(5,3,741+i,2)[h//2][None,:];f=wrapn(40,5,751+i,2);t=np.clip((n-.46)/.22,0,1)*.040+(f-.5)*.022;m=np.maximum(m,np.clip((t-np.abs(yy-y_+.006))/.010,0,1)*(t>.004))
    f=wrapn(90,40,761,2);c=rgb(0xb8cadd)*(.86+.28*f[...,None]);save('mm-lodge',c,m*.92)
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
