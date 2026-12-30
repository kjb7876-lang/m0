# 보스 무대의 바닥 결: python ground.py rock|mire|slab|ember|abyss|ward|grace|street|visage|sea|heap|lens|gut|stage. 값의 뜻은 floor.py 와 같다(rg 기울기, b 홈까지의 가까움, a 금까지의 가까움). 밝기나 빛깔은 담지 않고 게임의 빛이 정한다
import numpy as np, os, sys
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt, map_coordinates as mc
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw
kind=sys.argv[1]; N=2048; U=18.; px=N/U; rng=np.random.default_rng({'rock':21,'mire':33,'slab':47,'ember':59,'abyss':71,'ward':83,'grace':97,'street':109,'visage':127,'sea':139,'heap':151,'lens':163,'gut':179,'stage':191}[kind])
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
