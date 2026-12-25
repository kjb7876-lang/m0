# R-04 붉은 다리 · 문의 늪 · 기우는 집들 · 스토리텔러의 수업 · 문 위에 매달린 것들 · 결말을 먹는 도시 · 발록의 제단
from setkit import *
PACK=[(r'rd_(lily|sleepbed|eyebeam|rafter|watch|lamp_bridge)','reset9'),(r'rd_(house|propwall|lid|hingedoor|notchchair|fakedoor|waterdoor|torch|mooring|reeds|lamp_vill)','reset10'),(r'rd_(biodesk|tallchair|lockdoor|springwin|brush|hangmass|swing|seam|keyboard|cleaver|monitor)','reset11'),(r'rd_(pop|furnace|alarm|oldroom|rollbook|order|lamp_paper)','reset12'),(r'rd_','reset13'),(r'g_|r[efg]_','reset13')]
CAP={1:0x4a2622,2:0x4c4436,3:0x45443c,4:0x3a2a20,5:0x46251f,6:0x5a523f,7:0x343138};LOOK={'sz115-RD-%d'%i:f for i,f in enumerate(('redbridge','swampdoor','leanvillage','lessonroom','hangcorridor','popupstreet','balrogcath'),1)}
def Z(n,**k):
    z=Zone('sz115-RD-%d'%n,look='sz115-RD-%d'%n,cap={'color':CAP[n],'plain':1},**k);z.d['hide']=['r99:tree'];return z      # 악마화 나무는 1부에만(사용자 규칙)
D='assets/r1620/decal/';WARM='#ffc07a';COLD='#a9c4e8';RED='#ff4a36'
def lamp(z,art,x,y,r=3.0,a=.20,c=WARM,dx=0,dy=0,lc=(1,.70,.40)):
    """등과 그 바로 밑의 빛 웅덩이. dx·dy = 기둥에서 불빛까지"""
    if art=='rf_hang_lamp': z.put(art,x,y)
    else: obj(z,art,x,y,pad=-.10)
    z.lamp(None,x+dx,y+dy,r,lc);z.glow(x+dx+.05,y+dy+.1,r*1.05,r*.86,c,a)
def red(z,x,y,r=1.9,a=.28): z.glow(x,y,r,r*.82,RED,a);z.lamp(None,x,y,r*1.05,(1,.32,.24))
def flip(z,art,x,y):
    """좌우로 뒤집어 서쪽 벽에 세운다(그림 한 장으로 두 방향)"""
    a,b,c,d,_=meta(art);z.put(art,x,y,flip=True);z.solid(x+c,y+a,x+d,y+b);return z
def lily(z,k,x,y): z.put('rd_lily%d'%k,x,y,up=20);r=(.34,.55,.70)[k];z.solid(x-r,y-r,x+r,y+r)
def z1():
    """붉은 교각과 병원 복도가 한 다리로 이어졌다. 난간엔 마을을 품은 수련, 침상 위엔 잠들지 않는 눈"""
    z=Z(1);S=Slots(z,[(8.25,59.25,2.2),(68.25,5.25,2.4),(31.5,42.5,1.5),(70.19,8.25,1.3)]);H=Slots(z)
    z.decal(D+'swampwater.webp',*WATER)                       # 다리 밖은 널이 아니라 검은 물
    # 건너온 다리 머리: 병동 문, 장판, 벽 붙은 긴 의자
    z.decal(D+'wardtile.webp',3.15,51.15,13.85,61.85);S.wall('g_door_ward',(6.2,51),'n',maxd=3);S.wall('rg_wbench',(3,56.4),'w',maxd=3);z.glow(6.2,52.6,2.6,2.0,'#cfe0ea',.20);z.lamp(None,6.2,52.7,2.4,(.80,.90,1.0))
    for k,x,y in((1,17.2,53.95),(0,19.2,53.6),(2,23.2,54.25),(2,27.35,50.2),(2,25.4,38.8),(1,25.0,44.8),(0,34.6,36.6),(2,38.2,27.3),(0,36.0,26.6),(1,42.6,26.95),(1,58.6,26.95),(2,62.4,27.3),(1,66.0,17.4),(0,65.6,21.4)): lily(z,k,x,y)
    for x,y in((14.6,53.6),(26.5,56.6),(26.8,47.4),(34.0,26.9),(56.6,26.9),(65.5,24.4),(65.5,15.2)): lamp(z,'rd_lamp_bridge',x,y,2.9,.20,dx=.42,dy=.5)
    # 병원 복도가 된 가운데 다리: 주민의 침상 셋, 침상마다 천장의 눈, 침상 옆 감시 장치
    z.decal(D+'wardtile.webp',45.2,24.2,55.8,34.8)
    for i,x in enumerate((47.0,50.4,53.8)):
        obj(z,'rd_sleepbed%d_n'%(i%2),x,25.75);z.put('rd_eyebeam_n',x,25.9,up=83,sort=.9)
        if i<2: obj(z,'rd_watch_n',x+1.68,24.95);red(z,x+1.7,25.9,1.6,.26)
    z.glow(50.6,28.4,5.0,2.8,'#cfe0ea',.17);z.lamp(None,50.6,28.6,3.6,(.80,.90,1.0))
    # 이웃집이 있던 자리: 무너진 서까래, 검은 늪물이 배어 나오는 침대
    z.decal(D+'blackwater-seep.webp',63.2,7.9,69.4,12.0);obj(z,'rd_sleepbed1_w',64.75,9.8);obj(z,'rd_rafter_n',65.3,4.9);obj(z,'rd_watch_w',63.75,12.4);red(z,64.7,12.5,1.6,.26);z.decal(D+'cracks.webp',63.6,3.6,68.4,7.4)
    lamp(z,'rd_lamp_bridge',72.3,3.7,2.8,.20,dx=.42,dy=.5)
    z.edge(3.0,.55);z.d['dark']=0x080506;z.d['clue']='steel';return z
WATER=(-9,-9,87,75)
R6=lambda c,r:(6+9*c,6+9*r)
WAY=[(0,5),(0,4),(1,4),(2,4),(2,3),(3,3),(4,3),(4,2),(3,2),(3,1),(2,1),(1,1),(0,1),(0,0),(1,0),(2,0)]
def z2():
    """사라지는 문들의 늪: 가짜 문은 밝고 새것이고, 진짜 길은 발에 닳은 널뿐이다"""
    z=Z(2);h=1.15;off=[(c,r) for r in range(6) for c in range(7) if (c,r) not in WAY]
    for i,(c,r) in enumerate(((3,5),(5,5),(5,4),(0,3),(1,3),(5,3),(2,2),(1,2),(5,2),(4,1),(6,1),(4,0),(6,0),(1,5))): x,y=R6(c,r);z.decal(D+'lilypads.webp',x-2.9,y-(2.6 if i%2 else 2.0),x+2.9,y+(1.9 if i%2 else 2.5))
    # 닳은 발판: 가로 줄이 모퉁이를 맡고 세로 줄은 그 사이를 잇는다
    runs=[];i=0
    while i<len(WAY)-1:
        v=WAY[i][0]==WAY[i+1][0];j=i+1
        while j<len(WAY)-1 and (WAY[j][0]==WAY[j+1][0])==v: j+=1
        runs.append((v,WAY[i],WAY[j]));i=j
    for v,a,b in runs:
        (ax,ay),(bx,by)=R6(*a),R6(*b)
        if v: y=min(ay,by);z.decal(D+'planky.webp',ax-h,y+h,ax+h,y+9-h)
        else:
            x0,x1=min(ax,bx),max(ax,bx)
            for k in range(round((x1-x0)/9)): z.decal(D+'plankx.webp',x0-h+9*k,ay-h,x0-h+9*k+9,ay+h)
            z.decal(D+'plankxe.webp',x1-h,ay-h,x1+h,ay+h)
    z.decal(D+'plankye.webp',6-h,51-h,6+h,51+h)
    # 유혹하는 가짜 문: 진짜 길에서 한 방 벗어난 곳마다 하나
    for i,(c,r) in enumerate(((1,5),(3,4),(1,3),(5,3),(2,2),(4,1),(3,0))): x,y=R6(c,r);y-=1.5;obj(z,'rd_fakedoor_n',x,y);z.decal(D+'doorwater.webp',x-.5,y+.35,x+3.1,y+3.95);z.glow(x,y+.9,2.5,1.9,('#ffd591','#ffcf9c')[i%2],.34);z.lamp(None,x,y+1.0,2.6,(1,.80,.52))
    obj(z,'rd_waterdoor_n',24.25,3.75);z.glow(24.25,4.9,1.9,1.4,'#b9c6c2',.12)
    obj(z,'rd_torch',13.6,42.9,solid=False);z.glow(15.0,42.4,2.2,1.4,'#fff0c4',.40);z.lamp(None,15.0,42.4,2.2,(1,.94,.74));obj(z,'rd_mooring_n',22.0,31.7)
    for x,y in((6,43),(24,41),(40.5,33.2),(42,22),(33,15),(6.5,14)): z.glow(x,y,3.4,2.6,'#8fc0c4',.16);z.lamp(None,x,y,3.0,(.58,.76,.86))
    k=0
    for c,r in((0,5),(1,4),(2,4),(3,3),(4,2),(2,1),(1,0),(0,1),(3,5),(5,4),(0,3),(5,2),(6,3),(6,0),(4,0),(1,2)): x,y=R6(c,r);z.put('rd_reeds%d'%(k%2),x-2.05+.30*(k%3),y-2.05+.20*(k%2),flip=k%3==1);k+=1
    for c,r in((4,3),(5,3),(0,4),(6,5),(2,2)): x,y=R6(c,r);z.put('rd_reeds%d'%(k%2),x-2.10,y+1.4,flip=k%2==0);k+=1
    z.edge(1.9,.42);z.d['dark']=0x04070a;z.d['clue']='rock';return z
def z3():
    """기우는 집들: 집은 버팀목에 기대고 사람은 벽에 어깨를 댄다. 땅에는 눈꺼풀이 창살처럼 꽂혔다"""
    z=Z(3);Y=32.35
    for x0,y0 in((10.2,33.2),(38.4,33.4),(60.4,33.2),(14.0,66.4),(33.0,67.0),(52.0,6.4)): z.decal(D+'blackwater-seep.webp',x0,y0,x0+6.4,y0+4.2)
    for k,x in((0,7.6),(1,14.4),(2,21.4),(0,29.0),(1,36.2),(2,62.6),(0,79.6)): obj(z,'rd_house%d_n'%k,x,Y)
    obj(z,'rd_propwall_b',43.6,32.3)
    for k,x,y in((1,51.2,4.4),(0,56.2,4.4),(2,67.0,4.4),(1,72.6,4.4)): obj(z,'rd_house%d_n'%k,x,y)
    flip(z,'rd_house1_n',31.4,67.6);flip(z,'rd_house2_n',31.4,72.0)
    obj(z,'rd_propwall_a',16.35,54.6);obj(z,'rd_hingedoor_n',22.0,61.5)
    obj(z,'rg_bed_w',12.45,66.4);obj(z,'rd_notchchair_w',12.1,68.2);z.glow(13.0,67.8,2.6,2.1,WARM,.32);z.lamp(None,13.0,67.8,2.6)
    for k,x,y in((0,12.4,44.4),(1,24.6,45.0),(0,33.4,44.6),(1,47.0,44.8),(0,60.2,44.4),(1,72.4,45.0),(0,39.6,66.8),(1,57.2,10.4)): obj(z,'rd_lid%d_n'%k,x,y)
    for x,y in((25.4,32.2),(58.8,32.2),(76.8,32.2)): obj(z,'rd_watch_n',x,y);red(z,x,y+1.0,1.8,.26)
    for x,y in((4.4,31.8),(18.0,31.8),(33.2,31.8),(47.4,31.8),(68.6,45.0),(82.6,32.0),(17.4,44.9),(53.6,4.0),(16.0,62.0),(35.0,64.6)): lamp(z,'rd_lamp_vill',x,y,2.9,.20,dx=.44,dy=.5)
    z.edge(3.2,.55);z.d['dark']=0x060504;z.d['clue']='rock';return z
def z4():
    """스토리텔러의 수업: 여섯 위인전 앞에 발이 닿지 않는 의자들, 잠긴 문에서 뻗는 회초리 그림자"""
    z=Z(4);z.d['hide']+=['r117:scene'];S=Slots(z,[(6.75,6.75,2.2),(43.5,21.75,2.0)]);H=Slots(z);H4=(3,3,30,21);A=(38,13,12,11)
    obj(z,'rd_biodesk_n',18.0,5.1);z.glow(18.0,6.0,3.6,2.4,WARM,.34);z.lamp(None,18.0,6.1,3.2);H.wall('rf_canerack',(18,3),'n',hang=1.34,maxd=2)
    for x in(9.9,12.0,14.1): obj(z,'rd_tallchair',x,4.7)
    for x in(21.9,24.0,26.1): obj(z,'rd_tallchair',x,4.7,flip=True)
    S.wall('rf_paperstack0',(29.0,3),'n',maxd=3);S.wall('rf_paperstack1',(3,9.6),'w',maxd=3);S.wall('rf_paperstack0',(3,16.0),'w',maxd=3)
    obj(z,'rg_bookheap0',4.7,18.4)
    # 앞방: 잠긴 문과 그림자, 봄 창 아래 앉은뱅이식탁
    S.wall('rd_lockdoor',(40.3,13),'n',maxd=2,gap=.05);z.decal(D+'caneshadow.webp',39.18,13.5,41.72,19.6);obj(z,'rd_tallchair_b',42.3,18.6);z.glow(40.3,14.0,2.0,1.5,'#d9c08a',.20)
    H.wall('rd_springwin',(45.6,13),'n',hang=.98,maxd=2);obj(z,'rg_lowtable',45.5,15.3);z.glow(45.5,15.5,2.7,2.1,'#ffdf9e',.36);z.lamp(None,45.5,15.4,2.6,(1,.86,.56));z.put('rd_brush',41.6,19.4)
    for x,y in((8.6,11.6),(18.0,13.5),(27.4,11.6),(12.6,19.8),(24.6,20.0),(36.0,19.0),(44.0,20.4)): lamp(z,'rf_hang_lamp',x,y,2.9,.16)
    z.edge(3.4,.58);z.d['dark']=0x070503;z.d['clue']='wood';return z
def z5():
    """문 위에 매달린 것들: 저마다 다른 시대의 문이 늘어선 복도. 액자는 조금씩 각을 틀었고 틈으로 다른 세계가 보인다"""
    z=Z(5);S=Slots(z,[(6,22,2.0),(94,22,2.0)]);H=Slots(z);C=(3,17,94,10)
    for a,x in(('ward',5.2),('hotel',22.0),('tavern',33.6),('train',46.0),('rose',72.4),('kairo',82.6),('studio',92.6)): assert S.wall('g_door_'+a,(x,17),'n',maxd=2.4,gap=.05),a
    for k,x in enumerate((9.4,25.6,29.8,41.2,68.0,87.6)): assert H.wall('rd_swing%d'%k,(x,17),'n',hang=.86,maxd=2.4,gap=.05),k
    for i,x in enumerate((37.4,50.2,63.2,77.8)):
        S.wall('rd_seam',(x,17),'n',maxd=2.4,gap=.02)
        if i<3: z.glow(x,18.2,1.6,1.1,'#b48cff',.24)
    # 교실 문 바로 위의 뭉치: 열쇠, 식칼, 감시등
    S.wall('g_door_school',(28.5,31),'n',maxd=2,gap=.05);z.put('rd_hangmass_n',29.25,32.45,up=70);z.glow(28.5,32.4,2.9,2.3,RED,.36);z.lamp(None,28.5,32.4,2.8,(1,.32,.24))
    for x,y in((31.6,38.6),(34.6,38.6),(37.6,38.6)): obj(z,'rd_tallchair',x,y,flip=True)
    # 열쇠방 · 칼 걸린 조리실 · 화면의 방
    for x in(10.6,18.4): H.wall('rd_keyboard',(x,3),'n',hang=.92,maxd=2.5)
    H.wall('rd_keyboard',(7,7.4),'w',hang=.92,maxd=2.5);obj(z,'rd_tallchair_a',9.0,11.0)
    S.wall('rd_cleaver',(50.4,3),'n',maxd=2.5);S.wall('rd_cleaver',(57.4,3),'n',maxd=2.5);S.wall('rd_cleaver',(47,8.4),'w',maxd=2.5)
    S.wall('rd_monitor',(68.6,30),'n',maxd=2.5);S.wall('rd_monitor',(80.1,30),'n',maxd=2.5);S.wall('rd_monitor',(66,37.4),'w',maxd=2.5);obj(z,'re_cables_n',73.6,39.4);z.glow(69.6,32.4,2.8,2.2,'#9fd0e0',.24).glow(80.3,32.4,2.6,2.0,'#9fd0e0',.22);z.lamp(None,69.8,32.6,2.6,(.60,.84,.95))
    for x,y in((9.0,22.0),(24.0,22.0),(40.0,22.0),(57.0,22.0),(74.0,22.0),(89.0,22.0),(14.6,7.0),(54.0,7.2),(36.6,36.4),(76.0,37.0)): lamp(z,'rf_hang_lamp',x,y,2.9,.17)
    z.decal(D+'cracks.webp',36.4,17.6,41.4,21.4).decal(D+'cracks.webp',62.0,17.6,67.0,21.6)
    z.edge(3.0,.55);z.d['dark']=0x070304;z.d['clue']='wood';return z
def z6():
    """결말을 먹는 도시: 책장에서 일어선 여섯 세계, 이음매의 작업 지시, 검은 물은 화로로 간다"""
    z=Z(6);S=Slots(z);Y=27.72
    z.decal(D+'blackflow.webp',37.7,21.5,42.3,32.5).decal(D+'blackflow.webp',37.7,10.5,42.3,21.5).decal(D+'blackflow-end.webp',37.7,32.5,42.3,38.5)
    for x in(12.5,21.6,31.0,53.0,60.0,79.4): z.decal(D+'orderseam.webp',x-1.2,26.15,x+1.2,35.15)
    for k,x in enumerate((7.8,17.0,26.2,48.6,56.6,75.0)): obj(z,'rd_pop%d_n'%(k),x,Y);z.glow(x,Y+1.9,2.7,1.7,'#ffe2b0',.17)
    obj(z,'rd_furnace_n',40.0,9.6);z.glow(40.0,12.0,3.4,2.6,'#ff7a3a',.34);z.lamp(None,40.0,11.8,3.0,(1,.46,.22))
    obj(z,'rd_oldroom_n',65.0,5.6);z.glow(65.0,6.6,3.0,2.4,WARM,.34);z.lamp(None,65.0,6.6,2.9)
    obj(z,'rd_alarm_n',16.25,45.8);red(z,16.4,46.3,1.7,.24);obj(z,'rd_rollbook_n',22.4,53.3);z.glow(22.4,54.2,2.3,1.8,WARM,.26);z.lamp(None,22.4,54.2,2.3)
    for k,x,y in((1,11.9,53.0),(0,12.9,52.7),(1,33.4,27.0),(0,34.3,26.9),(1,45.2,27.0),(0,70.2,27.0),(1,36.4,7.7),(0,62.2,4.1),(1,34.0,13.0)): obj(z,'rd_order%d'%k,x,y)
    # 포구 둘이 한 생존자의 등을 겨눈다
    sx,sy=69.6,30.8;obj(z,'rg_survivor1',sx,sy);z.put('re_turret_c',61.6,29.3);z.solid(61.0,28.9,62.1,30.2);z.put('re_turret_c',80.6,29.6,flip=True);z.solid(80.2,29.0,81.4,30.1)
    for a in((62.2,30.0),(80.0,30.4)): d=math.hypot(sx-a[0],sy-a[1]);z.line('#ff3a30',.07,.92,[a,(sx-(sx-a[0])/d*.7,sy-(sy-a[1])/d*.7)],n=1)
    for x,y in((10.0,40.2),(26.4,40.2),(45.0,40.2),(60.4,40.2),(77.0,40.2)): lamp(z,'rd_lamp_paper',x,y,2.9,.18)
    lamp(z,'rd_lamp_paper',82.2,27.2,2.8,.18)
    z.edge(3.0,.50);z.d['dark']=0x060504;z.d['clue']='stone';return z
def z7():
    """발록의 제단: 명찰 서른한 개를 두른 불기둥 일곱, 빈 원고지로 기어가는 생존자들, 뒤에서 결말을 고쳐 쓰는 손"""
    z=Z(7);S=Slots(z)
    AX=17.75;z.decal(D+'manuscript.webp',AX-2.3,6.2,AX+2.3,13.8)
    for k,x,y in((0,12.9,4.9),(0,23.6,4.9),(1,9.0,4.9),(1,28.4,4.9),(0,4.7,9.7),(1,4.7,17.8),(1,30.4,11.4)):
        z.decal(D+'ember.webp',x-1.75,y-1.75,x+1.75,y+1.75,**({'turn':1} if k else {}));z.put('rd_bal%d'%k,x,y);z.solid(x-.52,y-.52,x+.52,y+.52);z.glow(x+.1,y+.6,2.5,2.0,'#ff7a34',.30);z.lamp(None,x+.1,y+.7,2.5,(1,.48,.24))
    obj(z,'rd_manualtar_n',AX,4.9);z.glow(AX,6.5,3.8,2.8,'#fff0cf',.36);z.lamp(None,AX,6.6,3.4,(1,.92,.72))
    z.put('rd_inkhand_n',20.2,4.55);z.solid(19.8,3.5,20.7,4.95);z.glow(20.4,5.6,1.9,1.4,'#ff8a70',.30);z.lamp(None,20.4,5.5,2.0,(1,.80,.70))
    for k,x,y in((0,16.6,7.5),(1,17.8,8.0),(3,15.8,8.6),(2,14.8,7.4),(1,16.9,8.75)): z.put('rd_crawl%d'%k,x,y);z.solid(x-.22,y-.35,x+.22,y+.1)
    z.decal(D+'nametags.webp',15.2,8.6,19.6,12.0,z=1).decal(D+'nametags.webp',20.4,15.6,23.8,20.0,turn=1,z=1)
    for a,x,y in(('n',10.95,4.0),('n',26.0,4.0),('w',4.0,14.9),('n',40.3,14.0)): obj(z,'rd_helmets_'+a,x,y)
    obj(z,'rd_idgate_w',37.2,17.0);red(z,37.4,17.2,1.8,.22)
    for x,y in((8.0,20.2),(19.0,20.3),(29.6,20.2),(42.8,14.3),(46.0,20.0)): lamp(z,'rd_lamp_glass',x,y,2.8,.20)
    z.decal(D+'cracks.webp',26.6,17.6,32.4,22.2).decal(D+'cracks.webp',5.4,7.6,10.0,11.4)
    z.edge(3.2,.60);z.d['dark']=0x050405;z.d['clue']='stone';return z
def zones(tab):
    import setkit as K
    T={1:(70,(1.22,.94,.86),(226,200,196)),2:(56,(.78,1.05,1.12),(236,236,224)),3:(68,(1.06,1.01,.86),(216,212,196)),4:(68,(1.16,.99,.76),(228,218,194)),5:(70,(1.03,1.02,.90),(224,190,186)),6:(82,(1.16,1.0,.74),(250,232,196)),7:(58,(1.02,.95,1.08),(210,200,214))}
    for k,(L,h,w) in T.items(): i='sz115-RD-%d'%k;LOOK[i]=K.tint(LOOK[i],L,h,w)
    LOOK['sz115-RD-5']=(*LOOK['sz115-RD-5'],{'check':4})
    return [z4(),z7(),z1(),z2(),z3(),z5(),z6()]
