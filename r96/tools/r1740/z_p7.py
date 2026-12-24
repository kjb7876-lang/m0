# 7부 네 지역 배치. 서사: 비 그친 횡단보도(윤하람) → 불탄 새빛호텔(장민재) → 청록빌라(고서진·한이경) → 옥상과 도로가 고리로 이어진 곳(옥상의 순환)
import sys
from z_p8 import *
CITY=dict(pools=0,yard=0,road=0,mood='memory',air={'fog':{'k':0},'motes':False})
AM=0xffb45c;TEAL=0x7fe6ea;WHT=0xdce8ff;RED=0xff4a34;EMB=0xff7a30
D=lambda f,w,h=None,dy=0,**o:(lambda s,x,y:s.z.decal(A+f+'.webp',x-w/2,y+dy-(h or w)/2,x+w/2,y+dy+(h or w)/2,**dict(dict(z=2,a=.95),**o)))
def room(s,n):
    r=s.room(n);assert r,(s.id,'방',n);return r
def floor(s,r,f,a=.97,z=1,g=.12,**o):
    x0,y0,x1,y1=r;s.z.decal(A+f+'.webp',x0+g,y0+g,x1-g,y1-g,z=z,a=a,rep=[round((x1-x0)/4.5,2),round((y1-y0)/4.5,2)],**o)
def wall(s,r,f): s.z.wall(A+f+'.webp',r[0]-.4,r[1]-.4,r[2]+.4,r[3]+.4)
def walks(s,dep=1.6,lo=4,skip=()):
    """뒷벽을 따라 난 보도와 연석: 길 폭이 넉넉한 벽에만"""
    c=s.cell
    for w in s.walls:
        if w.L<lo or w.depth<8:continue
        a,b,n=w.a0,w.a1,w.n
        if any(x0-1<=((a+b)/2 if w.side=='top' else n)<=x1+1 and y0-1<=(n if w.side=='top' else (a+b)/2)<=y1+1 for x0,y0,x1,y1 in skip):continue
        k=a+dep if (not c[n,a-1] if w.side=='top' else not c[a-1,n]) else a
        if w.side=='top':s.z.decal(A+'p7-walk.webp',a,n,b,n+dep,z=1,a=1,rep=[round((b-a)/4.5,2),round(dep/4.5,2)]);s.z.line(0xb9bcb8,.15,.85,[(k,n+dep),(b,n+dep)],n=1)
        else:s.z.decal(A+'p7-walk.webp',n,a,n+dep,b,z=1,a=1,rep=[round(dep/4.5,2),round((b-a)/4.5,2)]);s.z.line(0xb9bcb8,.15,.85,[(n+dep,k),(n+dep,b)],n=1)
def lanes(s,rooms,k=2.6,w=.7):
    """길 한가운데의 끊어진 노란 차선: 방의 긴 쪽을 따라. 횡단보도·물건 위에는 안 긋는다"""
    B=[d[1:5] for d in s.z.d['decal'] if re.search('cross|proof|puddle|park|loop|walkman',d[0])]+s.taken
    for r in rooms:
        x0,y0,x1,y1=r;h=(x1-x0)>=(y1-y0);n=(y0+y1)/2 if h else (x0+x1)/2;t=(x0 if h else y0)+1.8;e=(x1 if h else y1)-1.8;run=None
        def out(a,b):
            L=round((b-a)/k)
            s.z.decal(A+'p7-lane.webp',*((a,n-w/2,b,n+w/2) if h else (n-w/2,a,n+w/2,b)),z=1,a=.9,rep=[L,1],**({} if h else {'turn':1}))
        while t+k<=e+.01:
            p=(t+.6,n,t+2,n) if h else (n,t+.6,n,t+2);good=all(p[2]+.3<b[0] or p[0]-.3>b[2] or p[3]+.3<b[1] or p[1]-.3>b[3] for b in B) and s.cell[int(p[1]),int(p[0])] and s.cell[int(p[3]),int(p[2])]
            if good:run=t if run is None else run
            elif run is not None:out(run,t);run=None
            t+=k
        if run is not None:out(run,t)
def cross(s,x,y,turn=0,k=4):
    """횡단보도: 칠 한 장 + 젖은 길에 어리는 빛 한 장"""
    o={'turn':1} if turn else {};s.z.decal(A+'p7-cross.webp',x-k,y-k,x+k,y+k,z=2,a=.96,**o);s.z.decal(A+'p7-cross.webp',x-k,y-k,x+k,y+k,z=4,a=.26,glow=1,color=0xcfe2ff,**o)
# ── 윤하람: 비 그친 저녁의 교차로 ─────────────────────────────────────
def murder01():
    s=Auto('murder01','p7road',21,any=1,most={'w_car':1,'w_carb':4,'w_carc':4,'w_stop':5,'w_vend':8,'w_barrier':10,'w_signal':16,'w_umbrella':4,'w_pole':14,'w_lamp':22},cap=0x3a3c42,**CITY,hue=[0.861, 1.001, 1.401],tone={'floor':[1.34,1.36,1.44],'wall':[1.40,1.32,1.24],'cap':[1,1,1.05]});z=s.z
    for n in(20,21,13,10,7,12):wall(s,room(s,n),'p7-w-brick')
    for n in(18,6,45,23):wall(s,room(s,n),'p7-w-hoard')
    # 사고가 난 자리: 집결지 앞 횡단보도, 미끄러진 바퀴 자국, 흩어진 교정지와 접힌 우산
    cross(s,16,33);z.decal(A+'p7-skid.webp',17.5,26.6,26.5,35.6,z=3,a=.9);z.decal(A+'p7-proof.webp',8.6,33.4,14.6,39.0,z=4,a=.96)
    s.near(24.6,30.6,[('w_car',0,0),glow_pt(3.0,.34,0xffe2a8,.6)],4);s.near(9.4,30.4,[('w_umbrella',0,0)],3)
    for x,y,t in((56.5,56,1),(16.5,74,0),(62,73,0),(89,35,0),(57,34,1),(82,11,1),(42.5,13,0),(16,12.5,0)):cross(s,x,y,t)
    walks(s)
    lamp=[('w_lamp',0,0),glow_pt(2.8,.46,AM,1.0)];sig=[('w_signal',0,0),glow_pt(2.2,.40,TEAL,.9)]
    M=[('stop',3.6,3,lambda p,h:[p('w_stop',1.6)],lamp_post(2.4,.34,WHT,1.6,1.3)),('vend',2.6,2,lambda p,h:[p('w_vend',.7),p('w_trash',1.9)],lamp_post(1.9,.40,0xff9a80,.7,1.2)),('pole',1.6,2,lambda p,h:[p('w_pole',.8)]),('polebag',2.6,2,lambda p,h:[p('w_pole',.6),p('w_trash',1.8)]),
       ('lamp',1.4,2,lambda p,h:[p('w_lamp',.7,1.2)],lamp_post(2.8,.46,AM,.7,2.0)),('bol',3.4,2,lambda p,h:[p('w_signal',.4,1.2),p('w_bollard',2.0,1.25)],lamp_post(2.0,.40,TEAL,.5,1.9)),('work',4.0,3,lambda p,h:[p('w_barrier',1.4,1.0),p('w_cones',3.2,1.0)],lamp_post(1.9,.30,0xffd070,1.6,1.6)),
       ('car',4.4,4,lambda p,h:[p('w_carb',2.2,2.6)]),('car2',4.4,4,lambda p,h:[p('w_carc',2.2,2.6)])]
    for r in s.rooms:
        w,h=r[3]-r[1],r[4]-r[2]
        if max(w,h)>30:continue
        s.fill(r[1:],M if min(w,h)>8 else M[2:6],cover=.50 if min(w,h)>8 else .3,cap=5)
    for b in s.mids(9):s.solo(b,[sig,lamp,[('w_cones',0,0)]],2)
    I=[[('w_barrier',0,0),('w_cones',1.7,.6),D('p7-puddle-a',5,dy=1.2),glow_pt(2.0,.30,0xffd070)],[D('p7-puddle-a',6.4)],[('w_carc',0,0),D('p7-puddle-b',5.4,dy=.25,z=1)],[D('p7-puddle-b',6.0)],[('w_umbrella',0,0),D('p7-proof',5.2,dy=1.4,z=3)]]
    s.sights([],I,npic=0);s.solo(s.all(),[lamp,sig,[('w_pole',0,0)],[('w_trash',0,0)],[('w_cones',0,0)]],12,sep=8,lim=0)
    lanes(s,[r[1:] for r in s.rooms if r[0] not in(1,18,16) and min(r[3]-r[1],r[4]-r[2])>=7])
    return s
# ── 장민재와 새빛호텔: 불탄 채 닫힌 호텔 ───────────────────────────────
def murder02():
    s=Auto('murder02','p7hotel',22,any=1,most={'n_desk':2,'n_sign':10,'n_cctv':5,'n_bed':14,'n_debris':22,'n_panel':14,'n_alarm':12,'n_sofa':12,'n_cart':12},cap=0x33241f,**CITY,hue=[1.265, 0.953, 0.682],tone={'floor':[1.42,1.26,1.18],'wall':[1.40,1.28,1.14],'cap':[1.1,1,.95]});z=s.z;G=0x7dffb0
    lob,sec,mac=(3,21),(10,),(9,8,17)
    for n in lob:floor(s,room(s,n),'p7-lobby')
    for n in sec+mac:wall(s,room(s,n),'p7-w-serv');floor(s,room(s,n),'p7-serv')
    z.decal(A+'p7-rug.webp',83.6,46.4,93.4,56.2,z=2,a=.96)
    # 양탄자 가장자리 띠: 짙은 단과 가는 금실 두 줄
    for r in s.rooms:
        x0,y0,x1,y1=r[1:];w,h=x1-x0,y1-y0
        if r[0] in lob+sec+mac or min(w,h)<6 or max(w,h)>30:continue
        for q,c,k,a in((.46,0x2c0f10,.62,.72),(.92,0xa87a46,.085,.62),(1.16,0x8a4a34,.085,.55)):
            P=[(x0+q,y0+q),(x1-q,y0+q),(x1-q,y1-q),(x0+q,y1-q)]
            for i in range(4):u,v=P[i],P[(i+1)%4];z.line(c,k,a,[u,v],n=1)
    # 1층 로비: 열쇠 걸린 프런트와 '공실' 장부
    s.near(86,46.6,[('n_desk',0,0),glow_pt(2.6,.40,0xffcf90)],5)
    al=('alarm',1.4,2,lambda p,h:[h('n_alarm',.7,.95)],lamp_post(1.6,.40,RED,.7,.8));sg=('sign',1.8,2,lambda p,h:[h('n_sign',.9,1.15)],lamp_post(1.7,.40,G,.9,.8))
    sofa=('sofa',2.8,3,lambda p,h:[p('n_sofa',1.3)]);cart=('cart',1.8,2,lambda p,h:[p('n_cart',.9)],lamp_post(1.6,.22,0xffcf90,.9,1.1));bed=('bed',2.6,4,lambda p,h:[p('n_bed',1.1)],lamp_post(1.9,.26,0xffb070,1.1,1.8));bed2=('bed2',4.8,4,lambda p,h:[p('n_bed',1.0),p('n_bed',3.6)],lamp_post(2.4,.26,0xffb070,2.3,1.8))
    deb=('deb',2.8,3,lambda p,h:[p('n_debris',1.3)],lamp_post(1.9,.34,EMB,1.3,1.2));cc=('cctv',3.2,3,lambda p,h:[p('n_cctv',1.5)],lamp_post(2.4,.46,0x8cc4ff,1.5,1.4));pan=('panel',1.9,2,lambda p,h:[p('n_panel',.95)],lamp_post(1.6,.26,RED,.95,1.1));pan2=('panel2',3.8,2,lambda p,h:[p('n_panel',.95),p('n_panel',2.7)],lamp_post(2.0,.30,RED,1.8,1.1))
    L=[sofa,cart,sg,sofa];S_=[cc,pan,al,cc,pan2];K=[pan,pan2,al,pan2,sg];B=[bed,bed2,deb,al,cart];H=[deb,sg,al,sofa,cart]
    kind={3:L,21:L,12:L,10:S_,9:K,8:K,17:K,5:B,7:B,6:B,42:B,23:B,14:B,13:B,16:B}
    for r in s.rooms:
        w,h=r[3]-r[1],r[4]-r[2]
        if max(w,h)>30:continue
        s.fill(r[1:],kind.get(r[0],H),cover=.60 if min(w,h)>8 else .4,cap=5)
    for n in(20,2,14,6,12,5,18,0):
        x0,y0,x1,y1=room(s,n);D('p7-burn-a' if n%4 else 'p7-burn-b',min(8.5,min(x1-x0,y1-y0)*.8),z=2,a=.92)(s,x0+(x1-x0)*(.36 if n%3 else .62),y0+(y1-y0)*.56)
    for q,g in(((36,34),[('n_sofa',-1.7,0),('n_sofa',1.7,0),('n_cart',0,1.9),glow_pt(2.6,.26,0xffcf90)]),((47,41),[('n_debris',0,0),('n_sofa',2.4,.6),glow_pt(2.2,.40,EMB)]),((8,58.5),[('n_cctv',0,0),glow_pt(2.6,.46,0x8cc4ff,1.0)]),((24,84),[('n_panel',-.9,0),('n_panel',.9,0),glow_pt(1.8,.30,RED)])):s.near(*q,g,4)
    I=[[('n_debris',0,0),D('p7-burn-b',6.4,z=2,a=.92),glow_pt(2.6,.40,EMB)],[('n_sofa',-1.6,0),('n_sofa',1.6,0),glow_pt(2.0,.22,0xffcf90)],[('n_cart',0,0),glow_pt(1.6,.22,0xffcf90)],[('n_bed',0,0),D('p7-burn-a',6.0,z=2,a=.9),glow_pt(2.0,.28,EMB)],[('n_debris',0,0),glow_pt(2.0,.40,EMB)]]
    s.sights([],I,npic=0)
    for b in s.mids(8):s.solo(b,[[('n_debris',0,0),glow_pt(1.8,.34,EMB)],[('n_cart',0,0)]],1)
    s.solo(s.all(),[[('n_debris',0,0),glow_pt(1.8,.34,EMB)],[('n_cart',0,0)],[('n_panel',0,0),glow_pt(1.6,.26,RED)]],8,sep=8,lim=0)
    return s
# ── 고서진과 청록빌라: 낡은 다세대. 필로티 주차장, 복도, 열두 집 ─────────────────
def murder04():
    s=Auto('murder04','p7villa',23,most={'v_door':16,'v_meter':8,'v_mail':4,'v_desk':8,'v_sink':8,'w_carb':4,'w_carc':3,'v_bike':14,'v_shoe':16,'v_dry':15,'v_jars':18},cap=0x4c5450,**CITY,keep_=0,hue=[0.743, 1.074, 1.024],tone={'floor':[1.30,1.30,1.22],'wall':[1.32,1.30,1.16],'cap':[1,1.05,1.02]});z=s.z;Y=0xffd890
    s.z.d.pop('keep_',None)
    # 바깥: 빌라 바로 옆 횡단보도와 필로티 주차장
    for n in(3,32):floor(s,room(s,n),'p7-asph')
    for n in(3,27,26,28):wall(s,room(s,n),'p7-w-brick')
    cross(s,88,53,1);s.near(82,50,[('w_signal',0,0),glow_pt(2.2,.40,TEAL,.9)],4)
    for x in(53.5,64.5,76,86.5):[z.decal(A+'p7-park.webp',x-4.9,3.2,x+4.9,11.4,**o) for o in(dict(z=2,a=.95),dict(z=4,a=.30,glow=1,color=0xe6ecff))]
    for i,x in enumerate((50.2,64.4,79.5,86.4)):s.near(x,6.6,[('w_car'+'bc'[i%2],0,0,{'flip':True})],2.5)
    # 집집마다: 장판, 꽃무늬 벽지
    U=[13,14,15,16,17,18,19,20,21,22,23,24]
    desk=[('v_desk',0,0),D('p7-state',3.6,dy=2.3,z=3),glow_pt(2.0,.40,Y,.8)]
    for i,n in enumerate(U):
        r=room(s,n);x0,y0,x1,y1=r;floor(s,r,'p7-jang');wall(s,r,'p7-w-paper')
        mat=('mat',2.6,3,lambda p,h:[p('e2_mat',1.2)],lamp_post(1.8,.28,Y,1.2,1.6));sk=('sink',2.4,2,lambda p,h:[p('v_sink',1.15)],lamp_post(1.6,.30,Y,1.1,1.2));dr=('dry',1.8,2,lambda p,h:[p('v_dry',.9)]);sh=('shoe',1.4,2,lambda p,h:[p('v_shoe',.7)]);dk=('desk',2.2,3,lambda p,h:[p('v_desk',1.0)],lamp_post(2.0,.38,Y,1.0,1.3));jr=('jars',1.6,2,lambda p,h:[p('v_jars',.8)])
        s.fill(r,[[dk,sh],[sk,dr],[mat,sh],[sk,jr]][(i+i//4)%4],cover=.62,cap=3,avoid=1)
        if n in(13,23):z.decal(A+'p7-state.webp',(x0+x1)/2-2.0,(y0+y1)/2-1.0,(x0+x1)/2+2.0,(y0+y1)/2+3.0,z=3,a=.95)
    # 복도: 세대 현관문과 계량기, 문 앞의 신발장·자전거·장독
    door=('door',1.8,2,lambda p,h:[h('v_door',.9,.02)],lamp_post(1.7,.36,Y,.9,.9));met=('meter',2.0,2,lambda p,h:[h('v_meter',1.0,.62)]);doorset=('doorset',3.4,2,lambda p,h:[h('v_door',.9,.02),p('v_shoe',2.4)],lamp_post(1.7,.36,Y,.9,.9))
    bike=('bike',2.0,2,lambda p,h:[p('v_bike',1.0)]);jars=('jars',1.8,2,lambda p,h:[p('v_jars',.9)]);mail=('mail',2.2,2,lambda p,h:[h('v_mail',1.1,.85)],lamp_post(1.8,.36,Y,1.1,1.0))
    for r in s.rooms:
        if r[0] in U:continue
        w,h=r[3]-r[1],r[4]-r[2]
        if r[0] in(27,28):M=[bike,met,('cones',1.8,2,lambda p,h:[p('w_cones',.9)]),('trash',1.8,2,lambda p,h:[p('w_trash',.9)])]
        elif r[0] in(3,32):M=[('lamp',1.4,2,lambda p,h:[p('w_lamp',.7)],lamp_post(2.6,.44,AM,.7,1.8)),('pole',1.6,2,lambda p,h:[p('w_pole',.8)]),('trash',1.8,2,lambda p,h:[p('w_trash',.9)])]
        elif r[0] in(26,31):M=[mail,bike,met,mail]
        else:M=[door,doorset,met,bike,jars,door]
        s.fill(r[1:],M,cover=.58,cap=5)
    Dw=[('v_dry',0,0),('v_jars',1.7,.4)]
    for n,q in((2,(16,33)),(26,(88,31)),(8,(69,95))):[z.decal(A+'p7-emblem.webp',q[0]-3.6,q[1]-3.6,q[0]+3.6,q[1]+3.6,**o) for o in(dict(z=2,a=.95),dict(z=4,a=.30,glow=1,color=0xa8fff0))]
    I=[[('v_bike',-.8,0),('v_jars',1.2,.2)],Dw,[('w_trash',0,0),('v_bike',1.6,.2)],[('v_jars',-.7,0),('v_shoe',.9,0)],[('v_dry',0,0)]]
    s.sights([],I,npic=0)
    for b in s.mids(9):s.solo(b,[[('v_bike',0,0)],[('v_jars',0,0)],[('v_dry',0,0)]],1)
    s.solo(s.all(),[[('v_jars',0,0)],[('v_shoe',0,0)],[('v_bike',0,0)]],6,sep=8,lim=0)
    return s
# ── 옥상의 순환: 초록 옥상과 젖은 도로가 한 고리로 이어진다 ───────────────────────
def murder03():
    s=Auto('murder03','p7roof',24,most={'r_head':4,'r_tank':9,'r_ac':18,'r_vent':18,'r_line':11,'r_pots':15,'r_rail':20,'w_signal':12,'w_car':1,'w_carb':2,'w_carc':2,'w_umbrella':2,'w_lamp':10,'v_jars':10},cap=0x4a4d4c,**CITY,hue=[0.912, 1.061, 0.654],tone={'floor':[1.36,1.38,1.36],'wall':[1.30,1.28,1.24],'cap':[1,1,1]});z=s.z
    # 가운데 고리: 구덩이 둘레의 순환, 그 속에 도는 신호등
    cx,cy=38.5,68.5;z.decal(A+'p7-loop.webp',cx-13.2,cy-13.2,cx+13.2,cy+13.2,z=3,a=.95);z.decal(A+'p7-loop.webp',cx-13.2,cy-13.2,cx+13.2,cy+13.2,z=4,a=.42,glow=1,color=0x8ff4f4)
    z.put('r_loop',cx+.4,cy+1.0,free=True,up=66);glow_at(z,cx,cy,7.0,.40,TEAL)
    # 난간 너머로 내려다보이는 같은 저녁의 도로
    z.decal(A+'p7-below.webp',45.6,13.4,77.4,28.6,a=.94,raw=1,color=0xb8bcc8)
    # 옥상에 겹친 도로: 보도블록이 아니라 아스팔트와 횡단보도가 그대로 이어 붙는다
    for n in(11,18,15,5,9):floor(s,room(s,n),'p7-asph',g=.0)
    def teal(x,y,k=4,t=0):
        o={'turn':1} if t else {};z.decal(A+'p7-cross-b.webp',x-k,y-k,x+k,y+k,z=2,a=.95,**o);z.decal(A+'p7-cross-b.webp',x-k,y-k,x+k,y+k,z=4,a=.34,glow=1,color=0x8ff4f4,**o)
    teal(61.5,34.5,4.4,1);teal(66,69,4.2);teal(11,69,4.2);teal(38.5,47,3.8,1);teal(68,7.5,3.8,1)
    WX,WY=18.4,30.6  # 싸움이 끝나면 (16,33)에 상자가 솟는다 → 사람 그림은 그 위쪽에
    for o in(dict(z=2,a=.95),dict(z=4,a=.40,glow=1,color=0x8ff4f4)):z.decal(A+'p7-walkman.webp',WX-4.2,WY-4.2,WX+4.2,WY+4.2,**o)
    z.decal(A+'p7-loop.webp',9.4,5.4,22.6,18.6,z=2,a=.85);z.decal(A+'p7-loop.webp',9.4,5.4,22.6,18.6,z=4,a=.34,glow=1,color=0x8ff4f4)
    rail=('rail',2.7,2,lambda p,h:[p('r_rail',1.3,.35)]);rail2=('rail2',5.1,2,lambda p,h:[p('r_rail',1.3,.35),p('r_rail',3.7,.35)]);ac=('ac',1.8,2,lambda p,h:[p('r_ac',.8)]);ac2=('ac2',3.2,2,lambda p,h:[p('r_ac',.8),p('r_ac',2.3)]);vent=('vent',1.2,2,lambda p,h:[p('r_vent',.6)]);pots=('pots',2.0,2,lambda p,h:[p('r_pots',.95)])
    tank=('tank',2.0,3,lambda p,h:[p('r_tank',1.0)]);line=('line',3.2,3,lambda p,h:[p('r_line',1.6,1.2)]);head=('head',3.2,4,lambda p,h:[p('r_head',1.5)],lamp_post(2.4,.42,0xffcf90,1.3,2.0));jar=('jar',1.6,2,lambda p,h:[p('v_jars',.8)])
    sig=('sig',1.2,2,lambda p,h:[p('w_signal',.6)],lamp_post(2.0,.42,TEAL,.6,1.3));lam=('lamp',1.4,2,lambda p,h:[p('w_lamp',.7)],lamp_post(2.7,.44,AM,.7,1.8));car=('car',4.2,4,lambda p,h:[p('w_carb',2.1,1.5)]);car2=('car2',4.2,4,lambda p,h:[p('w_carc',2.1,1.5)]);bol=('bol',2.4,2,lambda p,h:[p('w_bollard',1.2)])
    for r in s.rooms:
        w,h=r[3]-r[1],r[4]-r[2]
        if r[0] in(24,12,23) or max(w,h)>30:continue
        s.fill(r[1:],[sig,lam,car,car2,bol,rail] if r[0] in(11,18,15,5,9) else [rail,rail2,ac,ac2,vent,pots,tank,line,head,jar],cover=.56 if min(w,h)>8 else .4,cap=5)
    I=[[('r_line',0,0),('r_pots',1.9,.9)],[('r_tank',0,0),('r_vent',1.9,.5)],[('r_vent',-.9,0),('r_vent',.9,.3)],[('w_car',0,0),D('p7-puddle-b',5.4,dy=.25,z=2),glow_pt(2.8,.30,0xffe2a8,.8)],[('r_head',0,0),glow_pt(2.4,.36,0xffcf90,1.4)],[('w_umbrella',0,0),D('p7-proof',5.0,dy=1.4,z=3)],[('r_ac',-.8,0),('r_ac',.8,0)],[D('p7-puddle-a',6.0)]]
    s.sights([],I,npic=0)
    for b in s.mids(9):s.solo(b,[[('r_vent',0,0)],[('r_pots',0,0)],[('w_signal',0,0),glow_pt(2.0,.40,TEAL,.9)]],1)
    s.solo(s.all(),[[('r_ac',0,0)],[('r_vent',0,0)],[('w_signal',0,0),glow_pt(2.0,.40,TEAL,.9)],[('r_pots',0,0)]],8,sep=8,lim=0)
    return s
ALL=dict(murder01=murder01,murder02=murder02,murder04=murder04,murder03=murder03)
if __name__=='__main__':
    for k in [a for a in sys.argv[1:] if a in ALL] or list(ALL):
        s=ALL[k]();s.report();preview(s.z,f'/tmp/w/r17/pv_{k}.jpg',f'{TILES}/{s.z.look}.webp',s=.34,grid='-g' in sys.argv,tone=(.62,.46,.52))
