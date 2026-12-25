from paths27 import OUT9,ART9,HERE9
from comp import *
AX=430     # 몸 가운데(칸)
SH=(870,740)
SKIRT=[(385,470),(330,500),(270,560),(215,590),(150,650),(140,770),(170,860),(300,850),(480,860),(600,850),(700,790),(700,640),(640,590),(600,530),(560,440),(530,400),(470,400)]
TR=[(362,146),(498,146),(512,220),(522,310),(544,430),(585,545),(625,650),(600,720),(520,790),(430,830),(330,790),(250,720),(222,650),(272,545),(316,430),(338,310),(348,220)]
Q1=[(330,560),(318,640),(318,700),(345,745),(362,800),(385,850),(405,800),(420,760),(425,690),(424,640),(405,560)]        # SA 아랫단(곧게 드리운 두 가닥)
Q2=[(262,560),(250,640),(246,700),(262,748),(284,716),(300,740),(286,812),(325,770),(342,712),(352,690),(366,775),(388,760),(384,700),(388,655),(372,644),(330,642),(314,600),(300,560)]     # SG 아랫단(손가락은 뺀다)
Q3=[(480,600),(486,700),(500,790),(545,830),(562,790),(560,700),(545,620)]     # SA 오른쪽 아랫단
C1=[(330,340),(300,420),(262,520),(255,580),(300,600),(345,590),(385,560),(398,480),(392,420),(372,340)]       # SA 외투 왼쪽(사선으로 흐르는 결)
C2=[(345,470),(320,540),(300,620),(330,650),(380,620),(410,560),(412,500),(398,470)]
def teal(c):
    c=c.copy();c[...,2]=np.minimum(c[...,2],c[...,1]*.97+1);return c
def trunk(L):return cv2.GaussianBlur(poly(dense(TR),(L.H,L.W)),(0,0),1.2)
def body():
    L=Lay();T=trunk(L)
    c,m=cut('SA',SKIRT,round_=False);r=(c[...,0]/np.maximum(c[...,2],1));m=m*(1-poly([(596,470),(700,470),(700,600),(620,590)],m.shape));c,m=warp(gold(c),big(m),L,(447,840),(AX,806),1.0);L.over(c,m)
    L.over(np.ones((L.H,L.W,3),np.float32)*np.array([15,20,20],np.float32),T*(L.a<.6)*np.clip((640-np.mgrid[0:L.H,0:L.W][0])/40.,0,1))
    def sh(src,P,sp,dp,s=1.,rot=0,flip=False,g=1.,jg=None,fade=36,ax=(0,1),shadow=.6,sy=None,t=(1,1,1),clip=True):
        c,m=cut(src,P,fade=(fade,0),ax=ax,jg=jg);c,m=warp(teal(gold(c,1.06)),m,L,sp,dp,s,rot,flip,sy)
        if clip is not False:m=m*(T if clip is True else clip)
        L.over(tone(edge(c,m),g,t),m,shadow=shadow)
    J=lambda n,d,s:dict(n=n,dep=d,seed=s)
    # 아래에서 위로 겹겹이: 긴 자락이 등줄기에서 양옆으로 갈라져 흐른다
    R=[('A',((-128,742,1.,26,0,.98),(136,734,1.,-26,1,.94),(-66,772,1.,13,0,1.02),(70,762,1.02,-13,1,.98),(6,794,1.08,3,0,1.08)),1.1),
       ('B',((-104,664,1.,22,0,1.04),(112,652,1.,-22,1,.98),(-36,706,1.05,7,0,1.1),(50,694,1.,-8,1,1.04)),1.18),
       ('A',((-84,572,.95,18,0,1.06),(92,560,.95,-18,1,1.),(-22,618,1.02,4,0,1.12),(40,600,.98,-6,1,1.06)),1.25),
       ('B',((-62,470,.9,13,0,1.08),(68,460,.9,-13,1,1.02),(6,512,.98,1,0,1.14)),1.25),
       ('A',((-50,366,.82,10,0,1.1),(54,358,.82,-10,1,1.04),(2,408,.92,-1,1,1.16)),1.25),
       ('B',((-40,276,.74,8,0,1.1),(44,270,.74,-8,1,1.04),(2,304,.8,1,0,1.16)),1.15)]
    for k,Z,sy in R:
        for x,y,s,r,f,g in Z:
            if k=='A':sh('SA',Q1,(385,850),(AX+x,y),s,r,bool(f),g*1.08,sy=s*sy)
            else:sh('SG',Q2,(305,806),(AX+x,y),s,r,bool(f),g*1.08,sy=s*sy)
    DR=cv2.GaussianBlur(poly(dense([(AX-50,112),(AX-84,124),(AX-112,140),(AX-130,172),(AX-142,230),(AX-156,330),(AX-120,420),(AX,430),(AX+120,420),(AX+156,330),(AX+142,230),(AX+130,172),(AX+112,140),(AX+84,124),(AX+50,112)]),(L.H,L.W)),(0,0),1.2)
    for x,y,s,r,f,g,k in ((-104,300,.70,14,0,1.12,'A'),(106,292,.70,-14,1,1.06,'A'),(-84,352,.72,10,0,1.1,'B'),(88,344,.72,-10,1,1.04,'B'),(-76,268,.66,8,0,1.16,'A'),(78,262,.66,-8,1,1.1,'A')):
        a,P,sp=('SA',Q1,(385,850)) if k=='A' else ('SG',Q2,(305,806));sh(a,P,sp,(AX+x,y),s,r,bool(f),g,sy=s*1.12,clip=DR,shadow=.5)
    # 어깨 드림 밑 겨드랑이 구멍은 아래쪽 자락을 끌어올려 어둡게 메운다
    from scipy.ndimage import binary_fill_holes
    A_=L.a>.5;ho=binary_fill_holes(A_)&~A_;ho=cv2.GaussianBlur(cv2.dilate(ho.astype(np.uint8),np.ones((7,7))).astype(np.float32),(0,0),1.2);uc=np.roll(L.c,-74,0)*.62;na=L.a+ho*(1-L.a);L.c=(L.c*L.a[...,None]+uc*(ho*(1-L.a))[...,None])/np.maximum(na,1e-4)[...,None];L.a=na
    return L
HX,HY=430,14     # 두건 꼭대기
def soft(m,r,keep=None):
    """둘레를 r 칸에 걸쳐 풀어 밑그림에 스미게(keep: 바깥 외곽선 쪽은 또렷하게 둔다)"""
    d=cv2.distanceTransform((np.pad(m,1)>.5).astype(np.uint8),cv2.DIST_L2,5)[1:-1,1:-1];q=np.clip(d/r,0,1)
    return m*(q if keep is None else np.maximum(q,keep))
def head():
    """뒤통수: 양옆은 S 두건·목깃의 왼쪽 반(바깥 외곽선까지)을 좌우로, 가운데 지붕은 SG 의 숙인 두건을 세로로 늘려서"""
    L=Lay();Y,X=np.mgrid[0:870,0:740].astype(np.float32);L.over(np.ones((L.H,L.W,3),np.float32)*np.array([24,24,23],np.float32),cv2.GaussianBlur(poly([(HX-34,60),(HX+34,60),(HX+44,120),(HX+30,170),(HX,196),(HX-30,170),(HX-44,120)],(L.H,L.W)),(0,0),4))
    F2=[(400,92),(436,98),(446,128),(456,160),(468,190),(446,184),(425,168),(408,148),(396,120)]
    for dx,dy,s,g in ((34,64,1.15,.96),(22,44,1.15,1.02),(44,30,1.1,1.05)):
        for f in (0,1):c,m=cut('S',F2);m=soft(m,9.);c,m=warp(gold(c,1.10,135),m,L,(484,96),(HX+(dx if not f else -dx),HY+84+dy),s,0,bool(f));L.over(tone(c,g*(1 if f else .94)),m,shadow=.3,sd=(0,7),sr=6)
    for f in (0,1):   # 지붕 아래 빈 목덜미
        c,m=cut('S',[(437,50),(428,74),(410,100),(418,130),(436,160),(456,176),(450,150),(446,130),(452,112),(470,96),(474,84),(480,60)]);m=soft(m,7.);c,m=warp(gold(c,1.18,150),m,L,(470,96),(HX+(8 if not f else -8),HY+92),1.25,0,bool(f),1.35);L.over(tone(c,1. if not f else .9),m)
    HF=[(486,12),(462,12),(440,22),(437,50),(428,74),(402,94),(376,110),(382,128),(400,146),(420,164),(444,182),(454,176),(450,150),(446,130),(452,112),(470,96),(474,84),(486,60)]
    for f in (0,1):
        c,m=cut('S',HF);k=np.clip((118-Y)/10.,0,1)*np.clip((470-X)/14.,0,1);m=soft(m,11.,k)
        if f:m=m*(1-poly([(428,6),(474,6),(462,17),(450,25),(446,42),(428,44)],m.shape))
        c,m=warp(gold(c,1.18,150),m,L,(484,12),(HX+(1 if not f else -1),HY),1.0,0,bool(f));L.over(tone(c,1. if not f else .84),m,shadow=.35,sd=(0,5),sr=5)
    # 지붕 오른쪽은 S 두건의 앞쪽 둥근 등(술이 없는 매끈한 외곽)을 그대로 쓴다
    c,m=cut('S',[(478,10),(492,11),(506,17),(517,28),(526,44),(533,62),(536,78),(520,76),(500,72),(478,74)]);kk=np.clip((X-478)/10.,0,1)*np.clip((80-Y)/16.,0,1);m=m*kk;c,m=warp(gold(c,1.10,140),m,L,(484,12),(HX,HY),1.30,0,False,1.08);L.over(tone(c,.92),m)
    P=[(388,212),(410,204),(424,209),(438,230),(447,256),(452,290),(446,296),(430,282),(420,276),(400,292),(384,306),(370,316),(364,290),(367,250),(376,226)];c,m=cut('SG',P);kp=np.clip((216-Y)/5.,0,1)*np.clip(1-np.abs(X-408)/16.,0,1);m=soft(m,13.,kp);c,m=warp(gold(c,1.16,165),m,L,(410,204),(HX,HY+4),1.0,0,False,1.5);YY,XX=np.mgrid[0:L.H,0:L.W];k=np.clip((HY+138-YY)/46.,0,1);x=np.abs(XX-HX)/46.;m=m*k*np.clip((1.02-x)/.34,0,1);L.over(tone(c,.80),m)
    # 매끈한 종 모양 외곽과 둥근 그늘
    W=np.interp(YY[:,0],[HY-3,HY+1,HY+5,HY+11,HY+20,HY+32,HY+46,HY+62,HY+78,HY+90,HY+104],[0,8,17,26,34,41,47,54,68,88,130]);bell=np.clip(W[:,None]-np.abs(XX-HX)+.5,0,1);up=np.clip((HY+92-YY)/10.,0,1);L.a=L.a*(1-up*(1-bell))
    u=np.clip(np.abs(XX-HX)/np.maximum(W[:,None],1),0,1);L.c=L.c*(1-up*.42*u**2.6)[...,None]*(1+.05*up*np.clip((HX-XX)/30.,-1,1))[...,None]
    # 두건 끝: SR 의 뾰족한 술
    c,m=cut('SR',[(383,56),(394,56),(404,62),(418,67),(430,74),(436,84),(424,88),(412,86),(402,80),(394,72),(383,64)]);m=m*np.clip((90-Y)/8.,0,1);c,m=warp(gold(c,1.1,140),m,L,(424,82),(HX-3,HY+9),.92,8);L.over(tone(c,.96),m)
    return L
def lab(v,*n):
    z=np.load(OUT9+f'/{v}_lab.npz');a=[str(x) for x in z['n']];m=np.zeros(z['l'].shape,bool)
    for q in n:m|=z['l']==a.index(q)
    return m
def pick(v,n,r=1.2,sm=0,drop=()):
    m=lab(v,*n).astype(np.float32)
    for P in drop:m=m*(poly(P,m.shape)<.5)
    m=cv2.GaussianBlur(m,(0,0),.8);m=np.clip(m*1.6-.3,0,1)*np.clip(art(v)[...,3]/255*1.15-.08,0,1);return art(v)[...,:3].copy(),(soft(m,sm) if sm else m)
def big(m,k=.05):
    n,l,s,_=cv2.connectedComponentsWithStats((m>.35).astype(np.uint8),connectivity=8);z=s[1:,4];ok=np.r_[False,z>=max(z.max()*k,1)];g=cv2.dilate(ok[l].astype(np.uint8),np.ones((3,3)));return m*g
def sleeve(f):
    """등 쪽에서 본 소매: SA 의 곧게 뻗은 소매. f=1 이면 좌우를 뒤집어 화면 왼쪽 팔"""
    L=Lay();c,m=pick('SA',['armN'],drop=[[(360,480),(400,470),(425,500),(425,560),(360,560)],[(446,340),(500,340),(500,452),(462,446),(456,420),(450,390)]])
    c,m=warp(gold(c,1.3,170),m,L,(402,240),(AX+(88 if not f else -88),128),1.,9 if not f else -7,bool(f));sh=1-.52*np.clip((318-np.mgrid[0:L.H,0:L.W][0])/52.,0,1)      # 어깨 드림 밑으로 들어가는 그늘
    L.over(tone(edge(c,m),.98 if not f else .9)*sh[...,None],m);return L
def hand(f):
    L=Lay();a=art('SA');c,m=pick('SA',['foreN','handN']);k=np.clip((a[...,:3].mean(-1)-34)/22.,0,1);m=big(m*np.maximum(k,(np.mgrid[0:870,0:740][0]<530)*1.),.2)
    c,m=warp(c,m,L,(402,240),(AX+(88 if not f else -88),128),1.,9 if not f else -7,bool(f));L.over(c,m);return L
def scroll(n):
    """화면 왼쪽 손: S 의 두루마리 쥔 손과 팔뼈를 뒤집어"""
    L=Lay();c,m=pick('S',[n],drop=[[(560,380),(604,380),(606,404),(600,424),(585,430)]] if n=='wpn' else []);m=m*(np.clip((c[...,0]-c[...,1]+3)/5.,0,1) if n=='foreF' else 1);c,m=warp(c,m,L,(598,352),(AX-164,346),1.,-8,True);L.over(tone(c,.95),m);return L
def strands(f):
    """어깨 뒤에서 흩날리는 외투 가닥: 왼쪽은 SA, 오른쪽은 S 를 뒤집어"""
    L=Lay()
    if not f:c,m=pick('SA',['capN']);c,m=warp(gold(c),m,L,(392,330),(AX-52,196),.92,0,False)
    else:c,m=pick('S',['capN']);c,m=warp(gold(c),m,L,(330,300),(AX+72,262),.80,6,True)
    L.over(tone(c,.96 if not f else .9),m);return L
def show(Ls,out):
    o=Lay()
    for l in Ls:o.over(l.c,l.a)
    Image.fromarray(np.clip(o.bg(),0,255).astype(np.uint8)).save(out,quality=92);return o
PARTS=dict(body=body,head=head,armN=lambda:sleeve(0),armF=lambda:sleeve(1),handN=lambda:hand(0),foreF=lambda:scroll('foreF'),wpn=lambda:scroll('wpn'),capN=lambda:strands(0),capF=lambda:strands(1))
ORD=['capN','capF','foreF','wpn','handN','armF','armN','body','head']
if __name__=='__main__':
    G={k:f() for k,f in PARTS.items()};[g.save('B_'+k) for k,g in G.items()];o=show([G[k] for k in ORD],OUT9+'/b1.jpg');o.save('B')
