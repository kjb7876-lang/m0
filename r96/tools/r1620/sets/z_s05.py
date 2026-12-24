# S-05 잿빛 연인: 불탄 거리 ← 불타는 관사 ← 눈 내리는 골목 ← 사무실 책상 ← 계급장의 거리 ← 전차 지나는 술집
from setkit import *
import z_s06 as A
from z_s06 import Slots,light,must,keepof,D,WARM,BONE,COLD,RED
from z_s06b import many,out_
from maze import info,path
FIRE='#ff8a34';A.LC[FIRE]=(1,.50,.20);MILK='#ffd9a4';A.LC[MILK]=(1,.80,.54);SPARK='#9cc4ff';A.LC[SPARK]=(.58,.76,1.0)
def mat_(z,name,cx,cy,w,h,**k): z.decal(D+name+'.webp',cx-w/2,cy-h/2,cx+w/2,cy+h/2,**k)
PACK=[(r's5_(bar\d|backbar|stool|bentchair|coatchair|btable|gramo|piano|coatrack|bardoor|hang_milk|tramwin|beerframe)','reset47'),(r's5_(tram_|burntram_|epole|lamppost|policebox)','reset48'),(r's5_(shop[01]|rickshaw|bicycle|handcart)','reset49'),(r's5_(shop[23]|snowheap|jars|laundry|pump|woodpile|noticeboard|dustbin)','reset50'),
 (r's5_(residgate|residwall|eaves)','reset51'),(r's5_(desk|swivel|tracemap|filecab|walltel|docshelf|docladder|docbox|mirror|uniform|ironbed|wardrobe|washstand|stove|wallclock)','reset52'),(r's5_(burnbeam|burnpost|banquet|fallchair|oilcan|fire|tear|burnwin|burnscreen|orderframe|rubwall)','reset53'),(r's5_','reset54')]
CAP={6:0x2a2523,5:0x2b1c16,4:0xd2dde8,3:0x2c2a26,2:0x3a4048,1:0x2e2019}
NAME={6:'cinderstreet',5:'burnhouse',4:'snowalley',3:'govoffice',2:'tramstreet',1:'trambar'}
LOOK={'sz115-S05-%d'%i:f for i,f in NAME.items()}
def Z(n,**k):
    z=Zone('sz115-S05-%d'%n,look='sz115-S05-%d'%n,cap={'color':CAP[n],'plain':1},**k);z.d['hide']=['r99:tree','r117:scene'];return z
def lamp(z,x,y,r=3.0,a=.26,c=MILK): z.put('s5_hang_milk',x,y,up=50);light(z,x+.05,y+.1,r,a,c)
def post(z,x,y,r=3.4,a=.30): obj(z,'s5_lamppost',x,y,pad=.02);light(z,x+.1,y+.2,r,a,MILK)
def rails(z,y,x0,x1,n):
    w=(x1-x0)/n
    for i in range(n): z.decal(D+'tramrail.webp',x0+w*i-.03,y-1.3,x0+w*(i+1)+.03,y+1.3,**({'flip':1} if i%2 else {}))
def tram(z,k,cx,cy):
    """전차 한 칸(여섯 토막). 토막마다 제 앞뒤를 가린다"""
    for i in range(6): z.put('s5_%s_%d'%(k,i),cx-3.0+1.2*i,cy)
    z.solid(cx-3.7,cy-1.0,cx+3.7,cy+1.0)
def table(z,k,x,y,seats,r=.92):
    """둥근 탁자와 둘러앉은 의자. seats = 방향 글자(n·s·w·e), 큰 글자는 외투가 걸린 의자"""
    obj(z,'s5_btable%d'%k,x,y,pad=-.10)
    for q in seats: dx,dy={'n':(0,-r),'s':(0,r),'w':(-r,0),'e':(r,0)}[q.lower()];obj(z,('s5_coatchair_' if q.isupper() else 's5_bentchair_')+q.lower(),x+dx,y+dy,pad=-.10)
def flame(z,k,x,y,up=0,sort=.0):
    """여섯 칸으로 타오르는 불길(판정 없음)"""
    L=['s5_fire%d%s'%(k,c) for c in 'abcdef'];z.put(L[0],x,y,up=up*41.64,sort=sort,seq=L)
def links(C,R):
    """방과 방 사이가 실제로 뚫린 곳만(사이 두 칸이 모두 바닥)"""
    L={i:set() for i in range(len(R))}
    for i,a in enumerate(R):
        for j,b in enumerate(R):
            dx,dy=b['x']-a['x'],b['y']-a['y']
            if (dx,dy) in((9,0),(0,9)) and all(((a['x']+7+t,a['y']+3) if dx else (a['x']+3,a['y']+7+t)) in C for t in(0,1)): L[i].add(j);L[j].add(i)
    return L
def fire(z,k,x,y,r=3.0,a=.40):
    mat_(z,'embers',x,y+.1,3.6,3.0,**({'flip':1} if k==1 else {'turn':1} if k==2 else {}));flame(z,k,x,y);A_=meta('s5_fire%da'%k);z.solid(x+A_[0],y+A_[2],x+A_[1],y+A_[3]);light(z,x+.1,y+.3,r,a,FIRE)
WIN=(((3,.0,.14),(4,-.60,.42)),((4,.58,.10),(5,-.56,.55)),((3,.05,.14),(6,.05,1.42)),((5,.56,.12),(4,-.58,.30)),((4,-.60,.10),(6,.30,1.40)))   # (불 모양, 창 가운데에서, 창 아래 끝에서) 창마다 다른 짜임
def firewin(z,S,near,side,maxd=2.6,h=.80):
    """불붙은 창: 말려 오르는 휘장 끝마다 불길"""
    p=S.wall('s5_burnwin',near,side,maxd=maxd,hang=h)
    if p:
        n=z.__dict__.setdefault('nwin',0);z.nwin+=1;face=(p[1] if side=='n' else p[0]);at=(p[0] if side=='n' else p[1])
        for j,(k,d,u) in enumerate(WIN[n%len(WIN)]): L=['s5_fire%d_%s%s'%(k,side,c) for c in 'abcdef'];q=(n*2+j*3)%6;L=L[q:]+L[:q];z.hang(L[0],side,at+d,h+u,face=face+.12);z.d['props'][-1][3]['seq']=L
        x,y=(at,face+1.0) if side=='n' else (face+1.0,at);mat_(z,'embers',x,y,2.6,2.2,**({'turn':1} if side=='w' else {}))
    return p
def z6():
    """불탄 거리: 가게는 벽돌 굴뚝만, 전차는 뼈대만 남았다. 재 위에 흩날려 내려앉은 호외만이 타지 않았고, 그 한가운데 인장이 도려내진 기록대가 서 있다"""
    z=Z(6);S=Slots(z,[(17.25,17.25,3.6),(56.25,56.25,1.7),(43.5,40.5,1.4),(34.5,30.75,1.4)]);n=0
    for k,x in((0,6.8),(1,10.6),(2,22.6),(0,26.6)): n+=out_(z,S.wall('s5_ruinshop%d'%k,(x,3),'n',maxd=2.6,gap=.05))
    for k,y in((1,9.0),(2,24.0)): n+=out_(z,S.wall('s5_ruinshop%d'%k,(3,y),'w',maxd=2.6,gap=.05))
    assert n>=5,n
    obj(z,'s5_brickstand1',14.6,5.0,pad=-.06);S.wall('s5_brickstand0',(3,14.6),'w',maxd=2.6)
    rails(z,25.4,3,32,3);tram(z,'burntram',24.0,25.4);obj(z,'s5_epole2',10.4,27.6,pad=-.04)
    obj(z,'s5_recorddesk_n',18.2,8.2,pad=-.06);light(z,18.3,9.4,3.6,.44,BONE);obj(z,'s5_lastglass',9.2,22.4,pad=-.06);light(z,9.4,22.8,2.6,.36,MILK);mat_(z,'newsfall',18.4,10.8,5.6,4.3);mat_(z,'newsfall',12.2,21.4,5.0,3.9,flip=1);mat_(z,'newsfall',26.4,14.0,4.6,3.6)
    for x,y,w in((9.6,10.6,7.0),(25.2,10.8,7.4),(8.4,19.4,6.4),(17.6,28.0,6.4)): mat_(z,'ashdrift',x,y,w,w*.74)
    for x,y,w in((13.0,14.0,5.4),(22.0,20.6,5.8)): mat_(z,'burnfloor_ash',x,y,w,w)
    for k,x,y in((0,7.2,14.8),(1,26.6,17.4),(0,13.4,24.0)): obj(z,'s5_ashpile%d'%k,x,y,pad=-.16)
    for x,y in((25.8,7.4),(6.6,21.0)): obj(z,'s5_charlamp',x,y,pad=.0)
    # 계단 밑 앞방: 무너진 관사 문과 식지 않은 불씨
    must(S.wall('s5_gateruin',(48,49.6),'w',maxd=2.6),'무너진 문');light(z,50.6,50.0,3.0,.26,FIRE);out_(z,must(S.wall('s5_ruinshop2',(48,55.2),'w',maxd=2.6),'앞방 가게'));obj(z,'s5_charlamp',50.0,46.6,pad=.0);obj(z,'s5_burnbeam0',54.2,47.4,pad=-.14);obj(z,'s5_fallchair',58.6,51.6,pad=-.12);obj(z,'s5_ashpile0',51.2,52.8,pad=-.16);obj(z,'s5_burnpost',56.8,48.8,pad=-.06);mat_(z,'newsfall',54.4,51.4,4.2,3.2,flip=1);obj(z,'s5_brickstand1',54.4,54.0,pad=-.12);mat_(z,'burnfloor_ash',59.0,49.4,4.6,4.6);mat_(z,'ashdrift',52.8,54.4,6.0,4.4);obj(z,'s5_ashpile1',58.8,47.6,pad=-.16)
    for x,y,a in((41.6,41.6,.16),(36.4,33.4,.16),(13.0,14.2,.06),(22.0,20.8,.06),(58.8,49.4,.08)): light(z,x,y,3.0,a,FIRE)
    light(z,8.6,8.8,3.2,.16,COLD);light(z,26.4,9.4,3.0,.14,COLD);z.d['clue']='stone';z.edge(3.2,.40);z.d['dark']=0x0c0807;return z
def z5():
    """불타는 관사: 특진 사령이 걸린 서재, 술상에 불이 옮겨붙은 연회, 창마다 넘실거리는 불, 그리고 그가 부어 나간 기름길"""
    z=Z(5);K=keepof(z,[(89.5,21.5,1.0)]);S=Slots(z,K);H=Slots(z)
    # 서재: 호외와 훈장이 놓인 책상, 벽에 걸린 사령장
    must(S.wall('s5_desk2',(12.6,6),'n',maxd=2.6),'서재 책상');must(H.wall('s5_orderframe',(12.6,6),'n',maxd=2.0,hang=1.35),'사령장');obj(z,'s5_swivel_s',12.6,9.2,pad=-.08);light(z,12.8,8.8,3.2,.42,MILK);mat_(z,'newsfall',11.2,14.2,4.0,3.1);S.wall('s5_docshelf0',(17.6,6),'n',maxd=2.4);S.wall('s5_wardrobe',(7,9.0),'w',maxd=2.4);must(firewin(z,S,(7,13.6),'w'),'서재 불창');light(z,9.4,13.6,2.8,.30,FIRE)
    # 연회실: 술상 셋에 불이 붙었다
    for k,x,y in((0,31.4,39.2),(1,38.8,38.8),(2,31.2,45.2)): obj(z,'s5_banquet%d_n'%k,x,y,pad=-.10)
    flame(z,1,38.75,38.85,up=.76,sort=.12);light(z,38.9,39.2,3.2,.40,FIRE)
    q=must(S.wall('s5_burnscreen',(29.8,34),'n',maxd=3.0),'병풍');flame(z,2,q[0]+1.05,q[1]+.12,up=.02);fire(z,1,39.6,35.8,3.2,.42);fire(z,0,28.4,42.4,2.8,.34);mat_(z,'burnfloor',36.6,38.6,6.0,6.0);mat_(z,'inkspill',33.8,43.2,2.6,2.0);firewin(z,S,(26,37.6),'w');firewin(z,S,(26,45.6),'w');light(z,31.6,40.4,3.0,.24,MILK)
    # 북쪽 방: 쓰러진 들보와 불창
    for x in(49.6,54.2,61.6): must(firewin(z,S,(x,3),'n'),x)
    obj(z,'s5_burnbeam0',60.6,11.6,pad=-.14);obj(z,'s5_burnpost',50.0,12.6,pad=-.06);flame(z,2,50.1,12.85,up=.02);fire(z,2,58.4,9.6,3.2,.42);fire(z,1,49.8,8.0,3.0,.36);mat_(z,'burnfloor',58.6,13.0,6.4,6.4);mat_(z,'ashdrift',52.4,13.8,5.6,4.0);obj(z,'s5_rubwall0',55.2,6.4,pad=-.14)
    # 기름통이 놓인 방
    for k,x,y in((0,73.0,36.0),(1,75.4,38.2)): obj(z,'s5_oilcan%d'%k,x,y,pad=-.08)
    mat_(z,'oiltrail',78.4,37.2,8.6,2.3);must(firewin(z,S,(86.0,33),'n'),'기름방 창');firewin(z,S,(70,42.6),'w');obj(z,'s5_burnbeam1',84.2,38.6,pad=-.14);flame(z,1,84.2,38.65,up=.34,sort=.1);fire(z,0,80.4,34.8,3.0,.38);light(z,74.0,37.6,2.8,.26,MILK);mat_(z,'burnfloor',83.6,43.0,5.4,5.4)
    # 복도: 기름길이 방마다 이어지고 창마다 불
    for x in(14.0,33.0,57.6,79.0): mat_(z,'oiltrail',x,26.8,11.0,2.4,**({'flip':1} if x>50 else {}))
    for x in(5.6,79.0): firewin(z,S,(x,20),'n')
    for k,x in((1,46.6),(0,72.6),(1,84.8)): obj(z,'s5_rubwall%d'%k,x,21.3,pad=-.14)
    obj(z,'s5_burnbeam1',24.6,23.4,pad=-.14);flame(z,1,24.6,23.45,up=.34,sort=.1);obj(z,'s5_burnbeam0',66.6,23.6,pad=-.14);obj(z,'s5_fallchair',47.6,24.2,pad=-.12);obj(z,'s5_oilcan1',41.4,24.0,pad=-.08);fire(z,2,26.6,22.6,3.2,.38);fire(z,1,68.8,22.8,3.2,.38)
    for x,y in((46.4,22.6),(88.4,24.4)): light(z,x,y,3.2,.22,FIRE)
    # 뜯긴 벽지: 세 모양을 창과 가구 사이 빈 벽에 띄엄띄엄
    for k,side,near in((0,'n',(16.2,6)),(1,'w',(7,11.4)),(0,'n',(38.6,34)),(2,'w',(26,41.6)),(1,'n',(47.8,3)),(2,'n',(58.2,3)),(0,'n',(76.4,33)),(1,'w',(70,38.0)),(2,'n',(22.8,20)),(0,'n',(42.6,20)),(1,'n',(66.2,20)),(2,'n',(92.0,20))): S.wall('s5_tear%d'%k,near,side,maxd=2.4,hang=(1.55,1.35,1.75)[k])
    z.d['clue']='wood';z.edge(3.0,.42);z.d['dark']=0x0d0604;return z
def z4():
    """눈 내리는 골목: 등불 아래 그녀가 서 있던 자리만 눈이 녹아 있고, 구두 발자국은 갈수록 눈에 지워진다. 골목 끝에 2층 창이 환한 관사"""
    z=Z(4);_,C,R,at,_=info(z.id);L=links(C,R);K=keepof(z,[(42.25,15.25,1.4),(51.25,60.25,1.5),(6.25,33.25,1.5),(6,42,1.3),(15,42,1.3),(15,51,1.3),(13.5,58.5,1.1)],1.2);K=[q for q in K if (q[0],q[1])!=(51.25,6.25)]+[(51.25,6.25,1.3)];S=Slots(z,K);r=lambda x,y:at[(x,y)]
    en,ex=r(6,60),r(51,6);way=path(L,en,ex);busy={en,ex,r(42,15),r(51,60),r(6,33)};mid=[i for i in way if i not in(en,ex)];lit=0;n=0;cap={}
    def put(i,a,**k):
        x,y=R[i]['x'],R[i]['y'];return S.wall(a,(x+3,y+1),'n',maxd=5,room=(x,y,5.0,6),**k) or S.wall(a,(x+1,y+2),'w',maxd=5,room=(x,y,6,4.4),**k)
    # 그녀의 발자국이 이끄는 길: 방에서 방으로, 갈수록 옅다
    seg=list(zip(way[:-1],way[1:]))
    for a,b in [q for i,q in enumerate(seg) if i<8 or i in(9,11)]:   # 처음에는 이어지다가 띄엄띄엄, 골목 끝에는 하나도 없다
        x0,y0,x1,y1=R[a]['x']+3,R[a]['y']+3,R[b]['x']+3,R[b]['y']+3;cx,cy=(x0+x1)/2,(y0+y1)/2
        if y0==y1: mat_(z,'heelsteps',cx,cy+.40,6.4,1.12,**({'flip':1} if x1<x0 else {}))
        else: z.decal(D+'heelsteps.webp',cx+.40-.56,cy-3.2,cx+.40+.56,cy+3.2,turn=1,**({'flip':1} if y1<y0 else {}))
    # 길목마다 등불 한 자루와 눈이 녹은 자리
    posts=mid[2::4][:7]
    for i in posts: x,y=R[i]['x'],R[i]['y'];post(z,x+1.2,y+1.2,3.2,.36);mat_(z,'lampclear',x+2.7,y+2.7,3.0,3.0,raw=1);lit+=1
    must(S.wall('s5_residwall',(R[ex]['x']+3,R[ex]['y']),'n',maxd=5,room=(R[ex]['x'],R[ex]['y'],6,6)),'관사 앞면') ;light(z,R[ex]['x']+3,R[ex]['y']+3.0,3.4,.42,MILK)
    KIND=('eaves','wood','gate','dust','eaves','heap','bike','gate')
    for j,i in enumerate([q for q in range(len(R)) if q not in posts and q!=ex]):
        x,y=R[i]['x'],R[i]['y'];k=KIND[j%8] if i not in busy else 'eaves'
        if k=='eaves': g=put(i,'s5_eaves',clear=1)
        elif k=='gate': g=put(i,'s5_residgate',clear=1) or put(i,'s5_eaves',clear=1)
        elif k=='wood': g=put(i,'s5_woodpile',clear=1)
        elif k=='bike': g=put(i,'s5_bicycle',clear=1)
        elif k=='dust': g=put(i,'s5_dustbin',clear=1)
        else: g=1;obj(z,'s5_snowheap%d'%(j//8%2),x+1.4,y+1.4,pad=-.16)
        n+=bool(g)
        if j%4==1: mat_(z,'snowdrift',x+3.8,y+4.4,3.6,2.4,raw=1,**({'flip':1} if j%8>3 else {}))
        if k=='gate' and g and lit<12: light(z,x+3,y+2.4,2.4,.20,MILK);lit+=1
    assert n>=28,n
    # 담 밑에 바람이 몰아 쌓은 눈: 방마다 뒷벽 두 면, 통로 쪽은 비운다. 가운데 밟힌 길만 어둡다
    for i,q in enumerate(R):
        x,y=q['x'],q['y'];C_=z.cells
        if (x+3,y-1) not in C_: z.decal(D+'wallsnow.webp',x-.05,y,x+6.05,y+2.3+.3*(i%3),raw=1,**({'flip':1} if i%2 else {}))
        if (x-1,y+3) not in C_: z.decal(D+'wallsnow.webp',x,y-.05,x+2.2+.3*((i+1)%3),y+6.05,turn=1,raw=1,**({'flip':1} if i%3==1 else {}))
        if i%2==0 or ((x+3,y-1) in C_ and (x-1,y+3) in C_): mat_(z,'snowdrift',x+(4.6 if i%4 else 1.4),y+(4.8 if i%4 else 1.3),3.3,2.2,raw=1,**({'flip':1} if i%3 else {}))
    for i in(en,r(42,15)): light(z,R[i]['x']+3,R[i]['y']+3,2.8,.16,COLD)
    z.d['clue']='wood';z.edge(2.2,.33);z.d['dark']=0x090c12;return z
def z3():
    """사무실 책상: 뒤집어 둔 보고서, 붉은 줄과 검은 줄이 자꾸 겹치는 행적도, 천장까지 찬 서류 창고, 제복이 비치는 숙직실 거울"""
    z=Z(3);K=keepof(z,[(13.08,5.86,1.0),(26.33,31.69,1.0),(44.29,6.99,1.0),(33.03,18,1.1),(39.5,4.5,1.0)]);S=Slots(z,K);H=Slots(z)
    must(S.wall('s5_desk0',(10.4,3),'n',maxd=2.4),'책상');obj(z,'s5_swivel_s',10.4,6.0,pad=-.08);light(z,10.5,4.9,3.0,.44,MILK);must(H.wall('s5_tracemap',(10.2,3),'n',maxd=2.0,hang=1.25),'행적도');S.wall('s5_filecab0',(12.5,3),'n',maxd=2.0,gap=.03);S.wall('s5_filecab1',(13.6,3),'n',maxd=2.0,gap=.03);H.wall('s5_walltel',(6,6.4),'w',maxd=2.0,hang=1.2);must(S.wall('s5_stove',(6,9.6),'w',maxd=2.4),'난로');light(z,8.0,9.8,2.4,.28,FIRE);mat_(z,'twotrails',12.0,8.8,7.4,4.1)
    # 서류 창고
    n=0
    n+=bool(S.wall('s5_docshelf0',(22.9,25),'n',maxd=2.2,gap=.04))
    for k,y in((1,26.6),(0,28.9),(1,31.2)): n+=bool(S.wall('s5_docshelf%d'%k,(21,y),'w',maxd=2.2,gap=.04))
    assert n>=4,n
    obj(z,'s5_docshelf1_n',31.0,27.0,pad=-.04)
    obj(z,'s5_docladder',23.4,31.0,pad=-.06)
    for k,x,y in((0,30.2,31.4),(1,27.6,25.8)): obj(z,'s5_docbox%d'%k,x,y,pad=-.06)
    mat_(z,'paperspill',30.4,31.6,4.4,3.4);mat_(z,'paperspill',25.0,28.6,3.6,2.8,flip=1);lamp(z,28.2,29.2,3.4,.34)
    # 숙직실
    must(S.wall('s5_mirror',(47.8,3),'n',maxd=2.4),'거울');light(z,47.8,5.4,2.8,.36,BONE);must(S.wall('s5_ironbed',(38,8.4),'w',maxd=2.6),'침대');must(S.wall('s5_uniform',(49.3,3),'n',maxd=2.4),'군복');must(S.wall('s5_wardrobe',(44.0,3),'n',maxd=2.4),'옷장');S.wall('s5_washstand',(41.6,3),'n',maxd=2.2);mat_(z,'wetboots',44.6,10.0,5.6,1.3);light(z,41.0,8.8,2.8,.24,WARM)
    # 복도: 문서장과 벽시계, 늘어선 책상
    for a,x in(('s5_filecab0',4.4),('s5_desk1',20.6),('s5_filecab0',23.4),('s5_filecab1',24.5),('s5_desk1',28.0),('s5_filecab1',31.0),('s5_desk1',35.2),('s5_filecab0',56.0),('s5_docshelf1',59.0)): S.wall(a,(x,14),'n',maxd=2.0,gap=.04)
    H.wall('s5_wallclock',(31.2,14),'n',maxd=2.0,hang=1.6);mat_(z,'wetboots',10.0,18.8,7.0,1.6);mat_(z,'inkspill',36.4,17.0,2.4,1.9)
    for x in(12.2,24.4,41.0,53.4): lamp(z,x,17.4,3.1,.26)
    z.d['clue']='wood';z.edge(2.8,.40);z.d['dark']=0x090706;return z
def z2():
    """계급장의 거리: 눈 덮인 종로 뒷길로 마지막 전차가 지나간다. 불 켜진 양장점과 다방, 셔터를 내린 전당포, 수배 전단이 붙은 게시판과 파출소"""
    z=Z(2);K=keepof(z,[(18,8.5,1.5),(62,8.5,1.5),(37,55.5,1.5),(18,18.5,1.0),(18.3,7.4,1.0),(12.5,4.5,1.0),(56.5,4.5,1.0),(31.5,58.5,1.0)]);S=Slots(z,K);n=0
    for k,x in((0,5.4),(1,9.0),(2,12.8),(3,23.4),(1,27.0),(0,36.6),(2,40.2),(1,43.8),(3,51.2),(0,54.8),(1,68.0),(2,71.6),(0,75.2),(3,78.8),(1,82.6)): n+=out_(z,S.wall('s5_shop%d'%k,(x,22),'n',maxd=2.2,gap=.06))
    assert n>=13,n
    rails(z,31.2,3,86,9);tram(z,'tram',47.6,31.2);light(z,51.9,31.6,3.6,.40,WARM);light(z,46.4,33.4,3.6,.26,MILK);light(z,52.4,29.4,1.8,.26,SPARK)
    must(S.wall('s5_noticeboard',(32.0,22),'n',maxd=2.4),'게시판');obj(z,'s5_policebox',31.6,27.0,pad=-.08);light(z,31.8,28.6,3.0,.36,RED)
    for x,y in((13.4,26.4),(26.0,26.4),(41.6,26.4),(57.6,26.4),(72.6,26.4)): post(z,x,y,3.2,.30)
    for k,x in((0,20.6),(1,50.0),(0,66.0),(1,80.4)): obj(z,'s5_epole%d'%k,x,27.8,pad=-.02)
    many(z,(('s5_rickshaw',24.0,34.6),('s5_handcart',63.6,35.0),('s5_snowheap0',8.8,35.2),('s5_snowheap1',38.4,35.6),('s5_snowheap0',77.8,35.2)),-.16)
    for x,y,k in((14.0,35.4,{}),(33.0,36.4,{'flip':1}),(70.4,35.8,{}),(57.0,37.0,{'flip':1}),(24.0,29.2,{}),(82.0,27.6,{'flip':1})): mat_(z,'snowdrift',x,y,6.4,4.0,**k)
    mat_(z,'heelsteps',17.0,34.0,9.0,1.6);mat_(z,'bootsteps',66.0,33.8,9.0,2.7)
    # 작은 마당 셋: 장독대와 빨래, 우물 펌프, 장작
    many(z,(('s5_jars',13.0,7.6),('s5_laundry',20.8,6.0),('s5_jars',65.6,6.0),('s5_pump',58.0,7.0),('s5_laundry',60.6,12.4),('s5_pump',40.8,53.2),('s5_jars',33.4,53.4)),-.10)
    
    for x,y in((18.0,9.0),(62.0,9.0),(37.0,55.6)): light(z,x,y,3.2,.18,COLD);mat_(z,'snowdrift',x+3.0,y+2.6,5.2,3.4)
    z.d['clue']='wood';z.edge(3.0,.36);z.d['dark']=0x0a0d13;return z
def z1():
    """전차 지나는 술집: 가운데 탁자는 군복들의 자리, 구석 창가가 그녀의 자리. 전차가 지날 때마다 창빛이 마루를 훑는다"""
    z=Z(1);K=keepof(z,[(19.03,16.4,1.0),(16.75,16.6,1.0),(43.19,24.03,1.0),(44.4,25.52,1.0),(4.5,12.5,1.0)]);S=Slots(z,K);H=Slots(z)
    for i,x in enumerate((11.6,14.0,16.4,18.8)): must(S.wall('s5_backbar%d'%(i%2),(x,3),'n',maxd=1.6,gap=.03),x)
    for i,k in enumerate((0,1,2,1,0)): obj(z,'s5_bar%d_n'%k,11.2+2.0*i,6.0,pad=.02)
    for x in(11.4,13.6,15.8,18.4): obj(z,'s5_stool',x,7.1,pad=-.06)
    for x in(12.4,17.6): lamp(z,x,6.5,3.0,.32)
    # 창가: 구석자리의 잭콕 두 잔, 창살 그림자를 끌고 지나가는 전차 불빛
    for x in(24.0,27.4,30.8): must(H.wall('s5_tramwin',(x,3),'n',maxd=1.6,hang=1.15),x);mat_(z,'tramcast',x-.2,6.6,4.6,4.4)
    table(z,0,28.4,6.4,'nW',.86);lamp(z,28.6,6.5,3.0,.42)
    # 가운데: 군복들의 탁자
    table(z,1,17.8,13.2,'NwEs',1.06);lamp(z,18.1,13.3,3.4,.42)
    for k,x,y,q in((2,9.6,12.0,'ne'),(2,25.2,12.6,'wn'),(0,10.4,20.6,'ws'),(2,18.0,22.8,'en'),(0,26.4,20.4,'nw')): table(z,k,x,y,q,.86)
    for x,y in((10.0,20.4),(26.2,20.2)): lamp(z,x,y,3.0,.26)
    must(S.wall('s5_piano',(3,17.4),'w',maxd=2.4),'피아노');must(S.wall('s5_gramo',(3,20.6),'w',maxd=2.4),'축음기');light(z,5.2,18.6,2.8,.28,WARM);H.wall('s5_beerframe',(3,15.0),'w',maxd=2.0,hang=1.35);H.wall('s5_beerframe',(3,24.0),'w',maxd=2.0,hang=1.35);obj(z,'s5_coatrack',4.6,23.6,pad=-.04)
    # 문간: 종 달린 문, 눈 녹은 발자국
    must(S.wall('s5_bardoor',(44.4,19),'n',maxd=2.4),'문');light(z,44.4,21.4,2.8,.32,COLD);obj(z,'s5_coatrack',40.2,20.8,pad=-.04);obj(z,'s5_coatrack',46.6,20.7,pad=-.04);mat_(z,'wetboots',39.4,25.0,9.0,2.0,flip=1);lamp(z,41.6,24.4,2.8,.22)
    mat_(z,'inkspill',26.8,22.4,2.2,1.7);z.d['clue']='wood';z.edge(3.0,.42);z.d['dark']=0x0b0605;return z
TONE={6:(66,(1.04,.99,.96),(214,206,200)),5:(68,(1.10,.97,.88),(224,200,184)),4:(84,(.86,1.0,1.24),(196,208,228)),3:(64,(1.05,1.0,.92),(216,208,194)),2:(84,(.95,1.0,1.08),(204,212,226)),1:(62,(1.08,.98,.90),(222,204,188))}
def zones(tab):
    import setkit as K
    for k,(L,h,w) in TONE.items(): i='sz115-S05-%d'%k;LOOK[i]=K.tint(NAME[k],L,h,w)
    return [z6(),z5(),z4(),z3(),z2(),z1()]
