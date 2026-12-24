# 사몽 S-05·S-06·S-07 의 광장(B)·정화의 코어 길(D)·호위 길(G) 아홉 구역.
#  정본에서 본 구역이 아직 쓰지 않은 장면을 골랐다: 막차가 끊긴 눈 네거리 · 신문지만 온전히 남은 불탄 거리 · 둘이 걷다 한 사람만 남은 눈길 · 떨어진 원반 · 골격을 찍어 내던 공장 · 유도등 눈밭 · 의자 하나뿐인 둥근 식탁 · 여섯 유품의 빛 · 금 간 거울에서 열린 문까지
import re
from setkit import *
import z_s06 as A
from z_s06 import Slots,must,keepof,D
from z_s05 import mat_
from relax import relax
from z_s02 import light
LC=A.LC
def col(h,q=1.0): LC[h]=tuple(round((int(h[i:i+2],16)/255)**1.35*q,2) for i in(1,3,5));return h
SNOWL=col('#a8c0e6');WIND=col('#ffbe6a');TRAM=col('#ffcf86');EMB=col('#ff7a34');EMB2=col('#ff9a4c');DUSK=col('#c8a890');MOONB=col('#8fb0f4');HOME=col('#ffc070');SNOWM=col('#b6c8ee')
BEAM=col('#cfeaff');CYAN=col('#74dcf0');GLASS=col('#a6cfe0');FAC=col('#9fd8c4');FACB=col('#86bcc8');STOP=col('#ff5a3c');AURO=col('#74f0b0');BEAC=col('#5cf09a');BUNK=col('#ffb866');ICEL=col('#9cc8e8')
CAND=col('#ffc27c');WINE=col('#d88a86');R0=col('#ff8a96');R1=col('#8ee6a0');R2=col('#80aaff');R3=col('#ffd874');R4=col('#ff9e58');R5=col('#c090ff');SILV=col('#b4cce0');SILV2=col('#d4e4ee');PLAT=col('#e2fff4')
PACK=[(r'xe_snowtram','reset145'),(r'xe_(streetclock|snowrick|sentrybox|suitcase|snowwall)','reset146'),(r'xe_(charfront|bentwire|newsstand|firebell)','reset147'),(r'xe_(litresid|darkresid)','reset148'),(r'xe_(saucer|shard)','reset149'),(r'xe_(searchlight|sonichorn|sensormast|sled)','reset150'),
 (r'xe_(robotarm|partbin|stoplamp)','reset151'),(r'xe_(hangframe|stampgate)','reset152'),(r'xe_(beacon|bunkermouth|iceblock)','reset153'),(r'xe_(roundtable|onechair)','reset154'),(r'xe_maskpole','reset155'),(r'xe_(relic|shade)','reset156'),(r'xe_(mirror|veilmirror|clothtable)','reset157'),(r'','reset158')]
NAME={'S-05-B':'xe_tramsnow','S-05-D':'xe_cinderpave','S-05-G':'xe_pathsnow','S-06-B':'xe_meltslab','S-06-D':'xe_epoxy','S-06-G':'xe_packice','S-07-B':'xe_framestone','S-07-D':'xe_nightstone','S-07-G':'xe_silverslab'}
CAP={'S-05-B':0x6f7a88,'S-05-D':0x211c1b,'S-05-G':0x707d92,'S-06-B':0x363b42,'S-06-D':0x27302f,'S-06-G':0x7c919f,'S-07-B':0x1d1519,'S-07-D':0x171b2e,'S-07-G':0x3c4751}
fid=lambda k:('sz173-' if k[-1]=='G' else 'sz162-')+k
LOOK={fid(k):f for k,f in NAME.items()}
C=30.5
def light(z,x,y,r=2.6,a=.28,c='#ffe6c4'): z.lamp(None,x,y,min(8,r),LC[c]);z.glow(x,y,round(min(7.9,r*1.05),2),round(min(6.4,r*.82),2),c,a)
def Z(k):
    i=fid(k);z=Zone(i,look=i,cap={'color':CAP[k],'plain':1});z.d['hide']=['r99:tree','r117:scene'];return z
MISS=[]
def W_(S,z,a,near,side,**k):
    n=a if re.match(r's\d_|x[ab]_|r[a-g]_|g_',a) else 'xe_'+a;p=S.wall(n,near,side,**{'maxd':2.8,**k})
    if not p: print('자리 없음',z.id,n,near,side,k.get('maxd',2.8),[tuple(round(v,1) for v in r[1:4]) for r in S.free(side,1.0)]);MISS.append((z.id,n,near,side,k.get('maxd',2.8),[tuple(round(v,1) for v in r[1:4]) for r in S.free(side,1.0)]))
    return p or (near[0],near[1])
def pol(a,r): t=math.radians(a);return round(C+r*math.cos(t),2),round(C+r*math.sin(t),2)
def over(z,n,cx,cy,w,h,**k): z.decal(D+n+'.webp',cx-w/2,cy-h/2,cx+w/2,cy+h/2,raw=1,z=1,**k)
def lane(t,d): return round(t+d/2,2),round(t-d/2,2)          # 길: t = 아래로 갈수록 커지는 자리, d = 화면 오른쪽(+)·왼쪽(-)
def dia(z,name,t0,t1,step,L,**k):
    t=t0
    while t<=t1+.01: mat_(z,name,t,t,L,L,raw=1,**k);t+=step
def snow(z,L,a=.9,c=None):                                        # 새로 쌓인 눈을 넓게 깐다
    for i,(x,y,w,h) in enumerate(L):
        w,h=w*1.22,h*1.22;z.decal(D+'xe_snowfield%d.webp'%(i%3),x-w/2,y-h/2,x+w/2,y+h/2,**{'raw':1,'a':a,**({'color':c} if c else {}),**({'turn':1} if (i//3)%2 else {})})
def end(z,e,dark,w=3.4,clue='wood'): z.d['clue']=clue;z.edge(w,e);z.d['dark']=dark;return z
# ---- S-05 지현을 기다리는 밤 ------------------------------------------------------------------------------
def s5b():
    """막차가 끊긴 눈 네거리: 전차 한 량이 엇갈린 선로 위에서 눈에 묻혔다. 가로등 하나 아래를 누가 밤새 맴돌았다"""
    z=Z('S-05-B');K=keepof(z);S=Slots(z,K);H=Slots(z)
    snow(z,[(*pol(a,q),w,h) for a,q,w,h in((20,17,14,11),(66,16,12,10),(112,19,13,11),(158,16,14,10),(206,17,13,11),(250,17,14,11),(296,17,13,12),(338,16,12,10),(45,24,12,10),(90,9,10,8),(0,8,9,8),(225,8,10,8))]);mat_(z,'xe_railcross',C,C,30,30,raw=1,a=.95);obj(z,'xe_snowtram',C-.4,C,pad=-.25);light(z,30.2,33.4,4.6,.15,TRAM);light(z,34.8,31.2,3.6,.13,TRAM)
    x,y=pol(128,11.4);mat_(z,'xe_waitring',x,y,6.4,6.4,raw=1);obj(z,'s5_lamppost',x,y,pad=-.06);light(z,x+.3,y+.5,5.0,.34,WIND)
    for k,p,s in((1,(25.4,3),'n'),(0,(35.0,3),'n'),(3,(3,26.0),'w'),(1,(3,35.2),'w'),(2,(58.4,52),'n')): W_(S,z,'s5_shop%d'%k,p,s,maxd=3.6)
    light(z,25.6,6.2,4.0,.36,WIND);light(z,35.2,6.2,4.0,.38,WIND);light(z,6.2,35.6,4.0,.32,WIND)
    for a,r,n in((312,19.8,'xe_streetclock'),(204,18.6,'xe_snowrick0'),(338,20.4,'xe_snowrick1'),(236,20.8,'s5_epole0'),(160,20.8,'s5_epole0'),(12,20.6,'s5_epole1'),(100,20.8,'s5_snowheap0'),(262,20.0,'s5_snowheap1'),(182,20.8,'s5_snowheap0'),(76,20.4,'s5_policebox')): x,y=pol(a,r);obj(z,n,x,y,pad=-.08)
    x,y=pol(312,19.8);light(z,x+.6,y+.8,3.2,.26,SNOWL);x,y=pol(76,20.4);light(z,x+.6,y+1.0,3.2,.28,WIND)
    for x,y,t in((44.4,40.2,0),(18.4,20.0,0),(41.6,18.0,1),(20.4,45.4,1),(60.0,58.6,0)): mat_(z,'snowdrift',x,y,6,4,a=.85)
    for x,y,r,a in((C,C,8.0,.18),(44.0,43.0,7.8,.18),(20.0,20.0,7.8,.18),(43.6,18.4,7.6,.17),(18.4,43.6,7.6,.17),(60.2,59.4,6.0,.22)): light(z,x,y,r,a,SNOWL)
    return end(z,.42,0x0a0e17,3.6,'steel')
def s5d():
    """불탄 전찻길: 양쪽 집이 다 타고 전찻줄은 엿가락이 되었다. 재 속에서 신문지 몇 장만 멀쩡하다"""
    z=Z('S-05-D');K=keepof(z);S=Slots(z,K);H=Slots(z)
    dia(z,'xe_ashrail',11,59,16,12.36);dia(z,'xe_ashrail1',19,51,16,12.36);over(z,'ashdrift',7.0,7.0,6.4,5.2,a=1);over(z,'ashdrift',8.0,6.0,4.6,4.0,a=.9)
    # 위: 가판이 있던 정류장
    W_(S,z,'charfront0',(11.8,3),'n',maxd=3.4);W_(S,z,'charfront1',(3,12.4),'w',maxd=3.4);obj(z,'xe_newsstand',*lane(21.6,9.8),pad=-.08);obj(z,'xe_bentwire1',*lane(19.4,-9.6),pad=-.10);obj(z,'s5_ashpile1',*lane(25.4,-11.6),pad=-.10)
    # 가운데: 무너진 집들
    W_(S,z,'charfront1',(31.2,11),'n',maxd=3.6);W_(S,z,'charfront0',(11,31.2),'w',maxd=3.6);obj(z,'xe_bentwire0',*lane(35.6,-9.4),pad=-.10);obj(z,'s5_burnbeam0',*lane(38.4,11.4),pad=-.10);obj(z,'s5_rubwall1',*lane(31.4,11.8),pad=-.10);obj(z,'s5_burnpost',*lane(41.6,-11.6),pad=-.04)
    # 아래: 종이 울리다 만 망루
    obj(z,'xe_firebell',*lane(50.6,10.4),pad=-.06);W_(S,z,'charfront0',(58.0,37),'n',maxd=3.8);W_(S,z,'charfront1',(37,58.0),'w',maxd=3.8);obj(z,'xe_bentwire1',*lane(56.4,-10.2),pad=-.10);obj(z,'s5_rubwall0',*lane(47.0,-11.6),pad=-.10);obj(z,'s5_charlamp',*lane(60.8,10.6),pad=-.06)
    for t,d in((15.4,5.4),(28.2,-7.2),(43.8,7.6),(53.0,-6.4),(35.0,6.8)): x,y=lane(t,d);j=t in(28.2,53.0,35.0);mat_(z,'xe_emberseam1' if j else 'xe_emberseam',x,y,*((4.6,4.8) if j else (5.4,4.4)),raw=1);light(z,x,y,3.6,.32,EMB)
    for t,d in((23.4,6.2),(18.0,-5.6),(33.2,-5.2),(40.0,3.8),(49.2,-5.6),(58.6,5.4)): j=t in(18.0,40.0,49.2);mat_(z,'xe_whitenews1' if j else 'xe_whitenews',*lane(t,d),*((3.6,3.0) if j else (4.0,3.3)),raw=1,**({'turn':1} if t in(33.2,49.2) else {}))
    for t,d in((13.4,-6.6),(38.0,-8.0),(47.4,8.2),(61.6,-5.4)): mat_(z,'ashdrift',*lane(t,d),6,4.4,a=.8)
    x,y=lane(21.6,9.8);light(z,x+.4,y+1.0,3.4,.30,EMB2);x,y=lane(50.6,10.4);light(z,x+.4,y+.9,3.6,.30,EMB2)
    for t,a in((60,.28),(47,.28),(33,.28),(18,.28)): light(z,t,t,8.0,a,DUSK)
    return end(z,.40,0x0c0706,3.2,'wood')
def s5g():
    """불 켜진 창으로 가는 눈길: 구두와 군화가 나란히 올라가다 가방 하나가 놓인 데서 한 사람 발자국만 남는다"""
    z=Z('S-05-G');K=keepof(z);S=Slots(z,K);H=Slots(z)
    snow(z,[(*lane(t,d),w,h) for t,d,w,h in((58,9,13,11),(58,-9,12,10),(48,7,12,11),(47,-9,13,10),(38,10,12,10),(37,-6,12,11),(27,8,13,10),(27,-9,12,10),(17,5,12,10),(17,-7,12,9),(64,0,10,9),(42,1,10,9),(32,1,10,9),(11.4,-3.6,10,8))])
    dia(z,'xe_twosteps',29,61,8,11.17);dia(z,'xe_onesteps',13,21,8,11.17)
    W_(S,z,'litresid',(13.4,3),'n',maxd=3.6,gap=.02);light(z,14.0,6.8,5.4,.36,HOME);x=z.d['props'][-1];mat_(z,'xb_spill',14.2,8.8,5.0,6.0,raw=1,a=.55,color=0xffb46a)
    obj(z,'xe_suitcase',*lane(26.6,6.4),pad=-.02);light(z,*lane(27.0,5.2),2.8,.28,SNOWM)
    W_(S,z,'snowwall',(3,13.6),'w',maxd=3.4);W_(S,z,'darkresid',(3,19.4),'w',maxd=3.6);obj(z,'xe_sentrybox',*lane(20.8,10.8),pad=-.08);obj(z,'s5_snowheap0',*lane(18.0,-9.2),pad=-.12)
    W_(S,z,'darkresid',(30.6,11),'n',maxd=3.8);W_(S,z,'snowwall',(11,31.0),'w',maxd=3.6);W_(S,z,'snowwall',(42,22),'n',maxd=3.8);W_(S,z,'s5_woodpile',(18,38.6),'w',maxd=3.8);obj(z,'s5_epole0',*lane(33.4,-10.8),pad=-.05);obj(z,'s5_jars',*lane(41.8,-11.4),pad=-.08);obj(z,'s5_snowheap1',*lane(35.4,11.0),pad=-.12)
    W_(S,z,'snowwall',(26,46.4),'w',maxd=3.8);W_(S,z,'snowwall',(57.4,37),'n',maxd=4.4);W_(S,z,'darkresid',(37,57.4),'w',maxd=4.2);obj(z,'s5_epole0',*lane(48.4,11.0),pad=-.05);obj(z,'s5_snowheap0',*lane(53.6,-10.4),pad=-.12);obj(z,'xe_sentrybox',*lane(58.0,10.8),pad=-.08)
    for t,d in((16.6,6.6),(30.2,-7.4),(44.6,7.6),(51.4,-6.8),(39.2,-7.8)): mat_(z,'snowdrift',*lane(t,d),6,4,a=.8)
    for t,a in((60,.14),(48,.17),(36,.20),(24.6,.24)): light(z,t,t,8.0,a,MOONB)
    x,y=lane(20.8,10.8);light(z,x+.4,y+1.2,3.2,.24,SNOWM);light(z,*lane(41,-10.2),4.4,.18,MOONB)
    return end(z,.38,0x070b16,3.2,'wood')
# ---- S-06 기계의 전쟁 ----------------------------------------------------------------------------------------
def s6b():
    """떨어진 원반: 도시 한복판이 파였다. 찢긴 외피가 둘레에 꽂혔고, 귀를 찢던 나팔은 이제 조용하다"""
    z=Z('S-06-B');K=keepof(z);S=Slots(z,K);H=Slots(z)
    mat_(z,'xe_impact',C,C,23,23,raw=1);obj(z,'xe_saucer',C-.3,C-.6,pad=-.35);light(z,31.4,33.6,5.4,.40,CYAN);light(z,27.4,28.4,3.6,.20,CYAN)
    for k,a,r in((0,122,12.6),(1,200,12.8),(2,328,12.8),(0,272,13.2),(1,14,13.2),(2,152,20.4)): x,y=pol(a,r);obj(z,'xe_shard%d'%k,x,y,pad=-.12)
    for k,a,r in((0,212,20.2),(1,312,20.4)): x,y=pol(a,r);obj(z,'xe_sonichorn%d'%k,x,y,pad=-.10)
    for k,a,r in((0,240,20.4),(1,344,20.4),(0,104,20.6)): x,y=pol(a,r);obj(z,'xe_searchlight%d'%k,x,y,pad=-.08);light(z,x+1.4,y+1.4,3.6,.34,BEAM)
    for n,p,s in(('s6_shop0',(27.0,3),'n'),('s6_shop3',(33.4,3),'n'),('s6_shop3',(3,27.0),'w'),('s6_shop0',(3,33.4),'w')): W_(S,z,n,p,s,maxd=3.8)
    for n,a,r in(('s6_cover1_n',76,20.6),('s6_cover0_w',178,20.6),('s6_carpile0_n',286,20.8)): x,y=pol(a,r);obj(z,n,x,y,pad=-.10)
    W_(S,z,'s6_cover0',(58.6,52),'n',maxd=3.6)
    for x,y in((27.2,8.0),(35.8,8.2),(8.2,27.0),(8.2,35.6),(43.8,41.8),(45.0,24.0),(20.2,44.4)): mat_(z,'xe_glassfall',x,y,4.8,4.0,raw=1)
    for x,y,r,a in((44.0,43.0,8.0,.28),(19.6,20.0,7.8,.26),(60.2,59.6,6.0,.28),(43.6,18.4,7.8,.26),(18.4,43.6,7.8,.26),(31,8.6,6.0,.22),(8.6,31,6.0,.20)): light(z,x,y,r,a,GLASS)
    return end(z,.44,0x070a10,3.6,'steel')
def s6d():
    """골격을 찍어 내던 공장: 벨트가 멈추고 팔이 굳었다. 이름 없는 쇠골격만 걸개에 줄지어 매달렸다"""
    z=Z('S-06-D');K=keepof(z);S=Slots(z,K);H=Slots(z)
    dia(z,'xe_belt',12,60,6,9.94);over(z,'xe_beltend',8.9,8.9,5.35,5.35)
    # 위: 찍던 자리
    W_(S,z,'stampgate',(12.4,3),'n',maxd=3.4);obj(z,'xe_stoplamp',*lane(17.0,8.6),pad=.0);x,y=lane(17.0,8.6);light(z,x+.4,y+.6,3.4,.44,STOP);W_(S,z,'partbin1',(3,12.0),'w',maxd=3.4) if 0 else obj(z,'xe_partbin1',*lane(15.6,-10.6),pad=-.04);W_(S,z,'s6_console0',(3,17.4),'w',maxd=3.6);obj(z,'xe_partbin0',*lane(22.0,10.4),pad=-.04);obj(z,'xe_robotarm2',*lane(24.0,-9.6),pad=-.10)
    # 가운데: 맞추던 자리
    W_(S,z,'hangframe0',(31.0,11),'n',maxd=3.8);W_(S,z,'hangframe1',(11,31.0),'w',maxd=3.8);obj(z,'xe_robotarm1',*lane(31.4,9.4),pad=-.10);obj(z,'xe_robotarm0',*lane(37.0,-9.6),pad=-.10);W_(S,z,'hangframe1',(38.8,18),'n',maxd=3.8);obj(z,'xe_partbin2',*lane(41.6,9.8),pad=-.04)
    # 아래: 내보내던 자리
    W_(S,z,'hangframe0',(26,46.4),'w',maxd=3.8);W_(S,z,'hangframe0',(57.4,37),'n',maxd=4.2);W_(S,z,'hangframe1',(37,57.4),'w',maxd=4.2);obj(z,'xe_robotarm1',*lane(47.4,9.6),pad=-.10);obj(z,'xe_robotarm2',*lane(52.4,-9.6),pad=-.10);obj(z,'s6_steelbundle',*lane(55.6,11.0),pad=-.08);obj(z,'xe_partbin0',*lane(59.6,-9.8),pad=-.04);W_(S,z,'s6_rack0',(50.6,30),'n',maxd=4.0)
    for t in range(12,61,6): light(z,t,t,7.6,.20,FAC)
    for x,y in((32.0,14.6),(14.6,32.0),(39.8,21.4),(58.4,40.6),(40.6,58.4)): light(z,x,y,3.8,.30,FACB)
    return end(z,.38,0x060b0b,3.2,'steel')
def s6g():
    """유도등 눈밭: 초록 등이 둘씩 짝지어 벙커의 따뜻한 문까지 데려간다. 하늘의 초록빛이 얼음에 어린다"""
    z=Z('S-06-G');K=keepof(z);S=Slots(z,K);H=Slots(z)
    snow(z,[(*lane(t,d),w,h) for t,d,w,h in((60,9,13,11),(60,-9,12,10),(50,10,12,10),(50,-10,13,10),(40,9,12,11),(40,-10,12,10),(30,10,13,10),(30,-9,12,11),(20,9,12,10),(20,-8,12,10),(54,0,10,9),(35,0,10,9),(24,0,9,8))],a=.85,c=0xe6fff8)
    dia(z,'xe_tracks',13,61,8,12.83)
    W_(S,z,'bunkermouth',(12.6,3),'n',maxd=3.6,gap=.02);light(z,13.2,6.8,5.2,.36,BUNK);mat_(z,'xb_spill',13.0,8.6,4.8,5.6,raw=1,a=.5,color=0xffb060)
    for i,(t,d) in enumerate(((22.6,8.0),(22.6,-8.0),(34.0,8.0),(34.0,-8.0),(45.4,8.0),(45.4,-8.0),(56.8,8.0),(56.8,-8.0))): x,y=lane(t,d);obj(z,'xe_beacon%d'%(i%4//2),x,y,pad=.02);light(z,x+.2,y+.3,3.2,.32,BEAC)
    obj(z,'xe_iceblock1',*lane(17.0,-10.4),pad=-.10);obj(z,'s6_waterdrum_n',*lane(17.4,11.6),pad=-.06);W_(S,z,'s6_snowturret0',(3,18.6),'w') if 0 else obj(z,'s6_snowturret0',*lane(26.6,-12.4),pad=-.05);obj(z,'xe_sled',*lane(28.4,10.6),pad=-.10)
    obj(z,'xe_iceblock0',*lane(30.0,-11.6),pad=-.10);obj(z,'xe_sensormast',*lane(38.6,11.4),pad=-.08);obj(z,'xe_iceblock1',*lane(41.0,-11.6),pad=-.10);W_(S,z,'xe_iceblock0' if 0 else 's6_cover0',(18,38.8),'w',maxd=4.0)
    obj(z,'xe_iceblock0',*lane(50.6,11.6),pad=-.10);obj(z,'s6_railcart',*lane(51.6,-11.6),pad=-.08);obj(z,'xe_iceblock1',*lane(61.2,11.0),pad=-.10);obj(z,'xe_sensormast',*lane(58.6,-10.8),pad=-.08);W_(S,z,'s6_cover1',(46.4,26),'n',maxd=4.2)
    for t,a in((61,.14),(39.6,.15),(28.4,.17)): light(z,t,t,8.0,a,AURO)
    light(z,50.6,50.6,8.0,.16,AURO);light(z,18.4,18.4,7.6,.20,ICEL);over(z,'xe_snowfield0',9.6,9.6,8,7,a=.95,color=0xe6fff8)
    return end(z,.38,0x04100f,3.2,'steel')
# ---- S-07 페르소나의 식탁 ------------------------------------------------------------------------------------
def s7b():
    """의자 하나뿐인 둥근 식탁: 접시는 열둘인데 앉을 자리는 하나다. 여섯 얼굴이 빙 둘러서서 그 자리를 본다"""
    z=Z('S-07-B');K=keepof(z);S=Slots(z,K);H=Slots(z)
    mat_(z,'xe_seatring',C,C,17,17,raw=1);obj(z,'xe_roundtable',C,C,pad=-.10);x,y=pol(45,4.65);obj(z,'xe_onechair',x,y,pad=-.02);light(z,C+1.6,C+1.6,6.4,.46,CAND);light(z,34.6,34.6,3.4,.24,CAND)
    for k,a in enumerate((196,226,256,292,338,112)): x,y=pol(a,11.6);obj(z,'xe_maskpole%d'%k,x,y,pad=-.06);light(z,x+.5,y+.7,2.8,.26,WINE)
    for n,p,s in(('s7_sideboard1',(26.4,3),'n'),('s7_sideboard0',(33.8,3),'n'),('s7_sideboard0',(3,26.4),'w'),('s7_sideboard1',(3,33.8),'w'),('s7_sideboard1',(60.6,52),'n')): W_(S,z,n,p,s,maxd=3.6)
    W_(H,z,'s7_maskrow1',(31.0,3),'n',hang=.80,maxd=2.4);W_(H,z,'s7_maskrow2',(3,31.0),'w',hang=.60,maxd=2.4)
    for n,a,r in(('s7_heap0',318,20.6),('s7_heap1',128,20.8),('s7_heap0',82,20.8)): x,y=pol(a,r);obj(z,n,x,y,pad=-.12)
    for x,y,r,a,c in((44.4,43.4,8.0,.26,CAND),(61.0,59.6,6.0,.28,CAND),(31,7.6,6.6,.24,WINE),(7.6,31,6.6,.22,WINE),(18.6,18.6,7.6,.22,WINE)): light(z,x,y,r,a,c)
    return end(z,.44,0x0d070a,3.6,'wood')
def s7d():
    """여섯 유품이 비추는 내리막: 인형과 출석부, 도복과 영수증, 술잔과 약병이 저마다 다른 빛으로 검은 식탁보 길을 밝힌다"""
    z=Z('S-07-D');K=keepof(z);S=Slots(z,K);H=Slots(z)
    dia(z,'xe_clothroad',12,60,8,11.65)
    for k,t,d,c in((0,17.6,9.4,R0),(1,25.4,-9.4,R1),(2,33.2,9.4,R2),(3,41.0,-9.4,R3),(4,48.8,9.4,R4),(5,56.6,-9.4,R5)):
        x,y=lane(t,d);obj(z,'xe_relic%d'%k,x,y,pad=-.04);light(z,x+.4,y+.5,4.6,.46,c);mat_(z,'pool_soft' if 0 else 'xe_relicpool',x-(d>0)*.9+(d<0)*.9,y+(d>0)*.9-(d<0)*.9,7.2,7.2,raw=1,color=int(c[1:],16),a=.85)
    # 비친 그림자 막: 위에는 웅크린 아이, 가운데는 칼 짚은 사람, 아래는 두 팔 벌린 사람
    for k,t,d in((0,18.6,-10.2),(1,33.4,-10.8),(2,49.6,-10.8),(2,41.2,11.2),(0,25.6,11.6),(1,57.6,11.2)): obj(z,'xe_shade%d_%s'%(k,'n' if d>0 else 'w'),*lane(t,d),pad=-.04)
    W_(S,z,'s7_door0',(12.0,3),'n',maxd=3.6);W_(S,z,'clothtable',(3,12.4),'w',maxd=3.8);obj(z,'s7_heap1',*lane(29.4,12.0),pad=-.12);W_(S,z,'s7_empty',(31.4,11),'n',maxd=3.8);W_(S,z,'s7_empty',(11,31.4),'w',maxd=3.8);W_(S,z,'s7_masktable',(57.6,37),'n',maxd=4.4);W_(S,z,'s7_masktable',(37,57.6),'w',maxd=4.4)
    light(z,8.2,13.0,3.6,.18,CAND)
    for t in range(12,61,8): light(z,t,t,7.6,.15,SILV)
    return end(z,.36,0x060713,3.2,'stone')
def s7g():
    """금 간 거울에서 열린 문까지: 비친 내가 셋에서 하나로 모이고, 깨진 유리는 줄어들고, 맨 끝 거울은 지하철로 열렸다"""
    z=Z('S-07-G');K=keepof(z);S=Slots(z,K);H=Slots(z)
    W_(S,z,'stationdoor',(12.4,3),'n',maxd=3.6,gap=.02);light(z,13.0,6.4,5.4,.50,PLAT);mat_(z,'xb_spill',12.8,8.4,5.4,6.6,raw=1,a=1,color=0xf0fff8)
    for k,t,d,s in((5,20.4,-10.0,'w'),(4,27.6,10.0,'n'),(3,34.8,-10.2,'w'),(2,42.0,10.2,'n'),(1,49.2,-10.2,'w'),(0,56.4,10.2,'n')):
        x,y=lane(t,d);obj(z,'xe_mirror%d_%s'%(k,s),x,y,pad=-.04);n=s=='n';light(z,x+(.2 if n else 1.5),y+(1.5 if n else .2),3.4,(.22,.24,.27,.31,.35,.40)[k],SILV2)
    for t,d in((56.0,5.6),(48.6,-6.0),(60.0,-4.6),(51.6,6.4),(44.0,-6.6),(41.8,6.2)): mat_(z,'xe_shards',*lane(t,d),4.6,3.8,raw=1)
    for k,t in((0,52.6),(1,37.0),(2,21.0)): over(z,'xe_myshade%d'%k,t,t,9.6,9.6,a=(.72,.82,.92)[k])
    # 흰 천을 걷어 낸 자리와 끝내 덮어 둔 의자: 거울을 가리던 것들
    obj(z,'s7_heap0',*lane(60.4,-10.2),pad=-.12);obj(z,'s7_heap1',*lane(48.6,11.8),pad=-.12);W_(H,z,'s7_curtain1',(38.8,18),'n',hang=.0,maxd=4.0);W_(H,z,'s7_curtain0',(18,38.8),'w',hang=.0,maxd=4.0);obj(z,'s7_heap0',*lane(41.8,-11.0),pad=-.12);W_(S,z,'veilmirror',(3,11.6),'w',maxd=3.8);obj(z,'s7_split1',*lane(26.0,-9.0),pad=-.04);obj(z,'s7_split0',*lane(35.0,9.0),pad=-.04);W_(S,z,'veilmirror',(57.6,37),'n',maxd=4.2);W_(S,z,'veilmirror',(37,57.6),'w',maxd=4.2)
    for t,a in((60,.15),(48,.17),(36,.20),(24,.24)): light(z,t,t,8.0,a,SILV)
    return end(z,.36,0x0a1016,3.2,'stone')
TONE={'S-05-B':(84,(.88,.98,1.18),(218,226,240)),'S-05-D':(80,(1.08,.99,.92),(232,214,200)),'S-05-G':(84,(.86,.98,1.22),(210,222,248)),'S-06-B':(82,(.93,1.0,1.08),(208,220,232)),'S-06-D':(82,(.94,1.05,1.0),(212,230,222)),'S-06-G':(84,(.88,1.03,1.08),(212,234,240)),'S-07-B':(80,(1.08,.98,.97),(236,216,206)),'S-07-D':(77,(.94,.99,1.12),(208,212,238)),'S-07-G':(84,(.95,1.01,1.06),(224,236,244))}
EXTRA={}
FIX={'S-05-B':('snowtram','lamppost'),'S-05-D':('newsstand',),'S-05-G':('litresid','suitcase'),'S-06-B':('saucer',),'S-06-D':('stampgate',),'S-06-G':('beacon','bunkermouth'),'S-07-B':('roundtable','onechair','maskpole'),'S-07-D':('relic',),'S-07-G':('mirror','stationdoor')}
F={'S-05-B':s5b,'S-05-D':s5d,'S-05-G':s5g,'S-06-B':s6b,'S-06-D':s6d,'S-06-G':s6g,'S-07-B':s7b,'S-07-D':s7d,'S-07-G':s7g}
def zones(tab):
    import setkit as K
    for k,(L,h,w) in TONE.items(): LOOK[fid(k)]=K.tint(NAME[k],L,h,w)
    o=[]
    import os;want=os.environ.get('ONLYZ');want=want and want.split(',')
    for k,f in F.items():
        if want and k not in want: continue
        try: z=f()
        except AssertionError as e: print('자리 없음',k,e);raise
        o.append(relax(z,keepof(z,EXTRA.get(k,())),FIX[k],tie=.10,bur=.02))
    assert not MISS
    return o
