# R-03 바닥 깔개: 판결문 더미, 벽의 움푹한 자국, 누운 창틀, 두 얼굴 종이, 빗물 고임, 푸른 틈, 책장 골, 금박 조각, 작은 탈출구, 계약서, 영수증, 금박 수련
from decals_rd import *
from decals_rd import _grid
from PIL import Image,ImageDraw
def _aa(W,H,k=80,ss=3): im=Image.new('RGBA',(int(W*k*ss),int(H*k*ss)),(0,0,0,0));return im,ImageDraw.Draw(im),k*ss
def _out(im,W,H,name,seed=0,soft=.0,shade=None):
    """손으로 그린 판을 줄여, 얼룩을 얹고 저장"""
    w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');n=noise(w,h,20,seed);n2=noise(w,h,70,seed+1);rgb=a[...,:3]*(.92+.10*n+.06*n2)[...,None];save(rgb,a[...,3]/255,name)
def _rot(cx,cy,w,h,t): c,s=math.cos(t),math.sin(t);return [(cx+a*c-b*s,cy+a*s+b*c) for a,b in((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))]
def verdicts(W=4.6,H=3.6,name='verdicts',seed=4,n=30):
    """검은 판결문 낱장이 쏟아져 쌓였다: 가운데는 두껍고 가장자리는 흩어진다. 줄마다 핏빛 활자"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);L=[]
    for i in range(n): a=r.uniform(0,6.28);q=r.uniform(0,1)**.75;L.append((W/2+q*(W/2-.42)*math.cos(a),H*.44+q*(H/2-.42)*math.sin(a)*.96,r.uniform(-.7,.7),q))
    L.sort(key=lambda p:-p[3])
    for cx,cy,t,q in L:
        P=_rot(cx,cy,.42,.58,t);S_=[(x+.035,y+.05) for x,y in P];d.polygon([(x*k,y*k) for x,y in S_],fill=(6,5,6,150));c=int(r.uniform(44,62));d.polygon([(x*k,y*k) for x,y in P],fill=(c,c-3,c+1,255),outline=(104,98,94,255),width=max(1,int(.010*k)))
        for g in range(6):
            v=-.22+.075*g;l=.30*(1 if g%3 else .6);A=_rot(cx,cy,1,1,t);c0,s0=math.cos(t),math.sin(t);p=[(cx+u*c0-v*s0,cy+u*s0+v*c0) for u in(-.15,-.15+l)];d.line([(x*k,y*k) for x,y in p],fill=(178,42,34,255) if g else (206,196,180,255),width=int((.030 if g else .036)*k))
    _out(im,W,H,name,seed)
def wallcrater(W=5.2,H=4.6,name='wallcrater',seed=6):
    """등이 처박혀 움푹 부서진 벽면: 어긋난 회벽 조각, 드러난 벽돌과 욋가지, 사방으로 뻗은 금"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);X,Y=x-W/2,y-H/2;f=noise(w,h,22,seed);g=noise(w,h,60,seed+1);a=np.arctan2(Y,X);R=np.hypot(X/1.12,Y);edge=.95+.16*np.sin(3*a+1)+.12*np.sin(5*a+2)+.07*np.sin(9*a)+.22*(f-.5);d=R-edge;m=np.clip(-d/.025,0,1)
    bx=(x+(np.floor(y/.24)%2)*.30)%.60;by=y%.24;br=(np.minimum(np.minimum(bx,.60-bx),np.minimum(by,.24-by))>.022);rgb=np.where(br[...,None],np.array((104,66,54),'f4')*(.8+.35*g)[...,None],np.array((44,36,32),'f4'))*(.45+.55*np.clip(R/edge,0,1)**1.4)[...,None]
    rgb*=(1-.55*np.clip(1+d/.20,0,1)*np.clip((-X-Y)*1.2+.4,0,1))[...,None];al=m.copy();lip=np.clip(1-np.abs(d-.045)/.045,0,1);rgb=np.where((lip>m)[...,None],np.array((186,178,162),'f4')*(.72+.3*g)[...,None],rgb);al=np.maximum(al,lip*.95)
    for i in range(15):                                                                                           # 뻗은 금
        t=i*2*math.pi/15+r.uniform(-.14,.14);L=r.uniform(.75,1.45);p=[(edge.mean()*.92*math.cos(t)*1.12,edge.mean()*.92*math.sin(t))];q=t
        for _ in range(6): q+=r.uniform(-.38,.38);p.append((p[-1][0]+L/6*math.cos(q),p[-1][1]+L/6*math.sin(q)))
        for j,(u,v) in enumerate(zip(p[:-1],p[1:])):
            dx,dy=v[0]-u[0],v[1]-u[1];tt=np.clip(((X-u[0])*dx+(Y-u[1])*dy)/(dx*dx+dy*dy),0,1);e=np.hypot(X-u[0]-tt*dx,Y-u[1]-tt*dy);wd=.034*(1-(j+.5)/6)+.006;c=np.clip((wd-e)/.012+.5,0,1);rgb=np.where((c>al)[...,None],np.array((30,26,25),'f4'),rgb);al=np.maximum(al,c*.92)
    for i in range(16):                                                                                           # 튄 회벽 조각
        t=r.uniform(0,6.28);q=r.uniform(1.25,2.05);cx,cy=q*1.1*math.cos(t),q*.92*math.sin(t);s=r.uniform(.07,.17);th=r.uniform(0,3);u=(X-cx)*math.cos(th)+(Y-cy)*math.sin(th);v=-(X-cx)*math.sin(th)+(Y-cy)*math.cos(th);e=s-np.maximum(np.abs(u)+.35*np.abs(v),np.abs(v)*1.4);sh=np.clip((e+.035)/.05,0,1)*.45;c=np.clip(e/.014,0,1);rgb=np.where((c>.02)[...,None],np.array((178,170,155),'f4')*(.80+.25*g)[...,None],np.where((sh>al)[...,None],np.array((14,12,12),'f4'),rgb));al=np.maximum(np.maximum(al,sh),c)
    save(rgb,al,name)
def flatwindow(W=4.0,H=3.0,name='flatwindow',seed=2):
    """바닥처럼 누운 벽의 창: 나무 창틀 여섯 칸, 유리 너머로 밤하늘이 발밑에 비친다. 한 칸은 깨졌다"""
    im,d,k=_aa(W,H);R=lambda x0,y0,x1,y1,c:d.rectangle((x0*k,y0*k,x1*k,y1*k),fill=c);R(.10,.14,W-.04,H-.02,(10,8,8,120));R(.06,.06,W-.10,H-.10,(116,84,58,255));R(.12,.12,W-.16,H-.16,(88,62,43,255));x0,y0,x1,y1=.26,.26,W-.30,H-.30;R(x0,y0,x1,y1,(22,32,50,255));cw=(x1-x0)/3;ch=(y1-y0)/2
    for i in range(3):
        for j in range(2):
            a,b=x0+i*cw,y0+j*ch;d.polygon([(p*k,q*k) for p,q in((a+cw*.14,b+ch),(a+cw*.46,b),(a+cw*.66,b),(a+cw*.34,b+ch))],fill=(46,64,92,255));d.polygon([(p*k,q*k) for p,q in((a+cw*.52,b+ch),(a+cw*.84,b),(a+cw*.90,b),(a+cw*.58,b+ch))],fill=(40,56,82,255))
    a,b=x0+2*cw,y0;d.polygon([(p*k,q*k) for p,q in((a+.18,b+.22),(a+.52,b+.10),(a+.62,b+.42),(a+.98,b+.52),(a+.70,b+.74),(a+.60,b+1.02),(a+.38,b+.78),(a+.12,b+.80),(a+.26,b+.52))],fill=(6,7,10,255))
    for p,q in(((.40,.46),(.10,.02)),((.62,.42),(1.05,.16)),((.70,.74),(1.02,1.08)),((.38,.78),(.16,1.10))): d.line([((a+p[0])*k,(b+p[1])*k),((a+q[0])*k,(b+q[1])*k)],fill=(150,168,190,255),width=int(.016*k))
    for i in range(1,3): x=x0+i*cw;R(x-.045,y0,x+.045,y1,(112,80,55,255));R(x-.045,y0,x-.020,y1,(142,106,76,255))
    y=y0+ch;R(x0,y-.045,x1,y+.045,(112,80,55,255));R(x0,y-.045,x1,y-.020,(142,106,76,255));R(.06,.06,W-.10,.10,(150,114,82,255));R(.06,.06,.10,H-.10,(146,110,80,255));_out(im,W,H,name,seed)
def _face(d,k,cx,cy,s,side,c=(44,60,104,255)):
    """붓으로 그린 얼굴: side 0 정면 · 1 옆모습(왼쪽을 본다)"""
    L=lambda P,w=.034:d.line([((cx+a*s)*k,(cy+b*s)*k) for a,b in P],fill=c,width=int(w*k),joint='curve');arc=lambda x,y,rx,ry,a,b,w=.034:L([(x+rx*math.cos(t),y+ry*math.sin(t)) for t in np.linspace(a,b,24)],w)
    if side==0: arc(0,.02,.36,.50,0,6.3);arc(-.15,-.06,.08,.030,0,6.3,.022);arc(.15,-.06,.08,.030,0,6.3,.022);arc(-.15,-.17,.10,.04,3.5,5.9,.03);arc(.15,-.17,.10,.04,3.5,5.9,.03);L([(.0,-.06),(-.045,.13),(.03,.15)],.024);arc(0,.27,.12,.045,.2,2.9,.030);arc(0,-.12,.42,.46,3.3,6.1,.07);L([(-.14,.50),(-.16,.70)]);L([(.14,.50),(.16,.70)])
    else: L([(-.10,-.48),(-.24,-.30),(-.25,-.14),(-.40,.08),(-.27,.13),(-.31,.22),(-.26,.27),(-.29,.34),(-.20,.46),(-.02,.44),(.06,.56),(.08,.72)]);arc(.06,-.16,.36,.38,3.6,7.2,.07);L([(-.20,-.06),(-.10,-.09)],.026);L([(-.24,-.17),(-.08,-.20)],.030);arc(.14,.04,.055,.09,-1.8,1.9,.026);L([(-.26,.27),(-.15,.28)],.024)
def twofaces(W=3.6,H=2.6,name='twofaces',seed=8):
    """도겸이 나란히 놓은 두 장: 한 사람의 정면과 옆모습. 포개지 않아 사이에 푸른 틈이 있다"""
    im,d,k=_aa(W,H);w,h,x,y=_grid(W,H)
    for cx,t,side in((.92,-.05,0),(2.68,.055,1)):
        P=_rot(cx,1.30,1.42,2.06,t);d.polygon([((a+.05)*k,(b+.07)*k) for a,b in P],fill=(8,8,12,130));d.polygon([(a*k,b*k) for a,b in P],fill=(188,180,160,255),outline=(142,134,116,255),width=int(.014*k));_face(d,k,cx,1.22,1.18,side)
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');al=a[...,3]/255;gap=np.exp(-((x-1.80)/.13)**2)*np.clip(np.minimum(y-.10,H-.10-y)/.5,0,1)*(1-np.clip(al*2,0,1));rgb=a[...,:3]*(.92+.10*noise(w,h,20,seed))[...,None];rgb=np.where((al<.05)[...,None],np.array((58,112,214),'f4'),rgb);save(rgb,np.maximum(al,gap*.85),name)
def rainpuddle(W=5.6,H=3.2,name='rainpuddle',seed=5):
    """골목 고랑을 따라 길게 고인 빗물: 둥글지 않고 찢긴 가장자리, 가로등과 푸른 하늘이 비치고 빗방울 고리가 진다"""
    w,h,x,y=_grid(W,H);f=noise(w,h,16,seed);g=noise(w,h,44,seed+1);d=np.full((h,w),9.,'f4')
    for cx,cy,ln,wd in((2.6,1.3,2.0,.46),(3.6,1.85,1.6,.40),(1.5,1.85,1.1,.28),(4.3,1.15,.9,.20),(2.4,2.45,1.2,.17)): t=np.clip((x-cx)/ln,-1,1);d=np.minimum(d,np.hypot(np.maximum(np.abs(x-cx)-ln*.98,0),y-cy-.12*np.sin(x*1.5+cy*3))-wd*np.sqrt(np.maximum(1-t*t,.02)))
    d+=.34*(f-.5)+.10*(g-.5);m=np.clip(-d/.05,0,1);wet=np.clip(-(d-.18)/.24,0,1)*.42;rgb=np.zeros((h,w,3),'f4')+np.array((26,35,50));sk=np.clip(.5+.5*np.sin(x*1.1-y*2.4+2*f),0,1)**3;rgb+=sk[...,None]*np.array((52,78,118))*.8
    for cx,cy,q in((2.2,1.25,.26),(3.7,1.9,.32),(3.1,1.15,.18),(1.5,1.85,.16),(4.4,1.75,.17)):
        e=np.hypot(x-cx,(y-cy));
        for s in(1,.55): rgb+=np.exp(-((e-q*s)/.018)**2)[...,None]*np.array((112,142,184))*.65
    rim=np.clip(1-np.abs(d+.05)/.045,0,1);rgb+=rim[...,None]*np.array((70,88,116))*.7;save(rgb,np.maximum(m*.92,wet),name)
def bluegap(W=1.6,H=6.0,name='bluegap',seed=7):
    """도겸이 벌린 종이 사이의 푸른 틈: 양옆 종이 모서리, 가운데로 새는 푸른빛과 번진 물감"""
    w,h,x,y=_grid(W,H);f=noise(w,h,18,seed);g=noise(w,h,50,seed+1);c=W/2+.05*np.sin(y*1.7)+.04*np.sin(y*4.1);hw=(.17+.05*np.sin(y*2.3+1))*np.sqrt(np.clip(np.minimum(y,H-y)/.9,0,1));e=np.abs(x-c)-hw;m=np.clip(-e/.02,0,1);bl=np.clip(1-(e-.0)/(.34+.18*f),0,1)**1.6*.62*np.clip(np.minimum(y,H-y)/.7,0,1);rgb=np.zeros((h,w,3),'f4')+np.array((36,68,138));core=np.clip(-e/.12,0,1);rgb+=core[...,None]*np.array((60,84,66))
    lip=np.clip(1-np.abs(e-.030)/.028,0,1)*(np.abs(x-c)>0)*np.clip(np.minimum(y,H-y)/.5,0,1);rgb=np.where((lip>.35)[...,None],np.array((186,186,182),'f4')*(.8+.25*g)[...,None],rgb);save(rgb,np.maximum(np.maximum(m*.96,bl),lip*.95),name)
def bookfold(W=2.0,H=9.0,name='bookfold',seed=9):
    """책장처럼 반으로 접힌 바닥의 골: 가운데 깊은 틈, 한쪽 모서리는 빛을 받고 다른 쪽은 그늘진다"""
    w,h,x,y=_grid(W,H);f=noise(w,h,20,seed);c=W/2+.03*np.sin(y*1.3);u=x-c;end=np.clip(np.minimum(y,H-y)/.8,0,1);dk=np.exp(-(np.maximum(u,0)/.42)**1.3)*(u>0)*.72+np.exp(-(np.maximum(-u,0)/.16)**1.2)*(u<=0)*.62;lt=np.clip(1-np.abs(u+.075)/.030,0,1)*.80;cr=np.clip((.040-np.abs(u))/.014,0,1);rgb=np.zeros((h,w,3),'f4')+np.array((9,8,10));rgb=np.where((lt>.12)[...,None],np.array((196,188,170),'f4')*(.75+.3*f)[...,None],rgb);a=np.maximum(dk,lt)*end;a=np.maximum(a,cr*end);rgb=np.where((cr>.4)[...,None],np.array((4,4,5),'f4'),rgb);save(rgb,a,name)
def goldleaf(W=4.2,H=3.4,name='goldleaf',seed=11,n=26):
    """흩날려 떨어진 얇은 금박 조각: 구겨지고 찢긴 낱장, 접힌 자리만 밝다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(n):
        a=r.uniform(0,6.28);q=math.sqrt(r.rand());cx,cy=W/2+q*(W/2-.30)*math.cos(a),H/2+q*(H/2-.30)*math.sin(a);s=r.uniform(.10,.24);m=r.randint(5,8);t=np.sort(r.uniform(0,6.28,m));P=[(cx+s*r.uniform(.6,1.1)*math.cos(u),cy+s*r.uniform(.6,1.1)*math.sin(u)) for u in t];d.polygon([((x+.03)*k,(y+.04)*k) for x,y in P],fill=(10,8,5,120));c=np.array((176,136,62))*r.uniform(.78,1.10);d.polygon([(x*k,y*k) for x,y in P],fill=(*map(int,c),255));e=(P[0],P[m//2]);d.polygon([(x*k,y*k) for x,y in(P[0],P[1],e[1])],fill=(*map(int,np.minimum(255,c*1.28)),255));d.line([(x*k,y*k) for x,y in e],fill=(*map(int,c*.62),255),width=int(.012*k))
    _out(im,W,H,name,seed)
def exitdoor(open_=False,W=1.5,H=2.1,name='exitdoor',seed=3):
    """도겸이 바닥에 붓으로 그린 작은 탈출구: 물감 문틀과 손잡이. 열린 것은 틈으로 빛이 샌다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);B=(92,138,206,255)
    def stroke(P,w):
        for j in range(5): o=r.uniform(-.018,.018,2);d.line([((a+o[0])*k,(b+o[1])*k) for a,b in P],fill=(B[0]+int(r.uniform(-16,16)),B[1]+int(r.uniform(-14,14)),B[2]+int(r.uniform(-20,16)),255 if j<3 else 170),width=int(w*k*r.uniform(.55,1)),joint='curve')
    d.rectangle((.22*k,.20*k,(W-.22)*k,(H-.18)*k),fill=(24,34,58,235) if not open_ else (250,226,168,255))
    if open_: d.polygon([(a*k,b*k) for a,b in((.22,.20),(.70,.36),(.70,H-.04),(.22,H-.18))],fill=(38,56,96,255));d.line([(.70*k,.36*k),(.70*k,(H-.04)*k)],fill=(16,22,40,255),width=int(.03*k))
    stroke([(.20,H-.12),(.20,.18),(W-.20,.18),(W-.20,H-.12),(.20,H-.12)],.095)
    if not open_: stroke([(.42,.44),(W-.42,.44),(W-.42,.98),(.42,.98),(.42,.44)],.038);stroke([(.42,1.22),(W-.42,1.22),(W-.42,H-.36),(.42,H-.36),(.42,1.22)],.038);d.ellipse(((W-.42)*k,1.04*k,(W-.31)*k,1.15*k),fill=(214,196,140,255))
    _out(im,W,H,name,seed)
def contract(W=3.6,H=4.6,name='contract',seed=14):
    """모든 보상을 받을 자격이 나에게만 있다는 계약서: 굵은 인쇄 글줄, 금 테두리, 비어 있는 서명란"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);R=lambda a,b,c_,e,f:d.rectangle((a*k,b*k,c_*k,e*k),fill=f)
    P=[(.12,.14),(W*.5,.08),(W-.14,.12),(W-.10,H*.45),(W-.13,H-.16),(W*.55,H-.10),(.10,H-.14),(.14,H*.5)];d.polygon([((a+.06)*k,(b+.08)*k) for a,b in P],fill=(8,7,6,130));d.polygon([(a*k,b*k) for a,b in P],fill=(178,166,138,255))
    for o,w in((.26,.040),(.34,.014)): d.rectangle((o*k,o*k,(W-o)*k,(H-o)*k),outline=(150,112,48,255),width=int(w*k))
    R(W*.30,.56,W*.70,.72,(52,38,32,255))
    for j in range(8):
        y=.98+.25*j;x=.56;E=W-.56 if j<7 else W*.62
        while x<E-.05: l=min(r.uniform(.14,.36),E-x);R(x,y,x+l,y+.095,(74,60,50,255));x+=l+.075
    d.line([(.56*k,3.10*k),((W-.56)*k,3.10*k)],fill=(150,112,48,255),width=int(.02*k));R(W*.40,3.40,W-.52,3.98,(206,196,170,255));d.rectangle((W*.40*k,3.40*k,(W-.52)*k,3.98*k),outline=(128,34,28,255),width=int(.035*k));R(.56,3.62,W*.40-.14,3.74,(74,60,50,255));_out(im,W,H,name,seed)
def receipt(W=1.9,H=4.0,name='receipt',seed=15):
    """찢긴 배달 영수증: 긴 종이띠, 옅은 줄, 푸른 '배달 완료' 도장"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);x0,x1=.22,W-.22;T_=[(x0+(x1-x0)*i/12,.14+(.09 if i%2 else 0)) for i in range(13)];Bt=[(x1-(x1-x0)*i/9,H-.20-r.uniform(0,.26)) for i in range(10)];P=T_+Bt;d.polygon([((a+.05)*k,(b+.06)*k) for a,b in P],fill=(8,8,8,130));d.polygon([(a*k,b*k) for a,b in P],fill=(196,190,174,255))
    for j in range(9):
        y=.42+.19*j;a=x0+.12;d.rectangle((a*k,y*k,(a+r.uniform(.40,.72))*k,(y+.055)*k),fill=(96,92,88,255));d.rectangle(((x1-.36)*k,y*k,(x1-.12)*k,(y+.055)*k),fill=(96,92,88,255))
    cx,cy=W/2,2.72;P=_rot(cx,cy,1.12,.50,-.14);d.line([(a*k,b*k) for a,b in P+P[:1]],fill=(46,92,176,255),width=int(.05*k));
    from PIL import ImageFont;import subprocess
    F=ImageFont.truetype(subprocess.check_output(['fc-match','-f','%{file}','sans:lang=ko']).decode(),int(.30*k));t=Image.new('RGBA',(int(1.1*k),int(.5*k)),(46,92,176,0));ImageDraw.Draw(t).text((t.width/2,t.height/2),'배달완료',fill=(46,92,176,255),font=F,anchor='mm');t=t.rotate(8,expand=True,resample=Image.BICUBIC);im.alpha_composite(t,(int(cx*k-t.width/2),int(cy*k-t.height/2)))
    _out(im,W,H,name,seed)
def goldlily(W=6.4,H=5.4,name='goldlily',seed=21):
    """바닥이 검은 물로 바뀌며 금박 조각이 수련 잎처럼 떠 있다: 찢긴 물가, 갈라진 금빛 잎, 물속에 가라앉은 낮은 지붕"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);f=noise(w,h,18,seed);g=noise(w,h,50,seed+1);a=np.arctan2(y-H/2,x-W/2);R=np.hypot((x-W/2)/(W/2-.25),(y-H/2)/(H/2-.25));d=R-(.80+.09*np.sin(3*a+1)+.07*np.sin(5*a+2.4)+.05*np.sin(8*a))+.22*(f-.5);m=np.clip(-d/.030,0,1);wet=np.clip(-(d-.10)/.13,0,1)*.40;rgb=np.zeros((h,w,3),'f4')+np.array((13,15,20))
    for cx,cy,s,t in((2.3,2.0,.62,.35),(3.9,3.1,.74,-.25)):                                                       # 물에 잠긴 지붕
        u=(x-cx)*math.cos(t)+(y-cy)*math.sin(t);v=-(x-cx)*math.sin(t)+(y-cy)*math.cos(t);e=np.minimum(s-np.abs(u),s*.66-np.abs(v));q=np.clip(e/.05,0,1)*.62;c=np.where((v<0)[...,None],np.array((46,52,62),'f4'),np.array((32,37,46),'f4'))*(.9+.14*np.sin(u*42))[...,None];rgb=rgb*(1-q[...,None])+c*q[...,None]
    sh=np.clip(np.sin(x*1.1+y*2.6+2.4*f)-.72,0,1)*3;rgb+=sh[...,None]*np.array((52,60,74));rim=np.clip(1-np.abs(d+.03)/.028,0,1);rgb+=rim[...,None]*np.array((60,66,78));al=np.maximum(m*.95,wet);P=[]
    while len(P)<13:
        q=r.uniform(.20,.44);cx,cy=r.uniform(.9,W-.9),r.uniform(.8,H-.8)
        D_=d[int(cy/H*h),int(cx/W*w)]
        if D_<-.06-q/(W/2) and all(math.hypot(cx-a_,cy-b_)>(q+c_)*1.05 for a_,b_,c_ in P): P.append((cx,cy,q))
        elif r.rand()<.002: break
    for i,(cx,cy,q) in enumerate(P):
        X,Y=x-cx,y-cy;e=np.hypot(X,Y);a0=r.uniform(0,6.28);b=np.mod(np.arctan2(Y,X)-a0+math.pi,2*math.pi)-math.pi;L=q*(1+.09*np.sin(5*b+i)+.06*np.sin(9*b+2*i));cut=np.clip((np.abs(b)-.20)*e/.015,0,1);c=np.clip((L-e)/.016,0,1)*cut;s=np.clip((L+.03-np.hypot(X-.05,Y-.07))/.08,0,1)*.5;rgb*=(1-s*(1-c)*.6)[...,None];v=np.clip(np.abs(np.sin(b*4+i))*1.0,0,1)**.4;G=np.array((172,134,64),'f4')*(.72+.34*v+.20*(g-.5))[...,None];rgb=rgb*(1-c[...,None])+G*c[...,None]
    save(rgb,al,name)
if __name__=='__main__':
    import sys;A=sys.argv[1:];D={'verdicts':verdicts,'wallcrater':wallcrater,'flatwindow':flatwindow,'twofaces':twofaces,'rainpuddle':rainpuddle,'bluegap':bluegap,'bookfold':bookfold,'goldleaf':goldleaf,'exitdoor':exitdoor,'exitdoor-open':lambda:exitdoor(True,name='exitdoor-open'),'contract':contract,'receipt':receipt,'goldlily':goldlily}
    for k in A or D:D[k]()
