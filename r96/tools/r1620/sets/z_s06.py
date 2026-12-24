# S-06 (뒤 열두 구역) 검은 명령선 ← 원룸 ← 코어 파편 ← 무수한 도약 ← 무인도 벙커 ← 눈밭의 기체 ← 얼음 밑 벙커 ← 되풀이되는 사흘 ← 제3 대피소 ← 의료 지원반 ← 탄약 창고 ← 위쪽 통로
from setkit import *
from setkit import Slots as Slots_
from maze import info
PACK=[(r's6_(console|bigscreen|hang_cable|truss|warmech|snow|meter)','reset30'),(r's6_(irondoor|ventwin|roomdesk|futon|fridge|shoes|rack|holo|core|pad|farecho|vaultdoor|intercom|seapic)','reset31'),(r's6_(bunk|canshelf|dinette|cradle|ration|target|riflebench|hatch|warboard|worldscreen|moving|deaddrone|finalhatch)','reset32'),(r's6_(blastdoor|cot|partition|waterdrum|med|sort|iv|tvset)','reset33'),(r's6_','reset34')]
CAP={23:0x1c2026,22:0x4a4030,21:0x222a34,20:0x26282e,19:0x2c352f,18:0x35464c,17:0x27313a,16:0x2c312e,15:0x2e2d29,14:0x3a453f,13:0x2b2924,12:0x20282c}
NAME={23:'deadcontrol',22:'oneroom',21:'corearchive',20:'leapstreet',19:'islandbunker',18:'greensnow',17:'icebunker',16:'threedays',15:'refuge3',14:'medwait',13:'ammostore',12:'upperpass'}
LOOK={'sz115-S06-%d'%i:f for i,f in NAME.items()}
D='assets/r1620/decal/';WARM='#ffc07a';BONE='#ffe6c4';COLD='#a9c4e8';CYAN='#7fdcf0';RED='#ff6a4a';GREEN='#7ff0b8'
LC={WARM:(1,.72,.42),BONE:(1,.86,.66),COLD:(.66,.80,1.0),CYAN:(.42,.86,1.0),RED:(1,.36,.24),GREEN:(.42,1.0,.72)}
class Slots(Slots_):
    def wall(s,art,near,side=None,**k):   # 자리는 벽선으로 적는다: 물건이 벽에서 나온 만큼은 거리로 치지 않는다
        if side and 'room' not in k: k['maxd']=k.get('maxd',2.5)+.4;near=(near[0],near[1]+1.3) if side=='n' else (near[0]+1.3,near[1])
        return super().wall(art,near,side,**k)
def Z(n,**k):
    z=Zone('sz115-S06-%d'%n,look='sz115-S06-%d'%n,cap={'color':CAP[n],'plain':1},**k);z.d['hide']=['r99:tree','r117:scene'];return z
def light(z,x,y,r=2.6,a=.28,c=BONE): z.lamp(None,x,y,min(8,r),LC[c]);z.glow(x,y,r*1.05,r*.82,c,a)
def cage(z,x,y,r=3.0,a=.20,c=WARM): z.put('s6_hang_cage',x,y);light(z,x+.05,y+.1,r,a,c)
def mat_(z,name,cx,cy,w,h,**k): z.decal(D+name+'.webp',cx-w/2,cy-h/2,cx+w/2,cy+h/2,**k)
def must(p,*a): assert p,a;return p
def keepof(z,extra=(),r=1.55):
    """입구·출구·저장·상자·단서·기억 조각 둘레는 비운다(geo 에서 읽음)"""
    g=z.g;K=[(p[0],p[1],r) for p in g.get('keep',[])]+list(extra)
    for k in('entry','exit','safe','save'):
        p=g.get(k)
        for q in (p if isinstance(p,list) and p and isinstance(p[0],(list,dict)) else [p]):
            if q: K.append(((q['x'],q['y']) if isinstance(q,dict) else (q[0],q[1]))+(1.7,))
    return K
def z23():
    """무너진 중앙 통제실: 왼쪽은 내가 쥔 기계, 오른쪽은 거부당한 기계. 가운데 단에서 검은 명령선이 바닥을 갉아 나간다"""
    z=Z(23);S=Slots(z,[(17.5,17,2.4),(56.25,56.25,1.7),(43.5,40.5,1.4),(34.5,30.75,1.4)]);H=Slots(z)
    mat_(z,'cmdlines',17.5,17.4,19.5,14.2);must(H.wall('s6_bigscreen',(17.4,3),'n',hang=.62,maxd=1.5),'화면')
    for k,x in((0,10.6),(1,13.2),(0,21.6),(1,24.2)): obj(z,'s6_console%d_n'%k,x,6.7,pad=-.10)
    light(z,13.2,8.2,3.4,.30,CYAN);light(z,21.8,8.2,3.4,.32,RED)
    for k,y in((1,8.6),(0,9.6),(0,12.4),(1,21.4),(0,22.4)): S.wall('s6_rack%d'%k,(3,y),'w',maxd=2.5)
    must(S.wall('s6_console1',(3,16.4),'w',maxd=2.5),'서쪽 책상')
    for k,x,y in((0,8.4,13.6),(1,27.9,16.6),(0,24.4,26.0)): z.put('s6_hang_cable%d'%k,x,y);z.solid(x-.34,y-.34,x+.34,y+.34)
    obj(z,'s6_truss0',7.6,25.9,pad=-.06);obj(z,'s6_truss1',9.45,26.05,pad=-.06);obj(z,'s6_truss2',11.75,25.85,pad=-.10);obj(z,'s6_truss1b',26.9,21.6,pad=-.06)
    light(z,17.5,14.2,4.2,.18,BONE);light(z,10.4,24.2,3.0,.15,COLD);light(z,27.0,14.8,2.8,.16,RED)
    # 계단 밑 앞방: 끊긴 관제 책상과 떨어진 도리
    must(S.wall('s6_console0',(48,49.4),'w'),'앞방 책상');S.wall('s6_rack0',(48,51.6),'w');S.wall('s6_rack1',(48,47.2),'w');obj(z,'s6_truss1b',56.6,48.2,pad=-.06);light(z,50.4,49.8,3.0,.24,CYAN);light(z,55.4,52.6,3.0,.16);cage(z,41.6,41.6,2.8,.16);cage(z,34.4,33.0,2.8,.14)
    z.d['clue']='steel';z.edge(3.2,0.52);z.d['dark']=0x05060a;return z
def z22():
    """스무 살의 원룸: 복도에 늘어선 철문, 내가 열지 못하던 문, 그리고 약병이 놓인 좁은 방"""
    z=Z(22);K=keepof(z,[(14.66,8.45,1.0),(15.65,9.8,1.0),(27.5,32.3,1.0),(24.5,21,1.1),(29.5,34,1.5),(13.5,9,1.5)]);S=Slots(z,K);H=Slots(z)
    must(S.wall('s6_irondoor',(12.8,3),'n',maxd=1.5),'철문');mat_(z,'shoemat',12.9,4.6,1.7,1.0);S.wall('s6_shoes',(14.4,3),'n',maxd=2.0);H.wall('s6_ventwin',(17.6,3),'n',maxd=2,hang=1.05);H.wall('s6_ventwin',(6,8.0),'w',maxd=2,hang=1.05);light(z,13.2,5.4,3.0,.34)
    S.wall('s6_moving1',(9.4,3),'n');S.wall('rg_wbench',(6,11.6),'w',maxd=2.6)
    for x in(20.8,26.2,31.6,40.4): must(S.wall('s6_irondoor',(x,17),'n',maxd=2.4),x);mat_(z,'shoemat',x+.1,18.5,1.6,.95)
    for x in(23.5,34.0,37.6): H.wall('s6_ventwin',(x,17),'n',maxd=2,hang=1.05)
    S.wall('s6_shoes',(22.3,17),'n',maxd=1.6);S.wall('s6_shoes',(33.1,17),'n',maxd=1.6);S.wall('s6_moving0',(28.7,17),'n',maxd=1.6,gap=.05)
    # 좁은 방: 서쪽 벽을 따라 책상·냉장고, 창 밑에 이부자리
    must(S.wall('s6_roomdesk',(24,30.4),'w',maxd=2.5),'책상');must(S.wall('s6_fridge',(24,33.0),'w',maxd=2.5),'냉장고');obj(z,'s6_futon_w',25.6,35.3,pad=-.06);H.wall('s6_ventwin',(24,35.4),'w',maxd=2,hang=1.0);mat_(z,'shoemat',30.0,28.7,1.8,1.0);obj(z,'s6_shoes_n',28.4,28.6,pad=.0)
    light(z,26.0,31.0,2.6,.40);light(z,29.8,33.6,3.0,.20,WARM)
    for x,y in((9.6,20.6),(18.6,21.2),(29.0,21.2),(39.0,20.8)): cage(z,x,y,2.9,.20)
    z.d['clue']='wood';z.edge(2.6,0.45);z.d['dark']=0x0a0806;return z
def z21():
    """코어 파편의 기록: 도약 발판의 설계가 떠 있는 투사대, 겹친 두 서명, 그리고 아직 식지 않은 적 코어의 조각"""
    z=Z(21);K=keepof(z,[(44.6,22.5,1.0),(18.56,15.4,1.0),(44.8,21.8,1.0),(16.4,13.7,1.0),(6.75,6.75,1.9),(43.5,24.75,1.6)]);S=Slots(z,K);H=Slots(z)
    mat_(z,'planrings',12.6,14.4,9.4,9.4);obj(z,'s6_holotable',12.6,14.4,pad=-.08);light(z,12.8,15.0,4.2,.34,CYAN)
    for k,x in((0,10.6),(1,11.7),(0,15.6),(1,16.7),(0,20.2),(1,21.3),(1,26.6)): must(S.wall('s6_rack%d'%k,(x,3),'n',maxd=2.2,gap=.04),x)
    for k,y in((0,10.4),(1,11.4),(0,18.0),(1,19.0)): S.wall('s6_rack%d'%k,(3,y),'w',maxd=2.2,gap=.04)
    obj(z,'s6_console0_n',24.2,11.8,pad=-.10);obj(z,'s6_console1_n',26.9,11.8,pad=-.10);light(z,25.4,13.4,3.0,.24,COLD);S.wall('s6_console0',(3,15.4),'w',maxd=2.0)
    z.put('s6_hang_cable0',28.0,7.0);z.solid(27.7,6.7,28.3,7.3);z.put('s6_hang_cable1',20.6,20.8);z.solid(20.3,20.5,20.9,21.1);mat_(z,'cmdlines',20.6,21.0,8.4,6.0)
    obj(z,'s6_coreshard',41.6,19.2,pad=-.04);mat_(z,'cmdlines',41.6,19.3,6.4,4.6);light(z,41.8,19.9,3.0,.42,RED);S.wall('s6_rack0',(45.9,16),'n',maxd=2)
    for x,y in((6.4,8.6),(20.0,8.4),(28.6,21.6),(35.4,21.4)): cage(z,x,y,3.0,.18,COLD if x<30 else WARM)
    z.d['clue']='steel';z.edge(3.0,0.48);z.d['dark']=0x060a10;return z
def z20():
    """무수한 시간 도약: 갈림길마다 도약 발판이 닳아 가고, 다시 들른 방들이 토막토막 겹친다. 같은 두 사람이 모르는 얼굴로 스쳐 간다"""
    z=Z(20);_,C,R,at,L=info(z.id);K=keepof(z,[(51,51,1.4),(15,42,1.4),(24,42,1.4),(33.25,24.25,1.7),(15.25,51.25,1.6),(69.25,6.25,1.6)],1.2);S=Slots(z,K);H=Slots(z);rm=lambda i:(R[i]['x'],R[i]['y'],6,6)
    from maze import path
    a=at[(int(z.g['entry'][0]),int(z.g['entry'][1]))] if not isinstance(z.g['entry'],dict) else at[(int(z.g['entry']['x']),int(z.g['entry']['y']))];b=at[(15,33)];way=path(L,a,b);busy={a,b,at[(33,24)],at[(15,51)],at[(69,6)],at[(51,51)],at[(15,42)],at[(24,42)]}
    side=[i for i in range(len(R)) if i not in busy];fork=[i for i in side if len(L[i])>=3];onway=[i for i in way if i not in busy];pads=[]
    for i in onway+fork:   # 발판은 길 위에서 셋 건너 하나, 서로 두 칸 넘게
        x,y=R[i]['x'],R[i]['y']
        if len(pads)<9 and all(abs(x-u)+abs(y-v)>=18 for u,v in pads): pads.append((x,y))
    for k,(x,y) in enumerate(pads): q=(0,1,3,2)[k%4];z.put('s6_pad%d'%q,x+2.5,y+2.5);z.solid(x+1.45,y+1.45,x+3.55,y+3.55);mat_(z,'timecrack',x+3.3,y+3.4,7.6,3.4,**({'flip':1} if k%2 else {}));light(z,x+2.7,y+2.9,2.8,.32 if q!=2 else .26,CYAN if q!=2 else RED) if k<9 else None
    P={at[(int(x+3),int(y+3))] for x,y in pads};rest=[i for i in side if i not in P]
    # 앞서 들렀고 뒤에 다시 들를 방의 토막들: 사흘마다 똑같은 물건
    A=['s6_medchair1','s6_irondoor','s6_ammorack1','s6_warboard','s6_cot1','s6_medshelf0','s6_moving0','s6_vaultdoor','s6_partition0','s6_canshelf','s6_console1','s6_target','s6_fridge','s6_bunk','s6_moving1','s6_crates0'];n=0;last=None
    for j,i in enumerate(rest):
        x,y=R[i]['x'],R[i]['y']
        for t in range(6):
            art=A[(j*5+t*3)%len(A)]
            if art==last: continue
            if S.wall(art,(x+3,y+1),None,maxd=4.6,room=rm(i),clear=2): last=art;n+=1;break
    assert n>=26,n
    E=[i for i in rest if len(L[i])>=2][::3][:8]
    for j,i in enumerate(E):   # 셋에 하나는 마주 섰으나 서로 알아보지 못하는 둘
        x,y=R[i]['x'],R[i]['y'];[obj(z,'s6_farecho%d'%k,x+dx,y+dy,pad=-.12) for k,dx,dy in (((0,3.4,3.6),),((1,3.4,3.6),),((2,2.7,4.1),(3,4.1,2.9)))[j%3]]
    for i in E[:3]: x,y=R[i]['x'],R[i]['y'];light(z,x+3.5,y+4.0,2.3,.26,COLD)
    for i in (a,at[(33,24)],b): x,y=R[i]['x'],R[i]['y'];cage(z,x+3.6,y+3.4,2.8,.18)
    z.d['clue']='steel';z.edge(2.4,0.41);z.d['dark']=0x07080c;return z
def z19():
    """남태평양 무인도 벙커: 밖에서만 열리는 문, 가짜 창이 된 바다 그림, 눌러 닳은 통신기. 식구 넷의 살림"""
    z=Z(19);K=keepof(z,[(75.5,42.5,1.6),(54.5,10.5,1.6),(35,42.5,1.6),(14,11,1.6),(15.08,10.91,1.0),(35.05,42.07,1.0)]);S=Slots(z,K);H=Slots(z)
    must(S.wall('s6_vaultdoor',(3,26.2),'w',maxd=2.5),'문');light(z,5.6,27.2,2.8,.30,RED);must(H.wall('s6_intercom',(6.4,21),'n',maxd=2,hang=1.0),'통신기')
    for x in(23.0,45.6,70.0,82.0): H.wall('s6_seapic',(x,21),'n',maxd=2.5,hang=.98)
    S.wall('s6_waterdrum',(20.2,21),'n',maxd=2.5);S.wall('s6_canshelf',(26.8,21),'n',maxd=2.5);S.wall('s6_moving0',(38.6,21),'n',maxd=2.5);S.wall('s6_bunk',(64.6,21),'n',maxd=2.5);S.wall('s6_canshelf',(74.6,21),'n',maxd=2.5);S.wall('s6_waterdrum',(87.0,21),'n',maxd=2.5);H.wall('s6_intercom',(91.4,21),'n',maxd=2.5,hang=1.0)
    # 부모 방 / 식탁 / 동생 방 / 통신실
    must(S.wall('s6_bunk',(9.6,4),'n',maxd=2.5),'침대');must(S.wall('s6_fridge',(12.4,4),'n',maxd=2.5),'냉장고');must(S.wall('s6_canshelf',(15.6,4),'n',maxd=2.5),'선반');S.wall('s6_waterdrum',(7,8.2),'w',maxd=2.5);S.wall('s6_moving1',(7,12.4),'w',maxd=2.5);mat_(z,'reedmat',11.0,9.0,3.6,2.8);light(z,11.6,8.6,3.2,.24,WARM)
    mat_(z,'reedmat',32.2,39.6,5.0,3.8);obj(z,'s6_dinette',32.2,39.6,pad=-.10);must(S.wall('s6_canshelf',(28.6,35),'n',maxd=2.5),'식탁 방 선반') if 0 else S.wall('s6_canshelf',(28.6,35),'n',maxd=2.5);S.wall('s6_fridge',(26,38.4),'w',maxd=2.5);S.wall('s6_canshelf',(26,41.0),'w',maxd=2.5);H.wall('s6_seapic',(26,44.6),'w',maxd=2.5,hang=.98);light(z,32.4,40.4,3.4,.34,WARM)
    must(S.wall('s6_bunk',(50.0,3),'n',maxd=2.5),'동생 침대');H.wall('s6_seapic',(53.2,3),'n',maxd=2,hang=.98);S.wall('s6_roomdesk',(55.2,3),'n');S.wall('s6_moving1',(57.4,3),'n');S.wall('s6_cot0',(47,8.0),'w',maxd=2.5);S.wall('s6_shoes',(47,11.6),'w',maxd=2.5);mat_(z,'reedmat',51.0,8.4,3.6,2.8);light(z,51.6,8.0,3.2,.24,WARM)
    must(S.wall('s6_vaultdoor',(66,39.0),'w',maxd=2.5),'안쪽 문');H.wall('s6_intercom',(66,41.6),'w',maxd=2,hang=1.0);S.wall('s6_radiopack',(66,43.4),'w',maxd=2.5);S.wall('s6_warboard',(69.2,35),'n',maxd=2.5);S.wall('s6_console0',(81.1,35),'n');light(z,68.6,40.4,3.0,.32,BONE);light(z,82.4,37.6,2.8,.24,CYAN)
    for x,y in((14.2,25.6),(30.6,26.2),(46.6,26.2),(62.4,26.2),(78.6,26.2),(92.4,26.0)): cage(z,x,y,3.2,.17)
    z.d['clue']='wood';z.edge(2.8,0.45);z.d['dark']=0x070a09;return z
def z18():
    """눈밭의 지휘 기체: 눈 밑에서 솟은 포탑들 한가운데, 흉갑이 열린 기체가 총알 하나에 멈춰 무릎을 꿇었다"""
    z=Z(18);K=keepof(z,[(31.46,79.3,1.3),(31.31,10.87,1.3)]);z.d['hide']=['r99:tree','r117:scene']
    def bank(x,y,w=3.8,h=3.2,**k): mat_(z,'snowbank',x,y,w,h,raw=1,**k)
    bank(30.4,44.2,6.4,5.4);obj(z,'s6_warmech',30.4,44.0,pad=-.30);light(z,30.6,46.4,4.8,.42,GREEN);light(z,30.4,45.0,2.4,.28,RED)
    obj(z,'s6_radiopack_w',28.6,29.6,pad=-.08);bank(30.6,30.5,4.0,4.6,flip=1);obj(z,'s6_snowprone_n',30.6,30.4,pad=-.30);z.decal(D+'snowdrag.webp',29.5,20.4,31.7,28.4,turn=1);light(z,30.8,31.6,2.8,.24,COLD)
    for k,x,y in((0,19.6,37.4),(1,41.6,38.4),(1,18.8,53.2),(0,42.4,52.0),(0,30.0,60.6)): bank(x+.05,y+.10,3.6+.3*k,3.1,**({'turn':1} if x>30 else {}));obj(z,'s6_snowturret%d'%k,x,y,pad=-.12)
    obj(z,'s6_meter',36.8,47.8,pad=.02);light(z,36.9,48.6,2.0,.24,GREEN)
    for i,(cx,cy,w,h) in enumerate(((30,43,34,15),(20,58,26,12),(42,31,24,11),(30,79,12,8),(30,11,12,8))): mat_(z,'auroraveil',cx,cy,w,h,**({'flip':1} if i%2 else {}))
    for i,(x,y,w,h) in enumerate(((24.2,36.2,10.5,4.8),(12.4,46.4,9.0,4.2),(47.4,45.4,9.6,4.6),(23.4,65.6,10.8,5.0),(38.6,65.2,9.4,4.4),(12.8,32.6,8.8,4.2),(49.6,31.0,8.4,4.0),(37.4,41.2,9.8,4.6),(23.0,52.6,8.8,4.2),(36.6,24.0,9.6,4.4),(45.6,57.6,8.6,4.0))): mat_(z,'snowdune',x,y,w,h,raw=1,**({'flip':1} if i%3==1 else {}))
    for x,y,r,a in((16.0,41.0,4.6,.24),(45.0,37.0,4.6,.24),(23.0,61.0,4.8,.24),(39.6,54.0,4.4,.24),(24.0,25.0,4.4,.22)): light(z,x,y,r,a,GREEN)
    for y in(70.4,76.4): z.decal(D+'footprints.webp',28.9,y,31.1,y+6.0,turn=1)
    for x,y in((21.4,38.8),(43.4,53.4)): light(z,x,y,2.4,.18,COLD)
    for a,x,y in(('s6_chaser1',37.6,55.6),('s6_deaddrone1',23.6,49.0),('s6_chaser1',22.6,27.6),('s6_deaddrone0',40.8,24.8)): obj(z,a,x,y,pad=-.12)
    for k,x,y in((1,44.4,31.6),(0,16.2,57.6)): bank(x+.05,y+.10,3.5,3.0,flip=1);obj(z,'s6_snowturret%d'%k,x,y,pad=-.12)
    for x,y in((28.0,12.6),(28.2,81.2)): light(z,x,y,3.0,.18,GREEN)
    z.d['clue']='stone';z.edge(4.2,0.53);z.d['dark']=0x0a1416;return z
def z17():
    """만년설 아래 지하 벙커: 탄약 상자로 만든 요람, 똑같이 쪼갠 배급, 잠긴 해치. 건넌방은 아이가 총을 배운 사격장"""
    z=Z(17);K=keepof(z,[(46.6,17.5,1.0),(18.37,12.35,1.0),(43.18,18.63,1.0),(18.34,13.31,1.0)]);S=Slots(z,K);H=Slots(z)
    obj(z,'s6_cradle_n',11.6,10.9,pad=-.06);mat_(z,'reedmat',11.6,11.2,4.0,3.0);light(z,11.8,11.9,3.0,.40,WARM);must(S.wall('s6_bunk',(10.8,3),'n',maxd=2.5),'침대')
    must(S.wall('s6_hatch',(20.6,3),'n',maxd=2.5),'해치');light(z,20.8,5.2,2.8,.28,COLD);obj(z,'s6_ration_n',24.6,11.2,pad=-.06);light(z,24.8,12.0,3.0,.30,WARM)
    for a,x in(('s6_canshelf',14.6),('s6_canshelf',16.3),('s6_waterdrum',24.4),('s6_crates0',27.0),('s6_crates1',29.4)): S.wall(a,(x,3),'n',maxd=2.4)
    for a,y in(('s6_cot0',11.6),('s6_cot1',14.4),('s6_waterdrum',17.0),('s6_fridge',20.0)): S.wall(a,(3,y),'w',maxd=2.4)
    obj(z,'s6_crates1_n',29.0,17.0,pad=-.08);obj(z,'s6_crates0_n',22.8,19.2,pad=-.08)
    n=0
    for x in(40.6,42.3,45.4,47.1): n+=bool(S.wall('s6_target',(x,13),'n',maxd=2.2))
    assert n>=4,n
    obj(z,'s6_riflebench_n',40.9,18.0,pad=-.06);mat_(z,'casings',44.9,19.6,2.8,2.0);light(z,44.8,14.8,3.4,.34,BONE);light(z,46.0,19.8,2.6,.18,COLD)
    for x,y in((6.6,8.8),(16.8,19.4),(30.6,12.4),(36.2,18.4)): cage(z,x,y,3.0,.18)
    z.d['clue']='steel';z.edge(3.0,0.48);z.d['dark']=0x060a0e;return z
def z16():
    """되풀이되는 사흘: 지휘 본부의 화면에서 도시가 하나씩 꺼지고, 방마다 같은 칠판이 다시 첫날로 돌아가 있다"""
    z=Z(16);K=keepof(z,[(62,29.5,1.6),(46,7.5,1.6),(29,30.5,1.6),(13,7.5,1.6),(11.72,7.01,1.0),(28.81,29.91,1.0),(47.64,9.18,1.0),(59.71,28.7,1.0)]);S=Slots(z,K);H=Slots(z)
    must(H.wall('s6_worldscreen',(27.6,14),'n',maxd=2.5,hang=.66),'세계지도')
    for k,x in((0,24.6),(1,27.4),(0,30.2)): obj(z,'s6_console%d_n'%k,x,16.9,pad=-.10)
    light(z,27.6,18.4,4.0,.36,RED)
    for a,x in(('s6_moving0',5.2),('s6_moving1',8.2),('s6_rack0',21.6),('s6_rack1',34.0),('s6_moving1',37.2),('s6_warboard',61.4),('s6_moving0',64.6),('s6_rack0',68.8),('s6_rack1',69.9)): S.wall(a,(x,14),'n',maxd=2.6)
    must(S.wall('s6_finalhatch',(73.0,14),'n',maxd=2.8),'격벽');light(z,73.0,16.6,2.6,.26,RED);mat_(z,'listpaper',70.6,17.2,2.4,1.8)
    # 첫째·둘째·셋째 사흘: 같은 칠판과 같은 책상, 달라진 것은 하나씩
    for x,y in((9.4,3),(25.6,25),(42.6,3)): must(S.wall('s6_warboard',(x,y),'n',maxd=2.8),x)
    S.wall('s6_moving0',(12.4,3),'n',maxd=2.5);S.wall('s6_moving1',(15.0,3),'n',maxd=2.5);S.wall('s6_rack0',(6,7.4),'w');light(z,10.4,5.6,3.0,.28)
    obj(z,'s6_deaddrone0',26.4,31.4,pad=-.12);S.wall('s6_crates1',(22,31.8),'w');S.wall('s6_rack0',(22,27.4),'w');S.wall('s6_console1',(22,29.4),'w');light(z,26.6,28.0,3.0,.26)
    obj(z,'s6_deaddrone1',42.4,9.6,pad=-.12);S.wall('s6_console0',(47.8,3),'n',maxd=2.6);S.wall('s6_rack1',(50.4,3),'n',maxd=2.6);S.wall('s6_rack0',(39,6.4),'w',maxd=2.6);light(z,43.4,6.0,3.0,.28)
    must(S.wall('s6_finalhatch',(55,28.6),'w',maxd=2.6),'방공호 문');S.wall('s6_moving1',(57.0,25),'n');mat_(z,'listpaper',58.6,31.6,2.6,1.9);light(z,58.0,29.2,2.8,.26,RED)
    for x,y in((14.6,18.0),(40.6,18.2),(52.6,18.2),(64.4,18.4)): cage(z,x,y,3.1,.17)
    z.d['clue']='steel';z.edge(2.8,0.45);z.d['dark']=0x080a09;return z
def z15():
    """제3 대피소: 안쪽에서 반쯤 열린 방폭문. 수백 칸은 말짱하고, 오직 한 칸의 칸막이에만 구멍이 뚫렸다. 문턱에 떨어진 배급 꾸러미"""
    z=Z(15);_,C,R,at,L=info(z.id);cap={};K=keepof(z,[(42,33,.8),(24,51,1.4),(24,42,1.4),(51.25,24.25,1.7),(69.25,42.25,1.6),(15.25,15.25,1.6)],1.2);S=Slots(z,K);H=Slots(z);rm=lambda i:(R[i]['x'],R[i]['y'],6,6)
    r=lambda x,y:at[(x,y)];gate,fam,night=r(42,33),r(24,51),r(24,42)
    def put(i,*arts,**k):
        x,y=R[i]['x'],R[i]['y'];o=[]
        for a in arts:   # 앞벽 그늘에 묻히는 서쪽 벽 아래 끝은 쓰지 않고, 같은 물건은 아홉 번까지
            p=None if cap.get(a,0)>=9 else S.wall(a,(x+3,y+1),'n',maxd=5,room=rm(i),**k) or S.wall(a,(x+1,y+2),'w',maxd=5,room=(x,y,6,4.2),**k)
            if p: cap[a]=cap.get(a,0)+1
            o.append(p)
        return o
    p=must(put(gate,'s6_blastdoor')[0],'방폭문');light(z,p[0]+(0 if abs(p[1]-R[gate]['y'])<1.5 else 1.8),p[1]+(1.8 if abs(p[1]-R[gate]['y'])<1.5 else 0),2.8,.34,COLD)
    x,y=R[fam]['x'],R[fam]['y'];obj(z,'s6_partition1_n',x+4.0,y+1.1,pad=-.06);obj(z,'s6_rationdrop',x+1.5,y+1.6,pad=-.06);mat_(z,'casings',x+1.9,y+4.9,2.8,2.0);light(z,x+4.2,y+3.0,3.0,.32)
    must(put(night,'s6_cot1')[0],'밤의 침대');put(night,'s6_ivstand') if 0 else obj(z,'s6_ivstand',R[night]['x']+1.0,R[night]['y']+4.4,pad=.0);put(night,'s6_partition0');light(z,R[night]['x']+2.6,R[night]['y']+3.0,2.6,.22,COLD)
    busy={gate,fam,night,r(6,51),r(33,51),r(51,24),r(69,42),r(15,15)};n=0;bare=[];A=[('s6_cot0','s6_partition0'),('s6_moving0',),('s6_cot1','s6_partition0'),('s6_waterdrum','s6_cot0'),('s6_moving1','s6_partition0'),('s6_cot1','s6_moving0'),('s6_waterdrum','s6_moving1')];last=-1
    for j,i in enumerate([q for q in range(len(R)) if q not in busy]):
        k=(j*3+j//8)%len(A);g=sum(bool(v) for v in put(i,*A[k],clear=2)) or sum(bool(v) for v in put(i,*A[(k+3)%len(A)],*A[(k+5)%len(A)][:1],clear=2));n+=g;bare+=[i]*(not g)
    assert n>=34,(n,len(bare))
    for j,i in enumerate(bare):   # 벽이 짧은 갈림방: 칸막이나 침대를 구석에 비켜 세운다
        if j%2==0: obj(z,('s6_partition0_n','s6_cot1_w','s6_partition0_n')[j//2%3],R[i]['x']+1.35,R[i]['y']+1.0,pad=-.06)
    from maze import path
    for t,i in enumerate(path(L,r(6,51),gate)[1:-1]):
        if t%2==0: mat_(z,'evacarrow',R[i]['x']+3,R[i]['y']+4.6,4.4,.95)
    q=[i for i in range(len(R)) if i not in busy][3::5]
    for i in q[:10]: ox,oy={(30,3):(3.7,2.5),(57,12):(2.2,3.9),(57,48):(4.6,1.9)}.get((R[i]['x'],R[i]['y']),(3.2,3.2));cage(z,R[i]['x']+ox,R[i]['y']+oy,2.7,.17)
    for i in(r(6,51),r(33,51)): cage(z,R[i]['x']+3.6,R[i]['y']+3.6,2.7,.20)
    z.d['clue']='steel';z.edge(2.4,0.41);z.d['dark']=0x080705;return z
def z14():
    """의료 지원반 대기실: 붕대를 나누어 담던 탁자, 의자 위의 작은 점검 키트, 끝난 전쟁을 떠드는 텔레비전"""
    z=Z(14);K=keepof(z,[(60.5,33.5,1.6),(45.5,9,1.6),(30.5,34,1.6),(13,10.5,1.6),(11.99,11.67,1.0),(32.58,34.95,1.0),(44.41,9.02,1.0),(58.48,33.26,1.0)]);S=Slots(z,K);H=Slots(z)
    must(S.wall('s6_sorttable',(9.4,6),'n',maxd=2.5),'분류 탁자');must(S.wall('s6_medshelf0',(11.8,6),'n',maxd=2.5),'약장');must(S.wall('s6_medshelf1',(13.6,6),'n',maxd=2.5),'열린 약장');must(S.wall('s6_medchair0',(16.8,6),'n',maxd=2.6),'점검 키트');S.wall('s6_cot0',(6,11.4),'w',maxd=2.6);obj(z,'s6_ivstand',7.6,9.0,pad=.0);light(z,10.0,8.4,3.2,.38);light(z,16.8,8.4,2.6,.28)
    # 밤샘 대조: 단말기 둘과 이름들
    must(S.wall('s6_console0',(26.6,28),'n',maxd=2.6),'단말기');S.wall('s6_sorttable',(23,31.4),'w',maxd=2.6);S.wall('s6_rack0',(23,34.4),'w',maxd=2.6);S.wall('s6_medshelf0',(24.4,28),'n',maxd=2.4);H.wall('s6_calendar',(35.6,28),'n',maxd=2.4,hang=1.15);mat_(z,'listpaper',28.4,33.0,3.0,2.2);light(z,27.0,30.4,3.0,.34,CYAN)
    # 폭격 좌표
    must(S.wall('s6_worldscreen',(43.0,3),'n',maxd=2.8,hang=.66),'화면') if 0 else must(H.wall('s6_worldscreen',(43.6,3),'n',maxd=2.8,hang=.66),'화면');obj(z,'s6_console1_n',43.4,5.7,pad=-.10);S.wall('s6_rack1',(47.2,3),'n',maxd=2.4);S.wall('s6_medshelf0',(40,7.6),'w');light(z,43.6,7.2,3.0,.30,RED)
    # 승리 방송
    must(H.wall('s6_tvset',(56,28),'n',hang=1.05),'텔레비전');S.wall('s6_medchair1',(55,31.0),'w',maxd=2.6);S.wall('s6_medchair1',(55,34.0),'w',maxd=2.6);light(z,57.0,30.0,2.8,.34,WARM)
    for a,x in(('s6_medchair1',5.6),('s6_medchair0',24.4),('s6_medshelf0',27.6),('s6_medchair1',30.4),('s6_waterdrum',36.4),('s6_medchair1',56.0),('s6_cot0',60.4),('s6_medshelf1',63.6),('s6_sorttable',67.0),('s6_medchair1',70.2)): S.wall(a,(x,17),'n',maxd=2.8)
    H.wall('s6_tvset',(33.6,17),'n',maxd=2.0,hang=1.05);obj(z,'s6_ivstand',58.2,18.0,pad=.0)
    for x,y in((9.4,21.0),(22.6,21.2),(34.8,21.2),(48.6,21.2),(62.4,21.2),(74.4,20.8)): cage(z,x,y,3.0,.18,COLD if x<40 else WARM)
    z.d['clue']='wood';z.edge(2.8,0.43);z.d['dark']=0x080b0a;return z
def z13():
    """폐쇄된 지하 탄약 창고: 사흘 전으로 떨어진 자리에 고리가 눌어붙었다. 벽의 전자 달력과 그녀의 목소리가 잡힌 통신기"""
    z=Z(13);K=keepof(z,[(42,9.5,1.6),(26.5,34,1.6),(11.5,9,1.6),(11.07,9.24,1.0),(26.83,32.64,1.0),(42.68,9.85,1.0),(34.14,21,1.1)]);S=Slots(z,K);H=Slots(z)
    mat_(z,'coilring',11.6,9.4,6.4,6.4);light(z,11.6,9.8,3.6,.34,RED);must(H.wall('s6_calendar',(10.6,3),'n',maxd=2,hang=1.15),'달력')
    for a,x in(('s6_ammorack0',8.2),('s6_ammorack1',13.0)): must(S.wall(a,(x,3),'n',maxd=2.6),a)
    for a,y in(('s6_crates0',5.2),('s6_ammorack0',8.8),('s6_crates1',12.2)): S.wall(a,(6,y),'w',maxd=2.6)
    for a,y in(('s6_ammorack0',29.4),('s6_crates0',31.6),('s6_ammorack1',33.8)): S.wall(a,(21,y),'w',maxd=2.6)
    light(z,24.6,31.6,3.0,.24)
    must(S.wall('s6_radiopack',(39.6,4),'n',maxd=2.6),'통신기');light(z,39.8,6.0,2.6,.36,WARM);must(S.wall('s6_ammorack0',(41.7,4),'n'),'선반');S.wall('s6_ammorack1',(43.8,4),'n');S.wall('s6_crates0',(36,7.6),'w',maxd=2.6);S.wall('s6_crates1',(36,10.4),'w',maxd=2.6);H.wall('s6_calendar',(37.4,4),'n',maxd=2,hang=1.15)
    for a,x in(('s6_ammorack1',5.0),('s6_crates0',7.6),('s6_ammorack1',21.4),('s6_ammorack0',24.0),('s6_crates1',27.0),('s6_crates0',29.6),('s6_ammorack0',50.6),('s6_crates1',53.4),('s6_ammorack1',57.0)): S.wall(a,(x,17),'n',maxd=2.8)
    obj(z,'s6_railcart',18.6,21.4,pad=-.08);obj(z,'s6_railcart',46.6,20.6,pad=-.08)
    for x,y in((9.4,21.2),(22.8,22.0),(33.6,21.4),(44.4,22.2),(56.4,21.2)): cage(z,x,y,3.1,.20)
    z.d['clue']='wood';z.edge(2.8,0.46);z.d['dark']=0x080705;return z
def z12():
    """최심부 시설 위쪽 통로: 폭음에 천장이 내려앉고, 찢긴 격벽 너머로 붉은 눈의 무인기들이 자취를 따라온다"""
    z=Z(12);K=keepof(z,[(67.04,66.55,1.2),(32.81,34.9,1.2)]);S=Slots(z,K);H=Slots(z)
    # 둥근 마당이라 벽이 계단처럼 꺾인다: 곧은 구간마다 하나씩
    for a,x,y in(('s6_bulkhead0',27,4),('s6_bulkhead0',42,4),('s6_console0',30.4,3),('s6_console1',37.3,3),('s6_rack1',23.4,5),('s6_rack0',45.0,5),('s6_rack0',20.9,6),('s6_bulkhead0',67.4,60)): must(S.wall(a,(x,y),'n',gap=.06),a,x)
    for a,x,y in(('s6_bulkhead0',3,31.2),('s6_console1',3,34.6),('s6_rack0',3,37.6),('s6_bulkhead0',4,27),('s6_bulkhead0',4,42),('s6_rack1',5,23.5),('s6_console0',5,45.1),('s6_bulkhead0',72,60)): S.wall(a,(x,y),'w',gap=.06)
    for a,x,y in(('s6_dustfall0',21.0,14.6),('s6_dustfall1',43.6,13.6),('s6_dustfall0',50.4,30.8),('s6_dustfall1',16.8,34.2),('s6_dustfall0',30.6,50.2),('s6_dustfall1',52.0,46.6),('s6_bulkhead1',28.4,20.4),('s6_bulkhead1',44.6,43.8),('re_rubble0',38.0,24.6),('re_rubble1',12.4,48.8),('re_rubble0',58.4,17.8),('re_rubble1',35.8,60.2)): obj(z,a,x,y,pad=-.14)
    for a,x,y in(('re_rubble1',24.2,40.0),('s6_dustfall0',52.4,24.0)): obj(z,a,x,y,pad=-.06)
    for a,x,y in(('s6_chaser0',38.0,33.6),('s6_chaser0b',20.4,24.4),('s6_chaser1',48.6,37.6),('s6_chaser0',14.8,57.0),('s6_chaser1',36.2,14.4),('s6_chaser0b',57.8,40.6)): obj(z,a,x,y,pad=-.12);(light(z,x+.4,y+1.0,2.6,.30,RED) if a.startswith('s6_chaser0') else None)
    for x,y,w,h in((22.6,16.6,6.6,5.0),(46.4,30.0,7.4,5.6),(30.0,46.4,7.0,5.2),(55.0,53.4,6.4,4.8)): mat_(z,'scorch',x,y,w,h)
    for x,y,k in((36.0,38.6,{}),(24.0,27.4,{'flip':1}),(52.0,44.6,{}),(18.0,54.4,{'flip':1})): mat_(z,'dragmark',x,y,9.0,2.2,**k)
    for x,y in((34.2,9.0),(22.0,17.4),(44.8,19.6),(28.8,31.6),(48.6,49.0),(14.0,39.4),(32.0,55.6),(69.0,67.6),(62.0,62.4)): cage(z,x,y,3.4,.19,COLD if y<30 else WARM)
    light(z,34.2,5.4,3.0,.26,CYAN);z.d['clue']='steel';z.edge(4.0,0.52);z.d['dark']=0x05080a;return z
TONE={23:(56,(.94,.98,1.08),(196,202,214)),22:(68,(1.12,1.0,.82),(250,220,176)),21:(56,(.88,.98,1.14),(186,202,222)),20:(58,(.98,.99,1.04),(204,204,212)),19:(58,(.98,1.06,.96),(208,214,200)),18:(83,(.84,1.10,1.0),(186,222,214)),17:(58,(.92,1.0,1.10),(196,210,224)),16:(58,(1.0,1.02,.98),(208,212,204)),15:(59,(1.06,1.0,.92),(214,206,194)),14:(64,(.98,1.05,.98),(214,220,210)),13:(57,(1.08,1.0,.88),(216,204,184)),12:(56,(.92,1.02,1.06),(196,208,214))}
def zones(tab):
    import setkit as K
    for k,(L,h,w) in TONE.items(): i='sz115-S06-%d'%k;LOOK[i]=K.tint(NAME[k],L,h,w)
    return [z23(),z22(),z21(),z20(),z19(),z18(),z17(),z16(),z15(),z14(),z13(),z12()]
