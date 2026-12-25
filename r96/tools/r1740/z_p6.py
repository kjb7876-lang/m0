# 6부 네 지역 배치. 서사: 두 몽세가 하나로 짜인 성(서쪽은 잔혹동화의 서양 성, 동쪽은 무속 몽세의 우리 성) → 부서진 성문과 봉인 → 함께 되찾은 안채 → 미카엘라의 기록실
import sys
from z_p8 import *
import json;WALLS6=json.load(open('/tmp/w/geo/W6.json'))
HAN=dict(pools=0,yard=0,road=0,mood='memory',air={'fog':{'k':0},'motes':False})
CW,CK,GD,EMB,PAP=0xa9c4ff,0xffb878,0xffd890,0xff7a30,0xffe2b0
XS=43   # 두 성이 만나는 줄
D=lambda f,w,h=None,dy=0,**o:(lambda s,x,y:s.z.decal(A+f+'.webp',x-w/2,y+dy-(h or w)/2,x+w/2,y+dy+(h or w)/2,**dict(dict(z=2,a=.95),**o)))
def room(s,n):
    r=s.room(n);assert r,(s.id,'방',n);return r
def rects(cells):
    """칸 모음을 겹치지 않는 네모들로"""
    c=set(cells);o=[]
    for x,y in sorted(c,key=lambda q:(q[1],q[0])):
        if (x,y) not in c:continue
        x1=x
        while (x1+1,y) in c:x1+=1
        y1=y
        while all((i,y1+1) in c for i in range(x,x1+1)):y1+=1
        for j in range(y,y1+1):
            for i in range(x,x1+1):c.discard((i,j))
        o.append((x,y,x1+1,y1+1))
    return o
def cover(s,f,test,a=1,**o):
    for r in rects([q for q in s.C if test(*q)]):s.z.decal(A+f+'.webp',*r,**dict(dict(z=1,a=a,grid=4.5),**o))
def emb(s,f,x,y,r,g=None,a=.32):
    """바닥 문장: 칠 한 장 + 옅게 어리는 빛 한 장(수묵이 푸른빛을 잿빛으로 만들지 않게)"""
    s.z.decal(A+f+'.webp',x-r,y-r,x+r,y+r,z=3,a=.95)
    if g:s.z.decal(A+f+'.webp',x-r,y-r,x+r,y+r,z=4,a=a,glow=1,color=g)
def seam(s,x):
    """두 바닥이 만나는 줄마다 붉은 실"""
    c=s.cell;y=0
    while y<s.H:
        if not(c[y,x] and c[y,x-1]):y+=1;continue
        e=y
        while e<s.H and c[e,x] and c[e,x-1]:e+=1
        for a_,k in((dict(z=2,a=1),0),(dict(z=4,a=.30,glow=1,color=0xff6a50),1)):s.z.decal(A+'p6-seam.webp',x-.5,y,x+.5,e,turn=1,rep=[max(1,round((e-y)/3)),1],**a_)
        y=e
def sky(s,x,y,f,g,k=.2):
    """구덩이 칸만큼만 보이는 하늘(그림은 구덩이를 감싸는 네모에 한 장)"""
    v=(1-s.cell).astype(np.uint8);n,l=cv2.connectedComponents(v,connectivity=4);q=np.argwhere(l==l[int(y),int(x)]);assert l[int(y),int(x)],(s.id,x,y);x0,y0,x1,y1=q[:,1].min(),q[:,0].min(),q[:,1].max()+1,q[:,0].max()+1
    cx,cy=(x0+x1)/2,(y0+y1)/2;r=max(x1-x0,y1-y0)/2+k;w=[round(float(e),2) for e in(cx-r,cy-r,cx+r,cy+r)]
    for c in rects([(int(j),int(i)) for i,j in q]):s.z.decal(A+f+'.webp',*c,a=1,raw=1,color=0xd6d8e0,win=w)
    glow_at(s.z,cx,cy,r*1.15,.22,g);return cx,cy,r
def beam(f,w,l,a,c,du):
    """창에서 바닥으로 드리운 빛"""
    def post(s,W,u):
        x0,y0=W.xy(u+du-w/2,.4);x1,y1=W.xy(u+du+w/2,.4+l);s.z.decal(A+f+'.webp',min(x0,x1),min(y0,y1),max(x0,x1),max(y0,y1),z=4,a=a,glow=1,**({'turn':1} if W.side=='left' else {}))
    return post
def strip(s,f,x0,y0,x1,y1,k,z=2,**o):
    """되풀이 띠: 긴 쪽을 따라 k 칸마다"""
    h=x1-x0>=y1-y0;s.z.decal(A+f+'.webp',x0,y0,x1,y1,z=z,a=.96,rep=[max(1,round((x1-x0 if h else y1-y0)/k)),1],**({} if h else {'turn':1}),**o)
def back(s,art,x,y,g=()):
    """뒷벽에 등을 댄 큰 물건을 정한 자리에. 자리가 막히면 멈춘다"""
    v=.16-min([b[1] for b in footof(art)] or [0]);ok=s.commit([(art,x,y+v,{})]);assert ok,(s.id,art,x,y);s.solos.append((x,y+v))
    for t in g:t(s,x,y+v)
# 묶음 — 서쪽(서양 성)
WIN=('win',1.9,2,lambda p,h:[h('c_winw',.95,-.14)],beam('p6-beam-w',1.7,3.4,.40,CW,.95));TAP=('tap',2.0,2,lambda p,h:[h('v_tap',1.0,-.05)]);ARM=('armor',1.9,2,lambda p,h:[p('v_armor',1.05)]);LAN=('lantern',1.2,2,lambda p,h:[p('v_lantern',.6)],lamp_post(2.0,.36,GD,.6,.9))
RACK=('rack',2.0,2,lambda p,h:[p('v_rack',1.0)]);WHL=('wheel',2.2,2,lambda p,h:[p('v_wheel',1.1)]);TBL=('table',2.6,3,lambda p,h:[p('v_table',1.25)],lamp_post(1.9,.30,GD,1.2,1.2))
HALL=('hall',6.4,2,lambda p,h:[p('v_armor',.95),h('v_tap',3.1,-.05),p('v_armor',5.3)]);WW=('win2',5.6,2,lambda p,h:[h('c_winw',1.0,-.14),p('v_lantern',2.8),h('c_winw',4.6,-.14)],beam('p6-beam-w',1.7,3.4,.40,CW,1.0),beam('p6-beam-w',1.7,3.4,.40,CW,4.6),lamp_post(1.9,.32,GD,2.8,.9))
WEST=[WIN,TAP,ARM,LAN,RACK,WHL,TBL,HALL,WW]
# 묶음 — 동쪽(우리 성)
WNK=('wink',2.7,2,lambda p,h:[h('c_wink',1.35,-.30)],beam('p6-beam-k',2.0,3.2,.34,CK,1.35));SOT=('sot',1.4,2,lambda p,h:[p('k_sot',.65)]);BUK=('buk',2.2,2,lambda p,h:[p('k_buk',1.1)]);LNT=('lant',1.3,2,lambda p,h:[p('k_lant',.45)],lamp_post(2.0,.36,CK,.6,.9))
ALT=('altar',3.0,3,lambda p,h:[p('k_byeong',1.45,.30),p('k_altar',1.45,1.15)],lamp_post(2.2,.36,CK,1.4,1.7));SPR=('spear',2.0,2,lambda p,h:[p('k_spear',1.0)]);JAR=('jar',1.8,2,lambda p,h:[p('k_jar',.9)]);TAL=('tal',1.8,2,lambda p,h:[h('k_tal',.9,-.05)])
KK=('wink2',7.0,2,lambda p,h:[h('c_wink',1.35,-.30),p('k_lant',3.3),h('c_wink',5.5,-.30)],beam('p6-beam-k',2.0,3.2,.34,CK,1.35),beam('p6-beam-k',2.0,3.2,.34,CK,5.5),lamp_post(1.9,.32,CK,3.5,.9));JT=('jartal',3.8,2,lambda p,h:[h('k_tal',.9,-.05),p('k_jar',2.7)])
EAST=[WNK,SOT,BUK,LNT,ALT,SPR,JAR,TAL,KK,JT]
WS=[[('v_lantern',0,0),glow_pt(2.0,.34,GD)],[('v_armor',0,0)],[('v_wheel',0,0)],[('v_rack',0,0)]]
KS=[[('k_lant',0,0),glow_pt(2.0,.34,CK)],[('k_jar',0,0)],[('k_dol',0,0)],[('k_sot',0,0)],[('k_haetae',0,0)]]
MOSTW={'v_armor':12,'v_knight':4,'v_tap':8,'v_lantern':12,'v_wheel':5,'v_rack':5,'v_table':4,'v_book':1,'c_winw':9};MOSTK={'k_jang':3,'k_sot':8,'k_buk':4,'k_byeong':4,'k_lant':12,'k_altar':4,'k_tree':2,'k_haetae':5,'k_spear':5,'k_jar':10,'k_dol':7,'k_tal':5,'c_wink':8}
def sides(s,W,K,x,cover_=.58,skip=()):
    """x 줄을 경계로 서쪽 방은 W, 동쪽 방은 K 로 뒷벽을 채운다"""
    for r in s.rooms:
        w,h=r[3]-r[1],r[4]-r[2]
        if max(w,h)>30 or r[0] in skip:continue
        for b,M in(((r[1],r[2],min(r[3],x),r[4]),W),((max(r[1],x),r[2],r[3],r[4]),K)):
            if b[2]-b[0]>=2.4:s.fill(b,M,cover=cover_ if min(w,h)>8 else .42,cap=5)
# ── 성 안에 소환된 의목사: 두 몽세가 한 줄로 맞붙은 성 ─────────────────────────────
def hando01():
    s=Auto('hando01','p6a',31,most={**MOSTW,**MOSTK,'c_gate':1,'c_seats':1,'c_plan':1,'c_core':1},cap=0x3c4048,**HAN,hue=[.99,.95,1.42],split={'x':XS,'soft':1.4,'a':[1.0,1.0,1.0],'b':[1.0,.85,.46]},tone={'floor':[1.50,1.48,1.50],'wall':[1.46,1.42,1.42],'cap':[1,1,1.05]});z=s.z
    for x,y in((45,110),(46.5,110),(45,111),(47.6,111)):s.keep.append((x,y,1.4))
    cover(s,'p6-jeon',lambda x,y:x>=XS,color=0xfff0dc);seam(s,XS);z.wall(A+'p6-w-seam.webp',41.9,0,46.7,111.6);z.wall(A+'p6-w-han.webp',XS,0,99,120)
    # 두 창문 너머의 하늘이 서로 전혀 달랐다
    sky(s,32.5,92.5,'p6-sky-w',CW);sky(s,63.5,69.5,'p6-sky-k',CK);sky(s,71.5,13.5,'p6-sky-k',CK)
    # 알현실: 나란한 두 자리, 서쪽은 융단 동쪽은 멍석
    back(s,'c_seats',40.9,3.0,[glow_pt(3.4,.34,GD)]);strip(s,'p6-carpet',39.7,5.4,41.9,17.0,3.0);z.decal(A+'p6-mat.webp',44.2,6.2,49.0,9.8,z=2,a=.96);z.decal(A+'p6-mat.webp',44.2,11.4,49.0,15.0,z=2,a=.96)
    # 두 성을 꿰맨 성문, 그 앞의 작전판과 공동 코어
    back(s,'c_gate',43.0,30.0,[glow_pt(3.4,.26,GD)]);s.near(39.4,39.6,[('c_plan',0,0),glow_pt(2.4,.36,GD)],2.6);assert s.near(50.6,52.6,[('c_core',0,0),glow_pt(4.2,.50,GD)],3)
    emb(s,'p6-west',28.5,71.6,4.6,CW);emb(s,'p6-west',14,93.6,4.6,CW);emb(s,'p6-west',20,36.2,4.6,CW);emb(s,'p6-east',73,94,4.6,CK);emb(s,'p6-east',75.6,52,4.6,CK)
    s.near(23.4,64.6,[('v_book',0,0),glow_pt(2.6,.40,GD)],3)
    for x,y in((13.4,32),(28.6,32),(5.0,62.6)):s.near(x,y,[('v_knight',0,0)],2.6)
    for x,y in((66.5,60.6),(56.6,60.4)):s.near(x,y,[('k_jang',0,0)],3)
    s.near(76.5,66.5,[('k_tree',0,0),glow_pt(2.6,.26,CK)],4);s.near(64.5,8.0,[('k_tree',0,0)],3)
    for x,y in((66.8,86.6),(78.4,86.6)):s.near(x,y,[('k_haetae',0,0)],2.6)
    sides(s,WEST,EAST,XS)
    fillin(s,XS,[[('v_table',0,0),glow_pt(2.0,.30,GD)],[('v_wheel',0,0)],[('v_armor',-1.1,0),('v_armor',1.1,0)],[('v_rack',0,0)],[('v_lantern',0,0),glow_pt(2.0,.34,GD)]],[[('k_dol',0,0),('k_sot',1.5,-.4)],[('k_buk',0,0)],[('k_jar',0,0),('k_lant',1.4,.1),glow_pt(2.0,.34,CK)],[('k_haetae',0,0)],[('k_spear',0,0)],[('k_dol',0,0)]],WS,KS,n_=7);return s
# ── 두 주인의 각성: 함락된 성, 양쪽으로 나뉘어 봉인을 푼다 ───────────────────────────
def hando02():
    s=Auto('hando02','p6b',32,most={'c_gateb':1,'c_ped':1,'c_seal':8,'c_tower':3,'c_barr':9,'c_rubw':18,'c_rubk':18,'v_armor':3,'v_knight':1,'v_rack':4,'v_lantern':8,'k_lant':8,'k_spear':4,'k_jar':3,'k_jang':1,'k_haetae':2,'v_tap':3,'k_tal':2,'c_winw':4,'c_wink':4,'k_buk':1,'v_wheel':2},cap=0x34343a,**HAN,hue=[1.16, 0.96, 0.92],tone={'floor':[1.56,1.46,1.38],'wall':[1.40,1.32,1.24],'cap':[1,.98,.96]});z=s.z;X=44
    for x,y in((17,106.3),(70,106.3),(45,111),(47.6,111)):s.keep.append((x,y,1.5))
    z.wall(A+'p6-w-seam.webp',36.5,29,51.5,75.6);z.wall(A+'p6-w-han.webp',57,0,99,120)
    # 돌이 빠져나간 벽은 세 곳에 하나쯤: 모든 벽이 같은 자리에서 부서지면 무늬처럼 보인다
    for i,w in enumerate(sorted((w for w in WALLS6['hando02']['walls'] if w[0]<57 and 3<=max(w[2],w[3])<=16),key=lambda w:(round(w[1]/9),w[0]))):
        if i%3==1:z.wall(A+'p6-w-brk.webp',w[0]-.2,w[1]-.2,w[0]+.2,w[1]+.2)
    # 부서진 성문과 봉인: 문 앞에 두 겹 봉인, 그 아래 방에는 이미 풀린 자리
    back(s,'c_gateb',43.5,46.0,[glow_pt(3.4,.30,EMB)]);emb(s,'p6-seal',43.5,53.2,5.4,0xff5a40,.36);emb(s,'p6-cut',44,68.4,5.2,0xff5a40,.20)
    for x,y in((36.4,49.4),(51.0,49.4),(36.4,57.4),(51.0,57.4)):s.near(x,y,[('c_seal',0,0),glow_pt(1.7,.34,0xff5a40)],2)
    # 두 주인이 나뉘어 선 자리
    emb(s,'p6-west',17,109,2.7,CW,.42);emb(s,'p6-east',70,109,2.7,CK,.42);emb(s,'p6-west',17.5,74,4.6,CW);emb(s,'p6-east',70.5,74,4.6,CK)
    for x,y in((13,67.6),(66,67.6)):s.near(x,y,[('c_seal',0,0),glow_pt(1.7,.34,0xff5a40)],2.6)
    s.near(43.5,33.4,[('c_ped',0,0),glow_pt(2.6,.30,GD)],3);assert s.near(39.0,37.0,[('c_tower',0,0),glow_pt(2.8,.34,EMB)],4);s.near(76,33.4,[('c_tower',0,0),glow_pt(2.6,.24,EMB)],3);assert s.near(38.0,68.6,[('c_tower',0,0),glow_pt(2.8,.34,EMB)],3)
    for x,y,f in((42.5,88.5,'w'),(51.5,84.5,'k'),(35.5,97.5,'w'),(59.5,17.5,'k')):sky(s,x,y,'p6-sky-'+f,CW if f=='w' else CK)
    for x,y in((13.6,103.0),(66.6,103.0),(24,105.0),(62.6,105.0)):s.near(x,y,[('c_barr',0,0)],3.6)
    for i,(x,y,r) in enumerate(((22,53,3.6),(66,60,3.8),(14,96,4.2),(74,92,4.4),(39,37,3.4),(80,10,3.8),(48,72,3.0),(56,20,3.2),(26,36.4,3.4),(72,38,3.8))):z.decal(A+('p6-burn-a' if i%2 else 'p6-burn-b')+'.webp',x-r,y-r,x+r,y+r,z=2,a=.92)
    bar=('barr',2.6,2,lambda p,h:[p('c_barr',1.25,.75)]);rw=('rubw',1.8,2,lambda p,h:[p('c_rubw',.8)]);rk=('rubk',1.9,2,lambda p,h:[p('c_rubk',.9)]);rw2=('rubw2',3.8,2,lambda p,h:[p('c_rubw',.8),p('c_rubw',2.7,.95)],lamp_post(1.9,.30,EMB,1.8,1.0));rk2=('rubk2',3.9,2,lambda p,h:[p('c_rubk',.9),p('c_rubk',2.8,.95)],lamp_post(1.9,.30,EMB,1.8,1.0))
    sides(s,[WIN,rw,rw2,bar,LAN,RACK,TAP,rw],[WNK,rk,rk2,bar,LNT,SPR,JAR,TAL,rk],X)
    IW=[[('c_rubw',0,0),glow_pt(1.9,.34,EMB)],[('c_barr',0,0)],[('c_rubw',-1.0,0),('c_rubw',1.0,.5)],[('v_wheel',0,0)]];IK=[[('c_rubk',0,0),glow_pt(1.9,.34,EMB)],[('c_barr',0,0)],[('c_rubk',-1.0,0),('c_rubk',1.1,.5)],[('k_buk',0,0)]]
    fillin(s,X,IW,IK,[[('c_rubw',0,0),glow_pt(1.8,.30,EMB)],[('v_lantern',0,0),glow_pt(1.9,.32,GD)]],[[('c_rubk',0,0),glow_pt(1.8,.30,EMB)],[('k_lant',0,0),glow_pt(1.9,.32,CK)]]);return s
def fillin(s,x,IW,IK,GW,GK,limit=6.2,n_=6):
    s.most={k:v+(3 if v>2 else 0) for k,v in s.most.items()};skip=[];n=[0,0];lost=0
    for _ in range(40):
        r,a,b=s.hole(skip)
        if r<=limit:break
        k=int(a>=x);L=[IW,IK][k];ok=False
        for i in range(len(L)):
            if s.near(a,b,L[(n[k]+i)%len(L)],min(4.0,r*.45)):n[k]+=1;ok=True;break
        if not ok:skip.append((a,b));lost+=1
    for box,G in(((0,0,x-1,s.H-2),GW),((x+1,0,s.W-2,s.H-2),GK)):s.solo(box,G,n_,sep=7,lim=0)
    print(s.id,'빈 자리',n,'못 메움',lost,tuple(round(float(v),1) for v in s.hole()))
# ── 함께 되찾은 코어: 두 양식이 한 칸씩 짜인 안채 ─────────────────────────────────
def hando03():
    s=Auto('hando03','p6c',33,most={'c_corech':1,'c_seats':1,'c_twin':12,'c_rack3':3,'c_plan':1,'v_armor':7,'v_tap':4,'v_lantern':8,'v_table':2,'v_rack':3,'v_knight':2,'v_book':1,'k_byeong':3,'k_altar':3,'k_lant':8,'k_spear':3,'k_jar':5,'k_buk':2,'k_haetae':3,'k_tal':3,'c_winw':6,'c_wink':6,'k_sot':3},cap=0x40383a,**HAN,hue=[1.142, 0.992, 0.661],tone={'floor':[1.46,1.36,1.26],'wall':[1.46,1.36,1.26],'cap':[1.05,1,1]});z=s.z;X=44
    for x,y in((17,106.3),(70,106.3)):s.keep.append((x,y,1.5))
    # 나란히 선 두 자리와 쌍둥이 기사의 문장(셋째 자리는 비어 있다)
    back(s,'c_seats',43.5,46.0,[glow_pt(3.4,.34,GD)]);emb(s,'p6-twin',44,51.4,4.3,GD,.24);s.near(38.6,47.0,[('c_twin',0,0)],1.5);s.near(48.8,47.0,[('c_twin',0,0)],1.5)
    # 우두머리가 사슬로 묶어 둔 코어
    assert s.near(13.2,8.4,[('c_corech',0,0),glow_pt(4.0,.50,GD)],2.4)
    for q in((11.0,5.6),(9.4,7.4),(13.4,4.4)):s.keep.append((*q,1.7))   # 코어 바로 뒤(화면 위쪽)는 비워 코어의 윤곽이 산다
    x,y,r=sky(s,43.5,71.5,'p6-sky-w',CW);sky(s,15.5,68.5,'p6-sky-w',CW);sky(s,71.5,68.5,'p6-sky-k',CK);sky(s,67.5,15.5,'p6-sky-k',CK)
    back(s,'c_rack3',14.6,30.0);back(s,'c_rack3',54.0,30.0)
    emb(s,'p6-west',14.6,95.6,4.4,CW);emb(s,'p6-east',73,95.6,4.4,CK);emb(s,'p6-twin',42.6,12.4,4.4,GD,.24)
    strip(s,'p6-carpet',31.6,108.0,54.4,110.2,3.0);emb(s,'p6-twin',20,36.2,4.4,GD,.24);strip(s,'p6-carpet',36.4,35.0,50.4,37.2,3.0)
    s.near(38.4,40.2,[('c_plan',0,0),glow_pt(2.3,.36,GD)],2.6);s.near(8.0,46.6,[('v_book',0,0),glow_pt(2.4,.36,GD)],3)
    tw=('twin',1.8,2,lambda p,h:[p('c_twin',.9)]);twl=('twinl',4.6,2,lambda p,h:[p('c_twin',.9),p('v_lantern',2.3),p('c_twin',3.7)],lamp_post(2.0,.32,GD,2.3,.9))
    sides(s,[WIN,TAP,ARM,LAN,RACK,TBL,tw,WW],[WNK,LNT,ALT,SPR,JAR,TAL,BUK,tw],X)
    fillin(s,X,[[('v_armor',-1.1,0),('v_armor',1.1,0)],[('v_table',0,0),glow_pt(2.0,.30,GD)],[('c_twin',0,0)],[('v_lantern',0,0),glow_pt(2.0,.34,GD)]],[[('k_haetae',0,0)],[('c_twin',0,0)],[('k_jar',0,0),('k_lant',1.4,.1),glow_pt(2.0,.34,CK)],[('k_buk',0,0)]],[[('v_lantern',0,0),glow_pt(2.0,.34,GD)],[('v_armor',0,0)]],[[('k_lant',0,0),glow_pt(2.0,.34,CK)],[('k_jar',0,0)],[('k_haetae',0,0)]]);return s
# ── 잘못 이어진 기록: 미카엘라의 기록실 ───────────────────────────────────────
def restHando():
    s=Auto('restHando','p6r',34,most={'g_ledger':1,'g_cups':1,'g_link':1,'g_monitor':3,'g_loop':3,'g_shelf':14,'g_boxes':9,'g_lamp':8},cap=0x2b231d,awake=1,day=0,apron=[7,5,59,39,.6,5],**HAN,hue=[0.977, 1.027, 0.798],tone={'floor':[1.56,1.44,1.28],'wall':[1.44,1.36,1.22],'cap':[1.1,1.04,.96]});z=s.z
    for x,y in((17,20),(18.5,20)):s.keep.append((x,y,1.4))
    # 미카엘라 곁: 명부를 펴 둔 책상, 물컵 셋, 접속 의자. 바닥에 검은 줄이 그어진 기록
    lamp=[('g_lamp',0,0),glow_pt(2.6,.44,PAP)]
    assert s.near(20.4,9.4,[('g_ledger',0,0),glow_pt(3.0,.50,PAP)],2.6);assert s.near(11.4,9.4,[('g_link',0,0),glow_pt(2.2,.36,0x9fd8e0)],2.6);assert s.near(9.4,13.2,[('g_cups',0,0),glow_pt(1.8,.30,PAP)],2.6);z.decal(A+'p6-record.webp',9.6,17.4,14.8,22.6,z=3,a=.96)
    sh=('shelf',2.1,2,lambda p,h:[p('g_shelf',1.05)]);sh2=('shelf2',4.2,2,lambda p,h:[p('g_shelf',1.05),p('g_shelf',3.1)]);lp=('loop',2.3,2,lambda p,h:[h('g_loop',1.15,-.05)],lamp_post(2.0,.36,PAP,1.1,1.0));mo=('mon',2.0,3,lambda p,h:[p('g_monitor',.95)],lamp_post(2.0,.40,0x9fd8e0,.9,1.2));bx=('box',1.8,2,lambda p,h:[p('g_boxes',.9)]);lm=('lamp',1.0,2,lambda p,h:[p('g_lamp',.5)],lamp_post(2.2,.40,PAP,.5,.9));bs=('boxshelf',4.0,2,lambda p,h:[p('g_shelf',1.05),p('g_boxes',2.95)])
    s.fill(room(s,7),[lp,mo,bs,lm],cover=.62,cap=5);s.fill(room(s,5),[mo,lp,bx,lm],cover=.6,cap=4);s.fill(room(s,0),[bs,lm,sh,bx],cover=.55,cap=5);s.fill(room(s,6),[sh2,bx,lm,lp],cover=.6,cap=5)
    for n in(1,3,4):s.fill(room(s,n),[sh,bx,lm],cover=.5,cap=4)
    for x,y in((44.5,32.6),(18,32.4)):z.decal(A+'p6-record.webp',x-2.4,y-2.4,x+2.4,y+2.4,z=3,a=.94)
    s.solo(s.all(),[lamp,[('g_boxes',0,0)]],5,sep=5,lim=0);return s
ALL=dict(hando01=hando01,hando02=hando02,hando03=hando03,restHando=restHando)
if __name__=='__main__':
    for k in [a for a in sys.argv[1:] if a in ALL] or list(ALL):
        s=ALL[k]();s.report();preview(s.z,f'/tmp/w/r17/pv_{k}.jpg',f'{TILES}/{s.z.look}.webp',s=.34,grid='-g' in sys.argv,tone=(.62,.46,.52))
