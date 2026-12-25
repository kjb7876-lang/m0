# R1636 사몽역행 R-01·R-03·R-04 의 광장·길 아홉 곳: 전차대 광장 · 도화지 길 · 온실 길 / 무너진 관람석 · 판결문 서고 · 푸른 물감의 골목 / 원고지 광장 · 검은 공방 길 · 옛집 마당 길
import os,re,json
from setkit import *
from z_s06 import Slots,must,keepof
from relax import relax
D='assets/r1620/decal/';C=30.5
PACK=[(r'xa_(turnhut|semaphore|ptlever|yestersign|tieheap|tipdrum|paperroll|paintcart)','reset105'),(r'xa_(upsidepic|giantbrush|picspot|footsheet|ghdoor|sunbox|bloombed|whitechair|potbench|wcan|fallpane)','reset106'),
 (r'xa_(bigchand|giltchair|opbox|waxlump|crystal)','reset107'),(r'xa_(papercascade|stamppress|doccart|docbundle|shelfladder|clerkdesk)','reset108'),(r'xa_(cubehouse|bentlamp|bluepail|twinscreen|paperwit)','reset109'),
 (r'xa_(fountainpen|inkwell|crumple|pagecurl|typeblock|blotter)','reset110'),(r'xa_(furnace|roadslab|gearwall|bellows|ladle|anvil|slagheap)','reset111'),(r'xa_|r[a-g]_','reset112')]
NAME={'sz162-RA-B':'turntable','sz162-RA-D':'paperroad','sz173-RA-G':'springglass','sz162-RC-B':'fallenbox','sz162-RC-D':'verdictfiles','sz173-RC-G':'bluefacets','sz162-RD-B':'genkoplaza','sz162-RD-D':'blackforge','sz173-RD-G':'oldhomeyard'}
LOOK=dict(NAME)
CAP={'sz162-RA-B':0x33403e,'sz162-RA-D':0x6a665c,'sz173-RA-G':0x55594a,'sz162-RC-B':0x3e1c1e,'sz162-RC-D':0x2c2a20,'sz173-RC-G':0x1c2a4a,'sz162-RD-B':0x4c4234,'sz162-RD-D':0x241d1a,'sz173-RD-G':0x54442e}
def Z(n,edge=(3.0,.30),dark=0x070608,clue='wood',**k):
    z=Zone(n,look=n,cap={'color':CAP[n],'plain':1},**k);z.d['hide']=['r99:tree','r117:scene'];z.d['dark']=dark;z.d['clue']=clue;z.edge(*edge);return z
def light(z,x,y,r=3.0,a=.28,c='#ffe6c4',wash=.75):
    """바닥 재질을 밝히는 빛 + 그 자리의 빛 웅덩이"""
    v=[int(c[i:i+2],16)/255 for i in(1,3,5)];m=max(v)/wash;z.lamp(None,x,y,min(8,r*1.25),[round(q/m,2) for q in v]);z.glow(x,y,round(r,2),round(r*.80,2),c,a)
def wash(z,x,y,r=4.0,c='#ffe6c4'): v=[int(c[i:i+2],16)/255 for i in(1,3,5)];m=max(v);z.lamp(None,x,y,min(8,r),[round(q/m,2) for q in v])   # 벽 쪽 어둠만 걷는 빛(웅덩이 없음)
def mat_(q,name,cx,cy,w,h,**k): q.decal(D+name+'.webp',cx-w/2,cy-h/2,cx+w/2,cy+h/2,**k)
P=lambda u,v:(u+v/2,u-v/2)                                      # 길: u = 내려온 거리, v = 오른쪽(+)·왼쪽(-)으로 벗어난 칸
NW={17:(27,7),21:(31,11),25:(35,15),28:(38.5,18),32:(42,22),36:(46,26),40:(50,30),43:(53.5,33),47:(57,37),51:(61,41),55:(65,45)}   # 길의 뒷벽 토막 가운데(북쪽 벽: x, 벽선 y). 서쪽 벽은 x·y 를 바꾼 것
def nwall(S,z,a,u,side='n',**k):
    x,y=NW[u];near=(x,y) if side=='n' else (y,x);k={'maxd':2.6,**k};return must(S.wall('xa_'+a if not re.match(r'r[a-g]_|g_|s\d_',a) else a,near,side,**k),a,u,side)
def wall_(S,z,a,near,side,**k): return must(S.wall(a,near,side,**{'maxd':2.6,**k}),a,near)
def flip(z,art,x,y,solid=True,pad=-.06):
    """북쪽 벽용 그림을 좌우로 뒤집어 서쪽을 등지게 세운다"""
    a,b,c,d,_=meta(art);z.put(art,x,y,flip=True)
    if solid: z.solid(x+c-pad,y+a-pad,x+d+pad,y+b+pad)
    return z
def at(z,art,u,v,**k): x,y=P(u,v);obj(z,art,x,y,**{'pad':-.06,**k});return x,y
def diag(z,name,u,v,step=12,n=1,**k):
    """대각선 띠 그림: (1.5,1.5)이 P(u,v)에 오게 이어 붙인다"""
    L=step+3
    for i in range(n): x,y=P(u+i*step,v);z.decal(D+name+'.webp',x-1.5,y-1.5,x-1.5+L,y-1.5+L,**{'raw':1,**k})
# ---- R-01 어제의 승강장 --------------------------------------------------------------------------------------
TEAL='#8fe0d2';SIG='#ff6e58';PALE='#e9efe6'
def rail(z,side,a,b):
    """전차대에서 끝까지 뻗는 선로. 마지막 토막은 침목 간격에 맞춰 겹친다"""
    if len(side)==1:
        q=8/11;n=round((b-a)/q);s=1 if side in 'ES' else -1;o=[8*i for i in range(int((b-a)//8))]+([n*q-8] if (b-a)%8>.4 else [])
        for t in o:
            lo=C+s*(a+t);hi=lo+s*8;lo,hi=min(lo,hi),max(lo,hi)
            z.decal(D+'xa_track.webp',*((lo,C-1.3,hi,C+1.3) if side in 'EW' else (C-1.3,lo,C+1.3,hi)),raw=1,**({'turn':1} if side in 'NS' else {}))
    else:
        q=10/19;n=round((b-a)/q);o=[10*i for i in range(int((b-a)//10))]+([n*q-10] if (b-a)%10>.3 else [])
        for t in o:
            sx,sy={'NW':(-1,-1),'NE':(1,-1),'SW':(-1,1),'SE':(1,1)}[side];x0,y0=C+sx*(a+t),C+sy*(a+t);x1,y1=x0+sx*10,y0+sy*10;z.decal(D+('xa_trackdiag' if sx==sy else 'xa_trackanti')+'.webp',min(x0,x1)-1.5,min(y0,y1)-1.5,max(x0,x1)+1.5,max(y0,y1)+1.5,raw=1)
def ra_b():
    """전차대 광장: 어제로 가는 여섯 세계의 문으로 선로가 부챗살처럼 뻗고, 한가운데 전차대는 아무 열차도 싣지 않은 채 돌다 멈췄다"""
    z=Z('sz162-RA-B',(3.4,.34),0x050808,'steel')
    for s,a,b in(('W',7.2,24.9),('E',7.2,20.4),('N',7.2,23.2),('S',7.2,19.6)): rail(z,s,a,b)
    for s,a,b in(('NW',5.0,17.8),('NE',5.0,17.6),('SW',5.0,17.6),('SE',5.0,19.0)): rail(z,s,a,b)
    z.decal(D+'xa_turntable.webp',C-7.5,C-7.5,C+7.5,C+7.5,raw=1,z=2)
    obj(z,'ra_door2_n',12.3,11.9);obj(z,'ra_door4_n',49.0,12.2);flip(z,'ra_door0_n',4.7,C+.05);flip(z,'ra_door5_n',12.3,49.0);flip(z,'ra_door1_n',51.3,C+.05);obj(z,'ra_door3_n',30.55,50.7)
    for x,y in((12.6,13.2),(49.2,13.0),(6.1,30.5),(13.2,49.0),(52.4,30.6),(30.6,51.9)): light(z,x,y,2.7,.26,TEAL,.8)
    obj(z,'xa_turnhut',34.2,22.9,pad=-.06);light(z,34.1,25.0,2.6,.26,'#ffd9a0')
    for k,x,y in((0,22.3,27.0),(1,27.0,38.8),(0,38.9,34.1),(1,13.8,35.2),(0,44.6,19.6)): obj(z,'xa_ptlever%d'%k,x,y)
    for k,x,y,c in((0,25.6,19.2,SIG),(1,42.0,26.2,TEAL),(1,14.2,24.0,TEAL),(0,37.0,13.2,SIG)): obj(z,'xa_semaphore%d'%k,x,y,pad=-.20);light(z,x+.3,y+1.1,2.5,.24,c,.62)
    obj(z,'xa_tieheap',21.4,46.0);obj(z,'xa_tieheap',23.4,10.6);obj(z,'xa_yestersign_n',35.4,6.2);obj(z,'xa_yestersign_w',6.6,37.6)
    light(z,C,C+.4,6.4,.24,'#9fe8dc');light(z,45.2,45.2,3.4,.16,TEAL)
    for x,y in((18,18),(43,18),(18,43),(43,43),(30.5,12),(12,30.5)): wash(z,x,y,8,'#cfe0dc')
    obj(z,'ra_bench_n',58.6,53.1);obj(z,'xa_ptlever1',54.4,54.6)
    return z
def ra_d():
    """도화지 길: 쓰러진 드럼에서 쏟아진 청록 물감이 크레용 그림들 위를 흘러 코어까지 간다. 벽의 그림은 모두 거꾸로 걸렸다"""
    z=Z('sz162-RA-D',(2.6,.25),0x0d0c0b,'wood');S=Slots(z,keepof(z));H=Slots(z);W_='#fff0d0'
    for i in range(1,4): x,y=P(13.2+12*i,0);z.decal(D+'xa_tealstream%d.webp'%(i%2),x-1.5,y-1.5,x+13.5,y+13.5,raw=1,z=1)
    z.decal(D+'xa_tealbend.webp',10.6,4.2,27.4,27.4,raw=1,z=1);obj(z,'xa_tipdrum',17.0,5.0,pad=-.20)
    for k,u,v in((0,17.6,-9.2),(1,30,9.8),(2,41,-9.4),(3,50.5,10.0)): mat_(z,'xa_sketch%d'%k,*P(u,v),9.5,9.5,raw=1)
    pics=((17,'n',0),(25,'n',1),(32,'n',3),(40,'n',2),(47,'n',0),(17,'w',3),(25,'w',2),(32,'w',0),(40,'w',1),(51,'w',3))
    for u,s,k in pics: nwall(H,z,'upsidepic%d'%k,u,s,hang=1.05)
    for u,s in((25,'n'),(40,'n'),(17,'w'),(32,'w'),(51,'w')):
        x,y=NW[u];x,y=(x+.5,y+2.7) if s=='n' else (y+2.7,x+.5);obj(z,'xa_picspot_'+s,x,y,pad=-.20);light(z,*((x-.4,y-1.4) if s=='n' else (x-1.4,y-.4)),3.0,.24,W_,.62)
    nwall(S,z,'footsheet',36,'n');nwall(S,z,'footsheet',28,'w');nwall(S,z,'paintcart',21,'w');at(z,'xa_paintcart_n',23,13.6);mat_(z,'paintspots',*P(22.6,11.0),4.4,3.6)
    flip(z,'ra_gianteasel_n' if 0 else 'ra_blankcanvas_n',*P(35,-15.6)[::1]) if 0 else at(z,'ra_gianteasel_w',35.4,-14.6)
    at(z,'xa_giantbrush',46.6,-12.4,solid=False);mat_(z,'paintspots',*P(48.6,-10.8),4.6,3.8,turn=1);at(z,'xa_paperroll1',43.6,13.4);at(z,'xa_paperroll0',40.6,15.4);at(z,'xa_paperroll0',56.4,-13.4)
    for u in(12,22,32,42,52): [wash(z,*P(u,v),8,'#efe6d2') for v in((-9,9) if u>12 else (0,))]
    for u in(22,38,54): x,y=P(u,0);light(z,x,y,6.0,.08,'#e4f2ea',.35)
    light(z,16.2,6.8,3.4,.20,W_,.6);light(z,*P(35.4,-12.6),3.4,.20,W_,.6);return z
def ra_g():
    """온실 길: 눈 덮인 아래쪽에서 시든 화분을 지나, 해바라기가 피는 위쪽 온실 문으로 오른다"""
    z=Z('sz173-RA-G',(2.8,.26),0x0a0b07,'wood');S=Slots(z,keepof(z));SUN='#ffd98a';SNOW='#dfe8f0'
    obj(z,'xa_ghdoor_n',13.7,4.5);light(z,13.4,6.6,4.8,.40,'#ffd070');z.decal(D+'xa_sunpatch.webp',10.2,5.6,16.4,12.8,raw=1)
    for u,s,k in((17,'n',0),(21,'w',0),(28,'n',0),(32,'w',0),(43,'w',1),(47,'n',1),(55,'n',1)): nwall(S,z,'sunbox%d'%k,u,s)
    for x,y in(P(18,12),P(22,-13)): light(z,x,y,3.8,.20,SUN,.6)
    for u,v,t in((19,2.4,0),(28,-2.6,0),(37,2.4,0)): x,y=P(u,v);z.decal(D+'xa_sunpatch.webp',x-3,y-3.5,x+3,y+3.5,raw=1)
    for u,v,q in((19.5,10.5,''),(16.5,-10.5,''),(31.5,11,''),(36,-10.5,''),(43.4,11.5,'snow'),(50.6,-11.5,'snow')): mat_(z,'xa_soilbed'+q,*P(u,v),*((7.6,2.7) if v>0 else (2.7,7.6)),raw=1,**({'turn':1} if v<0 else {}))
    x,y=at(z,'xa_bloombed_n',25,13.0);light(z,x,y+1.2,3.4,.22,SUN,.7);x,y=at(z,'xa_bloombed_w',29.5,-12.6);light(z,x+1.0,y,3.4,.22,SUN,.7);x,y=at(z,'xa_bloombed_n',38.5,12.4);light(z,x,y+1.2,3.0,.16,SNOW,.5)
    x,y=at(z,'xa_whitechair_w',24.4,-11.6);light(z,x+.5,y+.3,2.6,.26,'#ffe2a0',.6)
    nwall(S,z,'potbench',36,'w');at(z,'xa_wcan',35.4,-15.4);nwall(S,z,'potbench',32,'n');at(z,'xa_wcan',12.6,-11.6)
    at(z,'xa_fallpane',45,-12.6,solid=False);at(z,'xa_fallpane',50.5,13.6,solid=False)
    for n,u,v,w,h in(('snowbank',46,-16.5,7,5),('snowdrift',50,9,9,6),('snowdune',43.5,15.5,7.5,5),('snowridge',55,-9,8,5.5),('snowdrift',58,12,8,6)): mat_(z,n,*P(u,v),w,h,raw=1)
    for u,v in((49.5,-15.5),(44.6,16.4),(56.4,16.0)): at(z,'ra_wintertree',u,v)
    for u,v in((44,-12),(49,13),(56,-11)): light(z,*P(u,v),4.0,.12,SNOW,.45)
    for u in(20,34): light(z,*P(u,0),6.0,.09,SUN,.40)
    return z
# ---- R-03 관람석 · 판결 · 푸른 물감 ----------------------------------------------------------------------------
def rc_b():
    """무너진 관람석: 천장의 샹들리에가 떨어져 바닥을 깨뜨렸다. 심사위원 열여섯의 금박 의자만 나뒹굴고 특별석은 비었다"""
    z=Z('sz162-RC-B',(3.6,.38),0x0a0405,'wood');S=Slots(z,keepof(z));AM='#ffc67e';RO='#ff9a80'
    mat_(z,'xa_impact',C,C,14.5,14.5,raw=1,z=1);obj(z,'xa_bigchand',C,C,pad=-1.0);light(z,C+.2,C+1.0,6.2,.44,AM)
    for a,x,y,r in((0,24.4,26.6,1),(1,36.2,24.0,1),(2,37.6,35.4,1),(3,26.6,37.4,1),(0,20.2,33.4,1),(1,32.6,14.0,0),(2,16.6,19.6,0),(3,41.8,18.6,0),(1,47.8,28.2,0),(0,42.6,43.4,0),(3,29.4,46.2,0),(2,17.6,43.2,0),(2,12.0,31.2,0),(3,13.4,17.6,0),(0,25.6,12.4,0),(1,38.4,11.4,0)): obj(z,'xa_giltchair%d'%a,x,y,pad=-.10)
    for s,q in(('n',25.6),('n',35.4),('w',25.6),('w',35.4)): p=wall_(S,z,'xa_opbox_'[:-1],((q,3) if s=='n' else (3,q)),s,maxd=4);light(z,*((p[0],p[1]+2.2) if s=='n' else (p[0]+2.2,p[1])),3.0,.24,RO)
    for k,x,y in((0,27.6,33.4),(1,34.0,28.0),(0,21.4,12.6),(1,11.2,40.0)): obj(z,'xa_waxlump%d'%k,x,y,pad=-.12)
    for k,x,y in((0,34.4,33.2),(1,27.2,27.4),(1,42.6,34.4),(0,20.6,27.2)): z.put('xa_crystal0',x,y,**({'flip':True} if k else {}))
    for x,y in((16.4,19.8),(41.6,18.8),(29.6,46.0),(42.4,43.2)): light(z,x,y+.6,2.8,.20,AM)
    light(z,60.0,59.0,3.6,.20,AM);obj(z,'xa_waxlump0',56.0,54.6,pad=-.12)
    for x,y in((18,18),(43,18),(18,43),(43,43),(30.5,10),(10,30.5)): wash(z,x,y,8,'#ffd8c0')
    return z
def rc_d():
    """판결문 서고: 위에서는 서랍마다 판결문이 폭포로 쏟아지고, 가운데 도장 기계가 이름을 읽지도 않고 붉게 찍고, 아래 서기 책상엔 초록 등만 켜져 있다"""
    z=Z('sz162-RC-D',(2.8,.32),0x06070a,'steel');S=Slots(z,keepof(z));GR='#9ce89a';RE='#ff5a40';BO='#efe2bc'
    for u,s,k in((17,'n',0),(21,'w',1),(25,'n',1),(32,'w',0),(36,'n',0)): p=nwall(S,z,'papercascade%d'%k,u,s)
    wall_(S,z,'xa_papercascade0_w'[:-2],(3,17),'w',maxd=4);nwall(S,z,'shelfladder',21,'n');nwall(S,z,'shelfladder',17,'w')
    for u,v,k in((19,12.4,0),(14.6,-9.6,1),(25.6,-13,1),(38,14,1),(33,-13.6,0),(52,13.0,0),(46,-13,1)): mat_(z,'xa_sheets%d'%k,*P(u,v),6.0,5.0,raw=1,**({'turn':1} if v<0 else {}))
    x,y=at(z,'xa_stamppress_n',31,13.0);light(z,x,y+1.6,3.4,.36,RE,.8);light(z,*P(31,8),3.0,.12,RE,.4)
    for u,v,s in((34.6,12.0,'n'),(28.6,-12.0,'w'),(38.6,-12.6,'w')): at(z,'xa_doccart_'+s,u,v)
    for u,v,s in((46.4,12.6,'n'),(52.6,14.0,'n'),(48,-12.6,'w'),(54.4,-13.4,'w')): x,y=at(z,'xa_clerkdesk_'+s,u,v);light(z,*((x-.2,y+1.0) if s=='n' else (x+1.0,y-.2)),3.2,.28,GR,.75)
    for u,v,k in((14.4,12.8,0),(12.6,-12.6,1),(24.2,-14.4,0),(28,12.0,1),(41,14.4,0),(43.6,-15.6,1),(57.4,14.8,1),(50.6,-16.4,0)): at(z,'xa_docbundle%d'%k,u,v)
    for u,v,k in((17.5,1.5,2),(27,-2.4,3),(37,1.6,2),(46.6,-1.8,3)): mat_(z,'xa_sheets%d'%k,*P(u,v),11,11,raw=1)      # 폭포에서 넘친 판결문이 길 한가운데로 떠내려간다
    for u in(22,38,53): light(z,*P(u,0),6.0,.08,BO,.40)
    for u in(12,24,36,48): [wash(z,*P(u,v),7,BO) for v in(-11,11)]
    light(z,15.4,6.6,3.8,.07,BO,.5);return z
def rc_g():
    """푸른 물감의 골목: 앞모습과 옆모습이 한 벽에 붙은 집들 사이로, 증인은 저마다 선 자리의 말만 한다"""
    z=Z('sz173-RC-G',(2.8,.30),0x040612,'stone');S=Slots(z,keepof(z));BL='#8fb4ff';IC='#bcd6ff';AM='#ffcf80'
    for u,s,k in((17,'n',0),(25,'n',1),(36,'n',2),(47,'n',0),(21,'w',2),(32,'w',1),(43,'w',0),(51,'w',2)): nwall(S,z,'cubehouse%d'%k,u,s)
    for u,v,k in((20.4,11.4,0),(23.6,-12.2,1),(31,12.4,1),(37.6,-12.4,0),(43,12.2,0),(50,-12,1)): x,y=at(z,'xa_bentlamp%d'%k,u,v,pad=-.20);light(z,x+.2,y+.7,3.0,.26,'#a4c2ff',.5)
    for u,v,k in((11,1,0),(22.5,-3,1),(33,4,0),(43.5,-2.5,1),(54,1.5,0),(17.5,8.2,1),(28,-8.6,0),(38.5,8.6,1),(49,-8.6,0),(16.5,-8,0),(27.5,8.6,0),(38,-8.6,1),(48.5,8.4,0)): mat_(z,'xa_facetwash%d'%k,*P(u,v),*((20,20) if abs(v)<5 else (16,16)),raw=1,**({'turn':1} if u in(33,54,17.5,49,27.5) else {}))      # 흑백으로 가라앉는 바닥 위에 푸른 칠이 면마다 번져 있다
    mat_(z,'xa_cubeface',*P(35,0),13,13,raw=1)      # 길바닥에 그려진 커다란 얼굴: 앞모습과 옆모습이 한 얼굴 안에서 어긋난다
    for u,v,k in((28.4,-9.6,0),(37.6,10.4,1),(26.8,10.6,2)): at(z,'xa_paperwit%d'%k,u,v)
    at(z,'xa_twinscreen_n',14.0,14.4);at(z,'xa_twinscreen_w',16.4,-14.0)
    for u,v,k in((46.6,13.4,0),(51.6,15.0,1),(48.4,-14.6,0),(54.4,-13.4,1),(56.4,13.0,0)): at(z,'xa_bluepail%d'%k,u,v)
    for u,v,w in((48.6,11.4,6.0),(52.0,-11.4,5.4),(19,-3.0,5.0)): mat_(z,'xa_bluesplash',*P(u,v),w,w,raw=1)
    for u in(12,24,36,48): [wash(z,*P(u,v),7,IC) for v in(-11,11)]
    light(z,*P(46,-11),2.8,.24,BL);light(z,*P(15,11.6),3.0,.24,BL,.5);light(z,*P(24,15.4),2.6,.26,AM)
    for u in(20,35,50): light(z,*P(u,0),6.0,.07,BL,.34)
    return z
# ---- R-04 원고지 · 공방 · 옛집 ---------------------------------------------------------------------------------
def rd_b():
    """원고지 광장: 만년필이 한복판에 박혀 먹물이 터졌다. 줄 그어 지운 문장들 사이에 마지막 빈칸 하나가 비어 있다"""
    z=Z('sz162-RD-B',(3.4,.28),0x0b0806,'wood');LAMP='#ffe2b0';CO='#c9d4f0'
    for x,y,k,t in((21.2,21.6,0,0),(40.4,20.8,1,1),(20.6,40.4,1,1),(40.0,40.2,0,0)): mat_(z,'xa_genkosheet%d'%k,x,y,17,17,raw=1,**({'turn':1} if t else {}))      # 원고지 넉 장이 바닥을 덮었다
    mat_(z,'xa_inkburst',C,C,15,15,raw=1,z=1);obj(z,'xa_fountainpen',C,C,pad=-.40);light(z,C,C+.8,5.6,.26,CO)
    mat_(z,'xa_lastbox',41.6,41.6,6.4,6.4,raw=1,z=1);light(z,41.6,41.6,4.4,.34,'#fff0d0')
    for x,y,t in((16.0,22.6,0),(24.2,44.6,0),(43.6,20.4,1),(18.6,33.8,1)): mat_(z,'xa_strikeline',x,y,*((2.6,12) if t else (12,2.6)),raw=1,z=1,**({'turn':1} if t else {}))
    for k,x,y in((0,22.2,15.0),(1,24.4,14.2),(2,13.0,27.2),(1,11.6,25.2),(0,39.2,14.0),(2,37.4,12.4),(2,22.4,24.2),(1,46.4,33.0)): obj(z,'xa_crumple%d'%k,x,y,pad=-.10)
    for k,x,y in((0,34.4,5.9),(1,37.0,25.2),(0,8.4,20.6),(1,14.8,39.8)): obj(z,'xa_inkwell%d'%k,x,y,pad=-.12)
    for k,x,y in((0,14.0,15.4),(1,44.4,13.6),(0,17.6,47.0),(1,33.0,49.4),(1,8.6,33.4)): obj(z,'xa_pagecurl%d'%k,x,y,pad=-.10)
    for k,x,y in((0,25.0,5.8),(1,18.4,9.2),(2,28.2,7.8),(0,6.2,28.6),(2,7.0,40.4),(1,40.2,8.0)): obj(z,'xa_typeblock%d'%k,x,y,pad=-.06)
    obj(z,'xa_blotter',10.8,44.4,pad=-.08);obj(z,'xa_blotter',44.0,45.6,pad=-.08) if 0 else None
    for x,y in((23.0,16.4),(12.6,27.6),(39.6,15.2),(17.6,46.6),(10,38.6),(34.4,8.2)): light(z,x,y,3.4,.11,LAMP,.6)
    light(z,60,59,3.8,.20,LAMP);obj(z,'xa_crumple0',56.2,54.8,pad=-.10);obj(z,'xa_typeblock2',60.4,53.6,pad=-.06);return z
def channel(z,Q,joints=1,plates=()):
    """쇳물 홈: 꺾은선 Q 를 따라 놓고 꺾이는 자리마다 쇠 받이통. 밟지 못하게 막는다"""
    for (ax,ay),(bx,by) in zip(Q,Q[1:]):
        n=max(1,round((abs(ax-bx)+abs(ay-by))/6))
        for i in range(n):
            x0,x1,y0,y1=ax+(bx-ax)*i/n,ax+(bx-ax)*(i+1)/n,ay+(by-ay)*i/n,ay+(by-ay)*(i+1)/n
            z.decal(D+'xa_moltenseg.webp',*((x0-1,min(y0,y1),x0+1,max(y0,y1)) if ax==bx else (min(x0,x1),y0-1,max(x0,x1),y0+1)),raw=1,z=1,**({} if ax==bx else {'turn':1}))
        v=ax==bx;c=ax if v else ay;lo,hi=(min(ay,by),max(ay,by)) if v else (min(ax,bx),max(ax,bx));cut=sorted((q[1] if v else q[0]) for q in plates if abs((q[0] if v else q[1])-c)<.1 and lo<(q[1] if v else q[0])<hi);e=[lo-.95,*[w for q in cut for w in(q-1.2,q+1.2)],hi+.95]
        for p,q in zip(e[::2],e[1::2]): z.solid(*((c-.95,p,c+.95,q) if v else (p,c-.95,q,c+.95)))
    for x,y in plates: mat_(z,'xa_coverplate',x,y,2.7,2.7,raw=1,z=3)
    for x,y in Q[1:-1] if joints else Q[-1:]: mat_(z,'xa_moltenjoint',x,y,2.7,2.7,raw=1,z=2)
def rd_d():
    """검은 공방 길: 길바닥이 깨어져 화로 입으로 쏟아진다. 쇳물 홈이 길을 따라 코어 쪽으로 흐른다"""
    z=Z('sz162-RD-D',(3.0,.36),0x080302,'rock');S=Slots(z,keepof(z));FI='#ff8420';EM='#ff6414'
    F=[nwall(S,z,'furnace%d'%(u==32),u,'n') for u in(21,32,47)]
    for p in F: light(z,p[0],p[1]+2.0,3.4,.40,FI,.8)
    # 화로 셋의 입에서 흘러나온 쇳물이 칸을 따라 꺾이며 내려가 거푸집 모래판에 닿는다
    J=[(31,18.2),(36.5,18.2),(36.5,25.4),(42,25.4),(42,29.6),(47.5,29.6),(47.5,36.4),(53.5,36.4)];channel(z,[(F[0][0],F[0][1]+.9)]+[(F[0][0],18.2)]+J[1:]+[(53.5,43.7)],1,((33.9,18.2),(36.5,22.0),(44.8,29.6),(50.4,36.4),(53.5,40.0)));mat_(z,'xa_moltenjoint',53.5,43.7,2.7,2.7,raw=1,z=2);channel(z,[(F[1][0],F[1][1]+.9),(F[1][0],25.4)],0);channel(z,[(F[2][0],F[2][1]+.9),(F[2][0],43.2)],0)
    mat_(z,'xa_castbed',57.2,45.0,6.2,4.2,raw=1,z=3);z.solid(54.3,43.1,60.1,46.9)
    for u in(25,40): p=nwall(S,z,'furnace%d'%(u==40),u,'w');light(z,p[0]+2.0,p[1],3.4,.38,FI,.8)
    for u,v,k in((23,-12.6,0),(24,9.0,1),(38,-12.4,1),(37,8.8,0),(15.6,9.6,0),(50,-12.8,0)): at(z,'xa_roadslab%d'%k,u,v,solid=v<0)
    nwall(S,z,'gearwall',32,'w');nwall(S,z,'gearwall',51,'w');nwall(S,z,'gearwall',17,'w');nwall(S,z,'bellows',21,'w');at(z,'xa_bellows_n',49,16.6) if 0 else None
    at(z,'xa_ladle',12.8,13.2);at(z,'xa_anvil',32,-12.4);at(z,'xa_slagheap',57.0,14.4);at(z,'xa_slagheap',46.6,-16.4)
    for u,v,w in((24,-9.4,6),(40,-9.6,6.4),(53,8.6,6)): mat_(z,'embers',*P(u,v),w,w*.8)
    for u,v,w in((20,0,8),(34,-3,8.4),(47,3,7.6)): mat_(z,'scorch',*P(u,v),w,w*.86)
    for u,v,a in((22,11.4,.24),(34,11.4,.24),(46,11.4,.24)): light(z,*P(u,v),4.2,a,EM)
    light(z,*P(50,-12),3.0,.26,EM);light(z,*P(13,0),4.4,.18,EM);light(z,*P(30,-2),6.0,.06,FI,.5);light(z,*P(45,-2),6.0,.06,FI,.5);return z
def rd_g():
    """옛집 마당 길: 이야기꾼이 지운 유년. 개나리 핀 담을 지나 장독대와 빨랫줄, 봄바람 드는 창을 거쳐 열린 대문으로"""
    z=Z('sz173-RD-G',(2.8,.25),0x0c0805,'wood');S=Slots(z,keepof(z));H=Slots(z);SP='#ffdf9e';WA='#ffc878'
    obj(z,'xa_homegate_n',14.5,4.6);light(z,14.3,7.0,4.8,.26,'#ffb45e',.62)
    x,y=at(z,'xa_lowtable_n',23.0,-12.4);light(z,x+.2,y+.3,3.2,.46,WA)
    for u,s in((21,'n'),(28,'w'),(36,'n'),(47,'w')): p=nwall(H,z,'openwindow',u,s,hang=.95);g=(p[0],p[1]+3.2) if s=='n' else (p[0]+3.2,p[1]);mat_(z,'xa_sunwash',*g,8,8,raw=1);light(z,*g,2.8,.12,'#ffbe6e',.6)      # 창에서 새어 나온 불빛이 마당에 번진다
    for u,s in((40,'w'),(51,'n')): nwall(H,z,'walldraw',u,s,hang=.45)
    at(z,'xa_jars0_n',18.4,14.2);at(z,'xa_jars1_n',26.0,13.6);nwall(S,z,'jars0',17,'w') if 0 else None
    at(z,'xa_clothesline0_n',31,13.0);at(z,'xa_clothesline1_w',34,-13.0);at(z,'xa_yardtap_n',40.4,13.0);at(z,'xa_tricycle',47,11.6)
    for u,v,k in((44.6,16.4,0),(55.4,15.2,1),(44,-16.4,1),(51.4,-15.6,0),(18.6,-15.4,1),(12.4,-12.8,0)): at(z,'xa_forsythia%d'%k,u,v)
    for u,v in((13,2),(24,-3),(35,3),(46,-2),(56,2)): mat_(z,'xa_sunwash',*P(u,v),18,18,raw=1)
    mat_(z,'xa_hopscotch',*P(42,-9.4),3.4,8.4,raw=1)
    for u,v,t in((50,-10,0),(52,8,1),(38,3,0),(24,4,1),(16,-3,0)): mat_(z,'xa_petals',*P(u,v),*((6,11) if t else (11,6)),raw=1,**({'turn':1} if t else {}))
    for u in(19,33,47): light(z,*P(u,0),6.0,.10,SP,.42)
    light(z,*P(47,12),2.8,.24,SP);light(z,*P(41,13),2.6,.20,SP);return z
TONE={'sz162-RA-B':(83,(.94,1.02,1.02),(232,240,238)),'sz162-RA-D':(176,(1.02,1.0,.94),(244,240,230)),'sz173-RA-G':(79,(1.06,1.02,.88),(248,244,226)),'sz162-RC-B':(66,(1.10,.95,.93),(240,220,214)),'sz162-RC-D':(66,(1.0,1.02,.92),(232,234,218)),'sz173-RC-G':(80,(.56,.80,1.50),(186,206,255)),'sz162-RD-B':(83,(1.06,1.0,.88),(246,236,218)),'sz162-RD-D':(64,(1.12,.96,.86),(246,220,204)),'sz173-RD-G':(104,(1.12,1.01,.80),(250,238,212))}
MAKE={'sz162-RA-B':ra_b,'sz162-RA-D':ra_d,'sz173-RA-G':ra_g,'sz162-RC-B':rc_b,'sz162-RC-D':rc_d,'sz173-RC-G':rc_g,'sz162-RD-B':rd_b,'sz162-RD-D':rd_d,'sz173-RD-G':rd_g}
EXTRA_LOOK={'sz162-RA-D':{'bright':'하얀 도화지 길: 길바닥의 크레용 그림이 보여야 한다'},'sz173-RD-G':{'bright':'봄볕 드는 옛집 마당(야외)'},'sz162-RC-B':{'check':4}}
FIX={'sz162-RA-B':('ra_door','turnhut'),'sz162-RA-D':('tipdrum','picspot','giantbrush'),'sz173-RA-G':('ghdoor','fallpane'),'sz162-RC-B':('bigchand','opbox','crystal'),'sz162-RC-D':('papercascade','stamppress'),'sz173-RC-G':('cubehouse',),'sz162-RD-B':('fountainpen',),'sz162-RD-D':('furnace','roadslab'),'sz173-RD-G':('homegate','lowtable')}
def zones(tab):
    import setkit as K
    for i,(L,h,w) in TONE.items(): LOOK[i]=(*K.tint(NAME[i],L,h,w),*([EXTRA_LOOK[i]] if i in EXTRA_LOOK else []))
    r=[]
    for i in MAKE:
        if os.environ.get('ZX') and not re.search(os.environ['ZX'],i): continue
        z=MAKE[i]();r.append(relax(z,keepof(z),FIX[i]))
    return r
