# R-01 어제가 도착하는 승강장 · 겹친 풍경의 철로 · 도겸의 방·미술관 · 검은 태양 아래 눈밭 침대 · 학교 창-병동-정원
from setkit import *
PACK=[(r'ra_(ped|board|bench|pillarclock|saucer|gatebox|hang)','reset19'),(r'ra_(rise|door)','reset20'),(r'ra_patch','reset25'),(r'ra_(dogyeom|castle|barkeep|names|emptythrone|halfwreath|fallenbell|paintbox)','reset21'),(r'ra_(pic|podium|rope|gbench|viewer|cordshelf|tacttable|narrowbed|readchair|mealtray)','reset22'),(r'ra_(blankcanvas|gianteasel|twocanvas|zigzag|starwin|repro|blacksun|hospgate|schoolgate)','reset23'),(r'ra_','reset24'),(r'g_|r[cdefg]_','reset24')]
CAP={1:0x2c3436,2:0x34363a,3:0x2f2426,4:0x5a626e,5:0x3a4240};LOOK={'sz115-RA-%d'%i:f for i,f in enumerate(('yesterdaystation','stitchedland','dogyeommuseum','sunlesssnow','gardenward'),1)}
def Z(n,**k):
    z=Zone('sz115-RA-%d'%n,look='sz115-RA-%d'%n,cap={'color':CAP[n],'plain':1},**k);z.d['hide']=['r99:tree','r117:scene'];return z
D='assets/r1620/decal/';WARM='#ffc07a';COLD='#a9c4e8';TEAL='#5fd0c4';RED='#e8402c';SUN='#ffd46a'
def lamp(z,x,y,r=3.0,a=.17,c=WARM,lc=(1,.70,.40),art='ra_hang_bare'): z.put(art,x,y);z.lamp(None,x,y,r,lc);z.glow(x+.05,y+.1,r*1.05,r*.86,c,a)
def light(z,x,y,r=2.6,a=.28,c=WARM,lc=(1,.74,.44)): z.lamp(None,x,y,r,lc);z.glow(x,y,r*1.05,r*.82,c,a)
def mat_(z,name,cx,cy,w,h,**k): z.decal(D+name+'.webp',cx-w/2,cy-h/2,cx+w/2,cy+h/2,**k)
def west(z,art,x,y,solid=True):
    """좌우로 뒤집어 서쪽 벽에 세운다(글씨 없는 것만)"""
    a,b,c,d,_=meta(art);z.put(art,x,y,flip=True)
    if solid: z.solid(x+c+.04,y+a+.04,x+d-.04,y+b-.04)
    return z
def z1():
    """어제가 도착하는 승강장: 빈 선로에서 젖은 발자국만 걸어 나왔다. 유품 여섯이 놓인 자리마다 세계가 솟고, 발판에서 늘어난 검은 선로가 그 복판을 꿰뚫는다"""
    z=Z(1);S=Slots(z,[(18.75,48.75,2.0),(60.75,18.75,2.0),(30.63,42.78,1.1),(33.27,7,1.1),(31.13,18.03,1.1),(28.05,43.84,1.1)]);H=Slots(z)
    # 선로: 열차는 없다. 승강장 끝에서 개찰구까지 젖은 발자국
    for i in range(7): z.decal(D+'rails.webp',3+i*60/7,3.9,3+(i+1)*60/7,6.9);z.decal(D+'tactile.webp',3+i*60/7,8.0,3+(i+1)*60/7,8.55)
    for y in(9.0,15.6,22.2,28.8): z.decal(D+'wetsteps.webp',30.9,y,34.3,y+6.6,turn=1)
    z.put('ra_saucer',20.6,7.2,up=150,sort=1.2);z.glow(20.8,7.2,3.4,2.4,'#7fe0a8',.26);z.lamp(None,20.6,7.2,3.4,(.45,1.0,.66))
    for x in(13.6,49.8): obj(z,'ra_pillarclock',x,16.9,pad=-.10)
    # 가운데: 일제히 열린 문 여섯과 핏빛 전광판
    for k,x in enumerate((6.4,11.2,16.0,42.6,47.4,52.2)): assert S.wall('ra_door%d'%k,(x,15),'n',maxd=2),k
    assert H.wall('ra_board',(21.0,15),'n',maxd=2.5,hang=1.05);z.glow(21.0,17.0,3.0,1.8,RED,.24);z.lamp(None,21.0,16.8,3.0,(.82,.22,.17))
    S.wall('ra_bench',(26.4,15),'n',maxd=2);S.wall('ra_bench',(56.2,15),'n',maxd=2)
    for x,k in((27.9,0),(30.0,1),(32.1,0),(34.2,1)): obj(z,'ra_gatebox%d'%k,x,36.8)
    # 광장: 여섯 자리와 솟아오른 세계들. 마지막 자리의 발판이 선로로 늘어나 나머지 다섯을 꿰뚫는다
    z.decal(D+'launchpad.webp',12.9,39.3,19.3,44.7);[z.decal(D+'blackrails.webp',19.3+i*7.175,41.2,19.3+(i+1)*7.175,42.8) for i in range(4)]
    obj(z,'ra_ped5',15.6,42.0,pad=-.08)
    for k,x in enumerate((20.6,24.8,36.4,40.0,43.6)): obj(z,'ra_ped%d'%k,x,40.6,pad=-.08)
    for k,x in(('table',20.4),('school',24.8),('rack',37.0),('lift',40.8),('bar',44.8)): assert S.wall('ra_rise'+k,(x,36),'n',maxd=2),k
    for x,y,a in((35.6,12.6,.17),(31.2,26.6,.20),(9.0,19.2,.17),(48.6,19.4,.17),(23.0,43.0,.18),(33.0,44.6,.18),(38.2,45.2,.18),(18.6,47.0,.20)): z.put('ra_hang_tin',x,y,up=30 if x<12 or x>46 else 0);light(z,x+.05,y+.1,3.0,a*.74,'#c2d6b4',(.62,.72,.52))
    light(z,15.6,42.4,2.6,.26,'#bfe6ff',(.66,.86,1.0))
    z.edge(2.8,.52);z.d['dark']=0x040608;z.d['clue']='steel';return z
def z2():
    """겹친 풍경의 철로: 여섯 풍경이 포개진 미로. 덜 마른 청록 물감의 선로가 눈가린 화가의 도화지에서 끊긴다"""
    z=Z(2);K=[(6.25,60.25,1.8),(15.25,6.25,2.0),(24.25,6.25,1.9),(60.25,24.25,1.7),(33.25,15.25,1.7),(24,60,.95),(33,60,.95),(42,60,.95)];S=Slots(z,K)
    for i in range(5): e=i==4;z.decal(D+('tealrails-end' if e else 'tealrails')+'.webp',4.0+i*8,58.9,12.0+i*8,61.5)
    # 입구 줄: 성의 돌계단 → 잔 닦는 사람과 지워지는 이름 → 빈 왕좌 → 이어 붙은 장례와 입학식 → 찢긴 바닥 → 도겸
    obj(z,'ra_castlesteps_n',14.9,58.35);S.wall('ra_barkeep',(22.6,57),'n',maxd=2);S.wall('ra_namesboard',(25.6,57),'n',maxd=2)
    assert S.wall('ra_emptythrone',(31.6,57),'n',maxd=2);assert S.wall('ra_halfwreath',(34.6,57),'n',maxd=2)
    mat_(z,'floortear',41.6,58.0,4.6,2.5);z.solid(39.9,57.0,43.3,58.7);light(z,41.6,58.4,2.2,.24,'#c8b48a',(.95,.84,.62))
    z.decal(D+'bigpaper.webp',45.4,57.35,54.0,62.6);obj(z,'ra_dogyeom_n',49.6,58.35);z.put('ra_paintbox',51.7,58.5);light(z,49.8,59.6,3.2,.36,'#ffe2b0',(1,.86,.62))
    obj(z,'ra_fallenbell_n',59.4,60.0);mat_(z,'redmarks',61.0,60.4,4.2,3.2);z.glow(60.8,60.2,2.0,1.6,RED,.26);z.lamp(None,60.8,60.2,2.2,(1,.40,.32))
    # 미로: 끝난 장면 바로 뒤에 전혀 다른 장면이 이어 붙는다 — 두 세계를 맞붙인 벽 조각을 방마다 다른 짝으로
    POOL=[f'ra_patch{q}{v}' for v in('','_b') for q in range(6)]
    last={};used=[]
    for row in range(5,-1,-1):
        for col in range(7):
            x0,y0=3+9*col,3+9*row;got=None
            if (col+2*row)%7!=1:                                                              # 다섯 칸에 한 칸은 비운다: 조각이 놓인 갈림길이 표지가 된다
                far=lambda q:min([99]+[math.hypot(col-a,row-b) for (a,b),v in last.items() if v==q])
                for q in sorted(range(len(POOL)),key=lambda q:(used.count(q)/(3.6 if q<6 else .8),-far(q),(q*5+col*3+row)%len(POOL))):
                    if far(q)<2.2: continue                                                       # 같은 조각이 한 화면에 둘 나오지 않게
                    sd=('n','w') if (col+row)%2 else ('w','n');got=next((g for g in (S.wall(POOL[q],(x0+3,y0) if k=='n' else (x0,y0+3),k,maxd=2.6,room=(x0,y0,6,6)) for k in sd) if g),None)
                    if got: last[(col,row)]=q;used.append(q);break
            if (col+row*2)%4==0: mat_(z,'stitchcanvas',x0+3.2,y0+3.7,5.4,3.1)
            elif (col+row*2)%4==2: z.decal(D+'blackrails.webp',x0,y0+3.0,x0+6,y0+4.2)
    # 광장에서 솟았던 세계가 여기까지 밀려왔다
    for art,x,y in(('ra_risetable_n',60.0,42.4),('ra_riseschool_n',24.4,42.8),('ra_risebar_n',42.6,24.6)): obj(z,art,x,y,pad=-.06)
    print('RA-2 벽 조각',len(used),[used.count(q) for q in range(len(POOL))])
    for x,y in((8.4,59.0),(19.6,60.2),(36.6,59.4),(15.4,8.2),(60.0,51.0),(51.0,33.6),(33.4,42.0),(15.2,33.4),(42.4,15.6),(24.4,24.0),(60.2,26.4),(6.4,42.4)): lamp(z,x,y,2.9,.18)
    z.edge(2.4,.48);z.d['dark']=0x05060a;z.d['clue']='wood';return z
def z3():
    """도겸의 방·미술관: 닫힌 방에서 그린 그림이 회랑에 걸리고, 해설하는 이가 그림 앞을 막아선다. 이젤 뒤편에 여섯 세계의 밑그림이 먼저 있다"""
    z=Z(3);K=[(5.25,21.25,2.0),(75.75,21.25,2.0),(59.5,32.5,1.5),(44.5,9,1.5),(29.5,34,1.5),(13.5,9.5,1.5),(13.1,10.53,1.0),(31.59,35.12,1.0),(46.06,8.3,1.0),(58.35,32.54,1.0)];S=Slots(z,K);H=Slots(z)
    P=lambda k,x,y=17,side='n',a=.26:(H.wall('ra_pic_'+k,(x,y),side,maxd=3,hang=.95) or (_ for _ in ()).throw(AssertionError(k)),light(z,x,y+1.7,2.0,a,'#ffdca6',(1,.86,.64)))
    # 회랑: 일곱의 그림
    for k,x in(('sunflowers',7.0),('softclock',22.4),('shards',28.4),('goldcloak',34.2),('pond',54.0),('counter',59.4),('stars',69.0)): P(k,x)
    for x in(28.4,59.4): obj(z,'ra_rope_n',x,19.1);obj(z,'ra_gbench_n',x,22.3)
    # 도겸의 방: 노끈 매듭으로 가려낸 물감 통, 더듬어 그리는 책상, 늦어지는 밥상, 읽어 주던 의자
    assert S.wall('ra_cordshelf',(8.4,4),'n',maxd=2);assert S.wall('ra_blankcanvas',(17.6,4),'n',maxd=2.5);obj(z,'ra_tacttable_n',11.6,6.9);west(z,'ra_narrowbed_n',7.6,12.0);obj(z,'ra_readchair_n',9.6,9.4);z.put('ra_mealtray',14.8,6.5);mat_(z,'paintfall',12.0,8.0,3.4,2.4);light(z,12.0,7.6,2.6,.30)
    # 전시실: 해설하는 단상과 관객. 화가의 자리는 없다
    P('trueline',44.9,3,a=.34);obj(z,'ra_podium_n',42.3,5.9);obj(z,'ra_rope_n',45.0,5.4)
    for k,x,y in((0,41.8,8.4),(1,42.3,10.7),(2,44.5,11.7),(1,46.9,8.0),(0,40.5,10.0)): obj(z,'ra_viewer%d_n'%k,x,y)
    light(z,43.4,6.4,2.8,.34,'#ffe6bc',(1,.88,.68))
    # 이젤 앞: 뒤집은 화폭
    assert S.wall('ra_gianteasel',(24,34.6),'w',maxd=3);mat_(z,'paintfall',27.4,34.6,3.0,4.2,turn=1);light(z,27.4,34.8,3.0,.34,'#ffe0ae',(1,.86,.62));obj(z,'ra_paintbox',27.5,31.5)
    # 전시실 끝: 억지로 맞붙은 두 화폭, 밟고 온 여섯 세계를 꿰맨 바닥, 기어 온 핏빛 교정선
    assert S.wall('ra_twocanvas',(54,32.4),'w',maxd=3);mat_(z,'stitchcanvas',60.4,32.6,7.0,4.0);light(z,57.0,32.4,2.6,.30,'#ffe0ae',(1,.86,.62));obj(z,'ra_zigzag_n',68.6,18.9) if 0 else None
    z.line('#d8281f',.13,.95,[(58.6,29.0),(59.6,27.0),(61.0,25.0),(63.4,23.6),(66.4,22.6),(69.4,23.0),(72.2,22.2)],tip=.02);z.glow(70.4,22.6,2.0,1.4,RED,.22)
    for x,y in((18.6,21.0),(39.8,21.0),(48.0,21.2)): lamp(z,x,y,3.0,.17,art='ra_hang_spot')
    z.edge(3.0,.55);z.d['dark']=0x060406;z.d['clue']='wood';return z
def z4():
    """검은 태양 아래 눈밭 침대: 베개마다 해바라기가 누웠고, 학교와 병원 사이를 오간 침대의 바퀴 자국이 눈에 패었다"""
    z=Z(4);K=[(27.94,80.44,2.2),(27.94,5.44,2.2),(29.34,74.5,1.3),(26.64,12.49,1.3)]
    obj(z,'ra_schoolgate_w',4.0,43.4);obj(z,'ra_hospgate_n',43.4,27.2)
    z.put('ra_blacksun_n',16.6,27.8,up=130,sort=2.0);z.glow(15.9,28.4,4.4,3.0,SUN,.15);z.lamp(None,15.9,28.4,4.2,(.80,.62,.28))
    # 눈빛: 해가 죽어도 눈은 스스로 희다
    for x,y,r in((28,43,8),(16,37,8),(40,37,8),(17,53,8),(39,53,8),(28,28,8),(28,58,8)): z.lamp(None,x,y,r,(.34,.46,.72))
    # 묘비처럼 늘어선 침대: 가운데 길은 비우고, 옆으로 갈수록 엇갈린다
    B=[]
    for j,y in enumerate((31.6,36.4,48.2,53.0,57.8)):
        for i,x in enumerate((10.2,14.6,19.0,37.4,41.8,46.2)):
            xx=x+(.9 if j%2 else 0)
            if (round(xx),round(y)) not in z.cells or not all((round(xx+dx),round(y+dy)) in z.cells for dx in(-2,2) for dy in(-2,2)): continue
            if math.hypot(xx-43.4,y-27.4)<4.2: continue
            B.append((xx,y,i,j))
    kinds={7:'ra_armbed_n',16:'ra_keybed_n',19:'ra_armbed_n'}
    for n,(x,y,i,j) in enumerate(B): obj(z,kinds.get(n,'ra_sunbed%d_n'%((i*2+j)%3)),x,y,pad=-.10)
    print('RA-4 침대',len(B))
    obj(z,'ra_namebed_n',31.6,42.6,pad=-.12)
    # 두 기관 사이를 왕복한 바퀴 자국
    for o in(-.5,.5):
        L=[(4.9,43.4+o),(14,42.8+o),(23,42.4+o),(31,42.4+o),(37.6+o*.3,41.0+o),(41.2+o,36.4),(42.8+o,29.4)]
        z.line('#46587e',.32,.34,L,tip=.05,n=8);z.line('#34446a',.17,.44,[(x-.03,y-.05) for x,y in L],tip=.05,n=8);z.line('#e4edfa',.085,.40,[(x+.09,y+.19) for x,y in L],tip=.05,n=8)
    mat_(z,'brokentags',24.4,46.6,3.4,2.4);mat_(z,'brokentags',36.8,44.2,3.4,2.4);mat_(z,'brokentags',8.0,46.8,3.4,2.4)
    for x,y in((21.6,25.0),(35.4,24.4),(7.4,52.8),(48.8,51.6),(22.6,63.0),(34.6,61.8)): z.put('ra_frozensun',x,y);z.solid(x-.35,y-.3,x+.45,y+.4)
    for x,y,w,h in((22.0,33.4,9.6,3.4),(35.0,30.0,9.0,3.2),(12.6,50.6,9.0,3.2),(27.6,52.6,9.6,3.4),(40.4,46.6,8.4,3.0),(28.6,63.6,9.6,3.4),(28.0,38.4,8.6,3.0),(16.4,40.0,8.0,2.9),(43.6,40.6,8.0,2.9),(24.6,23.0,9.0,3.2)): mat_(z,'snowridge',x,y,w,h)
    for x,y in((12.4,33.2),(18.8,49.6),(41.6,55.0),(47.4,37.4)): z.glow(x,y,2.4,1.9,SUN,.13);z.lamp(None,x,y,2.4,(.72,.60,.34))
    light(z,43.6,29.8,2.8,.26,'#9fe0dc',(.66,.94,.92));light(z,6.6,43.4,2.6,.22,COLD,(.74,.86,1.0));light(z,31.6,42.8,2.6,.26,'#dfe8ff',(.84,.92,1.0));light(z,28.0,72.0,3.0,.18,COLD,(.74,.86,1.0));light(z,28.0,9.0,3.0,.22,SUN,(1,.84,.50))
    z.edge(3.4,.46);z.d['dark']=0x0a0e16;z.d['clue']='stone';return z
def z5():
    """학교 창-병동-정원: 별이 도는 교실 창을 넘으면 병동이고, 그 반대편 문이 정원으로 열렸다. 그려 넣은 나무 의자 하나에 팔들이 모인다"""
    z=Z(5);K=[(5.25,21.25,2.0),(59.25,21.25,2.0),(48.5,9,1.5),(31,32.5,1.5),(13.5,9.5,1.5),(12.4,8.17,1.0),(32.79,31.24,1.0),(50.62,7.56,1.0),(30.62,21,1.0)];S=Slots(z,K);H=Slots(z)
    # 교실: 뒷줄 서른한 번째 책상 밑의 실내화
    for x in(9.6,17.4): assert H.wall('ra_starwin',(x,4),'n',maxd=2.5,hang=.80);z.glow(x,6.0,2.2,1.5,SUN,.30);z.lamp(None,x,6.0,2.4,(1,.84,.48))
    for j,y in enumerate((6.9,9.0,11.1)):
        for i,x in enumerate((7.9,10.0,15.6,17.6)):
            if j==2 and i==3: continue
            obj(z,'ra_cdesk_n',x,y,pad=-.08)
    obj(z,'ra_desk31_n',17.6,11.2,pad=-.08);light(z,17.4,11.5,1.9,.28,'#e6eeff',(.84,.92,1.0))
    # 복도: 나란히 건 그림과 복제화, 뒤따르던 침대들
    assert H.wall('ra_repro',(21.4,17),'n',maxd=2.5,hang=.92);light(z,21.4,18.8,2.2,.28,'#ffdca6',(1,.86,.64))
    for a,x in(('ra_reachbed_n',25.4),('ra_sunbed1_n',37.6)): obj(z,a,x,18.9,pad=-.10)
    H.wall('ra_starwin',(34.0,17),'n',maxd=2.5,hang=.80)
    # 병동: 투박한 나무 의자 하나, 그리로 뻗은 팔들
    obj(z,'ra_vgchair_n',28.3,31.2,pad=-.10);light(z,28.4,31.6,2.8,.38,'#ffe09a',(1,.88,.58));obj(z,'ra_reachbed_n',25.5,30.0,pad=-.10);obj(z,'ra_reachbed_n',25.5,33.0,pad=-.10);obj(z,'ra_armbed_n',34.4,29.6,pad=-.10);mat_(z,'listpaper',31.0,33.9,6.4,2.6)
    # 정원으로 열린 문
    z.decal(D+'gardenbed.webp',43.0,3.4,55.6,12.2);assert S.wall('ra_irongarden',(43.6,3),'n',maxd=2.5);S.wall('ra_sunpatch0',(48.4,3),'n',maxd=2.5);S.wall('ra_sunpatch1',(52.4,3),'n',maxd=2.5);z.glow(43.8,5.2,2.8,2.0,'#e6f08a',.42);z.lamp(None,43.8,5.2,3.0,(.94,1.0,.56));west(z,'ra_sunpatch0_n',42.0,9.8)
    light(z,50.4,7.0,3.6,.30,'#dcea9c',(.92,1.0,.62))
    # 녹아내린 벽시계와 번지는 노란 물감
    assert H.wall('ra_meltclock',(55.6,17),'n',maxd=2.5,hang=.62);mat_(z,'yellowpool',55.7,19.2,4.2,3.2);z.glow(55.7,19.0,2.4,1.8,SUN,.34);z.lamp(None,55.7,19.0,2.4,(1,.80,.32))
    for x,y in((10.0,21.4),(17.6,20.6),(31.0,20.6),(44.6,21.2),(32.0,29.6),(12.9,10.4)): lamp(z,x,y,2.9,.12,'#e8dcb8',(.76,.68,.48),'ra_hang_globe')
    z.edge(3.0,.52);z.d['dark']=0x05080a;z.d['clue']='steel';return z
def zones(tab):
    import setkit as K
    T={1:(62,(.94,1.02,1.02),(196,210,208)),2:(66,(1.0,1.0,1.02),(188,186,192)),3:(66,(1.08,.98,.92),(214,196,190)),4:(83,(.74,.96,1.42),(196,212,238)),5:(64,(.94,1.04,1.0),(204,216,208))}
    for k,(L,h,w) in T.items(): i='sz115-RA-%d'%k;LOOK[i]=K.tint(LOOK[i],L,h,w)
    return [z1(),z2(),z3(),z4(),z5()]
