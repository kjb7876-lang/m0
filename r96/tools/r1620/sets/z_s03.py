# S-03 검은 고리: 검은 고리 ← 관람석 뒤 천막 ← 스물세 해 전 빗속 ← 죽음의 시간 ← 재인과의 대련 ← 입문 시험장 ← 검게 물드는 대련장
import os,re
from setkit import *
import z_s06 as A
from z_s06 import Slots,light,must,keepof,D,WARM,BONE,COLD,RED
from z_s06b import many,out_
from z_s05 import mat_,links
from maze import info,path
from relax import relax
GYM='#e9eef2';A.LC[GYM]=(.60,.63,.66);DUSK='#a8b4c8';A.LC[DUSK]=(.52,.58,.70);SODIUM='#ffbf78';A.LC[SODIUM]=(1.0,.72,.42);NEON='#ff5a50';A.LC[NEON]=(1.0,.32,.28);BLOOD='#b8240e';A.LC[BLOOD]=(.72,.13,.05);SEAM='#ff4a3c';A.LC[SEAM]=(1.0,.26,.22);STREET='#9fb6d8';A.LC[STREET]=(.50,.62,.82)
PACK=[(r'xd_audience','reset138'),(r'rc_stretcher_n','reset67'),(r'rc_gallery_n','reset74'),(r's3_shadowstand','reset65'),(r's3_(fallen\d|pile|beltrack|motto|locker|changebench|wornshoe|formtable|hang_)','reset66'),(r's3_(podium|waitrow|callboard|medscreen|medtray|cot|suitrack|regdesk|queuepost|watercool)','reset67'),
 (r's3_(walldent|plaster|weights|throneover|wallpad|refdesk|tipbench)','reset68'),(r's3_(airrift|chunk|holewall|lampfallen|standbroken)','reset69'),(r's3_shop','reset70'),(r's3_(booth|vending|sedan|drain|blade|acunit|backdoor|tubs|watertank|trash)','reset71'),
 (r's3_(dobokline|under|drape)','reset72'),(r's3_(tentpole|gearseg|puppet|ringpeek|matroll|foldchairs|cart|ropecoil|fusebox)','reset73'),(r's3_','reset74')]
CAP={1:0x4a4238,2:0x3e464e,3:0x55544e,4:0x383b42,5:0x3a4048,6:0x4a3432,7:0x342e34}
NAME={1:'gymmaple',2:'gymexam',3:'gymcanvas',4:'gymstopped',5:'gymrain',6:'gymtent',7:'gymring'}
LOOK={'sz115-S03-%d'%i:f for i,f in NAME.items()}
def light(z,x,y,r=2.6,a=.28,c=BONE): A.light(z,x,y,r*1.22,round(a*.62,3),c)   # 이 장은 화면이 흑백(먹)이라 밝은 웅덩이가 하얗게 탄다 → 넓고 옅게
def softl(z,x,y,r,a,c=BONE): z.lamp(None,x,y,r,tuple(round(v*.38,3) for v in A.LC[c]));z.glow(x,y,round(r*1.05,2),round(r*.82,2),c,a)   # 바닥 결이 남는 옅은 불
def wash(z,x,y,r=3.2,c=GYM): z.lamp(None,x,y,r,A.LC[c])   # 벽 쪽 어둠만 걷는 빛(바닥 웅덩이 없음)
def Z(n,**k):
    z=Zone('sz115-S03-%d'%n,look='sz115-S03-%d'%n,cap={'color':CAP[n],'plain':1},**k);z.d['hide']=['r99:tree','r117:scene'];return z
def wall_(S,z,a,near,side,**k): return must(S.wall('s3_'+a,near,side,**{'maxd':2.6,**k}),a,near)
def lamp(z,x,y,r=3.4,a=.22,c=GYM): z.put('s3_hang_gym',x,y);light(z,x+.05,y+.1,r,a,c)
def fallen(z,k,x,y,ink=0,**o):
    """쓰러진 몸과 그 밑으로 번지는 먹빛"""
    mat_(z,'s3_inkbloom%d'%ink,x+.1,y+.1,3.6,2.8,**o);obj(z,'s3_fallen'+k,x,y,pad=-.16)
def z1():
    """검게 물드는 대련장: 낡은 단풍나무 마루 위, 쓰러진 도전자마다 도복이 먹빛으로 죽어 간다. 두 벽의 관람석에는 고개를 떨군 그림자들이 도열했다"""
    z=Z(1);K=keepof(z,[(39.31,23.2,1.0),(18.54,14.9,1.0),(41.9,25.92,1.0),(17.7,17.74,1.0)]);S=Slots(z,K);H=Slots(z)
    for i,x in enumerate((12.6,16.6,20.6,24.6)): wall_(S,z,'shadowstand%d'%(i%2),(x,3),'n')
    for i,y in enumerate((12.6,16.6,20.6)): wall_(S,z,'shadowstand%d'%((i+1)%2),(3,y),'w')
    wall_(H,z,'motto',(28.4,3),'n',hang=1.55);wall_(H,z,'beltrack',(3,25.0),'w',hang=.95)
    z.decal(D+'s3_sparline.webp',13.2,11.9,22.2,20.9)
    fallen(z,'0',11.0,11.4);fallen(z,'1',23.6,10.8,1);fallen(z,'2',25.0,18.2,0,flip=1);fallen(z,'0b',21.4,24.0,1,flip=1);fallen(z,'1b',11.6,22.2,0)
    mat_(z,'s3_dragink',18.6,22.8,7.0,1.4);mat_(z,'s3_dragink',26.6,13.6,1.5,7.4,turn=1)
    for x in(12.6,20.6): wash(z,x,5.0,4.4)
    for y in(12.6,20.6): wash(z,5.0,y,4.4)
    # 밑창이 닳은 운동화와 손전등 · 빈칸에 이름을 적던 상
    obj(z,'s3_wornshoe',20.3,12.9,pad=-.10);light(z,20.5,13.0,2.0,.20,BONE);obj(z,'s3_formtable_n',15.4,19.4,pad=-.06);light(z,15.5,19.9,2.3,.18,WARM)
    # 탈의실
    for i,x in enumerate((36.6,38.2,43.6,45.2)): wall_(S,z,'locker%d'%(i%3==1),(x,19),'n',maxd=3)
    obj(z,'s3_changebench_n',44.6,22.6,pad=-.06);obj(z,'s3_changebench_w',36.4,26.4,pad=-.06);wall_(H,z,'beltrack',(41.0,19),'n',hang=.95)
    for x,y in((9.6,9.0),(24.6,14.6),(17.8,26.2)): lamp(z,x,y,3.8,.20)
    lamp(z,41.0,23.2,3.8,.30);light(z,17.6,16.4,4.6,.22,GYM)
    for x,y in((16.6,6.4),(6.4,16.6)): light(z,x,y,3.4,.16,DUSK)
    z.d['clue']='wood';z.edge(3.0,.32);z.d['dark']=0x0a0806;return z
def z2():
    """입문 시험장: 둥근 시험장 가장자리마다 대기석과 치유사의 자리, 서쪽 높은 단 위에 원장의 의자. 앞 순번들이 저마다 다른 만큼 검게 물들어 누웠다"""
    z=Z(2);K=keepof(z,[(62.07,63.5,1.0),(31.9,31.6,1.3)]);S=Slots(z,K);H=Slots(z);cx,cy=32.5,32.5
    z.decal(D+'s3_examring.webp',cx-17,cy-17,cx+17,cy+17)
    p=wall_(S,z,'podium',(3,32.4),'w');light(z,p[0]+2.0,p[1],3.0,.26,BONE);wash(z,p[0]-.4,p[1],3.0)
    p=wall_(S,z,'callboard',(36.0,3),'n');light(z,p[0],p[1]+1.4,2.6,.40,SEAM)
    for x,y,s in((25.0,4,'n'),(40.0,4,'n'),(47.0,7,'n')): wall_(S,z,'waitrow',(x,y),s,maxd=3,gap=.02) if s=='n' and x in(25.0,40.0) else obj(z,'s3_waitrow_n',x-.4,y+2.2,pad=-.06)
    for x,y in((4,25.0),(4,40.0)): wall_(S,z,'waitrow',(x,y),'w',maxd=3,gap=.02)
    obj(z,'s3_waitrow_w',10.0,47.2,pad=-.06)
    for k,x,y,i,o in(('0',23.6,23.2,0,{}),('1',40.8,25.6,1,{}),('2',26.6,39.6,0,{'flip':1}),('0b',42.0,38.4,1,{'flip':1}),('1b',19.4,33.4,1,{}),('2b',34.6,45.0,0,{}),('',0,0,0,{}))[:6]: fallen(z,k,x,y,i,**o)
    mat_(z,'s3_inkbloom1',35.2,21.0,4.6,3.6);obj(z,'s3_pile',35.0,20.8,pad=-.12);mat_(z,'s3_dragink',44.6,30.8,8.0,1.6);mat_(z,'s3_dragink',27.6,28.4,7.4,1.5,flip=1)
    for x,y in((25.0,5.4),(41.0,5.6),(5.4,25.0),(5.4,40.0)): wash(z,x,y,3.4)
    # 치유사의 자리 둘: 가림막 앞에 들것, 곁에 바늘과 실
    obj(z,'s3_medscreen0_n',50.4,16.6,pad=-.06);obj(z,'rc_stretcher_n',50.6,18.8,pad=-.06);obj(z,'s3_medtray_n',53.2,19.0,pad=-.06);obj(z,'s3_cot_n',52.8,23.0,pad=-.06);light(z,51.4,19.4,3.2,.40,BONE)
    obj(z,'s3_medscreen1_w',14.4,45.8,pad=-.06);obj(z,'rc_stretcher_w',16.6,46.0,pad=-.06);obj(z,'s3_medtray_w',16.8,48.8,pad=-.06);light(z,17.2,46.8,3.2,.38,BONE)
    # 접수: 이름을 적고 번호표를 받는다
    obj(z,'s3_regdesk_n',62.6,58.2,pad=-.06);light(z,62.7,59.0,2.8,.42,WARM);[obj(z,'s3_queuepost_n',x,61.2,pad=-.04) for x in(60.0,65.2)]
    for x in(58.0,67.2): wall_(S,z,'suitrack',(x,55),'n')
    wall_(S,z,'watercool',(55,68.4),'w',maxd=3)
    # 시험장 바깥(심사 권고 R1638): 구경하던 이들이 떠난 접의자와, 차례를 기다리던 줄. 저마다 약한 불 하나
    for a,x,y in(('xd_audience0_w',9.6,20.0),('xd_audience1_n',53.4,36.6),('xd_audience0_n',54.6,43.0),('xd_audience1_w',23.4,54.4),('xd_audience0_w',31.4,57.0),('xd_audience1_w',9.2,38.6)): obj(z,a,x,y,pad=-.06);(softl(z,x+.6,y+.8,4.8,.14) if y not in(43.0,57.0) else None)
    [obj(z,'s3_queuepost_'+s,x,y,pad=-.04) for s,x,y in(('n',55.6,39.6),('w',27.2,57.2))]
    for x,y in((cx,14.6),(20.0,18.4),(45.0,45.0),(20.0,45.0),(49.6,31.0)): lamp(z,x,y,4.2,.20)
    light(z,cx,cy,6.2,.22,GYM);lamp(z,60.6,65.2,3.4,.20)
    z.d['clue']='steel';z.edge(3.6,.32);z.d['dark']=0x07090c;return z
def z3():
    """재인과의 대련: 흰 매트 한가운데 엇갈린 두 잔상, 등뼈가 부딪힌 양쪽 벽이 거미줄로 갈라졌다. 풀어 던진 쇳덩이 주머니가 빛 속에 홀로 놓였다"""
    z=Z(3);K=keepof(z,[(52.39,51.34,1.0),(26.06,27.15,1.2)]);S=Slots(z,K);H=Slots(z)
    z.decal(D+'s3_canvasmat.webp',16,16,38,38);mat_(z,'s3_afterimage0',26.4,22.8,8.6,5.0);mat_(z,'s3_afterimage1',27.6,31.2,8.6,5.0,raw=1)
    p=wall_(H,z,'walldent0',(29.2,3),'n',hang=.10);mat_(z,'s3_dust',p[0],p[1]+2.2,5.6,4.0);obj(z,'s3_plaster0',p[0]+.1,p[1]+1.05,pad=-.14);light(z,p[0],p[1]+2.0,2.8,.36,BONE)
    p=wall_(H,z,'walldent1',(3,27.0),'w',hang=.10);z.decal(D+'s3_dust.webp',p[0]+.1,p[1]-2.6,p[0]+4.1,p[1]+2.8,turn=1);obj(z,'s3_plaster1',p[0]+1.05,p[1]+.1,pad=-.14);light(z,p[0]+2.0,p[1],2.8,.36,BONE)
    n=0
    for i,(x,y) in enumerate(((20.5,4),(33.5,4),(17.5,5),(36.5,5))): n+=bool(H.wall('s3_wallpad%d'%(i%2),(x,y),'n',maxd=1.4,gap=.02,hang=.10))
    for i,(x,y) in enumerate(((4,20.5),(4,33.5),(5,17.5),(5,36.5))): n+=bool(H.wall('s3_wallpad%d'%((i+1)%2),(x,y),'w',maxd=1.4,gap=.02,hang=.10))
    assert n>=7,n
    for x,y in((20.6,6.0),(33.6,6.0),(6.0,20.6),(6.0,33.6)): wash(z,x,y,3.4)
    obj(z,'s3_weights',18.0,34.2,pad=-.14);light(z,18.1,34.3,2.6,.56,BONE)
    obj(z,'s3_throneover_n',38.0,11.6,pad=-.12);light(z,38.0,12.4,2.6,.30,WARM);obj(z,'s3_refdesk_n',15.6,11.4,pad=-.06);light(z,15.8,12.2,2.6,.28,BONE)
    obj(z,'s3_tipbench_w',8.6,14.2,pad=-.08);obj(z,'s3_tipbench_n',42.6,15.4,pad=-.08)
    for x,y in((27,14.0),(14.0,27),(40.0,27.0),(27,40.4)): lamp(z,x,y,4.0,.20)
    light(z,27,27,5.4,.30,GYM)
    # 입구: 벽 앞 보호대와 마주 건 두 도복
    for i,x in enumerate((46.0,48.8,54.4,57.2)): H.wall('s3_wallpad%d'%(i%2),(x,44),'n',maxd=1.6,gap=.02,hang=.10)
    obj(z,'rc_dobokw_n',50.4,46.6,pad=-.06);obj(z,'rc_dobokb_n',53.4,46.6,pad=-.06);lamp(z,51.8,49.4,3.4,.26)
    z.d['clue']='wood';z.edge(3.2,.30);z.d['dark']=0x090a0b;return z
def z4():
    """죽음의 시간: 시간이 멎었다. 벽과 천장의 파편이 저마다 다른 높이에 못 박혔고, 허공이 찢긴 틈에서 검은 사슬이 내려온다. 재인만이 온몸이 검게 물든 채 웅크렸다"""
    z=Z(4);K=keepof(z,[(45.11,21.75,1.0),(19.58,17.28,1.0),(42.85,21.82,1.0),(20.17,15.74,1.0)]);S=Slots(z,K);H=Slots(z)
    mat_(z,'s3_fissure',17.8,15.9,15,5.2);mat_(z,'s3_fissurering',9.4,24.6,8.6,4.6);mat_(z,'s3_fissurering',27.8,23.8,8.0,4.4,flip=1)
    for x,y in((12,11),(21,11),(12,18),(21,18)): z.block('stopside','stoptop',x,y)   # 대련장 기둥 넷: 찢긴 보호대와 떨어진 회칠
    q=[wall_(H,z,'holewall%d'%k,near,sd,hang=.0) for k,near,sd in((0,(12.4,3),'n'),(1,(25.6,3),'n'),(1,(3,13.4),'w'),(0,(3,22.6),'w'))]
    for x,y in((q[0][0],5.6),(5.6,q[3][1])): mat_(z,'s3_dust',x,y+.6,5.2,3.8);light(z,x,y,2.8,.22,DUSK)
    for k,x,y in((0,9.8,16.4),(1,27.0,8.4),(2,26.8,17.2),(1,17.8,24.6)): obj(z,'s3_airrift%d'%k,x,y,pad=-.30);light(z,x,y+.5,2.7,.38,STREET)
    obj(z,'s3_fallen3',18.0,12.8,pad=-.12);mat_(z,'s3_inkbloom0',18.1,12.9,4.4,3.4);light(z,18.2,13.2,2.7,.46,BONE)
    C=((0,11.2,7.4,44),(3,13.0,8.8,78),(5,10.0,9.6,102),(6,14.4,7.0,120),(1,24.6,6.6,52),(4,26.2,11.6,90),(7,23.2,8.8,112),(2,8.0,13.2,60),(5,6.8,14.8,30),(6,8.6,12.0,96),(1,8.2,21.6,48),(3,6.8,20.2,84),(7,9.8,20.6,66),(0,28.6,14.0,70),(4,24.8,15.4,38),(2,16.8,20.8,88),(6,19.4,22.2,56),(7,15.4,22.8,34),(5,22.4,25.4,74),(3,29.4,20.4,42))
    for k,x,y,u in C: z.put('s3_chunk%d'%k,x,y,up=u)
    obj(z,'s3_lampfallen',22.4,9.6,pad=-.12);obj(z,'s3_lampfallen',12.2,26.0,pad=-.12);obj(z,'s3_standbroken_n',18.8,5.6,pad=-.14);obj(z,'s3_standbroken_w',5.6,17.8,pad=-.14)
    for x,y in((15.6,10.0),(27.2,13.0),(11.2,22.0),(28.0,17.4)): z.put('s3_hang_dead',x,y)
    lamp(z,20.2,8.0,3.6,.24);light(z,19.8,16.4,3.6,.24,GYM)
    # 앞방: 꼭두각시처럼 일어서던 자리
    H.wall('s3_holewall1',(40.0,18),'n',maxd=2.0,hang=.0) if 0 else None
    obj(z,'s3_plaster0',46.8,20.0,pad=-.14);obj(z,'s3_tipbench_n',40.4,19.8,pad=-.08);[z.put('s3_chunk%d'%k,x,y,up=u) for k,x,y,u in((1,47.8,22.6,46),(5,46.2,24.2,82),(3,39.8,23.8,58))];z.put('s3_hang_dead',47.0,26.4);lamp(z,43.4,23.8,3.6,.28)
    z.d['clue']='steel';z.edge(3.0,.34);z.d['dark']=0x06070a;return z
def z5():
    """스물세 해 전 빗속: 비 내리는 밤거리, 셔터 내린 가게와 술집 불빛 사이로 조직의 검은 차 두 대가 섰다. 하수구마다 검은 물이 흘러든다. 골목 끝 마당에 깨진 안경 하나"""
    z=Z(5);K=keepof(z,[(17,29.01,1.0),(15.37,43.95,1.0)]);S=Slots(z,K);H=Slots(z);N=[]
    for a,x in(('s3_shop1',9.6),('rc_shutter0',13.4),('s3_shop2',17.0),('U',19.6),('s3_shop0',22.4),('rc_shutter1',26.0),('s3_shop4',29.2),('s3_vending',31.6),('U',33.2),('s3_shop3',36.0),('s3_shop1',39.8),('rc_shutter0',43.6),('U',46.4),('s3_booth',47.8),('s3_shop2',50.2),('s3_shop0',53.8),('rc_shutter1',57.4),('U',60.0),('s3_shop4',62.4),('s3_shop1',65.8),('s3_shop3',69.6),('s3_vending',72.2),('U',73.8),('rc_shutter0',76.4),('s3_shop2',79.8),('s3_shop0',83.4)):
        p=must(S.wall('rc_upole' if a=='U' else a,(x,3),'n',maxd=2.4,gap=.03),a,x);N.append((a,p[0]))
        if a=='U': light(z,p[0]-.3,p[1]+1.5,3.0,.30,SODIUM)
        elif a=='s3_booth': light(z,p[0],p[1]+1.1,2.4,.46,BONE)
    for a,k in(('s3_shop0',0),('s3_shop1',1)):
        for x in[p for b,p in N if b==a][:2]: mat_(z,'s3_neonpool%d'%k,x+.2,7.6,5.4,3.4);len(z.d['glow'])<11 and light(z,x,6.4,2.6,.28,(NEON,SODIUM)[k])
    # 차도: 갓길에 선 검은 차 둘
    for x in(12.4,28.0,58.6,74.6): mat_(z,'s3_midline',x,12.2,11,.8)
    mat_(z,'s3_crosswalk',43.4,12.2,4.4,13);obj(z,'s3_sedan0_n',28.6,15.4,pad=-.06);obj(z,'s3_sedan1_n',66.0,10.0,pad=-.06);light(z,31.8,15.8,2.4,.26,BONE);light(z,69.0,10.4,2.4,.30,SODIUM)
    for x,y in((17.6,9.8),(33.6,8.8),(62.2,9.0),(77.8,8.8)): obj(z,'s3_drain_n',x,y,solid=False);z.decal(D+'s3_blackwater.webp',x-5.4,y-2.25,x+.2,y+1.35)
    for x,y,k in((9.4,15.4,{}),(22.6,14.4,{'flip':1}),(36.4,14.2,{}),(50.4,14.6,{'flip':1}),(61.4,15.2,{}),(76.0,14.6,{'flip':1}),(84.0,8.6,{}),(17.0,25.4,{'turn':1}),(38.0,25.6,{'turn':1}),(54.0,23.6,{'turn':1})): w,h=(3.4,5.4) if k.get('turn') else (5.4,3.4);mat_(z,'s3_neonpool%d'%(2+int(x)%2),x,y,w,h,**k)
    # 골목: 뒷문과 실외기
    for a,x,y in(('acunit',12,24.0),('backdoor',12,33.4),('acunit',35,22.6),('acunit',51,22.4)): wall_(S,z,a,(x,y),'w',maxd=3)
    # 작은 마당(서문철이 쓰러진 곳): 깨진 안경, 떨어뜨린 칼, 뒤집힌 우산
    z.put('rc_glasses',18.4,45.4);light(z,18.4,45.6,2.6,.52,STREET);obj(z,'s3_blade',13.0,46.6,solid=False);obj(z,'rc_umbrella',20.8,42.2,pad=-.10);mat_(z,'s3_neonpool2',17.6,46.2,5.4,3.4);obj(z,'s3_trash',11.6,41.4,pad=-.10);wall_(S,z,'tubs',(10,46.6),'w',maxd=3) if 0 else obj(z,'s3_tubs_w',11.2,45.0,pad=-.08)
    obj(z,'s3_tubs_n',33.2,34.6,pad=-.08);obj(z,'s3_watertank',42.8,34.8,pad=-.06);obj(z,'s3_trash',32.4,40.0,pad=-.10);light(z,38.0,37.6,3.4,.20,STREET);mat_(z,'s3_neonpool3',37.6,40.0,5.4,3.4,flip=1)
    obj(z,'s3_watertank',48.6,32.6,pad=-.06);obj(z,'s3_trash',58.8,32.8,pad=-.10);obj(z,'s3_tubs_w',48.4,37.6,pad=-.08);light(z,54.0,35.6,3.4,.20,STREET)
    z.d['clue']='stone';z.edge(3.0,.36);z.d['dark']=0x05080d;return z
def z6():
    """관람석 뒤 천막: 관람석 쇠뼈대와 붉은 장막 사이, 줄에 널린 도복이 저 혼자 흔들리고 기절한 몸이 검은 실에 매여 일으켜진다. 마지막 장막 틈에서 고리가 맥동한다"""
    z=Z(6);C,R,L,at,_=(lambda i:(i[1],i[2],links(i[1],i[2]),i[3],0))(info(z.id));g=z.g;r=lambda p:at[(int(p[0]),int(p[1]))];en,ex,sv=r(g['entry']),r(g['exit']),r(g['save']);ch=[r(c) for c in g['chests']];way=path(L,en,ex)
    K=keepof(z,(),1.2);S=Slots(z,K);busy={en,ex,sv,*ch};lit=0;cnt={}
    room=lambda i:(R[i]['x'],R[i]['y'],6,6)
    def wing(i,a,**k):
        """막힌 벽 앞에 나란히"""
        x,y=R[i]['x'],R[i]['y'];T=[('n',(x+3,y)),('w',(x,y+3))]
        for sd,near in(T if (i*5+i//8)%2 else T[::-1]):
            p=S.wall('s3_'+a,near,sd,maxd=3.4,gap=.02,room=room(i),**k)
            if p: cnt[a]=cnt.get(a,0)+1;return p
    def lit_(x,y,r=2.8,a=.34,c=WARM):
        nonlocal lit
        if lit<12: light(z,x,y,r,a,c);lit+=1
    x,y=R[ex]['x'],R[ex]['y'];p=must(S.wall('s3_ringpeek',(x+3,y),'n',maxd=4,gap=.02,room=room(ex)) or S.wall('s3_ringpeek',(x,y+3),'w',maxd=4,gap=.02,room=room(ex)),'장막 틈의 고리');light(z,min(x+5.4,p[0]+1.2),min(y+5.4,p[1]+1.2),3.2,.50,SEAM)
    pup=[i for i in way if i not in busy][2::5][:3];gear=[i for i in way if i not in busy and i not in pup][1::4][:4]
    for j,i in enumerate(pup):
        x,y=R[i]['x'],R[i]['y'];z.put('s3_puppet%d'%(j%2),x+2.0,y+2.0);z.solid(x+1.7,y+1.7,x+2.3,y+2.3);mat_(z,'s3_threads',x+2.9,y+2.9,5.2,4.0);lit_(x+2.4,y+2.6,3.2,.30,BONE)
    KIND=('line','under','drape','mats','under','line','chairs','drape','fuse','line','cart','under')
    for j,i in enumerate(k for k in range(len(R)) if k not in busy|set(pup)):
        x,y=R[i]['x'],R[i]['y'];k=KIND[(j*5+j//12)%12];big=None
        if i in gear: q=gear.index(i);obj(z,'s3_gearseg%d'%(q%2),x+4.3,y+4.3,pad=-.14);lit_(x+4.2,y+4.4,2.4,.36,SEAM)
        if k=='line': big=wing(i,'dobokline%d'%(j%2));big or obj(z,('s3_matroll_n','s3_cart_w','s3_tentpole_n')[j%3],x+1.4,y+1.3,pad=-.08)
        elif k=='under': big=wing(i,'under%d'%(j%3==0));big and j%3==0 and lit_(min(x+5.4,big[0]+1.4),min(y+5.4,big[1]+1.4),2.8,.30,WARM);big or obj(z,'s3_foldchairs_n',x+1.2,y+1.1,pad=-.06)
        elif k=='drape': big=wing(i,'drape%d'%(j%2));big or obj(z,'s3_tentpole_n',x+1.4,y+1.3,pad=-.04)
        elif k=='mats': obj(z,'s3_matroll_n',x+1.3,y+1.0,pad=-.08)
        elif k=='chairs': obj(z,'s3_foldchairs_w',x+1.0,y+1.4,pad=-.06);obj(z,'s3_ropecoil',x+4.6,y+1.4,pad=-.12)
        elif k=='fuse': (S.wall('s3_fusebox',(x+1.2,y),'n',maxd=5,gap=.02,room=room(i)) or S.wall('s3_fusebox',(x,y+1.2),'w',maxd=5,gap=.02,room=room(i)));lit_(x+1.8,y+2.0,2.4,.30,BONE)
        elif k=='cart': obj(z,'s3_cart_%s'%'nw'[j%2],x+4.2 if j%2 else x+1.8,y+1.5,pad=-.08)
        if k in('line','drape') and j%9==1 and i not in gear: obj(z,'s3_ropecoil',x+4.6,y+4.6,pad=-.12)
        if k=='under' and j%2 and i not in gear: mat_(z,'s3_threads',x+3.2,y+3.4,4.8,3.6)
    for q in list(z.d['props']):   # 줄·뼈대·장막 앞의 어둠을 걷는다
        if re.match(r's3_(dobokline|under|drape|ringpeek)',q[0]): wash(z,q[1]+(.0 if q[0].endswith('_n') else 1.2),q[2]+(1.2 if q[0].endswith('_n') else .0),3.6)
    assert sum(v for k,v in cnt.items() if 'dobokline' in k)>=8 and sum(v for k,v in cnt.items() if 'under' in k)>=8,cnt
    z.d['clue']='wood';z.edge(2.2,.34);z.d['dark']=0x0a0506;return z
def z7():
    """검은 고리: 무너져 내린 장막 뒤로 검은 고리가 통째로 드러났다. 속에서 붉은 빛이 맥동하고 실이 쏟아진다. 서쪽 벽에는 피로 쓴 16 이 번져 오르는 문"""
    z=Z(7);S=Slots(z,[(17.25,17.25,3.6),(56.25,56.25,1.7),(43.5,40.5,1.4),(34.5,30.75,1.4)]);H=Slots(z);cx,cy=17.25,17.25
    mat_(z,'s3_ringtrack',cx,cy,13,13);mat_(z,'s3_fissure',17.6,9.8,14,4.9);mat_(z,'s3_fissurering',24.6,23.4,8.8,4.8)
    p=wall_(S,z,'blackring',(17.4,3),'n',gap=.02);light(z,p[0],p[1]+2.0,4.4,.50,BLOOD)
    obj(z,'s3_fallencurtain1_n',12.72,4.86,pad=-.16);obj(z,'s3_fallencurtain0_n',22.4,6.0,pad=-.16)
    q=wall_(S,z,'door16',(3,20.0),'w',gap=.02);light(z,q[0]+1.9,q[1],3.0,.42,BLOOD);wall_(S,z,'shadowstand0',(3,15.8),'w',gap=.02)
    obj(z,'rc_gallery_n',24.6,10.4,pad=-.06);obj(z,'s3_shadowstand1_w',7.2,24.2,pad=-.06)
    z.put('s3_bandage',24.2,12.6);light(z,24.3,12.7,2.8,.24,BONE);obj(z,'s3_dobokpiece',11.6,22.4,solid=False);light(z,11.7,22.6,2.6,.26,BONE)
    obj(z,'s3_cracked',26.0,19.0,solid=False);obj(z,'s3_cracked',14.0,26.2,solid=False);z.put('s3_gearseg0',22.0,11.0) if 0 else None
    # 앞방: 치유사가 달려올 길목
    wall_(S,z,'medscreen0',(48,49.0),'w',maxd=3);obj(z,'rc_stretcher_w',50.8,49.0,pad=-.06);obj(z,'s3_medtray_w',50.8,51.8,pad=-.06);light(z,51.6,49.6,3.2,.30,BONE);obj(z,'s3_medscreen1_n',57.8,46.8,pad=-.06);obj(z,'s3_cot_n',57.6,49.0,pad=-.06)
    lamp(z,55.8,51.8,3.6,.26);light(z,43.5,40.5,3.0,.18,DUSK);light(z,34.6,30.9,3.0,.18,DUSK);light(z,cx,cy+.4,4.4,.22,GYM)
    z.d['clue']='wood';z.edge(3.2,.34);z.d['dark']=0x080506;return z
TONE={1:(83,(1.04,1.0,.95),(248,244,236)),2:(83,(.95,1.0,1.05),(240,246,250)),3:(84,(1.0,1.0,.98),(246,245,240)),4:(80,(.95,1.0,1.06),(238,243,250)),5:(78,(.93,1.0,1.08),(228,236,248)),6:(80,(1.06,.97,.92),(248,232,224)),7:(76,(1.0,.97,1.0),(240,232,238))}
EXTRA={}
FIX={1:('wornshoe','formtable'),2:('podium','callboard'),3:('weights','plaster'),4:('chunk','airrift','fallen3'),5:('shop','shutter','upole','booth','vending','glasses','blade','drain'),6:('puppet','ringpeek','gearseg'),7:('blackring','door16','bandage','dobokpiece','cracked')}
def over(z):
    """큰 바닥 그림(흰 매트·시험장 원·톱니 자국) 위에 작은 자국이 늘 얹히게 — 같은 층이면 먼 것부터 그려져 매트가 잔상을 덮는다"""
    L=z.d['decal'];big=[d for d in L if re.search(r'canvasmat|examring|sparline|ringtrack',d[0])]
    if big:
        for d in L:
            if d not in big: d[5:]=[{**(d[5] if len(d)>5 else {}),'z':1}]
    return z
def zones(tab):
    import setkit as K
    for k,(L,h,w) in TONE.items(): i='sz115-S03-%d'%k;LOOK[i]=K.tint(NAME[k],L,h,w)
    return [(lambda z:relax(z,keepof(z,EXTRA.get(i,())),FIX[i]))(over(globals()['z%d'%i]())) for i in [int(c) for c in os.environ.get('ZS','7654321')]]
