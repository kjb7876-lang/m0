# 보스 무대의 바닥 결: python ground.py rock|mire|slab|ember|abyss|ward|grace|street|visage|sea|heap|lens|gut|stage|vault|snow|char|signal|ice|mud|iron|strip|fan|tape|ringstone|root|wall|maru|sand|hour|relay|ringwood|forge|nerve|epitaph|vortex|marble|cog|twin|cobble|taiji. 값의 뜻은 floor.py 와 같다(rg 기울기, b 홈까지의 가까움, a 금까지의 가까움). 밝기나 빛깔은 담지 않고 게임의 빛이 정한다
import numpy as np, os, sys
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt, map_coordinates as mc
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw
kind=sys.argv[1]; N=2048; U=18.; px=N/U; rng=np.random.default_rng({'rock':21,'mire':33,'slab':47,'ember':59,'abyss':71,'ward':83,'grace':97,'street':109,'visage':127,'sea':139,'heap':151,'lens':163,'gut':179,'stage':191,'vault':211,'snow':223,'char':239,'signal':251,'ice':269,'mud':281,'iron':293,'strip':307,'fan':317,'tape':331,'ringstone':347,'root':359,'wall':373,'maru':389,'sand':401,'hour':409,'relay':419,'ringwood':431,'forge':443,'nerve':457,'epitaph':587,'vortex':601,'marble':617,'cog':631,'twin':647,'cobble':661,'taiji':677}[kind])
def I(q): return ((q[0]/U+.5)*N,(q[1]/U+.5)*N)
def tl(s,seed): r=np.random.default_rng(seed).normal(size=(N,N)); r=gf(r,s,mode='wrap'); return (r/r.std()).astype(np.float32)
y,x=np.mgrid[0:N,0:N].astype(np.float32); wx=(x+.5)/px-U/2; wy=(y+.5)/px-U/2; R=np.hypot(wx,wy); G=np.zeros((N,N),bool); C=Image.new('L',(N,N),0); c=ImageDraw.Draw(C)
def crack(p,a,L,w,dep=0,turn=.34):
    pts=[p]; n=int(L/.13)
    for k in range(n): a+=rng.normal(0,turn); p=(p[0]+np.cos(a)*.13,p[1]+np.sin(a)*.13); pts.append(p)
    for i in range(len(pts)-1): q=w*(1-.75*i/max(1,len(pts))); c.line([I(pts[i]),I(pts[i+1])],fill=255,width=max(1,int(round(q*px))))
    if dep<3:
        for k in range(2,n-1,4):
            if rng.random()<.6: crack(pts[k],a+rng.choice([-1,1])*rng.uniform(.5,1.15),L*rng.uniform(.28,.5),w*.6,dep+1,turn)
def cells(P,warp=.0,s=40):
    a,b=tl(s,81)*warp,tl(s,82)*warp; d,i=cKDTree(P).query(np.stack([(wx+a).ravel(),(wy+b).ravel()],1),k=2,workers=-1); return (d[:,1]-d[:,0]).reshape(N,N).astype(np.float32),i[:,0].reshape(N,N),d[:,0].reshape(N,N).astype(np.float32)
if kind=='rock':                                             # 동굴: 크고 작은 바위결, 그 사이 물기가 고인 낮은 자리
    P=rng.uniform(-9.6,9.6,(520,2)); e,i,d=cells(P,.10); P2=rng.uniform(-9.6,9.6,(5200,2)); e2,i2,_=cells(P2,.04,14); lift=rng.uniform(0,1,520)[i]; tx,ty=rng.normal(0,.055,(2,520)); tilt=tx[i]*(wx-P[i,0])+ty[i]*(wy-P[i,1]); pool=np.clip(.5+.6*tl(74,1),0,1)<.36
    h=lift*.055+tilt*1.0-np.exp(-e/.045)*.055-np.exp(-e2/.02)*.009*(1-pool)+tl(3,3)*.0035+tl(9,4)*.007+tl(26,7)*.014; lo=np.quantile(h,.30); wet=gf(pool.astype(np.float32),10); h=h*(1-wet)+wet*(lo-.01); c_=(e<.028)&(i%5==0)
    for k in range(7): b=k/7*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*1.5,np.sin(b)*1.5),b,rng.uniform(3,5.2),.060,1,.24)
    K=(np.asarray(C)>127)
elif kind=='mire':                                           # 늪: 검은 물과 그 밑에서 쓸리는 머리카락, 떠 있는 진흙
    H=Image.new('L',(N,N),0); hd=ImageDraw.Draw(H); mud=gf((tl(46,2)>.95).astype(np.float32),9)
    for t in range(15):                                      # 한 다발씩 가운데로 쓸려 온다
        a0=t/15*2*np.pi+rng.uniform(-.15,.15); r0=rng.uniform(5.2,8.2); bend=rng.uniform(-1.1,1.1); end=rng.uniform(1.2,3.0); ph=rng.uniform(0,6)
        for s in range(22):
            o=rng.normal(0,1); pts=[]; stop=end+abs(rng.normal(0,.9))
            for k in np.linspace(0,1,40): r=r0+(stop-r0)*k; sp=(.30*(1-k)**.6+.07+.16*max(0,k-.75)*3)*o; a=a0+bend*k*k+(sp+.16*np.sin(k*7+ph)+.03*np.sin(k*19+s))/max(r,.8); pts.append(I((np.cos(a)*r,np.sin(a)*r)))
            pts=pts[int(rng.uniform(0,13)):]; pts+=[pts[-1]]*(40-len(pts))
            w=rng.uniform(.018,.046)*px
            for i in range(39): hd.line([pts[i],pts[i+1]],fill=255,width=max(1,int(round(w*(1-.6*i/39)))))
    G=np.asarray(H)>127; rip=np.zeros((N,N),np.float32)
    for k in range(7): q=rng.uniform(-6,6,2); r=np.hypot(wx-q[0],wy-q[1]); rip+=np.sin(r*rng.uniform(9,13)+rng.uniform(0,6))*np.exp(-r/1.5)
    h=tl(30,5)*.004+rip*.0026+mud*(.05+.012*tl(7,6)+.006*tl(3,8)); K=np.zeros((N,N),bool)
elif kind=='ember':                                          # 일곱 기둥: 오래 구워져 비늘처럼 갈라진 땅. 불자리 일곱에서 깊은 금이 가운데로 뻗는다
    P=rng.uniform(-9.6,9.6,(760,2)); e,i,d=cells(P,.13,30); P2=rng.uniform(-9.6,9.6,(7600,2)); e2,i2,_=cells(P2,.05,12); n=len(P); lift=rng.uniform(0,1,n)[i]; curl=np.exp(-e/.10)*(.4+.6*lift); tx,ty=rng.normal(0,.045,(2,n)); near=np.zeros((N,N),np.float32)
    for k in range(7):
        b=(k+.5)/7*2*np.pi; q=(np.cos(b)*3.97,np.sin(b)*3.97); near=np.maximum(near,np.exp(-(np.hypot(wx-q[0],wy-q[1])/1.05)**2)); crack(q,b+np.pi+rng.uniform(-.25,.25),rng.uniform(2.4,3.3),.070,1,.13); crack(q,b+rng.uniform(-.5,.5),rng.uniform(1.6,3.0),.060,2,.16); crack(q,b+rng.choice([-1,1])*1.5,rng.uniform(1.0,1.9),.048,2,.16)
    ash=np.clip(.5+.7*tl(60,2),0,1)*(1-near); h=(lift*.030+curl*.030+tx[i]*(wx-P[i,0])+ty[i]*(wy-P[i,1]))*(1-.55*ash)-np.exp(-e/.035)*.050-np.exp(-e2/.018)*.012*(1-ash)+tl(3,3)*.0032+tl(10,4)*.007+tl(34,7)*.010; K=np.asarray(C)>127
elif kind=='abyss':                                          # 추락: 가운데가 꺼지며 조각난 판. 안쪽은 잘게, 바깥은 크게 깨지고 모두 가운데로 기운다
    r_=9.6*np.sqrt(rng.uniform(.004,1,900))**1.35; b_=rng.uniform(0,2*np.pi,900); P=np.stack([np.cos(b_)*r_,np.sin(b_)*r_],1); e,i,d=cells(P,.05,46); n=len(P); rp=np.hypot(P[:,0],P[:,1])+.2; lean=rng.uniform(.02,.11,n); tx=P[:,0]/rp*lean+rng.normal(0,.04,n); ty=P[:,1]/rp*lean+rng.normal(0,.04,n); lift=rng.uniform(0,1,n)[i]
    h=lift*.085+tx[i]*(wx-P[i,0])+ty[i]*(wy-P[i,1])-np.exp(-e/.05)*.085+tl(3,3)*.0032+tl(12,4)*.007+tl(30,7)*.010
    for k in range(12): b=k/12*2*np.pi+rng.uniform(-.16,.16); crack((np.cos(b)*.9,np.sin(b)*.9),b,rng.uniform(4.2,7.0),.085,1,.15)
    K=np.asarray(C)>127
elif kind=='ward':                                           # 병원: 지역 바닥과 같은 방향의 네모 타일. 깨져 나간 타일 밑으로 거친 바탕이 보이고 낮은 데에 물이 고인다
    a=1.25; u=wx/a+.5+tl(60,81)*.006; v=wy/a+.5+tl(60,82)*.006; iu,iv=np.floor(u).astype(int)+10,np.floor(v).astype(int)+10; fu,fv=np.abs(u%1-.5),np.abs(v%1-.5); e=(.5-np.maximum(fu,fv))*a; i=iu*24+iv; n=24*24
    lift=rng.uniform(0,1,n)**3; tx,ty=rng.normal(0,.016,(2,n)); loose=rng.random(n)<.13; tx[loose]*=3.6; ty[loose]*=3.6; tilt=tx[i]*(u%1-.5)*a+ty[i]*(v%1-.5)*a; c2=rng.uniform(-9.6,9.6,(2600,2)); e2,i2,_=cells(c2,.05,18); bite=np.clip(.5+.8*tl(20,9),0,1); gone=(rng.random(n)<.07)[i]|((e<.20)&(bite>.985))
    shard=(rng.random(n)<.16)[i]; h=lift[i]*.026+tilt-np.exp(-(e/.022)**2)*.040-shard*np.exp(-(e2/.016)**2)*.034+shard*rng.normal(0,.007,2600)[i2]+tl(3,3)*.0010+tl(26,7)*.0030; edge=gf(gone.astype(np.float32),2.2); h=h-edge*(.050-.012*tl(4,12)-.010*tl(10,13))
    pool=gf((np.clip(.5+.55*tl(84,1),0,1)<.17).astype(np.float32),9); h=h*(1-pool)+pool*np.quantile(h,.35)
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.8,np.sin(b)*.8),b,rng.uniform(3.2,5.6),.045,1,.26)
    K=np.asarray(C)>127
elif kind=='grace':                                          # 주사실: 작은 육각 타일. 가운데로 갈수록 쓸려 닳고, 엎지른 약이 마른 자국이 겹쳐 남았다
    a=.44; q=np.stack([wx+tl(70,81)*.010,wy+tl(70,82)*.010]); hx=np.arange(-26,27)*a; P=np.array([(X+(j%2)*a/2,j*a*.8660) for j in range(-28,29) for X in hx]); d,ii=cKDTree(P).query(q.reshape(2,-1).T,k=2,workers=-1); e=((d[:,1]-d[:,0])/2).reshape(N,N).astype(np.float32); i=ii[:,0].reshape(N,N); n=len(P)
    lift=rng.uniform(0,1,n); tx,ty=rng.normal(0,.030,(2,n)); far=np.clip((R-1.2)/5,0,1); out=(rng.random(n)<.05+.05*np.clip((np.hypot(P[:,0],P[:,1])-2)/6,0,1))[i]|((tl(40,5)>1.72)&(lift[i]>.18)); h=(lift[i]*.016+tx[i]*(wx-P[i,0])+ty[i]*(wy-P[i,1]))*(.35+.65*far)-np.exp(-(e/.020)**2)*.030*(.55+.45*far)+tl(3,3)*.0009+tl(34,7)*.0040
    edge=gf(out.astype(np.float32),2.0); h=h-edge*(.040-.010*tl(4,12))
    for k in range(9): c0=rng.uniform(-6,6,2); r0=rng.uniform(.5,1.5); r_=np.hypot(wx-c0[0],wy-c0[1])*(1+.05*tl(60,40+k)); h=h+np.exp(-((r_-r0)/.035)**2)*.011*np.clip(.6+.6*tl(50,60+k),0,1)-(r_<r0)*.002
    for k in range(7): b=k/7*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.9,np.sin(b)*.9),b,rng.uniform(3.4,5.8),.042,1,.22)
    K=np.asarray(C)>127
elif kind=='street':                                         # 중독의 도시: 오래된 아스팔트. 거북등처럼 갈라지고, 깨진 유리 조각이 흩어지고, 바퀴 자국에 빗물이 고였다
    P=rng.uniform(-9.6,9.6,(420,2)); e,i,d=cells(P,.14,30); P2=rng.uniform(-9.6,9.6,(3600,2)); e2,i2,_=cells(P2,.05,12); worn=np.clip(.5+.7*tl(80,2),0,1); grit=np.clip(tl(2.2,3),-1.2,2.6)*.0052+np.clip(tl(4.5,4)-.4,0,None)*.0060
    h=grit*(.5+.6*worn)-np.exp(-(e/.030)**2)*.040*(worn>.42)-np.exp(-(e2/.016)**2)*.018*(worn>.66)+tl(30,7)*.008; patch=gf((tl(120,9)>1.0).astype(np.float32),3); h=h+patch*.022
    c1=(wx-wy)*.7071; rut=np.exp(-((np.abs(c1+.25*tl(110,5))-1.9)/.55)**2); pool=gf(((rut>.62)&(tl(66,6)>-.15)).astype(np.float32),10); h=h*(1-pool*.94)+pool*(np.quantile(h,.25)-.006)
    S=Image.new('F',(N,N),0.); sd=ImageDraw.Draw(S)
    for k in range(620):
        b=rng.uniform(0,6.283); r_=9*np.sqrt(rng.random())*rng.uniform(.35,1); c0=(np.cos(b)*r_,np.sin(b)*r_); z=rng.uniform(.03,.115)*(1.7 if k%19==0 else 1); m=rng.integers(3,5); t=np.sort(rng.uniform(0,6.283,m)); sd.polygon([I((c0[0]+np.cos(q)*z*rng.uniform(.6,1.2),c0[1]+np.sin(q)*z*rng.uniform(.6,1.2))) for q in t],fill=float(rng.uniform(.5,1)))
    S=np.asarray(S); ang=S*61.; h=h+(S>0)*(.018+.10*(np.cos(ang)*((wx*8)%1-.5)+np.sin(ang)*((wy*8)%1-.5))*.12)
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.9,np.sin(b)*.9),b,rng.uniform(3.6,6.2),.060,1,.30)
    K=np.asarray(C)>127
elif kind=='visage':                                         # 천사의 가면: 가운데에서 깃처럼 겹쳐 퍼지는 돌 비늘. 바깥으로 갈수록 크고, 군데군데 이가 빠지고 금이 간다
    th=np.arctan2(wy,wx); M=22; lr=np.log(np.maximum(R,.25)/.55)/.235+tl(80,81)*.03; best=np.full((N,N),-1.,np.float32); e=np.full((N,N),9.,np.float32); i=np.zeros((N,N),int); lx=np.zeros((N,N),np.float32); ly=np.zeros((N,N),np.float32)
    row0=np.floor(lr).astype(int)
    for t in (1,2):                                          # 안쪽 줄이 바깥 줄을 덮는다
        ro=row0+1-t; f=lr-ro; s_=th/(2*np.pi)*M+.5*(ro%2); k_=np.floor(s_); g=(s_-k_-.5)*2; tip=1.62*np.sqrt(np.clip(1-np.abs(g)**2.3,0,1)); m=(f<=tip)&(f>=-.001)&(ro>=0); dd=np.minimum((tip-f)*.235*R,(1-np.abs(g))*R*np.pi/M*1.3); e=np.where(m,dd,e); i=np.where(m,(ro*M+(k_.astype(int)%M))%2000,i); lx=np.where(m,g,lx); ly=np.where(m,f,ly)
    lift=rng.uniform(0,1,2000); w_=np.clip(R/3,.35,1); rib=np.exp(-(lx/.055)**2)*(ly<1.42); barb=np.abs(((ly*7-np.abs(lx)*3.2)%1)-.5); gone=(rng.random(2000)<.05)[i]; e=np.clip(e,0,1.)
    h=(lift[i]*.030+(1-ly/1.62)*-.020+.030*np.clip(1-e/.10,0,1)*0+np.clip(e/.05,0,1)*.036+rib*.012-np.exp(-(barb/.10)**2)*.0065*(e>.05)*(np.abs(lx)>.09))*w_+tl(3,3)*.0010+tl(14,4)*.0026+tl(44,7)*.0060; ed=gf(gone.astype(np.float32),2.2); h=h-ed*(.034-.010*tl(5,12))
    for k in range(8): b=k/8*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*1.0,np.sin(b)*1.0),b,rng.uniform(3.4,6.0),.050,1,.22)
    K=np.asarray(C)>127
elif kind=='sea':                                            # 솔로몬의 봉인식: 갈라진 검은 바다. 가운데에서 번지는 너울 위에 잔물결이 겹치고, 형상 여덟이 선 자리마다 물이 솟는다
    w_=tl(70,81)*.16+tl(28,82)*.05; ph=(R+w_)*5.2; sw=np.sin(ph)+.42*np.sin(ph*2+1.1)+.20*np.sin(ph*3+2.); h=sw*.026*np.clip(R/1.4,.25,1)*(.75+.35*tl(110,83))
    for k,a_ in enumerate((-1.95,-1.42,-.9,-.36,.36,.9,1.42,1.95)): b=a_-2.356; r0=4.5+(k%2)*.75; r=np.hypot(wx-np.cos(b)*r0,wy-np.sin(b)*r0); h=h+np.sin(r*11-k)*np.exp(-r/.75)*.022
    for k in range(9): b=rng.uniform(0,6.283); h=h+np.sin((np.cos(b)*wx+np.sin(b)*wy+tl(40,90+k)*.10)*rng.uniform(9,17)+rng.uniform(0,6))*.0032*np.clip(.6+.8*tl(80,120+k),0,1.6)
    calm_=gf((tl(66,5)>.75).astype(np.float32),16); h=h*(1-.75*calm_)+tl(5,3)*.0008; K=np.zeros((N,N),bool)
elif kind=='heap':                                           # 나태의 집: 뒤틀린 마룻장 위로 눅눅한 종이와 납작해진 상자가 겹겹이 깔리고 빈 약병이 구른다
    a=.46; v=wy/a+tl(120,81)*.05; k_=np.floor(v).astype(int)+24; f=np.abs(v%1-.5); L_=rng.uniform(1.8,3.4,60); o_=rng.uniform(0,3,60); u=(wx+9.6+o_[k_])/L_[k_]; g_=np.abs(u%1-.5); i=(k_*13+np.floor(u).astype(int))%997; e=np.minimum((.5-f)*a,(.5-g_)*L_[k_]); lift=rng.uniform(0,1,997); tw=rng.normal(0,.05,997)
    grain=np.sin((wy*34+tl(50,83)*1.6+np.sin(wx*.9+k_)*1.2))*.0016; h=lift[i]*.022+tw[i]*(v%1-.5)*a-np.exp(-(e/.022)**2)*.045+grain+tl(3,3)*.0010+gf((tl(60,7)>.9).astype(np.float32),14)*.012*tl(16,8)
    for k in range(230):                                     # 종이와 상자: 뒤에 놓인 것이 앞의 것을 덮고 모서리가 말린다
        b=rng.uniform(0,6.283); r_=9*np.sqrt(rng.random()); cx,cy=np.cos(b)*r_,np.sin(b)*r_; big=k%6==0; hw,hh=(rng.uniform(.30,.52),rng.uniform(.24,.40)) if big else (rng.uniform(.13,.20),rng.uniform(.18,.27)); t=rng.uniform(0,3.1416); m=int(1.0*px); X0,Y0=int((cx+9)*px),int((cy+9)*px); x0,x1,y0,y1=max(0,X0-m),min(N,X0+m),max(0,Y0-m),min(N,Y0+m)
        if x1-x0<9 or y1-y0<9: continue
        dx,dy=wx[y0:y1,x0:x1]-cx,wy[y0:y1,x0:x1]-cy; p_,q_=(dx*np.cos(t)+dy*np.sin(t))/hw,(-dx*np.sin(t)+dy*np.cos(t))/hh; wob=.03*np.sin(p_*5+k); mk=(np.maximum(np.abs(p_+wob),np.abs(q_-wob))<1); curl=np.clip(np.abs(p_*q_)-.45,0,1)*(.055 if big else .040); fold=(np.abs(p_)<.03)*.010 if big else 0; s_=h[y0:y1,x0:x1]; base=float(np.median(s_[mk])) if mk.any() else 0; s_[mk]=(.35*s_+.65*base+.020+(.014 if big else 0)+curl-fold)[mk]
    for k in range(7): b=k/7*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.7,np.sin(b)*.7),b,rng.uniform(2.6,4.6),.045,1,.28)
    K=np.asarray(C)>127
elif kind=='lens':                                           # 금이 간 안경: 매끈한 흰 바닥 한 장이 안경알처럼 깨졌다. 가운데에서 뻗은 금과 그것을 잇는 둥근 금, 조각마다 조금씩 다른 기울기
    th=np.arctan2(wy,wx); M=13; rays=np.sort((np.arange(M)+rng.uniform(-.30,.30,M))/M*2*np.pi-np.pi); rings=[.95,1.9,3.0,4.3,5.8,7.4]; wob=tl(60,81)*.07; tw=th+tl(90,82)*.05/np.maximum(R,.6)*1.4; sec=np.searchsorted(rays,tw)%M; rj=np.array([[r*(1+rng.uniform(-.13,.13)) for r in rings] for _ in range(M)]); ri=np.zeros((N,N),int)
    for q in range(6): ri+=(R+wob>rj[sec,q]).astype(int)
    i=sec*7+ri; tx,ty=rng.normal(0,.020,(2,M*7)); lift=rng.uniform(0,1,M*7)
    for k in range(M):
        t=rays[k]; pts=[]; r=.12
        while r<rng.uniform(7.2,8.8): pts.append(I((np.cos(t)*r,np.sin(t)*r))); r+=.22; t+=rng.normal(0,.030)/max(r,.7)
        for q in range(len(pts)-1): c.line([pts[q],pts[q+1]],fill=255,width=max(1,int(round(.052*px*(1-.6*q/len(pts))))))
        for q in range(5):
            if rng.random()<.74: t0,t1=rays[k],rays[(k+1)%M]+(2*np.pi if k==M-1 else 0); r0=rj[(k+1)%M,q]; m_=r0*rng.uniform(.93,1.0); c.line([I((np.cos(t0)*r0,np.sin(t0)*r0)),I((np.cos((t0+t1)/2)*m_,np.sin((t0+t1)/2)*m_)),I((np.cos(t1)*r0,np.sin(t1)*r0))],fill=255,width=max(1,int(round(.030*px))))
    for k in range(16): b=rng.uniform(0,6.283); r0=rng.uniform(1.4,6); crack((np.cos(b)*r0,np.sin(b)*r0),b+rng.uniform(-1.2,1.2),rng.uniform(.6,1.6),.026,2,.12)
    K=np.asarray(C)>127; g_=np.minimum(np.abs((wx*.5+.5)%1-.5),np.abs((wy*.5+.5)%1-.5)); g_=.5-np.maximum(np.abs((wx*.5)%1-.5),np.abs((wy*.5)%1-.5)); h=lift[i]*.014+(tx[i]*wx+ty[i]*wy)*np.exp(-R/5.5)*.55-np.exp(-(g_/.008)**2)*.010+tl(90,7)*.0045+tl(2.4,3)*.0005
elif kind=='gut':                                            # 탐식의 주방: 살점처럼 부풀어 접힌 바닥. 주름 사이로 핏줄이 지나고 바깥에는 들린 주방 타일이 남았다
    th=np.arctan2(wy,wx); n_=tl(70,81); ph=R*4.1+n_*1.15+np.sin(th*3+n_*.6)*1.3+tl(26,82)*.24; f=.5+.5*np.sin(ph); fold=np.sqrt(np.clip(f,0,1)); lob=np.sin(th*np.maximum(R,.8)*4.2+tl(44,83)*1.5+np.floor(ph/6.283)*2.1); h=fold*.085*(.72+.22*lob)+tl(7,4)*.0042+tl(3,3)*.0014
    vein=np.abs(tl(58,85)+.12*tl(12,86)); h=h+np.exp(-(vein/.085)**2)*.020*np.clip(fold*1.6-.3,0,1); wart=gf((tl(9,87)>2.1).astype(np.float32),4); h=h+wart*.035
    a=.80; u,v=wx/a+.5,wy/a+.5; iu,iv=np.floor(u).astype(int)+14,np.floor(v).astype(int)+14; e=(.5-np.maximum(np.abs(u%1-.5),np.abs(v%1-.5)))*a; i=iu*32+iv; tx,ty=rng.normal(0,.075,(2,1100)); lift=rng.uniform(0,1,1100); rc=np.hypot((iu-14)*a,(iv-14)*a)+rng.normal(0,.55,1100)[i]; tile=(rc>5.1)&(rng.random(1100)>.16)[i]&(e>.018); tm=gf(tile.astype(np.float32),1.2)
    h=h*(1-tm)+tm*(.075+lift[i]*.03+tx[i]*(u%1-.5)*a+ty[i]*(v%1-.5)*a+tl(3,5)*.0008); K=(f<.004)&(R<5.6)&~tile&(tl(50,88)>-.4)
elif kind=='stage':                                          # 붉은 하이힐: 닳은 무대 마루. 널은 객석을 향해 뻗고, 구두 굽이 찍은 자국과 끌린 자국이 가운데를 맴돈다
    q1,q2=-(wx+wy)*.7071,(wx-wy)*.7071; a=2/3; v=q2/a+tl(140,81)*.012; k_=np.floor(v).astype(int)+20; f=np.abs(v%1-.5); L_=rng.uniform(2.6,4.2,60); o_=rng.uniform(0,4,60); u=(q1+14+o_[k_])/L_[k_]; g_=np.abs(u%1-.5); i=(k_*17+np.floor(u).astype(int))%997; e=np.minimum((.5-f)*a,(.5-g_)*L_[k_]); lift=rng.uniform(0,1,997); tw=rng.normal(0,.030,997); cup=(v%1-.5)**2
    seed=(i*7.3)%6.28; knot=tl(46,83)*1.5; grain=np.sin(q2*46+knot*2.2+seed+np.sin(q1*.8+seed)*1.4)*.0019+np.sin(q2*110+knot*4+seed)*.0007; wear=np.exp(-((R-1.9)/1.5)**2); h=lift[i]*.016+tw[i]*(v%1-.5)*a+cup*.030-np.exp(-(e/.018)**2)*.042+grain*(1-.6*wear)-wear*.010+tl(3,3)*.0008
    nail=np.zeros((N,N),np.float32)
    for k in range(520): b=rng.uniform(0,6.283); r0=abs(rng.normal(2.1,1.5)); q0=(np.cos(b)*r0,np.sin(b)*r0); m=9; X0,Y0=int((q0[0]+9)*px),int((q0[1]+9)*px); y0,x0=max(0,Y0-m),max(0,X0-m); s_=nail[y0:Y0+m,x0:X0+m]; s_[:]=np.maximum(s_,np.exp(-(((wx[y0:Y0+m,x0:X0+m]-q0[0])**2+(wy[y0:Y0+m,x0:X0+m]-q0[1])**2)/.0011)))
    S=Image.new('L',(N,N),0); sd=ImageDraw.Draw(S)
    for k in range(46): r0=rng.uniform(.9,4.6); b=rng.uniform(0,6.283); l_=rng.uniform(.25,1.3); pts=[I((np.cos(b+t*l_)*(r0+t*rng.uniform(-.02,.02)),np.sin(b+t*l_)*r0)) for t in np.linspace(0,1,16)]; sd.line(pts,fill=int(rng.uniform(110,255)),width=int(rng.integers(2,5)))
    h=h-nail*.020-gf(np.asarray(S).astype(np.float32)/255,1.0)*.010
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.5,np.sin(b)*.5),b,rng.uniform(2.4,4.2),.040,2,.20)
    K=np.asarray(C)>127
elif kind=='vault':                                          # 맘몬의 금고: 닳아 윤이 나는 큰 돌판. 줄눈에 놋쇠 띠가 박히고 짓밟힌 동전이 반쯤 묻혔다
    a=1.6129; u,v=wx/a+.5,wy/a+.5; iu,iv=np.floor(u).astype(int)+9,np.floor(v).astype(int)+9; e=(.5-np.maximum(np.abs(u%1-.5),np.abs(v%1-.5)))*a; i=iu*20+iv; tx,ty=rng.normal(0,.014,(2,420)); lift=rng.uniform(0,1,420)
    vein=np.abs(tl(70,81)+.25*tl(20,82)); h=lift[i]*.016+tx[i]*(u%1-.5)*a+ty[i]*(v%1-.5)*a-np.exp(-((e-.05)/.016)**2)*.030+(e<.05)*.012-np.exp(-(vein/.05)**2)*.006+tl(3,3)*.0006+tl(60,7)*.004
    for k in range(560):                                     # 동전: 가운데로 갈수록 많고, 둘레의 테와 가운데 구멍이 남는다
        b=rng.uniform(0,6.283); r_=abs(rng.normal(3.1,1.9)); cx,cy=np.cos(b)*r_,np.sin(b)*r_; s0=rng.uniform(.075,.125); m=int(.2*px); X0,Y0=int((cx+9)*px),int((cy+9)*px); x0,x1,y0,y1=max(0,X0-m),min(N,X0+m),max(0,Y0-m),min(N,Y0+m)
        if x1-x0<9 or y1-y0<9: continue
        dx,dy=wx[y0:y1,x0:x1]-cx,wy[y0:y1,x0:x1]-cy; r=np.hypot(dx,dy)/s0; mk=r<1; s_=h[y0:y1,x0:x1]; base=float(np.median(s_)); tp=rng.normal(0,.10,2); s_[mk]=(base+.024+np.exp(-((r-.86)/.09)**2)*.012-(r<.26)*.018+(np.abs(np.sin(np.arctan2(dy,dx)*2))<.35)*(r>.36)*(r<.7)*.006+tp[0]*dx+tp[1]*dy)[mk]
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.6,np.sin(b)*.6),b,rng.uniform(2.6,4.4),.050,1,.24)
    K=np.asarray(C)>127
elif kind=='snow':                                           # 소년의 그림자: 바람이 결을 낸 눈. 물결 사이로 묻힌 마루가 비치고, 맴돈 작은 발자국이 남았다
    w_=tl(90,81)*.30+tl(34,82)*.10; q1=wx*.94+wy*.34+w_; dr=tl(150,83); ph=q1*7.4+dr*1.2; rp=((ph/6.283)%1); saw=np.where(rp<.74,rp/.74,(1-rp)/.26); amp=np.clip(.7+.5*tl(120,84),.12,1.5); h=dr*.055+tl(44,85)*.016+saw*.034*amp+tl(4,4)*.0016+tl(2,3)*.0007
    for k in range(64):                                      # 발자국: 가운데를 맴돌며 두 줄
        b=k*.26; r_=1.0+k*.062; sd=.13*(1 if k%2 else -1); cx,cy=np.cos(b)*(r_+sd),np.sin(b)*(r_+sd); t=b+1.571; dx,dy=wx-cx,wy-cy; p_,q_=dx*np.cos(t)+dy*np.sin(t),-dx*np.sin(t)+dy*np.cos(t); r=np.hypot(p_/.17,q_/.085); h=h-.050/(1+np.exp(np.minimum((r-1)*9,60)))+np.exp(-((r-1.25)/.22)**2)*.012
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.8,np.sin(b)*.8),b,rng.uniform(1.8,3.2),.040,2,.34)
    K=np.asarray(C)>127
elif kind=='char':                                           # 곰과 늑대와 용: 불탄 마루. 널마다 숯의 네모난 갈라짐이 배고, 타다 남은 양탄자 끝이 말려 올라간다
    a=.62; v=wy/a+tl(120,81)*.04; k_=np.floor(v).astype(int)+18; f=np.abs(v%1-.5); L_=rng.uniform(2.2,3.8,44); o_=rng.uniform(0,3,44); u=(wx+9.8+o_[k_])/L_[k_]; g_=np.abs(u%1-.5); i=(k_*13+np.floor(u).astype(int))%997; e=np.minimum((.5-f)*a,(.5-g_)*L_[k_]); lift=rng.uniform(0,1,997); gone=rng.random(997)<.07
    P=np.stack([rng.uniform(-9.4,9.4,9000),rng.uniform(-9.4,9.4,9000)],1); ce,ci,_=cells(P,.02,6); burn=np.clip(.55+.42*tl(80,83),0,1); h=lift[i]*.026-np.exp(-(e/.024)**2)*.050-np.exp(-(ce/.022)**2)*.026*burn+rng.uniform(0,.018,9000)[ci]*burn+tl(3,3)*.0010-gone[i]*.05
    rug=(R+tl(60,85)*.42+tl(16,86)*.13); rm=1/(1+np.exp(np.minimum((rug-3.1)*26,60))); wv=np.sin(wx*62)*np.sin(wy*62)*.0016; hole=gf((tl(34,87)>1.05).astype(np.float32),2); rm=rm*(1-np.clip(hole*1.4,0,1)); h=h*(1-rm)+rm*(.052+wv+tl(30,88)*.006)+np.exp(-((rug-3.0)/.10)**2)*.030*(1-np.clip(hole,0,1))
    for k in range(8): b=k/8*6.283+rng.uniform(-.25,.25); crack((np.cos(b)*rng.uniform(.6,1.2),np.sin(b)*rng.uniform(.6,1.2)),b,rng.uniform(3.2,5.6),.058,1,.26)
    K=np.asarray(C)>127
elif kind=='signal':                                         # 일곱 갈래 검은 신호: 금 간 콘크리트. 제단에서 나온 굵은 전선 다발이 바닥에 파묻혀 일곱 갈래로 흩어진다
    h=tl(120,81)*.016+tl(26,82)*.0050+tl(7,83)*.0034+tl(2.5,3)*.0011-gf((tl(6,84)>2.2).astype(np.float32),1.6)*.020; a=2.9; jx=np.abs((wx/a+.5)%1-.5)*a; jy=np.abs((wy/a+.5)%1-.5)*a; j_=np.minimum(a/2-jx,a/2-jy); j_=np.minimum(np.abs((wx/a)%1-.5),np.abs((wy/a)%1-.5))*a; h=h-np.exp(-(j_/.020)**2)*.034
    D=np.full((N,N),9.,np.float32)
    for k in range(7):                                       # 갈래마다 전선 넷이 엮여 흐른다
        b=(k-3)*.4-2.356
        for w in range(4):
            ts=np.linspace(.4,9.4,150); off=np.sin(ts*rng.uniform(1.1,1.9)+rng.uniform(0,6.28))*.12+(w-1.5)*.10+np.cumsum(rng.normal(0,.012,150)); pts=np.stack([np.cos(b)*ts-np.sin(b)*off,np.sin(b)*ts+np.cos(b)*off],1); S=Image.new('L',(N,N),0); ImageDraw.Draw(S).line([I(p) for p in pts],fill=255,width=1); r=edt(np.asarray(S)<128)/px; D=np.minimum(D,r); w0=rng.uniform(.034,.050); h=np.where(r<w0,np.maximum(h,h*.3+.026+np.sqrt(np.clip(1-(r/w0)**2,0,1))*.034),h)
    for k in range(9): b=k/9*6.283+.2+rng.uniform(-.2,.2); crack((np.cos(b)*rng.uniform(.8,1.8),np.sin(b)*rng.uniform(.8,1.8)),b,rng.uniform(2.6,5.0),.052,1,.24)
    K=(np.asarray(C)>127)&(D>.06)
elif kind=='ice':                                            # 검은 태양 아래: 맞물린 얼음판. 판마다 기울고 모서리가 눌려 솟으며, 속에 갇힌 흰 금이 비친다
    P=np.stack([rng.uniform(-10,10,210),rng.uniform(-10,10,210)],1); P=P[np.hypot(P[:,0],P[:,1])>.5]; e,i,_=cells(P,.10,40); n=len(P); tx,ty=rng.normal(0,.030,(2,n)); lift=rng.uniform(0,1,n); ridge=np.exp(-((e-.13)/.07)**2)*np.clip(tl(40,83),0,2)*.030
    inn=np.abs(tl(30,84)+.4*tl(9,85)); h=lift[i]*.045+tx[i]*(wx-P[i,0])+ty[i]*(wy-P[i,1])+ridge-np.exp(-(e/.050)**2)*.060-np.exp(-(inn/.045)**2)*.0055+tl(60,86)*.004+tl(3,3)*.0006; sn=np.clip(tl(70,87)-.55,0,1); h=h*(1-.5*sn)+sn*(.035+tl(6,88)*.0035)
    K=(e<.040)&(R<6.6)&(tl(46,89)>-.55)&(sn<.4)
elif kind=='mud':                                            # 방어의 군단: 짓밟힌 진창. 되감기는 행진이 같은 자리를 밟고, 바퀴 자국 두 줄에 물이 고이고 탄피가 박혔다
    h=tl(100,81)*.040+tl(30,82)*.016+tl(9,83)*.0062+tl(3,3)*.0014
    for k,(b,off,cv) in enumerate(((.42,-2.7,.020),(.42,-1.75,.020),(-1.0,3.1,-.024),(-1.0,4.05,-.024))):      # 바퀴 자국: 깊은 골과 가로 무늬, 밀려 올라온 둑
        p_,q_=wx*np.cos(b)+wy*np.sin(b),-wx*np.sin(b)+wy*np.cos(b); r=np.abs(q_-off-cv*p_*p_+tl(40,90+k//2)*.05); w=1/(1+np.exp(np.clip((r-.20)*42,-60,60))); h=h-w*(.060-.014*np.tanh(np.sin(p_*21+np.abs(q_-off)*9)*3))+np.exp(-((r-.31)/.075)**2)*.034*(1+.4*tl(12,95+k))
    def boot(cx,cy,t,s_=1.,d_=1.):
        m=int(.34*px); X0,Y0=int((cx+9)*px),int((cy+9)*px); x0,x1,y0,y1=max(0,X0-m),min(N,X0+m),max(0,Y0-m),min(N,Y0+m)
        if x1-x0<9 or y1-y0<9: return
        dx,dy=wx[y0:y1,x0:x1]-cx,wy[y0:y1,x0:x1]-cy; p_,q_=(dx*np.cos(t)+dy*np.sin(t))/s_,(-dx*np.sin(t)+dy*np.cos(t))/s_; sole=np.hypot((p_-.055)/.120,q_/.066); heel=np.hypot((p_+.125)/.050,q_/.052); r=np.minimum(sole,heel); mk=1/(1+np.exp(np.clip((r-1)*14,-60,60))); h[y0:y1,x0:x1]+=d_*(-mk*(.036-.009*np.tanh(np.sin(p_*95)*3))+np.exp(-((r-1.28)/.20)**2)*.013)
    for rk,r_ in enumerate((4.35,5.35)):                     # 대열이 밟은 줄
        for k in range(64): b=-2.356+(k-32)*.052+rng.normal(0,.006); boot(np.cos(b)*(r_+(.10 if k%2 else -.10)),np.sin(b)*(r_+(.10 if k%2 else -.10)),b+1.571+rng.normal(0,.10),1.15)
    for k in range(330): b=rng.uniform(0,6.283); r_=8.6*np.sqrt(rng.random()); boot(np.cos(b)*r_,np.sin(b)*r_,b+rng.choice([1.571,-1.571,0])+rng.normal(0,.35),1.1,rng.uniform(.5,1))
    for k in range(260):                                     # 탄피
        cx,cy=rng.uniform(-8.6,8.6,2); t=rng.uniform(0,3.14); m=int(.14*px); X0,Y0=int((cx+9)*px),int((cy+9)*px); s_=(slice(max(0,Y0-m),Y0+m),slice(max(0,X0-m),X0+m)); dx,dy=wx[s_]-cx,wy[s_]-cy; p_,q_=dx*np.cos(t)+dy*np.sin(t),-dx*np.sin(t)+dy*np.cos(t); h[s_]+=np.sqrt(np.clip(1-(q_/.026)**2,0,1))*(np.abs(p_)<.075)*.026
    low_=np.quantile(h,.17); pd=1/(1+np.exp(np.clip((h-low_)*260,-60,60))); h=h*(1-pd)+pd*low_                  # 고인 물은 판판하다
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.6,np.sin(b)*.6),b,rng.uniform(2.2,4.2),.050,2,.34)
    K=(np.asarray(C)>127)&(pd<.4)
elif kind=='iron':                                           # 잔인한 구원: 겹겹이 둘러친 강철판. 판마다 못이 박히고 망치 자국이 남았으며, 사슬이 끌린 자국이 둥글게 패었다
    s1,s2=np.abs(wx),np.abs(wy); m_=np.maximum(s1,s2); a=1.12; ri=np.floor(m_/a).astype(int); f=(m_/a)%1; side=np.where(s1>s2,np.where(wx>0,0,1),np.where(wy>0,2,3)); t_=np.where(s1>s2,wy,wx); n_=np.maximum(ri,1); L_=(2*(ri+1)*a)/n_; u=(t_+(ri+1)*a)/L_; sg=np.floor(u).astype(int); g=u%1; e=np.minimum(np.minimum(f,1-f)*a,np.minimum(g,1-g)*L_); e=np.minimum(e,np.where(ri>0,np.abs(s1-s2)*.7071,9)); i=(ri*4+side)*12+sg; i=np.clip(i,0,599)
    lift=rng.uniform(0,1,600); tx,ty=rng.normal(0,.010,(2,600)); h=lift[i]*.030+tx[i]*(f-.5)+ty[i]*(g-.5)-np.exp(-(e/.022)**2)*.075-np.clip(1-e/.075,0,1)*.022+gf((tl(9,83)>1.5).astype(np.float32),7)*-.020+tl(60,84)*.0030+tl(2.4,3)*.0007
    rv=np.zeros((N,N),np.float32); on=(e>.125)&(e<.225); gx=np.where(np.minimum(f,1-f)*a<.24,g*L_,(f)*a); c_=np.abs((gx/.28)%1-.5)*.28; r=np.hypot(e-.175,c_); rv=np.where(on,np.sqrt(np.clip(1-(r/.047)**2,0,1)),0); h=h+rv*.034
    S=Image.new('L',(N,N),0); sd=ImageDraw.Draw(S)
    for k in range(60): r0=rng.uniform(1.3,6.5); b=rng.uniform(0,6.283); l_=rng.uniform(.3,1.5); sd.line([I((np.cos(b+t*l_)*(r0+.25*np.sin(t*3+k)),np.sin(b+t*l_)*(r0+.25*np.sin(t*3+k)))) for t in np.linspace(0,1,24)],fill=int(rng.uniform(90,255)),width=int(rng.integers(2,5)))
    h=h-gf(np.asarray(S).astype(np.float32)/255,.9)*.014
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.6,np.sin(b)*.6),b,rng.uniform(1.8,3.6),.044,1,.18)
    K=np.asarray(C)>127
elif kind=='strip':                                          # 시스템의 거부권: 필름처럼 줄지어 깔린 쇠판. 가장자리의 구멍은 그대로인데 가운데는 굳은 검은 붓질이 뒤덮었다
    q1,q2=-(wx+wy)*.7071,(wx-wy)*.7071; a=1.25; lane=np.floor(q1/a+.5).astype(int); f=q1/a+.5-lane; g=q2/1.5+lane*.37; cl=np.floor(g).astype(int); u=g-cl; i=((lane+12)*31+cl+40)%997; e=np.minimum(np.minimum(f,1-f)*a,np.minimum(u,1-u)*1.5); lift=rng.uniform(0,1,997); h=lift[i]*.018-np.exp(-(e/.018)**2)*.050+tl(70,81)*.004+tl(2.6,3)*.0007
    ho=np.abs((q2/.25)%1-.5)*.25; vy=np.minimum(np.abs(f-.10),np.abs(f-.90))*a; hs=1/(1+np.exp(np.clip((np.maximum(np.abs(ho)-.052,np.abs(vy)-.040))*170,-60,60))); h=h-hs*.046
    for k in range(120):                                     # 굳은 붓질: 결이 남고 끝이 말라 갈라진다
        cx,cy=rng.uniform(-8.4,8.4,2); t=.785+rng.normal(0,.30); l_,w_=rng.uniform(.5,1.35),rng.uniform(.13,.27); m=int(1.6*px); X0,Y0=int((cx+9)*px),int((cy+9)*px); s_=(slice(max(0,Y0-m),min(N,Y0+m)),slice(max(0,X0-m),min(N,X0+m))); dx,dy=wx[s_]-cx,wy[s_]-cy; p_,q_=(dx*np.cos(t)-dy*np.sin(t))/l_,(dx*np.sin(t)+dy*np.cos(t)); q_=q_+.10*np.sin(p_*2+k); fr=np.sin(q_*150+np.sin(p_*3+k)*2)*.5+np.sin(q_*67+k)*.5; end=1-np.abs(p_)-.16*fr; mk=1/(1+np.exp(np.clip(-np.minimum(end*14,(w_-np.abs(q_))*70),-60,60))); h[s_]=h[s_]*(1-.8*mk)+mk*(.022+.0065*fr+np.exp(-((np.abs(q_)-w_)/.02)**2)*.010)
    for k in range(7): b=k/7*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.6,np.sin(b)*.6),b,rng.uniform(2.4,4.4),.046,1,.24)
    K=np.asarray(C)>127
elif kind=='fan':                                            # 관리자 권한: 눈을 둘러 부챗살로 깐 마루. 널 사이로 줄기가 흘러든 자리가 패고, 오래 서성인 자리는 닳았다
    th=np.arctan2(wy,wx); rr=R+tl(80,81)*.05; edges=np.array([0,1.5,2.75,4.1,5.5,7.0,8.6,13]); ri=np.clip(np.searchsorted(edges,rr)-1,0,6); nb=np.array([1,16,22,30,38,46,54])[ri]; u=(th/6.2832+.5)*nb+ri*.37; sg=np.floor(u).astype(int)%nb; f=u%1; wd=6.2832*np.maximum(rr,.3)/nb; e=np.minimum(np.minimum(f,1-f)*wd,np.minimum(rr-edges[ri],edges[ri+1]-rr)); e=np.where(ri==0,1.5-rr,e); i=(ri*61+sg)%997; lift=rng.uniform(0,1,997); tw=rng.normal(0,.05,997)
    grain=np.sin((f-.5)*wd*52+tl(46,83)*1.5+i*1.7+np.sin(rr*1.1+i)*1.5)*.0019+np.sin((f-.5)*wd*121+i)*.0007; wear=np.exp(-((R-2.3)/1.2)**2); h=lift[i]*.024+tw[i]*(f-.5)*wd-np.exp(-(e/.020)**2)*.050+grain*(1-.6*wear)-wear*.012+tl(3,3)*.0008
    for k in range(6):                                       # 거꾸로 흘러든 홈
        b0=k/6*6.283+.3; ts=np.linspace(1.2,9.2,170); bb=b0+.10*np.sin(ts*1.1+k)+.03*np.sin(ts*3.1+k*2); S=Image.new('L',(N,N),0); ImageDraw.Draw(S).line([I((np.cos(b)*t,np.sin(b)*t)) for b,t in zip(bb,ts)],fill=255,width=1); r=edt(np.asarray(S)<128)/px; w0=.050+.022*np.clip(R/6,0,1.4); h=h-.062/(1+np.exp(np.clip((r-w0)*70,-60,60)))+np.exp(-((r-w0*1.7)/.05)**2)*.012
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*1.2,np.sin(b)*1.2),b,rng.uniform(1.8,3.6),.040,1,.20)
    K=np.asarray(C)>127
elif kind=='tape':                                           # 중앙 코어 이주실: 두 릴이 긁어 낸 둥근 홈이 맞물린 금속 바닥. 볼트로 조인 판 위에 깨진 유리가 흩어졌다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; c1,c2=np.hypot(q1-3.1,q2),np.hypot(q1+3.1,q2); r=np.minimum(c1,c2); a=2.5; u,v=wx/a+.5,wy/a+.5; e=(.5-np.maximum(np.abs(u%1-.5),np.abs(v%1-.5)))*a; i=(np.floor(u).astype(int)+6)*13+np.floor(v).astype(int)+6; lift=rng.uniform(0,1,200)
    gr=np.sin(r*46+tl(60,81)*.5)*.0044*(1/(1+np.exp(np.clip((r-2.75)*8,-60,60))))*(.6+.5*np.clip(tl(50,82),-1,1.4)); big=-np.exp(-((r-1.95)/.055)**2)*.050-np.exp(-((r-.62)/.045)**2)*.040-np.exp(-((r-2.72)/.030)**2)*.026; h=lift[np.clip(i,0,199)]*.014-np.exp(-(e/.020)**2)*.046+gr+big+tl(70,83)*.004+tl(2.4,3)*.0006
    bx,by=(np.abs(u%1-.5)-.5)*a+.24,(np.abs(v%1-.5)-.5)*a+.24; b_=np.hypot(bx,by); h=h+np.where(b_<.075,.022-(np.abs(bx+by)<.014)*.016,0)
    for k in range(420):                                     # 유리 조각: 세모로 얹힌다
        b=rng.uniform(0,6.283); r_=rng.uniform(1.2,8.4); cx,cy=np.cos(b)*r_,np.sin(b)*r_; s0=rng.uniform(.05,.17)*(1.3 if k%7==0 else 1); m=int(.3*px); X0,Y0=int((cx+9)*px),int((cy+9)*px); s_=(slice(max(0,Y0-m),min(N,Y0+m)),slice(max(0,X0-m),min(N,X0+m))); dx,dy=wx[s_]-cx,wy[s_]-cy; ang=rng.uniform(0,6.283)+np.array([0,2.0+rng.uniform(-.4,.4),4.1+rng.uniform(-.4,.4)]); dd=np.max([dx*np.cos(t)+dy*np.sin(t) for t in ang],0); mk=dd<s0*.5; tp=rng.normal(0,.13,2); q_=h[s_]; q_[mk]=(q_+.018+tp[0]*dx+tp[1]*dy)[mk]
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.6,np.sin(b)*.6),b,rng.uniform(2.2,4.0),.042,1,.22)
    K=np.asarray(C)>127
elif kind=='ringstone':                                      # 기억의 문: 고리로 짠 문지방 돌. 돌과 돌을 쇠 꺾쇠가 꿰맸고 깨진 자리마다 실밥처럼 남았다
    a_=np.arctan2((wx-wy)*.7071,-(wx+wy)*.7071); rg=np.floor(R/1.1).astype(int); nb=6.+rg*6.; u=a_/6.2832*nb+(rg%2)*.5; f=u%1; wd=R*6.2832/nb; g=(R/1.1)%1; e=np.minimum(np.minimum(f,1-f)*wd,np.minimum(g,1-g)*1.1); i=(rg*71+np.floor(u).astype(int)+40)%997; lift=rng.uniform(0,1,997); tx,ty=rng.normal(0,.055,(2,997)); gone=rng.random(997)<.07; chip=np.clip(tl(10,85)-.9,0,None)*np.exp(-e/.12)
    h=lift[i]*.044+tx[i]*(f-.5)*wd+ty[i]*(g-.5)*1.1-np.exp(-(e/.034)**2)*.078-np.clip(1-e/.10,0,1)*.020-chip*.045+tl(11,84)*.0052+tl(36,86)*.007+tl(3,3)*.0016-gone[i]*.045
    for k in range(150):                                     # 꺾쇠: 이음매를 가로질러 박힌다
        r0=1.1*rng.integers(1,8); b=rng.uniform(0,6.283); cx,cy=np.cos(b)*r0,np.sin(b)*r0; t=b+rng.normal(0,.22); l_=rng.uniform(.13,.21); m=int(.3*px); X0,Y0=int((cx+9)*px),int((cy+9)*px); s_=(slice(max(0,Y0-m),min(N,Y0+m)),slice(max(0,X0-m),min(N,X0+m)))
        dx,dy=wx[s_]-cx,wy[s_]-cy; p_,q_=dx*np.cos(t)+dy*np.sin(t),-dx*np.sin(t)+dy*np.cos(t); bar=(np.abs(p_)<l_); q0=h[s_]; md=float(np.median(q0)); q0[:]=np.where(bar&(np.abs(q_)<.024),md+.030+np.sqrt(np.clip(1-(q_/.024)**2,0,1))*.016,q0); q0+=np.exp(-((np.abs(p_)-l_)**2+q_**2)/.0011)*.022
    for k in range(9): b=k/9*6.283+rng.uniform(-.2,.2); crack((np.cos(b)*rng.uniform(.6,1.4),np.sin(b)*rng.uniform(.6,1.4)),b,rng.uniform(2.8,5.2),.054,1,.22)
    K=np.asarray(C)>127
elif kind=='root':                                           # 고블린 숲: 나무뿌리가 가운데로 기어든 숲바닥. 낙엽이 겹겹이 눌리고 늑대 발자국이 둥글게 돈다
    h=tl(90,81)*.030+tl(26,82)*.013+tl(8,83)*.0050+tl(3,3)*.0013; RT=[]
    def root(p,a,L,w,dep=0):
        n=max(4,int(L/.11)); pts=[(p[0],p[1],w)]
        for k in range(n): a+=rng.normal(0,.15)+.05*np.sin(k*.5+w*90); p=(p[0]+np.cos(a)*.11,p[1]+np.sin(a)*.11); pts.append((p[0],p[1],w*(1-.72*k/n)))
        RT.append(pts)
        if dep<2:
            for k in range(4,n-2,int(rng.integers(6,11))): root(pts[k][:2],a+rng.choice([-1,1])*rng.uniform(.35,.95),L*rng.uniform(.25,.45),pts[k][2]*.62,dep+1)
    for k in range(9): b=k/9*6.283+rng.uniform(-.2,.2); root((np.cos(b)*9,np.sin(b)*9),b+3.1416+rng.uniform(-.4,.4),rng.uniform(4.2,6.6),rng.uniform(.13,.21))
    W=np.zeros((N,N),np.float32); m_=Image.new('L',(N,N),0); md=ImageDraw.Draw(m_); wi=Image.new('F',(N,N),0.); wd_=ImageDraw.Draw(wi)
    for pts in sorted(RT,key=lambda q:q[0][2]):
        for a_,b_ in zip(pts,pts[1:]): md.line([I(a_[:2]),I(b_[:2])],fill=255,width=1); wd_.line([I(a_[:2]),I(b_[:2])],fill=float(a_[2]),width=3)
    r,ix=edt(np.asarray(m_)<128,return_indices=True); r=r/px; w_=np.asarray(wi)[ix[0],ix[1]]; w_=np.maximum(gf(w_,3),.018); q_=np.clip(1-(r/w_)**2,0,1); bark=np.sin(r*140+tl(14,84)*2.2)*.0035+tl(5,85)*.0025; h=h+np.sqrt(q_)*w_*.52+np.where(q_>0,bark,0)-np.exp(-((r-w_*1.25)/(w_*.35+.01))**2)*.012
    free_=q_<=0
    for k in range(1500):                                    # 낙엽: 잎맥 하나와 말린 가장자리
        cx,cy=rng.uniform(-8.8,8.8,2); t=rng.uniform(0,6.283); l_=rng.uniform(.10,.20); v_=l_*rng.uniform(.38,.55); m=int(.24*px); X0,Y0=int((cx+9)*px),int((cy+9)*px); s_=(slice(max(0,Y0-m),min(N,Y0+m)),slice(max(0,X0-m),min(N,X0+m))); dx,dy=wx[s_]-cx,wy[s_]-cy; p_,q=dx*np.cos(t)+dy*np.sin(t),-dx*np.sin(t)+dy*np.cos(t); edge=v_*(1-(np.clip(np.abs(p_)/l_,0,1))**2); mk=(np.abs(q)<edge)&free_[s_]; tx_,ty_=rng.normal(0,.05,2); z=.010+.016*(np.abs(q)/v_)**2+tx_*dx+ty_*dy-np.exp(-(q/.007)**2)*.007; H=h[s_]; md0=float(np.median(H)); H[mk]=(.35*H+.65*md0+z)[mk]
    for k in range(46):                                      # 늑대 발자국
        b=k/46*6.283; r_=4.9+(.16 if k%2 else -.16); cx,cy=np.cos(b)*r_,np.sin(b)*r_; t=b+1.571; m=int(.24*px); X0,Y0=int((cx+9)*px),int((cy+9)*px); s_=(slice(Y0-m,Y0+m),slice(X0-m,X0+m)); dx,dy=wx[s_]-cx,wy[s_]-cy; p_,q=dx*np.cos(t)+dy*np.sin(t),-dx*np.sin(t)+dy*np.cos(t); d_=np.minimum.reduce([np.hypot((p_+.05)/.075,q/.085)]+[np.hypot((p_-a1)/.050,(q-b1)/.034) for a1,b1 in((.075,-.085),(.115,-.032),(.115,.032),(.075,.085))]); h[s_]-=.040/(1+np.exp(np.clip((d_-1)*9,-60,60)))
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.6,np.sin(b)*.6),b,rng.uniform(1.8,3.2),.044,1,.30)
    K=(np.asarray(C)>127)&free_
elif kind=='wall':                                           # 성벽 위: 고리로 깐 둥근 성벽 돌. 모서리가 바닷바람에 닳고, 여섯 줄기의 검격이 가운데를 지나갔다
    a_=np.arctan2((wx-wy)*.7071,-(wx+wy)*.7071); rg=np.floor(R/1.05).astype(int); nb=5.+rg*5.; u=a_/6.2832*nb+(rg%2)*.5; f=u%1; wd=R*6.2832/nb; g=(R/1.05)%1; e=np.minimum(np.minimum(f,1-f)*wd,np.minimum(g,1-g)*1.05)+tl(16,85)*.010; i=(rg*71+np.floor(u).astype(int)+40)%997; lift=rng.uniform(0,1,997); tx,ty=rng.normal(0,.045,(2,997)); chip=np.clip(tl(13,86)-.6,0,None)*np.exp(-np.clip(e,0,9)/.16); pit=np.clip(tl(5,87)-1.5,0,None)
    rnd_=np.clip(1-np.clip(e,0,9)/.16,0,1)**2; h=lift[i]*.050+tx[i]*(f-.5)*wd+ty[i]*(g-.5)-rnd_*.060-np.exp(-(e/.030)**2)*.050-chip*.050-pit*.012+tl(22,84)*.0065+tl(7,88)*.0026+tl(2.6,3)*.0014
    S=Image.new('L',(N,N),0); sd=ImageDraw.Draw(S); V_=[]
    for k in range(6): b=k/6*3.1416+.26+rng.normal(0,.05); o=rng.normal(0,.35); V_.append((b,o,6.4*rng.uniform(.75,1),.040))
    for k in range(34): V_.append((rng.uniform(0,3.1416),rng.uniform(-6,6),rng.uniform(.3,1.0),.016))
    for k,(b,o,l_,w_) in enumerate(V_):                      # 칼자국: 곧고 끝이 가늘다. 밀려난 돌이 한쪽에 솟는다
        c0=0 if k<6 else rng.uniform(-5,5); p_,q_=wx*np.cos(b)+wy*np.sin(b)-c0,-wx*np.sin(b)+wy*np.cos(b)-o-.03*np.sin(wx*2+k); w0=w_*np.sqrt(np.clip(1-(p_/l_)**2,0,1))+1e-4; r=np.abs(q_); mk=np.abs(p_)<l_; h=h-np.where(mk,np.clip(1-r/w0,0,1)*w_*1.5,0)+np.where(mk&(q_>0),np.exp(-((r-w0*1.5)/(w_*.5))**2)*w_*.30*np.sqrt(np.clip(1-(p_/l_)**2,0,1)),0)
    for k in range(7): b=k/7*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*1.1,np.sin(b)*1.1),b,rng.uniform(2.6,5),.052,1,.26)
    K=np.asarray(C)>127
elif kind=='maru':                                           # 꼭두각시 실안개: 우물마루. 굵은 귀틀 사이에 짧은 널이 물리고, 끊어진 실과 젖은 한지 조각이 떨어졌다
    q1,q2=(wx-wy)*.7071+0.,-(wx+wy)*.7071; a=1.75; bw=.17; k1=np.floor(q1/a+.5).astype(int); f=(q1/a+.5-k1)*a; eb=np.minimum(f,a-f)-bw; beam=eb<0; pw=.40; v=q2/pw+k1*.37+tl(120,81)*.03; k2=np.floor(v).astype(int); g=(v-k2)*pw; e=np.where(beam,-eb,np.minimum(eb,np.minimum(g,pw-g))); i=np.where(beam,900+(k1+12)%40,((k1+12)*53+k2+60)%880); lift=rng.uniform(0,1,997); tw=rng.normal(0,.030,997)
    gx=np.where(beam,q1,q2); al=np.where(beam,q2,q1); grain=np.sin(gx*62+np.sin(al*1.3+i*1.7)*1.6+tl(40,83)*1.1+i*2.3)*.0021+np.sin(gx*147+al*.8+i)*.0009; cup=((g/pw-.5)**2)*.030; h=lift[i]*.020+np.where(beam,.020,cup+tw[i]*(g-pw/2))-np.exp(-(e/.016)**2)*.052+grain+tl(70,84)*.0040+tl(2.4,3)*.0006
    kn=np.stack([rng.uniform(-8.6,8.6,70),rng.uniform(-8.6,8.6,70)],1); d_,_=cKDTree(kn).query(np.stack([wx.ravel(),wy.ravel()],1),workers=-1); d_=d_.reshape(N,N); h=h-np.exp(-(d_/.045)**2)*.016+np.sin(d_*150)*.0028*np.exp(-d_/.07)
    for k in range(70):                                      # 젖은 한지 조각: 얇게 들러붙고 가장자리가 일어난다
        cx,cy=rng.uniform(-8,8,2); t=rng.uniform(0,3.14); l_,w_=rng.uniform(.12,.34),rng.uniform(.10,.22); m=int(.5*px); X0,Y0=int((cx+9)*px),int((cy+9)*px); s_=(slice(max(0,Y0-m),min(N,Y0+m)),slice(max(0,X0-m),min(N,X0+m))); dx,dy=wx[s_]-cx,wy[s_]-cy; p_,q_=dx*np.cos(t)+dy*np.sin(t),-dx*np.sin(t)+dy*np.cos(t); jag=.018*np.sin(p_*41+k)+.014*np.sin(q_*57+k*2); d1=np.maximum(np.abs(p_)-l_,np.abs(q_)-w_)+jag; mk=1/(1+np.exp(np.clip(d1*160,-60,60))); h[s_]=h[s_]*(1-.55*mk)+mk*(.016+.006*np.sin(p_*17+q_*11+k))+np.exp(-((d1+.012)/.012)**2)*.008
    S=Image.new('L',(N,N),0); sd=ImageDraw.Draw(S)
    for k in range(26):                                      # 끊어진 실: 느슨하게 풀려 널 위에 얹힌다
        p=rng.uniform(-6.5,6.5,2); b=rng.uniform(0,6.283); pts=[tuple(p)]; c1=rng.uniform(-.09,.09)
        for j in range(int(rng.integers(26,80))): c1+=rng.normal(0,.035); c1*=.97; b+=c1; p=p+np.array([np.cos(b),np.sin(b)])*.055; pts.append(tuple(p))
        sd.line([I(q) for q in pts],fill=255,width=1)
    r=edt(np.asarray(S)<128)/px; h=h+np.sqrt(np.clip(1-(r/.026)**2,0,1))*.026-np.exp(-((r-.042)/.014)**2)*.005
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.6,np.sin(b)*.6),b,rng.uniform(1.8,3.6),.040,1,.16)
    K=np.asarray(C)>127
elif kind=='sand':                                           # 불면귀: 감기지 못하는 눈을 피해 갈퀴질한 검은 모래. 눈마다 물결이 겹겹이 두르고, 그 사이는 잠자리처럼 곧게 빗겼다
    P=[]
    while len(P)<27:
        p=rng.uniform(-8.6,8.6,2)
        if all(np.hypot(*(p-np.array(q[:2])))>2.15 for q in P): P.append((p[0],p[1],rng.uniform(.42,.72),rng.normal(-.785,.35)))
    d_=np.full((N,N),9.,np.float32); L_=np.zeros((N,N),np.float32); ball=np.zeros((N,N),np.float32); wob=tl(60,81)*.035
    for cx,cy,l_,t in P:                                     # 눈 모양 돌: 도톰한 눈두덩과 눈알
        dx,dy=wx-cx,wy-cy; p_,q_=dx*np.cos(t)+dy*np.sin(t),-dx*np.sin(t)+dy*np.cos(t); R_=l_*1.25; o_=np.sqrt(R_*R_-l_*l_); d1=np.maximum(np.hypot(p_,q_-o_),np.hypot(p_,q_+o_))-R_; m=d1<d_; d_=np.where(m,d1,d_); r=np.hypot(p_,q_)/(R_-o_); ball=np.maximum(ball,np.where(d1<0,np.sqrt(np.clip(1-(r*.92)**2,0,1))*.075-np.exp(-((r-.42)/.07)**2)*.020-np.clip(1-r/.22,0,1)*.030,0))
    s0=d_+wob; line=((wx+wy)*.7071+wob*2.4); w1=1/(1+np.exp((s0-.86)*9)); rp=np.abs(np.sin(s0*3.1416/.150))*w1+np.abs(np.sin(line*3.1416/.170))*(1-w1); fade=.55+.45*np.clip(tl(46,82)+.6,0,1); h=np.where(d_>0,(rp-.5)*.034*fade,0)+ball+np.exp(-(d_/.035)**2)*.030-np.exp(-((d_-.07)/.03)**2)*.020+tl(80,83)*.010+tl(2.0,3)*.0016+tl(1.1,5)*.0010
    for k in range(9): b=k/9*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.8,np.sin(b)*.8),b,rng.uniform(2,4.4),.046,1,.34)
    K=(np.asarray(C)>127)&(d_>.04)
elif kind=='hour':                                           # 과로의 수문장: 닳은 글자판 돌바닥. 눈금이 새겨진 고리 위로 거둔 모래가 언덕을 이루며 관문 쪽으로 쓸린다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); ar=lambda n_,r_:np.abs((a_/6.2832*n_)%1-.5)*R*6.2832/n_                                  # 새김에서 가장 먼 값
    h=tl(24,81)*.0050+tl(6,82)*.0024+tl(2.6,3)*.0012; edges=np.array([0,1.15,2.5,3.95,5.05,6.7,8.6,13]); ri=np.clip(np.searchsorted(edges,R)-1,0,6); nb=np.array([1,8,12,12,24,18,24])[ri]; u=(a_/6.2832+.5)*nb+(ri%2)*.5; f=u%1; wd=6.2832*np.maximum(R,.3)/nb; e=np.minimum(np.minimum(f,1-f)*wd,np.minimum(R-edges[ri],edges[ri+1]-R)); e=np.where(ri==0,1.15-R,e); i=(ri*31+np.floor(u).astype(int)%nb)%400; lift=rng.uniform(0,1,400); h=h+lift[i]*.030-np.exp(-(e/.026)**2)*.060-np.clip(1-e/.08,0,1)*.016
    t60=np.abs(((a_/6.2832*60)+.5)%1-.5)*R*.10472; t12=np.abs(((a_/6.2832*12)+.5)%1-.5)*R*.5236; cut_=lambda v,w:1/(1+np.exp(np.clip((v-w)*90,-60,60))); h=h-cut_(np.maximum(t60-.030,np.abs(R-4.70)-.13),0)*.030-cut_(np.maximum(t12-.075,np.abs(R-4.46)-.38),0)*.044-np.exp(-((R-4.93)/.022)**2)*.026
    for t_,l_,w_ in((.55,3.3,.085),(2.35,2.3,.12)):          # 바닥에 새긴 멈춘 바늘 둘
        p_,q_=q1*np.sin(t_)+q2*np.cos(t_),q1*np.cos(t_)-q2*np.sin(t_); w0=w_*np.clip(1-p_/l_,0,1)**.6; h=h-np.where((p_>.25)&(p_<l_),cut_(np.abs(q_)-w0,0)*.040,0)
    band=np.abs(q1+.35*np.sin(q2*1.1))-(.75+.34*np.clip(3.5-q2,0,9)); sd_=np.clip(.5-band/1.5+tl(60,84)*.34,0,1)**1.4; rp=np.sin((q2*1.0+.55*np.sin(q1*1.3)+tl(60,85)*.10)*36)*.5+.5; h=h*(1-sd_)+sd_*(.052+tl(110,86)*.022+rp**1.6*.017+tl(1.5,5)*.0014)
    for k in range(7): b=k/7*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.7,np.sin(b)*.7),b,rng.uniform(2.2,4.6),.050,1,.26)
    K=(np.asarray(C)>127)&(sd_<.5)
elif kind=='relay':                                          # 대수문장 01: 마흔여덟 관문의 표. 두 겹 고리의 칸마다 뜻 모를 글이 새겨지고 구리 띠가 칸과 칸을 잇는다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2)%6.2832; h=tl(30,81)*.0050+tl(7,82)*.0024+tl(2.4,3)*.0010; u=a_/6.2832*24; id_=np.floor(u).astype(int)%24; f=u%1-.5; sg=lambda v,k=110:1/(1+np.exp(np.clip(v*k,-60,60)))
    rg=np.floor((R-5.1)/1.15).astype(int); nb=np.clip(20+rg*4,8,60); uo=a_/6.2832*nb+(rg%2)*.5; fo=uo%1; go=((R-5.1)/1.15)%1; eo=np.minimum(np.minimum(fo,1-fo)*R*6.2832/nb,np.minimum(go,1-go)*1.15); lift=rng.uniform(0,1,2000); h=h+np.where(R>5.1,lift[(rg*70+np.floor(uo).astype(int))%2000]*.030-np.exp(-(eo/.030)**2)*.060,0)
    for r0,s0 in((2.75,0),(4.15,24)):
        w_=.2618*r0*.5; hx,hy=f*.2618*r0,R-r0; bx=np.maximum(np.abs(hx)-w_*.74,np.abs(hy)-.42); h=h+sg(bx)*(.034+lift[(id_+s0)%48]*.012)-np.exp(-((bx-.03)/.022)**2)*.030; cx,cy=np.floor(hx*15).astype(int),np.floor(hy*15).astype(int); gl=(np.random.default_rng(91+s0).random((24,20,20))>.52)[id_,np.clip(cx+10,0,19),np.clip(cy+10,0,19)]&(np.abs(hx)<w_*.54)&(np.abs(hy)<.29); h=h-gf(gl.astype(np.float32),1.6)*.026
    S=Image.new('L',(N,N),0); sd=ImageDraw.Draw(S); pt=lambda b,r:I(((np.sin(b)*r*.7071-np.cos(b)*r*.7071),(-np.sin(b)*r*.7071-np.cos(b)*r*.7071)))
    for k in range(24):                                      # 칸을 잇는 구리 띠: 꺾여 달린다
        b=(k+.5)/24*6.2832; g_=.2618*rng.choice([-1,0,0,1]); arc=[pt(b+g_*t,3.46) for t in np.linspace(0,1,8)]; sd.line([pt(b,3.18)]+arc+[pt(b+g_,3.72)],fill=255,width=5)
        if k%2==0: sd.line([pt(b,4.58),pt(b,rng.uniform(6.2,8.8))],fill=255,width=5)
        if k%3==0: sd.line([pt(b,2.32),pt(b,1.0)],fill=255,width=5)
    r=edt(np.asarray(S)<128)/px; h=h+sg(r-.045,130)*.020-np.exp(-((r-.075)/.020)**2)*.014-np.exp(-((R-2.2)/.030)**2)*.040-np.exp(-((R-4.80)/.030)**2)*.040-np.exp(-((R-1.0)/.030)**2)*.040
    for k in range(7): b=k/7*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.5,np.sin(b)*.5),b,rng.uniform(2.4,5),.048,1,.24)
    K=np.asarray(C)>127
elif kind=='ringwood':                                       # 대수문장 02: 잘린 거목의 나이테. 결이 겹겹이 돌고 마른 금이 갈라졌으며, 이끼가 덩어리로 앉고 덩굴이 기었다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); wob=R+.34*np.sin(a_*3+.7)+.2*np.sin(a_*5+2)+tl(90,81)*.10+tl(26,82)*.018; big=wob*2.5; fb=big%1; h=-np.exp(-(np.minimum(fb,1-fb)/.075)**2)*.034+np.sin(wob*47+tl(40,83)*.8)*.0042+np.sin(wob*121)*.0014+tl(60,84)*.007+tl(2.4,3)*.0010+rng.uniform(0,1,80)[np.clip(np.floor(big).astype(int),0,79)]*.014
    for k in range(17):                                      # 마른 금: 바깥으로 갈수록 벌어진다
        b0=k/17*6.2832+rng.uniform(-.12,.12); r0=rng.uniform(.8,3.4); d_=np.abs(((a_-b0-.03*np.sin(R*2.2+k)-tl(50,90)*.010+3.1416)%6.2832)-3.1416)*R; w0=np.clip((R-r0)*.012,0,.065); h=h-np.where(R>r0,1/(1+np.exp(np.clip((d_-w0)*80,-60,60))),0)*np.clip((R-r0)*.05,0,.075)
    ms=np.clip(tl(56,85)-.45,0,1.1)/1.1; tuft=tl(3.2,86)*.0075+np.abs(tl(7,87))*.012; h=h*(1-.75*np.minimum(ms*2.2,1))+np.minimum(ms*2.2,1)*(.030+tuft)+ms*.045
    S=Image.new('L',(N,N),0); sd=ImageDraw.Draw(S)
    for k in range(15):                                      # 기어든 덩굴
        b=rng.uniform(0,6.283); p=np.array([np.cos(b),np.sin(b)])*8.8; t=b+3.1416+rng.uniform(-.5,.5); pts=[tuple(p)]
        for j in range(int(rng.integers(40,105))): t+=rng.normal(0,.16); p=p+np.array([np.cos(t),np.sin(t)])*.06; pts.append(tuple(p))
        sd.line([I(q) for q in pts],fill=255,width=1)
    r=edt(np.asarray(S)<128)/px; h=h+np.sqrt(np.clip(1-(r/.040)**2,0,1))*.036-np.exp(-((r-.062)/.018)**2)*.010
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.5,np.sin(b)*.5),b,rng.uniform(1.8,3.6),.046,1,.22)
    K=np.asarray(C)>127
elif kind=='forge':                                          # 대수문장 04: 못 박은 쇠판과 둥근 배수 홈. 식은 쇳물이 튀어 굳고, 다 타지 못한 편지가 눌어붙었다
    gx,gy=wx*.78,wy*1.3; gx=gx+(np.floor(gy)%2)*.5; ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); fx_,fy=(.5-np.abs(gx%1-.5))/.78,(.5-np.abs(gy%1-.5))/1.3; e=np.minimum(fx_,fy); i=((ix+12)*37+iy+20)%700; lift=rng.uniform(0,1,700); tx,ty=rng.normal(0,.016,(2,700)); rv=np.hypot(fx_-.12,fy-.12); h=lift[i]*.026+tx[i]*(gx%1-.5)+ty[i]*(gy%1-.5)-np.exp(-(e/.022)**2)*.066+np.sqrt(np.clip(1-(rv/.052)**2,0,1))*.034+tl(80,81)*.006-np.clip(tl(13,82)-1.3,0,None)*.016+tl(2.4,3)*.0007
    S=Image.new('L',(N,N),0); sd=ImageDraw.Draw(S)
    for k in range(90): p=rng.uniform(-8.4,8.4,2); t=rng.uniform(0,3.14); l_=rng.uniform(.15,.7); sd.line([I(p),I(p+np.array([np.cos(t),np.sin(t)])*l_)],fill=int(rng.uniform(90,230)),width=int(rng.integers(2,4)))
    h=h-gf(np.asarray(S).astype(np.float32)/255,.8)*.010; ch=np.abs(R-3.75); h=h-.070/(1+np.exp(np.clip((ch-.27)*46,-60,60)))+np.exp(-((ch-.35)/.045)**2)*.022
    P=np.stack([rng.uniform(-8.4,8.4,170),rng.uniform(-8.4,8.4,170)],1); S0=rng.uniform(.03,.20,170)**1; d,ii=cKDTree(P).query(np.stack([wx.ravel(),wy.ravel()],1),workers=-1); d=d.reshape(N,N)+tl(12,83)*.018; w0=S0[ii.reshape(N,N)]; bl=np.sqrt(np.clip(1-(d/w0)**2,0,1)); h=h+bl*.030*np.minimum(w0/.1,1.2)
    for k in range(54):                                      # 편지: 접힌 자국과 글줄, 그을려 먹힌 가장자리
        cx,cy=rng.uniform(-8,8,2); t=rng.uniform(0,3.14); l_,w_=rng.uniform(.24,.34),rng.uniform(.17,.23); m=int(.5*px); X0,Y0=int((cx+9)*px),int((cy+9)*px); s_=(slice(max(0,Y0-m),min(N,Y0+m)),slice(max(0,X0-m),min(N,X0+m))); dx,dy=wx[s_]-cx,wy[s_]-cy; p_,q_=dx*np.cos(t)+dy*np.sin(t),-dx*np.sin(t)+dy*np.cos(t); bite=np.hypot(p_-l_*rng.choice([-1,1]),q_-w_*rng.uniform(-1,1))-rng.uniform(.06,.17)-.02*np.sin(p_*60+q_*45); d1=np.maximum(np.maximum(np.abs(p_)-l_,np.abs(q_)-w_),-bite); mk=1/(1+np.exp(np.clip(d1*170,-60,60))); ln=(np.abs((q_/.055)%1-.5)<.16)&(np.abs(p_)<l_*.78)&(np.sin(p_*90+np.floor(q_/.055)*7)>-.5); q0=h[s_]; h[s_]=q0*(1-.8*mk)+mk*(.024+.05*np.abs(p_)*rng.uniform(0,1)-ln*.0045-np.exp(-(p_/.010)**2)*.006)
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.6,np.sin(b)*.6),b,rng.uniform(2,4.2),.046,1,.22)
    K=np.asarray(C)>127
elif kind=='nerve':                                          # 대수문장 05: 살갗 아래로 비치는 신경. 굵은 돌기가 세포를 잇고, 거기서 실뿌리가 갈라져 칸칸이 얽혔다
    P=np.stack([rng.uniform(-10.5,10.5,150),rng.uniform(-10.5,10.5,150)],1)
    for _ in range(9): d,j=cKDTree(P).query(P,k=2); v=P-P[j[:,1]]; P=P+v/np.maximum(d[:,1:2],.01)*np.clip(1.35-d[:,1:2],0,1)*.35
    e,i,d0=cells(P,.10,46); h=tl(50,83)*.010+tl(14,84)*.0050+tl(2.4,3)*.0010+np.clip(e,0,1)*.035; w0=.085*(1+.35*tl(34,85)); r=e*.5; h=h+np.sqrt(np.clip(1-(r/np.maximum(w0,.03))**2,0,1))*.062-np.exp(-((r-w0*1.4)/.035)**2)*.016+np.where(r<w0,np.sin(r*190+tl(9,86)*2)*.0030,0)
    S=Image.new('L',(N,N),0); sd=ImageDraw.Draw(S); wi=Image.new('F',(N,N),0.); wd_=ImageDraw.Draw(wi)
    def twig(p,a,L,w,dep=0):                                 # 세포마다 뻗은 가지돌기
        n=max(3,int(L/.06)); pts=[p]
        for k in range(n): a+=rng.normal(0,.20); p=(p[0]+np.cos(a)*.06,p[1]+np.sin(a)*.06); pts.append(p)
        for k,(a1,b1) in enumerate(zip(pts,pts[1:])): sd.line([I(a1),I(b1)],fill=255,width=1); wd_.line([I(a1),I(b1)],fill=float(w*(1-.7*k/n)),width=3)
        if dep<2:
            for k in range(3,n-1,int(rng.integers(4,8))): twig(pts[k],a+rng.choice([-1,1])*rng.uniform(.4,1.),L*rng.uniform(.35,.6),w*.6,dep+1)
    for p in P:
        if np.hypot(*p)>9: continue
        m=int(rng.integers(4,7))
        for k in range(m): twig(tuple(p),k/m*6.283+rng.uniform(-.3,.3),rng.uniform(.45,.85),.032)
    r,ix=edt(np.asarray(S)<128,return_indices=True); r=r/px; w_=np.maximum(gf(np.asarray(wi)[ix[0],ix[1]],2),.008); h=h+np.sqrt(np.clip(1-(r/w_)**2,0,1))*w_*.95; so=.17*(1+.12*tl(20,87)); h=h+np.sqrt(np.clip(1-(d0/so)**2,0,1))*.055-np.exp(-(d0/.050)**2)*.026
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.7,np.sin(b)*.7),b,rng.uniform(2,4),.046,1,.34)
    K=np.asarray(C)>127
elif kind=='epitaph':                                        # 망각 묘지기: 비석을 눕혀 깐 길. 판마다 글줄이 새겨졌고, 더러는 닳아 지워졌으며 틈마다 이끼가 부풀었다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; gx,gy=q1*.8+tl(80,81)*.010,q2*1.15+tl(80,82)*.010; gx=gx+(np.floor(gy)%2)*.5; ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); X,Y=gx%1,gy%1; fx_,fy=(.5-np.abs(X-.5))/.8,(.5-np.abs(Y-.5))/1.15; e=np.minimum(fx_,fy)+np.clip(tl(6,83),0,None)*.006; i=((ix+14)*41+iy+22)%1100
    lift=rng.uniform(0,1,1100); tx,ty=rng.normal(0,.030,(2,1100)); worn=rng.random(1100)<.30; gone=rng.random(1100)<.07; h=lift[i]*.040+tx[i]*(X-.5)+ty[i]*(Y-.5)-np.exp(-(e/.030)**2)*.085-np.exp(-((e-.085)/.010)**2)*.012*(1-worn[i])+tl(3,3)*.0016+tl(12,4)*.0040+tl(34,7)*.007
    ln=np.floor((1-Y)*7.5).astype(int); yl=((1-Y)*7.5)%1; cw=X*13+ln*3.7+lift[i]*9; ci=np.floor(cw).astype(int); cu=cw%1; gl=rng.integers(0,64,4096)[(ci*7+ln*131+i*17)%4096]; on=(X>.16)&(X<.86)&(ln>=1)&(ln<=5)&(rng.random(4096)[(ci*3+ln*57+i*29)%4096]>.24)
    st=np.zeros((N,N),np.float32)                            # 글자처럼 읽히는 가로세로 획. 진짜 글은 아니다
    for b,(p,c0,w,a0,a1) in enumerate([('h',.30,.055,.18,.80),('h',.52,.055,.18,.80),('h',.74,.055,.18,.80),('v',.26,.075,.26,.78),('v',.50,.075,.20,.80),('v',.74,.075,.26,.78)]):
        m=(gl>>b)&1; k_=(yl if p=='h' else cu); o_=(cu if p=='h' else yl); st=np.maximum(st,m*np.exp(-((k_-c0)/w)**2)*(o_>a0)*(o_<a1))
    h=h-st*on*.026*(1-.72*worn[i])*(1-gone[i]); h=h-gone[i]*(.050-.016*tl(5,12)-.012*tl(15,13)); ms=np.clip(np.exp(-(e/.10)**2)*.9+tl(48,85)*.42-.55,0,1); h=h*(1-ms)+ms*(.024+tl(3.2,86)*.0080+np.abs(tl(7,87))*.013)
    for k in range(9): b=k/9*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.8,np.sin(b)*.8),b,rng.uniform(2.6,5.4),.050,1,.24)
    K=np.asarray(C)>127
elif kind=='vortex':                                         # 대수문장 06: 검은 모래가 여섯 갈래로 감겨 든 판돌. 여섯 고리가 떨어졌던 자리가 둥글게 패었다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); P=rng.uniform(-9.6,9.6,(360,2)); e,i,d=cells(P,.10,40); lift=rng.uniform(0,1,360); tx,ty=rng.normal(0,.030,(2,360)); base=lift[i]*.040+tx[i]*(wx-P[i,0])+ty[i]*(wy-P[i,1])-np.exp(-e/.045)*.060+tl(3,3)*.0030+tl(12,4)*.006
    s_=a_*6/6.2832+np.log(R+.35)*2.3; arm=np.abs(((s_+tl(70,81)*.05)%1)-.5)*2; sand=np.clip((arm-.42)/.34,0,1); sand=sand*sand*(3-2*sand); rip=np.sin(np.log(R+.35)*46+a_*9+tl(60,82)*1.1); dune=sand*(.055+.030*arm)+sand*rip*.0070+tl(2.0,83)*.0026*sand; h=base*(1-.88*sand)+dune
    for k in range(6):
        c0=(k+.5)*1.0472; m1,m2=np.sin(c0)*3.55,np.cos(c0)*3.55; r=np.hypot(q1-m1,q2-m2); w=1/(1+np.exp(np.clip((r-.80)*34,-60,60))); h=h*(1-w)+w*(.018+.2*base); h=h-np.exp(-((r-.62)/.050)**2)*.062+np.exp(-((r-.74)/.030)**2)*.020-np.exp(-((r-.42)/.026)**2)*.026+np.exp(-((r-.86)/.07)**2)*.016*(1+.4*tl(9,90+k)); b=np.arctan2(q1-m1,q2-m2); h=h-np.exp(-((np.abs((b*12/6.2832)%1-.5)*r*.5236)/.016)**2)*((r>.45)&(r<.58))*.020
    h=h-np.exp(-((R-4.55)/.045)**2)*.040; 
    for k in range(8): b=k/8*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*1.1,np.sin(b)*1.1),b,rng.uniform(2.6,5),.060,1,.22)
    K=(np.asarray(C)>127)&(sand<.5)
elif kind=='marble':                                         # 아르벨리아: 윤이 나게 닳은 대리석 바둑판. 멈춘 시계판이 상감되어 있고 걸음이 끌린 자리만 흐려졌다
    gx,gy=wx*.62+tl(90,81)*.004,wy*.62+tl(90,82)*.004; ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); X,Y=gx%1,gy%1; e=np.minimum(.5-np.abs(X-.5),.5-np.abs(Y-.5))/.62; i=((ix+9)*23+iy+11)%500; lift=rng.uniform(0,1,500)**2; tx,ty=rng.normal(0,.010,(2,500)); vein=np.zeros((N,N),np.float32)
    f0=tl(70,83)+tl(28,84)*.5+tl(11,85)*.18; f1=tl(56,86)+tl(20,87)*.45; vein=np.exp(-(np.abs(f0+(i%5)*.5-1)/.022)**2)*.8+np.exp(-(np.abs(f1-(i%3)*.6+.6)/.018)**2)*.5; h=lift[i]*.016+tx[i]*(X-.5)+ty[i]*(Y-.5)-np.exp(-(e/.016)**2)*.050-vein*.0100+tl(44,7)*.0032+tl(2.2,3)*.0006; chip=np.clip(tl(9,9)-1.2,0,None)*np.exp(-e/.10); h=h-chip*.05
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); pl=1/(1+np.exp(np.clip((np.abs(R-4.08)-.42)*60,-60,60))); h=h*(1-.6*pl)+pl*.010
    for r0,w0,d0 in((3.66,.022,.036),(4.50,.022,.036),(3.90,.016,.022),(4.25,.016,.022)): h=h-np.exp(-((R-r0)/w0)**2)*d0
    t12=np.abs((a_/6.2832*12+.5)%1-.5)*R*.5236; t60=np.abs((a_/6.2832*60+.5)%1-.5)*R*.10472; h=h+np.sqrt(np.clip(1-(t12/.055)**2,0,1))*.026*((R>3.96)&(R<4.42))-np.exp(-(t60/.013)**2)*.022*((R>3.72)&(R<3.88))
    for b,l_ in((.9,3.1),(-2.2,2.1)):                        # 멈춘 두 바늘이 파인 자리
        u=q1*np.sin(b)+q2*np.cos(b); w=np.abs(q1*np.cos(b)-q2*np.sin(b)); w0=.10*np.clip(1-u/l_,0,1)+.018; h=h-((u>-.35)&(u<l_))/(1+np.exp(np.clip((w-w0)*110,-60,60)))*.040
    for k in range(5):                                       # 끌린 걸음
        b0=rng.uniform(0,6.283); r0=rng.uniform(1.6,3.2); w=np.abs(R-r0-.12*np.sin(a_*2+k)); m=np.exp(-(w/.16)**2)*np.clip(1-np.abs(((a_-b0+3.1416)%6.2832)-3.1416)/.8,0,1); h=h-m*(np.sin(R*150+tl(20,91+k)*2)*.0016+.006)
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.6,np.sin(b)*.6),b,rng.uniform(2.2,4.4),.036,1,.26)
    K=np.asarray(C)>127
elif kind=='cog':                                            # 세이렌: 맞물린 톱니 고리들. 고리마다 이가 어긋나 있고, 사이 홈에는 검은 모래가 끼었다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); W=1.12; rg=np.floor(R/W).astype(int); f=(R/W)%1; n_=8+rg*8; ph=rng.uniform(0,1,20)[rg]; tk=np.abs((a_/6.2832*n_+ph)%1-.5)*2; tooth=1/(1+np.exp(np.clip((.5-tk)*34,-60,60))); edge=.60+.20*tooth; body=1/(1+np.exp(np.clip((f-edge)*60,-60,60)))*(1/(1+np.exp(np.clip((.055-f)*90,-60,60)))); lv=rng.uniform(.03,.062,20)[rg]; h=body*lv+tl(60,81)*.006+tl(2.2,3)*.0010*body
    h=h-body*(np.exp(-((f-.18)/.016)**2)*.022+np.exp(-((f-.50)/.016)**2)*.022); sp=np.abs((a_/6.2832*n_/2+ph*.5)%1-.5)*R*6.2832/n_*2; hole=np.hypot(sp,(f-.34)*W); h=h-body*(rg>0)/(1+np.exp(np.clip((hole-.115)*90,-60,60)))*.050+body*(rg>0)*np.exp(-((hole-.150)/.018)**2)*.012; h=h+body*np.sin(R*230+tl(40,85))*.0010-body*np.clip(tl(13,82)-1.2,0,None)*.018
    sd_=1-body; h=h+sd_*(tl(3,86)*.0050+np.sin(a_*n_*3+R*22+tl(40,87))*.0040+.008); drift=np.clip(tl(60,88)-.9,0,1); h=h*(1-drift)+drift*(.050+tl(2.4,89)*.0040+np.sin(R*34+a_*11)*.0050)
    t12=np.abs((a_/6.2832*12+.5)%1-.5)*R*.5236; h=h+np.sqrt(np.clip(1-(t12/.060)**2,0,1))*.036*((R>4.36)&(R<4.84))-np.exp(-((R-4.95)/.022)**2)*.040
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.6,np.sin(b)*.6),b,rng.uniform(2,4.4),.046,1,.24)
    K=np.asarray(C)>127
elif kind=='twin':                                           # 의존 신호 포식자: 두 성이 맞닿은 앞마당. 왼쪽은 서쪽 성의 다듬은 돌, 오른쪽은 동쪽 궁의 마름모 전돌. 사이가 갈라져 벌어졌다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; sm=.32*np.sin(q2*1.7)+.18*np.sin(q2*4.1+1)+tl(30,81)*.05; x_=q1-sm; w=x_>0
    ax,ay=q1*.85+tl(90,82)*.012,q2*1.35+tl(90,83)*.012; ax=ax+(np.floor(ay)%2)*.5; bx,by=(q1+q2)*.92,(q1-q2)*.92; gx,gy=np.where(w,bx,ax),np.where(w,by,ay); ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); X,Y=gx%1,gy%1; e=np.where(w,np.minimum(.5-np.abs(X-.5),.5-np.abs(Y-.5))/1.3,np.minimum((.5-np.abs(X-.5))/.85,(.5-np.abs(Y-.5))/1.35))+np.clip(tl(6,84),0,None)*.005; i=((ix+18)*43+iy+22+w*811)%1700
    lift=rng.uniform(0,1,1700); tx,ty=rng.normal(0,.022,(2,1700)); gone=rng.random(1700)<.07; h=lift[i]*.034+tx[i]*(X-.5)+ty[i]*(Y-.5)-np.exp(-(e/np.where(w,.020,.030))**2)*.072+tl(3,3)*np.where(w,.0012,.0030)+tl(12,4)*np.where(w,.0025,.0055)+tl(34,7)*.006
    rc=np.hypot(X-.5,Y-.5); an=np.arctan2(Y-.5,X-.5); lot=(rc-.30*(.80+.20*np.abs(np.cos(an*4)))); pat=(rng.random(1700)<.46)[i]&w; h=h+pat*(np.exp(-(lot/.020)**2)*.016-np.exp(-((rc-.11)/.018)**2)*.014+np.exp(-(rc/.06)**2)*.012-np.exp(-((np.maximum(np.abs(X-.5),np.abs(Y-.5))-.40)/.012)**2)*.012)
    chis=(rng.random(1700)<.5)[i]&~w; h=h+chis*np.sin((X*np.cos(lift[i]*6)+Y*np.sin(lift[i]*6))*150+tl(9,85))*.0016; h=h-gone[i]*(.048-.015*tl(5,12)-.012*tl(15,13)); rift=np.abs(x_); h=h-1/(1+np.exp(np.clip((rift-.085-.03*tl(12,86))*60,-60,60)))*.150-np.exp(-((rift-.14)/.05)**2)*np.clip(tl(8,87),0,None)*.030
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); y0=rng.uniform(-5,5); x0=.32*np.sin(y0*1.7)+.18*np.sin(y0*4.1+1); p0=((x0-y0)*.7071,(-x0-y0)*.7071); crack(p0,b,rng.uniform(1.6,3.4),.050,1,.24)
    K=np.asarray(C)>127
elif kind=='cobble':                                         # 코어 운반 집행자: 수레가 오래 다닌 자갈길. 바퀴 자국 두 줄이 문으로 뻗고, 두 주인의 반원이 돌에 새겨 있다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; P=rng.uniform(-9.7,9.7,(2300,2))
    for _ in range(14): d,j=cKDTree(P).query(P,k=3); v=(P-P[j[:,1]])/np.maximum(d[:,1:2],.01)*np.clip(.40-d[:,1:2],0,1)*.5+(P-P[j[:,2]])/np.maximum(d[:,2:3],.01)*np.clip(.40-d[:,2:3],0,1)*.4; P=P+v
    e,i,d=cells(P,.03,16); n=len(P); lift=rng.uniform(0,1,n); tx,ty=rng.normal(0,.05,(2,n)); dome=np.clip(1-(d/.24)**2,0,1)*np.clip(e/.09,0,1); gone=rng.random(n)<.05; h=dome**.6*(.050+.030*lift[i])*(1-gone[i])+tx[i]*(wx-P[i,0])+ty[i]*(wy-P[i,1])+tl(2.6,3)*.0022+tl(9,4)*.0032+tl(44,7)*.012; soil=np.clip(1-e/.05,0,1); h=h+soil*(tl(3,86)*.004-.012)
    for s in(-1,1):                                          # 바퀴 자국
        rt=np.abs(q1-s*.78-.10*np.sin(q2*.8+s)-tl(70,87)*.03); h=h*(1-.45*np.exp(-(rt/.16)**2))-np.exp(-(rt/.15)**2)*.034
    a_=np.arctan2(q1,q2); an=np.abs(a_)/3.1416
    for r0,w0,d0 in((3.20,.040,.050),(3.52,.026,.034)): h=h-np.exp(-((R-r0)/w0)**2)*d0
    t9=np.abs((an*9)%1-.5); t9=(.5-t9)*R*3.1416/9; h=h-np.exp(-(t9/.028)**2)*.036*((R>3.2)&(R<3.52)); mo=np.clip(tl(40,85)-.9,0,1); h=h*(1-.6*mo)+mo*(.040+tl(3.4,88)*.007)
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.7,np.sin(b)*.7),b,rng.uniform(2,4),.040,1,.40)
    K=np.asarray(C)>127
elif kind=='taiji':                                          # 악몽왕: 둘로 갈라진 둥근 문양. 두 반달이 어긋난 채 벌어지고 사이로 깊은 틈이 났다. 둘레에는 사슬 자국이 돌았다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); D=4.4; gx,gy=wx*.95+tl(80,81)*.010,wy*.95+tl(80,82)*.010; ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); X,Y=gx%1,gy%1; e=np.minimum(.5-np.abs(X-.5),.5-np.abs(Y-.5))/.95+np.clip(tl(6,83),0,None)*.005; i=((ix+12)*31+iy+14)%800; lift=rng.uniform(0,1,800); tx,ty=rng.normal(0,.022,(2,800)); tile=lift[i]*.036+tx[i]*(X-.5)+ty[i]*(Y-.5)-np.exp(-(e/.026)**2)*.070+tl(3,3)*.0022+tl(12,4)*.0045
    c1,c2=np.hypot(q1,q2-D/2),np.hypot(q1,q2+D/2); sd=np.where(q2>0,D/2-c1,c2-D/2); W=sd>0; disc=1/(1+np.exp(np.clip((R-D)*46,-60,60))); gap=.30+.05*tl(14,84); lip=1/(1+np.exp(np.clip((np.abs(sd)-gap)*46,-60,60))); wave=np.where(W,np.sin((q2+.22*np.sin(q1*2.6))*15),np.sin(np.hypot((q1*1.9)%1-.5,(q2*1.9)%1-.5)*26)); f=.030+wave*.0055+np.where(W,.010,0)+tl(3,3)*.0016+tl(16,4)*.0045
    for c_,s in((c1,1),(c2,-1)): f=f-np.exp(-((c_-.36)/.030)**2)*.034-np.exp(-((c_-.50)/.018)**2)*.020+np.clip(1-(c_/.32)**2,0,1)*.020
    f=f*(1-lip)-lip*.130+np.exp(-((np.abs(sd)-gap-.07)/.030)**2)*.018*(1-lip); h=tile*(1-disc)+f*disc
    for r0,w0,d0 in((D,.050,.062),(D+.30,.026,.034)): h=h-np.exp(-((R-r0)/w0)**2)*d0
    lk=(a_*(D+.72)/.30)%1; rl=np.hypot((lk-.5)*.30/1.35,(R-D-.72)/1.0); h=h-np.exp(-((rl-.072)/.020)**2)*.026*(rng.random(40)[(np.floor((a_+3.1416)/6.2832*40).astype(int))%40]>.22)
    for k in range(9): b=k/9*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*rng.uniform(1,3),np.sin(b)*rng.uniform(1,3)),b,rng.uniform(2,4.6),.052,1,.24)
    K=(np.asarray(C)>127)&(lip*disc<.5)
else:                                                        # 무너진 성: 지역의 타일과 같은 방향으로 놓인 어긋난 돌판, 깨진 모서리, 틈으로 흐르는 핏물길
    a=0.; u,v=wx*np.cos(a)+wy*np.sin(a),-wx*np.sin(a)+wy*np.cos(a); u=u+tl(26,81)*.020+tl(90,83)*.05; v=v+tl(26,82)*.020+tl(90,84)*.05; rows=np.cumsum(rng.uniform(.82,1.22,30))-14.5; row=np.clip(np.searchsorted(rows,v)-1,0,28); e=np.minimum(v-rows[row],rows[row+1]-v); i=np.zeros((N,N),np.int32); P=[]
    for k in range(29):                                      # 줄마다 길이가 다른 돌판
        X=np.cumsum(rng.uniform(1.05,2.1,26))-19-rng.uniform(0,1.5); m=row==k; q=np.clip(np.searchsorted(X,u[m])-1,0,24); e[m]=np.minimum(e[m],np.minimum(u[m]-X[q],X[q+1]-u[m])); i[m]=k*25+q; P+=[((X[t]+X[t+1])/2,(rows[k]+rows[k+1])/2) for t in range(25)]
    P=np.array(P); n=len(P); e=np.clip(e,0,None)+np.clip(tl(5,55),0,None)*.006
    lift=rng.uniform(0,1,n)**2; gone=rng.random(n)<.10; tx,ty=rng.normal(0,.030,(2,n)); tilt=tx[i]*(u-P[i,0])+ty[i]*(v-P[i,1]); chip=np.clip(tl(11,9)-.9,0,None)*np.exp(-e/.12)
    h=lift[i]*.050+tilt-np.clip(1-e/.055,0,1)*.075-chip*.05+tl(3,3)*.0026+tl(12,4)*.005+tl(40,7)*.008-gone[i]*(.055-.020*tl(6,12)-.014*tl(16,13)); 
    for k in range(10): b=k/10*6.283+rng.uniform(-.2,.2); crack((np.cos(b)*rng.uniform(.6,1.6),np.sin(b)*rng.uniform(.6,1.6)),b,rng.uniform(3.4,6.2),.066,1,.20)
    K=np.asarray(C)>127
dg=edt(~G)/px if G.any() else np.full((N,N),9.); ig=edt(G)/px; dk=edt(~K)/px if K.any() else np.full((N,N),9.); ik=edt(K)/px
if K.any(): h=h-np.clip(ik/.03,0,1)*.05+np.exp(-dk/.07)*.014*(1+.5*tl(9,6))
if G.any(): h=h+np.clip(ig/.02,0,1)*.012
h=gf(h,1.1); ny,nx=np.gradient(h,1/px); down=lambda f:f.reshape(1024,2,1024,2).mean((1,3)); q=lambda v:np.clip(v*.5+.5,0,1)
out=np.dstack([down(q(np.tanh(nx*.62))),down(q(np.tanh(ny*.62))),down(np.where(G,1,np.clip(1-dg/.5,0,1)*.80)),.2+.8*down(np.where(K,1,np.clip(1-dk/.5,0,1)*.80))])
im=Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8),'RGBA'); f='../../runtime-text/assets/r3770/%s.webp'%kind; im.save(f,quality=80,method=6,alpha_quality=80,exact=True); print(kind,os.path.getsize(f))
o=np.asarray(im).astype(float)/255; sh=.42+((o[...,0]-.5)*-.6+(o[...,1]-.5)*-.75)*-2.2; pv=np.dstack([sh*.5,sh*.55,sh*.65]); pv*=1-np.clip((o[...,2:3]-.86)/.1,0,1)*.7; pv*=1-np.clip((o[...,3:4]-.88)/.1,0,1)*.8
Image.fromarray((np.clip(pv,0,1)*255).astype(np.uint8)).save('/tmp/r3770/%s_floor.png'%kind)
