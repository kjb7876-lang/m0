# S-05 깔개: 전차 불빛 · 젖은 발자국 · 전차 선로 · 구두굽 발자국 · 군홧발 자국 · 눈 더미 · 등 아래 빈 자리 · 두 갈래 행적 · 먹물 · 기름길 · 타들어 가는 자리 · 재 · 호외
from decals_s6b import *
from decals_s6 import _aa,_out,_rot,_grid,_trail
def _im(im,W,H,name,seed,lo=.66,am=.96,nf=22):
    w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');n=noise(w,h,nf,seed);save(a[...,:3]*(lo+(1.0-lo)*n)[...,None],a[...,3]/255*am,name)
def tramcast(W=6,H=5,name='tramcast',seed=3):
    """창으로 들이친 마지막 전차의 불빛: 기울어 늘어난 창살 그림자, 한 귀퉁이의 푸른 불꽃빛"""
    w,h,x,y=_grid(W,H);n=noise(w,h,30,seed);v=y/H;u=(x-W/2+(v-.5)*1.3)/(W*.30*(1+.45*v));m=np.clip((1-np.abs(u))/.10,0,1)*np.clip(v/.06,0,1)*np.clip((1-v)/.45,0,1);bar=1-.80*np.clip((.055-np.abs(((u*2)%1)-.5))/.03,0,1);hb=1-.75*np.clip((.030-np.abs(v-.40))/.015,0,1)
    b=np.clip((u-.35)/.5,0,1)[...,None];rgb=np.array((214,164,96),'f4')*(1-b)+np.array((92,150,214),'f4')*b;save(rgb*(.75+.3*n)[...,None],m*bar*hb*.40*(.8+.3*n),name)
def _sole(d,k,x,y,a,s,c,heel=0,side=1):
    """발자국 하나: heel=1 은 구두굽(앞 갸름한 밑창 + 콕 찍힌 굽), 0 은 군화"""
    ca,sa=math.cos(a),math.sin(a);T=lambda p:[((x+(q[0]*ca-q[1]*sa)*s)*k,(y+(q[0]*sa+q[1]*ca)*s)*k) for q in p]
    if heel: d.polygon(T([(.02,-.045),(.10,-.062),(.19,-.050),(.245,0),(.19,.045),(.10,.052),(.02,.034)]),fill=c);d.ellipse([*T([(-.125,-.026)])[0],*T([(-.125,-.026)])[0]],fill=c);d.polygon(T([(-.120+.024*math.cos(t),.024*math.sin(t)) for t in np.linspace(0,6.283,13)]),fill=c)
    else:
        d.polygon(T([(-.02,-.060),(.10,-.085),(.21,-.070),(.265,0),(.21,.065),(.10,.078),(-.02,.056)]),fill=c);d.polygon(T([(-.17,-.055),(-.06,-.060),(-.06,.056),(-.17,.052)]),fill=c)
def heelsteps(W=8,H=1.4,name='heelsteps',seed=2):
    """지현의 구두 발자국: 또렷이 찍히다가 갈수록 눈에 지워진다"""
    im,d,k=_aa(W,H)
    for i in range(18): t=i/17;x=.35+t*(W-.7);y=H/2+.10*math.sin(t*5)+(.095 if i%2 else -.095);_sole(d,k,x,y,.06*math.cos(t*5),.92,(52,60,76,int(230*(1-t)**.8)+6),1)
    _im(im,W,H,name,seed,.7,.9)
def bootsteps(W=8,H=2.4,name='bootsteps',seed=4):
    """갔다가 되돌아온 군홧발 자국 두 줄: 같은 길을 몇 번이고 오갔다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for L,(y0,dr) in enumerate(((.62,1),(1.36,-1),(1.86,1))):
        for i in range(16): t=i/15;x=.4+t*(W-.8)+r.uniform(-.05,.05);x=x if dr>0 else W-x;y=y0+.13*math.sin(t*6+L*2)+(.13 if i%2 else -.13);e=min(1,min(x,W-x)/1.2);_sole(d,k,x,y,(0 if dr>0 else math.pi)+r.uniform(-.12,.12),1.0,(48,55,70,int((205,150,175)[L]*e)+4),0)
    _im(im,W,H,name,seed,.7,.85)
def wetboots(W=6,H=1.4,name='wetboots',seed=5):
    """눈 녹은 물이 밴 마룻바닥의 군홧발 자국"""
    im,d,k=_aa(W,H)
    for i in range(12): t=i/11;x=.35+t*(W-.7);y=H/2+.08*math.sin(t*4)+(.13 if i%2 else -.13);_sole(d,k,x,y,.05,1.0,(16,14,16,int(190*(1-t*.85))),0)
    _im(im,W,H,name,seed,.8,.72)
def tramrail(W=9,H=2.6,name='tramrail',seed=6):
    """길에 박힌 전차 선로: 두 줄의 쇠 홈과 그 사이 다져진 눈, 바퀴가 닦아 놓은 빛"""
    w,h,x,y=_grid(W,H);n=noise(w,h,26,seed);c=H/2;d=np.abs(np.abs(y-c)-.74);bed=np.exp(-(d/.17)**4)*.78;st=np.exp(-(d/.075)**2);u=np.abs(y-c);sn=np.exp(-((u-1.02)/.12)**2)*np.clip((n-.38)/.2,0,1)*.42
    rgb=np.array((34,36,41),'f4')*(1-st[...,None])+st[...,None]*np.array((138,147,159),'f4')*(.92+.16*n)[...,None];al=np.maximum(bed,st*.97);m=(sn>al)[...,None];save(np.where(m,np.array((150,162,178),'f4'),rgb),np.maximum(al,sn),name)
def snowdrift(W=6,H=4,name='snowdrift',seed=7):
    """바람에 쏠린 눈: 한쪽은 두껍고 다른 쪽은 결을 남기며 흩어진다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,12,seed);n2=noise(w,h,40,seed+1);u,v=(x-W/2)/(W/2),(y-H/2)/(H/2);q=np.hypot(u*1.02,v*1.05)+.42*(n-.5)+.12*(n2-.5);e=np.clip((.86-q)/.30,0,1);rp=np.sin((v*5+u*2+n*3)*3.0)*.5+.5;f=n*.6+.2*rp;dy,dx=np.gradient(f);lit=np.clip(-(dx+dy)*5+.5,0,1)
    save(np.array((158,170,186),'f4')*(.80+.26*lit)[...,None],e*(.62+.30*n2)*np.clip((1-np.maximum(np.abs(u),np.abs(v)))/.10,0,1),name)
def lampclear(W=3.4,H=3.4,name='lampclear',seed=8):
    """등불 아래 지현이 서 있던 자리: 오래 선 만큼 눈이 녹아 젖은 땅이 드러났고, 돌아서 나간 구두굽 자국 몇이 이어진다"""
    w,h,x,y=_grid(W,H);c=W/2;n=noise(w,h,10,seed);n1=noise(w,h,40,seed+1);q=np.hypot((x-c)/.86,(y-c)/.72)+.55*(n-.5)+.12*(n1-.5);m=np.clip((1.0-q)/.16,0,1);rim=np.exp(-((q-1.03)/.07)**2)
    rgb=np.array((50,46,46),'f4')*(.80+.45*n1)[...,None]*(1-m[...,None]*0);rgb=np.where((rim>m)[...,None],np.array((156,168,182),'f4'),rgb);save(rgb,np.maximum(m*.80,rim*.34),name)
def twotrails(W=9,H=5,name='twotrails',seed=9):
    """바닥에 두 줄로 늘어놓은 행적 서류: 떨어져 가던 줄이 끝에서 하나로 겹친다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for L in(0,1):
        P=[]
        for i in range(9):
            t=i/8;x=.55+t*(W-1.2);off=(1-t)**.8*1.55*(1 if L else -1)*(1 if i not in(3,6) else .12);y=H/2+off+r.uniform(-.06,.06);P.append((x,y))
        d.line([(p*k,q*k) for p,q in P],fill=((150,30,26,235),(20,18,22,240))[L],width=int(.050*k),joint='curve')
        for i,(x,y) in enumerate(P): a=r.uniform(-.30,.30);Q=_rot(x,y,.40,.54,a+math.pi/2);c=r.randint(188,212);d.polygon([((p+.03)*k,(q+.04)*k) for p,q in Q],fill=(10,9,10,140));d.polygon([(p*k,q*k) for p,q in Q],fill=(c,c-10,c-32,255));[d.line([((x-.17)*k,(y-.12+.08*j)*k),((x+.17-.07*(j%2))*k,(y-.12+.08*j)*k)],fill=(88,80,72,255),width=max(2,int(.016*k))) for j in range(4)];d.ellipse([(x-.05)*k,(y-.22)*k,(x+.05)*k,(y-.12)*k],fill=((160,30,26,255),(24,22,26,255))[L])
    _im(im,W,H,name,seed,.68,.97)
def inkspill(W=2.2,H=1.7,name='inkspill',seed=10):
    """엎지른 먹: 번진 가장자리와 튄 방울"""
    w,h,x,y=_grid(W,H);n=noise(w,h,18,seed);u,v=(x-W/2)/(W/2),(y-H/2)/(H/2);q=np.hypot(u,v)+.5*(n-.5);m=np.clip((.56-q)/.03,0,1);r=np.random.RandomState(seed)
    for i in range(16): a=r.rand()*6.28;R=r.uniform(.58,.92);cx,cy=W/2*(1+R*math.cos(a)),H/2*(1+R*math.sin(a));s=r.uniform(.015,.055);m=np.maximum(m,np.clip((s-np.hypot(x-cx,y-cy))/.012,0,1))
    gl=np.clip(np.sin(u*6+v*3+n*4)-.72,0,1)*m;save(np.array((13,13,20),'f4')+gl[...,None]*np.array((60,64,84)),m*.92,name)
def oiltrail(W=8,H=2,name='oiltrail',seed=11):
    """바닥에 부어 나간 기름길: 번들거리는 검은 물줄기"""
    w,h,x,y=_grid(W,H);n=noise(w,h,20,seed);n2=noise(w,h,60,seed+1);c=H/2+.22*np.sin(x*1.3)+.10*np.sin(x*3.1+1);wd=.34+.16*np.sin(x*2.2+n*3)+.18*(n-.5);q=np.abs(y-c)/np.maximum(.10,wd);m=np.clip((1-q)/.09,0,1)*np.clip(x/.5,0,1)*np.clip((W-x)/.5,0,1);gl=np.clip(np.sin((y-c)*9+x*1.4+n2*4)-.58,0,1)*m;save(np.array((15,11,9),'f4')*(.8+.4*n)[...,None]+gl[...,None]*np.array((150,92,50)),m*.86,name)
def burnfloor(W=6,H=6,name='burnfloor',seed=12):
    """타들어 가는 마루: 널을 따라 들쭉날쭉 번진 숯 자리, 가장자리마다 살아 있는 불씨 줄, 가운데는 하얀 재"""
    w,h,x,y=_grid(W,H);c=W/2;n=noise(w,h,7,seed);n1=noise(w,h,18,seed+5);n2=noise(w,h,54,seed+1);pl=np.floor(y*2.0);jag=np.random.RandomState(seed).uniform(-1,1,int(H*2)+2)[pl.astype(int)];u,v=(x-c-.42*jag)/c,(y-c)/c
    q=np.hypot(u*1.02,v*1.18)+.55*(n-.5)+.10*(n1-.5)+.05*(n2-.5);m=np.clip((.60-q)/.05,0,1);so=np.clip((.94-q)/.34,0,1)*.50;rim=np.exp(-((q-.585)/.026)**2)*np.clip((n1-.36)/.12,0,1);sm=np.clip((np.abs(((y*2.0)%1)-.5)-.44)/.04,0,1)*m
    rgb=np.array((24,20,19),'f4')*(.7+.7*n2)[...,None]*(1-.6*sm)[...,None]+rim[...,None]*np.array((226,86,24),'f4')*(.35+.9*n2)[...,None];ember=sm*np.clip((n1-.58)/.10,0,1);rgb+=ember[...,None]*np.array((200,70,20));a=np.clip((.16-q)/.30,0,1)*(.4+.6*n2);rgb+=a[...,None]*np.array((70,66,63))
    save(rgb,np.clip(np.maximum.reduce([m*.90,so,rim*.9]),0,.95)*np.clip((1-np.maximum(np.abs(x-c),np.abs(y-c))/c)/.08,0,1),name)
def burnfloor_ash(W=6,H=6,name='burnfloor_ash',seed=31):
    """식지 않은 재 자리: 둥근 테 없이 번진 그을음, 거북등으로 갈라진 틈에만 남은 불씨, 위에 얹힌 흰 재"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);n=noise(w,h,6,seed);n1=noise(w,h,16,seed+3);n2=noise(w,h,56,seed+1);u,v=(x-W/2)/(W/2),(y-H/2)/(H/2);q=np.hypot(u*1.05,v*1.1)+.62*(n-.5)+.16*(n1-.5);so=np.clip((.86-q)/.55,0,1)
    px,py=r.uniform(0,W,90),r.uniform(0,H,90);d=np.sort(np.stack([np.hypot(x+.22*(n1-.5)-a,y+.22*(n2-.5)-b) for a,b in zip(px,py)]),axis=0);cr=np.exp(-((d[1]-d[0])/.105)**2);hot=np.clip((so-.42)/.25,0,1)*np.clip((n1-.40)/.18,0,1);e=cr*hot;ash=np.clip((n-.52)/.14,0,1)*so*(1-e)
    rgb=np.array((26,22,21),'f4')*(.75+.5*n2)[...,None]*(1-.45*cr)[...,None];rgb=rgb*(1-.45*ash[...,None])+ash[...,None]*.45*np.array((112,108,104),'f4');rgb=rgb*(1-e[...,None])+e[...,None]*np.array((255,112,34),'f4')*(.70+.5*n2)[...,None]
    save(rgb,np.clip(np.maximum(so*.74*(.7+.5*n2),e*.95),0,.95)*np.clip((1-np.maximum(np.abs(u),np.abs(v)))/.12,0,1),name)
def ashdrift(W=6,H=4.4,name='ashdrift',seed=13):
    """내려앉은 재: 가벼운 결과 검은 부스러기"""
    w,h,x,y=_grid(W,H);n=noise(w,h,12,seed);n2=noise(w,h,46,seed+1);n3=noise(w,h,130,seed+2);u,v=(x-W/2)/(W/2),(y-H/2)/(H/2);q=np.hypot(u,v)+.46*(n-.5)+.14*(n2-.5);e=np.clip((.84-q)/.34,0,1);bk=np.clip((n3-.80)/.05,0,1);rgb=np.array((118,114,111),'f4')*(.68+.46*n2)[...,None]*(1-bk[...,None]*.8);save(rgb,e*(.56+.34*n2)*np.clip((1-np.maximum(np.abs(u),np.abs(v)))/.10,0,1),name)
def newsfall(W=4.4,H=3.4,name='newsfall',seed=22):
    """흩날려 내려앉은 호외: 이것만 불에 타지 않았다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);src=Image.open('/tmp/w/tex_ra/s5news.png').convert('RGBA')
    for i in range(9):
        x,y=.5+r.rand()*(W-1.0),.5+r.rand()*(H-1.0);a=r.uniform(0,360);p=src.resize((int(.50*k),int(.67*k)),Image.LANCZOS);sh=Image.new('RGBA',p.size,(8,7,8,150));f=r.uniform(.72,.95);p=Image.fromarray((np.asarray(p).astype('f4')*np.array((f,f*.98,f*.92,1),'f4')).astype('u1'))
        for q,o in((sh,.04),(p,0)): q=q.rotate(a,expand=True,resample=Image.BICUBIC);px,py=int((x+o)*k-q.width/2),int((y+o)*k-q.height/2);im.alpha_composite(q,(max(0,px),max(0,py)))
    _im(im,W,H,name,seed,.72,.97)
ALL5=[tramcast,heelsteps,bootsteps,wetboots,tramrail,snowdrift,lampclear,twotrails,inkspill,oiltrail,burnfloor,ashdrift,newsfall,burnfloor_ash]
if __name__=='__main__':
    want=sys.argv[1:]
    for f in ALL5:
        if not want or f.__name__ in want: f()
