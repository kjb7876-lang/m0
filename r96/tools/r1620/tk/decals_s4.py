# S-04 깔개: 빗물 웅덩이 · 넘어진 테이프 · 붉은 실 · 물감 얼룩 · 무너진 구멍 · 달린 발자국 · 톱밥 · 검붉은 비와 맑은 비 · 점과 선 · 두드림 물결 · 타다 만 사진 · 의자 자리 고리 · 영수증 조각 · 양탄자
import sys
from decals_s5 import *
sys.path.insert(0,'/tmp/w/bl')
from s6tex import F
from decals_s5 import _aa,_out,_rot,_grid,_trail,_im,_sole
def edgef(u,v,w=.10): return np.clip((1-np.maximum(np.abs(u),np.abs(v)))/w,0,1)
def _uv(W,H): w,h,x,y=_grid(W,H);return w,h,x,y,(x-W/2)/(W/2),(y-H/2)/(H/2)
def lotpuddle(W=5,H=3.6,name='lotpuddle',seed=41):
    """바퀴 자국에 고인 빗물: 어두운 하늘빛, 한쪽 가장자리만 희게 뜬다. 빗방울 고리 몇"""
    w,h,x,y,u,v=_uv(W,H);r=np.random.RandomState(seed);n=noise(w,h,7,seed);n2=noise(w,h,40,seed+1);q=np.hypot(u*1.02,v*1.05)+.66*(n-.5)+.06*(n2-.5);m=np.clip((.66-q)/.05,0,1);wet=np.clip((.88-q)/.20,0,1)
    g=np.clip((x*.6-y+2.2)/3.6,0,1);rgb=np.array((40,50,60),'f4')*(1-g[...,None])+np.array((78,94,108),'f4')*g[...,None];rgb*=(.88+.22*n2)[...,None];dy,dx=np.gradient(q);rim=np.exp(-((q-.62)/.030)**2)*np.clip(-(dx+dy)/np.hypot(dx,dy).max()*2.2+.15,0,1);rgb+=rim[...,None]*np.array((92,104,112))
    for _ in range(9):
        a,b,R=r.uniform(1.0,W-1.0),r.uniform(.8,H-.8),r.uniform(.10,.24);d=np.hypot(x-a,y-b)
        for z in(1,.55): rgb+=(np.exp(-((d-R*z)/.012)**2)*.5*m)[...,None]*np.array((104,120,130))
    save(np.where((m>.02)[...,None],rgb,np.array((26,25,24),'f4')),np.maximum(m*.90,wet*.46)*edgef(u,v),name)
def tapefall(W=6.4,H=1.8,name='tapefall'):
    """끊어져 바닥에 늘어진 출입 금지 띠"""
    im,d,k=_aa(W,H);P=[(x,H/2+.30*math.sin(x*1.2+.4)+.10*math.sin(x*3.1)) for x in np.linspace(.25,W-.25,160)];L=[0]
    for a,b in zip(P[:-1],P[1:]): L.append(L[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    for i in range(len(P)-1):
        (x0,y0),(x1,y1)=P[i],P[i+1];t=math.atan2(y1-y0,x1-x0);tw=.075*(.35+.65*abs(math.cos(L[i]*.9+.3)));nx,ny=-math.sin(t)*tw,math.cos(t)*tw;c=(196,154,34,255) if int(L[i]/.26)%2 else (30,28,27,255);d.polygon([((x0+nx)*k,(y0+ny)*k),((x1+nx)*k,(y1+ny)*k),((x1-nx)*k,(y1-ny)*k),((x0-nx)*k,(y0-ny)*k)],fill=c)
    _im(im,W,H,name,42,.72,.95)
def redthread(W=8,H=6,name='redthread',seed=43):
    """바닥을 가로질러 병과 병을 잇는 붉은 실, 매듭마다 작은 고리"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);K_=[(.4,1.0),(2.2,3.2),(4.0,1.4),(5.6,4.4),(7.5,2.6),(1.2,5.2),(6.6,.6)];E=((0,1),(1,2),(2,3),(3,4),(1,5),(5,3),(2,6),(6,4))
    for e,(a,b) in enumerate(E):
        A,B=K_[a],K_[b];s=r.uniform(-.30,.30);P=[(A[0]+(B[0]-A[0])*t+s*math.sin(t*3.1416)*(B[1]-A[1])*.3+.04*math.sin(t*9+e),A[1]+(B[1]-A[1])*t-s*math.sin(t*3.1416)*(B[0]-A[0])*.3+.04*math.cos(t*8+e)) for t in np.linspace(0,1,50)];d.line([(p[0]*k+.02*k,p[1]*k+.03*k) for p in P],fill=(14,8,10,150),width=int(.034*k));d.line([(p[0]*k,p[1]*k) for p in P],fill=(164,20,26,255),width=int(.028*k))
    for x,y in K_:
        for q in range(3): R=.07+.035*q;d.ellipse(((x-R)*k,(y-R*.9)*k,(x+R)*k,(y+R*.9)*k),outline=(150,16,22,255),width=int(.022*k))
    _im(im,W,H,name,seed,.75,.96)
def paintspots(W=5,H=3.6,name='paintspots',seed=44):
    """화가가 흘린 물감: 붉은색이 가장 많다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);C_=((132,24,26),(132,24,26),(34,48,92),(150,112,34),(28,64,52),(158,150,136))
    for i in range(15):
        c=C_[r.randint(6)];a=r.uniform(0,6.28);q=r.uniform(0,1)**.6;x,y=W/2+q*(W/2-.7)*math.cos(a),H/2+q*(H/2-.6)*math.sin(a);R=r.uniform(.07,.24);P=[(x+R*r.uniform(.75,1.2)*math.cos(t),y+R*r.uniform(.7,1.1)*math.sin(t)) for t in np.arange(14)*.4488];im2=Image.new('L',im.size,0);ImageDraw.Draw(im2).polygon([(p[0]*k,p[1]*k) for p in P],fill=255);im2=im2.filter(ImageFilter.GaussianBlur(.03*k)).point(lambda v:255 if v>127 else 0);im.paste((*c,255),(0,0),im2);t=r.uniform(0,6.28)
        for j in range(r.randint(2,6)): l=R+r.uniform(.05,.35);rr=r.uniform(.014,.04);px,py=x+l*math.cos(t+r.uniform(-.4,.4)),y+l*math.sin(t+r.uniform(-.4,.4));d.ellipse(((px-rr)*k,(py-rr)*k,(px+rr)*k,(py+rr)*k),fill=(*c,255))
    _im(im,W,H,name,seed,.72,.94)
def floorhole(W=6,H=5,name='floorhole',seed=45):
    """무너져 내린 바닥: 끊긴 콘크리트 단면, 철근, 그 아래는 바닥이 보이지 않는 어둠"""
    w,h,x,y,u,v=_uv(W,H);r=np.random.RandomState(seed);n=noise(w,h,9,seed);n2=noise(w,h,60,seed+1);A=np.arange(13)*2*math.pi/13+r.uniform(-.12,.12,13);R=r.uniform(.70,.92,13);P=[(W/2+R[i]*(W/2-.5)*math.cos(A[i]),H/2+R[i]*(H/2-.45)*math.sin(A[i])) for i in range(13)];S_=3;im=Image.new('L',(w*S_,h*S_),0);k=K*S_;ImageDraw.Draw(im).polygon([(p[0]*k,p[1]*k) for p in P],fill=255);m=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4')/255
    dp=int(.55*K);up=np.zeros_like(m);t=np.arange(dp)
    inn=m.copy()
    for q in range(1,dp): up=np.maximum(up,(m*(1-np.roll(np.roll(m,int(q*.72),1) if 0 else m,q,0)))*(1-q/dp*.0)*(q>0)) if 0 else up
    sh=np.zeros_like(m)
    for q in range(1,dp): sh=np.maximum(sh,m*(1-np.roll(np.roll(m,q,0),q,1))*(1-q/dp))      # 왼쪽 위 변에서 안으로 드러난 단면
    rgb=np.zeros((h,w,3),'f4')+np.array((9,8,10),'f4');sec=np.clip(sh*1.4,0,1);rgb+=sec[...,None]*np.array((92,88,82),'f4')*(.55+.6*n2)[...,None];lay=(np.abs(((sh*5)%1)-.5)<.10)*(sh>.05);rgb*=(1-.45*lay)[...,None]
    a=m*.98;im=Image.fromarray(np.dstack([np.clip(rgb,0,255),a*255]).astype('u1'),'RGBA').resize((w*S_,h*S_));d=ImageDraw.Draw(im)
    for i in range(13):
        p,q=P[i],P[(i+1)%13]
        for t in(.28,.70):
            if r.rand()<.72: sx,sy=p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t;dx,dy=W/2-sx,H/2-sy;L=math.hypot(dx,dy);l=r.uniform(.25,.55);e=(sx+dx/L*l+r.uniform(-.08,.08),sy+dy/L*l+r.uniform(-.08,.08));d.line([(sx*k,sy*k),((sx+e[0])/2*k,(sy+e[1])/2*k+2),(e[0]*k,e[1]*k)],fill=(104,58,38,255),width=int(.045*k),joint='curve')
    a_=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');rgb=a_[...,:3];al=a_[...,3]/255
    b=np.asarray(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.GaussianBlur(.07*K))).astype('f4')/255;rim=np.clip(b*2.4,0,1)*(1-m);jag=rim*np.clip((n2-.30)/.2,0,1);c=np.array((138,134,126),'f4')*(.7+.5*n2)[...,None]
    bb=np.asarray(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.GaussianBlur(.24*K))).astype('f4')/255;so=np.clip(bb*1.4,0,1)*(1-m)*.45
    rgb=np.where((al>.5)[...,None],rgb,np.where((jag>so)[...,None],c,np.array((20,19,18),'f4')));save(rgb,np.maximum.reduce([al,jag*.9,so])*edgef(u,v,.05),name)
def runsteps(W=9,H=1.8,name='runsteps',seed=46):
    """미친 듯이 달린 발자국: 보폭이 점점 벌어지고 앞코만 찍혔다"""
    im,d,k=_aa(W,H);x=.4;i=0
    while x<W-.5: t=x/W;_sole(d,k,x,H/2+(.20 if i%2 else -.20)+.10*math.sin(x),.05*math.sin(x*2),1.05,(30,28,27,int(120+110*t)),0);x+=.34+.62*t;i+=1
    _im(im,W,H,name,seed,.72,.80)
def sawdust(W=4,H=3,name='sawdust',seed=47):
    """톱밥과 대팻밥"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,10,seed);n2=noise(w,h,110,seed+1);q=np.hypot(u*1.05,v*1.05)+.60*(n-.5);e=np.clip((.80-q)/.38,0,1);im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for _ in range(34):
        a=r.uniform(0,6.28);z=r.uniform(0,1)**.6;cx,cy=W/2+z*(W/2-.4)*math.cos(a),H/2+z*(H/2-.35)*math.sin(a);R=r.uniform(.05,.10);s=r.uniform(0,6.28);d.arc(((cx-R)*k,(cy-R*.8)*k,(cx+R)*k,(cy+R*.8)*k),math.degrees(s),math.degrees(s)+r.uniform(150,290),fill=(196,160,108,255),width=int(.026*k))
    c=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');m=c[...,3:]/255;rgb=np.array((160,126,82),'f4')*(.70+.5*n2)[...,None]*(1-m)+c[...,:3]*m;save(rgb,np.maximum(e*(.40+.40*n2),m[...,0]*.95)*edgef(u,v),name)
def rainturn(W=6,H=4,name='rainturn',seed=48):
    """천장에서 떨어진 비가 고인 자리: 검붉은 물이 오른쪽으로 갈수록 맑아진다"""
    w,h,x,y,u,v=_uv(W,H);r=np.random.RandomState(seed);n=noise(w,h,8,seed);n2=noise(w,h,40,seed+1);q=np.hypot(u*1.02,v*1.05)+.60*(n-.5)+.05*(n2-.5);m=np.clip((.68-q)/.06,0,1);t=np.clip((x/W-.30+.35*(n-.5))/.40,0,1)[...,None];rgb=np.array((74,14,20),'f4')*(1-t)+np.array((84,108,124),'f4')*t;rgb*=(.85+.3*n2)[...,None];dy,dx=np.gradient(q);rim=np.exp(-((q-.635)/.030)**2)*np.clip(-(dx+dy)/np.hypot(dx,dy).max()*2.2+.2,0,1);rgb+=rim[...,None]*np.array((96,96,102))
    for _ in range(12):
        a,b,R=r.uniform(1.0,W-1.0),r.uniform(.8,H-.8),r.uniform(.10,.26);d=np.hypot(x-a,y-b)
        for z in(1,.5): rgb+=(np.exp(-((d-R*z)/.013)**2)*.5*m)[...,None]*np.array((120,110,116))
    save(rgb,m*.86*edgef(u,v),name)
def dotlines(W=8,H=5,name='dotlines',seed=49):
    """바닥까지 번진 계산: 점으로 바뀐 동료들의 궤적, 하나만 벼랑 쪽 선에서 멈췄다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);c=(176,184,188)
    for i in range(7):
        y=.5+i*(H-1.0)/6;P=[(x,y+(H/2-y)*.55*((x-.4)/(W-.8))**2+.10*math.sin(x*1.3+i)) for x in np.linspace(.4,W-.4 if i!=3 else W*.56,30)];d.line([(p[0]*k,p[1]*k) for p in P],fill=(*c,170),width=int(.022*k))
        for p in P[::5]+[P[-1]]: R=.050;d.ellipse(((p[0]-R)*k,(p[1]-R)*k,(p[0]+R)*k,(p[1]+R)*k),fill=(*c,235))
        if i==3: p=P[-1];[d.ellipse(((p[0]-R)*k,(p[1]-R)*k,(p[0]+R)*k,(p[1]+R)*k),outline=(196,54,44,240),width=int(.030*k)) for R in(.17,.25)]
        q=P[14];d.text((q[0]*k,(q[1]-.30)*k),'t=%d'%(i*3+2),font=F(int(.20*k)),fill=(*c,150))
    _im(im,W,H,name,seed,.62,.72)
def knockring(W=5,H=5,name='knockring',seed=50):
    """벽 너머에서 건너온 두드림이 바닥을 흔든 물결: 셋, 쉬고, 둘"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,16,seed);n2=noise(w,h,50,seed+1);d=np.hypot(x-W/2,y-H/2)+.05*(n-.5);a=np.zeros((h,w),'f4')
    for R,k in((.42,1.),(.66,.92),(.90,.84),(1.46,.62),(1.74,.52)): a=np.maximum(a,np.exp(-((d-R)/.034)**2)*k)
    save(np.array((176,186,192),'f4')*(.8+.3*n2)[...,None],a*(.28+.34*np.clip((n-.25)/.4,0,1)),name)
def burnphotos(W=5,H=3.8,name='burnphotos',seed=51):
    """불에 말려든 사진들: 가장자리가 검게 탔고 얼굴 자리는 구멍이 났다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);S_=['s4wed','s4kid','s4port4','s4port1','s4names']
    for i in range(11):
        x,y=.6+r.rand()*(W-1.2),.6+r.rand()*(H-1.2);pw,ph=((.44,.56),(.52,.40))[i%2];p=Image.open('/tmp/w/tex_ra/%s.png'%S_[i%5]).convert('RGB').resize((int(pw*k),int(ph*k)),Image.LANCZOS);a=np.asarray(p).astype('f4')*.62;hh,ww=a.shape[:2];yy,xx=np.mgrid[0:hh,0:ww].astype('f4');e=np.minimum.reduce([xx,yy,ww-xx,hh-yy])/k;f=noise(ww,hh,16,seed+i);b=e-.11*f+.02;bk=np.clip((.075-b)/.05,0,1);al=np.clip((b-.000)/.008,0,1)
        if i%2==0: hq=np.hypot((xx-ww*.5)/k,(yy-hh*.36)/k)-.055-.05*f;bk=np.maximum(bk,np.clip((.05-hq)/.05,0,1));al*=np.clip(hq/.008,0,1)
        a=a*(1-bk[...,None])+np.array((22,16,16))*bk[...,None];q=Image.fromarray(np.dstack([a,al*255]).clip(0,255).astype('u1'),'RGBA').rotate(r.uniform(0,360),expand=True,resample=Image.BICUBIC);im.alpha_composite(q,(max(0,int(x*k-q.width/2)),max(0,int(y*k-q.height/2))))
    _im(im,W,H,name,seed,.76,.96)
def chairring(W=26,H=26,name='chairring',seed=52):
    """의자 열여섯이 둘러선 자리: 바닥에 새긴 두 줄의 고리와 열여섯 눈금, 가운데로 갈수록 옅은 핏빛"""
    s=44;w=int(W*s);y,x=np.mgrid[0:w,0:w].astype('f4')/s;c=W/2;d=np.hypot(x-c,y-c);t=np.arctan2(y-c,x-c);n=noise(w,w,20,seed);n2=noise(w,w,90,seed+1);a=np.zeros((w,w),'f4')
    for R,q in((12.35,.050),(9.95,.040),(9.70,.018)): a=np.maximum(a,np.clip((q-np.abs(d-R))/.022,0,1))
    k=((t/(2*math.pi)*16)%1);k=np.minimum(k,1-k)*2*math.pi/16*d;a=np.maximum(a,np.clip((.032-k)/.022,0,1)*(d>9.95)*(d<12.35)*0+np.clip((.026-np.abs(k-math.pi/16*d))/.022,0,1)*(d>10.0)*(d<12.3));g=np.clip((12.3-d)/12.3,0,1);rgb=np.zeros((w,w,3),'f4')+np.array((58,18,22),'f4');rgb*=(.85+.35*n2)[...,None];save(rgb,np.maximum(a*(.62+.3*n2),np.clip((12.35-d)/.05,0,1)*np.clip((d-9.95)/.05,0,1)*.16*(.6+.7*n)),name)
def receiptcut(W=3,H=2.4,name='receiptcut',seed=53):
    """수령인 칸의 도장만 오려 낸 영수증과 종이 조각"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);p=Image.open('/tmp/w/tex_ra/s4receipt.png').convert('RGBA').resize((int(.78*k),int(1.16*k)),Image.LANCZOS);e=ImageDraw.Draw(p);e.ellipse((int(.47*k),int(.86*k),int(.69*k),int(1.08*k)),fill=(0,0,0,0));q=p.rotate(24,expand=True,resample=Image.BICUBIC);im.alpha_composite(q,(int(.55*k),int(.45*k)))
    for x,y,a in((2.05,.70,.4),(2.35,1.25,1.6),(1.95,1.75,2.7)): d.polygon([(x*k+.11*k*math.cos(a+t)*r.uniform(.6,1.2),y*k+.10*k*math.sin(a+t)*r.uniform(.6,1.2)) for t in np.arange(5)*1.2566],fill=(196,188,168,255))
    R=.115;x,y=2.28,1.80;d.ellipse(((x-R)*k,(y-R)*k,(x+R)*k,(y+R)*k),fill=(200,192,172,255));d.ellipse(((x-.08)*k,(y-.08)*k,(x+.08)*k,(y+.08)*k),outline=(164,34,30,255),width=int(.022*k));_im(im,W,H,name,seed,.78,.97)
def patroncarpet(W=9,H=7,name='patroncarpet',seed=54):
    """후원자의 양탄자: 짙은 핏빛 바탕, 금빛 테두리 두 줄, 한가운데 탑을 위에서 본 네모 무늬"""
    w,h,x,y=_grid(W,H);n=noise(w,h,20,seed);n2=noise(w,h,150,seed+1);e=np.minimum.reduce([x,y,W-x,H-y]);rgb=np.zeros((h,w,3),'f4')+np.array((86,26,30),'f4');G=np.array((150,116,58),'f4');D_=np.array((38,16,20),'f4')
    def lay(m,c): nonlocal rgb;rgb=rgb*(1-m[...,None])+c*m[...,None]
    b=lambda a,q:np.clip((q-np.abs(e-a))/.014,0,1)
    lay(np.clip((.62-e)/.014,0,1),D_);lay(b(.62,.030),G);lay(b(.20,.022),G);s=((x+y)*1.6)%1;lay(np.clip((.62-e)/.014,0,1)*np.clip((e-.22)/.014,0,1)*np.clip((.12-np.abs(s-.5))/.03,0,1)*(np.abs(e-.41)<.09),np.array((112,44,40),'f4'))
    q=np.maximum(np.abs(x-W/2)/1.0,np.abs(y-H/2)/1.0)
    for i in range(5): lay(np.clip((.022-np.abs(q-(.40+.34*i)))/.012,0,1),G*(1-.12*i))
    lay(np.clip((.40-q)/.014,0,1),D_);p=np.abs(x-W/2)+np.abs(y-H/2);lay(np.clip((.026-np.abs(p-2.9))/.012,0,1),G*.8);rgb*=(.80+.22*n+.16*n2)[...,None];f=np.clip((e-.0)/.05,0,1);save(rgb,f*.98,name)
ALL4=[lotpuddle,tapefall,redthread,paintspots,floorhole,runsteps,sawdust,rainturn,dotlines,knockring,burnphotos,chairring,receiptcut,patroncarpet]
if __name__=='__main__':
    want=sys.argv[1:]
    for f in ALL4:
        if not want or f.__name__ in want: f()
