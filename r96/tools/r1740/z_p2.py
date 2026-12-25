# 2부 열한 지역 배치(거꾸로). 서사: 검은 태양 아래 병원·호텔·교회·서버실이 뒤엉킨 설원(생체 부트로더) ← 관리자 자리로 오르는 여섯 뿔 최상층(하늘에 서려는 자)
#  ← 불탄 호텔(불을 지른 남자) ← 끝나지 않는 무대(붉은 하이힐) ← 위장이 된 주방(탐식) ← 티 없는 집(금이 간 안경) ← 쓰레기집(나태의 집) ← 검은 바다의 일흔두 인장(솔로몬의 봉인식)
#  쉼터 둘: 빈 접속 캡슐(사라진 귀환자), 상담실과 지하 예배당(기억하지 못하는 사람)
from z_p3 import *
from z_p4 import Sq
B2=json.load(open('/tmp/w/p2boss.json'));BL,IC,EM,LR,GD,SK,TL=0xa8c4ff,0xd4e6ff,0xff8a3c,0xff6a58,0xffd48a,0xffe6b4,0x86e6d8
def wide(id,look,seed,most,cap,hue,f,w,**k): return Wide(id,look,seed,most=most,cap=cap,apron=AP,filter=PF,**{**CT,**k},hue=hue,tone={'floor':[f]*3,'wall':[w]*3,'cap':[1.15]*3})
def boss(s,*ids):
    """보스 방의 좋은 가구 한 벌은 그대로 두고 그 자리를 비운다"""
    s.z.d['keep']=list(ids)
    for p in B2[s.id]:
        if any(i in p[0] for i in ids):s.keep.append((p[2],p[3],1.5))
def path(s,f,P,w,a=.96,fade=3,speed=0,glow=None,gc=0xffffff,keep=0,n=4,tip=0):
    """휘는 띠: 양 끝이 스르르 사라진다"""
    s.z.flow(A+f+'.webp',0xffffff,w,a,P,speed=speed,n=n,solid=1,fade=fade,tip=tip)
    if glow:s.z.flow(A+glow+'.webp',gc,w,.9,P,speed=.10,n=n,fade=fade)
    if keep:s.keep+=[(x,y,keep) for x,y in P]
def roots(s,f,root,targets,w,a=.96,glow=None,gc=0xffffff,fade=2.5,wig=.3,near=2.2,cap_=None,tip=0):
    """root 로 모이는 띠: 칸 길을 되짚는다"""
    n0=len(s.z.d['line']);s.tree(root,targets,0,w,1,wig=wig,near=near,n=4);L=list(s.z.d['line'])[n0:];del s.z.d['line'][n0:]
    for l in L:
        P=np.array(l[3]).reshape(-1,2).tolist()
        if len(P)<4:continue
        path(s,f,P,w,a,fade,glow=glow,gc=gc,n=1,tip=tip)
def bundle(s,P,starts,w=.95,gap=.74):
    """나란한 신호선 묶음: 가닥마다 시작 자리가 다르고, 끝에서 한 점으로 모인다"""
    Q=np.float64(P)
    for _ in range(3):Q=np.vstack([Q[:1]]+[np.vstack([Q[i]*.75+Q[i+1]*.25,Q[i]*.25+Q[i+1]*.75]) for i in range(len(Q)-1)]+[Q[-1:]])
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];L=d[-1];t=np.linspace(0,L,max(8,int(L/1.3)));C=np.c_[np.interp(t,d,Q[:,0]),np.interp(t,d,Q[:,1])];T=np.gradient(C,axis=0);T/=np.hypot(T[:,0],T[:,1])[:,None];N=np.c_[-T[:,1],T[:,0]];m=len(starts)
    for k,f in enumerate(starts):
        o=(k-(m-1)/2)*gap;i0=int(f*(len(C)-6));j=np.arange(i0,len(C));g=np.clip((L-t[j])/7,0,1);g=g*g*(3-2*g);b=np.clip(1-(t[j]-t[i0])/5,0,1)**2*(2.2 if f else 0)*(1 if o>=0 else -1);W=C[j]+N[j]*((o+b)*(.16+.84*g)+.10*np.sin(t[j]*.55+k*1.9))[:,None]
        path(s,'p2-sig',[tuple(np.round(q,2).tolist()) for q in W],w,fade=2.2,n=1,glow='p2-sig-glow',gc=0xb4c8ff)
    s.keep+=[(float(x),float(y),m*gap/2+.95) for x,y in C[::2]]
def done(s,I,small,n=8,sep=5.4,limit=6.2): mend(s,I,limit);s.solo(s.all(),small,n,sep=sep,lim=0);last(s,small,limit);return s
def soft(P,k=3):
    """모서리를 깎아 둥글게 이은 길"""
    Q=np.float64(P)
    for _ in range(k):Q=np.vstack([Q[:1]]+[np.vstack([Q[i]*.75+Q[i+1]*.25,Q[i]*.25+Q[i+1]*.75]) for i in range(len(Q)-1)]+[Q[-1:]])
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];t=np.linspace(0,d[-1],max(4,int(d[-1]/.8)));return [(round(float(np.interp(v,d,Q[:,0])),2),round(float(np.interp(v,d,Q[:,1])),2)) for v in t]
def banks(s,L,off_,w,avoid):
    """길 양옆으로 이어진 둔덕: 벽 밖이거나 다른 길을 가로지르는 데서는 끊긴다"""
    n=0
    for i,P in enumerate(L):
        Q=np.float64(P);T=np.gradient(Q,axis=0);T/=np.maximum(1e-6,np.hypot(T[:,0],T[:,1]))[:,None];O=np.vstack([np.float64(q) for j,q in enumerate(L) if j!=i]+[np.float64(avoid)]) if len(L)>1 else np.float64(avoid)
        for sd in(-1,1):
            run=[];R=[]
            for q,t in zip(Q,T):
                x,y=q[0]-t[1]*off_*sd,q[1]+t[0]*off_*sd;own=np.hypot(Q[:,0]-x,Q[:,1]-y).min()
                ok=own>off_*.86 and np.hypot(O[:,0]-x,O[:,1]-y).min()>off_*.92 and all(s.cell[int(y+b),int(x+a)] for a in(-.5,.5) for b in(-.5,.5) if 0<=int(y+b)<s.H and 0<=int(x+a)<s.W)
                if ok:run.append((round(float(x),2),round(float(y),2)))
                else:
                    if len(run)>3:R.append(run)
                    run=[]
            if len(run)>3:R.append(run)
            for r in R:s.z.flow(A+'p2-bank.webp',0xffffff,w,.98,r,speed=0,n=1,solid=1,fade=1.5,tip=1.4);n+=1
    return n
def drop_in(s,art,x0,y0,x1,y1): P=s.z.d['props'];n=len(P);P[:]=[p for p in P if not(p[0]==art and x0<=p[1]<=x1 and y0<=p[2]<=y1)];return n-len(P)
BR_=(6,5,27,20)   # 보스 방
def m1(name,art,half,*post,dep=2): return (name,half*2,dep,lambda p,h:[p(art,half)],*post)
# ── 생체 부트로더: 검은 태양 아래, 발 디딘 얼음마다 갈라지는 설원 ────────────────────────────
def ep1b09():
    s=wide('ep1b09','p2n',91,dict(d_legs=9,d_tower=9,d_hotel=9,d_church=9,d_orlamp=8,d_rack=12,d_wires=16,d_beds=12,d_beacon=18),0x59646f,[.86,1.0,1.28],1.30,1.42,far={'d_tower':13,'d_hotel':13,'d_church':13,'d_legs':11});z=s.z
    emb(s,'p2-sun',38.5,70.6,9.0,BL,.14);emb(s,'p2-sun',16.2,12.4,5.6,BL,.12)
    for f,P in(('p2-icepath',[(77,54.6),(66,54),(56,57),(47,63),(43,67)]),('p2-icepath',[(34,73),(26,78),(18,84),(12,92)]),('p2-icepath',[(34,67),(26,62),(19,56),(15,46),(15,40)]),('p2-icepath',[(43,75),(52,82),(62,88),(69,95)]),('p2-icepath',[(88,44),(88.6,36),(87,24),(88,8)]),('p2-icepath',[(82,33),(70,33.6),(56,33),(44,33),(31,33)]),('p2-icepath',[(82,17.6),(70,17),(56,17.6),(46,17)])):path(s,f,P,3.6,fade=4)
    patch(s,'p2-ice-a',[(62,71,5.2),(20,69,5.0),(40,90,5.0),(37,33,4.4),(88.6,53.4,5.0),(65,6.0,4.0),(16,33,5.0)]);patch(s,'p2-ice-b',[(38,51,5.2),(64,86,4.6),(13,53,4.6),(11,84,4.6),(63,33,4.6),(89.6,13,4.6),(36,13,4.6),(55,99,3.4)])
    patch(s,'p2-drift-a',[(28,46,3.6),(69,63,3.4),(28,97,3.6),(6,64,3.0),(52,71,3.0),(93.6,27,3.0),(48,28.6,2.6)],a=.9);patch(s,'p2-drift-b',[(52,47,3.4),(30,86,3.2),(69,78,3.2),(48,94,3.2),(6,76,2.8),(74,27.6,2.8),(32,20,2.8),(94,59,2.6)],a=.9)
    # 눈밭 한가운데 저마다 다른 폐허가 한 채씩, 그 사이로 병실 침대가 밀려온다
    for g,x,y in(('d_church',22,50),('d_hotel',56,50),('d_tower',30,60),('d_legs',47.6,60.6),('d_tower',68,57),('d_legs',28.6,79.6),('d_hotel',9,68),('d_church',57,79),('d_legs',49,83),('d_tower',20,93),('d_hotel',34,95),('d_church',68,90),('d_legs',7.0,45),('d_tower',43,45)):s.near(x,y,[(g,0,0)]+([glow_pt(3.0,.34,RD)] if g in('d_tower','d_legs') else [glow_pt(2.6,.32,FI if g=='d_hotel' else IC)]),4)
    for x,y in((59,63),(33,53),(24,87),(45,74.6),(66,72),(13,76),(53,91)):s.near(x,y,[('d_beds',0,0)],3.4)
    RA=lamp_post(2.0,.34,TE,.0,.9)
    ho=('hotel',4.8,2,lambda p,h:[p('d_hotel',1.4),p('d_wires',3.7)],lamp_post(2.4,.34,FI,1.3,1));ch=('church',3.8,2,lambda p,h:[p('d_church',1.3),p('d_beacon',3.2)],lamp_post(2.0,.34,RD,3.2,1));rk=('rack',4.8,2,lambda p,h:[p('d_rack',1.3),p('d_rack',3.7)],lamp_post(2.2,.34,TE,1.3,1),lamp_post(2.2,.34,TE,3.7,1));ol=('or',4.6,2,lambda p,h:[p('d_orlamp',1.2),p('d_beds',3.5)],lamp_post(2.4,.40,IC,1.2,1.2));wi=m1('wires','d_wires',1.05);bc=m1('beacon','d_beacon',.55,lamp_post(2.0,.36,RD,.55,.9));bd=m1('beds','d_beds',1.1)
    halls(s,[ho,ch,rk,ol,wi,bc],[wi,bc,bd,rk],cov=.52);fill(s,(2,42,75,102),[ho,ch,rk,ol,wi,bd],.40,12);fill(s,(30,2,98,40),[ho,ch,rk,ol,wi,bc],.46,14)
    I=[[('d_beacon',0,0),glow_pt(2.0,.36,RD)],[('d_wires',0,0)],[('d_beds',0,0)],[('d_rack',0,0),glow_pt(2.0,.34,TE)],[('d_orlamp',0,0),glow_pt(2.2,.36,IC)]]
    return done(s,I,[[('d_beacon',0,0),glow_pt(2.0,.36,RD)],[('d_wires',0,0)]])
# ── 하늘에 서려는 자: 여섯 뿔 별로 모이는 일곱 가닥 검은 신호 ───────────────────────────────
def ep1b08():
    s=wide('ep1b08','p2s',92,dict(a_core=2,a_wall=18,a_elec=26,a_case=12,a_chair=10,a_sig=24,a_glamp=30),0x4a4538,[1.13,1.0,.72],1.80,1.60,any=1,far={'a_wall':2.0,'a_chair':7});z=s.z;boss(s,'sin-pride:')
    emb(s,'p2-hexa',15.6,12.6,5.8,GD,.16)
    for x,y,r in((16.0,33.0,5.4),(87.6,54.0,6.2),(57.6,58.4,3.3),(31.0,85.0,3.5),(72.4,21.6,3.6),(51.0,31.6,3.5)):emb(s,'p2-hexa',x,y,r,GD,.11)
    c=s.near(38.5,28.2,[('a_core',0,0),glow_pt(4.0,.48,BL,0)],4);c2=s.near(86.0,9.0,[('a_core',0,0),glow_pt(4.0,.48,BL,0)],4)
    # 일곱 신호선: 저마다 다른 데서 시작해 복도를 나란히 돌아 뇌 모양 코어로 모인다
    e=(c[0],c[1]+1.15);bundle(s,[(88,56),(80,55),(72,54.4),(68,60),(66,69),(58,71),(44,71),(28,71),(16,69),(13.4,60),(13.4,48),(14.4,39),(20,33.4),(30,33),e],[.30,.10,.52,0,.18,.42,.62])
    e=(c2[0],c2[1]+1.15);bundle(s,[(39,24),(41,14),(49,8.6),(62,8.6),(75,8.8),(82,9.8),e],[0,.14,.05,.30]);bundle(s,[(87.6,44),(86.6,34),(86.2,22),e],[0,.18,.08])
    G=lamp_post(2.0,.40,GD,.45,.9)
    wl=('wall',4.4,2,lambda p,h:[p('a_wall',1.1),p('a_wall',3.2)],lamp_post(2.4,.36,BL,2.1,1.0));cs=('case',3.0,2,lambda p,h:[p('a_case',.7),p('a_glamp',1.8),p('a_elec',2.5)],lamp_post(2.0,.40,GD,1.8,.9));ch=('chair',2.8,2,lambda p,h:[p('a_chair',.85),p('a_elec',2.2)],lamp_post(2.0,.34,BL,2.2,.9));sg=('sig',1.0,2,lambda p,h:[p('a_sig',.5)],lamp_post(1.8,.34,BL,.5,.9));gl=('gl',.9,2,lambda p,h:[p('a_glamp',.45)],G);el=('elec',2.2,2,lambda p,h:[p('a_elec',.5),p('a_glamp',1.6)],lamp_post(2.0,.40,GD,1.6,.9))
    halls(s,[wl,cs,ch,sg,el],[sg,gl,el,cs],cov=.56,cap=6,skip=(0,));fill(s,(9,64,76,79),[wl,cs,ch,sg,el],.44,6);fill(s,(31,2,93,40),[wl,cs,ch,sg,el],.44,10)
    I=[[('a_glamp',0,0),glow_pt(2.0,.42,GD)],[('a_elec',0,0),glow_pt(1.7,.30,BL)],[('a_sig',0,0),glow_pt(1.8,.34,BL)],[('a_case',0,0)]]
    return done(s,I,[[('a_glamp',0,0),glow_pt(2.0,.42,GD)],[('a_sig',0,0),glow_pt(1.8,.34,BL)]])
# ── 불을 지른 남자: 탄 호텔. 청소 수레와 아이들 몫 도시락, 회장의 책상 ──────────────────────────
def ep1b07():
    s=wide('ep1b07','p2f',93,dict(a_feast=9,a_mop=10,a_lunch=9,a_beam=20,a_exit=26,a_bell=10,a_desk7=4),0x2c211c,[1.22,.975,.60],1.80,1.60,any=1,far={'a_feast':9,'a_desk7':16,'a_mop':9,'a_lunch':7});z=s.z;boss(s,'sin-art:ep1b07:')
    for x,y,r in((16.4,33.4,5.6),(88.0,54.0,6.2),(42.0,37.0,6.0),(56.0,60.0,5.4)):emb(s,'p2-crest',x,y,r,EM,.10)
    for P in([(77,53),(70,55),(66,60),(60,63),(50,62)],[(36,56),(36,66),(30,71),(22,72)],[(24,76),(24,84),(24,92)],[(58,26),(52,18),(52,8)],[(74,11),(82,11),(91,11)],[(86,32),(88,38),(88,46)],[(4,31),(10,36),(20,40),(26,34)]):path(s,'p2-char',P,3.0,fade=3)
    patch(s,'p2-burn-a',[(71.4,69,3.6),(35,85,3.6),(48,79,3.4),(63.6,20,3.4),(48,42,4.0),(9.6,47.6,3.4),(93,24,3.2),(16.4,16.2,2.6),(79,9,3.0)]);patch(s,'p2-burn-b',[(59,86,3.6),(24,97,2.8),(33,32,3.6),(38.6,17,3.4),(81,36,3.6),(11,58,3.2),(22.4,28.6,3.0),(94,48,3.0)]);patch(s,'p2-ash',[(68,77,2.8),(40,63,2.8),(52,31,3.0),(74.6,23,2.6),(87,24,2.6),(6,37,2.8),(20,47,2.8),(28,88,2.4)],a=.85)
    # 회장의 책상은 가장 안쪽 큰 방에, 세 아이 몫의 도시락은 저마다 다른 방에
    pick(s,38,31.0,[('a_desk7',0,0),glow_pt(2.6,.40,EM)],3.6)
    for x,y in((91,70),(8,45),(36,80),(63,14),(94,34)):s.near(x,y,[('a_lunch',0,0),glow_pt(1.8,.36,FI)],3)
    for x,y in((54,55),(72,47.6),(14,28),(83,48),(24,72),(83.4,9.6)):s.near(x,y,[('a_mop',0,0)],3)
    E=lamp_post(1.8,.34,0x8af0b4,.4,.9)
    fe=('feast',4.0,2,lambda p,h:[p('a_feast',1.0),p('a_bell',3.2)],lamp_post(2.2,.40,FI,1.0,1.1));bm=('beam',2.6,2,lambda p,h:[p('a_beam',1.25)],lamp_post(2.0,.36,EM,1.2,1.0));mo=('mop',2.7,2,lambda p,h:[p('a_mop',.8),p('a_exit',2.1)],lamp_post(1.8,.34,0x8af0b4,2.1,.9));ex=('exit',.8,2,lambda p,h:[p('a_exit',.4)],E);be=('bell',2.4,2,lambda p,h:[p('a_bell',.7),p('a_exit',1.9)],lamp_post(1.8,.34,0x8af0b4,1.9,.9))
    halls(s,[fe,bm,mo,be,ex],[bm,ex,be,mo],cov=.50,cap=4,skip=(0,))
    I=[[('a_beam',0,0),glow_pt(2.0,.34,EM)],[('a_exit',0,0),glow_pt(1.8,.34,0x8af0b4)],[('a_bell',0,0)],[('a_feast',0,0),glow_pt(2.0,.38,FI)]]
    return done(s,I,[[('a_exit',0,0),glow_pt(1.8,.34,0x8af0b4)],[('a_beam',0,0),glow_pt(2.0,.34,EM)]])
# ── 붉은 하이힐: 문을 열어도 다시 무대. 실은 모두 거인의 손으로 이어진다 ────────────────────────
def ep1b05():
    s=wide('ep1b05','p2r',94,dict(a_seats=30,a_mask=9,a_hand=2,a_spot=26,a_vanity=9,a_rail=9,a_shoe=6,a_curt=20),0x2c1416,[1.40,.90,.66],1.85,1.50,any=1,far={'a_mask':9,'a_shoe':9,'a_vanity':7,'a_rail':7,'a_curt':3.4});z=s.z;boss(s,'sin-art:ep1b05:','r406:ep1b05:')
    for P in([(90,60),(86,54),(78,56),(70,57),(57,56),(44,57),(32,57)],[(80,72.6),(66,72.6),(50,72.6),(34,72.6),(18,72.6),(8,76)],[(14,68),(14,58),(14,47),(15,38)],[(30,33),(38,31),(41,22),(42,12)],[(38,9.6),(54,9.6),(70,9.6),(84,9.6),(94,7)],[(87,14),(87,26),(87,38),(87,47)]):path(s,'p2-carpet',soft(P),2.8,fade=2.5,n=1)
    for x,y,r in((16.0,33.0,5.6),(69.6,51.4,4.4),(12.6,80.6,5.0),(87.6,5.8,4.6),(74.0,81.0,4.6)):emb(s,'p2-stage',x,y,r,GD,.10)
    for x,y in((57,52),(44,52),(28,70),(43,69.4),(58,69),(74,35),(33,8.6),(56,16),(71,18),(28,47),(6,47),(6,61),(90,71),(90,22),(47,40),(79,20)):patch(s,'p2-spot',[(x,y,2.6)],z=3,a=.8)
    s.near(72.6,47.4,[('a_hand',0,0),glow_pt(3.6,.46,LR,0)],3);s.near(8.0,76.4,[('a_hand',0,0),glow_pt(3.6,.46,LR,0)],3.4)
    for x,y in((57,52),(28,47),(74,35),(47,40),(90,71),(71,18)):s.near(x,y,[('a_shoe',0,0),glow_pt(2.0,.46,LR)],2.4)
    se=('seats',4.6,2,lambda p,h:[p('a_seats',1.1),p('a_seats',3.4)]);ms=('mask',2.6,2,lambda p,h:[p('a_mask',.75),p('a_spot',2.0)],lamp_post(2.0,.42,FI,2.0,1.0));va=('vanity',2.4,2,lambda p,h:[p('a_vanity',.75),p('a_spot',1.9)],lamp_post(2.0,.42,FI,.75,.9));ra=('rail',2.8,2,lambda p,h:[p('a_rail',.95),p('a_spot',2.3)],lamp_post(1.9,.38,FI,2.3,.9));cu=('curt',2.4,2,lambda p,h:[p('a_curt',1.2)],lamp_post(1.8,.28,LR,1.2,1.0));sp=('spot',.9,2,lambda p,h:[p('a_spot',.45)],lamp_post(2.0,.42,FI,.45,1.0));s1=m1('seat1','a_seats',1.1)
    halls(s,[se,ms,va,ra,cu,sp],[s1,sp,cu,va],cov=.54,cap=4,skip=(0,))
    I=[[('a_seats',0,0)],[('a_spot',0,0),glow_pt(2.0,.42,FI)],[('a_seats',0,0),('a_seats',0,1.5)],[('a_curt',0,0)],[('a_mask',0,0)]]
    return done(s,I,[[('a_spot',0,0),glow_pt(2.0,.42,FI)],[('a_seats',0,0)]])
# ── 탐식의 주방: 안쪽으로 갈수록 타일이 위벽으로 바뀐다 ────────────────────────────────
def ep1b04():
    s=wide('ep1b04','p2k',95,dict(d_bin=18,d_range=10,d_plates=16,d_cold=9,d_fold=16,d_notes=6,d_pass=12,d_cart=20),0x3a3c38,[1.03,1.04,.68],1.42,1.42,far={'d_range':5,'d_cold':8,'d_notes':12});z=s.z;boss(s,'sin-art:ep1b04:')
    # 위장은 입구에 없다. 안쪽으로 갈수록 넓게 번진다
    c0=s.commit;s.commit=lambda L:not any(q[0]=='d_fold' and q[1]>68 for q in L) and c0(L)
    patch(s,'p2-gut-a',[(16,33,6.2),(19,57,6.4),(52,58,4.6),(43,91,3.8),(40,32,4.8),(64,16,3.6),(64.6,82,2.8)],raw=1,color=0xdcd8d0);patch(s,'p2-gut-b',[(8,64,5.0),(30,48,5.0),(41,10,4.6),(10,93,4.4),(27,94,3.8),(44,79,3.4),(66,95,2.6),(66,65,3.2),(88,31,2.4)],raw=1,color=0xdcd8d0)
    patch(s,'p2-plates',[(49,48,3.0),(27,64,2.8),(12,76,2.8),(57,91,2.8),(66,33,2.8),(88,10,2.8),(33,20,2.4)]);patch(s,'p2-drain',[(42,65,1.3),(8,49,1.3),(33,57,1.3),(70,73.6,1.3),(24,77.6,1.2),(82,50,1.3),(93,59,1.2),(49,32,1.2),(84,25,1.2),(47,14,1.2),(82,14,1.2),(8,31,1.2)],z=3)
    glow_at(z,88.0,53.6,9.0,.34,0xf2ead6);glow_at(z,81.0,56.0,6.0,.24,0xf2ead6)   # 입구만은 아직 깨끗한 주방이다
    for x,y in((52,60),(23,60),(60,55),(14,52),(47,88),(66,78),(8,90),(64,12)):s.near(x,y,[('d_fold',0,0)],3.6)
    for x,y in((66,48),(30,46),(38,76),(86,8),(84,50)):s.near(x,y,[('d_notes',0,0),glow_pt(1.9,.34,WM)],3)
    # 넓은 두 주방 한가운데: 배식대와 접시 더미가 섬처럼
    for x,y in((46.6,53),(57,48),(66,60),(26,52),(14,62),(29,57)):s.near(x,y,[('d_pass',0,0),glow_pt(2.0,.36,WM)],3)
    rg=('range',4.8,2,lambda p,h:[p('d_range',1.15),p('d_pass',3.5)],lamp_post(2.2,.40,FI,1.15,1.1),lamp_post(2.0,.36,WM,3.5,1.1));pl=('plates',2.9,2,lambda p,h:[p('d_plates',.8),p('d_cart',2.1)]);co=('cold',3.0,2,lambda p,h:[p('d_cold',.8),p('d_bin',2.4)],lamp_post(1.9,.32,IC,.9,1.1));bn=('bin',2.4,2,lambda p,h:[p('d_bin',.55),p('d_cart',1.7)]);p1=m1('pl1','d_plates',.75);fo=m1('fold','d_fold',1.1);ct=m1('cart','d_cart',.7)
    halls(s,[rg,pl,co,bn,fo],[p1,ct,bn,pl],cov=.54,cap=5,skip=(0,));fill(s,(2,42,38,71),[rg,pl,co,bn,fo],.44,7);fill(s,(40,42,75,72),[rg,pl,co,bn,fo],.44,7)
    I=[[('d_cart',0,0)],[('d_plates',0,0)],[('d_bin',0,0)],[('d_fold',0,0)],[('d_pass',0,0),glow_pt(1.9,.34,WM)]]
    done(s,I,[[('d_cart',0,0)],[('d_bin',0,0)],[('d_plates',0,0)]]);drop_in(s,'d_plates',*BR_);return s   # 보스 방의 큰 옛 진열장 곁에 작은 선반이 홀로 서지 않게
# ── 금이 간 안경: 줄 하나 어긋나지 않는 집. 사진 하나만 긁혀 있다 ─────────────────────────────
def ep1b03():
    s=wide('ep1b03','p2h',96,dict(d_photo=5,d_mirror=20,d_snake=7,d_sofaw=16,d_dine=16,d_shard=12,d_wlamp=46,d_vitr=20,d_specs=3),0x565a5e,[.90,1.05,1.03],1.34,1.42,any=1,far={'d_photo':18,'d_mirror':6,'d_snake':12,'d_specs':20,'d_sofaw':6,'d_dine':6,'d_vitr':5});z=s.z;boss(s,'sin-art:ep1b03:')
    R={r[0]:r[1:] for r in s.rooms}
    for k in(3,2,8,12,15,18,21,27,31,37,35,41,45,49,53,57):
        if k not in R:continue
        x0,y0,x1,y1=R[k];x,y=(x0+x1)/2,(y0+y1)/2;r=min(4.6 if k in(2,3) else 3.6,min(x1-x0,y1-y0)/2-1.0);emb(s,'p2-rug',x,y,round(r,1))
    for k in(5,14,23,30,33,40,47,55,24):
        if k in R:x0,y0,x1,y1=R[k];patch(s,'p2-shards',[((x0+x1)/2,(y0+y1)/2,2.8)],z=3)
    for x,y in((60,93),(27,56),(93,29),(44,5)):s.near(x,y,[('d_snake',0,0),glow_pt(1.8,.26,GR)],2.6)
    for x,y in((5,56),(88,45)):s.near(x,y,[('d_specs',0,0),glow_pt(2.0,.44,WM)],2.4)
    L_=lambda u:lamp_post(2.0,.40,SK,u,.9)
    so=('sofa',3.4,2,lambda p,h:[p('d_sofaw',1.1),p('d_wlamp',2.8)],L_(2.8));vi=('vitr',2.3,2,lambda p,h:[p('d_vitr',.75),p('d_wlamp',1.8)],L_(1.8));mi=('mirror',2.2,2,lambda p,h:[p('d_mirror',.7),p('d_wlamp',1.7)],L_(1.7));di=('dine',2.0,2,lambda p,h:[p('d_dine',1.0)],lamp_post(1.9,.34,SK,1.0,1.0));ph=('photo',1.6,2,lambda p,h:[p('d_photo',.8)],lamp_post(2.0,.42,SK,.8,.9));wl=('wl',.7,2,lambda p,h:[p('d_wlamp',.35)],L_(.35))
    halls(s,[so,vi,mi,di,ph],[wl,vi,mi,di],cov=.46,cap=2,skip=(0,))
    I=[[('d_wlamp',0,0),glow_pt(2.0,.40,SK)],[('d_vitr',0,0)],[('d_shard',0,0)],[('d_mirror',0,0)],[('d_dine',0,0)]]
    done(s,I,[[('d_wlamp',0,0),glow_pt(2.0,.40,SK)],[('d_vitr',0,0)],[('d_shard',0,0)]]);drop_in(s,'d_vitr',*BR_);return s
# ── 나태의 집: 쓰레기 더미 사이로 난 외길, 비닐 틈의 아침 ────────────────────────────────
def ep1b02():
    s=wide('ep1b02','p2t',97,dict(d_heap=40,d_fridge=8,d_slump=9,d_rbed=5,d_vinyl=15,d_mail=14,d_tele=8),0x37301f,[1.13,1.01,.60],1.55,1.50,any=1,far={'d_fridge':9,'d_slump':7,'d_rbed':15,'d_tele':9,'d_vinyl':5});z=s.z;boss(s,'sin-art:ep1b02:')
    # 입구에서 집결지까지 한 줄로 이어진 길을 먼저 놓고, 그 양옆에 더미를 이어 쌓는다
    n0=len(z.d['line']);s.tree(s.gate(),[(88.0,57.0)],0,3.2,1,wig=.10,near=3.2,n=4);MAIN=[np.array(l[3]).reshape(-1,2)[::4].tolist() for l in z.d['line'][n0:]][0];del z.d['line'][n0:];WAY=[soft(MAIN,2)];path(s,'p2-path',WAY[0],3.2,fade=2.5,n=1)
    for P in([(15,41),(22,46),(32,48),(42,48)],[(87,44),(87,34),(89,24),(89,14)],[(72,36),(72,26),(73,20)],[(40,10),(52,9.6),(64,9.4),(74,10)],[(27,83),(24,90),(18,95)],[(32,33),(42,33),(56,33)]):WAY.append(soft(P));path(s,'p2-path',WAY[-1],3.2,fade=2.5,n=1)
    patch(s,'p2-papers',[(34,87,3.4),(48,84,3.0),(16,33,3.8),(38,21,3.0),(66,72.6,2.6),(92,8,3.0),(58,20,2.8),(76,79,2.8),(93,73,2.8),(8,48,2.8)],z=3);patch(s,'p2-grime-a',[(20,86,3.6),(9,68,3.0),(75,32,3.4),(47,20,3.0),(94,24,2.8),(58,56.6,2.6),(23.4,15,2.4)]);patch(s,'p2-grime-b',[(32,95,3.2),(45,62,3.2),(68,22,3.0),(33,9,2.8),(86,4.6,2.8),(12,56.6,2.8),(20,31,2.8),(89,52,3.2)])
    # 쓰레기 바닥: 길만 비워 두고 방의 가장자리마다 두껍게 깔렸다
    for i,(x,y,r) in enumerate(((94,50.6,4.0),(79,63,4.4),(69,52,3.8),(56,54,4.4),(44,64,4.6),(33,55,4.0),(20,64,4.4),(9,53,3.8),(66,66,4.2),(54,78,4.4),(41,78,4.2),(30,67,4.0),(17,78,4.4),(5,66,3.4),(27,41,4.0),(38,43,4.2),(48,53,3.4),(92,38,3.8),(83,28,4.0),(94,18,3.8),(77,31,4.0),(67,25,3.8),(46,5,3.8),(58,14.6,4.0),(70,5,3.8),(81,14,3.8),(21,88,4.2),(30,96,4.2),(12,92,3.8),(37,28,4.0),(50,38,4.0),(62,29,4.0),(22,30,3.6),(10,36,3.6),(20,16,3.0),(10,17,2.8))):patch(s,'p2-litter-'+'ab'[i%2],[(x,y,r)],z=2,a=.95,raw=1,color=0xd8d0c2,**({'turn':1} if i%3==0 else {}))
    SL=lambda s,w,u:z.decal(A+'p2-slit.webp',*((w.a0+u-.7,w.n+.3,w.a0+u+.7,w.n+5.3) if w.side=='top' else (w.n+.3,w.a0+u-.7,w.n+5.3,w.a0+u+.7)),z=3,a=.85,**({'turn':90} if w.side=='top' else {}))
    vi=('vinyl',1.9,3,lambda p,h:[p('d_vinyl',.95)],lamp_post(2.0,.40,GD,1.0,1.4));he=('heap',4.4,2,lambda p,h:[p('d_heap',1.1),p('d_heap',3.15)]);fr=('fridge',2.9,2,lambda p,h:[p('d_fridge',.75),p('d_mail',2.1)],lamp_post(1.9,.34,IC,.75,1.0));sl=('slump',3.3,2,lambda p,h:[p('d_slump',1.1),p('d_tele',2.7)],lamp_post(2.0,.42,TE,2.7,1.0));be=('bed',2.2,2,lambda p,h:[p('d_rbed',1.1)]);h1=m1('heap1','d_heap',1.15);ma=m1('mail','d_mail',.65)
    halls(s,[vi,he,fr,sl,be,vi],[vi,h1,ma],cov=.56,cap=4,skip=(0,))
    I=[[('d_heap',0,0)],[('d_mail',0,0)],[('d_slump',0,0)],[('d_tele',0,0),glow_pt(2.0,.40,TE)]]
    done(s,I,[[('d_mail',0,0)],[('d_heap',0,0)]]);print('더미 줄',banks(s,WAY[:1],2.35,2.5,[p for w in WAY[1:] for p in w]))
    # 둔덕 위로 도시락·영수증·봉지가 솟은 더미를 잇따라 얹는다(길 한가운데 1칸은 비운다)
    k=0;HP=[]
    for f in [f for f in z.d['flow'] if 'p2-bank' in f[0]]:
        for x,y in list(zip(f[4][::2],f[4][1::2])):
            if all(math.hypot(x-a,y-b)>=2.5 for a,b,_ in HP) and min(math.hypot(x-a,y-b) for a,b in WAY[0])>2.0:HP.append((x,y,1.72+.30*(k*7%5)/4));k+=1
    for i,(x,y,r) in enumerate(HP):patch(s,'p2-litter-'+'ab'[i%2],[(x,y,r)],z=2,a=.95,raw=1,color=0xe6ded0,**({'turn':1} if i%3==1 else {}))
    # 솟은 더미의 앞쪽 아래 그늘: 납작한 종이 무늬가 아니라 부푼 둔덕으로 보이게
    for x,y,r in HP:z.d.setdefault('shade',[]).append([round(x+.05*r,2),round(y+.05*r,2),round(x+.72*r,2),round(y+.72*r,2),.62,1])
    print('둔덕 더미',len(HP));return s
# ── 솔로몬의 봉인식: 검은 바다 위에 뜬 일흔두 인장 ─────────────────────────────────────
def ep1b01():
    s=wide('ep1b01','p2b',98,dict(d_link=2,d_seal=20,d_sealb=26,d_shade=5,d_shadeb=5,d_wave=16,d_vial=6,d_buoy=20,d_chain=16),0x2c3a46,[.66,1.04,1.36],1.78,1.55,any=1,far={'d_shade':11,'d_shadeb':11,'d_vial':10,'d_wave':5});z=s.z
    emb(s,'p2-seal72',39.4,72.4,8.6,BL,.16);emb(s,'p2-seal72',64.4,21.0,8.0,BL,.16);emb(s,'p2-seal72',15.6,12.6,5.8,BL,.14);emb(s,'p2-seal72',16.2,33.2,5.0,BL,.10);emb(s,'p2-seal72',87.6,54.0,6.0,BL,.12)
    s.near(39.0,66.0,[('d_link',0,0),glow_pt(3.8,.46,TL,0)],3);s.near(64.0,14.6,[('d_link',0,0),glow_pt(3.8,.46,TL,0)],3)
    # 인장석은 큰 문장을 둥글게 두른다
    for cx,cy,R in((39.4,72.4,9.4),(64.4,21.0,8.8)):
        for i in range(12):a=i*math.pi/6+.26;s.near(cx+R*math.cos(a),cy+R*math.sin(a),[(('d_seal','d_sealb')[i%2],0,0),glow_pt(1.7,.28,GD)],1.8)
    for P in([(78,56),(68,54),(56,54),(46,53),(36,53)],[(29,56),(28,46),(28.6,38)],[(60,60),(60,68),(58,76)],[(34,33),(42,33),(48,34)],[(88,42),(88,34),(82,32)],[(18,76),(18,84),(20,90),(30,90)],[(38,90),(48,90),(54,90)],[(66,6),(76,6),(84,8)]):path(s,'p2-wave',P,3.2,.9,fade=3,speed=.02)
    patch(s,'p2-ripple-a',[(17,72,4.2),(50,91,4.0),(47,31,4.0),(82,12,3.8),(60,73,3.6),(27,53,3.8)]);patch(s,'p2-ripple-b',[(85,33,4.0),(48,10,4.0),(61,35,3.6),(28,90,3.4),(70,55,3.4),(81,22,3.4)])
    se=('seal',4.0,2,lambda p,h:[p('d_seal',1.0),p('d_sealb',3.0)],lamp_post(2.0,.32,GD,1.9,1.0));wa=m1('wave','d_wave',1.1,lamp_post(1.9,.28,BL,1.1,1.0));ch=('chain',2.6,2,lambda p,h:[p('d_chain',.75),p('d_buoy',2.0)],lamp_post(2.0,.40,TL,2.0,.9));bu=('buoy',.9,2,lambda p,h:[p('d_buoy',.45)],lamp_post(2.0,.40,TL,.45,.9));sh=('shade',2.0,2,lambda p,h:[p('d_shade',.95)],lamp_post(1.8,.26,BL,.95,1.0));sj=('shadeb',2.0,2,lambda p,h:[p('d_shadeb',.95)],lamp_post(1.8,.26,BL,.95,1.0));vl=('vial',1.6,2,lambda p,h:[p('d_vial',.8)],lamp_post(1.8,.36,TL,.8,.9))
    halls(s,[se,wa,ch,sh,sj,vl],[ch,bu,wa,se],cov=.54,cap=5)
    I=[[('d_buoy',0,0),glow_pt(2.0,.40,TL)],[('d_wave',0,0)],[('d_sealb',0,0),glow_pt(1.7,.28,GD)],[('d_chain',0,0)]]
    return done(s,I,[[('d_buoy',0,0),glow_pt(2.0,.40,TL)],[('d_sealb',0,0),glow_pt(1.7,.28,GD)],[('d_wave',0,0)]])
# ── 쉼터: 사라진 귀환자(빈 캡슐과 울리지 않은 경보) ─────────────────────────────────────
KW=dict(pools=0,yard=0,road=0,mood='memory',air={'fog':{'k':0},'motes':False})
def restEp1b():
    s=Sq('restEp1b','p2v',99,most=dict(d_capsule=9,d_waves=6,d_alarm=9,h_plant=3,h_cabinet=4,h_bench=3,h_iv=4),cap=0x5e6a6e,**KW,hue=[.84,1.06,1.06],tone={'floor':[1.24]*3,'wall':[1.22]*3,'cap':[1.1]*3});z=s.z;s.apron(.6,4.2)
    emb(s,'p2-wave2',15.6,16.4,4.0,TL,.14);emb(s,'p2-wave2',15.6,30.2,4.2,TL,.10)
    lane(s,'p2-line',[(25.0,15.0),(53.0,15.0)],1.5,a=.92,keep=0);lane(s,'p2-line',[(26.0,31.4),(53.0,31.4)],1.5,a=.92,keep=0)
    al=('alarm',.9,2,lambda p,h:[p('d_alarm',.45)],lamp_post(1.8,.36,RD,.45,.9));cp=('caps',2.2,2,lambda p,h:[p('d_capsule',1.1)],lamp_post(2.1,.40,TL,1.1,1.1));wv=('waves',2.0,2,lambda p,h:[p('d_waves',1.0)],lamp_post(2.0,.38,TL,1.0,1.0));cb=('cab',1.8,2,lambda p,h:[p('h_cabinet',.9)]);bn=('bench',2.4,2,lambda p,h:[p('h_bench',1.2)]);pl=('plant',1.2,2,lambda p,h:[p('h_plant',.6)])
    # 빈 캡슐은 칸 안이 아니라 칸 입구에 나란히: 앞벽에 가리지 않는다
    for x in(26,32,38,44,50):s.near(x,12.0,[('d_capsule',0,0),glow_pt(2.1,.40,TL)],1.4)
    for i,r in enumerate(s.rooms):s.fill(r[1:],[wv,cp,al,cb,bn,pl],cover=.55,cap=4)
    rest(s,[[('d_alarm',0,0),glow_pt(1.8,.36,RD)],[('d_waves',0,0),glow_pt(1.9,.36,TL)]],[[('d_alarm',0,0),glow_pt(1.8,.36,RD)]],limit=5.0,n_=2);return s
# ── 쉼터: 기억하지 못하는 사람(상담실, 지하 예배당) ────────────────────────────────────
def dreamRest():
    s=Sq('dreamRest','p2q',100,most=dict(d_prayer=8,d_stand=6,d_talk=4,h_plant=4,h_armchair=3,u_pew=6,u_lamp=6,u_altar=1,h_cabinet=2,d_sealb=0),cap=0x4d3a2a,**KW,hue=[1.22,.96,.76],tone={'floor':[1.30]*3,'wall':[1.28]*3,'cap':[1.1]*3});z=s.z;s.apron(.6,4.2)
    cover(s,'p2-chapel',lambda x,y:y>=25 and x>=12 and not(x<24 and y<33));emb(s,'p2-prayer',43.9,30.2,2.7,GD,.14)
    for x,y,r in((15.6,16.2,3.6),(30.2,13.6,3.0),(43.2,13.6,2.8),(15.6,28.2,2.8)):emb(s,'p2-rugq',x,y,r)
    lane(s,'p2-pray',[(43.9,33.6),(43.9,41.8)],1.7,a=.92,keep=0,fade=1.5)
    pick(s,14.6,36.6,[('u_altar',0,0),glow_pt(2.8,.42,FI,0)],3)
    tk=('talk',2.0,2,lambda p,h:[p('d_talk',1.0)],lamp_post(2.0,.40,FI,1.0,1.0));ac=('arm',2.0,2,lambda p,h:[p('h_armchair',.9)]);pl=('plant',1.2,2,lambda p,h:[p('h_plant',.6)]);la=('lamp',1.0,2,lambda p,h:[p('u_lamp',.5)],lamp_post(2.0,.40,FI,.5,.9));cb=('cab',1.8,2,lambda p,h:[p('h_cabinet',.9)]);pr=('pray',1.4,2,lambda p,h:[p('d_prayer',.7)],lamp_post(1.8,.32,GD,.7,.9));st=('stand',1.3,2,lambda p,h:[p('d_stand',.65)],lamp_post(1.9,.40,FI,.65,.9));pw=('pew',2.2,2,lambda p,h:[p('u_pew',1.1)])
    for r in s.rooms:s.fill(r[1:],[pr,st,pw] if r[2]>=25 and r[1]>12 else [tk,ac,pl,la,cb],cover=.56,cap=4)
    rest(s,[[('u_lamp',0,0),glow_pt(2.0,.40,FI)],[('d_stand',0,0),glow_pt(1.9,.40,FI)]],[[('u_lamp',0,0),glow_pt(2.0,.40,FI)]],limit=5.0,n_=2);return s
ALL=dict(ep1b09=ep1b09,ep1b08=ep1b08,ep1b07=ep1b07,ep1b05=ep1b05,ep1b04=ep1b04,ep1b03=ep1b03,ep1b02=ep1b02,ep1b01=ep1b01,restEp1b=restEp1b,dreamRest=dreamRest)
if __name__=='__main__':
    for k in [a for a in sys.argv[1:] if a in ALL] or list(ALL):
        s=ALL[k]();s.report();preview(s.z,f'/tmp/w/r17/pv_{k}.jpg',f'{TILES}/{s.z.look}.webp',s=.34,tone=(.8,.8,.8))
