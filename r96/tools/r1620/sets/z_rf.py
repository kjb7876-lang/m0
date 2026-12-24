# R-06 선생님의 빈 얼굴 · 종이 아이들의 통로 · 그림을 그리지 않을 권리
from setkit import *
PACK=[(r'rf_(scale|hang_|trap|blue|black|sdesk|shoe|cane)','rfset1'),(r'rf_(paper|part|type|tablepic)','rfset2'),(r'rf_','rfset3')]
CAP={1:0x4a3f33,2:0x47474a,3:0x55524c};LOOK={'sz115-RF-1':'emptyclass','sz115-RF-2':'paperhall','sz115-RF-3':'quietstudio'}
def Z(n,**k): return Zone('sz115-RF-%d'%n,look='sz115-RF-%d'%n,cap={'color':CAP[n],'plain':1},**k)
D='assets/r1620/decal/';COLD='#9fb4d8';WARM='#ffc07a'
def kid(z,k,x,y,flip=False): z.put('rf_paperkid%d'%k,x,y,flip=flip);z.solid(x-.28,y-.28,x+.28,y+.28)
def lamp(z,x,y,r=2.8,a=.20): z.lamp('rf_hang_lamp',x,y,r);z.glow(x+.1,y+.2,r*1.05,r*.86,WARM,a)
def z1():
    """선생님의 빈 얼굴: 천장에서 풀려 내려온 설계도와 낚싯바늘 아래, 저울과 방석 깔린 작은 의자. 책상들은 비어 있다"""
    z=Z(1);cx=cy=17.25
    z.hang('rf_blackboard_n','n',17.5,.98,face=3.12);z.hang('rf_blueprint_n','n',12.5,.62,face=4.12);z.hang('rf_blueprint_n','n',22.5,.62,face=4.12);z.hang('rf_blueprint_w','w',17.5,.62,face=3.12)
    obj(z,'rf_scale_c',8.9,8.9)
    obj(z,'rf_trapchair',11.9,22.4);z.glow(12.0,22.7,2.2,1.8,'#ffd09a',.30);z.lamp(None,12.0,22.7,2.2)
    for k,x,y in(('a',25.8,15.4),('b',15.6,28.2),('a',24.7,21.4),('a',21.6,26.6),('a',26.2,18.5),('b',18.7,28.2)): obj(z,'rf_sdesk_'+k,x,y)      # 모두 칠판을 향해 앉는 쪽
    for a,x,y in(('shoe',7.6,14.8),('photo',15.2,7.6),('hook',12.0,6.9),('hook',5.9,20.0),('hook',25.4,10.2),('hook',36.6,31.8)): z.put('rf_hang_'+a,x,y)
    for x,y in((20.6,7.4),(8.5,24.6)): z.put('rf_hang_hook',x,y,up=26).put('rf_hang_hook',x+.75,y+.12)      # 높낮이가 다른 쌍바늘
    z.hang('rf_canerack_n','n',34.4,.60,face=27.12)
    for x,y in((13.9,13.0),(23.6,13.4),(13.4,25.8),(36.8,28.9),(45.8,38.4)): lamp(z,x,y)
    # 앞방: 신발장 — 한 칸만 비었고, 그 실내화는 교실의 바늘에 걸려 있다
    S=Slots(z,[(56.25,56.25,2.2)]);S.wall('rf_shoerack',(48,51.6),'w',gap=.3);S.wall('rf_paperstack0',(48,54.6),'w',gap=.4);lamp(z,52.0,50.4)
    z.glow(17.4,6.2,7.4,3.0,'#8fb0e0',.20).glow(6.0,17.4,3.0,6.0,'#8fb0e0',.18).glow(9.4,9.8,3.4,3.0,'#e8cf9c',.16);z.lamp(None,17.4,6.4,3.2,(.66,.80,1.0)).lamp(None,6.2,17.4,3.0,(.66,.80,1.0)).lamp(None,9.4,10.2,2.4)
    z.edge(5.5,.60);z.d['dark']=0x060403;z.d['clue']='wood';return z
def z2():
    """종이 아이들의 통로: 이름 끝 칸이 빈 종이 아이들이 벽을 따라 늘어서고, 가벽 뒤에 아무도 벌받지 않는 식탁 그림 하나"""
    z=Z(2);S=Slots(z,[(6.31,25.06,2.4),(94.44,25.06,2.4),(16.81,11.28,1.5),(34.85,40.04,1.5)]);H=Slots(z)
    # 통로 북쪽 벽: 손 맞잡은 종이 줄과 원고 더미가 번갈아
    for x in(28,46,66,84): p=H.wall('rf_paperchain',(x,20),'n',hang=1.05,maxd=6);z.glow(p[0],p[1]+1.3,2.6,1.6,'#d8d2c0',.10)
    for k,x in enumerate((9.5,36,74,92)): S.wall('rf_paperstack%d'%(k%2),(x,20),'n',maxd=5,gap=.3)
    for k,x,y in((0,31.2,22.6),(3,32.7,22.2),(1,34.0,22.9),(2,61.6,22.7),(5,63.3,22.2),(4,78.4,22.6),(0,79.8,22.2),(3,81.1,22.9)): kid(z,k,x,y)
    for x,y in((22,25.0),(40,25.0),(58,25.0),(74,25.0),(88,25.0),(9.5,24.0)): lamp(z,x,y,3.0,.17)
    z.decal(D+'strips.webp',29.8,23.2,35.2,26.8).decal(D+'strips2.webp',60.0,23.4,66.4,26.4).decal(D+'types.webp',48.0,22.4,53.0,25.8).decal(D+'strips3.webp',78.4,22.8,82.0,27.4)
    # 서북 방: 단서 앞에 줄지어 선 아이들
    for k,x,y in((1,10.2,9.6),(4,12.0,8.9),(0,13.9,8.5),(2,16.6,8.3),(5,19.2,8.6),(3,21.3,9.2)): kid(z,k,x,y)
    H.wall('rf_paperchain',(16,6),'n',hang=1.05,maxd=6);S.wall('rf_typecase',(7,11.4),'w',maxd=5,gap=.3);z.decal(D+'types.webp',9.4,11.0,14.4,14.4).decal(D+'strips3.webp',16.6,9.4,20.2,14.0);lamp(z,19.4,13.8)
    # 남서 방: 가벽 뒤의 식탁 그림
    obj(z,'rf_partition_n',38.7,36.2);obj(z,'rf_tablepic',39.0,38.4);z.glow(39.0,39.1,2.4,1.9,'#ffd29a',.28);z.lamp(None,39.1,38.8,2.6);lamp(z,36.8,43.0,2.6,.12);S.wall('rf_paperstack1',(29,38),'w',maxd=6,gap=.5);z.decal(D+'strips2.webp',30.6,34.6,37.0,37.6)
    # 북동 방: 회초리 걸이 앞에서 차례를 기다리는 아이들
    H.wall('rf_canerack',(52.4,3),'n',hang=.60,maxd=4);H.wall('rf_canerack',(56.8,3),'n',hang=.60,maxd=4)
    for k,x,y in((4,51.2,6.6),(3,53.4,6.2),(5,55.6,6.4),(1,57.6,6.9)): kid(z,k,x,y)
    obj(z,'rf_partition_w',49.4,11.2);lamp(z,57.8,11.8);z.decal(D+'strips.webp',52.0,7.8,57.4,11.4)
    # 남동 방: 활자 장
    S.wall('rf_typecase',(69,34),'n',maxd=4,gap=.4);S.wall('rf_typecase',(66,39),'w',maxd=5,gap=.5);S.wall('rf_paperstack0',(66,36.2),'w',maxd=4,gap=.3);z.decal(D+'types2.webp',69.4,35.8,73.6,40.6).decal(D+'types.webp',75.6,37.6,80.6,41.0);lamp(z,72.2,41.2)
    z.edge(3.2,.55);z.d['dark']=0x050506;z.d['clue']='stone';return z
def z3():
    """그림을 그리지 않을 권리: 큰 도화지 앞에 손님의 빈 의자 하나. 천을 씌운 여섯 이젤이 둥글게 물러서 있다"""
    z=Z(3);S=Slots(z,[(6.75,6.75,2.2),(49.5,23.25,2.0),(50.14,21.06,1.4),(49.4,20.58,1.4),(19.16,14.98,1.5),(22.2,15.32,1.5)]);H=Slots(z)
    z.decal(D+'dropcloth.webp',16.6,5.2,25.6,10.6);obj(z,'rf_bigsheet_n',21.0,4.4);z.put('rf_hang_brush',21.15,6.6,up=46)
    obj(z,'rf_guestchair',21.0,9.4);z.glow(21.1,9.6,3.0,2.5,'#ffe2b0',.46)
    for k,x,y in((3,14.6,7.0),(4,12.0,10.0),(5,10.9,13.7),(2,27.6,7.0),(1,30.4,10.0),(0,31.8,13.7)): obj(z,'rf_easelcloth%d'%k,x,y)
    for x in(8.6,33.6): z.hang('rf_swindow_n','n',x,.72);z.decal(D+'winlight.webp',x-1.4,3.7,x+2.6,8.9);z.lamp(None,x+.5,6.2,2.6,(.70,.82,1.0))
    for y in(12.0,19.6): z.hang('rf_swindow_w','w',y,.72);z.glow(5.6,y+.3,2.6,2.2,'#a8bede',.18);z.lamp(None,5.8,y+.3,2.4,(.70,.82,1.0))
    S.wall('rf_paintshelf',(3,15.8),'w',maxd=3);S.wall('rf_canvasstack',(28.4,3),'n',maxd=4,gap=.3);S.wall('rf_canvasstack',(12.6,3),'n',maxd=3,gap=.3)
    obj(z,'rf_tablepic',17.4,10.6);obj(z,'rf_stool',24.6,10.4);lamp(z,20.8,16.6,3.2);lamp(z,33.6,19.6,2.8);lamp(z,9.6,19.4,2.6)
    # 이젤 뒤: 매듭 지은 물감 여섯 통
    S.wall('rf_canvasstack',(46.4,15),'n',maxd=4,gap=.4);S.wall('rf_paintshelf',(50.6,15),'n',maxd=4,gap=.4);obj(z,'rf_sixtubes',52.0,18.2);z.glow(52.0,18.8,2.2,1.8,WARM,.24);lamp(z,49.6,18.8,2.8)
    z.edge(4.4,.52);z.d['dark']=0x050607;z.d['clue']='wood';return z
def zones(tab):
    import setkit as K
    T={1:(74,(1.14,1.0,.82),(232,214,188)),2:(82,(.96,.98,1.08),(222,214,200)),3:(80,(1.02,1.0,.98),(214,222,232))}
    for k,(L,h,w) in T.items(): i='sz115-RF-%d'%k;LOOK[i]=K.tint(LOOK[i],L,h,w)
    return [z3(),z2(),z1()]
