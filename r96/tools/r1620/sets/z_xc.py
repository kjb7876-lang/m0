# 사몽 서문·S-01·S-02 의 광장(B)·정화의 코어 길(D)·호위 길(G) 여덟 구역.
#  글이 따로 없는 싸움터라, 저마다 그 장의 본 장면에서 한 곳을 골라 '그 곳'으로 만든다. 광장은 한가운데 한 가지와 둘레, 길은 위·가운데·아래 세 장면으로 짠다
from setkit import *
import z_s06 as A
from z_s06 import Slots,must,keepof,D,WARM,BONE,COLD,RED
from z_s05 import mat_
from relax import relax
from z_s02 import light as light0
def light(z,x,y,r=2.6,a=.28,c=BONE): light0(z,x,y,min(7.6,round(r*1.22,2)),round(a*.62,3),c)   # 웅덩이가 하얗게 타지 않게 넓고 옅게
LC=A.LC
def col(h,q=1.0): LC[h]=tuple(round((int(h[i:i+2],16)/255)**1.35*q,2) for i in(1,3,5));return h
TORCHW=col('#fff0c8');NB=(col('#6ec4e4'),col('#ffb45a'),col('#b884e0'));ROOTD=col('#c89a84');CAGE=col('#ffca84');DOOR=col('#fff0cc');ROSE=col('#f4b8a8');LAWN=col('#d8e4a8');TEA=col('#ffc890');THREAD=col('#f0b0a0');LINENL=col('#f4e2c0');HOME=col('#ffb866');DUSK=col('#c8b0d8');MOONL=col('#a8c0f0');MOOND=col('#8098d0');POOL=col('#a0e0e4');POOLD=col('#70b4c8');DAWN=col('#ffc4a0');LAMPY=col('#ffd890');EARLY=col('#a4b0d8')
PACK=[(r'xc_(rootspine|nightbulb|flashlight|heave)','reset125'),(r'xc_(guardlamp|exitarch|sentrybox|bunkbench|signalbell)','reset126'),(r'xc_(giantspool|rosehedge|tiltcup|teaboard)','reset127'),(r'xc_(floorneedle|quiltroll|bigbutton|pincushion|threadwall|treadle|thimble)','reset128'),
 (r'xc_(homedoor|gardengate|picket|gardenpost|cozywin|lacebench)','reset129'),(r'xc_(tribune|goal|ironbar|tirerow|bballhoop|linecart)','reset130'),(r'xc_(startblock|poolladder|lanereel|kickboards|guardchair|showers|drainpump)','reset131'),(r'xc_(opengate|streetlamp|stationer|bikestand|busstop|ginkgotree)','reset132'),(r'','reset133')]
NAME={'P-D':'xc_rootpit','P-G':'xc_undercroft','S-01-B':'xc_tealawn','S-01-D':'xc_quilt','S-01-G':'xc_gardenbrick','S-02-B':'xc_schoolyard','S-02-D':'xc_pooltile','S-02-G':'xc_sidewalk'}
CAP={'P-D':0x1c1513,'P-G':0x3c4643,'S-01-B':0x20301e,'S-01-D':0x3e2a2a,'S-01-G':0x6e6a5f,'S-02-B':0x4c5356,'S-02-D':0x6d7f7f,'S-02-G':0x757267}
fid=lambda k:('sz173-' if k[-1]=='G' else 'sz162-')+k
LOOK={fid(k):f for k,f in NAME.items()}
C=30.5;Z2=math.sqrt(2);STEPL=12.02
def Z(k):
    i=fid(k);z=Zone(i,look=i,cap={'color':CAP[k],'plain':1});z.d['hide']=['r99:tree','r117:scene'];return z
def W_(S,z,a,near,side,**k): return must(S.wall('xc_'+a if not a.startswith(('s1_','s2_')) else a,near,side,**{'maxd':2.8,**k}),a,near)
def pol(a,r): t=math.radians(a);return round(C+r*math.cos(t),2),round(C+r*math.sin(t),2)
def over(z,n,cx,cy,w,h,**k): z.decal(D+n+'.webp',cx-w/2,cy-h/2,cx+w/2,cy+h/2,raw=1,z=1,**k)
def lane(t,d): return round(t+d/2,2),round(t-d/2,2)          # 길: t = 아래로 갈수록 커지는 자리, d = 화면 오른쪽(+)·왼쪽(-)
def dia(z,name,t0,t1,step,L,**k):
    t=t0
    while t<=t1+.01: mat_(z,name,t,t,L,L,raw=1,**k);t+=step
def end(z,e,dark,w=3.4,clue='wood'): z.d['clue']=clue;z.edge(w,e);z.d['dark']=dark;return z
# ---- 서문 -------------------------------------------------------------------------------------------
def spine(z,k,t,d):
    """길과 나란한 뿌리 다발: 막는 자리는 둘레 상자 하나가 아니라 줄기를 따라 작은 칸 넷"""
    x,y=lane(t,d);z.put('xc_rootspine%d'%k,x,y)
    for o in(-1.05,-.35,.35,1.05): z.solid(x+o-.42,y+o-.42,x+o+.42,y+o+.42)
def rootq(x,s): return s*(5.75+.62*math.sin(x*.21+1.3*s)+.30*math.sin(x*.53+2.1*s)-2.9*max(0,min(1,(x-58)/9))**1.6)      # 바닥 깔개(tk/decals_xc.py)의 줄기와 같은 식
def knot(z,k,t,right):
    """이어진 줄기 위로 솟은 마디"""
    q=rootq((t-11)*Z2,-1 if right else 1);spine(z,k,t,-q*Z2)
def torch_(z,k,t,d,r=3.0,a=.36):
    """떨어뜨린 손전등: 오른쪽 것은 왼쪽 아래를, 왼쪽 것은 오른쪽 아래를 비춘다"""
    x,y=lane(t,d);g=math.radians((70,20)[k]);z.put('xc_flashlight%d'%k,x,y);over(z,'xc_beam%d'%k,x+3.3*math.cos(g)+.1*math.cos(g),y+3.3*math.sin(g)+.1*math.sin(g),8,8,a=.95);light(z,x+2.6*math.cos(g),y+2.6*math.sin(g),r,a,TORCHW)
def pd():
    """뿌리 갱도: 바닥을 뚫고 나온 뿌리 다발이 길을 따라 코어까지 내려간다. 누군가 떨어뜨린 손전등들만 켜져 있다"""
    z=Z('P-D');K=keepof(z);S=Slots(z,K);H=Slots(z)
    #  굵은 뿌리 두 줄기가 길 양옆을 따라 위에서 코어까지 이어진다(깔개 세 토막). 군데군데 마디가 바닥판을 들고 솟았다
    for i in range(3): over(z,'xc_rootrun%d'%i,19+16*i,19+16*i,16+18/Z2+.4,16+18/Z2+.4)
    for k,t,q in((0,18.6,1),(1,23.4,0),(2,30.2,1),(0,36.6,0),(1,41.8,1),(2,47.8,0),(0,52.6,1)): knot(z,k,t,q)
    # 위: 무너져 들뜬 바닥
    W_(S,z,'s1_rootrib',(10.0,3),'n');W_(S,z,'s1_rootrib',(3,14.6),'w');obj(z,'xc_heave0',*lane(12.8,11.6),pad=-.18);obj(z,'xc_heave1',*lane(16.4,-12.4),pad=-.18);torch_(z,0,17.6,4.4);W_(S,z,'s1_corepipe',(16.6,3),'n')
    x,y=lane(24.2,14.6);obj(z,'xc_nightbulb1',x,y,pad=-.30);light(z,x+.4,y+.4,3.0,.30,NB[1])
    # 가운데: 악몽을 품은 뿌리 우리
    for k,t,d in((0,34.8,14.2),(2,31.4,-13.8),(1,42.6,-13.8)): x,y=lane(t,d);obj(z,'xc_nightbulb%d'%k,x,y,pad=-.30);light(z,x+.4,y+.4,3.0,.32,NB[k])
    torch_(z,1,29.2,-4.4);W_(S,z,'s1_rootrib',(46.0,26),'n');obj(z,'xc_heave0',*lane(41.4,13.4),pad=-.18)
    # 아래: 코어로 모이는 줄기
    torch_(z,0,48.6,4.4);torch_(z,1,54.4,-4.2,a=.30)
    x,y=lane(58.0,-12.6);obj(z,'xc_nightbulb0',x,y,pad=-.30);light(z,x+.3,y+.2,2.7,.36,NB[0])
    W_(S,z,'s1_corepipe',(57.0,37),'n');W_(S,z,'s1_rootrib',(37,57.0),'w');obj(z,'xc_heave1',*lane(52.6,11.8),pad=-.18)
    mat_(z,'s1_rootspread',59.0,59.0,8.4,8.4,a=.9);light(z,59,59,5.4,.26,ROOTD);light(z,24,24,5.4,.15,ROOTD);light(z,40,40,5.4,.15,ROOTD)
    return end(z,.34,0x060404,3.0,'stone')
def pg():
    """지하 통로: 지키는 등을 하나씩 켜며 올라간다. 위 끝에는 활짝 열린 문, 그 앞은 비어 있다"""
    z=Z('P-G');K=keepof(z,[(12.6,7.0,2.2)]);S=Slots(z,K);H=Slots(z)
    dia(z,'xc_guardline',16,56,8,8+9.4/Z2+.2,a=.92);mat_(z,'xc_thresholdlight',12.2,11.2,9,16,raw=1,a=.66);W_(H,z,'exitarch',(12.2,3),'n',hang=0);light(z,12.6,5.6,5.4,.36,DOOR)
    #  무너지는 바닥 밑에서 뿌리가 비친다
    for k,t,d in((0,25.6,4.6),(1,33.2,-3.4),(0,39.6,3.8),(1,46.4,-4.4),(0,57.6,2.8)): over(z,'xc_rootcrack%d'%k,*lane(t,d),7.0,4.6)
    # 등 일곱: 문에 가까울수록 밝다
    for i,(t,d) in enumerate(((17.4,8.6),(22.6,-9.2),(29.2,9.6),(35.8,-9.4),(42.4,9.6),(49.0,-9.4),(55.8,9.4))):
        x,y=lane(t,d);s='n' if d>0 else 'w';obj(z,'xc_guardlamp_'+s,x,y,pad=-.06);mat_(z,'xc_postmark',*lane(t+.9,d*.82),3.4,3.0,raw=1);light(z,x+(.1 if s=='n' else .8),y+(.8 if s=='n' else .1),3.6,.36-.036*i,CAGE)
    # 위
    W_(S,z,'bunkbench',(3,10.0),'w');W_(S,z,'bunkbench',(3,15.4),'w');W_(H,z,'signalbell',(18.0,3),'n',hang=0);obj(z,'s1_blankets',5.4,6.2,pad=-.08)
    # 가운데
    W_(S,z,'sentrybox',(30.8,11),'n');W_(H,z,'signalbell',(11,31.0),'w',hang=0);W_(S,z,'s1_corepipe',(38.6,18),'n');W_(S,z,'s1_corepipe',(18,38.6),'w');obj(z,'s1_guardchair_n',*lane(33.6,12.0),pad=-.05)
    # 아래
    W_(S,z,'bunkbench',(50.0,30),'n');W_(H,z,'signalbell',(57.0,37),'n',hang=0);W_(S,z,'sentrybox',(37,57.0),'w');W_(S,z,'s1_corepipe',(64.6,45),'n');obj(z,'s1_blankets',*lane(52.6,10.8),pad=-.08);W_(S,z,'bunkbench',(30,50.0),'w')
    for t,a in((60,.13),(47,.13),(34,.14)): light(z,t,t,5.8,a,CAGE)
    return end(z,.36,0x0a0d0c,3.0,'steel')
# ---- S-01 봉합 정원 -------------------------------------------------------------------------------------
def s1b():
    """다과회 잔디: 한가운데 거대한 실패에서 풀린 붉은 실이 손님 없는 다과회를 한 바퀴 꿰어 돈다"""
    z=Z('S-01-B');K=keepof(z);S=Slots(z,K);H=Slots(z)
    mat_(z,'xc_threadring',C,C,34,34,raw=1);obj(z,'xc_giantspool',C,C,pad=-.55);light(z,C+1.2,C+2.0,5.2,.34,THREAD)
    # 위·왼쪽: 긴 탁자와 빈 의자
    for x,k in((27.6,0),(30.5,1),(33.4,0)): obj(z,'xc_teaboard%d_n'%k,x,7.8,pad=-.05)
    for y,k in((29.0,1),(31.9,0)): obj(z,'xc_teaboard%d_w'%k,7.8,y,pad=-.05)
    for x,y,s in((25.0,7.4,'n'),(36.0,7.2,'n'),(7.4,26.4,'w'),(7.2,34.6,'w')): obj(z,'s1_ironbench_'+s,x,y,pad=-.05) if 0 else obj(z,'s1_wingchair_'+s,x,y,pad=-.05)
    # 둘레: 장미 울타리
    for k,a,r,s in((0,206,20.0,'w'),(1,244,20.2,'n'),(0,299,20.4,'n'),(1,158,20.2,'w'),(0,330,20.6,'n'),(0,124,20.6,'w')): x,y=pol(a,r);obj(z,'xc_rosehedge%d_%s'%(k,s),x,y,pad=-.06)
    for k,a,r,q in((0,22,19.6,(1.4,2.0)),(1,226,20.6,(2.0,1.4)),(1,98,20.0,(-1.6,1.4))): x,y=pol(a,r);obj(z,'xc_tiltcup%d'%k,x,y,pad=-.18);mat_(z,'xc_teaspill',x+q[0],y+q[1],5.6,4.2,raw=1);light(z,x+q[0]*.6,y+q[1]*.6,3.4,.22,TEA)
    for k,a,r in((0,350,20.8),(1,140,20.8),(1,270,22.4) if 0 else (1,78,20.8)): x,y=pol(a,r);obj(z,'s1_treerose%d'%k,x,y,pad=-.05)
    x,y=pol(316,20.6);obj(z,'s1_gardener0_n',x,y,pad=-.05) ;x,y=pol(178,17.4) if 0 else pol(190,21.0);obj(z,'s1_gardener1_w',x,y,pad=-.05)
    for x,y in((23.2,6.0),(38.0,6.0),(6.0,23.6),(6.0,37.6)): obj(z,'s1_gardenlamp',x,y,pad=-.04);light(z,x+.5,y+.6,3.2,.30,ROSE)
    for x,y in((39.6,18.6),(18.4,41.0),(42.6,41.0)): mat_(z,'s1_petals',x,y,5.0,3.8,a=.9)
    obj(z,'xc_rosehedge0_n',58.6,53.4,pad=-.06);light(z,60.4,59.0,5.4,.24,LAWN);light(z,43.4,42.0,6.8,.18,LAWN);light(z,19.6,19.6,6.8,.17,LAWN);light(z,30.4,9.8,5.0,.28,TEA);light(z,9.8,30.4,5.0,.26,TEA)
    return end(z,.30,0x070a06,3.2)
def s1d():
    """조각보 길: 갈라진 솔기를 큰 땀이 여미며 코어까지 내려간다. 위는 바늘, 가운데는 천 두루마리, 아래에 재봉틀"""
    z=Z('S-01-D');K=keepof(z);S=Slots(z,K);H=Slots(z)
    dia(z,'xc_bigstitch',11,59,8,12.87)
    # 위: 바늘과 바늘꽂이
    obj(z,'xc_pincushion',7.6,7.6,pad=-.12);light(z,8.6,8.6,3.6,.32,THREAD);obj(z,'xc_floorneedle0',*lane(17.0,8.0),pad=-.25);W_(H,z,'threadwall',(13.0,3),'n',hang=0);W_(H,z,'threadwall',(3,13.0),'w',hang=0);obj(z,'xc_thimble',*lane(18.8,-8.8),pad=-.10);obj(z,'xc_bigbutton0',*lane(23.4,-10.4),pad=-.12);obj(z,'s1_dressform0',19.4,4.4,pad=-.05)
    # 가운데: 두루마리
    W_(S,z,'quiltroll0',(30.8,11),'n');W_(S,z,'quiltroll1',(11,31.0),'w',maxd=3.4);obj(z,'xc_floorneedle1',*lane(28.6,-7.6),pad=-.25);obj(z,'xc_bigbutton1',*lane(33.4,9.0),pad=-.12);W_(H,z,'threadwall',(38.6,18),'n',hang=0);obj(z,'xc_quiltroll1_n',*lane(39.0,12.2),pad=-.12);W_(S,z,'s1_spoolcab',(18,38.6),'w');obj(z,'xc_thimble',*lane(41.4,-9.0),pad=-.10)
    # 아래: 재봉틀이 아직 다음 조각을 물고 있다
    x,y=lane(53.6,10.6);obj(z,'xc_treadle_n',x,y,pad=-.12);light(z,x+.3,y+1.2,4.0,.46,WARM);obj(z,'xc_floorneedle0',*lane(47.6,-8.0),pad=-.25);obj(z,'xc_bigbutton0',*lane(56.6,-9.0),pad=-.12);W_(S,z,'quiltroll0',(30,50.0),'w');obj(z,'s1_dressform1',38.4,56.0,pad=-.05);obj(z,'s1_dressform2',38.4,58.6,pad=-.05);W_(H,z,'threadwall',(64.6,45),'n',hang=0);obj(z,'xc_quiltroll0_w',*lane(62.0,-9.6),pad=-.12)
    for x,y,r,a in((14.4,5.2,2.5,.27),(5.2,14.4,2.5,.27),(37.8,22.6,1.8,.15)): light(z,x,y,r,a,LINENL)
    for t,a in((59.0,.26),(47,.17),(35,.18),(23,.18)): light(z,t,t,6.0,a,THREAD if t<59 else ROSE)
    light(z,*lane(31.4,11.4),3.6,.24,LINENL);light(z,*lane(32,-11.4),3.6,.24,LINENL)
    return end(z,.30,0x0c0706,3.0)
def s1g():
    """레이스 길: 정원 문에서 현관까지 흰 레이스가 깔렸다. 창마다 불이 켜졌고, 위로 갈수록 밝다"""
    z=Z('S-01-G');K=keepof(z,[(12.6,7.4,2.2)]);S=Slots(z,K);H=Slots(z)
    dia(z,'xc_lacerunner',14,62,8,12.16)
    W_(H,z,'homedoor',(12.4,3),'n',hang=0);z.solid(10.8,3,14.0,4.4);mat_(z,'xb_spill',13.0,7.6,6.4,6.8,raw=1,a=1,color=0xffd49a);light(z,12.7,6.0,4.8,.48,HOME)
    W_(H,z,'cozywin0',(18.6,3),'n',hang=.95);W_(H,z,'cozywin1',(3,10.6),'w',hang=.95);W_(H,z,'cozywin0',(3,16.0),'w',hang=.95)
    for x,y in((18.8,5.0),(5.0,10.8),(5.0,16.2)): light(z,x,y,3.0,.34,HOME)
    # 등: 위로 갈수록 밝다
    for i,(t,d) in enumerate(((19.6,8.0),(26.4,-8.6),(33.6,9.0),(41.0,-8.8),(48.4,9.0),(56.0,-9.0))): x,y=lane(t,d);obj(z,'xc_gardenpost',x,y,pad=-.06);light(z,x+.4,y+.5,3.2,.36-.02*i,LAMPY)
    # 가운데: 말뚝 울타리와 의자
    W_(S,z,'picket0',(3,20.6),'w',maxd=5.0);W_(S,z,'lacebench',(30.8,11),'n');W_(S,z,'picket1',(34.6,15),'n',maxd=5.0);W_(S,z,'lacebench',(11,31.0),'w');W_(S,z,'picket0',(38.6,18),'n',maxd=5.0);W_(S,z,'picket1',(15,34.8),'w',maxd=5.0);W_(S,z,'picket0',(18,38.6),'w',maxd=5.0);W_(H,z,'cozywin1',(42.0,22),'n',hang=.95);light(z,41.6,25.2,2.3,.30,HOME)
    # 아래: 정원 문
    W_(S,z,'gardengate',(57.0,37),'n',maxd=3.4);W_(S,z,'gardengate',(37,57.0),'w',maxd=3.4);W_(S,z,'picket0',(50.0,30),'n',maxd=5.0);W_(S,z,'picket0',(30,50.0),'w',maxd=5.0);W_(S,z,'picket1',(64.6,45),'n',maxd=5.0);obj(z,'s1_rosepot0',*lane(44.2,11.0),pad=-.05);obj(z,'s1_rosepot1',*lane(53.4,-11.2),pad=-.05);obj(z,'s1_rosepot0',*lane(61.4,-9.4),pad=-.05);obj(z,'s1_watercan',*lane(30.4,-10.2),pad=-.05)
    for t,d in((24.6,6.0),(45.6,-6.2),(58.8,6.4)): mat_(z,'s1_petals',*lane(t,d),4.6,3.4,a=.85)
    for t,a in((58,.17),(46,.15),(34,.17)): light(z,t,t,5.8,a,DUSK)
    return end(z,.36,0x0b090c,3.0)
# ---- S-02 자정의 학교 --------------------------------------------------------------------------------------
def s2b():
    """밤 운동장: 아무도 없는 조회대를 흰 달림줄이 돈다. 켜진 것은 달빛뿐"""
    z=Z('S-02-B');K=keepof(z);S=Slots(z,K);H=Slots(z)
    mat_(z,'xc_trackring',C,C,40,40,raw=1);obj(z,'xc_tribune_n',C,C-.4,pad=-.25);light(z,C+.4,C+1.8,6.4,.36,MOONL)
    obj(z,'xc_goal_n',22.4,6.4,pad=-.10);obj(z,'xc_goal_w',6.4,38.6,pad=-.10);obj(z,'xc_ironbar_n',38.4,6.4,pad=-.06);obj(z,'xc_ironbar_w',6.2,22.0,pad=-.06)
    for k,x,y,s in((0,27.2,5.2,'n'),(1,5.2,27.0,'w'),(0,51.6,19.4,'n'),(1,19.6,51.2,'w')): obj(z,'xc_tirerow%d_%s'%(k,s),x,y,pad=-.06)
    obj(z,'xc_bballhoop_n',*pol(318,22.4),pad=-.06);obj(z,'xc_bballhoop_w',*pol(132,22.4),pad=-.06);obj(z,'xc_linecart',*pol(8,21.0),pad=-.08);obj(z,'xc_linecart',*pol(228,20.4),pad=-.08)
    for a,r,s in((342,21.6,'n'),(110,21.4,'w')): x,y=pol(a,r);obj(z,'s2_schoolbag',x,y,pad=-.04)
    obj(z,'s2_umbrella',*pol(286,21.4),pad=-.03);obj(z,'s2_oneshoe',*pol(212,21.4),pad=-.03) if 0 else None;W_(S,z,'s2_washsink',(61.4,52),'n',maxd=3.4)
    for x,y,r,a in((19.0,19.0,6.6,.24),(42.6,19.6,6.2,.20),(18.6,43.0,6.2,.20),(43.4,43.0,6.8,.24),(30.6,8.6,5.0,.20),(8.6,30.6,5.0,.20),(60.4,59.4,5.2,.26)): light(z,x,y,r,a,MOONL)
    for x,y in((52.0,31.0),(31.0,52.0)): light(z,x,y,5.0,.14,MOOND)
    return end(z,.30,0x06080e,3.2,'steel')
def s2d():
    """물 빠진 수영장: 줄은 배수구까지 이어진다. 젖은 작은 발자국을 큰 발자국이 뒤따르다가 끊긴다"""
    z=Z('S-02-D');K=keepof(z);S=Slots(z,K);H=Slots(z)
    dia(z,'xc_lanes',11,59,8,14.85);over(z,'xc_drain',59.06,59.06,5,5)
    for t in(13.6,21.6,29.6,37.6,45.6,53.6): over(z,'xc_wetsmall',t,t,12.02,12.02,a=1)
    for t in(13.6,21.6,29.6,37.6): over(z,'xc_wetbig',t,t,12.02,12.02,a=1)
    # 위: 출발대
    for k,x in((0,8.4),(1,11.6),(2,14.8)): W_(S,z,'startblock%d'%k,(x,3),'n')
    for k,y in((2,8.4),(0,11.6)): W_(S,z,'startblock%d'%k,(3,y),'w')
    W_(H,z,'poolladder',(19.6,3),'n',hang=0);obj(z,'xc_guardchair_w',*lane(20.6,-12.4),pad=-.08);obj(z,'xc_kickboards',*lane(22.0,11.6),pad=-.08)
    # 가운데
    W_(S,z,'showers',(30.8,11),'n');W_(H,z,'poolladder',(11,31.0),'w',hang=0);obj(z,'xc_lanereel_n',*lane(33.6,11.6),pad=-.08);obj(z,'xc_lanereel_w',*lane(35.6,-11.6),pad=-.08);W_(S,z,'showers',(42.0,22),'n');obj(z,'xc_kickboards',*lane(28.4,-11.6),pad=-.08);W_(H,z,'poolladder',(22,42.0),'w',hang=0)
    # 아래: 멈춘 물빼기
    obj(z,'xc_drainpump',*lane(54.4,8.0),pad=-.15);W_(H,z,'poolladder',(57.0,37),'n',hang=0);W_(S,z,'showers',(37,57.0),'w');obj(z,'xc_guardchair_n',*lane(48.6,12.6),pad=-.08);obj(z,'xc_kickboards',*lane(60.8,9.6),pad=-.08);obj(z,'xc_lanereel_w',*lane(50.8,-11.4),pad=-.08);obj(z,'s2_washsink_n',*lane(43.6,12.6),pad=-.05) if 0 else None;obj(z,'s2_mopbucket',*lane(58.2,-9.6),pad=-.05)
    for x,y,w,h in((*lane(24.6,7.2),5,3.6),(*lane(40.6,-7.4),5,3.6),(*lane(57.6,-6.8),4.6,3.4),(*lane(46.6,7.6),4.6,3.4)): mat_(z,'rainpuddle',x,y,w,h,a=.8)
    for t,a in((59.0,.30),(48,.14),(37,.14),(26,.15),(13.6,.20)): light(z,t,t,6.2,a,POOL)
    for t,d in((19,10.6),(31.4,-10.8),(33.0,11.6),(45,11),(52,-10.6)): light(z,*lane(t,d),4.0,.22,POOLD)
    return end(z,.30,0x05090b,3.0,'steel')
def s2g():
    """등굣길: 꺼지지 않은 가로등을 따라 열린 교문까지. 문 너머에서 새벽이 온다"""
    z=Z('S-02-G');K=keepof(z,[(12.6,7.4,2.2)]);S=Slots(z,K);H=Slots(z)
    mat_(z,'xc_dawnroad',12.4,11.2,11,16,raw=1,a=1);W_(H,z,'opengate',(12.4,3),'n',hang=0);light(z,12.8,5.8,5.0,.48,DAWN)
    mat_(z,'xc_curbway_top',16,16,8+13.4/Z2+.2,8+13.4/Z2+.2,raw=1);dia(z,'xc_curbway',24,56,8,8+13.4/Z2+.2);mat_(z,'xc_crosswalk',46.2,46.2,10.95,10.95,raw=1)
    for t in(17.6,25.6,33.6,54.0): over(z,'xc_schoolsteps',t,t,STEPL,STEPL,a=.95)          # 등교 발자국: 교문 쪽으로
    for k,t,d in((0,24.4,10.6),(1,32.6,-11.0),(0,40.0,-10.8),(1,47.0,11.2),(0,55.0,11.6),(1,53.6,-10.8)): x,y=lane(t,d);obj(z,'xc_ginkgotree%d_%s'%(k,'n' if d>0 else 'w'),x,y,pad=-.42)
    for i,(t,d) in enumerate(((20.6,8.8),(28.2,-9.2),(36.0,9.4),(43.0,-9.8),(51.4,9.4),(58.4,-8.6))): x,y=lane(t,d);s='n' if d>0 else 'w';obj(z,'xc_streetlamp_'+s,x,y,pad=-.05);light(z,x+(.1 if s=='n' else .9),y+(.9 if s=='n' else .1),3.5,.34-.012*i,LAMPY)
    # 위: 교문 안팎
    W_(S,z,'s2_hedge0',(3,10.0),'w');W_(S,z,'s2_hedge1',(3,15.0),'w');W_(S,z,'s2_hedge0',(19.6,3),'n');W_(S,z,'bikestand',(3,20.0),'w',maxd=3.4)
    # 가운데: 문방구 앞
    W_(S,z,'stationer',(30.8,11),'n',maxd=3.4);p=lane(31.6,12.6);light(z,31.4,13.0,2.0,.40,HOME);W_(S,z,'busstop',(11,31.0),'w',maxd=3.4);W_(S,z,'bikestand',(42.0,22),'n',maxd=3.4);W_(S,z,'s2_hedge1',(22,42.0),'w',maxd=3.4)
    # 아래: 집에서 나온 길
    W_(S,z,'busstop',(57.0,37),'n',maxd=3.4);W_(S,z,'s2_hedge0',(50.0,30),'n',maxd=3.4);W_(S,z,'stationer',(37,57.0),'w',maxd=3.4);light(z,39.2,57.4,2.3,.36,HOME);obj(z,'s2_schoolbag',*lane(60.0,9.0),pad=-.04);obj(z,'s2_umbrella',*lane(55.6,10.4),pad=-.03);W_(S,z,'s2_hedge1',(30,50.0),'w',maxd=3.4);W_(S,z,'s2_hedge0',(64.6,45),'n',maxd=3.4)
    for t,d in((22.6,-6.6),(33.0,6.8),(39.6,-7.0),(54.4,-6.6),(61.0,6.0)): mat_(z,'xc_ginkgo',*lane(t,d),5.6,4.3,raw=1)
    for t,a in((60,.14),(48,.11),(36,.11),(25,.13)): light(z,t,t,6.0,a,EARLY)
    return end(z,.36,0x0a0c12,3.0,'stone')
TONE={'P-D':(83,(1.07,.98,.92),(230,212,200)),'P-G':(83,(.96,1.03,.99),(226,236,228)),'S-01-B':(81,(.94,1.08,.86),(214,232,204)),'S-01-D':(83,(1.10,.97,.92),(240,216,210)),'S-01-G':(83,(1.08,.96,.94),(240,230,220)),'S-02-B':(83,(.88,.97,1.18),(206,216,238)),'S-02-D':(83,(.86,1.05,1.10),(214,234,238)),'S-02-G':(83,(.99,.98,1.06),(236,228,226))}
EXTRA={}
FIX={'P-D':('rootspine','flashlight'),'P-G':('exitarch','guardlamp'),'S-01-B':('giantspool','teaboard','tiltcup'),'S-01-D':('treadle','pincushion'),'S-01-G':('homedoor','gardenpost','gardengate'),'S-02-B':('tribune','goal'),'S-02-D':('startblock',),'S-02-G':('opengate','streetlamp','stationer')}
F={'P-D':pd,'P-G':pg,'S-01-B':s1b,'S-01-D':s1d,'S-01-G':s1g,'S-02-B':s2b,'S-02-D':s2d,'S-02-G':s2g}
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
