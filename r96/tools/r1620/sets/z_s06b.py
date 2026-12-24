# S-06 (앞 열한 구역) 원형 발판의 공동 ← 고가도로 잔해 아래 ← 허리가 끊어진 고가도로 ← 기계의 반란 ← 유리 감옥 ← 기밀 금고 ← 중앙 통제실 ← 생체 공장 ← 북부 방어선 ← 대기실 ← 무너지는 상가
from setkit import *
import z_s06 as A
from z_s06 import Slots,light,cage,mat_,must,keepof,D,WARM,BONE,COLD,CYAN,GREEN
RED='#ff4a2c';A.LC[RED]=(1,.30,.18);CAPUP=150
from maze import info
PACK=[(r's6_(timepad|quantum|labchair|ringdoor|authpost|timedesk|pairtable)','reset36'),(r's6_(bigpier|pier[01]|deckslab|roadsign|culvert|bluejacket|skydrone)','reset37'),(r's6_(apc|stretcher|bentpole)','reset38'),(r's6_(carpile|sandbag|piercharge)','reset39'),
 (r's6_(ugv|relaymast|cmdtent|ultiboard|fence|gunpile)','reset40'),(r's6_(glasscell|puppet|armfreeze|spine|eyeview|sendconsole)','reset41'),(r's6_(sealcab|seamap|alienboard|deathprint|serverpillar|corestand|floatgun|hang_crane|turret[01])','reset42'),
 (r's6_(tank|skeleton|graftline|hang_magnet|steelbundle|crosscart|turret2)','reset43'),(r's6_(howitzer|siren|cover|roofturret)','reset44'),(r's6_(herseat|tripledoor|cooler|vestdrop|salinecart|gaspipe|helm)','reset45'),(r's6_(shop|halfcolumn)','reset46'),(r's6_pillarcap','reset36'),(r's6_','reset45')]
CAP={11:0x1b2a30,10:0x2c2a28,9:0x302e2c,8:0x2f2c2a,7:0x1f2a34,6:0x232428,5:0x20242c,4:0x1a2622,3:0x2b2b2a,2:0x34403f,1:0x33302d}
NAME={11:'timerotunda',10:'underpass',9:'cutbridge',8:'paradetown',7:'glassjail',6:'sealvault',5:'twincontrol',4:'fleshplant',3:'northline',2:'coolward',1:'discmall'}
LOOK={'sz115-S06-%d'%i:f for i,f in NAME.items()}
def Z(n,**k):
    z=Zone('sz115-S06-%d'%n,look='sz115-S06-%d'%n,cap={'color':CAP[n],'plain':1},**k);z.d['hide']=['r99:tree','r117:scene'];return z
def out_(z,p,d=.22):
    """위층 벽이 뒷벽에 묻히지 않게 조금 내어 놓는다"""
    if not p: return 0
    k='y' if z.d['props'][-1][0].endswith('_n') else 'x';i=2 if k=='y' else 1;z.d['props'][-1][i]=round(z.d['props'][-1][i]+d,2);q=z.d['solid'][-1];q[3 if k=='y' else 2]=round(q[3 if k=='y' else 2]+d,2);return 1
def many(z,L,pad=-.10):
    for a,x,y in L: obj(z,a,x,y,pad=pad)
def z11():
    """원형 발판의 공동: 둥근 발판을 겹겹이 에워싼 양자 연산 장치, 등받이에 걸린 흰 실험복, 그리고 심층 파장에만 열린 둥근 격벽 문"""
    z=Z(11);K=keepof(z,[(16.14,15.98,1.0),(16.77,14.45,1.0),(40.76,22.58,1.0),(42.05,23.86,1.0)]);S=Slots(z,K);H=Slots(z);cx,cy=17.0,12.0
    mat_(z,'timerings',cx,cy,13.6,13.6);z.put('s6_timepad',cx,cy);z.solid(cx-.95,cy-.95,cx+.95,cy+.95);light(z,cx+.1,cy+.4,4.4,.42,CYAN)
    for i,(x,y) in enumerate(((14.6,7.2),(17.3,6.0),(22.9,8.6),(12.5,15.9),(14.6,16.8),(22.2,15.7))): obj(z,'s6_quantum%d'%(i%2),x,y,pad=-.10)   # 네 기둥 사이사이, 앞 기둥에 가리지 않는 자리
    for x,y in((11,11),(21,11),(11,18),(21,18)): z.block('coreside','coretop',x,y)      # 속이 빈 기둥 넷: 옆면과 윗면이 한 덩어리
    obj(z,'s6_labchair_w',15.0,12.9,pad=-.04);light(z,15.4,13.1,1.9,.26,BONE)
    must(S.wall('s6_timedesk',(21.6,3),'n',maxd=2.6),'기록 책상');light(z,21.6,5.2,2.6,.34,WARM);must(S.wall('s6_pairtable',(27.2,3),'n',maxd=2.6),'두 시계')
    light(z,27.2,5.2,2.2,.24,BONE)
    for k,x in((0,15.4),(1,16.5),(0,24.2)): S.wall('s6_rack%d'%k,(x,3),'n',maxd=1.6,gap=.04)
    for k,y in((0,20.8),(1,21.9),(0,25.0)): S.wall('s6_rack%d'%k,(3,y),'w',maxd=1.6,gap=.04)
    for k,x,y in((0,27.0,20.2),(1,27.0,12.4)): obj(z,'s6_quantum%d'%k,x,y,pad=-.10)
    must(S.wall('s6_ringdoor',(41.4,18),'n',maxd=3.0),'둥근 문');light(z,41.2,20.6,3.2,.30,CYAN);S.wall('s6_authpost',(37.9,18),'n',maxd=2.5)
    for x,y in((8.0,24.4),(24.6,24.6),(29.4,16.4),(37.6,26.6),(8.0,9.0)): cage(z,x,y,3.0,.16,COLD)
    z.d['clue']='steel';z.edge(3.0,0.40);z.d['dark']=0x050a0e;return z
def z10():
    """고가도로 잔해 아래: 기둥만 남은 다리 밑, 떨어진 상판 곁에 그녀의 푸른 작업복이 덮여 있다. 배수로로 이어진 물길, 하늘에서 지켜보는 눈"""
    z=Z(10)
    for a,x,y in(('s6_bigpier0',11.0,27.4),('s6_bigpier1',20.4,27.4),('s6_pier1',29.4,27.4),('s6_bigpier0',39.4,27.4),('s6_bigpier1',14.0,49.6),('s6_pier1',38.4,49.0)): obj(z,a,x,y,pad=-.08)
    obj(z,'s6_deckslab',30.8,32.4,pad=-.34);obj(z,'s6_deckslab',17.4,32.6,pad=-.34);mat_(z,'crater',29.8,28.8,7.4,7.4);mat_(z,'crater',38.8,46.6,6.0,6.0)
    obj(z,'s6_bluejacket',23.0,42.4,pad=-.20);light(z,23.2,42.8,3.4,.40,BONE)
    obj(z,'s6_culvert_n',43.6,31.0,pad=-.06);z.decal(D+'waterway.webp',42.2,31.9,45.2,42.4);light(z,43.8,33.4,2.6,.22,COLD)
    many(z,(('s6_roadsign_n',33.8,37.8),('s6_apc1',11.4,38.8),('s6_bentpole',32.4,54.2),('s6_carpile1_n',20.6,55.0),('s6_carpile0_w',41.8,39.8),('s6_bentpole',14.4,22.6)))
    for x,y,u in((17.4,36.2,150),(35.4,42.4,165),(27.2,20.8,150),(9.4,45.2,160)): z.put('s6_skydrone',x,y,up=u);light(z,x,y,1.9,.26,RED)
    for x,y,k in((24.4,49.6,{}),(13.8,42.6,{'flip':1})): mat_(z,'dragmark',x,y,8.0,2.0,**k)
    for x,y,w,h in((12.4,36.0,6.6,5.0),(34.4,30.6,7.0,5.4)): mat_(z,'scorch',x,y,w,h)
    for x,y in((26.8,66.0),(26.8,9.4),(16.0,30.0),(36.0,36.0)): light(z,x,y,3.6,.16,COLD if y<40 else WARM)
    z.d['clue']='stone';z.edge(4.4,0.40);z.d['dark']=0x0a0a0b;return z
def z9():
    """허리가 끊어진 고가도로: 폐차로 쌓은 바리케이드, 방패로 앞세운 장갑차 네 대, 부상병의 들것, 교각에 묶인 폭약"""
    z=Z(9);K=keepof(z,[(36,55,1.5),(63,31,1.5),(35.55,55.78,1.0),(63.99,31.24,1.0),(86.17,8.92,1.0)]);S=Slots(z,K)
    # 다리 머리: 내 뒤를 따르는 장갑차 넷
    many(z,(('s6_apc0b',5.6,66.6),('s6_apc0b',9.4,66.4),('s6_apc0',13.6,71.2),('s6_apc0',13.6,67.4)),-.12);light(z,6.4,68.6,2.4,.26,RED);light(z,10.0,68.6,2.4,.26,RED)
    for y in(68.2,71.6): z.decal(D+'tracks.webp',4.2,y,13.8,y+2.0)
    # 끊긴 허리: 폐차 바리케이드와 모래주머니
    many(z,(('s6_carpile0_n',32.4,50.2),('s6_carpile1_n',36.4,50.4),('s6_carpile0_w',31.0,53.6),('s6_sandbag_w',33.8,54.4),('s6_sandbag_n',39.4,53.2),('s6_carpile1_w',31.0,57.6)),-.12);light(z,35.4,52.6,3.4,.30,WARM);mat_(z,'crater',38.6,58.4,5.0,5.0)
    # 후방 참호: 들것과 부상병, 푸른 작업복이 지나간 자리
    many(z,(('s6_stretcher',60.2,29.2),('s6_sandbag_n',59.8,26.2),('s6_sandbag_n',63.6,26.2),('s6_sandbag_w',57.8,30.8),('s6_carpile0_n',66.6,26.8),('s6_waterdrum_n',66.4,34.6)),-.10);light(z,60.6,30.2,3.2,.38,BONE);mat_(z,'casings',62.2,34.4,3.2,2.3)
    # 폭약이 묶인 교각
    many(z,(('s6_piercharge_n',84.0,12.2),('s6_bentpole',80.6,6.4),('s6_roadsign_w',79.6,12.6),('s6_carpile1_n',88.6,14.0)),-.10);light(z,84.0,14.2,3.2,.40,RED);mat_(z,'scorch',82.8,14.8,6.4,4.6)
    for x,y in((9.4,72.2),(38.0,60.0),(66.8,30.4),(86.0,8.4)): light(z,x,y,3.4,.16,COLD)
    z.d['clue']='stone';z.edge(3.0,0.37);z.d['dark']=0x0b0a0a;return z
def z8():
    """기계의 반란: 무인 장비가 줄을 맞춰 한 방향으로 간다. 부서진 중계탑, 비어 버린 지휘소, 통제 구역 울타리와 거둬 간 총"""
    z=Z(8);K=keepof(z,[(63,36.5,1.5),(39,34.5,1.5),(18,44.5,1.5),(18,27.5,1.0),(16.5,45.6,1.0)]);S=Slots(z,K)
    for gx,gy,n in((21.0,5.6,5),(47.0,14.6,5),(68.0,5.6,3)):
        for i in range(n):
            for j in range(2): obj(z,'s6_ugv_w',gx+3.1*i,gy+2.5*j,pad=-.10)
        mat_(z,'tracks',gx+3.1*(n-1)/2-2.0,gy+.3,3.1*n+3,2.2);mat_(z,'tracks',gx+3.1*(n-1)/2-2.0,gy+2.8,3.1*n+3,2.2);light(z,gx+3.1*n-.6,gy+1.6,3.2,.32,RED)
    for x in(14.6,38.6,62.6): mat_(z,'ctrlarrow',x,11.9,6.4,1.6)
    must(S.wall('s6_ultiboard',(10.8,3),'n',maxd=2.6),'최후통첩 화면');light(z,10.8,5.6,3.0,.36,RED);must(S.wall('s6_ultiboard',(43.0,3),'n',maxd=2.6),'둘째 화면');light(z,43.0,5.6,2.8,.30,RED)
    for x in(56.6,59.0,61.4): S.wall('s6_fence%d'%(x>57 and x<60),(x,3),'n',maxd=2.0,gap=.02)
    many(z,(('s6_relaymast',15.2,42.0),('s6_deaddrone0',21.4,42.6),('s6_cmdtent',36.4,31.8),('s6_radiopack_n',41.4,31.4),('s6_deaddrone1',42.8,36.6)),-.12);mat_(z,'crater',16.4,43.6,5.0,5.0);light(z,16.0,43.6,3.0,.30,RED);light(z,37.2,33.8,3.0,.28,WARM);mat_(z,'scorch',40.6,37.2,6.0,4.4)
    for x in(58.0,68.0): must(S.wall('s6_fence0',(x,31),'n',maxd=2.0,gap=.02),x)
    for k,y in((0,33.0),(1,35.3),(0,37.6)): must(S.wall('s6_fence%d'%k,(56,y),'w',maxd=2.0,gap=.02),y)
    obj(z,'s6_gunpile',66.2,35.4,pad=-.10);obj(z,'s6_gunpile',60.4,39.0,pad=-.10);light(z,65.6,36.4,2.8,.30,BONE);light(z,61.0,39.6,2.4,.20,BONE)
    for x,y in((17.4,31.0),(39.0,23.6),(63.0,24.6),(80.0,12.4)): light(z,x,y,3.2,.16,COLD)
    z.d['clue']='stone';z.edge(3.2,0.40);z.d['dark']=0x0c0908;return z
def z7():
    """몽세의 유리 감옥: 유리벽을 두드리는 나, 실에 매인 몸, 실행 키 위에서 멈춘 손, 그리고 등뼈에 감긴 두 갈래 신경"""
    z=Z(7);K=keepof(z,[(47,9,1.4),(31,33.5,1.4),(13.5,9,1.4),(11.4,7.6,1.0),(29.95,35.35,1.0),(46.2,10.5,1.0),(31,21,1.0)]);S=Slots(z,K);H=Slots(z)
    n=0
    for i,x in enumerate((4.2,6.4,19.3,21.4,26.4,28.5,33.5,35.6,41.6,53.4,58.4)): n+=bool(S.wall('s6_glasscell%d'%(i%2),(x,17),'n',maxd=1.4,gap=.03))
    assert n>=10,n
    for x in(20.4,27.6,34.6,54.4): light(z,x,19.6,2.8,.26,CYAN)
    # 실에 매인 내 몸과 빼앗긴 두 눈
    obj(z,'s6_puppet',9.8,10.6,pad=-.10);light(z,10.0,11.2,2.8,.36,BONE);must(H.wall('s6_eyeview0',(10.0,3),'n',maxd=2.4,hang=.85),'왼눈');must(H.wall('s6_eyeview1',(16.4,3),'n',maxd=2.4,hang=.85),'오른눈');light(z,10.2,5.2,2.6,.28,RED);light(z,16.6,5.2,2.6,.28,RED);S.wall('s6_glasscell1',(6,8.0),'w',maxd=2.4)
    # 등뼈와 끝없이 물러나는 유리 터널
    mat_(z,'tunnel',31.0,33.6,9.6,9.6);obj(z,'s6_spine',27.4,31.0,pad=-.12);light(z,27.6,31.8,3.0,.36,CYAN)
    S.wall('s6_glasscell0',(26.0,28),'n',maxd=1.8)
    S.wall('s6_glasscell1',(24,35.8),'w',maxd=2.2)
    # 전송 직전에 얼어붙은 손
    must(S.wall('s6_sendconsole',(46.6,3),'n',maxd=2.4),'전송 책상');obj(z,'s6_armfreeze',44.4,6.8,pad=-.05);light(z,46.0,6.2,3.0,.42,RED);S.wall('s6_rack0',(48.6,3),'n',maxd=1.8,gap=.04);S.wall('s6_rack1',(49.7,3),'n',maxd=1.8,gap=.04);S.wall('s6_glasscell1',(40,8.6),'w',maxd=2.4)
    z.d['clue']='steel';z.edge(2.8,0.39);z.d['dark']=0x05080e;return z
def z6():
    """중앙 서버의 기밀 금고: 봉인이 뜯긴 서랍들, 심해 연구소의 좌표, 외계 거죽의 설계도, 이름이 쏟아지는 살생부"""
    z=Z(6);K=keepof(z,[(39.7,24.5,1.0),(14.8,17.3,1.0),(43.25,23.45,1.0),(17.06,14.34,1.0)]);S=Slots(z,K);H=Slots(z)
    for x,y in((10.6,11.4),(22.0,11.4),(10.6,21.6),(22.0,21.6)): obj(z,'s6_serverpillar',x,y,pad=-.10)
    for x,y in((12.4,12.6),(23.8,12.6)): light(z,x,y,2.8,.28,CYAN)
    for i,x in enumerate((9.4,10.8,20.4,21.8)): S.wall('s6_sealcab%d'%(i%2),(x,3),'n',maxd=1.8,gap=.03)
    for i,y in enumerate((10.2,11.6,17.4,18.8,20.2)): S.wall('s6_sealcab%d'%((i+1)%2),(3,y),'w',maxd=1.8,gap=.03)
    must(H.wall('s6_seamap',(15.4,3),'n',maxd=2.0,hang=.85),'해저 지도');light(z,15.4,5.4,3.2,.40,CYAN)
    must(S.wall('s6_alienboard',(24.6,3),'n',maxd=1.8),'설계도');light(z,24.6,5.4,2.6,.30,BONE)
    must(S.wall('s6_deathprint',(3,14.4),'w',maxd=2.2),'살생부') ;light(z,5.6,14.4,2.8,.34,RED);mat_(z,'paperspill',7.4,14.8,4.0,3.1);mat_(z,'paperspill',17.4,24.4,4.4,3.4,flip=1)
    must(S.wall('s6_sendconsole',(40.6,18),'n',maxd=2.6),'전송 책상');light(z,40.6,20.4,3.0,.38,CYAN);S.wall('s6_rack0',(42.9,18),'n',maxd=1.6,gap=.04);S.wall('s6_rack1',(37.4,18),'n',maxd=1.4,gap=.04)
    for x,y in((8.0,25.6),(26.6,16.6),(27.0,25.4),(37.4,26.4)): cage(z,x,y,3.0,.17)
    z.d['clue']='steel';z.edge(2.8,0.40);z.d['dark']=0x08080b;return z
def z5():
    """중앙 통제실: 포탑 여덟이 반으로 갈렸다. 왼쪽 넷은 푸른 눈으로 내게, 오른쪽 넷은 붉은 눈으로 상대에게 복종한다"""
    z=Z(5);S=Slots(z,[(17.25,17.25,3.2),(56.25,56.25,1.7),(43.5,40.5,1.4),(34.5,30.75,1.4)]);H=Slots(z)
    mat_(z,'duelring',17.25,17.25,20.0,20.0);must(H.wall('s6_bigscreen',(17.4,3),'n',hang=.62,maxd=1.5),'화면');obj(z,'s6_corestand',17.4,6.6,pad=-.08);light(z,17.6,7.6,3.4,.44,RED)
    for k,x in((0,13.8),(1,21.2)): obj(z,'s6_console%d_n'%k,x,6.2,pad=-.10)
    for x,y in((5.2,11.0),(5.2,17.2),(5.2,23.4)): obj(z,'s6_turret0_w',x,y,pad=-.10);light(z,x+1.5,y+.3,2.2,.32,CYAN)
    obj(z,'s6_turret0_w',10.6,26.6,pad=-.10);light(z,12.0,26.8,2.2,.32,CYAN)
    for x,y in((9.4,5.2),(25.0,5.2),(27.8,16.4)): obj(z,'s6_turret1_n',x,y,pad=-.10);light(z,x+.2,y+1.5,2.2,.32,RED)
    obj(z,'s6_turret1_n',26.8,11.2,pad=-.10);light(z,27.0,12.6,2.2,.32,RED)
    z.put('s6_hang_crane',10.6,19.8);z.solid(10.2,19.4,11.0,20.2);obj(z,'s6_cover1_w',13.0,22.6,pad=-.06);obj(z,'s6_cover0_n',23.2,14.2,pad=-.06)
    for k,x,y,u in((0,22.0,10.4,92),(1,24.6,17.6,104),(0,21.6,21.8,88),(1,25.6,20.6,110),(0,27.0,20.4,96),(1,18.8,11.6,100)): z.put('s6_floatgun%d'%k,x,y,up=u)
    must(S.wall('s6_blastdoor',(48,50.4),'w',maxd=2.6),'방폭 격벽');light(z,50.6,50.6,3.0,.30,COLD);S.wall('s6_rack0',(48,46.4),'w',maxd=2.0,gap=.04);S.wall('s6_rack1',(48,47.5),'w',maxd=2.0,gap=.04);S.wall('s6_console0',(48,54.4),'w',maxd=2.2);obj(z,'s6_turret2',59.4,48.0,pad=-.12);cage(z,41.6,41.6,2.8,.16);cage(z,36.8,33.6,2.6,.16);cage(z,55.4,53.0,3.0,.18)
    z.d['clue']='steel';z.edge(3.0,0.40);z.d['dark']=0x05070b;return z
def z4():
    """생체 도살장 겸 공장: 배양관이 도열한 방, 촉수를 뼈대에 옮겨 심는 줄, 순순히 응답한 크레인과 운반차, 접속을 거부한 포탑"""
    z=Z(4);_,C,R,at,L=info(z.id);K=keepof(z,[(24,51,1.4),(42.25,51.25,1.6),(33.25,33.25,1.6),(6.25,42.25,1.6),(60.5,5.5,1.3)],1.2);S=Slots(z,K);r=lambda x,y:at[(x,y)];rm=lambda i:(R[i]['x'],R[i]['y'],6,6)
    from maze import path
    en,ex=r(6,60),r(60,42);way=path(L,en,ex);busy={en,ex,r(24,51),r(42,51),r(33,33),r(6,42)};cap={};last=None;n=0;lit=0
    def put(i,a,**k):
        x,y=R[i]['x'],R[i]['y'];p=S.wall(a,(x+3,y+1),'n',maxd=5,room=(x,y,5.0,6),**k) or S.wall(a,(x+1,y+2),'w',maxd=5,room=(x,y,6,4.4),**k)
        if p: cap[a]=cap.get(a,0)+1
        return p
    # 길 위의 장면: 이식 줄 셋, 자석 크레인 밑의 강관 다발, 대기 중인 운반차, 등을 돌린 포탑
    seq=[i for i in way if i not in busy];mid={}
    for j,i in enumerate(seq):
        x,y=R[i]['x'],R[i]['y'];t=('graft','cart','graft','steel','turret')[j%5];mid[i]=t
        if t=='graft': (put(i,'s6_graftline',clear=2),put(i,'s6_skeleton',clear=1));mat_(z,'greenpool',x+3.4,y+4.0,2.6,1.9);light(z,x+3.0,y+2.8,2.8,.30,GREEN)
        elif t=='cart': obj(z,'s6_crosscart',x+1.6,y+1.7,pad=-.20);light(z,x+2.4,y+2.6,2.5,.24,WARM)
        elif t=='steel': z.put('s6_hang_magnet',x+2.0,y+2.0);obj(z,'s6_steelbundle',x+2.2,y+2.2,pad=-.30);light(z,x+2.4,y+2.8,2.5,.24,COLD)
        else: obj(z,'s6_turret2',x+1.5,y+1.4,pad=-.12);light(z,x+2.0,y+2.4,2.4,.26,RED)
    tn=0
    for j,i in enumerate([q for q in range(len(R)) if q not in busy and q not in mid]):
        x,y=R[i]['x'],R[i]['y'];k=j%6;g=0
        if k in(0,1,3,4):
            for t in range(3): tn+=1;g+=bool(put(i,'s6_tank%d'%(tn%2),clear=1,gap=.05))
        elif k==2: g+=bool(put(i,'s6_graftline',clear=2))+bool(put(i,'s6_tank1',clear=1))
        else: g+=bool(put(i,'s6_skeleton',clear=1))+bool(put(i,'s6_rack0',clear=1))+bool(put(i,'s6_skeleton',clear=1))
        if not g: obj(z,'s6_tank%d'%(j%2)+'_n',x+1.2,y+1.2,pad=-.10)
        n+=1
        if k in(0,3) and lit<7: light(z,x+3.0,y+2.6,2.7,.26,GREEN);lit+=1
        if j%5==1: mat_(z,'greenpool',x+3.6,y+4.2,2.4,1.8,**({'flip':1} if j%2 else {}))
    assert n>=20,n
    z.d['clue']='steel';z.edge(2.4,0.35);z.d['dark']=0x050a08;return z
def z3():
    """북부 방어선: 말을 듣는 자주포 둘과 포신을 우리 쪽으로 돌리는 자주포 둘. 울리는 사이렌, 무너진 엄폐물, 열두 기의 드론"""
    z=Z(3)
    many(z,(('s6_howitzer0',14.0,36.0),('s6_howitzer0',19.4,43.6),('s6_howitzer1',43.0,16.4),('s6_howitzer1b',49.4,24.0)),-.20);light(z,44.2,18.6,3.2,.34,RED);light(z,49.8,26.2,3.2,.34,RED);light(z,15.0,38.4,3.0,.24,GREEN)
    for x,y in((25.4,41.6),(31.6,38.6),(38.0,35.4)): obj(z,'s6_sandbag_n',x,y,pad=-.06)
    many(z,(('s6_cover0_n',28.0,45.8),('s6_cover1_n',42.2,41.4),('s6_cover1_w',22.6,51.0),('s6_cover0_w',49.6,42.6),('s6_cover1_n',35.0,48.6)),-.08)
    many(z,(('s6_siren',20.6,30.2),('s6_siren',52.4,34.8)),-.02);light(z,20.8,31.0,2.6,.34,RED);light(z,52.6,35.6,2.6,.34,RED)
    many(z,(('s6_chaser1',27.0,18.6),('s6_deaddrone0',36.8,28.0),('s6_deaddrone1',22.4,22.4),('s6_apc1',13.4,22.2),('s6_apc0b',50.6,46.6)),-.12)
    for x,y,u in((24.4,33.0,150),(29.0,30.8,165),(33.6,29.4,150),(38.6,26.8,165),(29.8,35.6,175),(35.4,33.4,160)): z.put('s6_skydrone',x,y,up=u)
    for k,x,y,w,h,o in(('',32.6,22.6,8.4,8.4,{}),('2',24.6,27.4,7.4,5.8,{}),('3',44.8,31.6,6.2,6.8,{}),('2',37.6,44.6,7.0,5.5,{'flip':1}),('3',15.6,29.2,5.2,5.7,{'turn':1}),('',47.4,38.6,5.0,5.0,{'flip':1})): mat_(z,'crater'+k,x,y,w,h,**o)
    mat_(z,'tracks',47.6,20.8,12.0,2.5);mat_(z,'tracks',16.6,40.4,11.0,2.3);mat_(z,'sonicring',32.4,16.6,16,16);mat_(z,'casings',32.0,40.8,3.4,2.5);mat_(z,'casings',25.8,43.8,3.0,2.2)
    for x,y in((62.4,62.4),(31.4,8.6),(33.0,37.0),(27.6,48.6)): light(z,x,y,3.8,.18,COLD if y<40 else WARM)
    z.d['clue']='stone';z.edge(4.6,0.40);z.d['dark']=0x0a0b0b;return z
def z2():
    """방폭 격벽 안 대기실: 세 겹의 격벽, 무릎 위에 점검 키트를 올려놓고 기다리던 의자, 벗어 놓은 탄띠, 식염수 수레, 더운 숨을 내쉬는 냉각기"""
    z=Z(2);K=keepof(z,[(14.41,11.33,1.1),(28.01,31.79,1.1),(44.74,10.25,1.1),(33.59,21,1.1)]);S=Slots(z,K);H=Slots(z)
    must(S.wall('s6_tripledoor',(9.4,17),'n',maxd=2.6),'세 겹 격벽');light(z,9.4,19.6,2.8,.28,COLD)
    must(S.wall('s6_herseat',(12.6,4),'n',maxd=2.2),'그녀의 의자');light(z,12.6,5.8,3.0,.44,WARM);obj(z,'s6_vestdrop',11.4,7.8,pad=-.10)
    for x in(15.6,17.6): S.wall('s6_medchair1',(x,4),'n',maxd=1.6)
    S.wall('s6_waterdrum',(8.2,4),'n',maxd=1.8);H.wall('s6_tvset',(6,8.6),'w',maxd=2.4,hang=1.05);S.wall('s6_medchair1',(6,11.0),'w',maxd=2.0)
    must(S.wall('s6_medshelf0',(25.6,28),'n',maxd=2.2),'약장');must(S.wall('s6_medshelf1',(24,29.8),'w',maxd=2.2),'열린 약장');must(S.wall('s6_cot0',(24,32.2),'w',maxd=2.2),'침대');must(S.wall('s6_sorttable',(24,34.8),'w',maxd=2.2),'탁자');obj(z,'s6_salinecart_n',26.6,34.6,pad=-.04);obj(z,'s6_ivstand',25.8,32.0,pad=.0);light(z,26.8,32.8,3.2,.36,BONE);light(z,32.4,33.6,2.8,.22,WARM)
    n=0
    for x in(41.0,42.8,46.8,48.6): n+=bool(S.wall('s6_cooler',(x,3),'n',maxd=1.8,gap=.05))
    assert n>=3,n
    S.wall('s6_rack0',(44.4,3),'n',maxd=1.6,gap=.04);S.wall('s6_rack1',(45.4,3),'n',maxd=1.0,gap=.04);S.wall('s6_cooler',(39,8.6),'w',maxd=2.0);S.wall('s6_rack0',(39,11.0),'w',maxd=1.8);light(z,44.6,6.0,3.2,.30,CYAN);light(z,41.4,9.4,2.6,.20,RED)
    for a,x in(('s6_medchair1',13.8),('s6_rack0',22.4),('s6_medchair1',26.6),('s6_medshelf0',36.4),('s6_rack1',38.4),('s6_medchair1',49.6),('s6_waterdrum',52.0),('s6_rack0',55.4)): S.wall(a,(x,17),'n',maxd=2.4)
    for x,y in((16.6,22.0),(28.4,22.4),(41.2,22.0),(53.4,22.2)): cage(z,x,y,3.1,.20)
    z.d['clue']='wood';z.edge(2.8,0.35);z.d['dark']=0x070b0b;return z
def z1():
    """원반 그림자 아래 무너지는 상가: 간판만 남은 가게들, 속살이 드러난 기둥, 옥상에서 떨어진 포탑, 쏟아진 녹색 배양액과 깨진 유리관 투구"""
    z=Z(1);K=keepof(z,[(55,8.5,1.5),(35,65.5,1.5),(18,9.5,1.5),(18,23,1.0),(19.4,8.5,1.0)]);S=Slots(z,K);n=0
    for i,x in enumerate((6.6,10.4,24.4,28.4,32.6,36.8,41.0,45.2,63.4,67.6,71.8,76.0,80.2)): n+=out_(z,S.wall('s6_shop%d'%(0,3,4,1,5,2,3,0,4,5,1,3,2)[i],(x,27),'n',maxd=2.4,gap=.10))
    assert n>=10,n
    mat_(z,'discshadow',44.0,37.6,44.0,15.0)
    many(z,(('s6_fallroof0',55.6,36.0),('s6_fallroof1',38.6,38.8),('s6_apc0',49.4,40.8),('s6_apc0c',26.6,40.2),('s6_bentpole',12.0,40.8),('s6_carpile0_n',66.4,40.2)),-.12);light(z,56.6,37.8,3.4,.30,CYAN);obj(z,'s6_roofturret',33.4,55.6,pad=-.12);light(z,33.6,57.4,2.8,.28,CYAN);obj(z,'s6_halfcolumn',31.4,48.2,pad=-.12);obj(z,'s6_halfcolumn',52.0,16.4,pad=-.12)
    for x,y in((31.6,35.2),(44.6,34.2)): mat_(z,'greenpool',x,y,3.6,2.7);obj(z,'s6_helm',x+.3,y-.1,pad=-.10);light(z,x,y+.4,2.6,.30,GREEN)
    mat_(z,'sonicring',17.0,37.0,12,12);mat_(z,'sonicring',66.0,35.0,11,11)
    must(S.wall('s6_gaspipe',(54.6,3),'n',maxd=2.8),'가스 배관');mat_(z,'scorch',54.6,5.6,5.6,4.2);light(z,54.8,5.4,3.0,.36,WARM);obj(z,'s6_carpile1_n',58.6,10.4,pad=-.12)
    out_(z,S.wall('s6_shop1',(17.6,4),'n',maxd=3.0));obj(z,'s6_halfcolumn',22.6,8.4,pad=-.12);light(z,17.6,6.8,3.0,.24,COLD)
    S.wall('s6_shop2',(28,63.6),'w',maxd=3.0);obj(z,'s6_helm',38.4,66.6,pad=-.10);mat_(z,'greenpool',38.2,66.8,3.2,2.4);obj(z,'s6_deaddrone0',31.0,68.2,pad=-.12);light(z,38.0,66.8,2.8,.26,GREEN)
    for x,y in((8.0,34.0),(35.4,50.6),(55.0,22.6),(80.0,35.4)): light(z,x,y,3.6,.18,COLD)
    z.d['clue']='stone';z.edge(3.2,0.39);z.d['dark']=0x0b0b0c;return z
TONE={11:(65,(.88,1.02,1.10),(190,210,222)),10:(69,(1.04,1.0,.96),(214,206,198)),9:(67,(1.03,1.0,.97),(214,208,200)),8:(66,(1.06,1.0,.94),(216,204,192)),7:(63,(.86,.98,1.16),(186,204,230)),6:(63,(1.0,.98,1.04),(208,204,214)),5:(63,(.98,.98,1.06),(204,206,218)),4:(62,(.92,1.08,.98),(196,214,204)),3:(71,(1.0,1.01,.98),(208,208,202)),2:(71,(.98,1.05,1.02),(218,224,218)),1:(67,(1.02,1.0,.97),(214,210,202))}
def zones(tab):
    import setkit as K
    for k,(L,h,w) in TONE.items(): i='sz115-S06-%d'%k;LOOK[i]=K.tint(NAME[k],L,h,w)
    return [z11(),z10(),z9(),z8(),z7(),z6(),z5(),z4(),z3(),z2(),z1()]
