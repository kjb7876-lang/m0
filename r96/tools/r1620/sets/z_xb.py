# 역행 R-05·R-06·R-07 과 엔딩의 광장(B)·정화의 코어 길(D)·호위 길(G) 열두 구역.
#  글이 따로 없는 싸움터라, 저마다 그 장의 본 장면에서 한 곳을 골라 '그 곳'으로 만든다. 광장은 한가운데 한 가지와 둘레, 길은 위·가운데·아래 세 장면으로 짠다
from setkit import *
import z_s06 as A
from z_s06 import Slots,must,keepof,D,WARM,BONE,COLD,RED
from z_s05 import mat_
from relax import relax
from z_s02 import light
LC=A.LC
def col(h,q=1.0): LC[h]=tuple(round((int(h[i:i+2],16)/255)**1.35*q,2) for i in(1,3,5));return h
AMBER=col('#ffb258');SIG=col('#ff6248');STEELB=col('#8fb0dc');CLINIC=col('#d6f6e6');GREENL=col('#86e0ac');BANK=col('#9fe8b4');LEAFY=col('#f4d9a0');SKY=col('#c4d4e6');DAY=col('#fff0d4');CHAIR=col('#ffc478')
DEADB=col('#6fa4e8');SHOPW=col('#ffb65c');EMBER=col('#ff7a38');MOON=col('#a4bcf0');STAR=col('#ffe08a');SPRING=col('#b8f09a');GOLD=col('#ffdf9a');NIGHT=col('#8098e0');BED=col('#ffbe7a');WHITE=col('#fff8e8');PALE=col('#b8c4d8')
PACK=[(r'xb_(wreck|stall|stand|bassdrum|horn|flagpole|wheelset)','reset113'),(r'xb_(niche|handcar|blocksig|sleepers|cablebox|exitdoor|lockers|triage|kiosk|handrail)','reset114'),(r'xb_(giantbook|giantpen|plinth|readdesk|ladder)','reset115'),(r'xb_(press|dryline|typecab|newsroll|inkdrum|sortheap)','reset116'),
 (r'xb_(canvas|pot|stepladder)','reset117'),(r'xb_(bigsignal|shutter|litshop|policebox|phonebox)','reset118'),(r'xb_(gear|furnace|irondoor|hammer|toolrack)','reset119'),(r'xb_(stonelamp|sprout|sundial|pergola|starpot)','reset120'),
 (r'xb_(door|cutrope|coatchair|threadpost)','reset121'),(r'xb_(nightbed|watchchair|nightpane|bedlamp|foldscreen)','reset122'),(r'xb_(world|lightdoor|waylamp|staysword)','reset123'),(r'','reset124')]
NAME={'RE-B':'xb_roundhouse','RE-D':'xb_ballast','RE-G':'xb_evactile','RF-B':'xb_spinehall','RF-D':'xb_typebed','RF-G':'xb_primed','RG-B':'xb_wetroad','RG-D':'xb_blackiron','RG-G':'xb_starlawn','M-B':'xb_goldmend','M-D':'xb_nightlino','M-G':'xb_dawnboard'}
CAP={'RE-B':0x2e2a2b,'RE-D':0x26221c,'RE-G':0x48524c,'RF-B':0x35251b,'RF-D':0x3a393a,'RF-G':0x6a675f,'RG-B':0x24222e,'RG-D':0x1a1718,'RG-G':0x1f2a2a,'M-B':0x77705f,'M-D':0x1b2236,'M-G':0x8b867a}
fid=lambda k:('sz173-' if k[-1]=='G' else 'sz162-')+k
LOOK={fid(k):f for k,f in NAME.items()}
C=30.5
def Z(k):
    i=fid(k);z=Zone(i,look=i,cap={'color':CAP[k],'plain':1});z.d['hide']=['r99:tree','r117:scene'];return z
def W_(S,z,a,near,side,**k): return must(S.wall('xb_'+a if not a.startswith(('re_','rf_','rg_','g_','s1_')) else a,near,side,**{'maxd':2.8,**k}),a,near)
def pol(a,r): t=math.radians(a);return round(C+r*math.cos(t),2),round(C+r*math.sin(t),2)
def over(z,n,cx,cy,w,h,**k): z.decal(D+n+'.webp',cx-w/2,cy-h/2,cx+w/2,cy+h/2,raw=1,z=1,**k)          # 다른 깔개 위에 덮는 깔개
def lane(t,d): return round(t+d/2,2),round(t-d/2,2)          # 길: t = 아래로 갈수록 커지는 자리, d = 화면 오른쪽(+)·왼쪽(-)
def dia(z,name,t0,t1,step,L,**k):
    t=t0
    while t<=t1+.01: mat_(z,name,t,t,L,L,raw=1,**k);t+=step
def end(z,e,dark,w=3.4,clue='wood'): z.d['clue']=clue;z.edge(w,e);z.d['dark']=dark;return z
# ---- R-05 승전 행진과 난파선 ---------------------------------------------------------------------------------
def reb():
    """탈선 광장: 승전 행진이 돌던 광장 한복판에 기관차가 처박혔다. 네 줄로 돌던 발자국은 고랑 앞에서 흩어졌고, 외눈 등만 켜져 있다"""
    z=Z('RE-B');K=keepof(z);S=Slots(z,K);H=Slots(z)
    mat_(z,'xb_marchring',C,C,30,30,raw=1,a=.92);mat_(z,'xb_rail',8.2,C,9.6,3.2,raw=1);over(z,'xb_gouge',21.0,32.1,18,7.6)
    for y,k in((26.95,0),(C,1),(34.05,0)): z.hang('xb_stall%d_w'%k,'w',y,0,face=3.12)
    W_(S,z,'stand',(26.0,3),'n',maxd=3.4);W_(S,z,'stand',(35.2,3),'n',maxd=3.4)
    obj(z,'xb_wreck',31.6,32.6,pad=-.45);light(z,34.0,36.4,4.6,.46,WARM);light(z,29.4,31.4,4.6,.20,AMBER)
    for i,(a,r) in enumerate(((158,20.8),(202,20.8),(236,21.0),(304,21.0),(338,20.8),(18,20.4),(112,20.8))): x,y=pol(a,r);obj(z,'xb_flagpole',x,y,pad=-.10)
    for k,a,r in((0,222,18.6),(1,316,19.6),(0,96,20.4),(1,146,19.6)): x,y=pol(a,r);obj(z,'xb_bassdrum%d'%k,x,y,pad=-.12)
    for a,r in((230,19.8),(322,18.8),(136,20.4)): x,y=pol(a,r);obj(z,'xb_horn',x,y,pad=-.10)
    x,y=pol(182,19.2);obj(z,'xb_wheelset0',x+2.4,y-3.4,pad=-.06);x,y=pol(64,19.6);obj(z,'xb_wheelset1',x,y,pad=-.06)
    for x,y in((26.4,8.6),(35.6,8.8),(18.8,18.2),(44.2,20.0),(43.6,42.4),(21.6,45.0),(59.8,58.0)): mat_(z,'xb_confetti',x,y,6.4,5.2,**({'turn':1} if 0 else {}),a=.95)
    H.wall('re_banner',(57.0,52),'n',hang=1.0,maxd=3);H.wall('re_banner',(63.2,52),'n',hang=1.0,maxd=3)
    x,y=pol(222,18.6);light(z,x+.6,y+.8,3.4,.24,BONE);x,y=pol(316,19.6);light(z,x+.6,y+.8,3.4,.24,BONE)
    light(z,30.4,8.4,5.0,.24,SIG);light(z,9.4,C,4.0,.24,STEELB)
    for x,y in((42.6,21.0),(20.6,43.4),(46.0,45.0)): light(z,x,y,6.2,.15,STEELB)
    light(z,60.4,59.6,5.0,.22,BONE)
    return end(z,.44,0x0a0a0c,3.6,'steel')
def red():
    """끊긴 철길: 누군가 검은 틈 위에 흰 물감으로 발판을 그려 주었다. 벽마다 사람이 비켜 숨던 자리"""
    z=Z('RE-D');K=keepof(z);S=Slots(z,K);H=Slots(z)
    dia(z,'xb_diagrail',11,59,8,15.9,color=0xe2ded8)
    over(z,'xb_gap',42.4,42.4,14.16,14.16)
    for x,y in(lane(55.4,-9.4),lane(48.0,10.8),lane(35.0,-8.8),lane(27.4,9.4),lane(18.6,-7.4)): mat_(z,'lotpuddle',x,y,5,3.6,a=.85)
    # 위: 무너져 막힌 굴 끝
    for k,x,y in((0,9.2,5.0),(1,11.0,5.9),(1,5.0,9.3),(0,6.6,11.0),(1,7.4,7.4)): obj(z,'re_rubble%d'%k,x,y,pad=-.10)
    W_(H,z,'niche0',(15.4,3),'n',hang=0);W_(H,z,'niche1',(3,15.6),'w',hang=0);W_(S,z,'sleepers',(20.4,3),'n');W_(H,z,'cablebox',(3,20.6),'w',hang=.0);obj(z,'xb_blocksig',*lane(19.5,12.6),pad=.0);obj(z,'xb_sleepers_w',*lane(23.5,-11.6),pad=-.04)
    # 가운데
    W_(H,z,'niche1',(30.6,11),'n',hang=0);W_(H,z,'niche0',(11,30.4),'w',hang=0);W_(H,z,'cablebox',(38.4,18),'n',hang=.0);W_(S,z,'sleepers',(18,38),'w');obj(z,'xb_blocksig',*lane(33.5,-12.4),pad=.0);obj(z,'re_bags',*lane(33,12.6),pad=-.08)
    W_(H,z,'niche0',(45.6,26),'n',hang=0);W_(H,z,'niche1',(26,45.6),'w',hang=0)
    # 아래: 코어 앞에 선 손수레 차, 타고 온 이는 없다
    x,y=lane(50.4,5.02);z.put('xb_handcar',x,y);z.solid(x-.58,y-.58,x+.58,y+.58);light(z,x-1.1,y-1.1,3.2,.44,AMBER)
    W_(H,z,'niche1',(56.8,37),'n',hang=0);W_(H,z,'niche0',(37,56.6),'w',hang=0);W_(H,z,'cablebox',(64.6,45),'n',hang=.0);obj(z,'xb_blocksig',*lane(56.5,12.6),pad=.0);obj(z,'xb_sleepers_n',*lane(60.2,-11.6),pad=-.04);obj(z,'re_bags',*lane(53.0,-10.6),pad=-.08);obj(z,'re_rubble1',*lane(59.6,10.0),pad=-.10)
    for x,y in((15.4,4.8),(4.8,15.6),(30.6,12.8),(12.8,30.4),(45.6,27.8),(27.8,45.6),(56.8,38.8),(38.8,56.6)): light(z,x,y,3.2,.32,AMBER)
    light(z,42.4,42.4,5.6,.16,STEELB);light(z,24,24,5.0,.14,BONE);light(z,58.6,58.6,5.4,.20,BONE);light(z,33.6,33.6,4.6,.13,BONE)
    return end(z,.50,0x080706,3.2,'steel')
def reg():
    """대피 승강장: 찢어진 승전 벽지 뒤의 진짜 비상구로 사람들이 빠져나갔다. 초록 화살표와 신발 자국이 위로 이어진다"""
    z=Z('RE-G');K=keepof(z);S=Slots(z,K);H=Slots(z)
    dia(z,'xb_evacway',12.2,61.2,7,11.9,a=.94)
    # 위: 비상구
    W_(H,z,'exitdoor',(12.2,3),'n',hang=0);mat_(z,'xb_spill',12.9,6.6,6.4,7.0,raw=1,a=1,color=0xeafff4);light(z,12.4,5.2,4.4,.48,CLINIC)
    W_(S,z,'lockers',(3,8.8),'w');W_(S,z,'lockers',(3,11.4),'w');W_(S,z,'triage',(3,16.4),'w');obj(z,'xb_handrail_n',8.2,4.6,pad=-.04);obj(z,'xb_handrail_n',16.6,4.6,pad=-.04);obj(z,'re_bags',6.0,7.4,pad=-.08);obj(z,'re_bags',21.2,5.0,pad=-.08)
    # 가운데
    W_(S,z,'kiosk',(30.8,11),'n');obj(z,'re_clock_n',*lane(33.6,13.0),pad=-.02);W_(S,z,'re_pbench',(11,30.8),'w');W_(S,z,'lockers',(15,35.4),'w');W_(S,z,'triage',(42,22),'n');W_(S,z,'lockers',(22,41.4),'w');
    obj(z,'re_bags',*lane(31.6,-10.8),pad=-.08);obj(z,'xb_handrail_n',*lane(37.4,10.6),pad=-.04);obj(z,'re_pbench_n',*lane(27.0,12.6),pad=-.06);obj(z,'xb_handrail_w',*lane(24.2,-10.4),pad=-.04)
    # 아래: 출발점
    W_(S,z,'lockers',(50.0,30),'n');W_(S,z,'re_pbench',(57,37),'n');W_(S,z,'triage',(30,50.0),'w');W_(S,z,'kiosk',(37,57.0),'w');W_(S,z,'re_pbench',(64.8,45),'n')
    obj(z,'re_bags',*lane(49.6,10.6),pad=-.08);obj(z,'xb_handrail_w',*lane(52.8,-10.4),pad=-.04);obj(z,'re_sign_n',*lane(59.0,11.6),pad=-.02);obj(z,'re_bags',*lane(61.0,-10.4),pad=-.08);obj(z,'re_pbench_w',*lane(45.0,-12.4),pad=-.06)
    for n,t,d,w,h in(('newsfall',45.4,8.6,5.0,3.9),('newsfall',22.8,9.0,4.6,3.5),('medals',31.0,-8.0,4.0,3.0),('newsfall',55.4,-9.0,5.0,3.9),('tapefall',37.6,7.6,6.4,1.8)): mat_(z,n,*lane(t,d),w,h,a=.95)
    for t,a in((60,.24),(49,.22),(38,.22),(27,.24)): light(z,t,t,6.0,a,CLINIC)
    for t,d in((55,12),(55,-12),(43,13),(43,-13),(31.5,13),(31.5,-13),(20.4,8.6)): light(z,*lane(t,d),4.4,.27,GREENL)
    obj(z,'re_cart_w',*lane(34.6,-9.2),pad=-.05);obj(z,'re_cart_n',*lane(49.0,-9.6),pad=-.05);obj(z,'re_bags',*lane(41.4,9.8),pad=-.08);obj(z,'re_bags',*lane(19.4,-8.2),pad=-.08)
    return end(z,.34,0x0b100e,3.0,'steel')
# ---- R-06 전기집과 원고지 살의 저자 -----------------------------------------------------------------------------
def rfb():
    """위인전 서고: 바닥 한가운데 거대한 위인전이 펼쳐졌고, 서명만 남은 여섯 거장의 흉상이 내려다본다"""
    z=Z('RF-B');K=keepof(z);S=Slots(z,K);H=Slots(z)
    mat_(z,'xb_scriptring',C,C,27,27,raw=1,a=.92);obj(z,'xb_giantbook',C,C-.2,pad=-.30);light(z,C,C-.2,4.6,.40,DAY)
    for k,a in enumerate((158,184,211,239,262,293)): x,y=pol(a,20.6);obj(z,'xb_plinth%d'%k,x,y,pad=-.04);light(z,x+.6,y+.7,2.4,.24,LEAFY)
    for x,y in((26.6,3),(34.4,3)): p=W_(S,z,'readdesk',(x,y),'n',clear=1);light(z,p[0],p[1]+.5,2.4,.32,BANK)
    for x,y in((3,26.6),(3,34.4)): p=W_(S,z,'readdesk',(x,y),'w',clear=1);light(z,p[0]+.5,p[1],2.4,.32,BANK)
    for p,s in(((23.4,4),'n'),((37.6,4),'n'),((4,23.4),'w'),((4,37.6),'w')): W_(S,z,'ladder',p,s)
    W_(S,z,'readdesk',(61.6,52),'n')
    for a,r in((325,20.4),(130,20.6),(84,20.8)): x,y=pol(a,r);obj(z,'rf_paperstack%d_n'%(a%2),x,y,pad=-.04)
    for x,y in((41.6,41.8),(21.6,42.8),(43.6,22.6)): mat_(z,'paperspill',x,y,4.4,3.4,a=.95)
    light(z,60.6,58.6,5.0,.26,LEAFY);light(z,44.5,42,6.4,.17,LEAFY);light(z,18.6,41.6,5.6,.15,LEAFY)
    return end(z,.40,0x0c0806,3.6)
def rfd():
    """활자 인쇄소: 바닥에 떨어진 피가 위로 갈수록 활자가 된다. 멈춘 판 위에 다음 권이 걸려 있다"""
    z=Z('RF-D');K=keepof(z);S=Slots(z,K);H=Slots(z)
    mat_(z,'xb_bloodtype',54.2,54.2,14.57,14.57,raw=1,a=.96);dia(z,'xb_typelines',12.9,45.0,8,11.96,a=.96)
    obj(z,'xb_press_n',9.4,8.6,pad=-.06);light(z,10.2,9.4,4.4,.44,WARM)
    # 위: 종이
    W_(S,z,'typecab',(10.0,3),'n');W_(S,z,'typecab',(13.0,3),'n');W_(S,z,'typecab',(3,11.6),'w');obj(z,'xb_newsroll0',*lane(19.4,11.8),pad=-.06);obj(z,'xb_newsroll1',*lane(23.2,12.4),pad=-.06);obj(z,'xb_newsroll0',*lane(17.6,-12.2),pad=-.06);W_(S,z,'rf_paperstack0',(3,19.0),'w')
    # 가운데: 널어 말리는 교정지
    for t,d,s in((28.8,-12.6,'w'),(33.2,-11.4,'w'),(30.6,13.0,'n'),(35.6,11.6,'n'),(40.0,-12.4,'w')): obj(z,'xb_dryline_'+s,*lane(t,d),pad=-.04)
    W_(S,z,'typecab',(42.0,22),'n');obj(z,'xb_sortheap0',*lane(39.4,9.4),pad=-.08);W_(S,z,'rf_paperstack1',(35.0,15),'n')
    # 아래: 인쇄기
    obj(z,'xb_inkdrum',*lane(53.4,13.4),pad=-.06);obj(z,'xb_inkdrum',*lane(47.6,-11.2),pad=-.06);obj(z,'xb_sortheap1',*lane(55.8,9.8),pad=-.08);obj(z,'xb_sortheap0',*lane(52.6,-9.8),pad=-.08)
    W_(S,z,'typecab',(30,50.2),'w');W_(S,z,'typecab',(37,57.0),'w');W_(S,z,'typecab',(61.0,41),'n');obj(z,'xb_dryline_n',*lane(57.6,-11.4),pad=-.04);obj(z,'xb_newsroll1',*lane(59.4,11.2),pad=-.06);mat_(z,'inkspill',*lane(49.6,-9.0),4.6,3.4,a=.9);mat_(z,'types',*lane(43.6,8.6),4.2,3.4);mat_(z,'types2',*lane(59.4,-8.6),4.2,3.4)
    for t in(58.5,47,35.5,24,13.5): light(z,t,t,6.2,.22,SKY)
    for t,d in((52.4,-10),(39.4,10),(26,-11)): light(z,*lane(t,d),3.6,.17,SKY)
    light(z,56.4,56.4,3.0,.16,RED)
    return end(z,.30,0x0c0c0e,3.0)
def rfg():
    """여섯 화폭: 저마다의 붓길이 바닥을 흘러 위 끝 빈 의자 하나로 모인다. 남의 이름으로 살지 않기로 한 자리"""
    z=Z('RF-G');K=keepof(z,[(9.6,9.6,1.0)]);S=Slots(z,K);H=Slots(z);s=8.697;t0=9.2
    for p,L in enumerate((15.29,18.03,19.52,19.92,19.92)): c=t0+s*(p+.5);mat_(z,'xb_sixstroke%d'%p,c,c,L,L,raw=1,a=.95)
    obj(z,'rf_guestchair',8.6,8.6,pad=.0);light(z,9.0,9.0,3.0,.46,CHAIR);z.hang('rf_bigsheet_n','n',7.2,.0,face=3.12);z.solid(5.5,3,8.9,3.8);obj(z,'rf_tablepic',11.4,7.0,pad=-.04)
    P=((0,(16.4,3),'n'),(1,(3,17.0),'w'),(2,(34.8,15),'n'),(3,(15,35.0),'w'),(4,(50.0,30),'n'),(5,(30,50.0),'w'))
    for k,near,sd in P:
        p=W_(S,z,'canvas%d'%k,near,sd,mid=k>1);light(z,p[0]+(0 if sd=='n' else 1.7),p[1]+(1.7 if sd=='n' else 0),3.4,.26,DAY);q=(p[0]+1.35,p[1]+.95) if sd=='n' else (p[0]+.95,p[1]+1.35);obj(z,'xb_pot%d'%k,*q,pad=-.04)
    obj(z,'xb_stepladder',*lane(22.6,12.4),pad=-.06);obj(z,'xb_stepladder',*lane(46.4,-13.0),pad=-.06);W_(S,z,'rf_canvasstack',(27.0,7),'n');W_(S,z,'rf_canvasstack',(7,27.0),'w');W_(S,z,'rf_canvasstack',(57.0,37),'n');W_(S,z,'rf_canvasstack',(41,61.0),'w');W_(S,z,'rf_paintshelf',(42.0,22),'n');W_(S,z,'rf_paintshelf',(22,42.0),'w')
    obj(z,'rf_stool',*lane(40.0,12.6),pad=-.04);obj(z,'rf_stool',*lane(29.0,-12.4),pad=-.04);obj(z,'xb_pot0',*lane(53.6,11.4),pad=-.04);obj(z,'xb_pot5',*lane(57.6,-11.6),pad=-.04);obj(z,'xb_pot3',*lane(34.0,-10.8),pad=-.04);obj(z,'xb_stepladder',*lane(60.6,12.2),pad=-.06);obj(z,'rf_stool',*lane(62,-9.6),pad=-.04)
    for x,y in(lane(46.0,9.6),lane(55.4,-9.0),lane(27.6,8.8)): mat_(z,'paintspots',x,y,4.6,3.4,a=.9)
    for t,a in((60,.20),(49,.20),(38,.20),(27,.22)): light(z,t,t,6.4,a,DAY)
    return end(z,.26,0x14120f,3.0)
# ---- R-07 책등에서 풀린 귀환길 -----------------------------------------------------------------------------------
def rgb():
    """꺼진 교차로: 파란불이 돌아오지 않는 거리. 쓰러진 신호기와 젖은 교정쇄, 불 켜진 창 하나"""
    z=Z('RG-B');K=keepof(z);S=Slots(z,K);H=Slots(z)
    mat_(z,'xb_scramble',C,C,22,22,raw=1,a=.92);obj(z,'xb_bigsignal',23.9,22.3,pad=-.25);light(z,25.4,24.6,4.2,.34,DEADB);obj(z,'xb_policebox',C,C,pad=-.05)
    for x,f,k in((23.5,4,1),(26.55,3,0),(37.5,4,1)): z.hang('xb_shutter%d_n'%k,'n',x,0,face=f+.12)
    z.hang('xb_litshop_n','n',34.5,0,face=3.12);mat_(z,'xb_spill',35.0,6.4,5.2,6.4,raw=1,a=.95,color=0xffc884);light(z,34.6,5.4,3.8,.46,SHOPW)
    for y,f,k in((23.5,4,0),(26.6,3,1),(29.6,3,0),(34.4,3,1),(37.5,4,0)): z.hang('xb_shutter%d_w'%k,'w',y,0,face=f+.12)
    x,y=pol(318,20.4);obj(z,'xb_phonebox',x,y,pad=-.04);light(z,x+.4,y+.9,3.0,.26,DEADB)
    for a,r in((196,17.0),(254,17.0),(28,19.8),(76,20.0)): x,y=pol(a,r);obj(z,'rg_pedlight_n' if a in(254,76) else 'rg_pedlight_w',x,y,pad=.02)
    x,y=pol(336,21.4);obj(z,'rg_powerpole_n',x,y,pad=-.05);x,y=pol(128,21.4);obj(z,'rg_powerpole_w',x,y,pad=-.05)
    for k,x,y in((0,39.8,17.4),(1,17.0,38.4),(0,42.8,40.6),(1,31.6,47.6),(0,12.0,24.0)): mat_(z,'xb_puddle%d'%k,x,y,*((5.4,4.4) if k==0 else (6.4,4.6)),raw=1,a=.96)
    for x,y in((41.0,19.0),(18.8,39.6),(41.4,42.0),(27.0,19.8)): mat_(z,'xb_proofs',x,y,4.2,3.2)
    obj(z,'xb_policebox',59.6,57.4,pad=-.05) if 0 else None;W_(S,z,'shutter0',(61.0,52),'n',maxd=3.4) if 0 else z.hang('xb_shutter0_n','n',61.2,0,face=52.12);z.hang('xb_shutter1_n','n',57.6,0,face=52.12)
    for x,y,r,a in((C,C,7.6,.18),(17.0,38.6,5.4,.16),(40.0,17.2,5.0,.14),(43.4,41.4,5.6,.15),(60.2,59.4,5.0,.18),(9,30.5,4.6,.12)): light(z,x,y,r,a,DEADB)
    return end(z,.46,0x07080d,3.6,'steel')
def rgd():
    """검은 공방: 악몽을 빻던 톱니가 모두 멈췄다. 화덕은 식었고, 방금 누가 일어난 의자 하나에만 등이 남았다"""
    z=Z('RG-D');K=keepof(z);S=Slots(z,K);H=Slots(z)
    # 바닥에 박힌 톱니 줄: 화덕에서 내려온 힘이 맞물려 돌던 자리. 하나가 빠져 녹 자국만 남았고, 그래서 모두 멈췄다
    for k,t,d in((0,57.4,3.5),(1,52.0,-3.7),(0,46.6,3.5),(0,35.8,3.5),(1,30.4,-3.7),(0,25.0,3.5),(1,19.6,-3.7)): mat_(z,'xb_cogfloor%d'%k,*lane(t,d),*((12,12) if k==0 else (8.6,8.6)),raw=1)
    mat_(z,'xb_gearprint',*lane(41.2,-3.7),9.0,9.0,raw=1)
    # 위: 벼림터
    W_(S,z,'furnace',(11.6,3),'n');light(z,11.8,5.6,4.6,.46,EMBER);W_(S,z,'gear0',(17.0,3),'n');obj(z,'xb_hammer_w',*lane(19.6,-13.0),pad=-.06);W_(H,z,'toolrack',(3,11.0),'w',hang=.36);W_(H,z,'toolrack',(3,15.0),'w',hang=.36);mat_(z,'xb_soot',12.4,8.4,7,5.4,a=.95)
    # 가운데: 빠진 톱니 곁에 놓인 의자
    W_(S,z,'gear1',(30.9,11),'n',mid=True);W_(S,z,'gear1',(11,31.0),'w',mid=True);W_(H,z,'toolrack',(38.6,18),'n',hang=.36);W_(S,z,'rg_cart',(18,38.2),'w');obj(z,'xb_irondoor',*lane(34.4,-11.0),pad=-.30);W_(S,z,'gear0',(46.0,26),'n',mid=True);obj(z,'rg_cart_n',*lane(28.6,12.4),pad=-.04)
    x,y=lane(42.6,-9.8);obj(z,'rg_mendchair',x,y,pad=.0);light(z,x+.5,y+.2,4.0,.50,WARM)
    # 아래: 멈춘 망치
    W_(S,z,'gear0',(57.0,37),'n',mid=True);obj(z,'xb_hammer_w',*lane(52.4,13.2),pad=-.06);W_(H,z,'toolrack',(64.8,45),'n',hang=.36);W_(H,z,'toolrack',(37,57.0),'w',hang=.36);W_(S,z,'gear1',(41,61.0),'w',mid=True);mat_(z,'xb_soot',*lane(62,-8.4),6,5,a=.9);obj(z,'xb_hammer_w',*lane(56.4,-12.4),pad=-.06)
    for t,d,r,a in((58.6,0,6.2,.24),(47.4,3,6.0,.20),(35.4,3,6.0,.20),(24.4,0,6.0,.20),(52.4,11,4.6,.20),(30.4,-9,4.6,.18)): light(z,*lane(t,d),r,a,STEELB if d else PALE)
    return end(z,.38,0x050506,3.2,'steel')
def rgg():
    """별 정원 오르막: 잘린 악몽의 밑동에 새순이 돋았다. 물감으로 찍은 별을 따라 디딤돌이 위로 이어진다"""
    z=Z('RG-G');K=keepof(z);S=Slots(z,K);H=Slots(z)
    dia(z,'xb_steppath',12.0,61.0,7,11.2)
    for k,t,d in((0,57.6,8.6),(1,52.0,-9.4),(0,44.4,9.0),(1,38.2,-8.6),(0,30.4,8.8),(1,25.0,-9.2),(1,18.6,7.8),(0,62.6,-7.0)): mat_(z,'xb_starpaint%d'%k,*lane(t,d),6.4,6.4,raw=1)
    # 위: 새순
    obj(z,'xb_sprout',8.8,8.8,pad=-.25);light(z,9.4,9.4,4.0,.46,SPRING);W_(S,z,'pergola',(14.4,3),'n',maxd=3.2);W_(S,z,'pergola',(3,14.4),'w',maxd=3.2);obj(z,'xb_starpot',*lane(15.0,6.6),pad=-.06)
    for t,d in((21.0,11.0),(27.6,-11.0),(34.6,11.6),(41.4,-11.4),(48.2,11.6),(54.8,-11.6),(59.0,11.2)): x,y=lane(t,d);obj(z,'xb_stonelamp',x,y,pad=-.06);light(z,x+.4,y+.5,3.2,.34,STAR)
    obj(z,'xb_sundial',*lane(50.4,-13.6) if 0 else lane(44.8,-9.4),pad=-.05);light(z,*lane(45.6,-8.4),3.0,.22,MOON)
    W_(S,z,'pergola',(34.8,15),'n',maxd=3.4) if 0 else None;W_(S,z,'s1_ironbench',(42,22),'n') if 0 else None;W_(S,z,'pergola',(59.4,41),'n',maxd=3.8,gap=.0) if 0 else None
    obj(z,'xb_starpot',*lane(57.0,-12.4),pad=-.06);W_(S,z,'pergola',(42.0,22),'n',maxd=3.4,gap=.05);W_(S,z,'pergola',(22,42.0),'w',maxd=3.4,gap=.05)
    for a,t,d in(('rg_branch0',30.6,13.6),('rg_branch1',36.8,-13.8),('rg_branch2',51.6,13.8),('rg_branch0b',58.2,-13.0),('rg_branch1b',24.0,-13.4)): obj(z,a,*lane(t,d),pad=-.20)
    for t,a in((60,.20),(48,.19),(36,.19),(24,.20)): light(z,t,t,6.4,a,MOON)
    return end(z,.40,0x070b0e,3.2,'stone')
# ---- 엔딩 미카엘라의 귀환 -------------------------------------------------------------------------------------
def mb():
    """돌아간 문들의 뜰: 저마다의 주인에게 돌아간 문 여섯이 반쯤 열려 있다. 한가운데에는 베어 끊긴 검은 매듭"""
    z=Z('M-B');K=keepof(z);S=Slots(z,K);H=Slots(z)
    mat_(z,'xb_threads',C,C,36,36,raw=1);obj(z,'xb_cutrope',C,C,pad=-.35);light(z,C,C,5.4,.30,WHITE)
    TINT=(0xd4f2ff,0xffd49a,0xffc98a,0xffbe8c,0xcfe0ff,0xffe2b8);G=(CLINIC,BED,AMBER,CHAIR,PALE,GOLD)
    for k,a,s in((1,151,'w'),(3,178,'w'),(5,205,'w'),(0,243,'n'),(2,267,'n'),(4,296,'n')):
        x,y=pol(a,20.4);obj(z,'xb_door%d_%s'%(k,s),x,y,pad=-.10)
        if s=='n': mat_(z,'xb_spill',x+.45,y+3.0,4.6,5.6,raw=1,a=1,color=TINT[k]);light(z,x+.1,y+1.9,3.0,.36,G[k])
        else: mat_(z,'xb_spill',x+3.0,y+.45,5.6,4.6,turn=1,raw=1,a=1,color=TINT[k]);light(z,x+1.9,y+.1,3.0,.36,G[k])
    x,y=pol(330,20.6);obj(z,'xb_coatchair',x,y,pad=-.05);light(z,x+.4,y+.6,2.6,.36,GOLD)
    for a,r in((312,20.6),(226,21.2),(128,20.8),(8,20.4),(80,20.4)): x,y=pol(a,r);obj(z,'xb_threadpost',x,y,pad=-.05)
    for p,s in(((23.4,4),'n'),((37.6,4),'n'),((4,23.4),'w'),((4,37.6),'w'),((58.0,52),'n'),((63.0,52),'n')): S.wall('g_root0' if 0 else 's1_ironbench',p,s) if 0 else None
    for a,r in((348,21.4),(104,21.0)): x,y=pol(a,r);obj(z,'xb_waylamp',x,y,pad=-.05) if 0 else obj(z,'rg_woodchair_%s'%('n' if a<200 else 'w'),x,y,pad=-.05)
    obj(z,'xb_threadpost',57.0,54.6,pad=-.05);obj(z,'xb_threadpost',64.4,54.6,pad=-.05)
    light(z,60.4,59.0,5.4,.28,GOLD);light(z,44.0,42.0,6.6,.20,WHITE);light(z,20.6,43.6,5.4,.16,GOLD)
    return end(z,.30,0x15130f,3.0,'stone')
def md():
    """밤의 침대 길: 재워 보낸 이들의 빈 침대가 반듯하다. 바닥에는 달이 차오르고, 침대마다 달 뜬 창과 작은 등, 밤새 지켜보던 의자가 하나씩"""
    z=Z('M-D');K=keepof(z);S=Slots(z,K);H=Slots(z)
    def bay(k,x,y,s,mid=True):
        """잠자리 하나: 별무늬 벽지 한 면과 달 뜬 창, 침대, 머리맡 등, 지켜보던 의자, 달 깔개"""
        n=s=='n';q=W_(H,z,'nightpane',(x,y),s,hang=.82,maxd=3.4,mid=mid,gap=.05);c=q[0] if n else q[1]
        p=W_(S,z,'nightbed%d'%k,(c-.85,y) if n else (x,c-.85),s,gap=.04);l=W_(S,z,'bedlamp',(c+.12,y) if n else (x,c+.12),s,gap=.03);light(z,l[0]+(.1 if n else .9),l[1]+(.9 if n else .1),2.9,.40,BED)
        w=(c+1.15,y+1.25) if n else (x+1.25,c+1.15);obj(z,'xb_watchchair_'+s,*w,pad=-.05)
        mat_(z,'xb_bedrug',p[0]+.9 if n else p[0]+1.9,p[1]+1.9 if n else p[1]+.9,*((2.9,2.0) if n else (2.0,2.9)),**({} if n else {'turn':1}))
        if n: z.decal(D+'s2_moonpatch.webp',c-1.6,q[1]+2.6,c+3.0,q[1]+8.0,a=1,raw=1)
        else: z.decal(D+'s2_moonpatch.webp',q[0]+2.6,c-1.6,q[0]+8.0,c+3.0,turn=1,a=1,raw=1)
    bay(0,9.4,3,'n',False);bay(1,3,14.4,'w',False);bay(2,31.0,11,'n');bay(3,11,31.0,'w');bay(3,46.0,26,'n');bay(0,26,46.0,'w');bay(1,57.0,37,'n');bay(2,37,57.0,'w')
    for t,d,s in((21.0,11.2,'w'),(22.8,-11.6,'w')): obj(z,'xb_foldscreen_'+s,*lane(t,d),pad=-.04)
    for t,d in((38.6,11.4),(36.6,-12.0)): obj(z,'rg_bedside_n',*lane(t,d),pad=-.05)
    for t,d in((52.0,-11.2),(60.4,10.4)): obj(z,'rg_iv',*lane(t,d),pad=-.02)
    for j,t in enumerate((57.0,49.5,42.0,34.5,27.0,19.5,12.0)): mat_(z,'xb_moon%d'%j,t,t,7.2,7.2,raw=1,a=.96)          # 아래 초승달에서 위 보름달까지 차오른다
    for t,r,a in((12.0,6.0,.34),(23.0,6.0,.24),(34.5,6.0,.22),(46.0,6.0,.20),(58.0,6.0,.20)): light(z,t,t,r,a,MOON)
    return end(z,.40,0x060812,3.2)
def mg():
    """흰빛의 귀환로: 위 끝 문에서 쏟아진 빛이 길이 된다. 양옆 창에 지나온 세계가 비친다. 코어 곁에는 남기로 한 이의 자리"""
    z=Z('M-G');K=keepof(z);S=Slots(z,K);H=Slots(z)
    for i,t in enumerate((11,19,27,35,43,51,59)): mat_(z,'xb_lightroad',t,t,13.98,13.98,raw=1,a=(.80,.78,.74,.68,.60,.50,.40)[i])
    W_(H,z,'lightdoor',(10.4,3),'n',hang=0);mat_(z,'xb_spill',11.2,7.0,7.6,7.8,raw=1,a=1,color=0xfffaf0);light(z,10.6,5.6,5.2,.44,WHITE);light(z,13.4,13.4,7.2,.22,GOLD);light(z,23,23,6.6,.15,GOLD)
    # 길 양옆에 마주 선 창 여섯: 지나온 세계가 저마다 제 빛을 길 쪽으로 흘린다
    for k,t,d in((0,19.6,9.6),(1,19.6,-9.6),(2,34.0,9.8),(3,34.0,-9.8),(4,48.4,9.6),(5,48.4,-9.6)):
        n=k%2==0;x,y=lane(t,d);obj(z,'xb_world%d_%s'%(k,'n' if n else 'w'),x,y,pad=-.05);tint=(0x9fd0c8,0xb8d4ea,0xe6ecf4,0xffc09a,0xd8cdb8,0xa8b8f0)[k];light(z,x+(-.3 if n else 1.7),y+(1.7 if n else -.3),3.4,.30,(CLINIC,SKY,PALE,CHAIR,DAY,NIGHT)[k])
        if n: z.decal(D+'s2_moonpatch.webp',x-1.5,y+.5,x+1.5,y+4.4,a=1,raw=1,color=tint)
        else: z.decal(D+'s2_moonpatch.webp',x+.5,y-1.5,x+4.4,y+1.5,turn=1,a=1,raw=1,color=tint)
    for t,d in((12.6,-8.4),(26.8,7.2),(26.8,-7.2),(41.2,7.2),(41.2,-7.2),(55.6,7.2),(58.6,-10.6)): x,y=lane(t,d);obj(z,'xb_waylamp',x,y,pad=-.05)
    for i,t in enumerate((13.4,21.4,29.4,37.4,45.4,53.4)): over(z,'xb_homesteps'+('1' if i%2 else ''),t,t,12.0,12.0,a=(.95,.95,.9,.75,.55,.30)[i])          # 문으로 돌아간 이들의 발자국: 신발이 저마다 다르다
    x,y=lane(56.8,-8.6);obj(z,'xb_staysword',x,y,pad=-.05);light(z,x+.4,y+.5,2.8,.30,PALE)
    for a,near,s in(('rg_woodchair',(39.0,18),'n'),('rg_woodchair',(22,42.0),'w')): W_(S,z,a,near,s,maxd=3.4)
    light(z,34.6,34.6,6.0,.15,GOLD);light(z,46.4,46.4,5.6,.14,GOLD);light(z,58.4,58.4,5.0,.13,PALE)
    return end(z,.28,0x14120f,3.0,'stone')
TONE={'RE-B':(76,(.94,1.0,1.10),(206,212,226)),'RE-D':(70,(1.10,1.0,.86),(244,226,196)),'RE-G':(83,(.88,1.06,.99),(228,240,232)),'RF-B':(74,(1.10,.99,.86),(240,222,198)),'RF-D':(82,(.99,1.0,1.04),(224,226,230)),'RF-G':(83,(1.03,1.0,.95),(244,240,230)),
 'RG-B':(64,(.92,.98,1.16),(196,200,226)),'RG-D':(68,(1.04,.98,.97),(214,206,204)),'RG-G':(74,(.80,1.09,1.02),(200,220,222)),'M-B':(83,(1.07,1.0,.88),(248,240,224)),'M-D':(82,(.74,.92,1.36),(204,214,246)),'M-G':(83,(1.02,1.0,.97),(250,246,238))}
EXTRA={}
FIX={'RE-B':('wreck','stall','stand'),'RE-D':('handcar',),'RE-G':('exitdoor',),'RF-B':('giantbook','plinth'),'RF-D':('press',),'RF-G':('canvas','guestchair','tablepic'),'RG-B':('bigsignal','policebox','shutter'),'RG-D':('mendchair','gear'),'RG-G':('sprout','pergola'),'M-B':('xb_door','knot'),'M-D':('nightbed',),'M-G':('staysword',)}
F={'RE-B':reb,'RE-D':red,'RE-G':reg,'RF-B':rfb,'RF-D':rfd,'RF-G':rfg,'RG-B':rgb,'RG-D':rgd,'RG-G':rgg,'M-B':mb,'M-D':md,'M-G':mg}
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
    return o
