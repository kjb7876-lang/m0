# R-01 바닥 깔개: 젖은 발자국 · 늘어난 발판 · 청록 물감 선로 · 거대한 도화지 · 찢긴 바닥 · 교정 부호 · 이어 붙인 화폭 · 물감 튄 자국 · 침대 바퀴 자국 · 깨진 명찰 · 흩날린 명단 · 정원 흙 · 노란 물감
from decals_rc import *
from decals_rc import _aa,_out,_rot,_grid
from PIL import ImageFont
FONT='/tmp/w/bl/font.ttf'
def _sole(d,k,x,y,l,w,t,c,heel=True):
    """신발 자국 하나: 앞창 타원 + 뒤축. t = 걷는 방향"""
    e=[(x+l*.18*math.cos(t)+l*.32*math.cos(a)*math.cos(t)-w/2*math.sin(a)*math.sin(t),y+l*.18*math.sin(t)+l*.32*math.cos(a)*math.sin(t)+w/2*math.sin(a)*math.cos(t)) for a in np.linspace(0,6.283,26)]
    d.polygon([(p*k,q*k) for p,q in e],fill=c)
    if heel: d.polygon([(p*k,q*k) for p,q in _rot(x-l*.30*math.cos(t),y-l*.30*math.sin(t),l*.26,w*.80,t)],fill=c)
def wetsteps(L=8,H=3.4,name='wetsteps',seed=3):
    """줄지어 걸어 나간 젖은 발자국: 물기가 고인 자리만 짙고 가장자리에 창백한 물빛. 가로로 이어 붙인다"""
    im,d,k=_aa(L,H);r=np.random.RandomState(seed)
    for lane in range(5):
        y0=.42+lane*.62+r.uniform(-.06,.06);st=L/round(L/r.uniform(.56,.70));l=r.uniform(.30,.40);w=l*.42;n=round(L/st);off=r.uniform(0,st)
        for i in range(n):
            x=off+i*st;y=y0+(.105 if i%2 else -.105)+.05*math.sin(2*math.pi*x/L+lane)
            for ox in(-L,0,L): _sole(d,k,x+ox,y,l,w,r.uniform(-.06,.06)+(.06 if i%2 else -.06),(255,255,255,255))
    w,h,x,y=_grid(L,H);m=np.asarray(im.filter(ImageFilter.GaussianBlur(3)).resize((w,h),Image.LANCZOS)).astype('f4')[...,3]/255;n=noise(w,h,26,seed);m=np.clip(m*1.5-.55*n*(1-m),0,1);up=np.roll(np.roll(m,2,0),2,1);rim=np.clip(up-m,0,1);lo=np.clip(np.roll(np.roll(m,-2,0),-2,1)-m,0,1)
    rgb=np.zeros((h,w,3),'f4')+np.array((26,34,44));rgb+=np.clip(m-.5,0,1)[...,None]*n[...,None]*np.array((46,62,78));rgb=rgb*(1-rim[...,None])+np.array((150,172,192))*rim[...,None];save(rgb,np.clip(m*.72+rim*.5+lo*.12,0,.9),name)
def launchpad(W=6.4,H=5.4,name='launchpad',seed=5):
    """원형 발판의 윤곽: 바깥 고리·눈금·가운데 여섯 쐐기. 오른쪽 가장자리가 검은 선로 두 줄로 늘어난다"""
    im,d,k=_aa(W,H);cx,cy=2.7,H/2;C=(18,18,22,255);S=(112,118,126,255)
    for R,wd in((2.42,.20),(1.86,.07),(1.02,.12)):
        d.ellipse([(cx-R)*k,(cy-R)*k,(cx+R)*k,(cy+R)*k],outline=C,width=int(wd*k))
        d.arc([(cx-R)*k,(cy-R)*k,(cx+R)*k,(cy+R)*k],170,290,fill=S,width=max(2,int(.018*k)))
    for i in range(48):
        a=i*math.pi/24;R0=2.02 if i%4 else 1.92;d.line([((cx+R0*math.cos(a))*k,(cy+R0*math.sin(a))*k),((cx+2.18*math.cos(a))*k,(cy+2.18*math.sin(a))*k)],fill=S if i%4==0 else C,width=int((.045 if i%4==0 else .03)*k))
    for i in range(6):
        a=i*math.pi/3+.26;P=[(cx+q*math.cos(a+s),cy+q*math.sin(a+s)) for q,s in((1.18,-.30),(1.72,-.36),(1.72,.36),(1.18,.30))];d.polygon([(p*k,q*k) for p,q in P],fill=(30,31,36,255),outline=(84,88,96,255),width=max(1,int(.016*k)))
    for s in(-1,1):   # 고리 가장자리가 엿가락처럼 늘어난 선로
        P=[(cx+2.36*math.cos(a),cy+2.36*math.sin(a)) for a in np.linspace(s*1.05,s*.62,8)]+[(cx+2.36*math.cos(.62)+t*(W-cx-2.36*math.cos(.62)),cy+s*(2.36*math.sin(.62)-(2.36*math.sin(.62)-.42)*(1-(1-t)**2.2))) for t in np.linspace(0,1,24)][1:]
        d.line([(p*k,q*k) for p,q in P],fill=C,width=int(.20*k),joint='curve');d.line([((p)*k,(q-.055)*k) for p,q in P],fill=S,width=max(2,int(.022*k)),joint='curve')
    _out(im,W,H,name,seed)
def blackrails(L=8,H=1.6,name='blackrails',seed=8):
    """가짜 길: 검게 그어진 선로 두 줄과 붓으로 그은 침목. 가로로 이어 붙인다"""
    im,d,k=_aa(L,H);r=np.random.RandomState(seed);n=11
    for i in range(n):
        x=(i+.5)*L/n;w=.17+.03*r.rand();y0,y1=.14+.06*r.rand(),H-.14-.06*r.rand();P=[(x-w/2+.03*r.rand(),y0),(x+w/2,y0+.03),(x+w/2-.03*r.rand(),y1),(x-w/2,y1-.04)];d.polygon([(p*k,q*k) for p,q in P],fill=(25,24,28,235))
    for y in(.38,H-.38):
        d.rectangle([0,(y-.095)*k,L*k,(y+.095)*k],fill=(14,14,18,255));d.rectangle([0,(y-.060)*k,L*k,(y-.036)*k],fill=(118,124,134,255))
    _out(im,L,H,name,seed)
def tealrails(L=8,H=2.6,name='tealrails',seed=11,end=False):
    """덜 마른 청록 물감으로 그은 선로: 붓모 결, 두껍게 밀린 턱, 흘러내린 물감. 가로로 이어 붙인다"""
    w,h,x,y=_grid(L,H);r=np.random.RandomState(seed);rgb=np.zeros((h,w,3),'f4')+np.array((20,60,62));al=np.zeros((h,w),'f4')
    per=lambda f,p=0:np.sin(2*math.pi*f*x/L+p)
    def stroke(v,half,L_,edge,depth,seedv):
        """v = 획 가운데서 떨어진 거리"""
        nonlocal rgb,al
        q=np.abs(v)/half;m=np.clip((1-q)/edge,0,1);br=np.zeros_like(v)
        for f,a in((23,.5),(41,.3),(67,.2)): br+=a*np.sin(v*f*2.2/half*.9+seedv+.6*L_)
        lit=.78+.30*br;ridge=np.clip(1-np.abs(q-.90)/.10,0,1);lit+=ridge*np.where(v<0,.62,-.42);lit=lit[...,None];col=np.array((34,112,110))*lit+np.clip(br-.55,0,1)[...,None]*np.array((120,150,140))
        a=(m*depth)[...,None];rgb=rgb*(1-a)+np.clip(col,4,235)*a;al=np.maximum(al,m*depth)
    n=round(L/.80)
    for i in range(n):   # 침목: 세로로 내리그은 넓은 붓 자국
        c=(i+.5)*L/n;half=.19+.03*r.rand();y0,y1=.18+.14*r.rand(),H-.18-.14*r.rand();v=x-c+.03*np.sin(y*5+i);g=np.clip((y-y0)/.10,0,1)*np.clip((y1-y)/.22,0,1);dry=np.clip(1.2-np.clip((y-y1+.5)/.5,0,1)*(.5+.5*np.sin(v*150+i)),0,1);t=np.zeros_like(v)
        q=np.abs(v)/half;m=np.clip((1-q)/.14,0,1)*g*dry;br=.5*np.sin(v*96+i)+.5*np.sin(v*170+2*i);ridge=np.clip(1-np.abs(q-.88)/.12,0,1);lit=(.62+.20*br+ridge*np.where(v<0,.42,-.30))[...,None];a=(m*.92)[...,None];rgb=rgb*(1-a)+np.clip(np.array((26,82,84))*lit,4,235)*a;al=np.maximum(al,m*.92)
    for yy,p in((.62,.4),(H-.62,2.1)):
        v=y-yy-.028*per(1,p)-.016*per(3,p*2);half=.165+.018*per(2,p)
        sh=np.clip(1-np.abs(v-.21)/.10,0,1)*.55;al=np.maximum(al,sh*.8);rgb*=1-sh[...,None]*.7;stroke(v,half,per(2,p),.10,1.0,p)
        for j in range(6):   # 흘러내린 물감
            c=(j+.35+.4*r.rand())*L/6;ln=r.uniform(.10,.34);u=np.abs(np.mod(x-c+L/2,L)-L/2);vv=y-(yy+.14);m=np.clip((.036-u)/.012,0,1)*(vv>0)*np.clip((ln-vv)/.02,0,1);m=np.maximum(m,np.clip((.052-np.hypot(u,(vv-ln)*.8))/.012,0,1));a=m[...,None];rgb=rgb*(1-a)+np.array((44,132,128))*a;al=np.maximum(al,m)
    if end:   # 막다른 끝: 붓이 떨어지며 결대로 갈라져 끊긴다
        cut=L-1.7+.9*noise(w,h,26,seed+2)*(.4+.6*np.abs(np.sin(y*9)))+.5*np.sin(y*23)*.4;al*=np.clip((cut-x)/.10,0,1)
    save(rgb,al*.96,name)
def bigpaper(W=9,H=6,name='bigpaper',seed=13):
    """거대한 도화지: 여기까지 걸어온 발자국이 그려져 있고 앞은 비어 있다. 아래 귀퉁이에 두껍게 떠 올린 이름 도겸, 겹쳐 비치는 여섯 이름"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    P=[(.22+.05*r.rand(),.26)]+[(x,.20+.06*r.rand()) for x in np.arange(.8,W-.5,.6)]+[(W-.24,.30)]+[(W-.18-.07*r.rand(),y) for y in np.arange(.9,H-.5,.6)]+[(W-.30,H-.26)]+[(x,H-.18-.07*r.rand()) for x in np.arange(W-.9,.5,-.6)]+[(.26,H-.30)]+[(.18+.07*r.rand(),y) for y in np.arange(H-.9,.5,-.6)]
    d.polygon([((x+.07)*k,(y+.09)*k) for x,y in P],fill=(8,9,12,150));d.polygon([(x*k,y*k) for x,y in P],fill=(178,172,158,255),outline=(224,220,206,255),width=int(.022*k))
    for x in(W/3,2*W/3): d.line([(x*k,.24*k),(x*k,(H-.24)*k)],fill=(146,140,128,255),width=int(.02*k));d.line([((x+.02)*k,.24*k),((x+.02)*k,(H-.24)*k)],fill=(204,199,186,255),width=int(.012*k))
    ink=(44,42,50,235)
    for i in range(12):
        t=i/11;x=.7+t*4.4;y=1.15+1.9*t+.34*math.sin(t*4.2);a=math.atan2(1.9+1.43*math.cos(t*4.2),4.4);s=.13 if i%2 else -.13;_sole(d,k,x-s*math.sin(a),y+s*math.cos(a),.40,.165,a,ink)
    d.line([(5.55*k,3.10*k),(5.92*k,3.32*k)],fill=ink,width=int(.045*k))
    F=lambda s:ImageFont.truetype(FONT,int(s*k))
    for i,(nm,x,y) in enumerate((('고흐',5.75,4.10),('달리',7.55,4.02),('피카소',5.55,5.16),('클림트',7.30,5.28),('모네',6.80,3.92),('마네',8.05,4.66))):   # 겹쳐 새겨진 이름
        d.text((x*k,y*k),nm,font=F(.34),fill=(126,119,110,255),anchor='mm')
    for dx,dy,c in((.045,.055,(66,60,60,255)),(-.02,-.025,(120,196,190,255)),(0,0,(30,104,102,255))): d.text(((6.85+dx)*k,(4.64+dy)*k),'도겸',font=F(.92),fill=c,anchor='mm')
    _out(im,W,H,name,seed)
def floortear(W=6.6,H=4.6,name='floortear',seed=17):
    """종이처럼 찢겨 벌어진 바닥: 말려 올라간 흰 가장자리, 아래 어둠에 거꾸로 매달린 그림들"""
    w,h,x,y=_grid(W,H);n=noise(w,h,30,seed);n2=noise(w,h,9,seed+3);c=H/2+.42*np.sin(x*1.15+.4)+.12*np.sin(x*3.7);t=np.clip(np.sin(np.clip(x/W,0,1)*math.pi),0,1)**.62;half=1.34*t*(1+.16*np.sin(x*2.3+1))-.04;d1=half-np.abs(y-c)+(n2-.5)*.16+(n-.5)*.16
    im,dr,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(17):   # 천장에 박쥐처럼 매달린 그림들: 깊이 내려갈수록 어둡고 작다
        z=r.rand();s=.30+.34*z;cx,cy=r.uniform(.7,W-.7),H/2+.42*math.sin(1.15*r.uniform(0,W)+.4)*.4+r.uniform(-1.0,1.0);tt=r.uniform(-.28,.28);g=.30+.60*z
        L_=lambda p:tuple(int(v*g) for v in p)+(255,);dr.line([(cx*k,(cy+s*.62)*k),(cx*k,(cy+s*.62+.6)*k)],fill=L_((70,62,56)),width=int(.018*k))
        dr.polygon([(p*k,q*k) for p,q in _rot(cx,cy,s,s*1.24,tt)],fill=L_((150,112,58)));bg=[(74,96,132),(150,70,56),(92,112,96),(148,130,92)][i%4];dr.polygon([(p*k,q*k) for p,q in _rot(cx,cy,s*.80,s*1.04,tt)],fill=L_(bg))
        co,si=math.cos(tt),math.sin(tt);T=lambda a,b:((cx+a*s*co-b*s*si)*k,(cy+a*s*si+b*s*co)*k)   # 거꾸로 떨어지는 사람
        dr.line([T(0,.02),T(0,.26)],fill=L_((24,22,26)),width=int(.13*s*k));q=T(0,.34);R=.085*s*k;dr.ellipse([q[0]-R,q[1]-R,q[0]+R,q[1]+R],fill=L_((216,196,170)));dr.line([T(-.03,.03),T(-.14,-.26)],fill=L_((24,22,26)),width=int(.06*s*k));dr.line([T(.03,.03),T(.10,-.28)],fill=L_((24,22,26)),width=int(.06*s*k));dr.line([T(-.05,.22),T(-.24,.38)],fill=L_((216,196,170)),width=int(.045*s*k));dr.line([T(.05,.22),T(.22,.40)],fill=L_((216,196,170)),width=int(.045*s*k))
    pic=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');pa=pic[...,3:]/255;deep=np.zeros((h,w,3),'f4')+np.array((9,9,13));rgb=deep*(1-pa)+pic[...,:3]*pa;sh=np.clip(1-d1/.42,0,1)*np.where(y<c,1,.35);rgb*=(1-.86*sh)[...,None]
    lip=.17+.10*n;m=np.clip(d1/.02,0,1);lp=np.clip((d1+lip)/.02,0,1)*(1-m);v=np.clip(-d1/lip,0,1);pap=np.where(y<c,1,.80)[...,None]*(np.array((196,190,176))*(1.06-.42*v)[...,None]*(.90+.16*n2)[...,None]);rgb=rgb*(1-lp[...,None])+pap*lp[...,None];out=np.clip(1-(-d1-lip)/.10,0,1)*(d1<-lip)*.42*(half>.02);rgb=np.where((out>0)[...,None],np.array((8,8,10)),rgb);save(rgb,np.where(half>0,np.maximum(np.maximum(m,lp),out),0),name)
def redmarks(W=4.6,H=3.4,name='redmarks',seed=19,n=26):
    """깨진 종에서 쏟아진 핏빛 교정 부호: 돼지 꼬리·끼움표·취소선·자리바꿈"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);P=[]
    while len(P)<n:
        a=r.uniform(-2.5,.7);q=r.uniform(.12,1);x,y=.9+q*(W-1.5)*abs(math.cos(a*.6)),H*.5+q*(H/2-.35)*math.sin(a*1.7)
        if .28<x<W-.28 and .28<y<H-.28 and all(math.hypot(x-u,y-v)>.40 for u,v in P): P.append((x,y))
        elif r.rand()<.004: break
    for i,(cx,cy) in enumerate(P):
        s=r.uniform(.15,.23);t=r.uniform(-.8,.8);co,si=math.cos(t),math.sin(t);T=lambda a,b:((cx+a*s*co-b*s*si)*k,(cy+a*s*si+b*s*co)*k);c=(int(r.uniform(158,206)),30,28,255);w=int(r.uniform(.032,.044)*k);g=i%5
        if g==0: Q=[(-1,.9),(-.5,.1),(0,-.7),(.5,-.8),(.6,-.3),(.1,0),(-.2,-.4),(.2,-.9),(.9,-1.1)]
        elif g==1: Q=[(-.8,.8),(0,-.8),(.8,.8)]
        elif g==2: Q=[(-1.1,.1),(-.4,-.12),(.3,.12),(1.1,-.1)]
        elif g==3: Q=[(-1,-.2),(-.6,.6),(0,.6),(.1,0),(.2,-.6),(.8,-.6),(1.1,.1)]
        else: Q=[(.7,-.8),(-.2,-.9),(-.8,-.2),(-.6,.6),(.2,.9),(.8,.3),(.6,-.4),(.1,-.7)]
        Z_=[T(*p) for p in cr_(Q)];d.line([(a+.02*k,b+.026*k) for a,b in Z_],fill=(30,6,8,150),width=w,joint='curve');d.line(Z_,fill=c,width=w,joint='curve')
        if g==2: d.line([T(-1.0,.42),T(1.0,.24)],fill=c,width=w)
    _out(im,W,H,name,seed)
def cr_(Q,n=8):
    import sys as S;S.path.insert(0,'/tmp/w/sets')
    from setkit import cr
    return cr(Q,n)
def stitchcanvas(W=8,H=4.6,name='stitchcanvas',seed=29):
    """억지로 이어 붙인 화폭 바닥: 여섯 풍경의 밑그림이 비치고, 두꺼운 물감과 굵은 바느질이 이음매를 덮는다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);X=[.2,1.62,2.86,4.18,5.44,6.60,W-.2];bg=[(120,96,80),(112,122,118),(96,70,60),(98,100,110),(132,116,86),(118,130,140)]
    top=[.28+.16*r.rand() for _ in X];bot=[H-.28-.16*r.rand() for _ in X];sl=[0]+[r.uniform(-.16,.16) for _ in X[1:-1]]+[0]
    for i in range(6):
        Q=[(X[i]-sl[i],top[i]),(X[i+1]-sl[i+1],top[i]+.05),(X[i+1]+sl[i+1],bot[i]),(X[i]+sl[i],bot[i]-.05)];d.polygon([((a+.05)*k,(b+.06)*k) for a,b in Q],fill=(8,8,10,150));d.polygon([(a*k,b*k) for a,b in Q],fill=bg[i]+(255,));mx,my,s=(X[i]+X[i+1])/2,H/2,.42;D_=tuple(int(v*.42) for v in bg[i])+(255,);ln=int(.020*k);T=lambda a,b,o=0:((mx+a*s*1.12+o)*k,(my+b*s*1.12-o)*k);Ls=lambda *P:[d.line([T(p[0]+r.uniform(-.05,.05),p[1]+r.uniform(-.05,.05),o) for p in P],fill=D_[:3]+(a_,),width=ln,joint='curve') for o,a_ in((0,235),(.022,150),(-.03,95))]
        if i==0: Ls((-1,.2),(1,.2));Ls((-1,.2),(-.9,1.1));Ls((1,.2),(.9,1.1));Ls((-.5,.2),(-.5,-.3),(-.1,-.3),(-.1,.2));Ls((.3,.2),(.45,-.6),(.6,.2))   # 만찬 식탁
        elif i==1: Ls((-1.1,1),(-1.1,-.3),(0,-1.1),(1.1,-.3),(1.1,1),(-1.1,1));[Ls((a,0),(a,.5),(a+.35,.5),(a+.35,0),(a,0)) for a in(-.8,.4)]   # 학교
        elif i==2: Ls((-1,-1),(1,-1));Ls((-1,-.7),(1,-.7));Ls((-.8,-1),(-.8,1.1));Ls((.8,-1),(.8,1.1));Ls((-1,1.1),(1,1.1))   # 대련장 문
        elif i==3: Ls((-.7,1.3),(-.7,-1.3),(.7,-1.3),(.7,1.3));[Ls((-.7,b),(.7,b)) for b in(-.8,-.3,.2,.7)]   # 열여섯 층 탑
        elif i==4: Ls((-.6,-.9),(.6,-.9),(0,.1),(-.6,-.9));Ls((0,.1),(0,.9));Ls((-.5,.9),(.5,.9))   # 빈 잔
        else: Ls(*[(1.05*math.cos(a),1.05*math.sin(a)) for a in np.linspace(0,6.283,30)]);Ls(*[(.55*math.cos(a),.55*math.sin(a)) for a in np.linspace(0,6.283,24)])   # 원형 발판
        for g in range(4):   # 위를 덮은 두꺼운 물감 획: 붓모마다 길이가 다르다
            a,b=(X[i]+X[i+1])/2+r.uniform(-.18,.18),r.choice([r.uniform(.62,1.45),r.uniform(H-1.45,H-.62)]);l=r.uniform(.5,.86);t=r.uniform(-.42,.42);c=[(38,100,100),(156,124,54),(126,52,44)][int(r.randint(3))];bw=r.uniform(.9,1.4)
            for j in range(9):
                v=(j-4)*.026*bw;l0,l1=-l/2+r.uniform(0,.12),l/2-r.uniform(0,.26);e=.86+.30*((j*5)%7)/6;co,si=math.cos(t),math.sin(t);q=[(a+u*co-(v+.05*math.sin(u*5+g))*si,b+u*si+(v+.05*math.sin(u*5+g))*co) for u in np.linspace(l0,l1,9)];d.line([(p*k,z*k) for p,z in q],fill=tuple(int(min(255,z*e)) for z in c)+(240,),width=int(.030*bw*k),joint='curve')
    for i in range(1,6):
        for j in range(9):
            b=top[i]+.3+j*(H-1.1)/8.4;a=X[i]+sl[i]*(b-H/2)/(H/2);d.line([((a-.16)*k,(b-.04)*k),((a+.16)*k,(b+.05)*k)],fill=(20,16,18,255),width=int(.045*k));d.line([((a-.15)*k,(b-.055)*k),((a+.15)*k,(b+.03)*k)],fill=(196,184,160,255),width=int(.018*k))
    _out(im,W,H,name,seed)
def paintfall(W=4.2,H=3.0,name='paintfall',seed=31):
    """이젤 밑에 흘러 고인 물감: 색마다 번진 웅덩이가 겹쳐 굳고, 둘레로 잔 방울이 튀었다"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);n=noise(w,h,26,seed);n2=noise(w,h,7,seed+1);rgb=np.zeros((h,w,3),'f4');al=np.zeros((h,w),'f4')
    for c,ox,oy,k,big in(((44,42,50),-.10,.06,9,.40),((38,98,96),-.62,.10,8,.30),((192,142,34),.34,-.10,8,.30),((150,56,44),.70,.32,6,.20),((186,178,158),-.16,-.40,6,.17)):
        F=np.zeros((h,w),'f4')
        for i in range(k): a,q=r.uniform(0,6.28),r.rand()**.6;R=big*r.uniform(.55,1.0);F+=np.exp(-(((x-W/2-ox-q*.62*math.cos(a))/(R*1.18))**2+((y-H/2-oy-q*.42*math.sin(a))/R)**2)*1.5)
        for i in range(14):   # 튄 방울: 멀수록 잘다
            a,q=r.uniform(0,6.28),r.uniform(.75,1.45);R=.085*(1.75-q)*r.uniform(.5,1.1)+.012;F+=1.4*np.exp(-(((x-W/2-ox*.6-q*1.18*math.cos(a)))**2+((y-H/2-oy*.6-q*.86*math.sin(a)))**2)/(R*R))
        dd=F-.62-(n-.5)*.22;m=np.clip(dd/.10,0,1);sh=np.clip((dd+.16)/.16,0,1)*(1-m);rim=np.clip(1-np.abs(dd-.12)/.12,0,1)
        rgb=rgb*(1-sh[...,None]*.6*(al>.5)[...,None]);rgb=np.where((sh*.42>al)[...,None],np.array((12,11,13)),rgb);al=np.maximum(al,sh*.42);v=np.array(c)*(.90+.16*n2)[...,None]*(1+.26*rim)[...,None];rgb=rgb*(1-m[...,None])+v*m[...,None];al=np.maximum(al,m*.96)
    save(rgb,al,name)
def bedruts(L=8,H=2.2,name='bedruts',seed=37):
    """눈밭을 시계추처럼 오간 침대 바퀴 자국: 겹쳐 난 가는 골 여섯 줄, 밀려난 눈 턱. 가로로 이어 붙인다"""
    w,h,x,y=_grid(L,H);n=noise(w,h,18,seed);n=(n+np.roll(n,w//2,1))/2;rgb=np.zeros((h,w,3),'f4')+np.array((78,88,108));al=np.zeros((h,w),'f4');X=2*math.pi*x/L
    for yy,p,a in((.40,0,1),(1.62,0,1),(.56,1.7,.72),(1.78,1.7,.72),(.30,3.6,.55),(1.50,3.6,.55)):
        v=y-yy-.075*np.sin(X+p)-.028*np.sin(3*X+p*2);m=np.clip((.060-np.abs(v))/.022,0,1)*a;b=np.clip(1-np.abs(v+.085)/.034,0,1)*a;s=np.clip(1-np.abs(v-.088)/.036,0,1)*a
        rgb=rgb*(1-m[...,None])+np.array((52,60,80))*m[...,None]*(.8+.4*n)[...,None];rgb=np.where((b>.06)[...,None]&(m<.1)[...,None],np.array((196,206,220)),rgb);al=np.maximum(al,np.maximum(m*.74,np.maximum(b*.50,s*.10)))
    save(rgb,al,name)
def _tag(d,k,cx,cy,t,txt,F,half=0,c=(214,212,204)):
    s=1;P=_rot(cx,cy,.62,.30,t);d.polygon([((a+.025)*k,(b+.035)*k) for a,b in P],fill=(22,26,38,150))
    if half:   # 갈라진 명찰: 두 조각이 어긋난다
        co,si=math.cos(t),math.sin(t);T=lambda a,b,o:((cx+(a+o)*co-b*si)*k,(cy+(a+o)*si+(b+o*.7)*co)*k)
        for o,Q in((-.02,[(-.31,-.15),(.02,-.15),(-.05,.02),(.04,.15),(-.31,.15)]),(.03,[(.02,-.15),(.31,-.15),(.31,.15),(.04,.15),(-.05,.02)])): d.polygon([T(a,b,o) for a,b in Q],fill=c+(255,),outline=(96,98,106,255),width=max(1,int(.010*k)))
    else: d.polygon([(a*k,b*k) for a,b in P],fill=c+(255,),outline=(96,98,106,255),width=max(1,int(.010*k)))
    f=ImageFont.truetype(F,int(.20*k));g=Image.new('RGBA',(int(.7*k),int(.36*k)),(0,0,0,0));ImageDraw.Draw(g).text((.35*k,.17*k),txt,font=f,fill=(46,48,62,255),anchor='mm');g=g.rotate(-math.degrees(t),expand=True,resample=Image.BICUBIC);d._image.alpha_composite(g,(int(cx*k-g.width/2),int(cy*k-g.height/2)))
def brokentags(W=3.4,H=2.4,name='brokentags',seed=41):
    """벽에서 떨어져 부서진 플라스틱 명찰: 이름은 지워졌고 하나만 은재"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i,(x,y,t,h) in enumerate(((.62,.60,.35,1),(1.42,.44,-.22,0),(2.36,.62,.5,1),(1.00,1.24,-.6,0),(1.88,1.20,.12,0),(2.78,1.36,-.3,1),(.72,1.90,.2,1),(1.70,1.96,-.42,1),(2.54,1.98,.28,0))): _tag(d,k,x,y,t,'은재' if i==4 else '',FONT,h,(222,220,210) if i==4 else tuple(int(v) for v in r.uniform(150,186)*np.array((1,1.0,.98))))
    _out(im,W,H,name,seed)
def listpaper(W=6.4,H=2.6,name='listpaper',seed=43,n=17):
    """꽃밭에 감춰져 있다 날아오른 흰 명단 조각들: 줄만 남고 이름은 없다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);P=[]
    while len(P)<n:
        x,y=r.uniform(.35,W-.35),r.uniform(.35,H-.35)
        if all(math.hypot(x-u,y-v)>.52 for u,v in P): P.append((x,y))
        elif r.rand()<.004: break
    for x,y in P:
        t=r.uniform(-1.2,1.2);w,h=r.uniform(.30,.42),r.uniform(.24,.32);c=int(r.uniform(188,216));Q=_rot(x,y,w,h,t);d.polygon([((a+.035)*k,(b+.05)*k) for a,b in Q],fill=(10,12,16,130));d.polygon([(a*k,b*k) for a,b in Q],fill=(c,c-3,c-12,255));co,si=math.cos(t),math.sin(t);f=[Q[2],Q[3],((Q[3][0]*.62+Q[0][0]*.38),(Q[3][1]*.62+Q[0][1]*.38))];d.polygon([(a*k,b*k) for a,b in f],fill=(c-46,c-47,c-52,255))
        for g in range(3): v=-h*.30+g*h*.20;d.line([((x+u*w*co-v*si)*k,(y+u*w*si+v*co)*k) for u in(-.36,.36 if g else .05)],fill=(120,116,112,255),width=int(.014*k))
    _out(im,W,H,name,seed)
def gardenbed(W=11,H=7.6,name='gardenbed',seed=47):
    """문 너머로 들어온 바깥 정원: 젖은 흙과 짧은 풀, 가운데로 난 흙길, 가장자리는 타일 틈으로 스민다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,80,seed);n2=noise(w,h,22,seed+1);n3=noise(w,h,7,seed+2);u,v=(x/W-.5)*2,(y/H-.5)*2;q=np.maximum(np.abs(u),np.abs(v))+(n-.5)*.36+(n2-.5)*.14;al=np.clip((.90-q)/.045,0,1)
    rgb=np.array((84,64,48))*(.62+.62*n2+.24*n3)[...,None];path=np.clip(1-np.abs(y-H/2-.7*np.sin(x*.55))/.95+(n2-.5)*.5,0,1);path=np.clip(path*2.4,0,1);g=np.clip((n-.30)*3.2,0,1)*(1-path)
    im,d,k=_aa(W,H,k=52,ss=2);r=np.random.RandomState(seed)
    for i in range(5200):   # 풀잎: 짧고 굽은 획
        a,b=r.uniform(0,W),r.uniform(0,H);G=g[min(h-1,int(b*K)),min(w-1,int(a*K))]
        if r.rand()>G: continue
        l=r.uniform(.10,.22);t=-1.57+r.uniform(-.7,.7);s=r.uniform(.55,1.1);c=(int(104*s),int(146*s),int(70*s),255);d.line([(a*k,b*k),((a+l*.5*math.cos(t))*k,(b+l*.5*math.sin(t))*k),((a+l*math.cos(t+.35))*k,(b+l*math.sin(t+.35))*k)],fill=c,width=int(.026*k))
    p=np.asarray(im.resize((w,h),1)).astype('f4');a=p[...,3:]/255;rgb=rgb*(1-.62*g[...,None])+np.array((58,88,46))*.62*g[...,None];rgb=rgb*(1-a)+p[...,:3]*a;rgb+=path[...,None]*np.array((26,21,17));save(rgb*.98,al,name)
def snowridge(W=9.6,H=3.4,name='snowridge',seed=59):
    """바람이 밀어 놓은 눈 이랑: 위쪽 등은 희고, 등 너머 아래로 푸른 그늘이 길게 진다. 둘레는 바닥 눈에 스민다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,60,seed);n2=noise(w,h,14,seed+1);n3=noise(w,h,5,seed+2);rgb=np.zeros((h,w,3),'f4')+np.array((206,222,246));al=np.zeros((h,w),'f4')
    for cx,cy,L,D,b in((2.9,.95,2.5,.62,.22),(6.6,1.25,2.7,.72,-.18),(4.5,2.25,3.0,.66,.14)):
        t=np.clip((x-cx)/L,-1,1);e=np.clip(1-t*t,0,1)**1.3;v=y-cy-b*np.sin(t*2.4)-(n-.5)*.09;lit=np.clip(1+v/(.26+D*.5*e),0,1)*(v<0);sd=np.clip(1-v/(D*(.35+.85*e)),0,1)*(v>=0)
        A=np.clip(1+v/(.42+D*.7*e),0,1)**1.7*(v<.05)*np.clip((.05-v)/.10,0,1)*.80*e;S=sd**1.3*np.clip((v+.02)/.10,0,1)*.34*e;k=S>al;rgb=np.where((S>A)[...,None]&k[...,None],np.array((44,66,118)),rgb);rgb=np.where(((A>=S)&(A>al))[...,None],np.array((212,230,255))*(.95+.08*n3)[...,None],rgb);al=np.maximum(al,np.maximum(A,S))
    ed=np.clip(np.minimum(np.minimum(x,W-x)/1.1,np.minimum(y,H-y)/.45),0,1);save(rgb*(.95+.10*n2)[...,None],al*ed,name)
def yellowpool(W=4.6,H=3.6,name='yellowpool',seed=53):
    """검은 태양에서 흘러나온 노란 물감: 두껍게 고여 번지고, 녹아 처진 숫자가 떠 있다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,44,seed);n2=noise(w,h,12,seed+1);u,v=(x/W-.5)*2,(y/H-.5)*2;an=np.arctan2(v,u);lob=lambda t,w:np.exp(-((np.angle(np.exp(1j*(an-t))))/w)**2);R=.58+.05*np.sin(2*an+1)+.24*lob(.35,.20)+.30*lob(2.5,.16)+.18*lob(-2.2,.24)+.26*lob(1.35,.13)+.14*lob(-.9,.18);q=np.hypot(u,v);dd=R-q+(n-.5)*.12;m=np.clip(dd/.02,0,1);rim=np.clip(1-np.abs(dd-.055)/.05,0,1);side=np.clip(-(u+v)*.9,-1,1);sw=np.clip((n-.35)*1.6,0,1)
    gl=np.clip(1-np.abs(dd-.12-.03*n)/.018,0,1)*np.clip(-(u+v)*1.3-.15,0,1);rgb=np.array((206,142,8))*(.84+.16*sw)[...,None]*(1+.34*rim*side)[...,None]+gl[...,None]*np.array((60,74,96));sh=np.clip((dd+.10)/.10,0,1)*(1-m);im,d,k=_aa(W,H);F=ImageFont.truetype(FONT,int(.44*k))
    for i,(tx,a,b,t) in enumerate((('12',2.2,.95,8),('3',3.35,1.6,-22),('6',2.5,2.55,14),('9',1.25,1.85,-10),('7',1.75,2.35,30))):
        g=Image.new('RGBA',(int(1.0*k),int(1.2*k)),(0,0,0,0));gd=ImageDraw.Draw(g);gd.text((.5*k,.5*k),tx,font=F,fill=(52,36,18,255),anchor='mm');gd.line([(.5*k,.6*k),(.52*k,.92*k)],fill=(52,36,18,255),width=int(.045*k));g=g.rotate(t,resample=Image.BICUBIC);im.alpha_composite(g,(int((a-.5)*k),int((b-.5)*k)))
    p=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');a=p[...,3:]/255;rgb=rgb*(1-a)+p[...,:3]*a;rgb=np.where((m<.5)[...,None],np.array((10,9,8)),rgb);save(rgb,np.maximum(m*.97,sh*.34),name)
ALL=[wetsteps,launchpad,blackrails,tealrails,bigpaper,floortear,redmarks,stitchcanvas,paintfall,bedruts,brokentags,listpaper,gardenbed,yellowpool,snowridge]
if __name__=='__main__':
    import sys;A=sys.argv[1:]
    for f in ALL:
        if not A or f.__name__ in A: f()
    if not A or 'tealrails-end' in A: tealrails(name='tealrails-end',end=True)
