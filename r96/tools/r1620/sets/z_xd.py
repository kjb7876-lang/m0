# 사몽 S-03(시합이 끝나지 않는 도장)·S-04(창 없는 탑)의 광장(B)·정화의 코어 길(D)·호위 길(G) 여섯 구역.
#  글이 따로 없는 싸움터라, 저마다 그 장의 본 장면에서 한 곳을 골라 '그 곳'으로 만든다
from z_xb import *
import z_xb as X
from z_xb import Slots,must,keepof
MOONW=col('#c8d6ea');STAGE=col('#fff4dc');LANT=col('#ffbe78');DOJO=col('#ffe0a0');CAB=col('#ffc684');RUSTL=col('#e8a070');SHAFT=col('#9cc0c4');LAND=col('#ffcf8c');DAWN=col('#ffe6c0');DAWNB=col('#cfe0f2')
PACK=[(r'xd_(post|waterjar|straw|yardgate)','reset135'),(r'xd_(entrygate|stand|stretcher|spot)','reset137'),(r'xd_(dojogate|ropepost|dobokbench|medlamp)','reset139'),(r'xd_maple','reset136'),(r'xd_(liftcab|stump)','reset140'),(r'xd_(sheave|cablecoil|slabfall)','reset141'),(r'xd_(winch|shaftdoor|counterweight|buffer|shaftlamp)','reset142'),(r'xd_(mail|parcel)','reset143'),(r'','reset144')]
NAME={'S-03-B':'xd_yard','S-03-D':'xd_corridor','S-03-G':'xd_raked','S-04-B':'xd_cuttower','S-04-D':'xd_shaft','S-04-G':'xd_mailhall'}
CAP={'S-03-B':0x2c2622,'S-03-D':0x22242a,'S-03-G':0x3a3026,'S-04-B':0x35353a,'S-04-D':0x1c2024,'S-04-G':0x4a4438}
LOOK={fid(k):f for k,f in NAME.items()}
def Z(k):
    i=fid(k);z=Zone(i,look=i,cap={'color':CAP[k],'plain':1});z.d['hide']=['r99:tree','r117:scene'];return z
def W_(S,z,a,near,side,**k): return must(S.wall('xd_'+a if not a.startswith(('s3_','s4_')) else a,near,side,**{'maxd':2.8,**k}),a,near)
Z2=math.sqrt(2)
def light(z,x,y,r=2.6,a=.28,c=MOONW):
    """등 둘레의 웅덩이: 등불 세기를 낮춰 바닥 결이 하얗게 뭉개지지 않게 한다"""
    z.lamp(None,x,y,min(8,r),tuple(round(v*.42,3) for v in LC[c]));z.glow(x,y,round(r*1.05,2),round(r*.82,2),c,round(a*.85,3))
def wide(z,x,y,r=7.6,a=.10,c=MOONW):
    """넓고 옅은 바닥 빛: 등불은 아주 약하게만 달아 한가운데가 하얗게 타지 않는다"""
    z.lamp(None,x,y,min(8,r),tuple(round(v*.30,3) for v in LC[c]));z.glow(x,y,round(r*1.05,2),round(r*.82,2),c,round(a*1.25,3))
def floodl(z,c,T,ds=(-9.5,9.5),r=7.6,a=.09,b=.075,cs=None):
    """길 전체에 고르게 깔리는 옅은 빛: 가운데 줄과 양옆. 한 점이 하얗게 타지 않게 넓고 약하게"""
    for i,t in enumerate(T):
        wide(z,t,t,r,a[i] if isinstance(a,(list,tuple)) else a,c)
        if i%2==0: [wide(z,*lane(t+2,d),r,b,cs or c) for d in ds]
def sbb():
    """도장 마당: 저마다 다르게 닳은 수련 기둥이 둥글게 서 있다. 한가운데 검은 고리는 뚝 끊겼고, 끊긴 자리만 희게 빛난다"""
    z=Z('S-03-B');K=keepof(z);S=Slots(z,K);H=Slots(z)
    mat_(z,'xd_footring',C,C,27,27,raw=1,a=.95);over(z,'xd_slash',C+.6,C+2.6,24,3.4,a=.80)
    obj(z,'xd_cutring',C,C-.2,pad=-.30);wide(z,C+.6,C+.6,7.6,.18,MOONW)
    # 바깥 고리 여덟, 안쪽 고리 넷: 발자국 원을 사이에 두고 엇갈려 선다
    P=((18,20.6,0),(72,20.6,3),(112,20.6,2),(150,20.6,0),(192,20.2,1),(230,20.4,2),(292,20.2,3),(334,20.6,1));Q=((92,13.6,1),(168,13.6,2),(252,13.8,0),(348,13.6,3))
    for a,r,k in P+Q: x,y=pol(a,r);obj(z,'xd_post%d'%k,x,y,pad=-.10)
    for a,r,k in P[::2]+Q: x,y=pol(a,r);wide(z,x+.5,y+.6,7.6,.12,MOONW)
    W_(S,z,'yardgate',(25.0,3),'n',maxd=3.4);W_(S,z,'s3_beltrack',(36.4,3),'n',maxd=3.4);W_(S,z,'yardgate',(3,34.8),'w',maxd=3.4);W_(S,z,'s3_beltrack',(3,26.4),'w',maxd=3.4)
    x,y=pol(204,21.2);obj(z,'xd_strawb',x,y,pad=-.06);x,y=pol(312,20.8);obj(z,'xd_straw',x,y,pad=-.06);x,y=pol(355,20.6);obj(z,'xd_waterjar',x,y,pad=-.06);x,y=pol(130,20.8);obj(z,'s3_dobokline0_w',x,y,pad=-.06)
    x,y=pol(168,20.6);obj(z,'xd_waterjar',x,y,pad=-.06);x,y=pol(92,21.0);obj(z,'xd_strawb',x,y,pad=-.06)
    obj(z,'xd_straw',57.4,54.4,pad=-.06);obj(z,'s3_weights',64.0,54.6,pad=-.06)
    light(z,26.4,6.6,5.8,.27,LANT);light(z,6.6,34.4,5.8,.27,LANT);x,y=pol(130,19.4);light(z,x+.6,y-.6,6.2,.26,LANT);light(z,61.6,56.4,5.6,.25,LANT);light(z,60.4,59.6,5.0,.22,MOONW)
    return end(z,.30,0x101216,3.6,'wood')
def sbd():
    """선수 입장 통로: 환한 문에서 검은 매트가 아래 링까지 내려간다. 관람석은 비었고, 매트에는 도복에서 번진 먹이 아래로 갈수록 짙다"""
    z=Z('S-03-D');K=keepof(z);S=Slots(z,K);H=Slots(z)
    mat_(z,'xd_blackmat_end',13,13,12.44,12.44,raw=1);dia(z,'xd_blackmat',21,45,8,12.44);over(z,'xd_ringmark',53.5,53.5,13,13)
    for t,d,a in((24.0,.6,.45),(35.0,-.9,.62),(45.0,.8,.80),(54.0,-1.6,.95)): over(z,'xd_inkbleed',*lane(t,d),7.4,7.4,a=a)
    # 위: 문과 조명
    W_(S,z,'entrygate',(9.2,3),'n');mat_(z,'xd_matfoot',10.4,8.6,9.0,8.0,raw=1);mat_(z,'xb_spill',9.9,6.9,5.4,6.6,raw=1,a=.18,color=0xeef2ff);light(z,9.8,6.2,4.6,.24,STAGE)
    obj(z,'xd_spot0',*lane(13.6,9.0),pad=-.06);obj(z,'xd_spot1',*lane(13.6,-9.0),pad=-.06);W_(S,z,'s3_motto',(3,9.8),'w') if 0 else None;W_(S,z,'s3_locker0',(17.6,3),'n');W_(S,z,'s3_changebench',(3,15.0),'w');W_(S,z,'s3_locker1',(3,18.6),'w');W_(S,z,'s3_watercool',(21.4,3),'n')
    # 가운데: 빈 관람석
    W_(S,z,'stand0',(30.9,11),'n',maxd=3.4);W_(S,z,'stand1',(11,30.9),'w',maxd=3.4);W_(S,z,'stand1',(42.0,22),'n',maxd=3.4);W_(S,z,'stand0',(22,42.0),'w',maxd=3.4);W_(S,z,'stand0',(46.0,26),'n',maxd=3.4);W_(S,z,'stand1',(26,46.0),'w',maxd=3.4)
    obj(z,'xd_spot0',*lane(31.4,10.2),pad=-.06);obj(z,'xd_spot1',*lane(38.0,-10.2),pad=-.06)
    # 아래: 링 곁, 들것과 치료 자리
    W_(S,z,'stand1',(57.0,37),'n',maxd=3.4);W_(S,z,'stand0',(37,57.0),'w',maxd=3.4);obj(z,'xd_stretcher',*lane(53.6,13.0),pad=-.08);obj(z,'xd_stretcherb',*lane(48.0,-11.6),pad=-.08);obj(z,'s3_medscreen0_n',*lane(56.4,14.6),pad=-.06);obj(z,'s3_medtray_w',*lane(52.0,-12.6),pad=-.06);obj(z,'s3_waitrow_n',*lane(60.2,11.4),pad=-.06);obj(z,'s3_medscreen1_w',*lane(58.0,-13.4),pad=-.06)
    obj(z,'s3_waitrow_w',*lane(27.0,-8.6),pad=-.06);obj(z,'s3_waitrow_n',*lane(40.4,8.8),pad=-.06);obj(z,'s3_foldchairs_n',*lane(24.4,11.4),pad=-.06);obj(z,'s3_foldchairs_w',*lane(43.0,-9.0),pad=-.06)
    floodl(z,STAGE,(15,24.5,34,43.5,53),ds=(),a=.10)
    for t in(19,30.5,42,53.5):          # 양옆은 한 곳에 몰지 않고 네 자리로 나눠 고르게
        for d in(-9.5,9.5): x,y=lane(t,d);z.lamp(None,x,y,7.6,tuple(round(v*.15,3) for v in LC[STAGE]));z.glow(x,y,7.98,6.23,STAGE,.05)
    for t,d in((49.6,9.6),(51.0,-10.4)): light(z,*lane(t,d),5.6,.12,CLINIC)
    return end(z,.30,0x0c0e12,3.2,'steel')
def sbg():
    """단풍 든 수련 길: 무너진 장막 뒤로 갈퀴 자국 난 자갈길이 나 있다. 흰 붕대 한 줄을 따라 오르면 불 켜진 도장 문"""
    z=Z('S-03-G');K=keepof(z);S=Slots(z,K);H=Slots(z)
    dia(z,'xd_slabs',12,60,8,11.43);[over(z,'xd_bandage',t+.0,t+.0,11.43,11.43) for t in(12,20,28,36,44,52)]
    T_=((0,'w',19.4,-12.2),(1,'n',25.4,12.0),(0,'n',34.0,12.4),(1,'w',31.8,-12.2),(0,'w',42.6,-12.2),(1,'n',45.2,12.2),(0,'n',56.2,12.0))
    for k,s,t,d in T_:
        x,y=lane(t,d);obj(z,'xd_maple%d_%s'%(k,s),x,y,pad=-.55);g=1 if d<0 else -1;mat_(z,'xd_leaves' if k==0 else 'xd_leaves1',x-.8*(d>0)+.6*(d<0),y+.8*(d>0)-.0,*((6.6,6.6) if k==0 else (6.6,4.7)),raw=1,a=.95)
    # 위: 도장 문
    W_(S,z,'dojogate',(9.4,3),'n');mat_(z,'xb_spill',10.1,7.1,6.0,7.0,raw=1,a=.36,color=0xffe2ae);light(z,10.0,6.2,5.0,.26,DOJO);obj(z,'xd_dobokbench0',15.0,4.9,pad=-.05);obj(z,'xd_ropepost1',5.0,14.4,pad=-.05);obj(z,'xd_medlamp1',5.0,9.6,pad=-.05);light(z,6.0,10.2,4.0,.22,LANT)
    # 가운데
    obj(z,'xd_ropepost0',*lane(29.6,7.8),pad=-.05);obj(z,'xd_medlamp0',*lane(37.6,9.8),pad=-.05);x,y=lane(37.6,9.0);light(z,x,y+.6,4.0,.22,LANT);obj(z,'xd_ropepost1',*lane(25.6,-7.8),pad=-.05);obj(z,'xd_dobokbench1',*lane(36.6,-7.8),pad=-.05)
    # 아래: 무너진 장막
    obj(z,'s3_fallencurtain0_n',*lane(55.4,-9.0),pad=-.16);obj(z,'xd_ropepost0',*lane(62.0,9.6),pad=-.05);obj(z,'xd_medlamp1',*lane(50.2,-10.6),pad=-.05);x,y=lane(50.2,-9.8);light(z,x+.6,y,4.0,.20,LANT);obj(z,'s3_tentpole_n',*lane(57.0,-13.4),pad=-.06);W_(S,z,'s3_under0',(64.8,45),'n',maxd=3.4)
    floodl(z,DOJO,(15,24.5,34,43.5,53,61),a=(.115,.10,.09,.08,.075,.075),b=.082,cs=LEAFY)
    return end(z,.26,0x12100d,3.0,'stone')
def scb():
    """잘린 탑의 바닥: 하나에서 열여섯까지 적힌 층수 판이 통째로 내려앉았다. 바늘은 16 에 멎었고, 한가운데 승강기 칸만 불이 켜져 있다"""
    z=Z('S-04-B');K=keepof(z);S=Slots(z,K);H=Slots(z)
    mat_(z,'xd_floordial',C,C,25,25,raw=1);obj(z,'xd_liftcab',C,C-.2,pad=-.18);light(z,C+1.0,C+1.4,5.4,.30,CAB)
    for a,r,k in((16,20.2,0),(66,20.6,1),(114,20.4,0),(156,20.2,2),(200,20.4,1),(236,20.6,0),(300,20.2,2),(338,20.6,1)): x,y=pol(a,r);obj(z,'xd_stump%d'%k,x,y,pad=-.10);mat_(z,'xd_debris',x+.4,y+.5,4.6,3.6,a=.85)
    x,y=pol(216,20.0);obj(z,'xd_sheave0',x,y,pad=-.08);x,y=pol(136,20.4);obj(z,'xd_sheave1',x,y,pad=-.08);x,y=pol(320,20.4);obj(z,'xd_slabfall0',x,y,pad=-.10);x,y=pol(178,20.6);obj(z,'xd_slabfall1',x,y,pad=-.10);x,y=pol(92,20.8);obj(z,'s4_house1_n',x,y,pad=-.10) if 0 else obj(z,'xd_cablecoil1',x,y,pad=-.06)
    for a,r,k in((250,18.0,0),(352,18.6,1),(148,17.8,1)): x,y=pol(a,r);obj(z,'xd_cablecoil%d'%k,x,y,pad=-.06)
    W_(S,z,'s4_crackedwall',(25.0,3),'n',maxd=3.4);W_(S,z,'s4_pipes',(36.6,3),'n',maxd=3.4);W_(S,z,'s4_crackedwall',(3,33.0),'w',gap=.2,maxd=3.4);W_(S,z,'s4_pipes',(3,27.6),'w',gap=.2,maxd=3.4)
    for a,r,s in((284,20.8,'n'),(30,20.4,'n'),(168,21.2,'w')): x,y=pol(a,r);obj(z,'s4_worklamp0_'+s,x,y,pad=-.05);light(z,x+.4,y+.8 if s=='n' else y,5.0,.22,CAB)
    obj(z,'xd_cablecoil0',57.6,54.6,pad=-.06);obj(z,'xd_stump1',64.2,54.4,pad=-.06)
    for a,r in((226,16.6),(318,16.4),(150,16.4),(60,17.0)): x,y=pol(a,r);wide(z,x,y,7.6,.13,STEELB)
    light(z,60.4,59.6,5.0,.22,CAB)
    return end(z,.30,0x101013,3.6,'steel')
def scd():
    """승강기 갱도: 권상기에서 풀린 굵은 줄이 안내 레일을 따라 바닥까지 내려간다. 발밑의 층 번호가 16 에서 2 로 줄어든다"""
    z=Z('S-04-D');K=keepof(z);S=Slots(z,K);H=Slots(z)
    dia(z,'xd_shaftrail',10,58,8,14.83)
    for t in(6.0,62.0): [over(z,'xd_ropeend%d'%j,*lane(t,d),3.31,3.31) for j,d in((0,-4.85),(1,4.85))]       # 줄과 레일의 위아래 끝은 볼트로 박은 고정판에 물린다
    for i,n in enumerate((16,14,12,10,8,6,4,2)): over(z,'xd_fnum%d'%n,12.6+6.4*i,12.6+6.4*i,6.4,6.4,a=.95)
    # 위: 권상기
    W_(S,z,'winch',(9.6,3),'n');light(z,10.0,6.4,5.4,.26,LAND);W_(S,z,'s4_pipes',(16.4,3),'n');W_(S,z,'s4_toolshelf',(3,10.4),'w');obj(z,'s4_reel',*lane(14.8,-9.6),pad=-.06);W_(H,z,'shaftlamp',(20.6,3),'n',hang=0);W_(H,z,'shaftlamp',(3,17.6),'w',hang=0)
    # 가운데: 층문과 균형추
    q=[('shaftdoor0',(31.0,11),'n'),('shaftdoor0',(11,31.0),'w'),('shaftdoor1',(46.0,26),'n'),('shaftdoor1',(26,46.0),'w'),('shaftdoor2',(61.0,41),'n'),('shaftdoor2',(41,61.0),'w')]
    for a,p,s in q:
        w=W_(H,z,a,p,s,hang=0);k=int(a[-1])
        if k<2: x,y=(w[0],w[1]+1.6) if s=='n' else (w[0]+1.6,w[1]);light(z,x,y,4.4,(.18,.28)[k],LAND)
    W_(S,z,'counterweight',(38.5,18),'n');W_(S,z,'counterweight',(22,42.0),'w');W_(H,z,'shaftlamp',(50.0,30),'n',hang=0);W_(H,z,'shaftlamp',(18,38.4),'w',hang=0);obj(z,'s4_cone0',*lane(38.4,9.4),pad=-.05);obj(z,'s4_cone1',*lane(34.0,-9.2),pad=-.05);W_(S,z,'s4_pipes',(30,50.0),'w')
    # 아래: 완충 용수철과 고인 물
    obj(z,'xd_buffer0',*lane(51.6,11.0),pad=-.06);obj(z,'xd_buffer1',*lane(51.0,-11.0),pad=-.06);obj(z,'xd_buffer1',*lane(60.4,10.6),pad=-.06);obj(z,'xd_buffer0',*lane(59.6,-11.0),pad=-.06);mat_(z,'lotpuddle',*lane(55.6,8.6),5,3.6,a=.85);mat_(z,'lotpuddle',*lane(55.0,-9.4),5,3.6,a=.85)
    W_(H,z,'shaftlamp',(56.8,37),'n',hang=0);W_(H,z,'shaftlamp',(37,56.8),'w',hang=0)
    for x,y in((21.0,5.2),(5.2,18.0),(57.2,39.2),(39.2,57.2)): light(z,x,y,4.4,.16,SHAFT)
    obj(z,'s4_worklamp1_n',*lane(27.0,9.2),pad=-.05);obj(z,'s4_worklamp1_w',*lane(42.6,-9.6),pad=-.05);obj(z,'s4_spooltable',*lane(26.0,-9.4),pad=-.06);obj(z,'s4_planks',*lane(45.0,10.0),pad=-.06);obj(z,'s4_nailbucket',*lane(28.6,10.6),pad=-.05);obj(z,'s4_drip0',*lane(48.0,-8.6),pad=-.05) if 0 else None
    x,y=lane(27.6,8.6);light(z,x,y,5,.20,LAND);x,y=lane(43.2,-8.8);light(z,x,y,5,.20,LAND)
    for t in(16,28,40,52): wide(z,t,t,7.6,.12,SHAFT)
    return end(z,.34,0x0b0e10,3.2,'steel')
def scg():
    """우편함 복도: 아래쪽 창은 벽돌로 막혔고 우편함은 닫혔다. 오를수록 널이 떨어지고 문짝이 열려, 끝에는 새벽이 든 현관"""
    z=Z('S-04-G');K=keepof(z);S=Slots(z,K);H=Slots(z)
    def patch(q,s,n,a=1):          # 창 밑에서 시작해 길 가운데까지 비스듬히 눕는 새벽빛
        if s=='n': z.decal(D+n+'.webp',q[0]-4.0,q[1]+.5,q[0]+2.4,q[1]+13.1,a=a,raw=1)
        else: z.decal(D+n+'.webp',q[0]+.5,q[1]-4.0,q[0]+13.1,q[1]+2.4,turn=1,a=a,raw=1)
    for t in(19,35,51): over(z,'xd_lettertrail',t,t,16+6.4/Z2+.2,16+6.4/Z2+.2)
    W_(H,z,'frontdoor',(9.4,3),'n',hang=0);mat_(z,'xb_spill',10.2,7.0,6.6,7.2,raw=1,a=.36,color=0xfff0d8);light(z,10.0,6.0,5.2,.26,DAWN)
    for k,p,s in((2,(31.0,11),'n'),(2,(11,31.0),'w'),(2,(3,19.6),'w'),(1,(46.0,26),'n'),(1,(26,46.0),'w'),(0,(57.0,37),'n'),(0,(37,57.0),'w')):
        q=W_(H,z,'wind%d'%k,p,s,hang=0)
        if k: patch(q,s,'xd_dawnslit' if k==1 else 'xd_dawnpatchb',(0,.8,1)[k]);x,y=(q[0]+.5,q[1]+3.2) if s=='n' else (q[0]+3.2,q[1]+.5);light(z,x,y,4.6,(0,.12,.15)[k],DAWN if k==2 else DAWNB)
    for k,p,s in((2,(18.8,3),'n'),(2,(3,13.0),'w'),(1,(38.4,18),'n'),(1,(22,42.0),'w'),(0,(61.0,41),'n'),(0,(41,61.0),'w')): W_(S,z,'mail%d'%k,p,s,maxd=3.6,gap=.02)
    obj(z,'s4_scooter',*lane(17.0,8.6),pad=-.06);obj(z,'s4_umbstand',14.2,4.5,pad=-.05);obj(z,'xd_parcel1',4.8,8.2,pad=-.05);obj(z,'s4_homeshoes',6.0,5.0,pad=-.05)
    obj(z,'xd_parcel0',*lane(35.0,10.0),pad=-.05);obj(z,'s4_raincoat',*lane(28.4,-11.6),pad=-.05);obj(z,'s4_deadplant',*lane(33.8,-10.8),pad=-.05);obj(z,'s4_bag',*lane(43.4,10.0),pad=-.05)
    obj(z,'s4_deadplant',*lane(51.0,10.4),pad=-.05);obj(z,'s4_twochairs_w',*lane(52.6,-10.6),pad=-.05);obj(z,'s4_lostshoe',*lane(56.4,8.0),pad=-.05);obj(z,'s4_trash',*lane(60.0,-10.8),pad=-.05);obj(z,'s4_umbstand',*lane(60.6,11.4),pad=-.05)
    for t,d in((40.4,-8.8),(57.0,-7.2)): mat_(z,'xd_letters',*lane(t,d),5.2,3.74,a=.95)
    for t,a in((16,.135),(27,.11),(38,.09),(49,.076),(59,.07)): wide(z,t,t,7.6,a,DAWN if t<30 else DAWNB if t<55 else PALE)
    for t,d in((21,9.4),(21,-9.4),(41,9.4),(41,-9.4)): wide(z,*lane(t,d),7,.08,DAWN if t<30 else DAWNB)
    return end(z,.26,0x14120f,3.0,'steel')
TONE={'S-03-B':(83,(.98,1.0,1.04),(222,226,234)),'S-03-D':(83,(.95,1.0,1.08),(216,220,232)),'S-03-G':(83,(1.04,1.0,.94),(240,230,214)),'S-04-B':(83,(1.0,1.0,1.0),(228,226,224)),'S-04-D':(84,(.92,1.02,1.06),(206,216,220)),'S-04-G':(83,(1.04,1.0,.94),(244,236,220))}
EXTRA={}
FIX={'S-03-B':('cutring','yardgate','post'),'S-03-D':('entrygate','stand'),'S-03-G':('dojogate','maple'),'S-04-B':('liftcab',),'S-04-D':('winch','shaftdoor'),'S-04-G':('frontdoor','xd_wind')}
F={'S-03-B':sbb,'S-03-D':sbd,'S-03-G':sbg,'S-04-B':scb,'S-04-D':scd,'S-04-G':scg}
def zones(tab):
    import setkit as K,os
    for k,(L,h,w) in TONE.items(): LOOK[fid(k)]=K.tint(NAME[k],L,h,w)
    o=[];want=os.environ.get('ONLYZ');want=want and want.split(',')
    for k,f in F.items():
        if want and k not in want: continue
        try: z=f()
        except AssertionError as e: print('자리 없음',k,e);raise
        o.append(relax(z,keepof(z,EXTRA.get(k,())),FIX[k],tie=.10,bur=.02))
    return o
