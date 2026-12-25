# R-02 두 의자와 세 컵(맘몬 대목): 1 환승역 대합실 · 2 성문과 군단 · 3 성벽 너머와 그림 벽 · 4 화형식당 · 5 방화문 두 화재 · 6 거울과 백색 손님, 그리고 이 장의 광장(B 환승역 앞) · 코어 길(D 물감으로 그린 성길) · 호위 길(G 호텔 복도와 경성 골목이 겹친 길)
from setkit import *
import z_s06 as A
from z_s06 import Slots,light,must,keepof,D,WARM,BONE,COLD,RED
from z_s06b import many
from z_s05 import mat_ as _mat,flame
from relax import relax
NIGHT='#8fa8d8';A.LC[NIGHT]=(.54,.68,1.0);MIST='#dfe6e4';A.LC[MIST]=(.60,.65,.64);BLUE='#6fa4ff';A.LC[BLUE]=(.36,.58,1.0);GOLD='#ffd08a';A.LC[GOLD]=(1,.78,.46);EMBER='#ff8a4a';A.LC[EMBER]=(1,.50,.26);EXIT_='#8ff0b4';A.LC[EXIT_]=(.46,.90,.62)
PACK=[(r'rb_(meltschool|rail|railhand|cuptable|cradle|cradlemed|oldchair|medkit|paintgate|ticketwin|routemap|stnsign|hallbench\d|tilecol|lostcase|hang_fluor)(_.*)?','reset95'),
 (r'rb_(keepgate|soldier\d|drapeclock\d|waxclock|tentacle|castletable|castlelamp|stdbanner\d|sealarch|framecorner)(_.*)?','reset96'),(r'rb_(goldpaint|darkwin\d|litwin|drapery|radiator|gallamp|pipes|stepladder|snowglass|paintcan|hang_work)(_.*)?','reset97'),
 (r'rb_(feast\d|officer\d|fallcleaver|snowdoor|range|passshelf|sink|potrack|cleancart|chefshade|tavtable\d|barrel|blueflake\d|hang_shade)(_.*)?','reset98'),(r'rb_(burn.*|smokedoor|roomdoor\d|walllamp|extcab|linen|sickbed|bedchair|easel|barmirror|lilac|fallbeam)(_.*)?','reset99'),
 (r'rb_(mirror.|jamdoor|thicktable\d|chopboard|sideboard|hang_tier\d|clapper\d|hang_knives\d|tornchair|hang_opal)(_.*)?','reset100'),(r'rb_(stnfront|stnwing\d|depboard|shelter|phone|bikerack|plazalamp|planter)(_.*)?','reset101'),
 (r'rb_(framegate\d|easelroad|fence|brush|painttube\d|cypress\d|towerfrag|haycart)(_.*)?','reset102'),(r'rb_(wallfrag\d|shopfrag\d)(_.*)?','reset103'),(r'rb_','reset104')]
ID=lambda k:('sz115-RB-' if k.isdigit() else 'sz173-RB-' if k=='G' else 'sz162-RB-')+k
NAME={'1':'rb_waithall','2':'rb_castle','3':'rb_aptcement','4':'rb_grillhall','5':'rb_hotelseven','6':'rb_mirrorhall','B':'rb_stationsquare','D':'rb_paintroad','G':'rb_snowhotel'}
CAP={'1':0x2e3432,'2':0x2c2a2e,'3':0x2f3132,'4':0x33211c,'5':0x2b1c1e,'6':0x241d20,'B':0x2c2f33,'D':0x3a3226,'G':0x2c2530}
LOOK={ID(k):f for k,f in NAME.items()}
def Z(k,**o):
    i=ID(k);z=Zone(i,look=i,cap={'color':CAP[k],'plain':1},**o);z.d['hide']=['r99:tree','r117:scene'];return z
def wall_(S,z,a,near,side,**k): return must(S.wall('rb_'+a,near,side,**{'maxd':2.6,**k}),a,near)
face=lambda dx,dy:('w' if dx>0 else 'e') if abs(dx)>abs(dy) else ('n' if dy>0 else 's')   # (dx,dy) 쪽을 보는 그림
def ob(z,a,x,y,pad=-.06,**k): obj(z,'rb_'+a,x,y,pad=pad,**k)
RAW={'rb_plazaclock':0xf4f0ea,'rb_scraps':0xb0a8a0,'rb_snowblown':0xf0ece6,'rb_snowpatch':0xf4f0ea,'rb_addressfall':0xc0b8ac,'rb_names':0xc4b4b0,'rb_names2':0xc4b4b0,'rb_clothtorn':0xaaa6a4,'rb_redcarpet':0xb0a6a6,'rb_snowfield':0xfff6ea,'rb_unpainted':0xf0e8dc,'rb_unpainted2':0xf0e8dc}   # 빛깔이 뜻을 갖는 깔개: 잉크 물들임 없이 제 빛깔로
def mat_(z,n,*a,**k):
    if n in RAW and 'raw' not in k: k=dict(k,raw=1,color=RAW[n])
    _mat(z,n,*a,**k)
def turned(z,n,x,y,w,h,**k): mat_(z,n,x,y,h,w,turn=1,**k)   # 세로로 돌려 깐 깔개(w = 그림 가로)
def r1():
    """두 의자와 세 컵의 대합실: 타일 벽의 환승역. 낡은 의자 둘이 나란하고 곁의 탁자에는 컵이 셋. 녹아내린 학교 시계의 물감이 핏줄처럼 흘러 시곗바늘로 깐 선로에 닿는다"""
    z=Z('1');K=keepof(z,[(16.5,15.0,1.2)]);S=Slots(z,K);H=Slots(z)
    # 북쪽 벽: 물감으로 그린 성문 · 선로와 녹은 시계
    wall_(H,z,'paintgate',(7.2,3),'n',maxd=2.2);light(z,7.2,5.4,3.6,.40,GOLD)
    p=must(H.wall('rb_meltschool',(17.6,3),'n',maxd=1.6,hang=.0),'시계');light(z,17.6,5.0,3.0,.34,BONE)
    for i,x in enumerate((12.4,14.4,16.4,18.4,20.4,22.4,24.4)): ob(z,'railhand_n' if i==3 else 'rail_n',x,5.7,pad=-.02)
    must(H.wall('rb_stnsign',(23.4,3),'n',maxd=1.6,hang=1.0),'역 이름');must(H.wall('rb_routemap',(27.2,3),'n',maxd=1.6,hang=.75),'노선도')
    mat_(z,'rb_veins',17.4,8.7,7,4.6,raw=1);mat_(z,'rb_veins2',22.8,8.4,5.4,4.0,flip=1,raw=1)
    # 두 의자와 세 컵, 그 곁의 거치대
    ob(z,'oldchair_n',16.4,11.5);ob(z,'oldchair_n',18.1,11.5);ob(z,'cuptable_n',14.6,12.1);light(z,14.7,12.3,3.2,.46,WARM);ob(z,'cradle_n',20.7,11.3);ob(z,'medkit',21.8,12.7,pad=-.08);light(z,20.9,12.0,2.6,.18,MIST)
    # 서쪽 벽의 긴 의자, 기둥, 두고 간 짐
    wall_(S,z,'hallbench0',(3,15.9),'w');wall_(S,z,'hallbench1',(3,20.4),'w');must(H.wall('rb_stnsign',(3,16.6),'w',maxd=1.6,hang=1.0),'역 이름');must(H.wall('rb_routemap',(3,24.4),'w',maxd=1.8,hang=.75),'노선도')
    for x,y in((9.4,10.6),(9.4,19.4),(25.6,10.6),(25.6,19.4)): ob(z,'tilecol',x,y,pad=-.02)
    ob(z,'hallbench1_n',13.4,22.2);ob(z,'hallbench0_n',21.4,22.2);ob(z,'lostcase',5.0,22.9,pad=-.10);ob(z,'lostcase',23.8,23.4,pad=-.10)
    for x,y,t in((8.6,15.6,0),(21.6,16.9,0),(12.2,18.4,1),(27.6,14.2,1)): (turned(z,'rb_wetfeet',x,y,6.4,1.3) if t else mat_(z,'rb_wetfeet',x,y,6.4,1.3))
    for x,y in((9.6,14.6),(23.4,17.8),(16.6,20.4)): z.put('rb_hang_fluor',x,y,up=34);light(z,x,y+.2,4.4,.15,MIST)
    # 매표소
    wall_(S,z,'ticketwin',(38.6,16),'n',maxd=3);light(z,38.8,18.6,3.0,.40,WARM);must(H.wall('rb_routemap',(43.6,16),'n',maxd=2.4,hang=.75),'매표소 노선도');ob(z,'tilecol',36.6,17.6,pad=-.02);ob(z,'lostcase',45.2,20.8,pad=-.10);z.put('rb_hang_fluor',40.8,21.6,up=34);light(z,40.8,21.8,4.4,.16,MIST);ob(z,'hallbench0_w',36.0,25.0) if 0 else None
    z.d['clue']='stone';z.edge(3.0,.34);z.d['dark']=0x07090a;return z
def r2():
    """성문과 군단: 유화로 덧칠한 성 앞마당. 내성 문 하나가 북쪽에 열리고, 얼굴 없는 기계 군단은 멀찍이 떨어진 두 의자 앞에서 멈춰 섰다"""
    z=Z('2');C=(32.5,32.5);K=keepof(z,[(*C,8.4)]+[(31.3,q,1.6) for q in range(7,26,2)]);S=Slots(z,K);H=Slots(z)
    wall_(H,z,'keepgate',(31.2,3),'n',maxd=2,hang=.0);z.solid(28.9,3,30.14,4.4);z.solid(32.26,3,33.4,4.4);light(z,31.4,5.4,4.6,.44,GOLD);obj(z,'rg_knight_push_n',29.4,5.0,pad=-.06);obj(z,'rg_knight_push2_n',33.4,4.9,pad=-.06)
    ob(z,'oldchair_w',24.8,13.4);ob(z,'oldchair_e',38.0,13.4);light(z,24.9,13.7,2.4,.34,BONE);light(z,38.0,13.7,2.4,.34,BONE);ob(z,'castletable_n',41.4,14.6);light(z,41.4,14.9,2.8,.46,WARM)
    # 군단: 두 무리가 의자를 향한 채 굳었다
    W=((0,17.6,17.8),(2,14.8,20.2),(1,18.4,21.8),(0,12.6,23.6),(2,16.2,24.6),(1,12.4,28.0),(0,16.0,28.8),(2,19.6,25.6) if 0 else (2,20.4,18.4))
    E=((1,46.4,18.6),(0,49.2,21.0),(2,45.8,22.4),(1,51.8,24.2),(0,48.2,25.6),(2,52.0,28.4),(1,48.6,29.6),(0,43.8,18.8))
    for k,x,y in W: ob(z,'soldier%d_%s'%(k,'w' if y>19 else 'n'),x,y,pad=-.08)
    for k,x,y in E: ob(z,'soldier%d_%s'%(k,'e' if y>21 else 'n'),x,y,pad=-.08)
    for k,x,y in((0,17.6,40.4),(1,21.2,45.0),(2,43.6,45.6),(0,47.4,41.2)): ob(z,'soldier%d_s'%k,x,y,pad=-.08)
    # 녹는 시계, 촉수, 엎질러진 서명
    ob(z,'waxclock',20.6,10.8,pad=-.10);ob(z,'waxclock',55.4,34.8,pad=-.10);ob(z,'tentacle',12.6,36.6,pad=-.08);mat_(z,'rb_spillsign',14.6,38.6,5.2,3.6);mat_(z,'rb_spillsign',44.6,12.0,5.2,3.6,flip=1);light(z,13.2,37.6,3.0,.26,NIGHT)
    for k,p,s in((0,(24.0,4),'n'),(1,(39.4,4),'n'),(1,(5,23.0),'w'),(0,(3,32.6),'w')): S.wall('rb_drapeclock%d'%k,p,s,maxd=4)
    for k,p,s in((0,(19.0,7),'n'),(1,(44.4,7),'n'),(0,(8,18.6),'w'),(0,(3,38.0),'w'),(0,(50.4,11),'n')): S.wall('rb_stdbanner%d'%k,p,s,maxd=4)
    S.wall('rb_framecorner',(12,13.4),'w',maxd=4);S.wall('rb_framecorner',(54.6,14),'n',maxd=4);S.wall('rb_sealarch',(6,44.0),'w',maxd=5);S.wall('rb_sealarch',(55,62.6),'w',maxd=3)
    for x,y in((23.0,17.6),(41.0,18.6),(9.6,31.6),(54.6,31.0),(24.4,51.6),(41.4,51.8),(58.6,58.0)): ob(z,'castlelamp',x,y,pad=-.02);light(z,x+.1,y+.3,3.4,.36,WARM)
    for x,y in((32.5,32.5),(14.4,47.0)): light(z,x,y,7.0,.12,NIGHT)
    z.d['clue']='stone';z.edge(4.6,.42);z.d['dark']=0x08070a;return z
def r3():
    """성벽 너머와 그림 벽: 성벽 한 겹 너머는 회색 아파트 복도다. 열네 창 가운데 하나만 노랗고, 금빛 액자의 행복한 거실에서는 물감이 흘러내린다"""
    z=Z('3');K=keepof(z,[(31.0,20.0,1.2),(12,9.5,1.2),(28.5,31.5,1.2),(45,8.5,1.2)]);S=Slots(z,K);H=Slots(z);n=0
    for i,x in enumerate((4.2,7.2,18.6,21.4,24.2,27.0,29.8,33.4,36.4,39.2,51.6,54.4,57.2,60.0)):
        l=x==33.4;p=must(H.wall('rb_litwin' if l else 'rb_darkwin%d'%(i%2),(x,16),'n',maxd=1.0,hang=.74),'창',x)
        if l: light(z,p[0],p[1]+1.4,3.4,.48,WARM)
    for x in(22.8,37.8,55.8): S.wall('rb_radiator',(x,16),'n',maxd=1.8)
    S.wall('rb_pipes',(41.2,16),'n',maxd=1.4);wall_(H,z,'sealarch',(3,20.6),'w',maxd=3);ob(z,'stepladder_w',46.6,22.6)
    # 성벽 조각이 남은 앞방: 걷힌 장막 뒤 빈 의자 둘
    p=wall_(S,z,'drapery',(12.4,5),'n');light(z,p[0],p[1]+1.6,3.2,.38,BONE);ob(z,'oldchair_n',11.2,7.5);ob(z,'oldchair_n',13.6,7.5);None
    # 그림 벽
    p=wall_(H,z,'goldpaint',(45.6,3),'n',hang=.0);light(z,p[0],p[1]+1.8,4.2,.50,WARM);mat_(z,'rb_framedrip',p[0],p[1]+1.9,4.2,3.0,raw=1,color=0xc8bcb4);mat_(z,'rb_unpainted2',44.6,12.0,6.4,5.0,raw=1,color=0xa8a298);ob(z,'paintcan',49.4,5.2,pad=-.10);ob(z,'stepladder_w',40.6,5.7);ob(z,'paintcan',41.6,12.4,pad=-.10);S.wall('rb_radiator',(39,8.6),'w',maxd=2.6)
    # 구급함 거치대의 방
    ob(z,'cradlemed_w',22.6,31.4);light(z,23.2,31.6,2.8,.40,COLD);ob(z,'paintcan',34.4,28.6,pad=-.10);mat_(z,'rb_unpainted2',30.4,33.0,6.4,5.0,flip=1,raw=1,color=0xa8a298);mat_(z,'rb_wetfeet',16.4,21.6,6.4,1.3);mat_(z,'rb_wetfeet',38.6,21.2,6.4,1.3);S.wall('rb_pipes',(21,28.6),'w',maxd=2);S.wall('rb_radiator',(21,34.2),'w',maxd=2);S.wall('rb_radiator',(34.6,27),'n',maxd=1.8)
    # 모퉁이의 눈 쌓인 잔
    ob(z,'snowglass',60.2,17.8,pad=-.06);light(z,60.2,18.2,2.8,.36,BLUE);mat_(z,'rb_snowpatch',59.4,18.6,3.0,2.4);mat_(z,'rb_snowpatch',55.6,22.4,3.0,2.4,flip=1)
    for x,y in((13.0,20.6),(26.0,20.4),(46.0,19.8),(28.6,31.4)): z.put('rb_hang_work',x,y,up=30);light(z,x,y+.2,3.8,.15,BONE)
    z.d['clue']='stone';z.edge(2.8,.36);z.d['dark']=0x07080a;return z
def r4():
    """화형식당: 호텔 주방과 경성 술집이 한 식탁에서 만난다. 붉은 끈에 묶인 장교 손님들 사이로 거대한 식칼이 떨어져 박혔고, 열린 술집 문으로 눈보라가 든다"""
    z=Z('4');K=keepof(z,[(22,17.5,1.2),(54.5,25,1.2)]);S=Slots(z,K);H=Slots(z);Y=10.6;X=[14.8+2.98*i for i in range(6)]
    for i,x in enumerate(X): z.put('rb_feast%d_n'%(i%3),x,Y);a,b,c,d,_=meta('rb_feast%d_n'%(i%3));z.solid(x+a,Y+c+.04,x+b,Y+d-.04)
    for k,x in((0,14.0),(2,16.6),(1,20.4),(0,28.4),(1,31.0)): ob(z,'officer%d_n'%k,x,Y-1.45,pad=-.10)
    for k,x in((1,15.4),(0,18.8),(2,27.2),(0,29.8)): ob(z,'officer%d_s'%k,x,Y+1.45,pad=-.10)
    ob(z,'fallcleaver_n',X[-1]+2.75,Y+.1,pad=-.06);light(z,X[-1]+2.7,Y+.9,3.0,.30,BONE)
    for x in(15.6,21.4,29.6): z.put('rb_hang_shade',x,Y+.1,up=30);light(z,x,Y+.5,3.6,.40,WARM)
    # 눈보라가 드는 술집 문
    p=wall_(H,z,'snowdoor',(24.2,3),'n');mat_(z,'rb_snowblown',p[0],p[1]+2.4,8,5);light(z,p[0],p[1]+1.4,3.8,.38,BLUE);mat_(z,'rb_scraps',p[0]+3.6,p[1]+4.2,5,3.4);mat_(z,'rb_scraps',20.6,14.6,5,3.4,flip=1);turned(z,'rb_scraps',30.4,15.4,5,3.4)
    for k,x,y in((0,20.0,5.6),(1,28.6,5.0),(0,33.8,8.0),(1,12.2,15.2),(0,26.4,15.6),(1,18.4,19.8)): ob(z,'blueflake%d'%k,x,y,pad=-.10);light(z,x,y+.2,1.9,.22,BLUE)
    # 술집 쪽 남쪽 홀
    many(z,(('rb_tavtable0',8.4,17.4),('rb_tavtable1',14.2,24.2),('rb_tavtable0',22.6,26.0),('rb_tavtable1',30.8,22.4),('rb_tavtable0',36.6,28.0)),pad=-.08)
    wall_(S,z,'barrel',(3,24.4),'w') if 0 else ob(z,'barrel',5.4,27.4);ob(z,'barrel',5.2,13.6);ob(z,'barrel',37.6,5.2)
    ob(z,'chefshade_n',35.0,5.2);ob(z,'chefshade_w',5.0,20.6);ob(z,'chefshade_n',52.3,21.4);wall_(H,z,'potrack',(12.6,3),'n',hang=1.25);wall_(H,z,'potrack',(3,10.4),'w',hang=1.25);z.put('rb_hang_shade',14.4,24.2,up=30);light(z,14.4,24.4,3.2,.30,WARM);z.put('rb_hang_shade',30.8,22.4,up=30);light(z,30.8,22.6,3.2,.30,WARM)
    # 호텔 주방
    p=wall_(S,z,'range',(50.0,18),'n');light(z,p[0],p[1]+1.4,3.0,.30,BLUE);wall_(S,z,'passshelf',(54.6,18),'n');wall_(S,z,'sink',(58.6,18),'n');wall_(S,z,'cleancart',(47,20.2),'w',maxd=2.2);ob(z,'barrel',59.6,30.0) if 0 else None;ob(z,'cleancart_n',60.6,23.4);z.put('rb_hang_shade',56.4,24.4,up=30);light(z,56.4,24.7,3.8,.18,BONE)
    z.d['clue']='stone';z.edge(3.4,.40);z.d['dark']=0x0a0605;return z
def r5():
    """방화문 두 화재: 새빛호텔 7층 복도. 한 방화문 너머는 불타는 경성의 관사, 다른 문 너머는 검은 연기. 마네의 병실과 술집의 큰 거울이 한 복도에 이어진다"""
    z=Z('5');K=keepof(z,[(31,21,1.2),(13,9,1.2),(29,32.5,1.2),(42.5,9.5,1.2)]);S=Slots(z,K);H=Slots(z)
    p=wall_(H,z,'burndoor',(6.6,17),'n',maxd=2.6);light(z,p[0],p[1]+1.3,3.6,.50,EMBER);p=wall_(H,z,'smokedoor',(48.6,17),'n',maxd=2.6);light(z,p[0],p[1]+1.3,3.2,.38,EXIT_)
    for k,x in((0,20.0),(1,24.2),(0,28.4),(1,32.6),(0,53.4),(1,57.6)): wall_(H,z,'roomdoor%d'%k,(x,17),'n',maxd=1.6)
    for x in(22.1,30.5,55.5): q=wall_(H,z,'walllamp',(x,17),'n',maxd=1.0,hang=1.45);light(z,q[0],q[1]+1.0,2.8,.36,WARM)
    wall_(H,z,'extcab',(36.4,17),'n',maxd=1.6,hang=.55);wall_(H,z,'extcab',(60.8,17),'n',maxd=1.6,hang=.55);wall_(S,z,'linen',(26.3,17),'n',maxd=1.4)
    # 불타는 관사의 방
    wall_(S,z,'burnsofa',(11.4,3),'n');wall_(S,z,'burnscreen',(17.2,3),'n');wall_(S,z,'burndesk',(6,8.6),'w');ob(z,'fallbeam',17.6,12.6,pad=-.08)
    for k,x,y in((0,14.8,7.2),(1,8.4,5.6),(2,10.6,12.2)): mat_(z,'embers',x,y+.1,3.6,3.0);flame(z,k,x,y);a=meta('s5_fire%da'%k);z.solid(x+a[0],y+a[2],x+a[1],y+a[3]);light(z,x+.1,y+.3,3.2,.42,EMBER)
    # 마네의 병실
    ob(z,'sickbed_w',25.2,31.2);ob(z,'bedchair_n',25.8,29.4) if 0 else ob(z,'bedchair_e',27.4,31.6);ob(z,'lilac',24.2,33.2,pad=-.04);light(z,24.4,33.4,2.6,.46,BONE);ob(z,'easel_n',33.8,29.6)
    # 술집의 큰 거울
    p=wall_(H,z,'barmirror',(41.6,4),'n');mat_(z,'rb_addressfall',p[0]+.2,p[1]+2.7,4.6,3.8);light(z,p[0],p[1]+1.6,3.4,.40,WARM);wall_(S,z,'easel',(37,8.6),'w',maxd=2.4);ob(z,'tavtable0',45.8,7.6,pad=-.08);ob(z,'barrel',38.4,13.2);wall_(S,z,'linen',(46.6,4),'n',maxd=1.6) if 0 else None;ob(z,'bedchair_n',46.4,6.0) if 0 else None
    light(z,31.0,21.2,5.0,.10,NIGHT);light(z,41.8,21.0,4.0,.09,NIGHT)
    z.d['clue']='wood';z.edge(2.8,.40);z.d['dark']=0x0a0606;return z
def r6():
    """거울과 백색 손님: 경성의 거울과 호텔의 거울이 나란히 걸린 둥근 식당. 천장에는 관람석이 거꾸로 자라고 칼들이 이름 위에 매달렸다. 닫힘쇠가 부서진 방화문 틈으로 두 불길이 한눈에 든다"""
    z=Z('6');cx=cy=17.25;K=keepof(z,[(cx,cy,4.4),(56.25,56.25,1.7),(43.5,40.5,1.5),(34.5,30.75,1.5),(7.5,9.5,1.0)]);S=Slots(z,K);H=Slots(z)
    a=wall_(H,z,'mirrora',(15.7,3),'n',maxd=1.2);b=wall_(H,z,'mirrorb',(18.9,3),'n',maxd=1.2);light(z,a[0],a[1]+1.3,2.8,.44,WARM);light(z,b[0],b[1]+1.3,2.8,.44,MIST)
    # 굵은 다리의 식탁과 찢긴 식탁보, 끝의 도마
    ob(z,'thicktable0_n',15.6,9.4,pad=-.04);ob(z,'thicktable1_n',18.4,9.4,pad=-.04);ob(z,'chopboard_n',21.6,9.5,pad=-.04);mat_(z,'rb_clothtorn',12.6,11.4,6.4,4.2);light(z,20.6,10.2,3.0,.30,BONE)
    p=wall_(S,z,'jamdoor',(3,16.6),'w',maxd=2.6);light(z,p[0]+1.4,p[1],3.6,.48,EMBER)
    # 박수 치는 손님들: 둘레에서 가운데를 본다
    for i,(k,q,r) in enumerate(((0,-10,11.4),(1,16,11.6),(2,66,11.4),(0,90,11.0),(1,114,11.6),(2,158,11.4),(1,202,11.6))): x,y=cx+r*math.cos(math.radians(q)),cy+r*math.sin(math.radians(q));ob(z,'clapper%d_%s'%(k,face(cx-x,cy-y)),x,y,pad=-.08)
    for k,x,y in((0,8.8,9.6),(1,26.6,10.4),(0,7.2,24.0)): z.put('rb_hang_tier%d_n'%k,x,y,up=64)
    for k,x,y,f in((0,10.4,18.6,0),(1,24.4,16.4,1),(0,17.0,25.0,2)): z.put('rb_hang_knives%d'%k,x,y);mat_(z,('rb_names2','rb_names','rb_scraps')[f],x,y+.2,*((5.6,4.2),(6.6,4.6),(4.6,3.4))[f],**({'flip':1} if f==2 else {}));light(z,x,y+.3,2.8,.26,RED)
    ob(z,'tornchair',12.0,8.4,pad=-.10);ob(z,'tornchair',22.6,12.6,pad=-.10)
    # 같은 집의 앞방과 층계참
    p=wall_(S,z,'sideboard',(54.6,37),'n');light(z,p[0],p[1]+1.2,3.0,.40,WARM);wall_(S,z,'sideboard',(48,50.6),'w');ob(z,'tornchair',60.2,49.2,pad=-.10);ob(z,'thicktable1_w',49.8,55.4,pad=-.04);light(z,50.4,55.6,2.6,.30,WARM);mat_(z,'rb_clothtorn',57.4,51.0,6.4,4.2,flip=1)
    for x,y in((34.6,30.2),(43.4,40.2),(55.4,52.6)): z.put('rb_hang_opal',x,y);light(z,x,y+.2,3.4,.28,BONE)
    light(z,cx,cy,5.0,.18,RED)
    z.d['clue']='wood';z.edge(3.4,.42);z.d['dark']=0x0a0507;return z
def rB():
    """환승역 앞 광장: 바닥에 박힌 큰 시계가 한쪽으로 녹아내리고, 행선지가 사라진 안내판과 빈 쉼터가 그것을 둘러쌌다. 북쪽이 역 정문이다"""
    z=Z('B');C=(30.5,30.5);K=keepof(z,[(*C,8.4)]);S=Slots(z,K);H=Slots(z)
    mat_(z,'rb_plazaclock',C[0],C[1],14.4,14.4)
    wall_(H,z,'stnfront',(30.2,3),'n',maxd=2,hang=.0);z.solid(26.6,3,33.8,3.9);light(z,30.2,6.4,5.0,.36,WARM)
    for k,x in((0,24.9),(1,36.6)): z.hang('rb_stnwing%d_n'%k,'n',x,0,face=4.12);z.solid(x-1.8,3,x+1.8,4.7)
    for k,y in((0,27.0),(1,30.7),(0,34.4)): z.hang('rb_stnwing%d_w'%k,'w',y,0,face=3.12);z.solid(3,y-1.8,3.8,y+1.8)
    ob(z,'depboard_n',22.4,12.6);light(z,22.4,13.2,3.0,.30,EMBER);ob(z,'depboard_w',12.4,38.2);ob(z,'shelter_n',41.4,13.4);ob(z,'shelter_w',11.4,24.0);ob(z,'shelter_n',36.4,49.0);ob(z,'phone_n',47.6,17.6);ob(z,'phone_w',9.0,31.2);ob(z,'phone_n',57.0,54.2);ob(z,'bikerack_n',49.0,24.6);ob(z,'bikerack_w',15.6,46.4)
    for q in range(8): a=math.radians(22.5+45*q);x,y=C[0]+13.4*math.cos(a),C[1]+13.4*math.sin(a);ob(z,'plazalamp',x,y,pad=-.02);light(z,x+.1,y+.3,4.4,.24,BONE)
    for x,y in((26.4,8.0),(35.6,8.0),(50.8,33.0),(45.8,42.4),(24.6,51.4),(53.6,44.0) if 0 else (52.4,28.0)): ob(z,'planter',x,y,pad=-.04)
    for x,y,t in((18.0,19.4,0),(43.6,24.6,1),(20.4,43.0,1),(47.4,50.4,0)): (turned(z,'rb_wetfeet',x,y,6.4,1.3) if t else mat_(z,'rb_wetfeet',x,y,6.4,1.3))
    light(z,C[0],C[1],7.4,.12,NIGHT)
    z.d['clue']='stone';z.edge(3.8,.28);z.d['dark']=0x07090c;return z
P=lambda c,d:(c-d,c+d)   # 길 가운데 c 에서 왼쪽(서쪽 벽 쪽)으로 d, 음수면 오른쪽(북쪽 벽 쪽)
def rD():
    """그림 속 성길: 두꺼운 물감으로 칠한 길 양옆에 금빛 액자가 문처럼 서고, 칠하다 만 자리마다 바탕 천과 밑그림이 드러난다"""
    z=Z('D');K=keepof(z,[(59.06,59.06,3.6),(54.19,54.19,2.6),(14.06,14.06,1.7)]+[(c,c,3.0) for c in range(16,56,3)]);S=Slots(z,K)
    for k,c,d in((0,18.6,-6.4),(1,27.2,6.8),(0,37.0,-7.0),(1,46.8,6.8)): x,y=P(c,d);ob(z,'framegate%d_%s'%(k,'w' if d>0 else 'n'),x,y,pad=-.02);light(z,x+(1.0 if d>0 else 0),y+(0 if d>0 else 1.0),4.0,.28,GOLD)
    for a,c,d in(('cypress0',12.6,6.6),('cypress1',22.2,-7.8),('cypress0',22.6,7.8),('cypress1',32.4,8.0),('cypress0',41.6,-8.2),('cypress0',42.0,8.2),('cypress1',51.6,-7.6),('towerfrag',29.0,-8.0),('towerfrag',55.0,8.0),('haycart',16.6,5.6),('haycart',46.4,-6.4),('brush',19.8,5.4) ,('painttube0',30.8,5.4),('painttube1',24.4,-5.6),('painttube0',49.6,5.2),('painttube1',40.6,5.6),('easelroad_n',14.0,-6.4),('easelroad_w',36.6,7.0),('easelroad_n',55.6,-7.2)): ob(z,a,*P(c,d),pad=-.08)
    for q,s in(((20.0,3),'n'),((33.6,14),'n'),((44.4,24),'n'),((3,20.6),'w'),((13,33.6),'w'),((25,46.0),'w'),((55.4,34),'n')): S.wall('rb_fence',q,s,maxd=4)
    for n,c,d,w,h,t in(('rb_unpainted',21.0,1.2,9,6,0),('rb_unpainted2',31.6,-3.2,6.4,5,1),('rb_unpainted',41.4,2.4,9,6,1),('rb_unpainted2',50.4,-3.6,6.4,5,0)): x,y=P(c,d);(turned(z,n,x,y,w,h) if t else mat_(z,n,x,y,w,h))
    mat_(z,'rb_spillsign',*P(34.8,-5.0),5.2,3.6);mat_(z,'rb_spillsign',*P(26.4,3.8),5.2,3.6,flip=1)
    light(z,59.0,59.2,4.6,.34,MIST);light(z,14.0,14.2,4.4,.20,GOLD);light(z,24.0,24.0,6.4,.07,NIGHT);light(z,42.0,42.0,6.4,.07,NIGHT)
    z.d['clue']='rock';z.edge(2.8,.27);z.d['dark']=0x0b0906;return z
def rG():
    """두 시대가 겹친 길: 왼쪽에는 새빛호텔 7층 복도의 벽 토막들이, 오른쪽에는 경성 골목의 처마들이 눈을 이고 마주 섰다. 붉은 복도 깔개가 눈밭 위로 끊겼다 이어진다"""
    z=Z('G');K=keepof(z,[(59.06,59.06,3.6),(56.81,53.81,2.0),(14.06,14.06,3.6)]+[(c,c,3.0) for c in range(16,58,3)]);S=Slots(z,K)
    for k,c,d in((0,19.4,7.0),(1,27.4,6.5),(2,34.0,7.4),(0,41.0,6.7),(1,49.6,7.2)): ob(z,'wallfrag%d_w'%k,*P(c,d),pad=-.02)
    for k,c,d in((1,21.2,-7.2),(2,28.0,-6.8),(0,36.0,-7.4),(1,42.6,-6.8),(2,50.4,-7.2)): ob(z,'shopfrag%d_n'%k,*P(c,d),pad=-.02)
    for a,c,d in(('gaslamp',24.4,-5.4),('gaslamp',39.2,-5.4),('gaslamp',54.6,-5.0),('bellcart',30.6,5.6),('bellcart',52.8,6.0),('deskbell_w',45.4,4.8),('snowbank0',14.4,-7.0),('snowbank1',32.0,-3.9),('snowbank0',46.4,-3.9),('snowbank1',38.2,4.5),('snowbank0',14.0,6.6),('snowbank1',56.6,7.2)): ob(z,a,*P(c,d),pad=-.08)
    for i,(c,d) in enumerate(((14.4,-7.0),(32.0,-3.9),(46.4,-3.9),(38.2,4.5),(14.0,6.6),(56.6,7.2))): x,y=P(c,d);mat_(z,'rb_snowpatch',x+.05,y+.10,4.2,3.4,**({'flip':1} if i%2 else {}))   # 눈더미 둘레로 흩어진 눈가루
    for c in(24.4,39.2): x,y=P(c,-5.4);light(z,x+.1,y+.3,3.6,.40,WARM)
    x,y=P(54.6,-5.0);light(z,x+.1,y+.3,3.4,.38,WARM)
    for c,d in((19.4,7.0),(41.0,6.7)): x,y=P(c,d);light(z,x+1.0,y,3.2,.36,GOLD)
    for c,d in((21.2,-7.2),(42.6,-6.8)): x,y=P(c,d);light(z,x,y+1.2,3.2,.36,WARM)
    for c,d,t in((18.6,-1.6,0),(23.1,.5,1),(31.2,1.5,1),(35.7,-.6,0),(40.2,1.5,1),(47.6,-1.4,0),(52.1,.7,1)): x,y=P(c,d);(turned if t else mat_)(z,'rb_redcarpet',x,y,9,4.2,**({'flip':1} if d>1 or c>47 else {}))   # 꺾인 복도처럼 이어지다 두 번 끊긴다
    for c,d,t,f in((15.6,-4.6,0,0),(23.6,4.4,1,0),(30.0,-4.6,0,1),(37.0,4.6,1,1),(44.4,-4.8,0,0),(51.6,4.4,1,0),(57.0,-3.6,0,1)): x,y=P(c,d);(turned(z,'rb_snowfield',x,y,11,7,**({'flip':1} if f else {})) if t else mat_(z,'rb_snowfield',x,y,11,7,**({'flip':1} if f else {})))
    light(z,59.0,59.2,4.4,.32,MIST);light(z,14.0,14.2,4.0,.30,GOLD);light(z,30.0,30.0,6.4,.07,NIGHT);light(z,47.0,47.0,6.4,.07,NIGHT)
    z.d['clue']='stone';z.edge(2.8,.26);z.d['dark']=0x08070c;return z
TONE={'1':(82,(.95,1.02,.98),(222,234,226)),'2':(76,(1.05,.99,.95),(240,226,212)),'3':(80,(.98,1.0,1.02),(226,230,234)),'4':(74,(1.08,.97,.90),(244,218,198)),'5':(76,(1.08,.95,.94),(246,220,212)),'6':(74,(1.07,.96,.97),(240,214,214)),'B':(83,(.97,1.0,1.04),(232,238,246)),'D':(82,(1.04,1.0,.90),(246,236,210)),'G':(78,(.98,.98,1.06),(230,226,242))}
EXTRA={'2':[(32.5,32.5,7.4)]+[(31.3,q,1.3) for q in range(7,26,2)],'6':[(17.25,17.25,4.3)],'B':[(30.5,30.5,8.2)],'D':[(59.06,59.06,3.3),(54.19,54.19,2.3)],'G':[(59.06,59.06,3.3),(14.06,14.06,3.3)]}
FIX={'1':('paintgate','oldchair','cuptable','rail','meltschool','tilecol','ticketwin'),'2':('keepgate','oldchair','knight','castletable'),'3':('darkwin','litwin','goldpaint','drapery','oldchair'),'4':('feast','officer','fallcleaver','snowdoor'),'5':('burndoor','smokedoor','roomdoor','barmirror','sickbed','bedchair','_fire'),'6':('mirror','thicktable','chopboard','jamdoor'),'B':('stnfront','plazalamp'),'D':('framegate',),'G':('wallfrag','shopfrag')}
def zones(tab):
    global TAB;TAB=tab
    import setkit as K
    for k,(L,h,w) in TONE.items(): LOOK[ID(k)]=K.tint(NAME[k],L,h,w)
    import os;O=os.environ.get('RBZ','123456BDG')
    return [(lambda z:relax(z,keepof(z,EXTRA.get(k,())),FIX[k],tie=.10,bur=.02))(f()) for k,f in(('1',r1),('2',r2),('3',r3),('4',r4),('5',r5),('6',r6),('B',rB),('D',rD),('G',rG)) if k in O]
