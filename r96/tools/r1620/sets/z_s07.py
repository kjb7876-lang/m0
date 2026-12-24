# S-07 손님 자리 하나뿐인 식탁 · 여섯 물건이 비추는 길 · 페르소나
from setkit import *
PACK=[(r's7_(table_|host|guest|sideboard|seatplan)','reset26'),(r's7_(mirror|curtain|door|hang)','reset27'),(r's7_(big|trace|heap)','reset28'),(r's7_','reset29')]
CAP={1:0x2c1f26,2:0x26242c,3:0x2a1c24};LOOK={'sz115-S07-%d'%i:f for i,f in enumerate(('longtable','sixmirrors','selfmask'),1)}
def Z(n,**k):
    z=Zone('sz115-S07-%d'%n,look='sz115-S07-%d'%n,cap={'color':CAP[n],'plain':1},**k);z.d['hide']=['r99:tree','r117:scene'];return z
D='assets/r1620/decal/';WARM='#ffc07a';COLD='#a9c4e8';BONE='#ffe6c4';GOLD='#ffd27a'
def lamp(z,x,y,r=3.0,a=.17,c=WARM,lc=(1,.70,.40),art='s7_hang_silk'): z.put(art,x,y);z.lamp(None,x,y,r,lc);z.glow(x+.05,y+.1,r*1.05,r*.86,c,a)
def light(z,x,y,r=2.6,a=.28,c=WARM,lc=(1,.74,.44)): z.lamp(None,x,y,r,lc);z.glow(x,y,r*1.05,r*.82,c,a)
def mat_(z,name,cx,cy,w,h,**k): z.decal(D+name+'.webp',cx-w/2,cy-h/2,cx+w/2,cy+h/2,**k)
def z1(tab):
    """끝이 보이지 않게 긴 식탁, 손님 의자는 단 하나. 상석에는 나와 똑같은 옷을 입은 그자가 가면을 쓰고 먼저 앉아 있다"""
    z=Z(1);H=Slots(z);S=Slots(z,[(6.75,6.75,1.6),(45,21.75,1.4),(43.46,17.41,1.1),(46.2,18.18,1.1),(19.79,13.14,1.1),(4.5,12.5,1.0)]);cx,cy=18.6,17.3
    mat_(z,'feastrug',cx,cy+.1,21.6,5.7)
    for n,x,y in tab('s7_table'): z.put(n,cx+x,cy+y)
    z.solid(cx-8.95,cy-.98,cx+8.95,cy+.98);obj(z,'s7_host_w',cx-9.45,cy,pad=-.08);obj(z,'s7_guest_e',cx+9.75,cy,pad=-.06)
    for k,x in((1,9.6),(0,14.0),(1,21.8),(0,26.0),(1,32.0)): assert H.wall('s7_curtain%d'%k,(x,3),'n',maxd=2,hang=.03),x
    S.wall('s7_sideboard1',(17.9,3),'n',maxd=2);S.wall('s7_sideboard0',(29.0,3),'n',maxd=2)
    for k,y in((0,13.2),(1,17.3)): assert H.wall('s7_curtain%d'%k,(3,y),'w',maxd=2,hang=.03),y
    assert S.wall('s7_door0',(45,13),'n',maxd=1.5);S.wall('s7_seatplan',(41.2,13),'n',maxd=2);H.wall('s7_curtain0',(48.6,13),'n',maxd=2,hang=.03)
    lamp(z,cx-7.9,cy+.15,2.8,.36,BONE,(1,.84,.62));lamp(z,cx-.2,cy+.2,3.2,.24);lamp(z,cx+7.6,cy+.15,2.9,.30);lamp(z,44.0,19.6,2.8,.18);light(z,45.2,15.7,2.4,.20);lamp(z,18.0,6.4,2.8,.13);light(z,7.0,7.2,2.2,.14)
    z.edge(3.4,.62);z.d['dark']=0x07050a;z.d['clue']='wood';return z
def z2(tab):
    """식탁보 위의 미로: 커다란 유품 여섯이 차례로 나타나고, 그 곁의 검은 거울이 그것을 건져 올린 나의 속내를 비춘다"""
    z=Z(2);S=Slots(z,[(6.25,51.25,1.6),(7.85,51.25,.8),(6.25,6.25,1.8),(33.25,15.25,1.4),(42.25,24.25,1.4),(6,42,1.2),(6,33,1.2),(6,24,1.2),(51.5,5.5,1.0)]);c=lambda i,j:(3+9*i,3+9*j);sp=[]
    def wall(art,i,j,side,at=3,must=True):
        x0,y0=c(i,j);p=S.wall(art,(x0+at,y0) if side=='n' else (x0,y0+at),side,maxd=3.4,room=(x0,y0,6,6));assert p or not must,(art,i,j,side);sp.append((art,p));return p
    def mid(art,i,j,dx=2.6,dy=2.6,**k): x0,y0=c(i,j);obj(z,art,x0+dx,y0+dy,**({'pad':-.10}|k));return x0+dx,y0+dy
    def by(p,side,r=2.7,a=.34,col=BONE,lc=(1,.86,.66),d=1.5): light(z,p[0]+(0 if side=='n' else d),p[1]+(d if side=='n' else 0),r,a,col,lc)
    # 길을 따라 나오는 차례: 인형 → 출석부 → 술잔 → (두 눈동자) → 도복 조각 → 영수증 → 약병
    wall('s7_trace_button',0,5,'n',2.0) if 0 else obj(z,'s7_trace_button',4.9,49.4,pad=-.12);mat_(z,'threadtrail',10.4,51.6,6.4,1.8)
    x,y=mid('s7_bigdoll_n',1,5,2.0,2.2);light(z,x+.3,y+.9,2.7,.36,BONE,(1,.86,.66));mid('s7_mirror0_n',1,5,3.7,.8)
    obj(z,'s7_trace_pencil',13.7,41.1,pad=-.04);mat_(z,'startrail',10.6,42.2,6.4,1.8,flip=0) if 0 else z.decal(D+'startrail.webp',7.6,42.6,14.0,44.4)
    p=wall('s7_bigroll',0,4,'w',1.7);by(p,'w');wall('s7_mirror1',0,4,'w',5.0)
    p=(4.5,31.6);obj(z,'s7_bigglass',*p,pad=-.10);light(z,4.9,32.2,2.6,.34,BONE,(1,.86,.66));wall('s7_mirror4',0,3,'w',4.6);z.decal(D+'winetrail.webp',5.6,34.9,7.4,41.0,turn=1)
    p=wall('s7_mirror6',0,2,'n',3.4);by(p,'n',2.2,.22,COLD,(.62,.76,1.0));obj(z,'s7_trace_lipstick',4.3,25.4,pad=-.06)
    obj(z,'s7_trace_belt',13.6,22.4,pad=-.10);z.decal(D+'fibretrail.webp',14.4,24.6,16.2,31.0,turn=1)
    p=(13.35,31.5);obj(z,'s7_bigdobok_w',*p,pad=-.10);by(p,'w',d=1.2);wall('s7_mirror2',1,3,'w',4.6)
    mid('s7_heap0',2,3,3.0,2.4);obj(z,'s7_heap1',22.6,13.6,pad=-.25);obj(z,'s7_trace_parcel',30.9,13.4,pad=-.08);z.decal(D+'papertrail.webp',34.0,15.6,40.4,17.4)
    p=wall('s7_bigreceipt',4,1,'n',1.6);by(p,'n');wall('s7_mirror3',4,1,'n',4.2)
    mid('s7_bignapkin',5,1,2.6,2.6);obj(z,'s7_trace_lipstick',49.2,4.6,pad=-.06);obj(z,'s7_heap0',42.0,4.6,pad=-.25);wall('s7_mirror6',3,0,'n',3.0);obj(z,'s7_bignapkin',23.4,4.6,pad=-.12)
    obj(z,'s7_trace_pills',13.6,4.6,pad=-.10);z.decal(D+'pilltrail.webp',12.4,7.4,14.2,13.8,turn=1);obj(z,'s7_heap1',14.6,13.9,pad=-.25)
    p=(4.6,13.7);obj(z,'s7_bigvial',*p,pad=-.14);light(z,5.0,14.3,2.7,.36,BONE,(1,.88,.70));wall('s7_mirror5',0,1,'w',4.7)
    # 곁길: 한 벌뿐인 식기(포크 → 접시 → 나이프)와 걷어 올린 식탁보
    wall('s7_bigfork',2,4,'n',2.6);wall('s7_bigplate',4,4,'w',3.0);wall('s7_bigknife',5,4,'n',3.0)
    mid('s7_heap1',3,5,2.6,2.6);mid('s7_bignapkin',5,5,2.4,2.4);obj(z,'s7_heap0',23.2,49.4,pad=-.25);mid('s7_heap0',3,4,2.4,2.4);obj(z,'s7_trace_pencil',40.2,31.9,pad=-.04);obj(z,'s7_trace_parcel',31.0,22.4,pad=-.08);wall('s7_mirror6',5,2,'w',3.0);mid('s7_heap1',5,3,2.4,2.4);mid('s7_trace_button',3,3,2.4,2.2);mid('s7_heap0',4,5,3.4,2.2)
    for x,y in((8.6,52.2),(15.4,42.0),(24.2,33.2),(26.0,15.4),(51.2,15.0),(24.6,6.4),(24.4,51.2),(42.6,51.2),(51.4,42.6)): lamp(z,x,y,2.9,.17)
    z.edge(2.6,.50);z.d['dark']=0x060509;z.d['clue']='wood';return z
def z3(tab):
    """페르소나의 방: 벨수록 더 거룩해지는 얼굴이 벽을 채운다. 남은 것은 벗어 내려놓은 가면과, 그 옆자리로 끌어온 빈 의자 하나"""
    z=Z(3);S=Slots(z,[(4.5,4.5,1.2),(56.25,56.25,1.6),(43.5,40.5,1.4),(34.5,30.75,1.4)]);H=Slots(z)
    obj(z,'s7_masktable_n',16.6,6.9,pad=-.12);obj(z,'s7_empty_n',18.95,6.9,pad=-.08);z.decal(D+'myshadow.webp',17.9,7.3,20.1,12.6,turn=1);mat_(z,'jseal',21.0,8.6,1.7,1.7);z.glow(21.0,8.6,1.4,1.1,GOLD,.30);light(z,17.0,8.0,3.0,.40,BONE,(1,.88,.68))
    for k,x in((0,7.2),(1,11.6),(2,23.4),(2,28.4)): assert H.wall('s7_maskrow%d'%k,(x,3),'n',maxd=1.6,hang=.95-.18*k),x
    for k,y in((0,28.2),(1,23.4),(2,12.4)): assert H.wall('s7_maskrow%d'%k,(3,y),'w',maxd=1.6,hang=.95-.18*k),y
    for a,x,y in(('s7_echo0_w',6.4,17.6),('s7_echo1_n',9.0,8.8),('s7_echo2_n',27.0,8.4)): obj(z,a,x,y,pad=-.12);light(z,x+.4,y+.7,2.1,.30,'#fff0d2',(1,.92,.76))
    obj(z,'s7_split0',10.2,25.6,pad=-.06);obj(z,'s7_split1',26.8,14.6,pad=-.06)
    mat_(z,'swordcut',12.2,12.4,5.0,1.9);mat_(z,'swordcut',24.4,22.6,4.8,1.8);z.decal(D+'swordcut.webp',9.6,17.6,11.3,22.4,turn=1)
    H.wall('s7_curtain1',(43.4,36),'n',maxd=2.5,hang=.03);H.wall('s7_curtain0',(39,42.6),'w',maxd=2.5,hang=.03)
    # 앞방: 등 뒤의 육중한 문이 스스로 열려 승강장의 찬 빛이 샌다. 깨진 스피커가 먼저 하차를 재촉한다
    assert S.wall('s7_door1',(48,50.4),'w',maxd=2.5);obj(z,'s7_speaker_w',49.5,54.6,pad=-.06);z.decal(D+'tactile.webp',51.4,47.4,51.95,53.4,turn=1);z.glow(50.9,50.4,2.6,3.0,'#a8d4ff',.44);z.lamp(None,50.9,50.4,3.8,(.58,.80,1.0))
    H.wall('s7_curtain1',(53.0,37),'n',maxd=2.0,hang=.03);H.wall('s7_curtain0',(57.4,37),'n',maxd=2.0,hang=.03)
    for x,y,a in((13.4,27.6,.15),(27.6,25.2,.15),(43.4,42.4,.18),(57.0,51.6,.17),(35.2,29.4,.16)): lamp(z,x,y,3.0,a)
    z.edge(3.2,.58);z.d['dark']=0x060408;z.d['clue']='wood';return z
def zones(tab):
    import setkit as K
    T={1:(56,(1.06,.98,.98),(206,186,192)),2:(49,(.98,.98,1.08),(196,198,214)),3:(48,(.98,.98,1.06),(204,188,190))}
    for k,(L,h,w) in T.items(): i='sz115-S07-%d'%k;LOOK[i]=K.tint(LOOK[i],L,h,w)
    return [z1(tab),z2(tab),z3(tab)]
