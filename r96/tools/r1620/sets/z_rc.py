# R-03 수직으로 선 대련장 · 빗속 골목의 면들 · 재판관 · 매달린 탑 샹들리에 계단 · 맘몬의 금고 · 종이 왕
from setkit import *
PACK=[(r'rc_(slab|gallery|verdict|dobok|chainstone|bluejar|waitbench)','reset14'),(r'rc_(face|upole|shutter|irongate|glasses|umbrella|briquette)','reset15'),(r'rc_(judgebench|gavel|hanggallery|nails|knives|dock|mirror|fallchair|stretcher)','reset16'),(r'rc_(chandelier|hangtower|waxhands|goldchair|portrait)','reset17'),(r'rc_(gild\d_|vault|raincoat|breakfast|emptychairs|goldbars)','reset35'),(r'rc_','reset18'),(r'g_|r[defg]_','reset18')]
CAP={1:0x3a2422,2:0x2b323c,3:0x33211d,4:0x3a3a44,5:0x5a4420,6:0x55503f};LOOK={'sz115-RC-%d'%i:f for i,f in zip((1,2,3,4,5,6),('dojowall','rainalley','courtfold','chandstair','goldvault','papergold'))}   # RC-5(맘몬의 금고)는 사용자가 12-24 02:06Z 에 넣으라고 정했다
def Z(n,**k):
    z=Zone('sz115-RC-%d'%n,look='sz115-RC-%d'%n,cap={'color':CAP[n],'plain':1},**k);z.d['hide']=['r99:tree','r117:scene'];return z
D='assets/r1620/decal/';WARM='#ffc07a';COLD='#a9c4e8';BLUE='#5a8dff';RED='#ff4a36';GOLD='#ffd58a'
def lamp(z,x,y,r=3.0,a=.17,c=WARM,lc=(1,.70,.40),art='rf_hang_lamp'): z.put(art,x,y);z.lamp(None,x,y,r,lc);z.glow(x+.05,y+.1,r*1.05,r*.86,c,a)
def light(z,x,y,r=2.6,a=.28,c=WARM,lc=(1,.74,.44)): z.lamp(None,x,y,r,lc);z.glow(x,y,r*1.05,r*.82,c,a)
def gal(z,S,near):
    """등받이 뒤가 벽에 묻히지 않게 .3칸 내어 놓는 관람석"""
    assert S.wall('rc_gallery',near,'w',maxd=3),near;z.d['props'][-1][1]+=.3;q=z.d['solid'][-1];q[2]=round(q[2]+.3,2)
def mat_(z,name,cx,cy,w,h,**k): z.decal(D+name+'.webp',cx-w/2,cy-h/2,cx+w/2,cy+h/2,**k)
def z1():
    """수직으로 선 대련장: 마룻바닥은 절벽이 되고 부서진 벽이 발밑이 됐다. 틈에서는 판결문이 폭포처럼 쏟아진다"""
    z=Z(1);S=Slots(z,[(5.31,61.56,2.2),(80.31,5.31,2.2),(41.85,32.5,1.5),(72.85,11.38,1.6)])
    def fall(k,near,side):
        p=S.wall('rc_verdict%d'%k,near,side,maxd=3);assert p,near;x,y=p
        if side=='n': z.decal(D+'verdicts.webp',x-2.3,y-.35,x+2.3,y+3.25)
        else: z.decal(D+'verdicts.webp',x-.35,y-1.9,x+4.25,y+1.7)
    # 첫 판: 입구 맞은편의 솟은 마루, 추락한 관람석
    S.wall('rc_slab0',(23.6,47),'n',maxd=3);fall(0,(7.4,47),'n');S.wall('rc_slab1',(3,50.4),'w',maxd=3);gal(z,S,(3,55.6))
    mat_(z,'wallcrater',16.4,56.6,5.2,4.6);mat_(z,'flatwindow',22.6,58.4,4,3);mat_(z,'flatwindow',9.6,62.0,4,3)
    obj(z,'rc_dobokw_n',21.3,52.4);obj(z,'rc_dobokb_n',23.4,52.4);z.put('rc_chainstone0',21.6,58.4,up=34);z.put('rc_chainstone2',9.6,53.0,up=52)
    # 가운데 판: 숨어 있던 이의 대기석
    S.wall('rc_slab1',(34.6,25),'n',maxd=3);fall(1,(43.4,25),'n');S.wall('rc_slab0',(51.4,25),'n',maxd=3);gal(z,S,(31,28));obj(z,'rc_waitbench_w',13.0,36.4)
    mat_(z,'flatwindow',49.6,38.6,4,3);mat_(z,'wallcrater',37.4,38.4,5.2,4.6);obj(z,'rc_dobokw_n',49.4,30.0);obj(z,'rc_dobokb_n',51.5,30.0);z.put('rc_chainstone1',53.0,34.8,up=40);z.put('rc_chainstone0',37.4,30.2,up=46)
    # 마지막 판: 하나로 겹치지 않는 두 얼굴, 매듭을 못 연 푸른 물감 통
    S.wall('rc_slab0',(64.0,3),'n',maxd=3);fall(0,(70.6,3),'n');S.wall('rc_slab1',(75.6,3),'n',maxd=3);gal(z,S,(59,9.6))
    mat_(z,'twofaces',76.6,12.6,3.6,2.6);z.glow(76.6,12.6,2.5,1.9,BLUE,.42);z.lamp(None,76.6,12.6,2.4,(.45,.62,1.0));obj(z,'rc_bluejar',78.7,11.4)
    mat_(z,'flatwindow',65.6,14.6,4,3);z.put('rc_chainstone1',64.4,12.2,up=44);z.put('rc_chainstone2',79.8,9.4,up=36)
    for x,y in((9.6,56.6),(20.0,55.4),(15.0,42.4),(22.4,34.6),(39.0,30.4),(48.0,31.8),(62.4,34.6),(71.0,24.4),(67.4,8.2),(76.4,7.6)): lamp(z,x,y,3.0,.17,art='rc_hang_dojo')
    z.edge(3.2,.55);z.d['dark']=0x060405;z.d['clue']='wood';return z
def z2():
    """빗속 골목의 면들: 스물세 해 전 비 오는 밤이 세 면으로 갈라져 서 있다. 틈마다 푸른 물감이 번진다"""
    z=Z(2);S=Slots(z,[(5.25,8.5,2.0),(66.75,8.5,2.0),(14,17.6,1.2),(12.76,27.04,1.2),(29,17.8,1.2)])
    def pole(x):
        p=S.wall('rc_upole',(x,3),'n',maxd=2);assert p,x;light(z,p[0],p[1]+1.0,2.7,.30,'#ffd9a0',(1,.80,.52))
    for k,x in(('rc_irongate',9.4),('rc_shutter0',14.0),('rc_shutter1',21.4),('rc_irongate',26.6),('rc_briquette',30.3),('rc_shutter0',37.6),('rc_shutter1',41.2),('rc_irongate',49.4),('rc_shutter0',54.0),('rc_shutter1',61.8)): assert S.wall(k,(x,3),'n',maxd=2),(k,x)
    for x in(17.6,34.0,45.2,57.8): pole(x)
    for x,y in((9.8,10.6),(21.0,8.4),(33.6,11.6),(47.6,8.0),(60.6,11.4)): mat_(z,'rainpuddle',x,y,5.6,3.2)
    # 푸른 틈: 골목 어귀마다
    for x,y in((12.0,16.2),(31.0,16.2),(45.2,17.4)): mat_(z,'bluegap',x,y,1.6,6.0);z.glow(x,y,1.9,2.9,BLUE,.34);z.lamp(None,x,y,2.6,(.42,.58,1.0))
    # 세 면: 쓰러진 아버지 · 칠흑의 두 눈 · 처음 열린 사몽
    for k,near in((0,(9,29.4)),(1,(24,28.6)),(2,(42,32.0))): p=S.wall('rc_face%d'%k,near,'w',maxd=2);assert p,k;light(z,p[0]+1.5,p[1],2.7,.30,'#9ab8ff',(.62,.76,1.0))
    mat_(z,'rainpuddle',15.4,30.4,5.6,3.2);obj(z,'rc_umbrella',16.6,26.6);obj(z,'rc_briquette_n',18.3,25.2) if 0 else None
    S.wall('rc_upole',(18.5,24),'n',maxd=2);light(z,18.5,26.2,2.4,.26,'#ffd9a0',(1,.80,.52))
    S.wall('rc_briquette',(26,20.6),'w',maxd=2);obj(z,'rc_umbrella',26.4,30.8)
    S.wall('rc_upole',(51.4,28),'n',maxd=2);light(z,51.0,30.2,2.6,.30,'#ffd9a0',(1,.80,.52));mat_(z,'rainpuddle',49.8,30.6,5.6,3.2);z.put('rc_glasses',50.0,30.9)
    z.edge(2.6,.50);z.d['dark']=0x04060a;z.d['clue']='steel';return z
def z3():
    """재판관: 심판자의 자리는 비었고 눈금 망치는 떨어졌다. 관람석은 천장에 매달렸고 바닥은 책장처럼 접힌다"""
    z=Z(3);S=Slots(z)
    S.wall('rc_judgebench',(17.5,3),'n',maxd=2);z.glow(17.5,6.6,4.0,2.6,'#f3e2bd',.34);z.lamp(None,17.5,6.6,3.6,(1,.88,.66))
    obj(z,'rc_gavel_n',25.0,10.6);obj(z,'rc_dock_n',17.25,25.4);S.wall('rc_mirror',(3,16.6),'w',maxd=2);z.glow(5.0,16.8,2.0,1.7,COLD,.26)
    for k,x,y,up in(('n',25.8,7.6,84),('w',8.4,9.2,84),('w',8.2,25.2,84)): z.put('rc_hanggallery_'+k,x,y,up=up,sort=.6);light(z,x,y+.6,2.6,.24,COLD,(.74,.86,1.0))
    for k,x,y in((0,27.2,9.6),(1,10.6,8.6),(0,10.4,26.0)): obj(z,'rc_nails%d'%k,x,y)
    for k,x,y in((0,9.4,13.4),(1,7.7,19.6),(2,9.9,21.6)): obj(z,'rc_knives%d'%k,x,y)
    for k,x,y in((0,25.4,16.2),(1,22.6,25.4),(1,26.4,21.6),(0,13.4,28.0)): obj(z,'rc_fallchair%d'%k,x,y)
    mat_(z,'bookfold',22.0,10.9,2,9);mat_(z,'bookfold',12.6,23.6,2,9);mat_(z,'bookfold',12.4,9.6,2,9)
    # 앞방: 부상자를 기다리는 들것
    S.wall('rc_stretcher',(48,49.2),'w',maxd=2);S.wall('rc_stretcher',(48,53.2),'w',maxd=2);light(z,50.2,51.2,2.8,.24,'#dfe8ee',(.86,.92,1.0));S.wall('rc_mirror',(54.0,37),'n',maxd=2) if 0 else None
    for x,y in((9.6,16.8),(24.6,14.0),(17.3,22.6),(26.2,26.0),(34.6,31.6),(43.4,41.0),(56.0,49.4)): lamp(z,x,y,3.0,.17,art='rc_hang_court')
    z.edge(3.4,.58);z.d['dark']=0x060403;z.d['clue']='wood';return z
def z4():
    """매달린 탑 샹들리에 계단: 내려갈수록 등은 늘고, 금박 의자 열여섯에서 나온 관은 한 사내의 심장으로 모인다"""
    z=Z(4);S=Slots(z)
    def chand(k,x,y,up=64,a=.26): z.put('rc_chandelier%d'%k,x,y,up=up);z.glow(x+.1,y+.1,3.3,2.7,GOLD,a);z.lamp(None,x,y,3.2,(1,.80,.50))
    chand(1,9.4,43.2);chand(0,31.0,24.8);chand(1,40.0,25.2);chand(1,60.2,22.4)
    for k,x,y in((0,49.9,5.4),(1,62.4,5.6),(1,55.6,14.8),(0,66.2,11.6)): chand(k,x,y,70)
    z.put('rc_hangtower_n',20.3,41.7,up=104,sort=.6);z.put('rc_hangtower_w',27.4,23.4,up=100,sort=.6);light(z,20.4,42.3,2.2,.22,WARM);light(z,27.5,24.2,2.2,.22,WARM)
    for k,x,y in((0,5.0,42.6),(1,12.4,34.0),(2,40.4,28.6),(1,36.2,22.6),(0,57.3,19.6)): obj(z,'rc_waxhands%d'%k,x,y)
    obj(z,'rc_waxhands2',50.0,15.3) if 0 else None
    p=S.wall('rc_portrait',(58,3),'n',maxd=2,hang=None);assert p;hx,hy=p[0],p[1]+.55;z.glow(58,5.2,3.2,2.0,GOLD,.34);z.lamp(None,58,5.2,3.0,(1,.82,.52))
    ch=[(x,y) for y in(5.9,8.1,10.3,12.5) for x in(50.9,53.1)]+[(x,y) for y in(7.7,9.5,11.3,13.1) for x in(62.6,64.6)]
    for i,(x,y) in enumerate(ch):
        obj(z,'rc_goldchair%d'%((i*2+i//5)%5),x,y,pad=-.10);s=-1 if x<58 else 1;lane=.16*(i%8)-.56
        z.line('#a9cfd8',.07,.85,[(x,y+.02),(x-s*.9,y-.35+.10*(i%3)),(58+s*(2.3-.12*(i%8)),5.9+.16*(i%8)),(58+lane*.8,hy+.65),(hx+lane*.35,hy)],n=4)
    z.edge(2.8,.52);z.d['dark']=0x05050a;z.d['clue']='stone';return z
def z5():
    """맘몬의 금고: 승강장 문처럼 열리는 금고 문 뒤로, 종잇장처럼 눌려 금박을 입은 사람들이 늘어섰다"""
    z=Z(5);S=Slots(z,[(8.19,8.19,2.2)])
    z.put('rc_vaultdoorb_w',44.72,20.75);z.solid(44.1,19.5,45.2,21.95);z.put('rc_vaultdoora_w',44.86,29.2);z.solid(44.3,28.1,45.3,30.4);light(z,46.4,25.8,3.0,.17,GOLD,(1,.84,.52))
    for i,x in enumerate((12.6,16.4,20.2,24.0,27.8,31.6)): obj(z,'rc_gild%d_n'%((i*2)%3),x,4.5)
    for i,y in enumerate((19.4,23.4,27.4)): obj(z,'rc_gild%d_w'%((i+1)%3),4.5,y)
    for i,(x,y) in enumerate(((14.5,16.0),(26.5,16.0),(26.5,25.0))): obj(z,'rc_gild%d_n'%((i+2)%3),x,y)
    # 가장 먼 구석: 노란 우비와 앞치마. 가슴에서 나온 관이 아침 식탁을 빨아 간다
    rx,ry=4.9,4.5;obj(z,'rc_raincoat_n',rx,ry);light(z,5.4,6.2,2.6,.32,'#ffe08a',(1,.86,.46));bx,by=7.3,15.2;obj(z,'rc_breakfast',bx,by,pad=-.2);light(z,bx,by+.2,2.8,.34,WARM)
    for i in range(3): z.line('#a9cfd8',.06,.85,[(rx+.25+.05*i,ry+1.30),(rx+.1-.35*i,ry+4.2),(rx+.8-.3*i,ry+8.4),(bx-1.0+.35*i,by-1.25)],n=5)
    obj(z,'rc_emptychairs_n',20.8,14.2);light(z,20.8,15.2,2.6,.32,WARM)
    for k,x,y in(('n',33.8,4.3) if 0 else ('w',28.75,23.4),('w',4.2,11.6),('n',22.4,4.4) if 0 else ('w',28.75,13.6),('n',30.2,18.4) if 0 else ('w',16.75,22.5)): obj(z,'rc_goldbars_'+k,x,y)
    for x,y in((13,12),(25,12),(13,21),(25,21)): z.put('rc_vaultcap',x+3.05,y+3.05,up=150+3.1*17,sort=.2)      # 속이 빈 상자 더미 넷에 뚜껑을 덮는다
    S.wall('rc_goldbars',(50.0,18),'n',maxd=2);S.wall('rc_goldbars',(54.6,18),'n',maxd=2)
    for x,y in((12.4,9.6),(23.6,9.4),(11.2,26.6),(22.0,26.2),(33.0,17.8),(51.6,21.4)): mat_(z,'goldleaf',x,y,4.2,3.4,**({'turn':1} if x<12 else {}))
    for x,y in((15.4,8.8),(24.2,8.0),(32.4,8.2),(20.4,21.4),(32.0,18.6),(33.0,26.0),(11.6,24.8),(52.4,23.6)): lamp(z,x,y,3.1,.18,GOLD,(1,.80,.48))
    z.edge(2.8,.46);z.d['dark']=0x070502;z.d['clue']='steel';return z
def z6():
    """종이 왕: 접은 판정문으로 쌓은 옥좌를 작은 탈출구 열여섯이 둘러쌌다. 첫 문이 열려 있다"""
    z=Z(6);C=17.25;S=Slots(z)
    obj(z,'rc_paperthrone_n',17.4,4.75);z.glow(17.4,6.6,3.8,2.6,'#fff0cf',.36);z.lamp(None,17.4,6.6,3.4,(1,.92,.72))
    for k in range(16):
        a=math.radians(11.25+22.5*k);x,y=C+10.9*math.cos(a),C+10.6*math.sin(a);op=k==0;mat_(z,'exitdoor-open' if op else 'exitdoor',x,y,1.5,2.1)
        if op: z.glow(x,y+.2,2.4,2.2,'#fff4d0',.50);z.lamp(None,x,y+.2,2.2,(1,.95,.78))
    mat_(z,'contract',17.4,10.3,3.6,4.6);obj(z,'rc_papercrown',22.7,8.5)
    for k,x,y,up in(('n',24.9,8.0,44),('w',7.6,12.2,44),('n',9.6,26.0,50)): z.put('rc_tuberig_'+k,x,y,up=up,sort=.5)
    mat_(z,'receipt',11.3,20.6,1.9,4.0);z.put('rc_stamp',11.3,20.9,up=46);z.glow(11.3,21.0,1.8,1.5,RED,.26);z.lamp(None,11.3,21.0,1.9,(1,.42,.32))
    for k,a,x,y in((2,'n',12.2,5.7),(0,'n',22.9,5.6),(1,'w',5.6,9.9),(2,'w',4.4,16.6),(0,'w',5.4,23.0),(1,'n',26.6,8.9)): obj(z,'rc_gildshell%d_%s'%(k,a),x,y)
    # 앞방: 바닥이 검은 물로 바뀌고 금박 조각이 수련 잎처럼 뜬다
    mat_(z,'goldlily',55.0,51.2,6.4,5.4);mat_(z,'goldlily',43.6,42.0,6.4,5.4);mat_(z,'goldlily',35.0,32.6,6.4,5.4) if 0 else None;S.wall('rc_gildshell0',(48,48.6),'w',maxd=2);S.wall('rc_gildshell2',(48,53.6),'w',maxd=2);S.wall('rc_gildshell1',(56.4,37),'n',maxd=2)
    for x,y in((17.3,14.0),(24.6,13.2),(9.8,15.6),(12.6,24.6),(23.0,24.4),(35.0,31.4),(43.4,40.0),(55.4,49.0)): lamp(z,x,y,3.0,.17)
    z.edge(3.2,.56);z.d['dark']=0x060504;z.d['clue']='stone';return z
def zones(tab):
    import setkit as K
    T={1:(66,(1.08,.98,.92),(220,204,200)),2:(66,(.86,1.0,1.14),(214,226,242)),3:(72,(1.10,.98,.88),(220,200,190)),4:(62,(.98,.98,1.10),(206,208,222)),5:(66,(1.14,1.0,.74),(236,220,184)),6:(68,(1.08,1.02,.86),(228,220,198))}
    for k,(L,h,w) in T.items(): i='sz115-RC-%d'%k;LOOK[i]=K.tint(LOOK[i],L,h,w)
    LOOK['sz115-RC-3']=(*LOOK['sz115-RC-3'],{'check':2})
    return [z1(),z2(),z3(),z4(),z5(),z6()]
