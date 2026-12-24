# S-04 창 없는 탑: 16층 의자 열여섯 ← 15층 불 ← 14층 벽 너머 신호 ← 13층 후원자 ← 10~12층 ← 8~9층 ← 7층 지수의 집들 ← 6층 무너지는 복도 ← 5층 그림 복도 ← 3층 서고 ← 2층 경비실 ← 4층 식당 ← 로비 ← 공터
from setkit import *
import z_s06 as A
from z_s06 import Slots,light,must,keepof,D,WARM,BONE,COLD,RED
from z_s06b import many,out_
from z_s05 import mat_,links
from maze import info,path
from relax import relax
FIRE='#ff8a34';A.LC[FIRE]=(1,.50,.20);TUBE='#dfeee8';A.LC[TUBE]=(.56,.65,.61);NIGHT='#8fa8d8';A.LC[NIGHT]=(.54,.68,1.0)
PACK=[(r's4_(towerfront|scooter|lamp4|weeds|culvert|fridge(?!big)|trash|keepsign|bricks|tires|stake)','reset55'),(r's4_(infodesk|mailbank|lift|raincoat|sofa|pillar|deadplant|sealdoor|ledclock|umbstand|bettable|fl\d)','reset56'),
 (r's4_(boltchair|maneat|dinetable|serve|ruleboard|range|fridgebig|sink|potrail|ticketbox|traycart|water|hang_tube|hoststand)','reset57'),(r's4_(cctvdesk|guardchair|keyrack|shutdoor|locker|cot|lastsnack|toolshelf|crowbar|facewall|ext)','reset58'),
 (r's4_(memshelf|bottles|embframe|spooltable|splitcase|readdesk|bookpile|libladder|portrait|easel|canvases|painttable|gallerybench|glasspane|wedtable|artstool|rope)','reset59'),(r's4_(slab|brokecol|cone|lostshoe|exitlight|fallduct|firedoor|crackedwall|house|collapsed|planks|nailbucket|homeshoes|perfectroom|garlicpot|sawhorse|drawing|lantern)','reset60'),
 (r's4_(recorddesk|ledger|drip|chalk|calcdesk|lattice|labstool|debate|lectern|altar|wreath|cushion|twochairs|stage|mic|seats|curtain|hang_spot)','reset61'),(r's4_(bigdesk|bosschair|chester|bigwedding|power|towermodel|capcabinet|hang_chand)','reset62'),(r's4_(knock|cement|mixtub|rebar|worklamp|reel|pipes|speaker|phone|pyre|firebox|burniron|bag|album|charbeam|fire\d)','reset63'),(r's4_','reset64')]
CAP={1:0x2a2e34,2:0x2c2f31,3:0x2f3431,4:0x272c30,5:0x2c211b,6:0x35302a,7:0x2c2d2e,8:0x3a2c1e,9:0x24282a,10:0x2a2628,11:0x241a16,12:0x303132,13:0x241a16,14:0x26282c}
NAME={1:'towerlot',2:'towerlobby',3:'towermeal',4:'towerguard',5:'towerbook',6:'towergallery',7:'towerbreak',8:'towerplank',9:'towerledger',10:'towerhall',11:'towerpatron',12:'towerraw',13:'towerfire',14:'towersixteen'}
LOOK={'sz115-S04-%d'%i:f for i,f in NAME.items()}
def Z(n,**k):
    z=Zone('sz115-S04-%d'%n,look='sz115-S04-%d'%n,cap={'color':CAP[n],'plain':1},**k);z.d['hide']=['r99:tree','r117:scene'];return z
def tube(z,x,y,r=3.2,a=.24,c=TUBE): a*=.74;z.put('s4_hang_tube',x,y);light(z,x+.05,y+.1,r,a,c)
def spot(z,x,y,r=2.6,a=.44,c=BONE): z.put('s4_hang_spot',x,y);light(z,x+.05,y+.1,r,a,c)
def floorno(H,n,near,side,h=1.55): return must(H.wall('s4_fl%d'%n,near,side,maxd=3.4,hang=h),'%d층 글자'%n)
def flame(z,k,x,y,up=0,sort=.0,q=0):
    """여섯 칸으로 타오르는 불길(판정 없음)"""
    L=['s4_fire%d%s'%(k,c) for c in 'abcdef'];L=L[q%6:]+L[:q%6];z.put(L[0],x,y,up=up*41.64,sort=sort,seq=L)
def wall_(S,z,a,near,side,**k): return must(S.wall('s4_'+a,near,side,**{'maxd':2.6,**k}),a,near)
def rooms(z):
    """미로 층: (칸 목록, 이어진 방, 방 번호 찾기, 입구 방, 출구 방, 지름길)"""
    g,C,R,at,_=info(z.id);P=lambda p:((p['x'],p['y']) if isinstance(p,dict) else p);r=lambda q:at[(int(P(q)[0]),int(P(q)[1]))];L=links(C,R);en,ex=r(g['entry']),r(g['exit']);return C,R,L,at,en,ex,path(L,en,ex)
def side(z,S,R,i,a,**k):
    """방의 북쪽 벽, 없으면 서쪽 벽"""
    x,y=R[i]['x'],R[i]['y'];return S.wall('s4_'+a,(x+3,y+1),'n',maxd=5,room=(x,y,5.6,6),**k) or S.wall('s4_'+a,(x+1,y+3),'w',maxd=5,room=(x,y,6,5.6),**k)
def z1():
    """공터와 창 없는 탑: 비에 젖은 빈 땅에 창문 하나 없는 콘크리트 탑이 솟았다. 배달 스쿠터는 어귀에 서 있고, 출입 금지 팻말과 말뚝 줄은 이미 넘어졌다"""
    z=Z(1);K=keepof(z,[(25,65,1.4),(25,10.7,1.4),(23.4,35.3,1.4),(25,62.3,1.4)])
    # 북쪽 끝에 솟은 탑: 들판 가운데 길 양쪽이 아니라 나가는 길 정면
    z.put('s4_towerfront_n',25,3.95);z.solid(22.2,3.1,27.8,4.2);light(z,25,6.2,3.4,.30,BONE)
    obj(z,'s4_scooter',21.9,65.4,pad=-.12);light(z,22.4,66.4,3.0,.38,WARM);obj(z,'s4_keepsign',28.0,57.8,pad=-.06)
    for x,y in((21.2,61.0),(28.4,64.6)): obj(z,'s4_weeds%d'%(x<25),x,y,pad=-.20)
    for x,y in((12.4,30.4),(37.4,42.6),(17.4,50.8),(34.6,24.6)): obj(z,'s4_lamp4',x,y,pad=.0);light(z,x+.3,y+.4,3.4,.30,WARM)
    for i,(x,y) in enumerate(((9.0,24.6),(16.2,20.2),(33.0,18.6),(41.4,31.6),(43.4,38.8),(8.0,41.0),(14.2,45.6),(27.6,54.2),(36.2,49.6),(19.6,40.8),(29.6,29.0),(21.0,27.2),(31.0,43.4),(7.0,33.6),(39.8,46.8))): obj(z,'s4_weeds%d'%(i%3),x,y,pad=-.22)
    many(z,(('s4_culvert',38.6,27.4),('s4_fridge',12.0,37.4),('s4_trash',30.4,52.0),('s4_bricks',10.6,46.8),('s4_tires',37.8,36.2),('s4_trash',18.0,24.0)),-.14)
    for x,y in((19.4,54.0),(30.6,55.4),(18.0,17.6),(31.4,16.6)): obj(z,'s4_stake',x,y,pad=-.10)
    mat_(z,'tapefall',24.0,54.6,6.4,1.8);mat_(z,'tapefall',25.4,17.4,6.4,1.8,flip=1)
    for x,y,k in((16.4,33.6,{}),(33.0,33.2,{'flip':1}),(24.4,46.4,{}),(12.4,26.4,{'flip':1}),(39.4,33.0,{'turn':1}),(26.0,60.2,{}),(24.2,13.6,{'flip':1}),(21.6,22.4,{'turn':1}),(29.6,38.6,{})): z.decal(D+'lotpuddle.webp',x-(1.8 if k.get('turn') else 2.5),y-(2.5 if k.get('turn') else 1.8),x+(1.8 if k.get('turn') else 2.5),y+(2.5 if k.get('turn') else 1.8),**k)
    for x,y in((25,37),(25,58),(25,14)): light(z,x,y,4.0,.12,NIGHT)
    z.d['clue']='stone';z.edge(4.6,.42);z.d['dark']=0x07090d;return z
def z2():
    """로비와 번호 없는 우편함: 우비를 입은 여자의 안내 데스크, 숫자 대신 틈만 있는 우편함 벽, 갈라진 시멘트 속에서 드러난 승강기"""
    z=Z(2);K=keepof(z,[(43.8,23.3,1.0),(17.9,16.5,1.2),(45.7,26.1,1.0),(17.7,16.9,1.2)]);S=Slots(z,K);H=Slots(z)
    p=must(S.wall('s4_lift0',(10.4,3),'n',maxd=2.6),'승강기');light(z,p[0],p[1]+2.2,3.4,.46,BONE)
    for x in(15.6,19.8,24.0): wall_(S,z,'mailbank',(x,3),'n')
    for x in(17.7,21.9): light(z,x,5.6,3.0,.26,TUBE)
    obj(z,'s4_infodesk_w',9.4,17.4,pad=-.06);light(z,10.0,17.6,3.0,.40,BONE);obj(z,'s4_raincoat',7.0,15.2,pad=-.06);wall_(H,z,'ledclock',(3,17.4),'w',hang=1.8)
    for y in(8.6,14.6): wall_(S,z,'sealdoor%d'%(y>10),(3,y),'w')
    obj(z,'s4_bettable',24.6,21.4,pad=-.08);light(z,24.7,21.8,2.8,.44,WARM);[obj(z,'s4_labstool',x,y,pad=-.10) for x,y in((23.4,20.8),(25.6,22.2))]
    for x,y in((11.6,9.8),(24.6,9.8),(11.6,23.6),(24.6,26.0)): obj(z,'s4_pillar',x,y,pad=.04)
    wall_(S,z,'sofa',(3,22.4),'w')
    for x,y in((4.2,25.6),(31.4,4.3),(39.2,20.2)): obj(z,'s4_deadplant',x,y,pad=-.16)
    wall_(S,z,'mailbank',(42.0,19),'n');light(z,42.0,21.2,2.8,.26,TUBE);wall_(S,z,'sealdoor0',(46.4,19),'n');obj(z,'s4_umbstand',49.2,20.0,pad=-.06);mat_(z,'lotpuddle',46.4,27.0,4.0,2.9)
    for x,y in((18.0,11.6),(18.0,24.6),(29.0,14.8),(42.6,25.6)): tube(z,x,y,3.2,.20)
    z.d['clue']='steel';z.edge(3.2,.40);z.d['dark']=0x08090a;return z
def z3():
    """지연의 식당: 빈 숟가락을 드는 마네킹들, 바닥과 한 몸이 된 의자, 먹지 않으면 일어설 수 없다는 규칙판"""
    z=Z(3);K=keepof(z,[(78.5,42.5,1.4),(57.5,10.5,1.4),(37,40.5,1.4),(16.5,12.5,1.4)]);S=Slots(z,K);H=Slots(z);n=0
    def meal(x,y,k,who,ax='n'):
        """긴 상 하나와 앉은 이들. who = 자리마다 0(빈 의자)·1·2(마네킹)"""
        obj(z,'s4_dinetable%d_%s'%(k,ax),x,y,pad=-.06);P=((-.5,-.78,'s'),(.5,-.78,'s'),(-.5,.78,'n'),(.5,.78,'n')) if ax=='n' else ((-.78,-.5,'e'),(-.78,.5,'e'),(.78,-.5,'w'),(.78,.5,'w'))
        for w,(dx,dy,f) in zip(who,P): obj(z,'s4_boltchair_%s'%f if not w else 's4_maneat%d_%s'%(w-1,f),x+dx,y+dy,pad=-.08)
    for i,(x,y,k,w) in enumerate(((10.4,9.8,0,(1,0,2,0)),(10.4,14.6,1,(0,2,0,1)),(21.8,10.0,1,(2,1,0,0)),(22.4,14.8,0,(0,1,2,0)))): meal(x,y,k,w)
    for i,(x,y,k,w) in enumerate(((51.6,6.6,0,(0,2,1,0)),(51.6,11.6,1,(1,0,0,2)),(51.8,15.6,0,(0,0,2,1)),(62.8,6.8,1,(2,0,1,0)),(63.0,11.8,0,(0,1,0,2)))): meal(x,y,k,w)
    wall_(H,z,'ruleboard',(16.4,7),'n',hang=1.05);light(z,16.4,9.0,2.6,.42,BONE);wall_(H,z,'ruleboard',(57.4,3),'n',hang=1.05);light(z,57.4,5.0,2.6,.42,BONE);wall_(H,z,'ruleboard',(85.0,35),'n',hang=1.05)
    # 주방: 북쪽은 통로가 뚫려 구석에 하나, 불과 물은 서쪽 벽에
    wall_(S,z,'range',(32.2,35),'n');wall_(S,z,'range',(30,38.6),'w');wall_(S,z,'sink',(30,41.0),'w');wall_(S,z,'fridgebig',(30,43.6),'w');wall_(H,z,'potrail',(30,41.0),'w',hang=1.9)
    obj(z,'s4_serve0_n',40.4,37.6,pad=-.06);obj(z,'s4_traycart',34.4,43.4,pad=-.08);light(z,32.4,38.2,3.0,.38,WARM);light(z,40.6,38.8,2.6,.30,BONE)
    # 배식구
    wall_(S,z,'serve0',(73.4,35),'n');wall_(S,z,'serve1',(71,39.0),'w');wall_(S,z,'serve0',(71,42.6),'w');wall_(S,z,'fridgebig',(71,46.4),'w');obj(z,'s4_traycart',82.6,37.8,pad=-.08);meal(80.4,47.0,1,(1,2,0,0));light(z,73.4,41.0,3.2,.36,BONE);light(z,80.6,47.4,2.8,.28,TUBE)
    # 복도: 안내대와 식권함, 벽에 붙어 줄지어 선 의자
    obj(z,'s4_hoststand',9.2,22.6,pad=-.06);light(z,9.4,23.2,2.8,.36,BONE)
    for a,x in(('ticketbox',27.0),('water',34.6),('ticketbox',68.0),('water',88.4)): wall_(S,z,a,(x,21),'n')
    for x in(29.4,30.5,31.6,38.0,39.1,40.2): obj(z,'s4_boltchair_s',x,21.9,pad=-.06)
    floorno(H,4,(5.4,21),'n')
    for x,y in((16.4,14.6),(16.8,24.8),(34.0,24.8),(50.6,24.8),(68.0,24.8),(86.0,24.8),(57.4,13.4),(37.2,38.0)): tube(z,x,y,3.2,.22)
    z.d['clue']='steel';z.edge(3.0,.42);z.d['dark']=0x080b0a;return z
def z4():
    """2층 경비실: 꺼진 화면을 지키는 책상, 안에서 잠근 철문, 숙직실 침상 곁에 아껴 둔 마지막 과자. 복도 벽은 구하지 못한 얼굴들을 흉내 낸다"""
    z=Z(4);K=keepof(z,[(47,7.5,1.4),(30.5,31,1.4),(13,7.5,1.4),(11.6,6.5,1.0)]);S=Slots(z,K);H=Slots(z)
    p=wall_(S,z,'cctvdesk',(9.0,3),'n');obj(z,'s4_guardchair_n',p[0]+.2,p[1]+1.25,pad=-.08);light(z,p[0],p[1]+1.2,3.0,.44,TUBE);wall_(H,z,'keyrack',(12.4,3),'n',hang=1.35);wall_(S,z,'locker0',(14.8,3),'n');wall_(S,z,'locker1',(16.2,3),'n');wall_(S,z,'shutdoor',(6,8.6),'w');light(z,8.0,8.8,2.4,.24,RED);obj(z,'s4_ext',18.8,4.0,pad=-.02)
    # 숙직실
    wall_(S,z,'cot',(23,28.0),'w');wall_(S,z,'lastsnack',(23,30.2),'w');light(z,24.6,29.8,2.8,.44,WARM);wall_(S,z,'locker0',(23,33.6),'w');wall_(S,z,'locker1',(23,35.0),'w');obj(z,'s4_guardchair_e',26.8,34.6,pad=-.08)
    # 창고
    for x in(44.6,49.4): wall_(S,z,'toolshelf',(x,3),'n')
    wall_(S,z,'toolshelf',(41,7.4),'w');obj(z,'s4_crowbar',46.6,5.4,pad=-.20);light(z,46.6,5.6,2.6,.44,BONE);obj(z,'s4_cone0',51.0,9.6,pad=-.04);obj(z,'s4_cone1',51.6,4.6,pad=-.04)
    # 복도 벽에 부풀어 오른 얼굴들
    n=0
    for x in(5.8,24.6,31.4,37.8,53.6,57.6): n+=bool(H.wall('s4_facewall%d'%(n%2),(x,14),'n',maxd=2.6,hang=.12))
    assert n>=4,n
    for x in(24.6,37.8,55.6): light(z,x,15.8,2.8,.26,RED)
    floorno(H,2,(8.6,14),'n');wall_(H,z,'exitlight',(59.6,14),'n',hang=2.5)
    for x,y in((13.6,17.8),(29.0,17.8),(46.0,17.8),(57.0,18.2),(11.6,9.6),(31.4,31.2)): tube(z,x,y,3.2,.20)
    z.d['clue']='steel';z.edge(2.8,.42);z.d['dark']=0x07090b;return z
def z5():
    """3층 수아의 서고: 책 대신 기억이 담긴 유리병이 꽂힌 서가, 붉은 실로 이름을 수놓던 수틀, 그리고 스스로 갈라져 길을 내준 책장"""
    z=Z(5);C,R,L,at,en,ex,way=rooms(z);K=keepof(z,(),1.2);S=Slots(z,K);H=Slots(z);n=0;busy={en,ex,27,26,37};seat=33;island=set()
    for i,q in enumerate(R):
        x,y=q['x'],q['y']
        if i==ex: continue   # 갈라진 책장 자리
        for t in((1.2,3.3,5.0) if (x+3,y-1) not in C else (1.0,5.0)): n+=bool(S.wall('s4_memshelf%d'%((i+int(t))%3),(x+t,y),'n',maxd=1.2,gap=.03,room=(x,y,6,6)))
        had=sum(1 for q in z.d['props'] if q[0].startswith('s4_memshelf') and x-.6<q[1]<x+6.6 and y-.6<q[2]<y+6.6)
        if (x-1,y+3) not in C and (i%3!=1 or not had):
            for t in(2.6,4.7) if had else (1.2,3.3,5.0): n+=bool(S.wall('s4_memshelf%d'%((i+1+int(t))%3),(x,y+t),'w',maxd=1.4,gap=.03,room=(x,y,6,6)))
        if not any(q[0].startswith('s4_memshelf') and x-.6<q[1]<x+6.6 and y-.6<q[2]<y+6.6 for q in z.d['props']): obj(z,'s4_memshelf%d_n'%(i%2),x+1.25,y+1.45,pad=-.04);island.add(i);n+=1   # 두 벽이 다 뚫린 방: 구석에 세운 서가
    assert n>=60,n
    # 수아의 자리: 수틀과 실패 탁자, 바닥에 이름을 적는 붉은 실
    x,y=R[seat]['x'],R[seat]['y'];mat_(z,'redthread',x+3.1,y+3.6,5.6,4.2);obj(z,'s4_embframe_w',x+1.7,y+4.3,pad=-.06);obj(z,'s4_spooltable',x+4.4,y+2.1,pad=-.08);obj(z,'s4_bottles0',x+4.2,y+4.6,pad=-.06);light(z,x+3.0,y+3.4,3.2,.46,BONE)
    must(S.wall('s4_splitcase',(R[ex]['x']+3,R[ex]['y']),'n',maxd=4,room=(R[ex]['x'],R[ex]['y'],6,6)) or S.wall('s4_splitcase',(R[ex]['x'],R[ex]['y']+3),'w',maxd=4,room=(R[ex]['x'],R[ex]['y'],6,6)),'갈라진 책장');light(z,R[ex]['x']+2.4,R[ex]['y']+2.6,3.2,.44,WARM)
    lit=0
    for j,i in enumerate(k for k in range(len(R)) if k not in busy|{seat}):
        x,y=R[i]['x'],R[i]['y'];k=j%7
        if k==0: obj(z,'s4_readdesk_n',x+3.0,y+2.9,pad=-.06);obj(z,'s4_artstool',x+3.0,y+4.0,pad=-.08);light(z,x+3.0,y+3.2,2.6,.42,WARM);lit+=1
        elif k==2: obj(z,'s4_bottles%d'%(j//7%2),x+4.5,y+4.6,pad=-.06);obj(z,'s4_bookpile0',x+1.5,y+4.7,pad=-.06)
        elif k==3: i in island or obj(z,'s4_libladder_n',x+2.2,y+1.05,pad=-.06);obj(z,'s4_bookpile1',x+4.7,y+4.4,pad=-.06)
        elif k==5: obj(z,'s4_bookpile%d'%(j//7%2),x+4.6,y+1.7,pad=-.06);obj(z,'s4_bottles1',x+1.6,y+4.5,pad=-.06)
    floorno(H,3,(R[en]['x']+4.9,R[en]['y']),'n') if (R[en]['x']+3,R[en]['y']-1) not in C else floorno(H,3,(R[en]['x'],R[en]['y']+1.0),'w')
    for i in way[3::4]:
        if lit>=13: break
        light(z,R[i]['x']+3,R[i]['y']+3,2.8,.20,NIGHT if i%2 else BONE);lit+=1
    z.d['clue']='wood';z.edge(2.2,.36);z.d['dark']=0x0a0705;return z
def z6():
    """5층 그림 복도: 지나가는 사람들의 얼굴이 이미 그려져 걸렸다. 유리벽 앞에서 지도만 쥔 초상, 덮어 둔 결혼사진"""
    z=Z(6);K=keepof(z,[(61,29.5,1.4),(45,7.5,1.4),(29,29.5,1.4),(13,7.5,1.4),(11.65,7.55,1.0),(28.4,30.6,1.0)]);S=Slots(z,K);H=Slots(z);n=0
    for i,x in enumerate((5.0,22.6,27.2,31.8,36.4,53.2,57.8,62.4,67.0,71.6)):
        p=H.wall('s4_portrait%d'%((i*5+(i//6)*2)%6),(x,14),'n',maxd=1.8,hang=1.05)
        if p: n+=1;light(z,p[0],15.6,2.1,.34,BONE) if i%2 else None
    assert n>=8,n
    for x in(24.9,34.1,55.5,64.7): obj(z,'s4_rope_n',x,16.2,pad=-.02)
    for x in(29.5,60.1): obj(z,'s4_gallerybench_n',x,19.6,pad=-.04)
    # 화실
    obj(z,'s4_easel0_n',8.6,6.6,pad=-.10);obj(z,'s4_easel1',16.6,7.0,pad=-.10);obj(z,'s4_artstool',9.6,8.4,pad=-.06);wall_(S,z,'painttable',(6,9.2),'w');wall_(S,z,'canvases',(17.4,3),'n');wall_(H,z,'portrait2',(9.6,3),'n',hang=1.05);wall_(H,z,'portrait4',(13.4,3),'n',hang=1.05);mat_(z,'paintspots',9.6,8.2,4.6,3.3);mat_(z,'paintspots',16.6,8.6,3.8,2.7,flip=1);light(z,9.4,7.6,3.0,.40,WARM);light(z,16.6,7.8,2.6,.30,BONE)
    # 결혼사진을 들여다보던 밤
    obj(z,'s4_wedtable_n',24.4,28.4,pad=-.06);obj(z,'s4_artstool',24.4,29.6,pad=-.06);light(z,24.5,28.9,2.6,.46,WARM);wall_(S,z,'canvases',(22,31.6),'w');obj(z,'s4_glasspane_n',32.8,28.2,pad=-.02);light(z,32.8,29.6,2.4,.24,NIGHT)
    # 전시실과 유리벽 방
    for i,x in enumerate((40.8,44.6,48.6)): wall_(H,z,'portrait%d'%((i*2+1)%6),(x,3),'n',hang=1.05);light(z,x,4.8,2.0,.30,BONE)
    obj(z,'s4_gallerybench_n',47.6,9.6,pad=-.04);obj(z,'s4_easel0_w',41.0,9.2,pad=-.10)
    obj(z,'s4_glasspane_w',58.6,28.6,pad=-.02);obj(z,'s4_easel1',56.4,28.8,pad=-.10);light(z,57.0,29.4,2.6,.40,BONE);wall_(S,z,'canvases',(54,31.8),'w');obj(z,'s4_glasspane_n',64.8,28.0,pad=-.02);mat_(z,'paintspots',57.0,31.4,3.8,2.7)
    floorno(H,5,(74.8,14),'n')
    z.d['clue']='wood';z.edge(2.6,.42);z.d['dark']=0x0b0908;return z
def hole(z,x,y,w=6.0,h=5.0,**k):
    """꺼진 바닥: 가운데로는 못 지나간다"""
    mat_(z,'floorhole',x,y,w,h,**k);z.solid(x-w*.31,y-h*.29,x+w*.31,y+h*.29)
def z7():
    """6층 무너지는 복도: 달리는 발뒤꿈치 바로 뒤에서 바닥이 꺼졌다. 구멍 둘레에 멈춰 선 발자국들"""
    z=Z(7);K=keepof(z,[(52,11.5,1.4),(33,39.5,1.4),(14.5,10,1.4)]);S=Slots(z,K);H=Slots(z)
    for x,y,k in((23.4,27.2,{}),(38.6,23.2,{'flip':1}),(64.4,26.8,{})): hole(z,x,y,**k)
    hole(z,10.4,14.0,4.8,4.0,flip=1);hole(z,55.6,14.0,4.6,3.8)
    for x,y in((14.4,25.0),(31.6,24.8),(47.6,26.0)): mat_(z,'runsteps',x,y,9.0,1.8)
    mat_(z,'runsteps',56.4,25.0,6.4,1.4)
    for k,x,y in((0,27.6,28.4),(1,19.4,23.2),(0,42.8,26.6),(1,35.0,27.4),(0,60.4,22.8),(1,68.6,24.2),(0,17.6,6.4),(1,34.6,43.0),(1,48.2,14.6)): obj(z,'s4_slab%d'%k,x,y,pad=-.14)
    for x,y in((30.6,21.4),(45.6,28.6),(70.6,28.8),(37.6,36.6),(19.6,13.6)): obj(z,'s4_brokecol',x,y,pad=-.02)
    for k,x,y in((0,20.0,28.6),(1,27.2,23.6),(0,43.0,21.6),(1,34.8,21.2),(0,60.0,29.0),(0,13.6,15.8),(1,58.2,9.4)): obj(z,'s4_cone%d'%k,x,y,pad=-.02)
    obj(z,'s4_lostshoe',44.4,24.4,pad=-.10);light(z,44.4,24.6,2.2,.42,BONE);obj(z,'s4_fallduct',50.8,22.2,pad=-.12);obj(z,'s4_fallduct',28.2,36.4,pad=-.12)
    for x in(4.6,34.6,66.6): S.wall('s4_firedoor',(x,20),'n',maxd=2.8)
    for x in(27.0,41.0,62.4,72.0): H.wall('s4_crackedwall',(x,20),'n',maxd=2.2,hang=.62)
    for side_,near in(('n',(17.6,3)),('w',(26,38.0)),('n',(47.4,6)),('w',(7,6.6))): H.wall('s4_crackedwall',near,side_,maxd=2.4,hang=.62)
    for x in(25.0,45.0,70.0):
        p=H.wall('s4_exitlight',(x,20),'n',maxd=2.6,hang=2.5)
        if p: light(z,p[0],21.8,2.6,.30,'#8ff0b0')
    floorno(H,6,(6.8,20),'n')
    for x,y in((9.6,24.6),(53.4,26.4),(12.6,8.6),(31.0,40.4),(51.4,9.6),(72.6,24.8)): tube(z,x,y,3.0,.20)
    z.d['clue']='stone';z.edge(3.0,.42);z.d['dark']=0x050607;return z
A.LC['#8ff0b0']=(.56,.94,.69)
def z8():
    """7층 지수의 집들: 판자로 지었다 허물고 또 짓는 작은 집들, 문 앞에 가지런한 신발 한 켤레, 정답만 적힌 완벽한 방"""
    z=Z(8);C,R,L,at,en,ex,way=rooms(z);K=keepof(z,[(24,60,1.3),(33,60,1.3)],1.2);S=Slots(z,K);H=Slots(z);busy={en,ex,0,1,7};lit=0;n=0;perf=way[-2];clue={at[(24,60)],at[(33,60)]}
    x,y=R[perf]['x'],R[perf]['y'];must(S.wall('s4_perfectroom',(x+1.2,y),'n',maxd=2,gap=.02,room=(x,y,6,6)) or S.wall('s4_perfectroom',(x,y+3),'w',maxd=4,room=(x,y,6,6)),'완벽한 방');light(z,x+2.2,y+2.6,3.2,.50,BONE)
    obj(z,'s4_garlicpot',R[ex]['x']+4.6,R[ex]['y']+1.4,pad=-.06);light(z,R[ex]['x']+4.4,R[ex]['y']+1.8,2.0,.36,WARM)
    KIND=('house','build','ruin','house','wood','house','ruin','draw')
    for j,i in enumerate(k for k in range(len(R)) if k not in busy|{perf}):
        x,y=R[i]['x'],R[i]['y'];k='draw' if i in clue else KIND[j%8];v=(j*2+j//8)%3;f='nw'[(j//3)%2]
        if k=='house':
            hx,hy=((x+2.0,y+1.9) if f=='n' else (x+1.7,y+2.1)) if j%4 else (x+4.2,y+1.8);obj(z,'s4_house%d_%s'%(v,f),hx,hy,pad=-.06);n+=1
            obj(z,'s4_homeshoes',hx+(.0 if f=='n' else 1.35),hy+(1.35 if f=='n' else .0),pad=-.14)
            if lit<12: light(z,hx+(.1 if f=='n' else 1.3),hy+(1.3 if f=='n' else .1),2.3,.38,WARM);lit+=1
            if j%3==0: obj(z,'s4_planks',x+4.3,y+4.6,pad=-.16)
        elif k=='build': obj(z,'s4_sawhorse',x+2.5,y+1.7,pad=-.10);obj(z,'s4_nailbucket',x+3.7,y+2.0,pad=-.08);obj(z,'s4_planks',x+4.3,y+4.5,pad=-.16);mat_(z,'sawdust',x+2.6,y+3.1,3.8,2.9)
        elif k=='ruin': obj(z,'s4_collapsed',x+2.0,y+2.0,pad=-.14);mat_(z,'sawdust',x+2.6,y+2.8,3.4,2.6,flip=1);obj(z,'s4_nailbucket',x+4.6,y+4.6,pad=-.08) if j%2 else None
        elif k=='wood': obj(z,'s4_planks',x+1.9,y+1.7,pad=-.16);obj(z,'s4_lantern',x+3.6,y+1.6,pad=-.04);light(z,x+3.6,y+1.8,2.2,.36,WARM) if lit<12 else None;lit+=1
        if k in('draw','build','wood') and j%9!=8:
            for t in(1.4,4.6) if k=='draw' else (1.4+3.2*(j%2),): side_=('n',(x+t,y),(x,y,6,6)) if (x+3,y-1) not in C else ('w',(x,y+t),(x,y,6,6));H.wall('s4_drawing',side_[1],side_[0],maxd=2.0,hang=1.2+.25*(t>3),room=side_[2])
    assert n>=14,n
    floorno(H,7,(R[en]['x']+4.9,R[en]['y']),'n')
    z.d['clue']='wood';z.edge(2.2,.36);z.d['dark']=0x0c0805;return z
def z9():
    """8층 기록실·9층 계산실: 천장에서 검은 비가 새는 판결의 책상, 그리고 칠판 가득한 점과 선이 한 방향으로만 뻗은 계산"""
    z=Z(9);K=keepof(z,[(34.3,9.6,1.1),(10.6,28.1,1.1)]);S=Slots(z,K);H=Slots(z);n=0
    for i,x in enumerate((4.4,6.4,8.4)): n+=bool(S.wall('s4_ledger%d'%(i%2),(x,21),'n',maxd=2.2,gap=.03))
    for i,y in enumerate((23.0,25.0,27.0)): n+=bool(S.wall('s4_ledger%d'%((i+1)%2),(3,y),'w',maxd=2.2,gap=.03))
    assert n>=5,n
    obj(z,'s4_recorddesk_n',12.8,25.2,pad=-.06);light(z,12.9,26.4,3.2,.46,BONE);mat_(z,'rainturn',12.6,29.6,6.0,4.0)
    for k,x,y in((0,15.6,29.4),(1,9.0,31.2),(0,17.2,24.0),(1,14.4,32.6)): obj(z,'s4_drip%d'%k,x,y,pad=-.06)
    # 9층
    for i,x in enumerate((28.4,31.4,34.4,37.4)): wall_(S,z,'chalk%d'%(i%2),(x,3),'n')
    for x in(29.9,36.0): light(z,x,5.4,2.8,.34,BONE)
    wall_(S,z,'chalk1',(25,6.6),'w');mat_(z,'dotlines',31.6,10.4,8.0,5.0);mat_(z,'dotlines',40.2,13.6,6.4,4.0,flip=1)
    for k,x,y,f in((0,29.6,12.6,'n'),(1,37.8,9.0,'n'),(0,42.2,12.4,'n'),(1,28.2,8.4,'w')): obj(z,'s4_calcdesk%d_%s'%(k,f),x,y,pad=-.06);obj(z,'s4_labstool',x+(.0 if f=='n' else 1.1),y+(1.1 if f=='n' else .0),pad=-.06)
    obj(z,'s4_lattice',41.2,8.6,pad=-.08);light(z,41.2,8.9,2.4,.40,NIGHT);obj(z,'s4_lattice',26.8,14.8,pad=-.08);light(z,26.9,15.0,2.0,.30,NIGHT)
    floorno(H,8,(15.8,21),'n') if (15,20) not in z.cells else floorno(H,8,(3,33.2),'w');floorno(H,9,(43.8,3),'n')
    for x,y in((6.6,30.6),(30.8,11.6),(37.8,8.9)): tube(z,x,y,2.8,.22)
    z.d['clue']='steel';z.edge(2.8,.42);z.d['dark']=0x07080a;return z
def z10():
    """10~12층: 반론이 날아드는 둥근 탁자, 아직 오지 않은 장례의 제단과 나란히 앉은 두 의자, 같은 미소로 손뼉 치는 객석"""
    z=Z(10);K=keepof(z,[(43.5,33.5,1.4),(42,34.35,1.0),(69.9,12,1.1)]);S=Slots(z,K);H=Slots(z);cx,cy=14.6,55.8
    obj(z,'s4_debate',cx,cy,pad=-.06);light(z,cx,cy+.6,3.6,.46,BONE)
    for k,dx,dy,f in((0,0,-2.5,'s'),(1,2.6,0,'w'),(1,-2.6,0,'e'),(0,0,2.5,'n')): obj(z,'s4_lectern%d_%s'%(k,f),cx+dx,cy+dy,pad=-.06)
    for x in(5.0,8.6): wall_(S,z,'chalk%d'%(x>6),(x,48),'n')
    for y in(52.0,55.4,58.8): wall_(S,z,'ledger%d'%(y>54 and y<57),(3,y),'w')
    # 11층 장례식장
    p=wall_(S,z,'altar',(43.6,26),'n');light(z,p[0],p[1]+1.6,3.2,.46,BONE)
    for x in(37.6,40.6,46.6,49.6): wall_(S,z,'wreath',(x,26),'n')
    for x in(40.0,42.4,45.0,47.4):
        for y in(30.4,31.7): obj(z,'s4_cushion0_n',x,y,solid=False) if not(41.6<x<46 and y>31.2) else None
    obj(z,'s4_twochairs_n',36.4,33.6,pad=-.06);light(z,36.4,34.0,2.6,.44,WARM)
    for x in(51.6,53.4): obj(z,'s4_cushion1_n',x,31.0,solid=False)
    # 12층 객석: 무대는 북쪽, 의자는 모두 무대를 본다
    q=must(H.wall('s4_curtain',(66.4,3),'n',maxd=2.4,hang=.02),'막');obj(z,'s4_stage_n',q[0],4.9,pad=-.04);z.put('s4_mic',q[0],5.0,up=16.6,sort=.4);spot(z,q[0],5.2,2.8,.50)
    H.wall('s4_curtain',(71.6,3),'n',maxd=2.4,hang=.02)
    for j,y in enumerate((9.4,11.6,13.8,16.0)):
        for i,x in enumerate((62.0,65.2,73.8)):
            if (x,y)!=(73.8,9.4): obj(z,'s4_seats%d_n'%((i*2+j)%3!=1),x,y,pad=-.06)
    for x,y in((63.6,12.6),(73.8,14.8)): light(z,x,y,3.0,.24,BONE)
    floorno(H,10,(19.6,48),'n') if (19,47) not in z.cells else floorno(H,10,(3,49.6),'w');floorno(H,11,(32.6,26),'n');floorno(H,12,(59,6.0),'w')
    for x,y in((7.6,61.6),(35.0,37.4),(51.0,34.6),(66.4,20.0)): light(z,x,y,3.0,.16,NIGHT)
    z.d['clue']='wood';z.edge(3.0,.42);z.d['dark']=0x0a0709;return z
def z11():
    """13층 후원자: 결혼사진 속의 사내가 앉은 책상. 양쪽 유리통에는 거둬들인 능력이 층층이 담겼고, 탁자 위에는 이 탑의 모형이 있다"""
    z=Z(11);S=Slots(z,[(17.25,17.25,3.6),(56.25,56.25,1.7),(43.5,40.5,1.4),(34.5,30.75,1.4)]);H=Slots(z)
    p=wall_(S,z,'bigwedding',(17.2,3),'n');obj(z,'s4_bigdesk_n',p[0],p[1]+3.3,pad=-.06);obj(z,'s4_bosschair_s',p[0],p[1]+2.0,pad=-.06);light(z,p[0],p[1]+1.4,2.8,.46,BONE);light(z,p[0],p[1]+4.4,3.0,.44,WARM);mat_(z,'patroncarpet',p[0],p[1]+7.0,9.0,7.0)
    for k,x,y in((0,10.2,6.8),(1,8.6,8.4),(2,21.8,5.9),(0,25.4,7.0)): obj(z,'s4_power%d'%k,x,y,pad=-.02)
    for x,y in((9.6,8.0),(23.7,7.2)): light(z,x,y,2.8,.40,'#c9a2ff')
    obj(z,'s4_chester0_e',7.4,13.2,pad=-.06);obj(z,'s4_chester1_w',11.0,13.4,pad=-.06);obj(z,'s4_towermodel',9.2,13.2,pad=-.06);light(z,9.3,13.4,2.8,.46,WARM)
    obj(z,'s4_chester0_w',27.0,13.2,pad=-.06);obj(z,'s4_chester1_e',23.4,13.4,pad=-.06)
    wall_(S,z,'capcabinet',(3,17.4),'w')
    z.put('s4_hang_chand',17.2,13.0);light(z,17.2,13.2,4.0,.34,WARM)
    # 앞방: 13층에 멈춘 승강기 앞
    wall_(S,z,'lift1',(48,49.4),'w');light(z,50.4,49.6,3.0,.38,BONE);wall_(S,z,'sofa',(48,54.4),'w');obj(z,'s4_deadplant',49.4,57.4,pad=-.16);obj(z,'s4_chester1_s',59.6,47.0,pad=-.06);obj(z,'s4_umbstand',61.8,49.4,pad=-.06);floorno(H,13,(61,45),'n');mat_(z,'patroncarpet',55.6,51.6,7.2,5.6)
    tube(z,55.8,50.2,3.4,.24,WARM);light(z,41.6,41.6,3.0,.16,WARM);light(z,36.4,33.4,3.0,.16,WARM)
    z.d['clue']='wood';z.edge(3.2,.42);z.d['dark']=0x0a0504;return z
A.LC['#c9a2ff']=(.78,.60,1.0)
def z12():
    """14층 벽 너머 신호: 아무 표식도 없는 시멘트 벽. 맨손으로 두드린 자국에서 물결처럼 번지는 신호를 따라간다"""
    z=Z(12);C,R,L,at,en,ex,way=rooms(z);K=keepof(z,[(6,42,1.3)],1.2);S=Slots(z,K);H=Slots(z);busy={en,ex,16,23,32};lit=0;n=0;knocked=set()
    # 두드린 자리: 지름길을 따라 한 방 걸러 하나
    for j,i in enumerate(way[1::2]):
        x,y=R[i]['x'],R[i]['y'];p=None
        for sd,near in((('n',(x+3,y)),('w',(x,y+3))) if j%2 else (('w',(x,y+3)),('n',(x+3,y)))):
            p=H.wall('s4_knock%d'%(j%2),near,sd,maxd=3.2,hang=.52,room=(x,y,6,6))
            if p: break
        if p:
            n+=1;knocked.add(i);q=(p[0],y+1.6) if sd=='n' else (x+1.6,p[1]);z.decal(D+'knockring.webp',max(x,q[0]-2.0),max(y,q[1]-2.0),max(x,q[0]-2.0)+4.0,max(y,q[1]-2.0)+4.0)
            if lit<8: light(z,*q,2.5,.34,BONE);lit+=1
    assert n>=7,n
    KIND=('cement','lamp','rebar','pipe','mix','door','reel','lamp')
    for j,i in enumerate(k for k in range(len(R)) if k not in busy):
        x,y=R[i]['x'],R[i]['y'];k=KIND[(j*3+j//8)%8]
        if i in knocked and k in('pipe','door'): k='cement' if k=='pipe' else 'reel'   # 두드린 벽 곁에는 배관·문을 달지 않는다(자국이 깃발처럼 보였다)
        elif k=='reel' and j%2: k='pipe'
        if k=='cement': obj(z,'s4_cement',x+4.4,y+1.6,pad=-.12)
        elif k=='lamp':
            f='sewn'[j%4];obj(z,'s4_worklamp%d_%s'%(j%2,f),x+4.5,y+4.4,pad=-.04)
            if lit<15: light(z,x+4.4+{'e':1.4,'w':-1.4}.get(f,0),y+4.4+{'s':1.2,'n':-1.4}.get(f,0),2.7,.40,BONE);lit+=1
        elif k=='rebar': obj(z,'s4_rebar',x+3.4,y+4.7,pad=-.12)
        elif k=='pipe': side(z,S,R,i,'pipes')
        elif k=='mix': obj(z,'s4_mixtub',x+1.8,y+4.4,pad=-.08);obj(z,'s4_cement',x+3.6,y+4.7,pad=-.12) if j%2 else None
        elif k=='door': side(z,S,R,i,'sealdoor%d'%(j%2))
        elif k=='reel': obj(z,'s4_reel',x+1.7,y+1.6,pad=-.08)
        if j%5==2: side(z,H,R,i,'speaker',hang=2.35)
    obj(z,'s4_phone',R[en]['x']+4.4,R[en]['y']+1.8,solid=False);light(z,R[en]['x']+4.4,R[en]['y']+1.9,1.8,.34,NIGHT)
    floorno(H,14,(R[en]['x']+4.9,R[en]['y']),'n') if (R[en]['x']+3,R[en]['y']-1) not in C else floorno(H,14,(R[en]['x'],R[en]['y']+1.0),'w')
    z.d['clue']='steel';z.edge(2.2,.36);z.d['dark']=0x08090a;return z
def z13():
    """15층 감정을 태우는 불: 장작 대신 앨범과 편지가 타는 큰 불 하나, 그 둘레로 무엇이 들었는지 잊은 상자들이 타고 있다"""
    z=Z(13);K=keepof(z,[(58,58.7,1.2),(30.5,30.9,1.6)]);S=Slots(z,K);cx,cy=30.5,24.8
    mat_(z,'burnphotos',cx+.4,cy+3.0,7.0,5.3);z.decal('assets/r1620/decal/embers.webp',cx-3.6,cy-2.6,cx+3.6,cy+3.0);obj(z,'s4_pyre',cx,cy,pad=-.04);flame(z,3,cx-.10,cy+.10,up=.42,sort=.2);flame(z,0,cx-1.0,cy+.40,up=.26,sort=.4,q=2);flame(z,0,cx+.95,cy+.45,up=.26,sort=.4,q=4);light(z,cx,cy+1.2,6.0,.50,FIRE)
    for i in range(9):
        a=math.radians(100+i*40+(i%2)*7);r=16.6+1.6*(i%3);x,y=cx+r*math.cos(a),30.5+r*math.sin(a)
        if math.hypot(x-52,y-52)<6.5 or math.hypot(x-30.2,y-5.8)<5: continue
        b='s4_firebox' if i%3 else 's4_charbeam%d'%(i//3%2);obj(z,b,x,y,pad=-.06);z.decal('assets/r1620/decal/embers.webp',x-1.8,y-1.4,x+1.8,y+1.6,**({'flip':1} if i%2 else {}));flame(z,1 if i%3 else 2,x,y+.05,up=.28 if i%3 else .16,sort=.15,q=i);light(z,x,y+.6,3.0,.40,FIRE)
    wall_(Slots(z),z,'burniron',(30.4,3),'n')
    for d in(-1.6,1.6): flame(z,1,30.2+d,4.35,up=.0,sort=.2,q=int(d>0)*3)
    light(z,30.2,5.4,3.6,.46,FIRE)
    obj(z,'s4_bag',60.3,58.6,pad=-.06);light(z,60.4,59.2,2.6,.44,BONE)
    for x,y in((24.4,33.6),(37.0,36.4),(33.6,20.0),(18.6,24.2),(44.0,27.6)): obj(z,'s4_album',x,y,solid=False)
    for x,y,k in((24.0,35.4,{}),(41.4,34.4,{'flip':1}),(16.2,30.6,{'flip':1}),(45.2,20.8,{}),(33.0,47.4,{})): mat_(z,'burnphotos',x,y,5.0,3.8,**k)
    for x,y,w in((20.4,41.6,8.0),(40.4,13.4,7.6),(47.4,41.0,7.4),(12.6,18.6,7.0)): mat_(z,'ashdrift',x,y,w,w*.74)
    light(z,62.0,62.4,3.0,.18,BONE)
    z.d['clue']='wood';z.edge(4.6,.44);z.d['dark']=0x0b0403;return z
def z14():
    """16층 의자 열여섯: 둥글게 놓인 의자 열여섯. 정면 거울에는 한 사람만 남으라는 문장이 떠 있고, 문간에는 아직 온기가 남은 국 그릇"""
    z=Z(14);S=Slots(z,[(17.25,17.25,3.6),(56.25,56.25,1.7),(43.5,40.5,1.4),(34.5,30.75,1.4)]);H=Slots(z);cx,cy=17.25,17.25
    z.decal(D+'chairring.webp',cx-12.35,cy-12.35,cx+12.35,cy+12.35)
    for k in range(16): a=math.radians(22.5*k);obj(z,'s4_c16_%02d'%((k+4)%16),cx+10.45*math.cos(a),cy+10.45*math.sin(a),pad=-.06)
    p=wall_(S,z,'tallmirror',(17.2,3),'n');light(z,p[0],p[1]+1.6,3.4,.48,RED);spot(z,cx,cy,4.6,.42)
    for k in range(0,16,4): a=math.radians(22.5*k+45);light(z,cx+9.6*math.cos(a),cy+9.6*math.sin(a),3.2,.24,BONE)
    # 앞방: 의자가 그려진 승강기와 배달을 마친 자리
    wall_(S,z,'lift1',(48,49.4),'w');light(z,50.4,49.6,3.0,.38,BONE);floorno(H,16,(61,45),'n');obj(z,'s4_bag',58.4,49.0,pad=-.06);obj(z,'s4_soup',57.0,49.6,pad=-.06);mat_(z,'receiptcut',57.4,51.0,3.0,2.4);light(z,57.6,49.8,2.8,.46,WARM)
    wall_(S,z,'sealdoor0',(48,53.6),'w');wall_(S,z,'sealdoor1',(48,56.0),'w');tube(z,54.6,54.4,3.2,.22);light(z,41.6,41.6,3.0,.16,NIGHT);light(z,36.4,33.4,3.0,.16,NIGHT)
    z.d['clue']='steel';z.edge(3.2,.42);z.d['dark']=0x07080a;return z
TONE={1:(70,(.92,1.0,1.10),(200,208,220)),2:(74,(.98,1.0,1.02),(214,218,220)),3:(74,(.98,1.02,.98),(216,220,212)),4:(66,(.94,1.0,1.06),(200,208,216)),5:(64,(1.08,.98,.88),(220,204,186)),6:(68,(1.05,1.0,.93),(222,212,196)),7:(70,(.98,1.0,1.02),(208,210,212)),8:(68,(1.10,.98,.84),(224,206,180)),9:(68,(.95,1.0,1.05),(206,212,218)),10:(64,(1.03,.98,1.0),(214,204,208)),11:(62,(1.10,.95,.88),(224,196,182)),12:(76,(1.0,1.0,1.0),(212,212,210)),13:(62,(1.12,.94,.84),(224,192,172)),14:(72,(.97,1.0,1.04),(208,212,218))}
EXTRA={}   # 구역마다 비울 자리(기본: 입구·출구·저장·상자·단서)
FIX={1:('towerfront','lamp4','scooter'),2:('pillar',),3:(),4:(),5:('memshelf','embframe','spooltable'),6:('rope',),7:(),8:(),9:(),10:('debate','lectern','stage','mic','cushion'),11:('bigdesk','bosschair','power','chester','towermodel'),12:(),13:('fire','pyre','firebox','charbeam'),14:('c16',)}
def zones(tab):
    import setkit as K
    for k,(L,h,w) in TONE.items(): i='sz115-S04-%d'%k;LOOK[i]=K.tint(NAME[k],L,h,w)
    return [(lambda z:relax(z,keepof(z,EXTRA.get(i,())),FIX[i],tie=.45 if i==8 else .10))(globals()['z%d'%i]()) for i in range(14,0,-1)]
