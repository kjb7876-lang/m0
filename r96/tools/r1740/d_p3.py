# 3부 바닥 그림(투명 판): 폭격 구덩이, 겹친 성벽 문장, 사격장 표적, 감시하는 눈, 이주 회로, 되감기 고리
from d_p5 import *
from dress import cr as crv
STL,STD,GRN,YEL,CYN,ROS=0x9aa6b4,0x454f5c,0x99a48a,0xb89c5a,0x8fdcea,0xc9909c
def grd(p): g=np.linspace(-1,1,p.K,dtype=np.float32);return np.meshgrid(g,g)
def crater(name,seed):
    """폭격 구덩이: 뒤집힌 흙 테, 그은 바닥, 방사로 튄 자국"""
    p=Pad(N=768,seed=seed);x,y=grd(p);t=np.arctan2(y,x);r=np.hypot(x,y);R=lambda s,k,o=5:cv2.resize(fbm(s,seed+k,o),(p.K,p.K));n,n2,f=R(2.6,0),R(11,2,4),R(120,4,2);d=r+(n-.5)*.30+(n2-.5)*.10;ray=np.clip(np.sin(t*11+n*6)*.5+.5,0,1)**2
    pit=np.clip((.50-d)/.12,0,1);rim=np.clip(1-np.abs(d-.56)/.12,0,1);out=np.clip((.98-d)/.34,0,1)*(.35+.65*ray)
    lit=np.clip((-(x+y))*.7+.5,0,1);c=rgb(0x5b4a36)*np.ones((p.K,p.K,1),np.float32);k=pit[...,None];c=c*(1-k)+rgb(0x17120e)*k;k=(rim*(.35+.65*lit))[...,None];c=c*(1-k)+rgb(0x94805f)*k
    p.c=(c*(.72+.56*f[...,None])).astype(np.float32);p.a=np.clip(np.maximum(np.maximum(pit*.92,rim*.88),out*.50)*np.clip((.985-r)/.10,0,1),0,1).astype(np.float32);p.save(name,.95)
def fort():
    """겹친 성벽 문장: 네모 성벽 네 겹, 틈은 저마다 다른 쪽에 있고 안쪽으로 갈수록 두껍다"""
    p=Pad(seed=121)
    for i,(R,wd,g) in enumerate(((.665,.036,0),(.515,.046,2),(.365,.058,1),(.215,.070,3))):
        for q in range(4):
            a=q*math.pi/2;f=lambda u,v:(u*math.cos(a)-v*math.sin(a),u*math.sin(a)+v*math.cos(a));S=[(-R,R)] if q!=g else [(-R,-R*.30),(R*.30,R)]
            for u0,u1 in S:p.line([f(u0,R),f(u1,R)],wd+.022,INK,.95);p.line([f(u0,R),f(u1,R)],wd,(0x5f6a78,0x6b7685)[i%2]);p.line([f(u0,R+wd*.30),f(u1,R+wd*.30)],.008,0xb5c0cc)
            for u in np.linspace(-R*.9,R*.9,7-i):
                if q!=g or abs(u)>R*.34:circ(p,*f(u,R),.011,INK)
    circ(p,0,0,.070,INK);circ(p,0,0,.050,0xb98a5a);p.wear(.24,.24,9,.02);p.save('p3-fort',.95)
def target():
    """사격장 표적: 흰 줄 세 겹과 지워진 사람 모양 자리, 탄흔"""
    p=Pad(seed=122);rs=np.random.RandomState(4);W=0xb7bba6
    for R,wd in((.90,.030),(.64,.024),(.38,.020)):p.ring(R,wd+.016,INK,.55);p.ring(R,wd,W,.9)
    for q in range(4):a=q*math.pi/2;p.line([pol(.30,a),pol(.97,a)],.018,W,.85)
    for i in range(24):a=i*math.pi/12;p.line([pol(.84,a),pol(.88,a)],.014,W,.8)
    for _ in range(38):r=abs(rs.normal(0,.36));q=pol(min(.92,r),rs.uniform(0,6.28));circ(p,*q,.017,0x8d9180);circ(p,*q,.009,0x0d0e0b)
    p.wear(.36,.30,10,.03);p.save('p3-target',.92)
def gaze():
    """감시하는 눈: 눈동자에서 방마다 뻗은 시선 열둘"""
    p=Pad(seed=123);p.ring(.93,.034,INK,.9);p.ring(.93,.016,YEL)
    for i in range(12):
        a=i*math.pi/6;p.fill([pol(.42,a-.030),pol(.88,a-.075),pol(.88,a+.075),pol(.42,a+.030)],INK,.5);p.fill([pol(.43,a-.022),pol(.87,a-.062),pol(.87,a+.062),pol(.43,a+.022)],0x8d7a48,.75);p.line([pol(.80,a-.05),pol(.80,a+.05)],.012,0xe0c478)
    q=lambda u,v:((u-v)*.7071,(u+v)*.7071);L=[q(.40*math.cos(t),.40*math.sin(t)*abs(math.sin(t))**.35*.62) for t in np.linspace(0,6.2832,80,endpoint=False)];p.fill(L,INK,.95);p.fill([(x*.91,y*.91) for x,y in L],0xb5a673,.95);circ(p,0,0,.190,INK);circ(p,0,0,.165,0x7a6230);circ(p,0,0,.085,0x0b0a08);circ(p,*q(.05,.06),.024,0xf0e2b0)
    for k in range(18):a=k*math.pi/9;p.line([pol(.095,a),pol(.150,a)],.008,0x4c3c1c)
    p.wear(.24,.24,11,.02);p.save('p3-gaze',.95)
def shift():
    """이주 회로: 왼쪽 사람 자리에서 오른쪽 기계 자리로 이어진 줄, 한 가닥만 끊겨 있다"""
    p=Pad(seed=124);p.ring(.93,.040,INK,.8);p.ring(.93,.020,0x7d98a2);p.ring(.86,.008,CYN)
    for s_ in(-1,1):
        cx,cy=s_*.42*.7071,-s_*.42*.7071
        for r,c in((.27,INK),(.250,0x4e626c),(.215,0x27333a)):circ(p,cx,cy,r,c)
        for i in range(12):a=i*math.pi/6;p.line([(cx+.222*math.cos(a),cy+.222*math.sin(a)),(cx+.243*math.cos(a),cy+.243*math.sin(a))],.012,CYN)
        if s_<0:circ(p,cx,cy,.085,0xd9c9a0);circ(p,cx,cy,.045,0xfff2cc)
        else:P=[(cx+.10*math.cos(k*math.pi/3),cy+.10*math.sin(k*math.pi/3)) for k in range(6)];p.fill(P,0x9ab0b8);p.fill([(cx+(x-cx)*.62,cy+(y-cy)*.62) for x,y in P],0x1b2429)
    for k in(-2,-1,0,1,2):
        o=k*.085;f=lambda u,v:((u+v)*.7071,(-u+v)*.7071);P=[f(-.17,o*.7),f(-.10,o*2.2),f(.10,o*2.2),f(.17,o*.7)]
        if k==1:p.line(P[:2]+[f(-.03,o*2.2)],.030,INK);p.line(P[:2]+[f(-.03,o*2.2)],.014,0xd9c9a0);p.line([f(.05,o*2.2)]+P[2:],.030,INK);p.line([f(.05,o*2.2)]+P[2:],.014,0x7d98a2)
        else:p.line(P,.030,INK);p.line(P,.014,CYN)
    for i in range(16):
        a=i*math.pi/8
        if abs(math.sin(a+math.pi/4))>.35:p.line([pol(.74,a),pol(.82,a)],.018,0x7d98a2)
    p.wear(.18,.20,9,.02);p.save('p3-shift',.96)
def rewind():
    """되감기 고리: 사슬 원 두 겹이 한 마디에서 끊겼고, 안쪽으로 감기는 줄이 거기서 멈춘다"""
    p=Pad(seed=125);G=math.pi/4
    for R,n,w1,skip in((.88,44,.030,(0,1,43)),(.60,30,.026,(0,29))):
        for i in range(n):
            if i in skip:continue
            a=G+2*math.pi*i/n;h=math.pi/n*.92;P=[pol(R+w1,a-h),pol(R+w1,a+h),pol(R-w1,a+h),pol(R-w1,a-h)];p.fill([pol(R+w1+.012,a-h),pol(R+w1+.012,a+h),pol(R-w1-.012,a+h),pol(R-w1-.012,a-h)],INK,.95);k=.8;p.fill([pol(R+w1*(.5 if i%2 else 1),a-h*k),pol(R+w1*(.5 if i%2 else 1),a+h*k),pol(R-w1*(.5 if i%2 else 1),a+h*k),pol(R-w1*(.5 if i%2 else 1),a-h*k)],(0x9a8ea6,0x6f6579)[i%2])
    for k in(0,1,2):
        L=[pol(.50-.40*(t/9.4),G+.2+t+k*2.094) for t in np.linspace(0,9.4,120)];p.line(L,.020,INK,.85);p.line(L,.009,ROS,.95)
    circ(p,0,0,.085,INK);circ(p,0,0,.060,0xd9b27a);circ(p,0,0,.026,0xfff0d0)
    for i in range(3):a=G+(i-1)*.13;p.line([pol(.68,a),pol(.80,a+.02)],.012,0xffd0b8)   # 끊긴 자리에서 새는 빛
    p.wear(.22,.22,9,.02);p.save('p3-rewind',.96)
def shoes():
    """작은 맨발 자국: 방 한구석에서 문까지 와서 돌아섰다"""
    p=Pad(N=640,seed=126);n=9
    for i in range(n):
        t=i/(n-1);x=-.80+1.6*t;y=.16*math.sin(t*3.2)+(.09 if i%2 else -.09);a=.5*math.cos(t*3.2)*.5;c,s=math.cos(a),math.sin(a);f=lambda u,v:(x+u*c-v*s,y+u*s+v*c)
        p.fill([f(.075*math.cos(q)*(1 if math.cos(q)>0 else .9),(.030+.014*math.cos(q))*math.sin(q)) for q in np.linspace(0,6.2832,24,endpoint=False)],0x2b2114,.62)
        for k in range(5):q=f(.098-.007*abs(k-1.6),(-.032+.016*k)*(1 if i%2 else -1));circ(p,*q,.0105,0x2b2114)
    p.wear(.25,.2,6,.02);p.save('p3-steps',.8)
def scorch(name,seed):
    """탄피와 그을음이 흩어진 자리"""
    p=Pad(N=640,seed=seed);x,y=grd(p);rs=np.random.RandomState(seed);n=cv2.resize(fbm(3,seed,5),(p.K,p.K));d=np.hypot(x,y)+(n-.5)*.7;p.a=(np.clip((.62-d)/.45,0,1)*.62).astype(np.float32);p.c=np.zeros((p.K,p.K,3),np.float32)+rgb(0x14110e)
    for _ in range(46):
        q=pol(min(.92,abs(rs.normal(0,.42))),rs.uniform(0,6.28));a=rs.uniform(0,3.14);l=.040;e=(q[0]+l*math.cos(a),q[1]+l*math.sin(a));p.line([q,e],.030,INK);p.line([q,e],.018,0xb58f48);p.line([q,((q[0]+e[0])/2,(q[1]+e[1])/2)],.007,0xf0d890)
    p.save(name,.95)
def stain(name,seed):
    """장판에 배어 마른 얼룩: 테가 진하고 안쪽은 옅다. 벗겨진 자리 한둘"""
    p=Pad(N=512,seed=seed);x,y=grd(p);r=np.hypot(x,y);R=lambda s,k,o=5:cv2.resize(fbm(s,seed+k,o),(p.K,p.K));n,n2,f=R(1.8,0),R(9,2,4),R(70,4,2);d=r+(n-.5)*.95+(n2-.5)*.10;ed=np.clip(1-np.abs(d-.52)/.045,0,1);ed2=np.clip(1-np.abs(d-.34)/.030,0,1)*.6;fl=np.clip((n2-.66)/.02,0,1)*np.clip((.42-d)/.05,0,1)
    c=rgb(0x54431f)*np.ones((p.K,p.K,1),np.float32)*(.75+.5*n2[...,None]);c=c+(rgb(0x3a2d14)-c)*np.clip(ed+ed2,0,1)[...,None]*.8;c=c+(rgb(0x4d4a40)-c)*fl[...,None];p.c=(c*(.86+.28*f[...,None])).astype(np.float32);p.a=(np.clip(np.clip((.54-d)/.05,0,1)*(.30+.12*n2)+ed*.34+ed2*.2+fl*.5,0,.9)*np.clip((.985-r)/.10,0,1)).astype(np.float32);p.save(name,.9)
if __name__=='__main__':
    if 'stain' in sys.argv:stain('p3-stain-a',151);stain('p3-stain-b',158);sys.exit()
    stain('p3-stain-a',151);stain('p3-stain-b',158);crater('p3-crater-a',131);crater('p3-crater-b',137);fort();target();gaze();shift();rewind();shoes();scorch('p3-shells',141)
    from PIL import Image
    N=['p3-crater-a','p3-crater-b','p3-fort','p3-target','p3-gaze','p3-shift','p3-rewind','p3-steps','p3-shells'];o=Image.new('RGB',(5*380,2*380),(96,92,88))
    for i,n in enumerate(N):im=Image.open(f'/tmp/w/bl/decal/{n}.webp').convert('RGBA').resize((374,374));o.paste(im,((i%5)*380,(i//5)*380),im)
    o.save('/tmp/w/r17/sheets/d_p3.jpg',quality=88)
