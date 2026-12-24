# S-06 앞 열한 구역 깔개: 거꾸로 도는 시각 고리 · 구덩이 · 궤도 자국 · 물길 · 통제 화살표 · 멀어지는 시야 · 흩어진 서류 · 반씩 나뉜 원 · 샌 배양액 · 원반 그림자 · 음파 고리
from decals_s6 import *
from decals_s6 import _aa,_out,_rot,_grid,_trail
from PIL import ImageFont
def timerings(W=9,H=9,name='timerings',seed=3):
    """발판 둘레에 새긴 시각 고리: 숫자가 거꾸로 돌고, 한 칸만 붉다"""
    im,d,k=_aa(W,H);c=W/2;C=(150,196,206,255);D=(74,104,114,255);R_=(206,64,46,255);f=ImageFont.truetype('/tmp/w/bl/font.ttf',int(.40*k))
    ring=lambda R,wd,q:d.ellipse([(c-R)*k,(c-R)*k,(c+R)*k,(c+R)*k],outline=q,width=max(2,int(wd*k)))
    for R,wd,q in((4.30,.055,C),(4.12,.020,D),(3.18,.045,C),(3.04,.018,D),(2.00,.050,C),(1.86,.018,D)): ring(R,wd,q)
    for i in range(120): a=i*math.pi/60;r0=4.12-(.22 if i%10==0 else .10);d.line([((c+r0*math.cos(a))*k,(c+r0*math.sin(a))*k),((c+4.12*math.cos(a))*k,(c+4.12*math.sin(a))*k)],fill=C if i%10==0 else D,width=max(2,int((.045 if i%10==0 else .02)*k)))
    for i in range(12):
        a=-math.pi/2-i*math.pi/6;t=Image.new('RGBA',(int(.9*k),int(.6*k)));ImageDraw.Draw(t).text((t.width//2,t.height//2),str(12-i if i else 12),font=f,fill=R_ if i==1 else C,anchor='mm');t=t.rotate(-math.degrees(a)-90,expand=True,resample=Image.BICUBIC);x,y=(c+3.60*math.cos(a))*k,(c+3.60*math.sin(a))*k;im.alpha_composite(t,(int(x-t.width/2),int(y-t.height/2)))
    for i in range(24):
        a=i*math.pi/12+.06
        if i%3==0: d.polygon([((c+q*math.cos(a+b))*k,(c+q*math.sin(a+b))*k) for q,b in((2.40,0),(2.72,.075),(2.72,.02),(2.86,.02),(2.86,-.02),(2.72,-.02),(2.72,-.075))],fill=R_ if i==0 else D)
    d.line([(c*k,(c-2.0)*k),(c*k,(c-3.04)*k)],fill=R_,width=int(.05*k))
    w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');n=noise(w,h,40,seed);save(a[...,:3]*(.62+.3*n)[...,None],a[...,3]/255*(.55+.4*n),name)
def crater(W=4.4,H=4.4,name='crater',seed=5):
    """터진 자리: 파인 가운데와 밀려난 흙, 바깥으로 뻗은 그을음"""
    w,h,x,y=_grid(W,H);c=W/2;q=np.hypot(x-c,y-c)/c;a=np.arctan2(y-c,x-c);n=noise(w,h,18,seed);n2=noise(w,h,60,seed+1);e=q+.16*(n-.5)+.06*np.sin(a*7+n*5)
    ray=np.clip(np.sin(a*13+n*6)*.5+.5,0,1)**2*np.clip(1-q,0,1);soot=np.clip((.98-e)/.42,0,1)*(.55+.45*n2);pit=np.clip((.40-e)/.12,0,1);rim=np.exp(-((e-.46)/.075)**2);lit=np.clip((-(x-c)-(y-c))/c*.8+.35,0,1)
    rgb=np.array((22,19,18),'f4')*(.8+.4*n)[...,None]+rim[...,None]*np.array((92,82,70),'f4')*(.25+.75*(1-lit) if 0 else .30+.70*np.clip(((x-c)+(y-c))/c*.7+.5,0,1))[...,None]*(.7+.5*n2)[...,None];rgb=rgb*(1-pit[...,None]*.7)+pit[...,None]*np.array((8,7,8))
    save(rgb,np.clip(np.maximum.reduce([soot*.72,pit*.94,rim*.9,ray*.8*np.clip((1-q)/.2,0,1)]),0,.95)*np.clip((1-q)/.10,0,1),name)
def tracks(W=9,H=1.9,name='tracks',seed=4):
    """궤도 자국 두 줄: 양 끝은 흙에 묻혀 사라진다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,24,seed);m=np.zeros((h,w),'f4');dk=m.copy()
    for y0 in(.40,1.50): v=y-y0-.05*np.sin(x*.7);b=np.clip((.22-np.abs(v))/.03,0,1);t=((x+np.abs(v)*.8)%.24)/.24;p=np.clip((.30-np.abs(t-.5))/.07,0,1);m=np.maximum(m,b*(.38+.62*p));dk=np.maximum(dk,b*p)
    e=np.clip(x/1.6,0,1)*np.clip((W-x)/1.6,0,1);save(np.array((34,30,27),'f4')*(.75+.4*n)[...,None]*(1-.55*dk)[...,None],m*e*(.45+.45*n),name)
def waterway(W=2.0,H=7,name='waterway',seed=6):
    """배수로에서 흘러나온 얕은 물길: 젖은 가장자리와 회색 하늘빛"""
    w,h,x,y=_grid(W,H);n=noise(w,h,22,seed);n2=noise(w,h,70,seed+1);c=W/2+.24*np.sin(y*1.1)+.10*np.sin(y*2.7+1);wd=.62-.040*y+.16*(n-.5);q=np.abs(x-c)/np.maximum(.12,wd);e=np.clip((1.18-q)/.22,0,1);wt=np.clip((.88-q)/.10,0,1);gl=np.clip(np.sin((x-c)*7+y*2.2+n2*5)-.62,0,1)*wt
    save(np.array((30,31,33),'f4')*(.8+.3*n)[...,None]*(1-wt[...,None])+wt[...,None]*np.array((48,58,64),'f4')*(.8+.35*n2)[...,None]+gl[...,None]*np.array((90,104,110)),np.clip(e*.62+wt*.22,0,.86)*np.clip((H-y)/1.6,0,1)*np.clip(y/.12,0,1),name)
def ctrlarrow(W=6.4,H=1.6,name='ctrlarrow',seed=2):
    """통제 구역으로 몰아가는 붉은 바닥 화살표 셋: 군홧발에 닳았다"""
    im,d,k=_aa(W,H)
    for i in range(3): x=.5+i*2.0;d.polygon([(p*k,q*k) for p,q in((x,.22),(x+.62,.22),(x+1.22,.8),(x+.62,1.38),(x,1.38),(x+.60,.8))],fill=(178,48,36,255))
    d.line([(0.2*k,.06*k),((W-.2)*k,.06*k)],fill=(178,48,36,255),width=int(.05*k));d.line([(0.2*k,(H-.06)*k),((W-.2)*k,(H-.06)*k)],fill=(178,48,36,255),width=int(.05*k));w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');n=noise(w,h,40,seed);n2=noise(w,h,14,seed+3);save(a[...,:3]*(.62+.35*n)[...,None],a[...,3]/255*np.clip((n*.7+n2*.6-.42)/.2,.12,1)*.86,name)
def tunnel(W=9,H=9,name='tunnel',seed=7):
    """터널처럼 멀어지는 시야: 안으로 갈수록 작아지는 창백한 네모와 그 한가운데의 어둠"""
    w,h,x,y=_grid(W,H);c=W/2;u,v=(x-c)/c,(y-c)/c;q=np.maximum(np.abs(u),np.abs(v));n=noise(w,h,30,seed);al=np.clip((.99-q)/.5,0,1)*.72;rgb=np.zeros((h,w,3),'f4')+np.array((7,9,14))
    for i in range(8): R=.96*.74**i;m=np.clip((.012*(1-.07*i)-np.abs(q-R))/.004,0,1)*(.95-.09*i);gl=np.exp(-((q-R)/.022)**2)*.35*(.95-.09*i);rgb=rgb*(1-m[...,None])+m[...,None]*np.array((150,190,214));rgb+=gl[...,None]*np.array((40,70,92));al=np.maximum(al,np.maximum(m,gl)*.9)
    dg=np.clip((.010-np.abs(np.abs(u)-np.abs(v)))/.004,0,1)*np.clip((q-.12)/.1,0,1)*.5;rgb=rgb*(1-dg[...,None])+dg[...,None]*np.array((96,128,148));al=np.maximum(al,dg*.7);save(rgb*(.8+.3*n)[...,None],al*np.clip((1-q)/.05,0,1),name)
def paperspill(W=3.4,H=2.6,name='paperspill',seed=8):
    """쏟아진 기밀 서류: 겹쳐 놓인 종이와 직인, 붉은 봉인 띠 한 가닥"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(13):
        x,y=.55+r.rand()*(W-1.1),.5+r.rand()*(H-1.0);a=r.uniform(-.6,.6)+(math.pi/2 if r.rand()<.4 else 0);w_,h_=.52,.70;c=r.randint(196,222);P=_rot(x,y,w_,h_,a);d.polygon([((p+.03)*k,(q+.04)*k) for p,q in P],fill=(12,11,12,150));d.polygon([(p*k,q*k) for p,q in P],fill=(c,c-8,c-26,255))
        for j in range(6): t=-.24+j*.085;l=r.uniform(.24,.40);p0=(x+(-.20)*math.cos(a)-t*math.sin(a),y+(-.20)*math.sin(a)+t*math.cos(a));d.line([(p0[0]*k,p0[1]*k),((p0[0]+l*math.cos(a))*k,(p0[1]+l*math.sin(a))*k)],fill=(92,88,84,255),width=max(2,int(.020*k)))
        if i%4==1: d.ellipse([(x-.09)*k,(y+.04)*k,(x+.09)*k,(y+.22)*k],outline=(176,42,32,255),width=max(2,int(.026*k)))
    P=[(.3+2.8*t,.6+1.3*t+.20*math.sin(t*9)) for t in np.linspace(0,1,50)];d.line([(p*k,q*k) for p,q in P],fill=(162,34,28,255),width=int(.060*k),joint='curve');w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');n=noise(w,h,20,seed);save(a[...,:3]*(.68+.26*n)[...,None],a[...,3]/255*.97,name)
def duelring(W=11,H=11,name='duelring',seed=6):
    """둘로 나뉜 통제권: 왼쪽 절반은 푸른 고리, 오른쪽 절반은 붉은 고리. 가운데 한 줄에서 서로 맞물린다"""
    w,h,x,y=_grid(W,H);c=W/2;u,v=x-c,y-c;q=np.hypot(u,v);a=np.arctan2(v,u);n=noise(w,h,40,seed);side=(u-v)<0;col=np.where(side[...,None],np.array((74,186,216),'f4'),np.array((220,66,46),'f4'));al=np.zeros((h,w),'f4')
    for R,wd,s in((5.10,.055,1),(4.86,.020,.7),(3.60,.040,.9),(2.10,.040,.9)): m=np.clip((wd-np.abs(q-R))/.015,0,1);seg=np.clip((np.sin(a*(12 if R>4 else 8)+R)+.72)/.2,0,1);al=np.maximum(al,m*s*(.35+.65*seg));al=np.maximum(al,np.exp(-((q-R)/.12)**2)*.22*s)
    t=(np.abs(((a/(2*math.pi)*48)%1)-.5)<.10)&(q>4.55)&(q<4.86);al=np.maximum(al,t*.7);z=(u-v)/1.414;l=np.abs(z+.12*np.sign(np.sin((u+v)*3.2)))<.028;al=np.maximum(al,(l&(q<4.86))*.85);col=np.where((l&(q<4.86))[...,None],np.array((226,214,190),'f4'),col);save(col*(.55+.35*n)[...,None],al*.88*(.7+.3*n),name)
def greenpool(W=3.2,H=2.4,name='greenpool',seed=9):
    """샌 배양액: 탁한 녹색 웅덩이와 튄 방울, 한쪽 가장자리의 빛"""
    w,h,x,y=_grid(W,H);n=noise(w,h,20,seed);n2=noise(w,h,60,seed+1);u,v=(x-W/2)/(W/2),(y-H/2)/(H/2);q=np.hypot(u,v)+.42*(n-.5);m=np.clip((.70-q)/.035,0,1);r=np.random.RandomState(seed)
    for i in range(9): a=r.rand()*6.28;R=r.uniform(.74,.90);cx,cy=W/2*(1+R*math.cos(a)),H/2*(1+R*math.sin(a));s=r.uniform(.04,.10);m=np.maximum(m,np.clip((s-np.hypot(x-cx,y-cy))/.02,0,1))
    dy,dx=np.gradient(m);lit=np.clip((dy+dx)*6,0,1);sh=np.clip(-(dy+dx)*6,0,1);gl=np.clip(np.sin(u*7+v*4+n2*5)-.7,0,1)*m;save(np.array((44,96,62),'f4')*(.72+.4*n2)[...,None]*(1-.45*sh)[...,None]+(lit*.6+gl*.5)[...,None]*np.array((120,190,140)),m*.80,name)
def discshadow(W=40,H=24,name='discshadow',seed=2):
    """하늘을 막은 원반의 그림자: 상가 위로 내려앉은 거대한 둥근 어둠, 가장자리에 희미한 고리 무늬"""
    s=.18;w,h=int(W*K*s),int(H*K*s);y,x=np.mgrid[0:h,0:w].astype('f4');u,v=(x/w-.5)*2,(y/h-.5)*2;q=np.hypot(u,v);n=noise(w,h,40,seed);al=np.clip((.985-q)/.12,0,1)*.46
    for R,d_ in((.90,.10),(.66,.07),(.40,.06)): al+=np.exp(-((q-R)/.014)**2)*d_*np.clip((.985-q)/.05,0,1)
    save(np.zeros((h,w,3),'f4')+np.array((8,9,13)),np.clip(al,0,.62)*(.88+.12*n),name)
def sonicring(W=7,H=7,name='sonicring',seed=4):
    """음파가 지나간 바닥: 일정한 간격으로 밀려난 먼지 고리"""
    w,h,x,y=_grid(W,H);c=W/2;q=np.hypot(x-c,y-c);a=np.arctan2(y-c,x-c);n=noise(w,h,22,seed);n2=noise(w,h,80,seed+1);m=np.zeros((h,w),'f4');dk=m.copy()
    for i,R in enumerate((.85,1.50,2.12,2.72,3.24)): r=R+.035*np.sin(a*9+i)+.05*(n-.5);b=np.clip(np.sin(a*3+i*1.3)+1.1,0,1);m=np.maximum(m,np.exp(-((q-r)/.055)**2)*b*(1-.13*i));dk=np.maximum(dk,np.exp(-((q-r+.11)/.06)**2)*b*(1-.13*i))
    save(np.where((m>dk)[...,None],np.array((150,142,130),'f4'),np.array((18,17,18),'f4'))*(.75+.4*n2)[...,None],np.maximum(m*.62,dk*.60)*(.55+.45*n2),name)
ALLB=[timerings,crater,tracks,waterway,ctrlarrow,tunnel,paperspill,duelring,greenpool,discshadow,sonicring]
if __name__=='__main__':
    want=sys.argv[1:]
    for f in ALLB:
        if not want or f.__name__ in want: f()
