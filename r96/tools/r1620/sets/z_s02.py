# S-02 은재와 귀가 확인서: 방송실의 자백 ← 불 꺼진 교실과 보건실 ← 음악실 ← 분필이 번지는 복도 ← 교무실 ← 서른 개의 책상 ← 순찰자가 도는 복도 ← 현관과 신발장
from setkit import *
import z_s06 as A
from z_s06 import Slots,must,keepof,D,WARM,BONE,COLD,RED
from z_s06b import many
from z_s05 import mat_
from relax import relax
TUBE='#dfeee8';A.LC[TUBE]=(.56,.65,.61);NIGHT='#8fa8d8';A.LC[NIGHT]=(.54,.68,1.0);LAMP='#ffb45e';A.LC[LAMP]=(1,.68,.34);AIR='#ff4a34';A.LC[AIR]=(1,.28,.20)
PACK=[(r's2_(gate|fence|facade|glassdoor|hedge|yardlamp|umbrella)','reset75'),(r's2_(shoeshelf|clock|gradmirror|trophy|washsink|notice|stairup)','reset76'),(r's2_(hydrant|classdoor|nightwin|guardshade|exitsign|sign|broomcab|mopbucket|hang)','reset77'),
 (r's2_(desk|chairfall|podium|board|roll30|classphoto|craftbd|cubby|tvcab)','reset78'),(r's2_(tdesk|tchair|copier|filecab|planboard|motto|teatable|sofa|archshelf|openroll|rollbox|keycab)','reset79'),(r's2_(fullboard|chalk|rollboard|climbchair|duster)','reset80'),
 (r's2_(grand|wetstool|mchair|mstand|riser|composer|staffbd|timpani|xylo|cellocase|instshelf|latchdoor|schoolbag)','reset81'),(r's2_faceless','reset82'),(r's2_(sickbed|curtain|medcab|eyechart|heightscale|towelchair|nursedesk|blindwall)','reset83'),(r's2_','reset84')]
CAP={1:0x2a2c2e,2:0x262b30,3:0x2c2620,4:0x2d2a24,5:0x232a28,6:0x2e241e,7:0x1f2226,8:0x2a2423}
NAME={1:'s2_entry',2:'s2_patrol',3:'s2_class',4:'s2_staff',5:'s2_chalk',6:'s2_music',7:'s2_dark',8:'s2_onair'}
LOOK={'sz115-S02-%d'%i:f for i,f in NAME.items()}
def light(z,x,y,r=2.6,a=.28,c=BONE):
    """바닥 빛: 옅은 자리는 등불 세기도 같이 낮춘다(출처 없는 하얀 동그라미가 생기지 않게)"""
    k=min(1,.42+a*1.25);z.lamp(None,x,y,min(8,r),tuple(round(v*k,3) for v in A.LC[c]));z.glow(x,y,round(r*1.05,2),round(r*.82,2),c,round(a,3))
def Z(n,**k):
    z=Zone('sz115-S02-%d'%n,look='sz115-S02-%d'%n,cap={'color':CAP[n],'plain':1},**k);z.d['hide']=['r99:tree','r117:scene'];return z
def tube(z,x,y,r=3.2,a=.24,c=TUBE,b=False): z.put('s2_hang_tube'+('b' if b else ''),x,y);light(z,x+.05,y+.1,r,a*.78,c)
def tubehi(z,x,y,r=3.2,a=.24,c=TUBE): z.put('s2_hang_tubehi',x,y);light(z,x+.05,y+.1,r,a*.78,c)          # 영웅 가슴을 가로지르지 않게 머리 위로 올린 짧고 옅은 등(심사 권고)
def off(z,x,y,b=False): z.put('s2_hang_off'+('b' if b else ''),x,y)
def wall_(S,z,a,near,side,**k): return must(S.wall('s2_'+a,near,side,**{'maxd':2.6,**k}),a,near)
def win(z,H,k,near,side,h=.92,a=.13,patch=.85):
    """달빛 드는 창 하나와 그 앞 바닥에 떨어진 달빛. a=0 이면 등불 없이 바닥의 달빛 그림만(한 구역 빛은 열여섯까지)"""
    p=wall_(H,z,'nightwin%d'%(k%2),near,side,hang=h)
    if side=='n': z.decal(D+'s2_moonpatch.webp',p[0]-1.5,p[1]+.15,p[0]+2.1,p[1]+4.35,a=patch,raw=1);a and light(z,p[0]+.4,p[1]+2.0,2.6,a,NIGHT)
    else: z.decal(D+'s2_moonpatch.webp',p[0]+.15,p[1]-1.5,p[0]+4.35,p[1]+2.1,turn=1,a=patch,raw=1);a and light(z,p[0]+2.0,p[1]+.4,2.6,a,NIGHT)
    return p
def steps(z,x,y,turn=0,flip=0,kind='small',a=.95):
    w,h=(6.0,1.4) if kind=='small' else (7.0,1.9);k={'turn':1} if turn else {};k|={'flip':1} if flip else {};w,h=(h,w) if turn else (w,h);mat_(z,'s2_%ssteps'%kind,x,y,w,h,a=a,**k,**({'raw':1} if kind=='small' else {}))
def z1():
    """현관과 신발장: 등 뒤에서 닫힌 철문, 어른의 모습이 비치는 유리문과 거울, 이름표 닳은 신발장 줄, 자정 일 분 전에 멈춘 벽시계"""
    z=Z(1);K=keepof(z,[(13.5,21.0,1.3)]);S=Slots(z,K);H=Slots(z)
    # 마당: 등 뒤의 교문과 담장, 벽돌 교사, 화단
    z.decal(D+'s2_yard.webp',6,35,15,45);z.decal(D+'s2_yard.webp',15,35,24,45,flip=1)
    obj(z,'s2_gate_n',15.5,42.72,pad=-.06);obj(z,'s2_fence0_n',10.68,42.72,pad=-.02);obj(z,'s2_fence0_n',7.86,42.72,pad=-.02);obj(z,'s2_fence1_n',19.88,42.72,pad=-.02);obj(z,'s2_fence0_n',22.26,42.72,pad=-.02);z.solid(6,42.9,24,46)
    wall_(H,z,'facade0',(9.46,35),'n',hang=0,gap=.02);z.hang('s2_facade2_n','n',7.0,0,face=35.12);wall_(H,z,'facade1',(22.5,35),'n',hang=0,gap=-.02);wall_(H,z,'facade1',(11,33.4),'w',hang=0)
    for y,k in((37.6,0),(40.3,1)): wall_(S,z,'hedge%d'%k,(6,y),'w')
    obj(z,'s2_hedge1_n',8.7,36.75,pad=-.06);obj(z,'s2_hedge0_n',22.4,36.75,pad=-.06);obj(z,'s2_yardlamp',20.6,39.8,pad=.0);light(z,20.4,40.2,3.8,.44,WARM)
    # 현관: 열린 유리문 두 짝 사이로 들어선다
    obj(z,'s2_glassdoor_n',12.55,33.9,pad=.0);obj(z,'s2_glassdoor_n',19.12,33.9,pad=.0);mat_(z,'s2_doormat',15.98,31.7,5.0,2.1);light(z,15.9,32.6,3.0,.30,TUBE);obj(z,'s2_umbrella',12.0,31.4,pad=.02)
    # 신발장: 북쪽 벽에 시계와 졸업생 거울, 서쪽 벽과 가운데에 신발장 줄
    for x,k in((4.7,0),(7.4,1),(27.8,0)): wall_(S,z,'shoeshelf%d'%k,(x,12),'n')
    wall_(S,z,'trophy',(10.6,12),'n');p=wall_(H,z,'clock1159',(14.2,12),'n',hang=1.15);light(z,p[0],p[1]+1.0,2.4,.24,BONE)
    p=wall_(H,z,'gradmirror',(17.6,12),'n',hang=.10);light(z,p[0]+.1,p[1]+1.2,2.4,.24,WARM);wall_(H,z,'notice',(20.6,12),'n',hang=.98);win(z,H,0,(24.2,12),'n')
    for y,k in((15.6,1),(18.3,0),(25.4,0)): wall_(S,z,'shoeshelf%d'%k,(3,y),'w')
    for x,y,k in((8.6,18.4,0),(11.2,18.4,1),(8.6,22.6,1),(11.2,22.6,0)): obj(z,'s2_shoeshelf%d_n'%k,x,y,pad=-.02)
    obj(z,'s2_mopbucket',23.6,24.4,pad=-.04)
    for x,y,t in((15.6,28.4,1),(17.6,23.6,1),(22.4,20.4,0),(29.4,20.8,0),(38.4,21.2,0),(46.0,21.4,0)): steps(z,x,y,t,flip=t)
    tube(z,14.9,18.6,3.6,.24);tube(z,23.6,19.0,3.4,.24)
    # 1층 복도
    wall_(S,z,'washsink',(39.0,16),'n');wall_(H,z,'hydrant',(41.9,16),'n',hang=.55);wall_(H,z,'classdoor0',(45.2,16),'n',hang=0);wall_(H,z,'sign11',(47.6,16),'n',hang=1.95);win(z,H,1,(50.6,16),'n');wall_(H,z,'classdoor1',(54.6,16),'n',hang=0)
    tube(z,44.4,20.0,3.4,.24);tube(z,55.0,20.4,3.2,.20)
    # 위층으로 가는 계단은 나가는 자리에만
    obj(z,'s2_stairup_n',60.98,4.62,pad=.0);light(z,62.6,6.6,3.0,.34,TUBE);win(z,H,0,(59,10.6),'w');wall_(H,z,'notice',(59,14.8),'w',hang=.98);wall_(H,z,'exitsign',(65.6,3),'n',hang=2.0)
    z.d['clue']='wood';z.edge(3.4,.40);z.d['dark']=0x07090b;return z
def z2():
    """순찰자가 도는 복도: 달빛 드는 창, 어질러진 네 교실, 벽을 시커멓게 메운 커다란 그림자"""
    z=Z(2);K=keepof(z,[(20.5,42.5,1.0),(50.5,42.5,1.0),(20.5,18.5,1.0),(50.5,18.5,1.0)]);S=Slots(z,K);H=Slots(z)
    obj(z,'s2_stairup_w',4.55,49.0,pad=.0);obj(z,'s2_stairup_n',63.9,4.55,pad=.0)
    # 그림자: 복도 끝에서 마주 보이는 벽
    p=wall_(H,z,'guardshade',(36.4,27),'n',hang=.02);light(z,p[0]-.2,p[1]+2.8,4.0,.20,COLD);p=wall_(H,z,'guardshade',(3,30.4),'w',hang=.02);light(z,p[0]+2.6,p[1],3.8,.18,COLD)
    # 창
    for k,x in enumerate((12.4,22.0,33.6,53.4)): win(z,H,k,(x,3),'n',a=0 if k==0 else .13,patch=.85+.15*(k==0))
    for k,x in enumerate((26.6,60.4)): win(z,H,k+1,(x,51),'n',a=0 if k else .13,patch=.85+.15*k)
    # 세로 복도: 소등 뒤라 등은 꺼졌고, 창으로 드는 달빛만 듬성듬성 길을 짚는다
    for k,x,y,l in((0,65,13.8,1),(1,65,23.0,0),(1,65,38.4,1),(0,3,12.4,0),(1,3,21.4,1),(0,3,40.8,1),(1,33,40.4,0)): win(z,H,k,(x,y),'w',a=.13*l,patch=1-.2*l)
    wall_(H,z,'notice',(65,43.6),'w',hang=.98);wall_(H,z,'notice',(3,16.8),'w',hang=.98)
    for x,y in((68.2,19.0),(68.2,45.6),(6.4,17.4),(6.4,43.6),(36.2,46.6)): off(z,x,y,b=True)
    # 복도 벽: 소화전·청소함·비상구 등·뒷문
    wall_(H,z,'hydrant',(27.4,3),'n',hang=.55);wall_(H,z,'hydrant',(56.4,27),'n',hang=.55);wall_(S,z,'broomcab',(11.2,27),'n');wall_(S,z,'broomcab',(44.0,51),'n')
    wall_(H,z,'classdoor0',(16.2,27),'n',hang=0);wall_(H,z,'classdoor1',(25.4,27),'n',hang=0);wall_(H,z,'classdoor0',(46.0,27),'n',hang=0);wall_(H,z,'classdoor1',(56.2,51),'n',hang=0)
    wall_(H,z,'exitsign',(10.8,51),'n',hang=2.0);wall_(H,z,'exitsign',(60.6,3),'n',hang=2.0);obj(z,'s2_mopbucket',12.8,28.7,pad=-.04)
    wall_(H,z,'sign11',(24.2,51),'n',hang=1.95);wall_(H,z,'sign12',(49,34.6),'w',hang=1.95);wall_(H,z,'sign21',(19,11.0),'w',hang=1.95);wall_(H,z,'sign22',(54.0,27),'n',hang=1.95)
    # 1-1: 칠판은 북쪽, 책상은 반듯하지만 두 자리가 비었다
    wall_(H,z,'board0',(20.5,37),'n',hang=.95);obj(z,'s2_podium_n',22.6,39.4,pad=-.04)
    for x,y,k in((15.4,41.0,0),(17.7,41.0,4),(24.0,41.2,1),(15.4,43.6,2),(17.7,43.6,3)): obj(z,'s2_desk%d_n'%k,x,y,pad=-.06)
    win(z,H,0,(13,42.0),'w',a=.22)
    # 1-2: 칠판은 서쪽, 숨느라 밀친 책상
    wall_(H,z,'board1',(43,42.2),'w',hang=.95);obj(z,'s2_podium_w',45.3,40.0,pad=-.04)
    for x,y,k in((47.4,41.4,1),(47.4,43.9,0),(54.0,39.6,2),(54.2,42.2,5),(51.6,44.4,3)): obj(z,'s2_desk%d_w'%k,x,y,pad=-.06)
    obj(z,'s2_deskfallb',49.3,39.4,pad=-.10);obj(z,'s2_chairfall',50.9,41.0,pad=-.08);mat_(z,'s2_papers',49.8,41.6,2.6,2.0);obj(z,'s2_schoolbag',52.0,42.0,pad=-.06)
    # 2-1: 줄이 잘 맞은 교실
    wall_(H,z,'board0',(13,18.4),'w',hang=.95);obj(z,'s2_podium_w',15.3,16.4,pad=-.04)
    for x,y,k in((17.6,17.4,5),(17.6,20.0,1),(23.6,15.6,0),(23.6,18.2,2),(23.6,20.4,4)): obj(z,'s2_desk%d_w'%k,x,y,pad=-.06)
    win(z,H,1,(25.6,13),'n',a=.26)
    # 2-2: 뒤집힌 책상
    wall_(H,z,'board1',(50.5,13),'n',hang=.95);obj(z,'s2_podium_n',48.2,15.4,pad=-.04)
    for x,y,k in((45.4,17.2,3),(47.8,18.2,0),(53.6,17.0,4),(45.2,20.0,1)): obj(z,'s2_desk%d_n'%k,x,y,pad=-.06)
    obj(z,'s2_deskfall',54.0,19.6,pad=-.10);obj(z,'s2_chairfallb',52.0,20.6,pad=-.08);mat_(z,'s2_papers',52.6,19.0,2.6,2.0);win(z,H,1,(43,18.0),'w',a=.22)
    for x,y,f in((14.0,54.0,0),(48.0,30.2,0),(30.0,6.4,0)): mat_(z,'s2_keepright',x,y,5.0,1.8,a=.62)
    light(z,51.8,41.6,3.4,.20,NIGHT)
    tube(z,5.6,53.7,3.2,.26);tube(z,67.6,8.2,3.2,.26,b=True)
    z.d['clue']='wood';z.edge(3.0,.40);z.d['dark']=0x06080c;return z
def z3():
    """서른 개의 책상: 칠판에 적힌 30, 사진 속의 서른한 명, 맨 뒷줄 구석에 자국으로만 남은 자리"""
    z=Z(3);K=keepof(z);S=Slots(z,K);H=Slots(z);n=0
    for j,y in enumerate((16.0,19.2,22.4,25.6,28.8)):
        for i,x in enumerate((15.6,19.6,23.6,27.6,31.6,35.6)): obj(z,'s2_desk%d_n'%((i*2+j*5+(i*j)%3)%6),x,y,pad=-.04);n+=1
    assert n==30
    p=wall_(H,z,'roll30',(25.5,9),'n',hang=.92);light(z,p[0]+.6,p[1]+1.7,3.4,.30,WARM);obj(z,'s2_podium_n',22.0,11.9,pad=-.04)
    p=wall_(H,z,'classphoto',(30.6,9),'n',hang=1.02);light(z,p[0],p[1]+1.0,2.6,.40,WARM)
    wall_(H,z,'craftbd',(17.6,9),'n',hang=.95);wall_(S,z,'tvcab',(20.6,9),'n',maxd=3);wall_(S,z,'cubby',(12.4,9),'n');wall_(H,z,'notice',(36.0,9),'n',hang=.98);wall_(S,z,'cubby',(38.6,9),'n')
    mat_(z,'s2_deskghost',11.9,28.6,3.0,2.6);light(z,11.9,28.6,2.2,.36,COLD)
    for k,y in enumerate((14.0,19.0,24.0)): win(z,H,k,(9,y),'w',patch=.95)
    tube(z,19.3,17.9,3.4,.20);tube(z,31.3,17.9,3.4,.20);tube(z,26.0,25.9,3.4,.18)
    # 앞 복도와 뒷문 복도
    for x,k in((8.4,0),(18.2,1),(33.0,0)): wall_(H,z,'classdoor%d'%k,(x,40),'n',hang=0)
    wall_(S,z,'shoeshelf0',(12.6,40),'n');wall_(S,z,'shoeshelf1',(38.0,40),'n');wall_(H,z,'sign12',(30.6,40),'n',hang=1.95);wall_(H,z,'classdoor1',(43,15.6),'w',hang=0);win(z,H,1,(47.0,3),'n')
    tube(z,10.4,44.0,3.2,.24);tube(z,25.2,43.6,3.2,.22);tube(z,47.0,15.6,3.2,.24,b=True)
    z.d['clue']='wood';z.edge(3.4,.38);z.d['dark']=0x080706;return z
def z4():
    """교무실: 마주 붙은 교사 책상들, 지우개로 해진 출석부, '정직' 액자, 문틈으로 밀려드는 분필 글씨"""
    z=Z(4);K=keepof(z,[(24,15,1.2)]);S=Slots(z,K);H=Slots(z);n=0
    def isle(cx,cy,N,k0):
        """등을 맞댄 책상 두 줄과 바깥쪽 의자"""
        for i in range(N):
            x=cx+(i-(N-1)/2)*1.47
            for s,(dy,f,cd) in enumerate(((-.38,'s',-.98),(.38,'n',.98))):
                obj(z,'s2_tdesk%d_%s'%((k0+i*2+s)%3,f),x,cy+dy,pad=-.02)
                if (i*3+s*5+k0*2+N)%4!=1: j=((i*37+s*53+k0*17)%9-4)*.04;obj(z,'s2_tchair_%s'%f,x+j,cy+dy+cd*.92,pad=-.06)
    isle(14.4,10.4,3,0);isle(31.0,10.4,3,1);isle(15.2,18.8,2,2)
    wall_(H,z,'planboard',(22.6,3),'n',hang=.92);light(z,22.6,4.8,3.0,.22,BONE);p=wall_(H,z,'motto',(18.6,3),'n',hang=1.35);light(z,p[0],p[1]+1.1,2.2,.22,WARM)
    for x,k in((8.0,0),(9.6,1),(11.2,0)): wall_(S,z,'filecab%d'%k,(x,3),'n')
    win(z,H,0,(27.4,3),'n');win(z,H,1,(32.2,3),'n');wall_(S,z,'filecab1',(37.0,3),'n');wall_(S,z,'copier',(6,9.0),'w');wall_(H,z,'keycab',(6,13.4),'w',hang=1.15);wall_(S,z,'filecab0',(6,16.0),'w')
    # 접대 자리: 서쪽 벽에 붙은 소파와 낮은 탁자
    wall_(S,z,'sofa',(6,20.4),'w');obj(z,'s2_teatable_w',8.75,20.5,pad=-.02);light(z,9.0,20.6,2.4,.32,WARM)
    tube(z,13.6,13.9,3.6,.24);tube(z,30.2,13.9,3.6,.24);tube(z,24.4,8.6,3.4,.18);tube(z,25.4,21.0,3.6,.22)
    # 기록 보관 칸: 두 벽을 메운 장부와, 갓등 아래 펼친 출석부
    for x,k in((46.9,0),(48.6,1),(50.4,0),(52.1,1)): wall_(S,z,'archshelf%d'%k,(x,6),'n',gap=.02)
    wall_(S,z,'archshelf1',(45,9.4),'w',gap=.04)
    obj(z,'s2_openroll_w',47.5,14.3,pad=-.02);light(z,47.7,14.2,2.4,.50,LAMP);obj(z,'s2_rollbox0',55.2,9.8,pad=-.02);obj(z,'s2_rollbox1',46.1,12.0,pad=-.02)
    # 앞 복도: 건너편 교실에서 번져 온 글씨
    wall_(H,z,'signstaff',(25.6,34),'n',hang=1.95);wall_(H,z,'chalkwall0',(22.8,34),'n',hang=.06);wall_(H,z,'chalkwall4',(37.2,34),'n',hang=.06);wall_(H,z,'chalkwall1',(40.0,34),'n',hang=.06);wall_(H,z,'chalkwall3',(20.5,34),'n',hang=.06)
    mat_(z,'s2_chalkfloor',30.6,30.8,6.0,3.4,a=.9,raw=1);mat_(z,'s2_chalkfloor2',31.4,37.6,6.0,5.0,a=.8,raw=1);mat_(z,'s2_chalkfloor',37.6,38.6,7.0,4.0,a=.55,raw=1);mat_(z,'s2_chalkfloor',30.4,24.4,6.0,3.4,a=.5,raw=1);tube(z,31.0,33.6,3.6,.26,BONE)
    wall_(H,z,'notice',(8.6,34),'n',hang=.98);wall_(H,z,'hydrant',(12.0,34),'n',hang=.55);wall_(S,z,'trophy',(16.0,34),'n');wall_(H,z,'classdoor1',(46.0,34),'n',hang=0);wall_(H,z,'exitsign',(54.8,34),'n',hang=2.0)
    tube(z,12.0,38.0,3.2,.24);tube(z,47.4,38.0,3.2,.24)
    z.d['clue']='wood';z.edge(3.4,.38);z.d['dark']=0x080705;return z
def z5():
    """분필이 번지는 복도: 칠판마다 같은 문장, 틀을 넘어 벽과 바닥으로. 나가는 쪽으로 갈수록 짙다"""
    z=Z(5);K=keepof(z,[(18,37.5,1.8),(42,37.5,1.8),(34.5,19.5,1.8)]);S=Slots(z,K);H=Slots(z);W=Slots(z)
    fb=lambda k,near,side: wall_(H,z,'fullboard%d'%k,near,side,hang=.92)
    cw=lambda k,near,side: wall_(H,z,'chalkwall%d'%k,near,side,hang=.06,gap=.02)
    # 아래 복도: 글씨가 아직 칠판 안에 있다
    for k,x in((0,6.4),(1,25.4),(0,31.6),(2,50.4)): fb(k,(x,45),'n')
    wall_(H,z,'classdoor0',(11.6,45),'n',hang=0);wall_(H,z,'classdoor1',(36.8,45),'n',hang=0)
    # 꺾인 복도: 칠판 크기와 사이가 고르지 않다. 나가는 쪽으로 갈수록 촘촘하고 크다
    bd=lambda n,near,side: wall_(H,z,n,near,side,hang=(.78 if 'big' in n else .92),gap=.03)
    for n,y in(('halfboard0',42.8),('fullboard1',35.4),('halfboard1',28.9),('fullboard3',23.7),('bigboard0',18.9)): bd(n,(54,y),'w')
    for k,y in((3,39.2),(2,32.2),(1,26.3)): cw(k,(54,y),'w')
    # 음악실 쪽 복도: 빈 벽이 없다
    for n,x in(('fullboard3',58.8),('halfboard1',52.7),('fullboard0',47.2),('bigboard1',41.8),('halfboard0',37.0),('bigboard0',32.6),('fullboard2',28.3),('bigboard1',24.0)): bd(n,(x,3),'n')
    for k,x in((0,55.7),(2,50.2),(4,44.7),(1,39.3)): cw(k,(x,3),'n')
    cw(3,(12,10.0),'w')
    # 바닥
    for n,x,y,w,h,a in(('',27.4,50.8,5.25,3.0,.42),('2',49.0,49.8,4.8,4.0,.52),('',58.0,41.6,5.6,3.2,.60),('2',59.4,32.0,5.4,4.5,.72),('',58.4,24.8,7.0,4.0,.82),('2',59.0,17.6,6.6,5.5,.88),('',57.4,8.4,8.05,4.6,.94),('2',48.4,8.8,7.0,5.83,.97),('',39.6,8.2,9.1,5.2,1),('2',30.6,8.5,8.1,6.75,1),('',22.6,8.6,9.6,5.5,1)): mat_(z,'s2_chalkfloor'+n,x,y,w,h,a=round(a*.82,2),raw=1)
    # 가루와 토막
    for k,x,y in((1,33.6,46.6),(0,55.4,33.5),(1,55.5,22.2),(0,44.5,4.5),(1,29.4,4.5),(0,20.6,4.6)): obj(z,'s2_chalkheap%d'%k,x,y,solid=False)
    for x,y in((56.6,24.2),(40.2,7.2)): mat_(z,'s2_chalkdust',x,y,5.0,3.8,a=.7,raw=1)
    obj(z,'s2_climbchair',56.0,36.4,pad=-.08);obj(z,'s2_climbchair',28.8,5.0,pad=-.08);wall_(S,z,'duster',(39.0,45),'n',maxd=3.4);obj(z,'s2_rollboard_w',57.4,12.4,pad=-.08);obj(z,'s2_rollboard_n',45.4,48.4,pad=-.08)
    # 빈 교실 셋: 책상이 벽 쪽으로 포개졌다
    for (x,y),k in(((14.2,32),0),((38.2,32),1),((28.6,14),1)): wall_(S,z,'deskstack%d'%k,(x,y),'n',maxd=3.0)
    wall_(S,z,'deskstack1',(12,38.4),'w',maxd=3);wall_(S,z,'deskstack0',(27,18.6),'w',maxd=3);wall_(S,z,'deskstack0',(36,40.0),'w',maxd=3.4)
    obj(z,'s2_deskfall',20.6,34.8,pad=-.10);obj(z,'s2_chairfallb',18.6,35.9,pad=-.08);obj(z,'s2_deskfallb',45.0,35.0,pad=-.10);obj(z,'s2_chairfall',43.2,34.4,pad=-.08);mat_(z,'s2_papers',45.8,36.6,2.6,2.0);fb(0,(19.6,32),'n');fb(2,(43.6,32),'n');obj(z,'s2_rollboard_n',39.4,17.4,pad=-.08)
    for x,y,b,a in((8.0,49.4,0,.26),(34.0,49.4,0,.24),(57.8,45.6,1,.22),(58.4,33.0,1,.22),(18.2,36.4,0,.20),(42.2,36.4,0,.20),(34.6,18.4,0,.20)): tube(z,x,y,3.3,a,b=bool(b))
    tube(z,58.4,19.2,3.3,.22,b=True);tube(z,51.0,7.4,3.4,.26);tube(z,35.0,7.6,3.4,.26);tube(z,18.6,7.2,3.4,.28);off(z,42.4,7.4)
    for x,y in((57.4,7.6),(42.0,8.0),(26.0,8.0)): light(z,x,y,4.2,.14,BONE)
    z.d['clue']='steel';z.edge(3.2,.38);z.d['dark']=0x060908;return z
def z6():
    """음악실: 저절로 울리는 피아노와 젖은 체육복, 흩어진 쪽지, 벽의 작곡가들. 복도 끝에는 바깥 걸쇠가 채워진 좁은 문"""
    z=Z(6);K=keepof(z);S=Slots(z,K);H=Slots(z)
    obj(z,'s2_grand_n',20.9,9.0,pad=-.04);obj(z,'s2_wetstool',20.9,10.75,pad=-.04);mat_(z,'s2_drip',21.0,11.1,2.6,2.0);light(z,20.6,9.6,3.0,.48,BONE);mat_(z,'s2_slips',18.2,10.6,3.6,2.8);mat_(z,'s2_rug',17.6,18.4,15.4,10.0,raw=1,a=.80)
    # 합창 단 두 토막과 벽의 초상 넷, 오선 칠판
    for x,k in((7.4,0),(10.3,1)): obj(z,'s2_riser%d_n'%k,x,7.45,pad=-.02)
    for k,x in enumerate((6.4,8.4,10.4,12.4)): wall_(H,z,'composer%d'%k,(x,6),'n',hang=1.72)
    light(z,9.4,9.0,3.6,.24,WARM);wall_(H,z,'staffbd',(25.4,6),'n',hang=.92);light(z,25.4,8.0,3.0,.18,BONE)
    # 세 벽의 악기
    wall_(S,z,'instshelf',(3,10.2),'w');wall_(S,z,'instshelf',(3,12.6),'w');wall_(S,z,'cellocase',(3,15.0),'w');wall_(S,z,'cellocase',(3,16.6),'w');obj(z,'s2_timpani',28.4,8.4,pad=-.06);obj(z,'s2_xylo_n',29.2,11.2,pad=-.04);win(z,H,1,(3,20.8),'w')
    # 지휘 자리를 둘러싼 두 겹 의자와 보면대
    import math
    for r,L in((4.9,(205,232,259,281,308,335)),(7.6,(207,224,241,258,282,299,316,333))):
        for i,a in enumerate(L):
            t=math.radians(a);x=17.6+r*math.cos(t);y=13.6-r*math.sin(t)*.88;f='e' if a<215 else 'w' if a>325 else 'n'
            obj(z,'s2_mchair%d_%s'%(i%3==1,f),x,y,pad=-.02)
            if (i+int(r))%5: dx,dy={'n':(0,-.92),'e':(.92,0),'w':(-.92,0)}[f];obj(z,'s2_mstand%d_%s'%((i+int(r))%2,f),x+dx,y+dy,pad=-.02)
    # 복도: 떨어뜨린 책가방, 복도 끝의 좁은 문
    wall_(H,z,'signmusic',(34.4,13),'n',hang=1.95);wall_(H,z,'classdoor1',(37.4,13),'n',hang=0);win(z,H,0,(42.4,13),'n');wall_(S,z,'trophy',(46.6,13),'n');wall_(H,z,'notice',(50.4,13),'n',hang=.98);obj(z,'s2_schoolbag',44.6,16.8,pad=-.06);mat_(z,'s2_papers',46.0,17.6,2.6,2.0)
    tube(z,17.6,13.9,4.6,.24,WARM);tube(z,27.6,19.6,4.2,.22,WARM);tube(z,38.0,17.0,3.2,.24);tube(z,50.6,17.2,3.2,.20)
    p=wall_(H,z,'latchdoor',(56,9.6),'w',hang=0);light(z,p[0]+1.4,p[1]+.1,2.8,.42,RED);win(z,H,1,(59.4,3),'n');wall_(H,z,'exitsign',(63.6,3),'n',hang=2.0);light(z,62.0,6.0,2.8,.24,TUBE)
    z.d['clue']='wood';z.edge(3.4,.40);z.d['dark']=0x090605;return z
def z7():
    """불 꺼진 교실과 보건실: 얼굴 없는 서른 명, 접힌 수건이 놓인 의자, 막힌 벽 앞에서 시작되는 어른의 발자국"""
    z=Z(7);K=keepof(z,[(31.6,31,1.0)]);S=Slots(z,K);H=Slots(z);n=0
    for j,y in enumerate((21.4,24.7,28.0,31.3,34.6)):
        for i,x in enumerate((6.6,10.7,14.8,18.9,23.0,27.1)): q=(i*7+j*5)%9;obj(z,'s2_faceless%d_n'%((i*2+j*3+(i*j)%2)%6),x+(q%3-1)*.10,y+(q//3-1)*.10,pad=-.08);n+=1
    assert n==30
    for x,y in((8.7,22.2),(21.0,25.6),(12.9,32.0),(25.0,29.0)): mat_(z,'s2_chairscrape',x,y,5.0,3.4,a=.8)
    wall_(H,z,'craftbd',(9.6,18),'n',hang=.95);wall_(S,z,'cubby',(14.4,18),'n');wall_(S,z,'cubby',(17.2,18),'n');wall_(H,z,'board1',(24.2,18),'n',hang=.95);win(z,H,0,(3,24.0),'w',a=.26);win(z,H,1,(3,31.2),'w',a=.26)
    light(z,15.0,27.0,5.0,.16,NIGHT);light(z,24.6,33.0,4.4,.14,NIGHT)
    # 보건실: 유일하게 따뜻한 방
    wall_(S,z,'sickbed0',(49.6,3),'n',maxd=3);wall_(S,z,'curtain',(51.9,3),'n',maxd=3);wall_(S,z,'sickbed1',(54.6,3),'n',maxd=3);obj(z,'s2_towelchair_n',56.6,5.4,pad=-.02);light(z,56.7,5.7,2.6,.44,WARM)
    wall_(H,z,'eyechart',(59.4,3),'n',hang=1.0);wall_(S,z,'heightscale',(61.2,3),'n',maxd=3);wall_(S,z,'medcab',(45,6.4),'w');wall_(S,z,'nursedesk',(45,10.4),'w');light(z,47.0,10.6,2.8,.26,WARM);win(z,H,1,(45,14.2),'w')
    tube(z,53.6,9.6,3.4,.26,WARM)
    # 꺼져 가는 복도, 작은 발자국과 큰 발자국
    for x in(36.4,43.0,49.6): off(z,x,29.6)
    tube(z,62.4,29.6,3.6,.28);light(z,40.0,30.6,4.0,.12,NIGHT)
    wall_(H,z,'classdoor1',(36.6,26),'n',hang=0);wall_(H,z,'hydrant',(40.0,26),'n',hang=.55);wall_(H,z,'classdoor0',(44.0,26),'n',hang=0);wall_(H,z,'signsick',(50.2,26),'n',hang=1.95);wall_(H,z,'notice',(62.4,26),'n',hang=.98)
    for x in(37.0,43.4,49.8,56.2,62.6): steps(z,x,31.4)
    for y in(36.6,43.0): steps(z,67.2,y,1)
    p=wall_(H,z,'blindwall',(69.4,26),'n',hang=0);light(z,p[0]+.1,p[1]+1.9,3.0,.28,COLD)
    for y in(30.5,38.0,45.4): steps(z,69.5,y,1,kind='big',a=.95)
    win(z,H,0,(65,38.6),'w');wall_(H,z,'classdoor1',(65,45.0),'w',hang=0);wall_(H,z,'signarch',(65,47.4),'w',hang=1.95);light(z,68.8,47.4,2.8,.26,TUBE)
    z.d['clue']='steel';z.edge(3.4,.42);z.d['dark']=0x050608;return z
def z8():
    """자료실과 방송실: 켜진 방송 등 아래 펼쳐진 자백, 자정에 닿은 시계, 방마다 매달린 스피커, 먼지 쌓인 책상 아래 한 짝뿐인 실내화"""
    z=Z(8);K=keepof(z,[(17.25,17.25,6.2)]);S=Slots(z,K);H=Slots(z);cx=cy=17.25
    mat_(z,'s2_confession',cx,cy,13,13,raw=1,a=.92);light(z,cx,cy,6.0,.34,BONE)
    wall_(H,z,'studioglass',(17.2,3),'n',hang=.92);p=wall_(H,z,'onair',(21.0,3),'n',hang=1.75);light(z,p[0],p[1]+1.4,3.0,.46,AIR);wall_(S,z,'console',(17.2,3),'n');light(z,17.2,5.8,3.2,.32,WARM)
    p=wall_(H,z,'clock1200',(12.6,3),'n',hang=1.55);light(z,p[0],p[1]+1.1,2.4,.28,BONE)
    for x,k in((5.2,0),(6.9,1),(8.6,0)): wall_(S,z,'amprack%d'%k,(x,3),'n')
    for x in(24.2,26.2): wall_(S,z,'tapeshelf',(x,3),'n')
    obj(z,'s2_micstand',20.6,6.0,pad=-.02);wall_(H,z,'hornspk',(29.4,3),'n',hang=1.75);wall_(H,z,'hornspk',(3,12.4),'w',hang=1.75);wall_(H,z,'hornspk',(3,22.4),'w',hang=1.75)
    wall_(S,z,'tapeshelf',(3,7.2),'w');wall_(S,z,'tapeshelf',(3,9.2),'w');wall_(S,z,'amprack1',(3,15.0),'w');wall_(S,z,'amprack0',(3,17.0),'w');wall_(S,z,'monspk',(3,19.6),'w');wall_(H,z,'signair',(10.4,3),'n',hang=1.95)
    for x,y,f in((5.4,26.4,'w'),(28.0,6.2,'n')): obj(z,'s2_monspkc_%s'%f,x,y,pad=-.02)
    # 내려가는 길: 벽마다 스피커
    wall_(H,z,'hornspk',(36.8,23),'n',hang=1.75);wall_(H,z,'hornspk',(35,37.0),'w',hang=1.75);win(z,H,0,(35,43.2),'w');wall_(H,z,'notice',(34.0,23),'n',hang=.98,maxd=3.4);wall_(H,z,'classdoor1',(35,33.4),'w',hang=0)
    tubehi(z,38.8,34.2,3.2,.24);tubehi(z,46.6,51.0,3.2,.24)
    wall_(H,z,'hornspk',(45.4,47),'n',hang=1.75);wall_(H,z,'signarch',(48.0,47),'n',hang=1.95);wall_(H,z,'archopen',(50.6,47),'n',hang=0);light(z,50.6,49.0,2.6,.32,COLD)
    # 자료실
    for x,k in((55.4,0),(57.4,1),(61.4,2),(63.4,0),(65.4,1)): wall_(S,z,'refshelf%d'%k,(x,39),'n',maxd=3)
    wall_(S,z,'maprack',(54,41.8),'w',maxd=3);wall_(S,z,'refshelf2',(54,44.6),'w',maxd=3);wall_(H,z,'hornspk',(59.4,39),'n',hang=1.75)
    obj(z,'s2_dustdesk_n',61.0,45.2,pad=-.02);z.put('s2_oneshoe',60.7,46.3);light(z,60.8,46.2,2.4,.50,WARM);obj(z,'s2_projector_w',64.6,48.4,pad=-.04);light(z,58.0,42.6,2.8,.24,COLD);tubehi(z,60.6,52.0,3.2,.24)
    z.d['clue']='wood';z.edge(3.6,.40);z.d['dark']=0x080605;return z
TONE={1:(77,(.99,1.0,1.01),(222,226,226)),2:(74,(.88,1.0,1.14),(198,212,230)),3:(76,(1.12,1.0,.84),(232,218,192)),4:(78,(1.10,1.02,.84),(232,222,196)),5:(74,(.90,1.06,1.0),(200,220,212)),6:(72,(1.22,.98,.76),(236,206,172)),7:(66,(.88,.98,1.14),(184,198,220)),8:(74,(1.08,.98,.92),(228,212,202))}
EXTRA={}
FIX={1:('gate','fence','glassdoor','yardlamp','stairup'),2:('stairup','podium'),3:('s2_desk','podium'),4:('tdesk','tchair','openroll'),5:('chalkheap',),6:('grand','wetstool','riser','mchair','mstand'),7:('faceless','towelchair'),8:('dustdesk','oneshoe','console')}
def zones(tab):
    import setkit as K
    for k,(L,h,w) in TONE.items(): i='sz115-S02-%d'%k;LOOK[i]=K.tint(NAME[k],L,h,w)
    return [(lambda z:relax(z,keepof(z,EXTRA.get(i,())),FIX[i]))(globals()['z%d'%i]()) for i in range(8,0,-1)]
