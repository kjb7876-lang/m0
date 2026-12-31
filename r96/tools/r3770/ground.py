# 보스 무대의 바닥 결: python ground.py rock|mire|slab|ember|abyss|ward|grace|street|visage|sea|heap|lens|gut|stage|vault|snow|char|signal|ice|mud|iron|strip|fan|tape|ringstone|root|wall|maru|sand|hour|relay|ringwood|forge|nerve|epitaph|vortex|marble|cog|twin|cobble|taiji|asphalt|carpet|jangpan|roof|webskin|tank|skies|warmap|order|sixfold|quilt|nightile|mat|onyx|wetcrete|setts|halves|archive|banquet|feast|folded|gilt|railway|blueprint|lastpage|breach. 값의 뜻은 floor.py 와 같다(rg 기울기, b 홈까지의 가까움, a 금까지의 가까움). 밝기나 빛깔은 담지 않고 게임의 빛이 정한다
import numpy as np, os, sys
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt, map_coordinates as mc
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw
kind=sys.argv[1]; N=2048; U=18.; px=N/U; rng=np.random.default_rng({'rock':21,'mire':33,'slab':47,'ember':59,'abyss':71,'ward':83,'grace':97,'street':109,'visage':127,'sea':139,'heap':151,'lens':163,'gut':179,'stage':191,'vault':211,'snow':223,'char':239,'signal':251,'ice':269,'mud':281,'iron':293,'strip':307,'fan':317,'tape':331,'ringstone':347,'root':359,'wall':373,'maru':389,'sand':401,'hour':409,'relay':419,'ringwood':431,'forge':443,'nerve':457,'epitaph':587,'vortex':601,'marble':617,'cog':631,'twin':647,'cobble':661,'taiji':677,'asphalt':691,'carpet':709,'jangpan':727,'roof':739,'webskin':751,'tank':769,'skies':787,'warmap':809,'order':827,'sixfold':839,'quilt':853,'nightile':863,'mat':877,'onyx':887,'wetcrete':907,'setts':919,'halves':929,'archive':941,'banquet':953,'feast':967,'folded':977,'gilt':991,'railway':1009,'blueprint':1019,'lastpage':1031,'breach':1049}[kind])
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
elif kind=='asphalt':                                        # 역주행 목격자: 비 그친 횡단보도. 굵은 골재가 드러난 아스팔트에 두껍게 덧칠한 흰 줄, 타이어가 밀린 두 줄, 움푹 팬 웅덩이
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; P=rng.uniform(-9.7,9.7,(9000,2)); e,i,d=cells(P,.02,14); lift=rng.uniform(0,1,9000); agg=np.clip(1-(d/.10)**2,0,1)*(lift[i]>.35)*(.010+.012*lift[i]); h=agg+tl(2.2,3)*.0024+tl(9,4)*.0030+tl(60,7)*.010
    st=np.abs((q1*.62)%1-.5)+tl(14,81)*.006; band=1/(1+np.exp(np.clip((np.abs(q2+.2)-2.46+tl(12,82)*.03)*60,-60,60))); paint=band/(1+np.exp(np.clip((st-.258)*90,-60,60))); worn=np.clip(tl(11,83)*.7+tl(34,84)*.7-1.25,0,1); paint=paint*(1-np.clip(worn*4,0,1)); h=h*(1-.75*paint)+paint*(.048+tl(5,85)*.0018)
    ln=np.exp(-((np.abs(q2+.2)-3.05)/.055)**4)*(1-np.clip(worn*2,0,1)); h=h*(1-.5*ln)+ln*.024
    for s_ in(-1,1):                                          # 타이어가 밀린 자국: 결이 가로로 뭉갰다
        rt=np.abs(q2-q1*.24+.2-s_*.46-.05*np.sin(q1*1.3+s_)); m=np.exp(-(rt/.15)**4)*(q1>-3.6); h=h*(1-.55*m)-m*(.012+.004*np.sin(q1*34+tl(20,86)*1.4)); h=h+np.exp(-((rt-.185)/.022)**2)*(q1>-3.6)*.010
    pd=np.clip((tl(75,87)+.35*tl(26,88)-1.35)/.35,0,1); pd=pd*pd*(3-2*pd); h=h*(1-.94*pd)-pd*.020
    for k in range(9): b=k/9*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*rng.uniform(.6,2.4),np.sin(b)*rng.uniform(.6,2.4)),b,rng.uniform(2.6,5.4),.050,1,.42)
    K=(np.asarray(C)>127)&(pd<.4)
elif kind=='carpet':                                         # 야간 감사관: 불탄 호텔 로비의 융단. 마름모 무늬가 도드라지고, 그을려 말린 자리마다 밑의 돌바닥이 드러난다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; gx,gy=(q1+q2)*.72,(q1-q2)*.72; X,Y=gx%1-.5,gy%1-.5; em=np.maximum(np.abs(X),np.abs(Y)); lo=np.abs(X)+np.abs(Y); an=np.arctan2(Y,X); rc=np.hypot(X,Y)
    pile=np.sin((wx+wy)*92+tl(9,81)*.9)*np.sin((wx-wy)*92+tl(9,82)*.9)*.0030+tl(2.2,3)*.0026+tl(7,4)*.0030; h=.030+pile+np.exp(-((em-.38)/.020)**2)*.020-np.exp(-((em-.465)/.022)**2)*.016+np.exp(-((lo-.27-.035*np.cos(an*4))/.024)**2)*.017+np.clip(1-(rc/.075)**2,0,1)*.018
    fold=tl(95,83)*.6+tl(50,84)*.4; h=h+np.exp(-((fold-.75)/.10)**2)*.044+np.exp(-((fold+.9)/.09)**2)*.034
    bn=tl(60,85)*.8+tl(20,86)*.42+(R-3.6)*.11; hole=1/(1+np.exp(np.clip((1.02-bn)*20,-60,60))); lip=np.exp(-((bn-.93)/.075)**2)
    tx_,ty_=wx*.9,wy*.9; e=np.minimum(.5-np.abs(tx_%1-.5),.5-np.abs(ty_%1-.5))/.9; i=((np.floor(tx_).astype(int)+11)*29+np.floor(ty_).astype(int)+12)%800; lift=rng.uniform(0,1,800); stone=-.030+lift[i]*.020-np.exp(-(e/.024)**2)*.050+tl(3,8)*.0034+tl(14,9)*.006
    h=h*(1-hole)+stone*hole+lip*(.034+.010*tl(6,87)); 
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.8,np.sin(b)*.8),b,rng.uniform(2.4,4.8),.052,1,.30)
    K=np.asarray(C)>127
elif kind=='jangpan':                                        # 진술 봉쇄 인과핵: 오래된 장판. 장마다 들뜨고 겹친 이음매, 눌러쓴 글줄 자국, 군데군데 그 위를 덮은 넓은 줄
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; gx,gy=q1*.42+tl(90,81)*.006,q2*.42+tl(90,82)*.006; ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); X,Y=gx%1,gy%1; e=np.minimum(.5-np.abs(X-.5),.5-np.abs(Y-.5))/.42; i=((ix+7)*17+iy+8)%300; lift=rng.uniform(0,1,300); tx,ty=rng.normal(0,.030,(2,300)); cor=np.clip((np.abs(X-.5)+np.abs(Y-.5)-.70)/.30,0,1)**2*(lift[i]>.45)
    h=lift[i]*.026+tx[i]*(X-.5)+ty[i]*(Y-.5)-np.exp(-(e/.020)**2)*.060+np.exp(-((e-.07)/.030)**2)*.012+cor*.060+tl(55,7)*.0080+tl(24,6)*.0040+tl(2.2,3)*.0008; bub=np.clip(tl(17,83)-1.15,0,None); h=h+np.sqrt(bub)*.020
    v=q2*1.55; ro=np.floor(v).astype(int); fv=v%1-.5; L=3.9+1.1*rng.random(64)[(ro+32)%64]; x=q1*6.2+rng.uniform(0,5,64)[(ro+32)%64]; ci=np.floor(x).astype(int); cu=x%1; gl=rng.integers(0,64,4096)[(ci*7+ro*131)%4096]; on=(np.abs(q1)<L)&(rng.random(4096)[(ci*3+ro*57)%4096]>.22); st=np.zeros((N,N),np.float32); yl=np.clip(fv/.44+.5,-1,2)
    for b,(p,c0,w,a0,a1) in enumerate([('h',.16,.050,.16,.82),('h',.50,.050,.16,.82),('h',.84,.050,.16,.82),('v',.24,.060,.12,.88),('v',.50,.060,.05,.95),('v',.76,.060,.12,.88)]):
        m=(gl>>b)&1; k_=(yl if p=='h' else cu); o_=(cu if p=='h' else yl); st=np.maximum(st,m*np.exp(-((k_-c0)/w)**2)*(o_>a0)*(o_<a1))
    bar=(rng.random(64)[(ro+32)%64]<.34); ex=bar/(1+np.exp(np.clip((np.abs(fv+tl(26,84)*.02)-.36)*60,-60,60)))/(1+np.exp(np.clip((np.abs(q1)-L-.1)*40,-60,60))); h=h-st*on*.022*(1-ex); h=h*(1-.4*ex)+ex*(.032+np.sin(fv*70+tl(40,85)*2)*.0030+tl(3,86)*.0010)
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.7,np.sin(b)*.7),b,rng.uniform(2.2,4.4),.044,1,.30)
    K=np.asarray(C)>127
elif kind=='roof':                                           # 파란불 집행체: 초록 방수칠이 부풀고 벗겨진 옥상. 칠 밑의 시멘트가 드러나고 배수 홈이 둥글게 돈다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; gx,gy=(q1+q2)*.3,(q1-q2)*.3; X,Y=gx%1,gy%1; e=np.minimum(.5-np.abs(X-.5),.5-np.abs(Y-.5))/.3; coat=.030+tl(30,7)*.0050+tl(90,6)*.008+tl(6,5)*.0016+tl(2.4,3)*.0010; bub=np.clip(tl(22,81)-.75,0,None); coat=coat+np.sqrt(bub)*.030; roll=np.sin(q1*21+tl(60,82)*1.6)*.0014; coat=coat+roll
    pe=tl(44,83)*.75+tl(15,84)*.45+tl(5,85)*.12; bare=1/(1+np.exp(np.clip((.92-pe)*34,-60,60))); lip=np.exp(-((pe-.85)/.055)**2); P=rng.uniform(-9.7,9.7,(5200,2)); e2,i2,d2=cells(P,.02,14); lf=rng.uniform(0,1,5200); cem=-.006+np.clip(1-(d2/.09)**2,0,1)*(lf[i2]>.5)*.012+tl(3,8)*.0040+tl(12,9)*.0050; h=coat*(1-bare)+cem*bare+lip*(.020+.008*tl(5,86))
    h=h-np.exp(-(e/.034)**2)*.055+np.exp(-((e-.085)/.028)**2)*.012; ar=np.arctan2(q1,q2)
    for r0,w0,d0 in((2.45,.070,.060),(2.62,.020,-.012),(2.28,.020,-.012)): h=h-np.exp(-((R-r0)/w0)**2)*d0
    for k in range(3):                                       # 배수구 뚜껑
        c0=k*2.094+.52; m1,m2=np.sin(c0)*2.45,np.cos(c0)*2.45; r=np.hypot(q1-m1,q2-m2); w=1/(1+np.exp(np.clip((r-.36)*60,-60,60))); h=h*(1-w)+w*(.020-(np.abs(((q1-m1)*7)%1-.5)<.22)*.046*(r<.29)); h=h+np.exp(-((r-.37)/.030)**2)*.022
    for k in range(9): b=k/9*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*rng.uniform(.6,1.8),np.sin(b)*rng.uniform(.6,1.8)),b,rng.uniform(2.8,5.6),.052,1,.30)
    K=np.asarray(C)>127
elif kind=='webskin':                                        # 묶인 몽세: 무두질한 살가죽처럼 주름진 바닥에 굵은 거미줄이 눌어붙었다. 줄이 만나는 자리마다 옹이가 맺혔다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); f1=tl(38,81)*.8+tl(16,82)*.4; f2=tl(30,83); h=tl(80,7)*.012-np.exp(-(np.abs(np.sin(f1*3.2))/.16)**2)*.016-np.exp(-(np.abs(np.sin(f2*2.4+1))/.13)**2)*.012+tl(2.4,3)*.0022+tl(5,4)*.0030; P=rng.uniform(-9.7,9.7,(7000,2)); e,i,d=cells(P,.02,12); h=h-np.exp(-(e/.014)**2)*.007
    nw=11; s_=(a_/6.2832*nw)%1; k_=np.minimum(s_,1-s_)*6.2832/nw*R; sag=R+.3*(.5-np.abs(s_-.5))*(1+.3*R)+tl(30,84)*.02; rr=np.abs((sag*.82)%1-.5)/.82; r_=np.abs(.61-rr); ri=np.floor(sag*.82).astype(int); si=np.floor((a_/6.2832*nw)%nw).astype(int); torn=(rng.random(400)<.16)[(ri*11+si)%400]
    tw=np.sin(R*26+tl(20,85)); web=np.sqrt(np.clip(1-(k_/.052)**2,0,1))*(.040+.006*tw); wr=np.sqrt(np.clip(1-(r_/.044)**2,0,1))*(.032+.005*np.sin(a_*nw*22))*(~torn); knot=np.clip(1-(np.hypot(k_,r_)/.115)**2,0,1)**.6*.048; w=np.maximum(np.maximum(web,wr),knot)*(R>.35); h=h*(1-np.clip(w/.03,0,1)*.5)+w-np.exp(-((np.minimum(k_,r_+9*torn)-.075)/.030)**2)*.008
    for k in range(7): b=k/7*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.7,np.sin(b)*.7),b,rng.uniform(2.2,4.4),.050,1,.44)
    K=(np.asarray(C)>127)&(w<.012)
elif kind=='tank':                                           # 배양액: 물때 낀 실험실 타일. 배수 구멍이 줄지어 있고, 밑에서 자란 핏줄이 타일을 들어 올리며 기어 나왔다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; gx,gy=q1*.55+tl(90,81)*.004,q2*.55+tl(90,82)*.004; ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); X,Y=gx%1,gy%1; e=np.minimum(.5-np.abs(X-.5),.5-np.abs(Y-.5))/.55; i=((ix+9)*21+iy+10)%440; lift=rng.uniform(0,1,440); tx,ty=rng.normal(0,.018,(2,440)); gone=rng.random(440)<.07; dr=(rng.random(440)<.22)[i]
    h=lift[i]*.022+tx[i]*(X-.5)+ty[i]*(Y-.5)-np.exp(-(e/.026)**2)*.064+np.exp(-((e-.06)/.022)**2)*.008+tl(3,3)*.0012+tl(26,6)*.0028; hx,hy=(X*8)%1-.5,(Y*8)%1-.5; pr=np.hypot(hx,hy)/(8*.55); h=h-dr*(np.abs(X-.5)<.31)*(np.abs(Y-.5)<.31)/(1+np.exp(np.clip((pr-.066)*150,-60,60)))*.040; h=h-gone[i]*(.044-.016*tl(5,12)-.010*tl(15,13))
    V=Image.new('L',(N,N),0); dv=ImageDraw.Draw(V); wv=Image.new('F',(N,N),0); dw=ImageDraw.Draw(wv)
    def vein(p,a,L,w,dep=0):
        n=int(L/.10); 
        for t in range(n):
            a+=rng.normal(0,.20); q=(p[0]+np.cos(a)*.10,p[1]+np.sin(a)*.10); w1=w*(1-.75*t/n); dv.line([I(p),I(q)],fill=255,width=max(1,int(w1*px*.4))); dw.line([I(p),I(q)],fill=float(w1),width=max(3,int(w1*px*3))); p=q
            if dep<3 and rng.random()<.085: vein(p,a+rng.choice([-1,1])*rng.uniform(.5,1.1),L*(1-t/n)*.7,w1*.62,dep+1)
    for k in range(7): b=k/7*6.283+rng.uniform(-.3,.3); r0=rng.uniform(4.5,7.5); vein((np.cos(b)*r0,np.sin(b)*r0),b+3.1416+rng.uniform(-.5,.5),rng.uniform(4,6.6),.125)
    dd=edt(np.asarray(V)<128)/px; ww=np.maximum(np.asarray(wv),.02); ww=gf(ww,3); m=np.sqrt(np.clip(1-(dd/np.maximum(ww*.8,.012))**2,0,1)); h=h*(1-.7*(m>0))+m*(ww*.62)+np.exp(-(dd/.16)**2)*.012
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.7,np.sin(b)*.7),b,rng.uniform(2,4.2),.044,1,.26)
    K=(np.asarray(C)>127)&(m<=0)
elif kind=='skies':                                          # 두 하늘: 왼쪽은 볕에 바랜 다듬은 돌, 오른쪽은 눈이 쌓여 뭉개진 돌. 맞지 않는 이음새가 들쭉날쭉 벌어지고 쇠 꺾쇠로 억지로 물려 두었다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; y1=q2[:,0] if False else q2; j=.42*np.sin(y1*1.9)+.20*np.sin(y1*4.7+1.3)+.08*np.sin(y1*11); sd=q1-j; left=sd<0; gx=q1*.62+tl(90,82)*.010; gy=q2*.62+.31*left+tl(90,83)*.010; iy=np.floor(gy).astype(int); gx=gx+.5*(iy%2); ix=np.floor(gx).astype(int); X,Y=gx%1,gy%1; e=np.minimum(.5-np.abs(X-.5),.5-np.abs(Y-.5))/.62+np.clip(tl(6,84),0,None)*.006; i=((ix+12)*27+iy+13+left*701)%1400; lift=rng.uniform(0,1,1400); tx,ty=rng.normal(0,.026,(2,1400))
    h=lift[i]*.040+tx[i]*(X-.5)+ty[i]*(Y-.5)-np.exp(-(e/.032)**2)*.076+tl(3,3)*.0026+tl(12,4)*.0050+tl(40,7)*.007; ch=left&(rng.random(1400)<.7)[i]; h=h+ch*np.sin((X*np.cos(lift[i]*6)+Y*np.sin(lift[i]*6))*120+tl(9,85))*.0022-ch*np.exp(-((e-.10)/.014)**2)*.010
    sn=np.clip((tl(62,86)*.9+tl(24,87)*.35+.15)/.7,0,1); sn=sn*sn*(3-2*sn)*(~left); h=h*(1-.90*sn)+sn*(.058+tl(50,88)*.010+np.sin(q1*9+q2*5+tl(50,89)*1.6)*.0022)
    gap=np.abs(sd); h=h-1/(1+np.exp(np.clip((gap-.075-.03*tl(10,90))*60,-60,60)))*.150-np.exp(-((gap-.13)/.05)**2)*np.clip(tl(8,91),0,None)*.026
    for c0 in np.arange(-7.2,7.3,1.6):                        # 꺾쇠
        c1=.42*np.sin(c0*1.9)+.20*np.sin(c0*4.7+1.3); u,v=q1-c1,q2-c0; b=rng.uniform(-.25,.25); u,v=u*np.cos(b)+v*np.sin(b),-u*np.sin(b)+v*np.cos(b); w=1/(1+np.exp(np.clip((np.maximum(np.abs(u)-.42,np.abs(v)-.055)*90),-60,60))); h=h*(1-w)+w*.062; r=np.hypot(np.abs(u)-.33,v); h=h+np.sqrt(np.clip(1-(r/.062)**2,0,1))*.024
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*rng.uniform(.6,2),np.sin(b)*rng.uniform(.6,2)),b,rng.uniform(2,4.4),.050,1,.26)
    K=(np.asarray(C)>127)&(sn<.4)&(gap>.12)
elif kind=='warmap':                                         # 두 가지 목표: 작전도를 새긴 강철판. 모눈과 굵은 구획선, 꺾여 달리는 회로 홈과 납땜 자리, 구획 모서리의 볼트
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; f=lambda v,s_: (.5-np.abs((v*s_)%1-.5))/s_; g_=np.minimum(f(q1,.8),f(q2,.8)); G_=np.minimum(f(q1,.2),f(q2,.2)); i=((np.floor(q1*.2).astype(int)+5)*11+np.floor(q2*.2).astype(int)+5)%130; lift=rng.uniform(0,1,130); br=np.sin(q1*260+tl(40,81)*2)*.0007; h=.020+lift[i]*.016+br+tl(60,7)*.0030+tl(2.2,3)*.0008-np.exp(-(g_/.012)**2)*.014-np.exp(-(G_/.030)**2)*.070+np.exp(-((G_-.075)/.030)**2)*.010
    T=Image.new('L',(N,N),0); dt_=ImageDraw.Draw(T); S2=Image.new('L',(N,N),0); ds=ImageDraw.Draw(S2); un=lambda a,b:((a-b)*.7071,(-a-b)*.7071)
    for _ in range(120):                                     # 회로 홈: 45도로만 꺾인다
        p=np.round(rng.uniform(-9,9,2)/.3125)*.3125; b=rng.integers(0,8); pts=[p]
        for t in range(int(rng.integers(3,7))): L=rng.integers(2,8)*.3125; p=p+np.array([np.cos(b*.7854),np.sin(b*.7854)])*L; pts.append(p); b=b+rng.choice([-1,1])
        dt_.line([I(un(*v)) for v in pts],fill=255,width=max(2,int(.034*px)),joint='curve')
        for v in(pts[0],pts[-1]): c0=I(un(*v)); r=.085*px; ds.ellipse([c0[0]-r,c0[1]-r,c0[0]+r,c0[1]+r],fill=255)
    td=edt(np.asarray(T)<128)/px; sd=edt(np.asarray(S2)>127)/px; so=edt(np.asarray(S2)<128)/px; h=h-np.exp(-(td/.022)**2)*.034+np.exp(-((td-.050)/.018)**2)*.008; sol=np.asarray(S2)>127; h=np.where(sol,.040+np.sqrt(np.clip(1-(1-sd/.085)**2,0,1))*.028,h)-np.exp(-(so/.02)**2)*(~sol)*.020
    bx,by=np.abs((q1*.2)%1-.5)-.45,np.abs((q2*.2)%1-.5)-.45; r=np.hypot(bx,by)/.2; h=np.where(r<.13,.044+np.sqrt(np.clip(1-(r/.15)**2,0,1))*.034-np.exp(-(((bx+by)/.2)/.018)**2)*(r<.10)*.030,h)-np.exp(-((r-.145)/.014)**2)*.024
    sc=np.clip(tl(5,88)*np.clip(tl(60,89)-.4,0,None),0,None); h=h-sc*.007; rust=np.clip(tl(46,86)*.8+tl(12,87)*.4-1.05,0,1); h=h*(1-.7*rust)+rust*(.012+tl(3,8)*.010)
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.7,np.sin(b)*.7),b,rng.uniform(2,4),.044,1,.22)
    K=np.asarray(C)>127
elif kind=='order':                                          # 수확실: 검은 대리석에 박은 세 겹의 고리. 고리마다 조각 수가 다르고, 사이 판돌은 고리를 따라 휘었다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); f0=tl(70,83)+tl(28,84)*.5+tl(11,85)*.18; f1=tl(56,86)+tl(20,87)*.45; W=.675; rg=np.floor((R-.35)/W).astype(int); fr=((R-.35)/W)%1; nb=np.clip(np.round(6.2832*(np.clip(rg,0,30)+.5)*W/1.5),4,60); bk=(a_/6.2832*nb+rng.uniform(0,1,40)[np.clip(rg,0,30)])%nb; bi=np.floor(bk).astype(int); bf=bk%1; e=np.minimum((.5-np.abs(fr-.5))*W,(.5-np.abs(bf-.5))*6.2832*R/nb); i=((rg+2)*67+bi)%1500; lift=rng.uniform(0,1,1500); tx=rng.normal(0,.016,1500)
    h=lift[i]*.020+tx[i]*(bf-.5)-np.exp(-(e/.017)**2)*.054-np.exp(-(np.abs(f0+(i%5)*.5-1)/.022)**2)*.010-np.exp(-(np.abs(f1-(i%3)*.6+.6)/.018)**2)*.007+tl(44,7)*.0034+tl(2.2,3)*.0006
    for k in range(3):
        r0=1.7+1.35*k; m=1/(1+np.exp(np.clip((np.abs(R-r0)-.235)*70,-60,60))); n_=(5+2*k)*2; cc=np.abs((a_/6.2832*n_)%1-.5); seg=1/(1+np.exp(np.clip((cc-.43)*60*1.6,-60,60))); h=h*(1-m)+m*(.012+.036*seg+tl(9,88+k)*.0016)
        h=h-np.exp(-((np.abs(R-r0)-.27)/.022)**2)*.040+m*seg*np.exp(-((np.abs(R-r0)-.12)/.014)**2)*-.016; b=np.abs(((a_/6.2832*n_)+.5)%1-.5)*6.2832*R/n_; pr=np.hypot(b,R-r0); h=h+np.sqrt(np.clip(1-(pr/.085)**2,0,1))*.034
    chip=np.clip(tl(9,9)-1.25,0,None)*np.exp(-e/.08); h=h-chip*.05
    for k in range(7): b=k/7*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.6,np.sin(b)*.6),b,rng.uniform(2.4,5),.044,1,.26)
    K=np.asarray(C)>127
elif kind=='sixfold':                                        # 하나의 뜻: 여섯 갈래로 갈라져 한가운데로 빨려 든 돌바닥. 갈래마다 골이 깊고, 조각난 돌이 바깥에서 안쪽으로 비스듬히 들렸다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); P=rng.uniform(-9.6,9.6,(560,2)); e,i,d=cells(P,.10,40); lift=rng.uniform(0,1,560); pr=np.hypot(P[:,0],P[:,1])+1e-3; tilt=rng.uniform(.020,.075,560)*np.clip(1.3-pr/7,.25,1); gone=rng.random(560)<.06
    h=lift[i]*.050+tilt[i]*((wx-P[i,0])*P[i,0]+(wy-P[i,1])*P[i,1])/pr[i]-np.exp(-(e/.036)**2)*.085+tl(3,3)*.0032+tl(12,4)*.0070+tl(40,7)*.008-gone[i]*(.050-.016*tl(5,12)-.012*tl(15,13)); s_=np.abs((a_*6/6.2832)%1-.5)*6.2832/6*R; m=1/(1+np.exp(np.clip((R-4.75)*9,-60,60)))/(1+np.exp(np.clip((1.35-R)*9,-60,60))); wd=.085+.035*tl(26,81)*.5+.020*np.sin(R*5)
    h=h-m*np.exp(-(s_/np.maximum(wd,.03))**2)*.115+m*np.exp(-((s_-.17)/.045)**2)*.022*(1+.4*tl(9,82)); 
    for r0,w0,d0 in((1.60,.060,.085),(4.40,.055,.072),(1.76,.030,-.018),(4.56,.030,-.016)): h=h-np.exp(-((R-r0)/w0)**2)*d0
    core=1/(1+np.exp(np.clip((R-1.5)*14,-60,60))); h=h*(1-.7*core)+core*(np.sin(R*30+a_*3+tl(30,84)*.8)*.0050-.010)
    for k in range(12): b=(k+.5)/12*6.283+rng.uniform(-.12,.12); r0=rng.uniform(1.7,2.6); crack((np.cos(b)*r0,np.sin(b)*r0),b,rng.uniform(2.6,5.4),.062,1,.22)
    K=np.asarray(C)>127
elif kind=='quilt':                                          # 봉합부인: 오래 쓴 식탁보. 씨실과 날실이 도드라지고, 실이 당기는 쪽으로 주름이 가운데에 모인다. 둘레는 물결로 박음질했다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); w1,w2=q1+tl(44,81)*.018,q2+tl(44,82)*.018; over=np.sign(np.sin(w1*23)*np.sin(w2*23)); h=(np.abs(np.sin(w1*23))*(over>0)+np.abs(np.sin(w2*23))*(over<0))*.0075+tl(3,3)*.0010+tl(26,6)*.0035+tl(70,7)*.010
    for k in range(15):                                      # 가운데로 모이는 주름
        b=k/15*6.283+rng.uniform(-.16,.16); bend=rng.uniform(-.35,.35); dd=((a_-b-bend*np.log(np.maximum(R,.4)/3)+3.1416)%6.2832-3.1416)*R; r0,r1=rng.uniform(.5,1.4),rng.uniform(4.4,8.6); w0=rng.uniform(.10,.20)*(.45+R*.16); amp=1/(1+np.exp(np.clip((r0-R)*7,-60,60)))/(1+np.exp(np.clip((R-r1)*2.2,-60,60))); h=h+amp*(np.exp(-(dd/w0)**2)*.075-np.exp(-((dd-w0*1.7)/(w0*.7))**2)*.030)
    hem=R-2.5-.13*np.abs(np.sin(a_*12)); h=h+np.exp(-(hem/.075)**2)*.022
    for o in(-.085,.085): st=np.abs((a_*R/.17)%1-.5); h=h+np.exp(-((hem-o)/.020)**2)*(st<.32)*.022-np.exp(-((hem-o)/.020)**2)*np.exp(-((st-.41)/.05)**2)*.024
    for k in range(7):                                       # 덧댄 자리: 네 변을 따라 땀이 돈다
        b=(k+.5)/7*6.283+rng.uniform(-.2,.2); r0=rng.uniform(3.7,6.4); t=rng.uniform(0,3.14); u,v=wx-np.cos(b)*r0,wy-np.sin(b)*r0; u,v=u*np.cos(t)+v*np.sin(t),-u*np.sin(t)+v*np.cos(t); A,B=rng.uniform(.42,.72,2); u,v=u+tl(30,90+k)*.02,v+tl(30,100+k)*.02; e=np.maximum(np.abs(u)-A,np.abs(v)-B); m=1/(1+np.exp(np.clip(e*70,-60,60))); h=h+m*.026-np.exp(-((e-.02)/.022)**2)*.020; al=np.where(np.abs(u)-A>np.abs(v)-B,v,u); s_=np.abs((al/.16)%1-.5); h=h+(s_<.13)*np.exp(-((e+.01)/.055)**2)*.024
    for k in range(4): b=k/4*6.283+rng.uniform(-.5,.5); r0=rng.uniform(2.9,4.6); crack((np.cos(b)*r0,np.sin(b)*r0),b+rng.uniform(-1.4,1.4),rng.uniform(.9,1.8),.050,2,.16)
    K=np.asarray(C)>127
elif kind=='nightile':                                       # 순찰자: 밤의 학교 복도. 모서리가 닳은 인조석 타일. 몇 장은 깨져 나갔고 수레가 지난 자리만 패었다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; gx,gy=q1*.72,q2*.72; ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); X,Y=gx%1,gy%1; e=np.minimum(.5-np.abs(X-.5),.5-np.abs(Y-.5))/.72+np.clip(tl(6,83),0,None)*.004; i=((ix+12)*27+iy+13)%700; lift=rng.uniform(0,1,700); tx,ty=rng.normal(0,.020,(2,700)); gone=rng.random(700)<.08; h=lift[i]*.030+tx[i]*(X-.5)+ty[i]*(Y-.5)-np.exp(-(e/.022)**2)*.062-np.exp(-(e/.07)**2)*.010+tl(26,6)*.0030+tl(60,7)*.006
    P=rng.uniform(-9.4,9.4,(15000,2)); d,_=cKDTree(P).query(np.stack([wx.ravel(),wy.ravel()],1),workers=-1); d=d.reshape(N,N); h=h-np.exp(-(d/.026)**2)*.0060; bw=np.clip(tl(80,84)-.3,0,1); h=h*(1-.35*bw)
    h=h-gone[i]*(.050-.016*tl(5,12)-.012*tl(15,13)-np.abs(np.sin(X*38))*.010)
    for s in(-1,1): rt=np.abs(q1-s*.62-.05*np.sin(q2*1.1+s)); h=h-np.exp(-(rt/.055)**2)*(.014+.008*np.clip(tl(14,86+s),0,None))
    for k in range(9): b=k/9*6.283+rng.uniform(-.3,.3); r0=rng.uniform(.5,3); crack((np.cos(b)*r0,np.sin(b)*r0),b,rng.uniform(1.6,4),.046,1,.24)
    K=(np.asarray(C)>127)&~gone[i]
elif kind=='mat':                                            # 검은 고리: 둥글게 짠 도장 자리. 고리마다 짚 올이 엇갈리고, 톱니 길 하나가 깊게 돈다. 넘어진 자리마다 올이 터졌다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); W=.44; rg=np.floor((R-.08)/W).astype(int); f=((R-.08)/W)%1; rr=np.maximum((rg+.5)*W,.2); nb=np.maximum(8,np.round(6.2832*rr/.115)); tw=(a_/6.2832*nb+np.where(rg%2>0,1,-1)*(f-.5)*2.4)%1; rope=np.sqrt(np.clip(1-((f-.5)/.50)**2,0,1)); h=rope*.040+rope*np.sqrt(np.clip(1-((tw-.5)/.5)**2,0,1))*.020-np.exp(-(np.minimum(f,1-f)/.06)**2)*.030+tl(3,3)*.0016+tl(30,6)*.0050+tl(60,7)*.007
    wear=np.clip(tl(40,84)*.8+tl(16,85)*.4-.75,0,1); h=h*(1-.65*wear)-wear*(.016-.006*np.sin(tw*31+R*60)); tr=1/(1+np.exp(np.clip((np.abs(R-3.5)-.31)*70,-60,60))); h=h*(1-tr)+tr*(-.050+np.sin(R*90+tl(30,86))*.0020+tl(9,87)*.003); h=h+np.exp(-((np.abs(R-3.5)-.36)/.035)**2)*.030; h=h-np.exp(-((R-1.7)/.035)**2)*.045
    for k in range(6):                                       # 메친 자국
        b=k/6*6.283+rng.uniform(-.4,.4); r0=rng.uniform(1.9,2.9) if k%2 else rng.uniform(4.3,5.8); u,v=wx-np.cos(b)*r0,wy-np.sin(b)*r0; r=np.hypot(u,v)+tl(14,90+k)*.06; m=1/(1+np.exp(np.clip((r-.42)*16,-60,60))); h=h-m*.045+np.exp(-((r-.50)/.07)**2)*.018+m*tl(3,96+k)*.0075
        for t in range(3): crack((np.cos(b)*r0,np.sin(b)*r0),rng.uniform(0,6.283),rng.uniform(.7,1.5),.040,2,.30)
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.5,np.sin(b)*.5),b,rng.uniform(1.4,2.6),.046,1,.30)
    K=np.asarray(C)>127
elif kind=='onyx':                                           # 열세 번째 층: 검은 대리석에 박은 마름모 금줄. 가운데는 이미 눌려 거미줄처럼 금이 갔다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; g=np.abs(q1)+np.abs(q2); v0=g*.42; ln=np.abs(v0%1-.5)/.42/1.4142; rg=np.floor(v0+.5).astype(int); s4=(q1>0)*2+(q2>0); al=np.where((q1>0)==(q2>0),q1-q2,q1+q2); nb=1.35; bk=al/nb+.5*(rg%2); bi=np.floor(bk).astype(int); e2=(.5-np.abs(bk%1-.5))*nb/1.4142; e=np.minimum(ln,e2); i=((rg+1)*331+(bi+20)*7+s4)%1600; lift=rng.uniform(0,1,1600); tx,ty=rng.normal(0,.010,(2,1600)); prs=np.clip(1-R/3.4,0,1)
    f0=tl(70,83)+tl(28,84)*.5+tl(11,85)*.18; f1=tl(56,86)+tl(20,87)*.45; h=lift[i]*(.012+.05*prs)+(tx[i]*(bk%1-.5))*(1+4*prs)-np.exp(-(e2/.014)**2)*.040-np.exp(-(np.abs(f0+(i%5)*.5-1)/.022)**2)*.008-np.exp(-(np.abs(f1-(i%3)*.6+.6)/.018)**2)*.006+tl(44,7)*.0030+tl(2.2,3)*.0005
    m=1/(1+np.exp(np.clip((ln-.045)*160,-60,60))); h=h*(1-m)+m*.030-np.exp(-((ln-.062)/.012)**2)*.036; r3=np.abs(R-4.3); m=1/(1+np.exp(np.clip((r3-.075)*140,-60,60))); h=h*(1-m)+m*(.034+np.sqrt(np.clip(1-(r3/.075)**2,0,1))*.012)-np.exp(-((r3-.10)/.016)**2)*.044; h=h-prs**1.5*.10
    for r0 in(.75,1.45,2.3): w=np.abs(R-r0-tl(26,int(r0*100))*.09); h=h-np.exp(-(w/.018)**2)*.040*(tl(30,int(r0*90))>-.3)
    for k in range(13): b=(k+rng.uniform(-.2,.2))/13*6.283; crack((np.cos(b)*.25,np.sin(b)*.25),b,rng.uniform(1.8,4.6),.054,1,.16)
    K=np.asarray(C)>127
elif kind=='wetcrete':                                       # 열여섯 번째 층: 마감하지 않은 콘크리트. 자갈이 드러나고 거푸집 이음새가 지난다. 둥근 자리는 의자 다리가 끌어 닳았다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); P=rng.uniform(-9.5,9.5,(9000,2)); d,i=cKDTree(P).query(np.stack([wx.ravel(),wy.ravel()],1),workers=-1); d=d.reshape(N,N); i=i.reshape(N,N); sz=rng.uniform(.03,.085,9000); bare=np.clip(tl(52,81)*.9+tl(18,82)*.4-.25,0,1); st=np.sqrt(np.clip(1-(d/sz[i])**2,0,1)); h=tl(60,7)*.012+tl(22,6)*.0050+tl(3,3)*.0024*(1-bare)+bare*(st*sz[i]*.42-.014); P=rng.uniform(-9.5,9.5,(1500,2)); d,i=cKDTree(P).query(np.stack([wx.ravel(),wy.ravel()],1),workers=-1); d=d.reshape(N,N); s2=rng.uniform(.012,.040,1500)[i.reshape(N,N)]; h=h-np.clip(1-(d/s2)**2,0,1)*.030*(1-bare)
    e=(.5-np.abs((q1*.36+.5)%1-.5))/.36; e2=(.5-np.abs((q2*.18+.25)%1-.5))/.18; h=h-np.exp(-(e/.016)**2)*.034+np.exp(-((e-.035)/.016)**2)*.012-np.exp(-(e2/.016)**2)*.034; bx,by=np.abs((q1*.36+.5)%1-.5)/.36-1.10,np.abs((q2*.18+.25)%1-.5)/.18-1.5; r=np.hypot(bx,by); h=h-1/(1+np.exp(np.clip((r-.07)*120,-60,60)))*.040
    h=h-np.exp(-((R-2.75)/.16)**2)*.030-np.exp(-((np.abs(R-2.75)-.19)/.020)**2)*.020
    for k in range(26):                                      # 의자 다리가 끌린 자국
        b=rng.uniform(0,6.283); r0=2.75+rng.normal(0,.28); w=np.abs(R-r0-rng.uniform(-.10,.10)*np.sin(a_*3+k)); m=np.exp(-(w/.016)**2)*np.clip(1-np.abs((a_-b+3.1416)%6.2832-3.1416)/rng.uniform(.12,.40),0,1); h=h-m*.022
    pool=np.clip((tl(74,88)*.9+tl(30,89)*.3-.35)/.35,0,1); lo=np.quantile(h,.3); h=h*(1-.9*pool)+pool*.9*(lo-.010)
    for k in range(7): b=k/7*6.283+rng.uniform(-.3,.3); r0=rng.uniform(.3,1); crack((np.cos(b)*r0,np.sin(b)*r0),b,rng.uniform(2.2,5),.052,1,.26)
    K=np.asarray(C)>127
elif kind=='setts':                                          # 불을 놓은 거리: 둥글게 닳은 돌길. 열에 튄 돌이 들렸고, 가운데에 인장의 고리가 깊이 찍혔다. 군데군데 재가 쌓였다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); gy=q2*1.35; iy=np.floor(gy).astype(int); gx=q1*.95+.5*(iy%2); ix=np.floor(gx).astype(int); X,Y=gx%1,gy%1; ex,ey=(.5-np.abs(X-.5))/.95,(.5-np.abs(Y-.5))/1.35; rc=.12; e=np.where((ex<rc)&(ey<rc),rc-np.hypot(rc-ex,rc-ey),np.minimum(ex,ey))+np.clip(tl(7,83),0,None)*.006; i=((ix+14)*31+iy+15)%990; lift=rng.uniform(0,1,990); tx,ty=rng.normal(0,.034,(2,990)); gone=rng.random(990)<.05
    h=np.clip(e/.13,0,1)**.55*.060+lift[i]*.030+tx[i]*(X-.5)+ty[i]*(Y-.5)-np.exp(-(np.clip(e,0,9)/.026)**2)*.060+tl(3,3)*.0026+tl(10,4)*.0050+tl(44,7)*.008-gone[i]*(.055-.014*tl(5,12)); sp=np.clip(tl(9,84)-1.1,0,None); h=h-sp*.018
    m=1/(1+np.exp(np.clip((np.abs(R-2.375)-.20)*60,-60,60))); h=h*(1-.75*m)+m*.012
    for r0,w0,d0 in((2.55,.040,.062),(2.20,.032,.050),(.72,.030,.040)): h=h-np.exp(-((R-r0)/w0)**2)*d0
    tk=np.abs((a_*12/6.2832)%1-.5)*R*.5236; h=h-np.exp(-(tk/.030)**2)*.044*((R>1.75)&(R<2.2)); ash=np.clip((tl(64,86)*.9+tl(24,87)*.3-.55)/.4,0,1); h=h*(1-.8*ash)+ash*(.062+tl(3,88)*.0030+tl(18,89)*.0050)
    for k in range(9): b=k/9*6.283+rng.uniform(-.3,.3); r0=rng.uniform(.6,3); crack((np.cos(b)*r0,np.sin(b)*r0),b,rng.uniform(2,4.6),.056,1,.26)
    K=(np.asarray(C)>127)&(ash<.4)
elif kind=='halves':                                         # 두 편의 통제실: 볼트로 조인 강철판. 왼쪽 판은 곧고 오른쪽 판은 밀려 휘었다. 몇 장은 물 빠지는 창살이다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; gx,gy=q1*.58,q2*.58; ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); X,Y=gx%1,gy%1; e=np.minimum(.5-np.abs(X-.5),.5-np.abs(Y-.5))/.58; i=((ix+9)*23+iy+11)%500; push=np.clip(.5+q1/2.2,0,1); lift=rng.uniform(0,1,500); tx,ty=rng.normal(0,.024,(2,500)); h=lift[i]*(.010+.030*push)+(tx[i]*(X-.5)+ty[i]*(Y-.5))*(.25+1.8*push)-np.exp(-(e/.018)**2)*.075+np.exp(-((e-.085)/.020)**2)*.016+np.sin((q1*np.cos(lift[i]*6)+q2*np.sin(lift[i]*6))*240+tl(40,81)*2)*.0008+tl(60,7)*.0030
    grt=(rng.random(500)<.20)[i]&(e>.16); b=np.abs((np.where(lift[i]>.5,q1,q2)*6.2)%1-.5); h=np.where(grt,-.030+1/(1+np.exp(np.clip((b-.24)*26,-60,60)))*.050,h); dm=(~grt)&(rng.random(500)<.40)[i]&(e>.14); u,v=(q1+q2)*3.4,(q1-q2)*3.4; iu=np.floor(u)+np.floor(v); du,dv=u%1-.5,v%1-.5; du,dv=np.where(iu%2>0,du,dv),np.where(iu%2>0,dv,du); h=h+dm*np.sqrt(np.clip(1-(du/.34)**2-(dv/.11)**2,0,1))*.016
    r=np.hypot(np.abs(X-.5)-.405,np.abs(Y-.5)-.405)/.58; h=np.where(r<.062,.030+np.sqrt(np.clip(1-(r/.07)**2,0,1))*.030,h)-np.exp(-((r-.075)/.012)**2)*.022
    for r0 in(1.5,4.5): h=h-np.exp(-((R-r0)/.030)**2)*.046
    sc=np.clip(tl(5,88)*np.clip(tl(60,89)-.4,0,None),0,None); h=h-sc*.008; rust=np.clip(tl(46,86)*.8+tl(12,87)*.4-1.2,0,1)*(.4+.6*push); h=h*(1-.7*rust)+rust*(.012+tl(3,8)*.010)
    for k in range(7): b=rng.uniform(-1.2,1.2); r0=rng.uniform(.6,4.2); p0=((np.cos(b)-np.sin(b))*.7071*r0,(-np.cos(b)-np.sin(b))*.7071*r0); crack(p0,rng.uniform(0,6.283),rng.uniform(1.4,3),.052,1,.18)
    K=(np.asarray(C)>127)&~grt
elif kind=='archive':                                        # 멈춘 기록: 큰 판을 맞댄 기록 보관실. 뿌리 같은 검은 선이 밖에서 가운데로 기어들며 판을 들어 올렸다. 둘레에는 레일이 돈다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; gx,gy=q1*.5,q2*.5; ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); X,Y=gx%1,gy%1; e=np.minimum(.5-np.abs(X-.5),.5-np.abs(Y-.5))/.5; i=((ix+9)*21+iy+10)%440; lift=rng.uniform(0,1,440); tx,ty=rng.normal(0,.020,(2,440)); h=lift[i]*.024+tx[i]*(X-.5)+ty[i]*(Y-.5)-np.exp(-(e/.020)**2)*.064+tl(2.4,3)*.0009+tl(30,6)*.0034+tl(70,7)*.006
    hol=(rng.random(440)<.35)[i]; hx,hy=(X*10)%1-.5,(Y*10)%1-.5; pr=np.maximum(np.abs(hx)*2.0,np.abs(hy)); h=h-hol*(np.abs(X-.5)<.4)*(np.abs(Y-.5)<.4)/(1+np.exp(np.clip((pr-.30)*30,-60,60)))*.020
    V=Image.new('L',(N,N),0); dv=ImageDraw.Draw(V); wv=Image.new('F',(N,N),0); dw=ImageDraw.Draw(wv)
    def limb(p,a,L,w,dep=0):
        n=int(L/.10)
        for t in range(n):
            tgt=np.arctan2(-p[1],-p[0]); a+=rng.normal(0,.20)+.10*np.sin(tgt-a)*(dep==0); q=(p[0]+np.cos(a)*.10,p[1]+np.sin(a)*.10); w1=w*(1-.7*t/n); dv.line([I(p),I(q)],fill=255,width=max(1,int(w1*px*.4))); dw.line([I(p),I(q)],fill=float(w1),width=max(3,int(w1*px*3))); p=q
            if dep<3 and rng.random()<.075: limb(p,a+rng.choice([-1,1])*rng.uniform(.5,1.1),L*(1-t/n)*.6,w1*.6,dep+1)
    for k in range(9): b=k/9*6.283+rng.uniform(-.25,.25); r0=rng.uniform(6.6,8.6); limb((np.cos(b)*r0,np.sin(b)*r0),b+3.1416+rng.uniform(-.4,.4),r0-rng.uniform(.8,2.2),.150)
    dd=edt(np.asarray(V)<128)/px; ww=gf(np.maximum(np.asarray(wv),.02),3); m=np.sqrt(np.clip(1-(dd/np.maximum(ww*.8,.012))**2,0,1)); h=h*(1-.7*(m>0))+m*(ww*.60+.004*np.sin(R*60+tl(12,90)*3))+np.exp(-(dd/.18)**2)*.014
    h=h-(np.exp(-((R-4.6)/.045)**2)*.060-np.exp(-((np.abs(R-4.6)-.09)/.028)**2)*.020)*(m<=0)
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.5,np.sin(b)*.5),b,rng.uniform(1.6,3.6),.044,1,.24)
    K=(np.asarray(C)>127)&(m<=0)
elif kind=='banquet':                                        # 손님을 기다리는 방: 짙은 쪽마루 위에 둥근 깔개. 깔개는 결이 촘촘하고 금실 테가 도드라졌으며, 끌린 자리마다 접혔다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); rx,ry=(q1+q2)*.72,(q1-q2)*.72; ix,iy=np.floor(rx).astype(int),np.floor(ry).astype(int); z=(ix+iy)%2>0; fx,fy=rx%1,ry%1; g1,g2=np.where(z,fx,fy),np.where(z,fy,fx); pk=np.floor(g1*3).astype(int); p3=(g1*3)%1; e=np.minimum((.5-np.abs(p3-.5))/3/.72,(.5-np.abs(g2-.5))/.72); i=((ix+16)*37+(iy+16)*3+pk*1009)%3000; lift=rng.uniform(0,1,3000); tx=rng.normal(0,.030,3000); gr=np.sin((g1*46+tl(26,81)*1.5+lift[i]*20)+np.sin(g2*5+lift[i]*9)*1.2)
    h=lift[i]*.026+tx[i]*(p3-.5)-np.exp(-(e/.014)**2)*.050+gr*.0024+tl(3,3)*.0010+tl(50,7)*.006; rug=1/(1+np.exp(np.clip((R-4.30-.03*np.sin(a_*36))*60,-60,60))); wv_=np.abs(np.sin(R*52))*np.abs(np.sin(a_*np.maximum(np.round(R*4),1)*13)); pat=np.clip((np.sin(a_*12)*np.sin(R*5.2)-.42)/.18,0,1); f=.052+wv_*.0060+pat*.010+tl(3,84)*.0010+tl(36,85)*.0050
    for r0,w0,d0 in((4.12,.050,.018),(3.86,.030,.014),(1.55,.040,.018)): f=f+np.exp(-((R-r0)/w0)**2)*d0*(.75+.25*np.sin(a_*R*30))
    for k in range(9):                                       # 접힌 자리
        b=k/9*6.283+rng.uniform(-.3,.3); bend=rng.uniform(-.5,.5); dd=((a_-b-bend*(R-3)*.3+3.1416)%6.2832-3.1416)*R; w0=rng.uniform(.10,.17); r0=rng.uniform(1.8,3.0); amp=1/(1+np.exp(np.clip((r0-R)*5,-60,60))); f=f+amp*(np.exp(-(dd/w0)**2)*.050-np.exp(-((dd-w0*1.7)/(w0*.7))**2)*.018)
    h=h*(1-rug)+f*rug; fr=np.exp(-((R-4.42)/.07)**2)*(np.abs(np.sin(a_*150+tl(20,86)))>.45); h=h+fr*.016
    for k in range(6): b=k/6*6.283+rng.uniform(-.4,.4); r0=rng.uniform(4.6,5.6); crack((np.cos(b)*r0,np.sin(b)*r0),b,rng.uniform(1.2,3),.044,1,.16)
    for k in range(3): b=k/3*6.283+rng.uniform(-.5,.5); r0=rng.uniform(1.8,3); crack((np.cos(b)*r0,np.sin(b)*r0),b+1.4,rng.uniform(.9,1.6),.050,2,.16)
    K=np.asarray(C)>127
elif kind=='feast':                                          # 만찬장: 윤이 나는 흑백 마름모 타일. 의자가 끌린 자리와 이 빠진 모서리, 둘레의 가는 놋쇠 테 두 줄
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); gx,gy=(q1+q2)*.78,(q1-q2)*.78; ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); X,Y=gx%1,gy%1; e=np.minimum(.5-np.abs(X-.5),.5-np.abs(Y-.5))/.78+np.clip(tl(6,83),0,None)*.004; i=((ix+16)*37+iy+17)%1300; lift=rng.uniform(0,1,1300); tx,ty=rng.normal(0,.018,(2,1300)); z=(ix+iy)%2>0; f0=tl(56,84)+tl(22,85)*.5+tl(9,86)*.18
    h=lift[i]*.024+tx[i]*(X-.5)+ty[i]*(Y-.5)-np.exp(-(e/.020)**2)*.060+np.exp(-((e-.05)/.020)**2)*.006-z*np.exp(-(np.abs(f0+(i%5)*.5-1)/.024)**2)*.011+tl(2.2,3)*.0007+tl(60,7)*.005; ch=(rng.random(1300)<.24)[i]; cx,cy=X-.5*(lift[i]>.5),Y-.5*(tx[i]>0); r=np.hypot((X-(lift[i]>.5))/.78,(Y-(tx[i]>0))/.78)+tl(7,87)*.03; h=h-ch/(1+np.exp(np.clip((r-.17)*70,-60,60)))*(.046-.012*tl(4,88))
    for r0,w0 in((4.70,.040),(4.50,.022)): w=np.abs(R-r0); m=1/(1+np.exp(np.clip((w-w0)*170,-60,60))); h=h*(1-m)+m*.034-np.exp(-((w-w0-.016)/.012)**2)*.040
    for k in range(18): b=rng.uniform(0,6.283); r0=rng.uniform(2.6,4.1); w=np.abs(R-r0-.12*np.sin(a_*3+k)); m=np.exp(-(w/.014)**2)*np.clip(1-np.abs((a_-b+3.1416)%6.2832-3.1416)/rng.uniform(.10,.30),0,1); h=h-m*.018
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); r0=rng.uniform(.6,2.6); crack((np.cos(b)*r0,np.sin(b)*r0),b,rng.uniform(2,4),.044,1,.22)
    K=np.asarray(C)>127
elif kind=='folded':                                         # 접힌 법정: 마루와 재판정 바닥이 책장처럼 갈라져 접혔다. 갈라진 가장자리가 들리고, 두 쪽의 널이 서로 다른 쪽으로 달린다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; s_=q1*.92+q2*.38+.12*np.sin(q2*1.7); rt=(q1*.92+q2*.38)>0; r1,r2=np.where(rt,q1*.92+q2*.38,q1*.55-q2*.83),np.where(rt,-q1*.38+q2*.92,q1*.83+q2*.55); bx=r1*1.5; ib=np.floor(bx).astype(int); X=bx%1; off=rng.uniform(0,1,200)[(ib+60+rt*70)%200]; by=r2*.34+off*3; jb=np.floor(by).astype(int); Y=by%1; e=np.minimum((.5-np.abs(X-.5))/1.5,(.5-np.abs(Y-.5))/.34); i=((ib+40)*61+(jb+30)*3+rt*1201)%2400; lift=rng.uniform(0,1,2400); tx,ty=rng.normal(0,.030,(2,2400))
    gr=np.sin((X*30+tl(26,81)*1.4+lift[i]*20)+np.sin(r2*2.4+lift[i]*9)*1.4); h=lift[i]*.028+tx[i]*(X-.5)+ty[i]*(Y-.5)*.6-np.exp(-(e/.018)**2)*.060+gr*np.where(rt,.0030,.0012)+tl(3,3)*.0012+tl(50,7)*.006; fd=np.abs(s_); h=h+np.exp(-fd/.55)*.110-1/(1+np.exp(np.clip((fd-.13-.03*tl(12,86))*50,-60,60)))*.200
    for f2 in(1.35,2.9):                                     # 덜 접힌 금
        w=np.abs(fd-f2-tl(50,int(f2*100))*.04); h=h+np.exp(-(w/.16)**2)*.030-np.exp(-(w/.018)**2)*.040
    t=np.abs(np.maximum(np.abs(q1)-3.3,np.abs(q2)-2.4)); h=h-np.exp(-(t/.030)**2)*.040
    for k in range(9): b=rng.uniform(0,6.283); y0=rng.uniform(-5,5); x0=-(y0*.38+.12*np.sin(y0*1.7))/.92; p0=((x0-y0)*.7071,(-x0-y0)*.7071); crack(p0,b,rng.uniform(1.4,3.2),.050,1,.20)
    K=(np.asarray(C)>127)&(fd>.15)
elif kind=='gilt':                                           # 금고: 구겨진 금박과 동전이 눌어붙은 바닥. 둥근 테 두 줄 사이로 닫힌 뚜껑 열여섯이 돌아가며 박혀 있다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); cr=np.abs(tl(30,81)+tl(12,82)*.45); h=-np.exp(-(cr/.10)**2)*.020+tl(9,83)*.0060+tl(3,84)*.0022+tl(60,7)*.012; P=rng.uniform(-9.5,9.5,(620,2)); cl=np.sin(P[:,0]*1.1+2)+np.cos(P[:,1]*.9)+rng.normal(0,.6,620); P=P[cl>-.2]; d,i=cKDTree(P).query(np.stack([wx.ravel(),wy.ravel()],1),workers=-1); d=d.reshape(N,N); i=i.reshape(N,N); n=len(P); rc=rng.uniform(.12,.19,n)[i]; tx,ty=rng.normal(0,.12,(2,n)); m=1/(1+np.exp(np.clip((d-rc)*150,-60,60))); an=np.arctan2(wy-P[i,1],wx-P[i,0])
    co=.040+tx[i]*(wx-P[i,0])+ty[i]*(wy-P[i,1])+np.exp(-((d-rc*.86)/.012)**2)*.012-np.exp(-((d-rc*.45*(1+.18*np.cos(an*5)))/.014)**2)*.010; h=h*(1-m)+m*co-np.exp(-((d-rc-.012)/.012)**2)*.018
    for r0,w0 in((4.70,.060),(1.60,.045)): w=np.abs(R-r0); m=1/(1+np.exp(np.clip((w-w0)*140,-60,60))); h=h*(1-m)+m*(.048+np.sqrt(np.clip(1-(w/w0)**2,0,1))*.012)-np.exp(-((w-w0-.02)/.016)**2)*.046
    k_=a_*16/6.2832; s_=((k_%1)-.5)*6.2832/16*3.55; w=np.maximum(np.abs(s_)-.24,np.abs(R-3.55)-.36); m=1/(1+np.exp(np.clip(w*90,-60,60))); h=h*(1-.85*m)+m*.022-np.exp(-(w/.020)**2)*.060+np.exp(-((w+.05)/.014)**2)*.012; hd=np.hypot(s_,(R-3.55)*1.0); h=h+np.exp(-((hd-.075)/.018)**2)*.022*(np.abs(w)>.02)
    for k in range(6): b=k/6*6.283+rng.uniform(-.3,.3); crack((np.cos(b)*.5,np.sin(b)*.5),b,rng.uniform(2,4.4),.050,1,.24)
    K=np.asarray(C)>127
elif kind=='railway':                                        # 승전식의 선로: 자갈 위로 침목이 줄지어 깔리고 레일 네 줄이 지난다. 침목은 갈라졌고 못이 박혀 있다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; r1,r2=q1*.82+q2*.57,q2*.82-q1*.57; P=rng.uniform(-9.6,9.6,(9000,2)); e,i,d=cells(P,.02,12); n=len(P); lift=rng.uniform(0,1,n); tx,ty=rng.normal(0,.28,(2,n)); h=np.clip(e/.07,0,1)**.6*(.034+.036*lift[i])+(tx[i]*(wx-P[i,0])+ty[i]*(wy-P[i,1]))*np.clip(e/.05,0,1)+tl(2.4,3)*.0018+tl(50,7)*.012
    tr=np.abs(np.abs(r2)-1.85); sx=(r1*1.25)%1; js=((np.floor(r1*1.25).astype(int)+20)*2+(r2>0))%90; jt=rng.uniform(-.06,.06,90)[js]; sl_=np.maximum((np.abs(sx-.5)-.17)/1.25,tr-.92-jt); m=1/(1+np.exp(np.clip(sl_*80,-60,60))); lt=rng.uniform(0,1,90)[js]; gr=np.sin((sx*44+tl(20,81)*1.2+lt*20)+np.sin(r2*3+lt*9)*1.2); sp=np.exp(-(np.abs(tl(9,85)+(sx-.5)*9*(lt-.5))/.10)**2)*np.exp(-((sx-.5)/.10)**2); h=h*(1-m)+m*(.062+lt*.020+gr*.0032-sp*.026+np.sqrt(np.clip(1-((sx-.5)/.18)**2,0,1))*.010)-np.exp(-((sl_-.02)/.03)**2)*.024
    ra=np.abs(tr-.5); pl=np.maximum(np.abs(sx-.5)/1.25-.11,ra-.15); pm=m/(1+np.exp(np.clip(pl*110,-60,60))); h=h*(1-pm)+pm*.092; bl=np.hypot(np.abs(sx-.5)/1.25-.06,ra-.105); h=h+m*np.sqrt(np.clip(1-(bl/.030)**2,0,1))*.026
    rm=1/(1+np.exp(np.clip((ra-.045)*150,-60,60))); h=h*(1-rm)+rm*(.145+np.sqrt(np.clip(1-(ra/.05)**2,0,1))*.010)-np.exp(-((ra-.075)/.020)**2)*.030*(1-rm); gp=np.abs((r1/3.6+.2)%1-.5)*3.6; h=h-rm*np.exp(-(gp/.018)**2)*.080; h=h-np.exp(-((R-4.8)/.05)**2)*.030*(1-m)
    K=np.zeros((N,N),bool)
elif kind=='blueprint':                                      # 도면의 교실: 닳은 마루 위에 커다란 도면을 펼쳐 놓았다. 접었던 금이 남았고 눈금과 원이 눌려 있다. 귀퉁이는 말렸다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); r1,r2=q1*.94+q2*.34,q2*.94-q1*.34; bx=r1*1.7; ib=np.floor(bx).astype(int); X=bx%1; off=rng.uniform(0,1,90)[(ib+45)%90]; by=r2*.42+off*4; jb=np.floor(by).astype(int); Y=by%1; e=np.minimum((.5-np.abs(X-.5))/1.7,(.5-np.abs(Y-.5))/.42); i=((ib+40)*37+jb+20)%2400; lift=rng.uniform(0,1,2400); tx,ty=rng.normal(0,.028,(2,2400)); gr=np.sin((X*28+tl(26,81)*1.4+lift[i]*20)+np.sin(r2*2.6+lift[i]*9)*1.3)
    h=lift[i]*.026+tx[i]*(X-.5)+ty[i]*(Y-.5)*.5-np.exp(-(e/.016)**2)*.058+gr*.0032+tl(3,3)*.0012+tl(50,7)*.006; nl=np.hypot(np.abs(X-.5)-.30,(.5-np.abs(Y-.5))/.42*1.7-.12); h=h-np.exp(-(nl/.045)**2)*.024
    ed=R-3.70-.05*tl(40,82)-.03*tl(12,83); pm=1/(1+np.exp(np.clip(ed*70,-60,60))); f=.046+tl(3,84)*.0009+tl(34,85)*.0045+np.exp(-((ed+.12)/.12)**2)*np.clip(tl(60,86),0,None)*.050
    for ang in(.35,1.92): u=q1*np.cos(ang)+q2*np.sin(ang); f=f+np.where(np.abs(u%2.4-1.2)<9,np.exp(-(np.abs((u+1.2)%2.4-1.2)/.05)**2)*.020*np.sign(np.sin((u+1.2)//2.4*3+1)),0)
    g_=np.minimum(.5-np.abs((q1*1.6)%1-.5),.5-np.abs((q2*1.6)%1-.5))/1.6; f=f-np.exp(-(g_/.010)**2)*.0070
    for v,w0,d0 in((np.abs(R-3.6),.022,.018),(np.abs(R-1.9),.020,.018),(np.abs(np.maximum(np.abs(q1),np.abs(q2))-1.34),.018,.016)): f=f-np.exp(-(v/w0)**2)*d0
    h=h*(1-pm)+f*pm-np.exp(-((ed-.03)/.03)**2)*.024
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); r0=rng.uniform(3.1,3.7); crack((np.cos(b)*r0,np.sin(b)*r0),b+3.1416+rng.uniform(-.4,.4),rng.uniform(.8,1.8),.048,2,.20)
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); r0=rng.uniform(4,5); crack((np.cos(b)*r0,np.sin(b)*r0),b,rng.uniform(1.4,3),.044,1,.16)
    K=np.asarray(C)>127
elif kind=='lastpage':                                       # 펼쳐진 마지막 장: 바닥이 된 원고지. 칸마다 눌린 글씨 자국이 있고, 굵은 획 하나가 종이를 찢을 듯 깊게 지나갔다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; r1,r2=q1*.97+q2*.24,q2*.97-q1*.24; gx,gy=r1*1.55,r2*1.25; X,Y=gx%1,gy%1; e1,e2=(.5-np.abs(X-.5))/1.55,(.5-np.abs(Y-.5))/1.25; i=((np.floor(gx).astype(int)+20)*41+np.floor(gy).astype(int)+18)%1500; fib=tl(2.2,81)*.0010+gf(rng.normal(size=(N,N)),(.8,9))*.020+gf(rng.normal(size=(N,N)),(9,.8))*.020; h=fib+tl(26,6)*.0040+tl(70,7)*.012; cr=np.abs(tl(44,82)+tl(18,83)*.35); h=h-np.exp(-(cr/.06)**2)*.018+np.exp(-((cr-.16)/.07)**2)*.008
    h=h-np.exp(-(np.minimum(e1,e2)/.014)**2)*.020; on=(rng.random(1500)<.55)[i]; v1,v2,v3,v4=rng.uniform(-.2,.2,(4,1500)); u,v=X-.5,Y-.5; ink=np.minimum(np.minimum(np.abs(u-v1[i]),np.abs(v-v2[i])),np.minimum(np.abs(v-v3[i]-.05),np.abs(u+v*v4[i]*5))); ib=(np.abs(u)<.30)&(np.abs(v)<.30); h=h-on*ib*np.exp(-(ink/.030)**2)*.016
    s_=r2*.8+r1*.42+.16*np.sin(r1*1.9); w0=.20*(1-.35*np.clip(r1/3.6,0,1))*(1+.10*tl(20,84)); sm=1/(1+np.exp(np.clip((np.abs(s_)-w0)*60,-60,60)))/(1+np.exp(np.clip((R-6.4)*3,-60,60))); h=h-sm*(.060+gf(rng.normal(size=(N,N)),5)*.12*0+np.sin(s_*90+tl(30,85)*2)*.0050)+np.exp(-((np.abs(s_)-w0-.06)/.045)**2)*.026*(R<6.6)
    for k in range(8):                                       # 획을 따라 터진 종이
        x0=rng.uniform(-4.6,4.6); y0=-(x0*.42+.16*np.sin(x0*1.9))/.8+rng.choice([-1,1])*.25; a1,a2=x0*.97-y0*.24,x0*.24+y0*.97; crack(((a1-a2)*.7071,(-a1-a2)*.7071),rng.uniform(0,6.283),rng.uniform(1,2.6),.050,1,.26)
    K=(np.asarray(C)>127)&(sm<.5)
elif kind=='breach':                                         # 상담실: 옅은 장판 타일을 성채의 돌바닥이 밖에서 밀고 들어온다. 맞닿은 자리는 타일이 들리고 부서졌다
    q1,q2=(wx-wy)*.7071,-(wx+wy)*.7071; a_=np.arctan2(q1,q2); gx,gy=q1*1.15,q2*1.15; ix,iy=np.floor(gx).astype(int),np.floor(gy).astype(int); X,Y=gx%1,gy%1; e=np.minimum(.5-np.abs(X-.5),.5-np.abs(Y-.5))/1.15; i=((ix+14)*31+iy+15)%990; lift=rng.uniform(0,1,990); tx,ty=rng.normal(0,.020,(2,990)); ky=wy*1.6; jy=np.floor(ky).astype(int); kx=wx*1.25+(jy%2)*.5; jx=np.floor(kx).astype(int); X2,Y2=kx%1,ky%1; j=((jx+16)*37+jy+18)%1300; l2=rng.uniform(0,1,1300); t1,t2=rng.normal(0,.045,(2,1300))
    B=3.65+.55*np.sin(a_*3+1)+.9*(rng.uniform(0,1,1300)[j]-.5); st=R>B; dB=np.abs(R-B); lf=np.exp(-np.clip(B-R,0,9)/.55); h1=lift[i]*(.010+.060*lf)+(tx[i]*(X-.5)+ty[i]*(Y-.5))*(1+5*lf)-np.exp(-(e/.014)**2)*.040+tl(2.4,3)*.0007+tl(30,6)*.0030; e2=np.minimum((.5-np.abs(X2-.5))/1.25,(.5-np.abs(Y2-.5))/1.6)+np.clip(tl(6,84),0,None)*.006
    h2=.050+l2[j]*.050+t1[j]*(X2-.5)+t2[j]*(Y2-.5)-np.exp(-(e2/.030)**2)*.080-np.clip(1-e2/.10,0,1)**2*.018+tl(3,85)*.0032+tl(12,86)*.0060; h=np.where(st,h2,h1)+tl(60,7)*.006; h=h-np.exp(-(np.where(st,e2,dB)/.05)**2)*(dB<.30)*.050; bits=np.clip(tl(5,87)-1.1,0,None)*np.exp(-dB/.35); h=h+bits*.050; h=h-np.exp(-((R-1.45)/.026)**2)*.036
    for k in range(9): b=k/9*6.283+rng.uniform(-.25,.25); r0=rng.uniform(2.6,3.4); crack((np.cos(b)*r0,np.sin(b)*r0),b+3.1416+rng.uniform(-.4,.4),rng.uniform(1,2.6),.050,1,.22)
    for k in range(5): b=k/5*6.283+rng.uniform(-.3,.3); r0=rng.uniform(4.4,5.4); crack((np.cos(b)*r0,np.sin(b)*r0),b,rng.uniform(1.4,3),.056,1,.22)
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
