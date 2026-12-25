# 5부 열한 지역 배치. 서사: 최초명령 코어가 있는 아카데미움 → 예순여섯 수문장의 관문 → 빼앗긴 시간의 일곱 명령 → 닫힌 층과 시간의 숲 → 검은 공방 → 뉴런 게이트 → 망각의 묘지 → 붕괴 의식장 → 봉인 회랑(아르벨리아) → 세이렌의 작업장 → 다시 쓴 최초명령
import sys,math
from z_p6 import *
CY,AM,RD,VI,WM=0x8fd8ff,0xffc870,0xff6a48,0xb89cff,0xffd9a0
KAI=dict(pools=0,yard=0,road=0,mood='memory',air={'fog':{'k':0},'motes':False})
CU=0xe0aa7c   # 묵은 구리빛(붉은 고리는 우두머리 공격 예고로 읽힌다)
class Auto(Auto): FRONT=2.4   # 키 큰 물건은 발밑이 보이는 자리에만(앞벽 너머로 윗동만 솟지 않게)
class Wide(Auto): WAY=1.62   # 길목이 좁은 지역: 물건을 놓을 때 길을 조금 더 넓게 남긴다
def emb(s,f,x,y,r,g=None,a=.32):
    """바닥 문장. 방보다 큰 문장은 바닥이 있는 칸에만 그린다(벽 너머 구덩이 위로 삐져나오지 않게)"""
    c=s.cell;H,W=c.shape;q=[(i,j) for j in range(int(y-r),int(y+r)+1) for i in range(int(x-r),int(x+r)+1)];on=[(i,j) for i,j in q if 0<=i<W and 0<=j<H and c[j,i]]
    whole=all(0<=i<W and 0<=j<H and c[j,i] for i,j in q if math.hypot(max(abs(i+.5-x)-.5,0),max(abs(j+.5-y)-.5,0))<r*.98);k={} if whole else dict(win=[round(v,2) for v in(x-r,y-r,x+r,y+r)])
    for b in [(x-r,y-r,x+r,y+r)] if whole else [(max(p[0],x-r),max(p[1],y-r),min(p[2],x+r),min(p[3],y+r)) for p in rects(on)]:
        if b[2]-b[0]<.15 or b[3]-b[1]<.15:continue
        s.z.decal(A+f+'.webp',*b,z=3,a=.95,**k)
        if g:s.z.decal(A+f+'.webp',*b,z=4,a=a,glow=1,color=g,**k)
def up(x,y,d=2.6): return x-d,y-d            # 화면에서 바로 위쪽(뒤)
def inner(s,x,y,r,lim=3.0):
    """반지름 r 의 바닥 문장이 벽에 잘리지 않는 가장 가까운 자리(없으면 가장 덜 잘리는 자리)"""
    H,W=s.cell.shape
    def cut(a,b):return sum(1 for j in range(int(b-r),int(b+r)+1) for i in range(int(a-r),int(a+r)+1) if math.hypot(max(abs(i+.5-a)-.5,0),max(abs(j+.5-b)-.5,0))<r*.98 and not(0<=i<W and 0<=j<H and s.cell[j,i]))
    return min(((cut(x+i,y+j),math.hypot(i,j),x+i,y+j) for i in np.arange(-lim,lim+.1,.5) for j in np.arange(-lim,lim+.1,.5)))[2:]
def dull(s,names,f):
    P=s.z.d['props']
    for i,p in enumerate(P):
        if p[0] in names:P[i]=[*p[:3],{**(p[3] if len(p)>3 else {}),'f':f}]
    return s
SANDK='saturate(.8) brightness(.76) contrast(1.08)'   # 검은 모래: 잿빛 돌무더기로 읽히지 않게
def pick(s,x,y,g,r=2.6):
    q=s.near(x,y,g,r);assert q,(s.id,g[0],x,y);return q
def zones(s,L):
    """겹치는 명령 영역: (종류, x, y, 반지름)"""
    for k,x,y,r in L:emb(s,'p5-zone-'+k,x,y,r,{'a':AM,'b':CY,'c':CU}[k],.16)
def drift(s,L,k='sand'):
    """쓸려 온 모래: (모양, x, y, 가로, 세로)"""
    for f,x,y,w,h in L:s.z.decal(A+f'p5-{k}-{f}.webp',x-w/2,y-h/2,x+w/2,y+h/2,z=2,a=.96)
PULSE=dict(nerve='pulse',wire='rpulse',sand='gold',pipe='ink')
CAP=dict(sand=('p5-sand-b',1.5),pipe=('p5-drain',.85),wire=('p5-drain',.75))
def flow(s,root,targets,w=1.5,a=.97,kind='sand',speed=.07):
    """수확된 검은 모래(또는 신경·관)가 root 쪽으로 천천히 흘러가는 띠"""
    n0=len(s.z.d['line']);s.tree(root,targets,0x121016,w,a,wig=.25,near=2.0,n=4);L=list(s.z.d['line'])[n0:];del s.z.d['line'][n0:]
    for l in L:
        P=np.array(l[3]).reshape(-1,2).tolist();s.z.flow(A+f'p5-flow-{kind}.webp',0xffffff,w,a,P,speed=0 if kind in('nerve','wire') else speed,n=1,solid=1)
        if kind in PULSE:s.z.flow(A+f'p5-flow-{PULSE[kind]}.webp',0xffffff,w,.9,P,speed=speed if kind in('sand','pipe') else .10,n=1)
        if kind in CAP:f,q=CAP[kind];s.z.decal(A+f+'.webp',P[0][0]-q,P[0][1]-q,P[0][0]+q,P[0][1]+q,z=3)   # 띠가 뚝 잘려 보이지 않게, 시작하는 곳을 모래 더미·배수구로 덮는다
def rest(s,I,G,limit=6.2,n_=6):
    """가장 넓은 빈 자리부터 무리를 하나씩, 그다음 구석에 하나씩"""
    s.most={k:v+(2 if v>3 else 0) for k,v in s.most.items()};skip=[];k=lost=0
    for _ in range(44):
        r,a,b=s.hole(skip)
        if r<=limit:break
        for i in range(len(I)):
            if s.near(a,b,I[(k+i)%len(I)],min(4.0,r*.45)):k+=1;break
        else:skip.append((a,b));lost+=1
    s.solo(s.all(),G,n_,sep=6.5,lim=0);print(s.id,'빈 자리',k,'못 메움',lost,tuple(round(float(v),1) for v in s.hole()))
def halls(s,M,small=None,cov=.58,cap=5,skip=()):
    for r in s.rooms:
        w,h=r[3]-r[1],r[4]-r[2]
        if max(w,h)>34 or r[0] in skip:continue
        big=min(w,h)>8;s.fill(r[1:],M if big or not small else small,cover=cov if big else .42,cap=cap)
# ── 최초명령의 세계: 카이로스 아카데미움. 세 시간의 홀과 최초명령 코어 ──────────────────────
def kair01():
    s=Auto('kair01','p5a',51,any=1,most={'k_core':1,'k_orrery':1,'k_rose':8,'k_banner':9,'k_award':3,'k_ward':8,'k_arcon':9,'k_lect':4,'k_desk':18,'k_shelf':12,'s_sand':7,'s_sandb':8},cap=0x4a4640,apron=[0,0,100,104,-.5,.03,2.02],**KAI,hue=[0.94,1,1.18],tone={'floor':[1.50,1.52,1.58],'wall':[1.50,1.52,1.58],'cap':[1.04,1.05,1.10]});z=s.z
    # 최초명령 코어: 모래가 흘러드는 틈, 여섯 차례 침공을 막은 방벽
    x,y=up(39.5,72.5);emb(s,'p5-core',39.5,72.5,6.4,CY,.30);x,y=pick(s,x,y,[('k_core',0,0),glow_pt(4.6,.46,CY,0)],2);drift(s,(('a',34.6,66.6,6.4,5.2),('b',32.4,70.4,5.0,4.6)))
    for a,b in((33.0,77.6),(46.6,77.4),(46.8,66.4)):s.near(a,b,[('k_ward',0,0),glow_pt(1.8,.26,CY)],2.4)
    # 세 시간의 홀: 크로노스·카이로스·아이온의 눈금판 셋이 겹친 바닥
    x,y=up(64.5,21.5,3.2);emb(s,'p5-dial',64.5,21.5,7.4,WM,.16);pick(s,x,y,[('k_orrery',0,0),glow_pt(3.6,.40,WM,0)],2.4)
    # 입학식장: 칭찬받는 사람의 등 뒤에서 검은 모래가 타오른다
    x,y=pick(s,84.5,50.4,[('k_award',0,0),glow_pt(2.6,.34,WM)],3);drift(s,(('c',x-1.4,y-.8,4.4,3.8),))
    x,y=pick(s,38.6,89.6,[('k_award',0,0),glow_pt(2.4,.30,WM)],3);drift(s,(('a',x-1.0,y-.6,4.2,3.6),))
    lect=('lect',6.0,5,lambda p,h:[p('k_lect',3.0),p('k_desk',1.4,2.5),p('k_desk',3.0,2.5),p('k_desk',4.6,2.5)],lamp_post(2.6,.30,WM,3.0,1.4));shf=('shelf',2.3,2,lambda p,h:[p('k_shelf',1.15)]);sh2=('shelf2',4.6,2,lambda p,h:[p('k_shelf',1.15),p('k_shelf',3.45)])
    rose=('rose',4.8,2,lambda p,h:[h('k_rose',2.4,-.05)],beam('p5-sun',2.2,3.6,.42,WM,2.4));ban=('ban',1.8,2,lambda p,h:[h('k_banner',.9,-.05)]);arc=('arcon',1.4,2,lambda p,h:[p('k_arcon',.7)],lamp_post(1.8,.34,CY,.7,.9))
    tri=('tri',6.0,2,lambda p,h:[h('k_banner',.9,-.05),p('k_arcon',3.0),h('k_banner',5.1,-.05)],lamp_post(2.0,.34,CY,3.0,.9));dsk=('desk',3.2,3,lambda p,h:[p('k_desk',.8),p('k_desk',2.4)]);wrd=('ward',2.3,2,lambda p,h:[p('k_ward',1.15,.9)],lamp_post(1.7,.24,CY,1.1,1.2))
    halls(s,[lect,sh2,rose,ban,arc,tri,dsk],[shf,ban,arc,rose,dsk])
    ds=lambda s,x,y:drift(s,(('b',x,y,3.6,3.0),))
    rest(s,[[('k_arcon',0,0),glow_pt(1.9,.36,CY)],[('k_desk',-.9,0),('k_desk',.9,0)],[('s_sand',0,0),ds],[('k_ward',0,0),glow_pt(1.7,.24,CY)]],[[('k_arcon',0,0),glow_pt(1.9,.36,CY)],[('s_sandb',0,0),ds],[('k_desk',0,0)]]);return dull(s,('s_sand','s_sandb'),SANDK)
# ── 예순여섯 수문장: 층마다 선 수문장, 수확된 시간이 흘러가는 수로 ─────────────────────
def kair04():
    s=Auto('kair04','p5g',52,far={'y_keeper':4.2},most={'y_gate':4,'y_keeper':14,'y_head':3,'y_funnel':6,'y_clock':8,'y_kneel':16,'y_trough':7,'y_queue':9,'y_lamp':14,'s_sand':6,'s_sandb':6},cap=0x34353e,apron=[0,0,100,104,-.5,.03,1.52],**KAI,hue=[1.12,0.985,0.8],tone={'floor':[1.86,1.62,1.36],'wall':[1.84,1.58,1.32],'cap':[1.16,1.02,0.90]});z=s.z
    # 첫 관문의 뜰: 문 아래로 시간이 빨려 들고, 남겨진 사람들이 무릎을 꿇었다
    for x,y,d in((62.4,45.0,1),(37.0,48.0,1),(86,22.0,0),(39.6,22.0,1)):
        L=[(w,a,b) for w,a,b in s.runs() if w.side=='top' and w.a0+a<=x<=w.a0+b and abs(w.n-y)<=3]
        if L:
            w=L[0][0];v=.16-min(b[1] for b in footof('y_gate'))
            for dx in(0,-1,1,-2,2,-3,3):
                if s.commit([('y_gate',x+dx,w.n+v,{})]):glow_at(z,x+dx,w.n+1.6,3.6,.34,AM);s.solos.append((x+dx,w.n+v));break
            else:print('관문 자리 막힘',x,y)
        else:print('관문 벽 없음',x,y)
    for x,y in((57.4,50.6),(68.6,50.6),(33.4,52.6),(43.6,53.0),(82.4,27.4),(91.6,27.4),(34.4,26.4),(45.6,26.4),(9.4,53.0),(20.4,53.4),(57,74.6),(71.4,74.8)):s.near(x,y,[('y_keeper',0,0),glow_pt(2.0,.26,AM)],2.6)
    x,y=pick(s,13.4,83.0,[('y_head',0,0),glow_pt(2.4,.28,AM)],3);pick(s,46.0,92.4,[('y_head',0,0)],3)
    # 구덩이: 수확한 시간이 모이는 곳
    for d,x,y in s.pits(1.2):sky(s,x,y,'p5-swirl',AM,.1)
    flow(s,s.gate(),[(62.5,49.5),(37.5,52.5),(86.5,27.5),(39.5,27.5),(66.0,85.5),(18.5,91.5),(44.5,87.5),(86.5,51.5),(61.5,10.5),(86.5,10.5),(38.5,10.5)])
    gt=('kneel',4.4,4,lambda p,h:[p('y_funnel',2.2),p('y_kneel',.8,1.9),p('y_kneel',3.6,1.9)],lamp_post(2.2,.32,AM,2.2,1.0));cl=('clock',1.5,2,lambda p,h:[p('y_clock',.75)]);tr=('trough',2.6,2,lambda p,h:[p('y_trough',1.3)],lamp_post(1.7,.24,AM,1.3,.9));lp=('lamp',1.3,2,lambda p,h:[p('y_lamp',.65)],lamp_post(2.0,.38,AM,.6,.9))
    qu=('queue',3.0,3,lambda p,h:[p('y_queue',1.4,1.2),p('y_clock',2.6)]);kp=('keep',2.2,3,lambda p,h:[p('y_keeper',1.1)],lamp_post(2.0,.26,AM,1.1,1.1));tw=('twin',6.2,3,lambda p,h:[p('y_keeper',1.0),p('y_trough',3.1),p('y_keeper',5.2)],lamp_post(2.4,.28,AM,3.1,1.1))
    halls(s,[gt,cl,tr,lp,qu,kp,tw],[cl,lp,tr],cov=.54)
    rest(s,[[('y_kneel',-.8,0),('y_kneel',.8,.4),lambda s,x,y:drift(s,(('a',x,y,4.4,3.6),))],[('y_funnel',0,0),glow_pt(2.0,.34,AM)],[('y_lamp',0,0),glow_pt(2.0,.38,AM)],[('y_trough',0,0)]],[[('y_lamp',0,0),glow_pt(2.0,.38,AM)],[('s_sand',0,0)],[('y_clock',0,0)],[('y_kneel',0,0)]]);s.sights([],[[('y_lamp',0,0),glow_pt(2.0,.38,AM)],[('y_clock',0,0)],[('y_trough',0,0)],[('s_sand',0,0)]],6.2);return s
# ── 빼앗긴 시간: 일곱 명령의 방, 모든 모래가 같은 쪽으로 흐른다 ──────────────────────────
SEVEN=dict(over=(67.5,50.5,'c'),forget=(38.5,49.5,'b'),bind=(12.5,48.5,'a'),addict=(38.5,96.5,'c'),comp=(41,31.5,'a'),opt=(65,31.5,'b'),save=(87,31.5,'a'))
def kair05():
    s=Wide('kair05','p5h',53,most={'t_glass':10,'t_sign':12,'t_lamp':14,**{'t_'+k:1 for k in SEVEN},'y_funnel':4,'s_sand':8,'s_sandb':9,'y_kneel':8},cap=0x3a2f24,apron=[0,0,100,104,-.5,.03,1.12],**KAI,hue=[1.043,1.003,0.843],tone={'floor':[1.62,1.50,1.12],'wall':[1.62,1.48,1.12],'cap':[1.12,1.04,0.82]});z=s.z
    for k,(x,y,c) in SEVEN.items():
        x,y=inner(s,x,y,4.6);emb(s,'p5-zone-'+c,x,y,4.6,{'a':AM,'b':CY,'c':CU}[c],.16);a,b=up(x,y,2.3);pick(s,a,b,[('t_'+k,0,0),glow_pt(2.6,.36,{'a':AM,'b':CY,'c':CU}[c])],3)
    for d,x,y in s.pits(2):
        cx,cy,r=sky(s,x,y,'p5-swirl',AM,.1)
        for dx,dy in((-r-2.0,-r-1.4),(r+1.6,-r-1.0),(-r-1.0,r+1.6)):s.near(cx+dx,cy+dy,[('t_glass',0,0),glow_pt(2.4,.34,AM)],2.4)
    flow(s,s.gate(),[(67.5,53.0),(38.5,52.0),(12.5,51.5),(40.5,94.5),(41.5,34.5),(65,34.5),(87,34.5),(65.5,11.5),(87.5,11.5),(43.5,11.5),(68.5,68.5),(30.5,67.5),(87.5,54.5)])
    gl=('glass',2.4,2,lambda p,h:[p('t_glass',1.2)],lamp_post(2.2,.32,AM,1.2,1.1));sg=('sign',1.8,2,lambda p,h:[h('t_sign',.9,-.05)],lamp_post(1.6,.24,WM,.9,.7));lp=('lamp',1.2,2,lambda p,h:[p('t_lamp',.6)],lamp_post(2.0,.38,AM,.6,.9))
    sl=('signs',4.8,2,lambda p,h:[h('t_sign',.9,-.05),p('t_lamp',2.4),h('t_sign',3.9,-.05)],lamp_post(2.0,.36,AM,2.4,.9));kn=('kneel',2.8,4,lambda p,h:[p('y_funnel',.9),p('y_kneel',2.1,1.9)],lamp_post(1.8,.28,AM,.9,1.0));sd=('sand',2.4,2,lambda p,h:[p('s_sand',1.2,.8)])
    halls(s,[gl,sg,lp,sl,kn,sd],[lp,sg,sd],cov=.52)
    dr=lambda s,x,y:drift(s,(('a',x,y,4.0,3.2),));rest(s,[[('t_glass',0,0),glow_pt(2.3,.34,AM)],[('y_kneel',0,0),dr],[('t_lamp',0,0),glow_pt(2.0,.38,AM)],[('s_sand',0,0),dr]],[[('t_lamp',0,0),glow_pt(2.0,.38,AM)],[('s_sandb',0,0),dr]]);return dull(s,('s_sand','s_sandb'),SANDK)
# ── 닫힌 층의 명령 → 무너진 폐허 → 시간의 숲 ─────────────────────────────────────
def kair06():
    s=Auto('kair06','p5f',54,most={'y_keeper':10,'f_tree':20,'f_dead':46,'f_stump':12,'f_arch':6,'f_lamp':22,'f_gear':10,'f_ruin':12,'f_fern':64,'n_ctrl':8,'y_lamp':8,'s_sand':4},cap=0x2f332d,**KAI,hue=[0.954,1.034,0.799],tone={'floor':[1.56,1.66,1.26],'wall':[1.52,1.58,1.24],'cap':[1.02,1.10,0.88]});z=s.z
    # 위쪽(문에 가까운 닫힌 층)은 매끈한 회랑, 명령 영역이 촘촘히 겹친다
    cover(s,'p5-shut',lambda x,y:y<41,color=0xe8e4ea);z.wall(A+'p5-w-shut.webp',0,0,99,41.2)
    zones(s,(('a',37.5,13.5,5.6),('b',42.0,19.0,5.6),('c',33.6,20.0,4.8),('b',64.5,20.0,6.2),('a',57.0,17.5,5.4),('c',72.5,16.8,5.2),('c',90.5,12.5,5.4),('a',90.5,20.5,5.0),('b',88.0,33.0,5.8),('c',80.6,30.0,4.6),('a',63.5,34.5,4.2),('b',40.5,32.5,5.6),('a',33.4,34.0,4.4),('c',64.5,5.5,4.4),('b',52.4,5.2,4.2)))
    for x,y in((36.0,7.0),(60.4,15.4),(71.0,14.6),(88.6,8.0),(92.6,29.2),(38.0,28.6),(33.6,14.6),(84.6,16.0)):s.near(x,y,[('y_keeper',0,0),glow_pt(2.0,.26,AM)],3)
    for x0,x1,y in((49.4,75.6,28.4),(46,81,10.6)):pass
    pn=('panel',1.6,2,lambda p,h:[p('n_ctrl',.8)],lamp_post(1.7,.30,CY,.8,.9));yl=('ylamp',1.3,2,lambda p,h:[p('y_lamp',.65)],lamp_post(2.0,.36,AM,.6,.9));sg=('sign',1.8,2,lambda p,h:[h('t_sign',.9,-.05)],lamp_post(1.6,.24,WM,.9,.7));s.most['t_sign']=8
    ft=('tree',2.6,3,lambda p,h:[p('f_tree',1.3)],lamp_post(2.0,.20,AM,1.3,1.3));fd=('dead',1.6,2,lambda p,h:[p('f_dead',.8)]);fr=('ruin',2.4,2,lambda p,h:[p('f_ruin',1.2)]);fg=('gear',2.6,2,lambda p,h:[p('f_gear',1.3)]);fs=('stump',4.0,3,lambda p,h:[p('f_stump',1.0),p('f_lamp',2.3),p('f_fern',3.2)],lamp_post(1.9,.34,AM,2.3,.9))
    fb=('bush',2.6,2,lambda p,h:[p('f_fern',.6),p('f_fern',1.3,.9),p('f_fern',2.0)]);fl=('flamp',2.4,2,lambda p,h:[p('f_dead',.7),p('f_lamp',1.8)],lamp_post(1.9,.34,AM,1.8,.9))
    for r in s.rooms:
        w,h=r[3]-r[1],r[4]-r[2]
        if max(w,h)>34:continue
        s.fill((r[1],r[2],r[3],min(r[4],41)),[pn,yl,sg],cover=.40,cap=4) if r[2]<38 else s.fill(r[1:],[ft,fd,fr,fg,fs,fb,fl],cover=.62,cap=6)
    # 숲 어귀의 무너진 문들
    for x,y in((64.6,45.6),(42.6,45.6),(27.0,48.4),(9.4,45.8)):s.near(x,y,[('f_arch',0,0)],3)
    grass=lambda s,x,y:None
    I=[[('f_tree',0,0),glow_pt(2.4,.20,AM)],[('f_gear',0,0),('f_fern',1.5,.4)],[('f_stump',0,0),('f_lamp',1.3,.3),glow_pt(2.0,.34,AM)],[('f_dead',0,0),('f_fern',.9,.5)],[('f_ruin',0,0),('f_fern',1.4,.3)]]
    G=[[('f_dead',0,0),('f_fern',.7,.5)],[('f_tree',0,0)],[('f_dead',0,0),('f_dead',1.3,.3)],[('f_lamp',0,0),('f_fern',.8,.2),glow_pt(1.9,.36,AM)],[('f_dead',0,0)],[('f_fern',0,0),('f_fern',.8,.5)]]
    half(s,I,G,(0,41.5,s.W-2,s.H-2),46,sep=3.4);half(s,[[('y_lamp',0,0),glow_pt(2.0,.36,AM)],[('n_ctrl',0,0),glow_pt(1.7,.30,CY)],[('s_sand',0,0)]],[[('y_lamp',0,0),glow_pt(2.0,.36,AM)],[('n_ctrl',0,0),glow_pt(1.7,.30,CY)]],(0,0,s.W-2,41),4);return s
def half(s,I,G,box,n_,limit=5.6,sep=6):
    """지역의 반쪽만 메우기(다른 반쪽의 물건과 섞이지 않게)"""
    x0,y0,x1,y1=box;skip=[];k=lost=0
    for _ in range(40):
        c=s.cell.copy();c[:int(y0)]=0;c[int(y1):]=0;c[:,:int(x0)]=0;c[:,int(x1):]=0;keep=s.cell;s.cell=c;r,a,b=s.hole(skip);s.cell=keep
        if r<=limit:break
        for i in range(len(I)):
            if s.near(a,b,I[(k+i)%len(I)],min(3.6,r*.45)):k+=1;break
        else:skip.append((a,b));lost+=1
    s.solo(box,G,n_,sep=sep,lim=0);print(s.id,'반쪽',box[1],'무리',k,'못 메움',lost)
# ── 검은 공방: 모든 배관이 한 용광로로 ──────────────────────────────────────────
def kair07():
    s=Auto('kair07','p5w',55,most={'w_furn':1,'w_pipe':46,'w_belt':26,'w_press':10,'w_tank':16,'w_crate':30,'w_easel':5,'w_panel':15,'w_arm':11,'w_wlamp':28,'s_sand':5},cap=0x2c2e33,apron=[0,0,100,104,0,3.5],**KAI,hue=[0.862,1.002,1.383],tone={'floor':[1.48,1.74,2.02],'wall':[1.44,1.64,1.88],'cap':[1.00,1.08,1.18]});z=s.z;CD=0x9fd4ff
    x,y=pick(s,40.6,74.6,[('w_furn',0,0),glow_pt(5.0,.50,CD)],2.6);emb(s,'p5-core',41,81.5,5.2,CD,.20)
    # 용광로로 들어가는 두 줄 벨트: 다 쓰지 못한 편지·덜 마른 물감·조용한 오후
    for sx in(-1,1):
        for i in range(3):s.commit([('w_belt',x+sx*(3.2+2.42*i),y+.5,{'flip':False})])
    for a,b in((33.0,79.0),(48.6,79.0)):s.near(a,b,[('w_easel',0,0),glow_pt(1.6,.26,WM)],2.6)
    flow(s,(x+.0,y+2.4),[(11.5,51.5),(30.5,51.5),(49.5,51.5),(67.0,51.5),(12.5,70.5),(67.0,70.5),(12.0,92.0),(67.0,92.0),(41.0,97.5),(41.0,64.5)],w=1.25,a=1,kind='pipe')
    pp=('pipe',4.4,2,lambda p,h:[p('w_pipe',1.1),p('w_pipe',3.2)],lamp_post(1.6,.18,CD,2.2,.8));pr=('press',4.0,3,lambda p,h:[p('w_press',.8),p('w_belt',2.78,1.0)]);tk=('tank',4.4,2,lambda p,h:[p('w_tank',1.0),p('w_pipe',3.1)],lamp_post(1.6,.22,CD,1.0,.9));cr=('crate',2.6,2,lambda p,h:[p('w_crate',.7),p('w_crate',1.9)])
    pa=('panel',2.2,2,lambda p,h:[p('w_panel',.6),p('w_wlamp',1.6)],lamp_post(1.9,.36,CD,1.6,.9));ar=('arm',3.0,3,lambda p,h:[p('w_arm',.6),p('w_crate',2.1)]);lp=('lamp',1.0,2,lambda p,h:[p('w_wlamp',.5)],lamp_post(1.9,.38,CD,.5,.9));be=('belt',5.0,3,lambda p,h:[p('w_belt',1.25),p('w_belt',3.67)],lamp_post(1.8,.20,CD,2.4,1.0))
    halls(s,[pp,pr,tk,cr,pa,ar,lp,be],[pp,cr,pa,lp],cov=.62)
    rest(s,[[('w_arm',0,0),('w_crate',1.5,.4)],[('w_belt',-1.2,0),('w_belt',1.22,0)],[('w_tank',0,0),glow_pt(1.8,.26,CD)],[('w_crate',0,0),('w_crate',1.2,.2)],[('w_press',0,0)],[('w_belt',-2.43,0),('w_belt',0,0),('w_belt',2.43,0),('w_arm',1.2,-1.5),glow_pt(2.6,.24,CD)],[('w_tank',-1.4,0),('w_tank',1.4,0),glow_pt(2.4,.28,CD)]],[[('w_wlamp',0,0),glow_pt(1.9,.38,CD)],[('w_crate',0,0)],[('w_panel',0,0),glow_pt(1.6,.28,CD)]],limit=4.9,n_=10);return s
# ── 뉴런 게이트: 세포체가 깔린 신경막, 생각이 명령으로 바뀌는 곳 ────────────────────────
def kair08():
    s=Auto('kair08','p5n',56,most={'n_gate':3,'n_soma':6,'n_brain':14,'n_chair':8,'n_node':20,'n_ctrl':8},cap=0x2a2636,**KAI,hue=[1.005,0.955,1.428],tone={'floor':[1.44,1.34,1.98],'wall':[1.44,1.30,1.94],'cap':[1.04,0.98,1.34]});z=s.z
    def pool(s,x,y):z.decal(A+'p5-abyss.webp',x-2.7,y-2.7,x+2.7,y+2.7,z=3,a=.92);glow_at(z,x,y,3.4,.44,CY)
    for x,y in((63.0,49.0),(39.0,92.0),(68.5,14.0),(36.5,46.5),(62.0,68.5),(12.0,89.5),(86.5,28.5),(52.0,27.5)):
        q=s.near(x,y,[('n_soma',0,0),pool],3.4)
        if q:s.keep.append((*q,3.1))   # 세포체 둘레는 비운다
    s.near(86.6,48.0,[('n_gate',0,0),glow_pt(3.0,.32,CY)],3);s.near(65.0,45.0,[('n_gate',0,0),glow_pt(3.0,.32,CY)],3.4);s.near(17.6,29.0,[('n_gate',0,0),glow_pt(2.6,.28,CY)],3)
    for x,y in((64.5,51.5),(11.5,51.5),(65,71.5),(10,71.5),(14.5,92.5),(63.5,92.5),(41,94.5),(38.5,49.5),(88,31.5),(70.5,16.5),(37.5,10.5),(54,30),(37.5,30)):
        z.decal(A+'p5-nerve.webp',x-4.8,y-4.8,x+4.8,y+4.8,z=2,a=.78);a,b=up(x,y,2.4)
        s.near(a,b,[[('n_brain',0,0),glow_pt(2.0,.36,CY)],[('n_chair',0,0),glow_pt(1.8,.28,VI)]][int(x+y)%2],2.4)
    flow(s,s.gate(),[(64.5,55.0),(11.5,55.0),(65,75.0),(10,75.0),(14.5,95.5),(63.5,95.5),(41,97.5),(88,35.5),(70.5,20.0),(37.5,14.0),(54,33.0),(38.5,63.0)],w=1.25,a=.95,kind='nerve')
    br=('brain',1.8,3,lambda p,h:[p('n_brain',.9)],lamp_post(2.0,.36,CY,.9,1.0));ch=('chair',4.0,3,lambda p,h:[p('n_chair',.9),p('n_brain',2.0,.9),p('n_chair',3.1)],lamp_post(2.2,.30,VI,2.0,1.2));nd=('node',1.1,2,lambda p,h:[p('n_node',.55)],lamp_post(1.8,.34,CY,.5,.9));ct=('ctrl',3.0,2,lambda p,h:[p('n_ctrl',.8),p('n_node',2.1)],lamp_post(1.8,.32,CY,.8,.9))
    halls(s,[br,ch,nd,ct],[br,ct,nd,ch],cov=.54)
    rest(s,[[('n_node',-.8,0),('n_node',.8,0),glow_pt(2.2,.34,CY)],[('n_brain',0,0),glow_pt(2.0,.36,CY)],[('n_chair',0,0),('n_ctrl',1.3,0),glow_pt(1.8,.28,VI)]],[[('n_node',0,0),glow_pt(1.8,.34,CY)],[('n_brain',0,0),glow_pt(2.0,.36,CY)]],n_=10);return s
# ── 망각의 묘지: 포기한 꿈과 실패한 선택이 묻힌 땅 ───────────────────────────────────
def kair09():
    s=Auto('kair09','p5m',57,any=1,most={'m_seal':10,'m_a':26,'m_b':24,'m_c':20,'m_open':8,'m_tomb':4,'m_cart':3,'m_lamp':16,'m_yew':22,'m_shard':18},cap=0x35373c,**KAI,hue=[0.856,1.045,0.976],tone={'floor':[1.36,1.72,1.50],'wall':[1.34,1.62,1.42],'cap':[0.98,1.16,1.04]});z=s.z;BL=0x8fc8ff
    # 묘지를 도는 자갈길
    pt=dict(z=1,a=1,grid=4.5)
    path=lambda x,y:(70.2<=y+.5<73.8 and 11<=x<75) or (56.2<=y+.5<59.8 and 27<=x<77) or (12.2<=x+.5<15.8 and 40<=y<77) or (71.2<=x+.5<74.6 and 51<=y<74) or (31.2<=y+.5<34.8 and 21<=x<43) or (34.2<=x+.5<37.6 and 15<=y<35) or (7.2<=y+.5<10.6 and 39<=x<90) or (84.4<=x+.5<88.0 and 8<=y<50)
    for r in rects([q for q in s.C if path(*q)]):z.decal(A+'p5-path.webp',*r,**pt)
    # 고통을 지우라는 봉인석 둘레에서 풀려난 기억의 시계 파편
    def shards(s,x,y):
        emb(s,'p5-tomb',x+.6,y+.9,2.8,BL,.30)
        for i,(dx,dy,u) in enumerate(((-1.7,1.1,0),(1.9,.9,0),(.2,2.3,0))):z.put('m_shard',x+dx,y+dy,free=True,flip=bool(i%2))
    for x,y in((58.0,69.4),(30.4,69.4),(43.6,55.4),(16.4,44.4),(85.6,18.4),(57.0,6.8),(38.6,28.4)):s.near(x,y,[('m_seal',0,0),glow_pt(2.4,.36,BL),shards],3)
    for x,y in((68.6,53.4),(25.6,46.0),(80.4,7.0)):s.near(x,y,[('m_tomb',0,0),glow_pt(2.0,.22,BL)],3)
    row=lambda L:lambda p,h:[p(k,.8+1.45*i,1.25) for i,k in enumerate(L)]
    g3=('g3',4.6,4,row(('m_a','m_b','m_c')));g4=('g4',6.0,4,row(('m_b','m_a','m_c','m_a')));gl=('gl',4.4,4,lambda p,h:[p('m_c',.8,1.25),p('m_lamp',2.0),p('m_a',3.2,1.25)],lamp_post(2.0,.36,BL,2.0,.9));yw=('yew',1.4,2,lambda p,h:[p('m_yew',.7)]);y2=('yew2',4.6,4,lambda p,h:[p('m_yew',.7),p('m_b',2.2,1.25),p('m_yew',3.8)]);op=('open',2.8,4,lambda p,h:[p('m_open',1.4,1.5)],lamp_post(1.9,.26,BL,1.4,1.5));ct=('cart',2.4,3,lambda p,h:[p('m_cart',1.2)])
    halls(s,[g3,g4,gl,yw,y2,op,ct],[yw,g3,gl],cov=.62,cap=6)
    rest(s,[[('m_a',-1.4,0),('m_b',0,0),('m_c',1.4,0)],[('m_open',0,0),glow_pt(1.9,.28,BL)],[('m_yew',0,0),('m_a',1.4,.2)],[('m_lamp',0,0),glow_pt(2.0,.38,BL)],[('m_b',-.7,0),('m_a',.7,.3)]],[[('m_yew',0,0)],[('m_lamp',0,0),glow_pt(2.0,.38,BL)],[('m_c',0,0)]],limit=5.4,n_=12);return s
# ── 붕괴 의식장: 모래 기둥이 솟는 전송 기둥과 여섯 고리의 문 ──────────────────────────
def kair10():
    s=Auto('kair10','p5r',58,any=1,most={'c_send':5,'c_altar':4,'c_ring':12,'c_obel':18,'c_lamp':14,'s_sand':7,'s_sandb':6},cap=0x342b36,**KAI,hue=[1.245,0.924,1.034],tone={'floor':[1.86,1.34,1.40],'wall':[1.88,1.32,1.36],'cap':[1.24,0.96,1.00]});z=s.z
    emb(s,'p5-rite',39.5,72.5,7.4,AM,.24);x,y=up(39.5,72.5,3.4);pick(s,x,y,[('c_send',0,0),glow_pt(4.0,.44,AM,0)],2.4);emb(s,'p5-rite',64.5,21.5,7.4,AM,.24);x,y=up(64.5,21.5,3.4);pick(s,x,y,[('c_send',0,0),glow_pt(4.0,.44,AM,0)],2.4)
    # 봉인 회랑으로 통하는 문: 여섯 명령 고리, 끊어져 떨어진 고리들
    # (문 그림이 곧 여섯 고리의 문이다)
    for a,b in((14.6,29.0),(24.6,28.8),(8.6,30.4),(25,36.6),(12.4,38.0)):s.near(a,b,[('c_ring',0,0),glow_pt(1.6,.24,AM)],2.4)
    for f,x,y,r in(('a',39.0,42.0,4.6),('b',61.0,55.0,4.8),('a',88.0,40.0,4.6),('b',47.0,27.0,4.4),('a',18.0,73.0,4.2),('b',66.0,8.0,4.4),('a',39.0,92.0,4.0)):z.decal(A+f'p5-fis-{f}.webp',x-r,y-r,x+r,y+r,z=2,a=.95)
    for x,y in((60.6,52.6),(46.6,8.6),(84.4,49.4),(16.6,70.0)):s.near(x,y,[('c_altar',0,0),glow_pt(2.2,.34,AM)],3)
    ob=('obel',1.6,2,lambda p,h:[p('c_obel',.8)]);o2=('obel2',4.4,3,lambda p,h:[p('c_obel',.8),p('c_ring',2.2,.9),p('c_obel',3.6)],lamp_post(1.8,.24,AM,2.2,1.0));lp=('lamp',1.0,2,lambda p,h:[p('c_lamp',.5)],lamp_post(2.0,.38,AM,.5,.9));rg=('ring',2.0,2,lambda p,h:[p('c_ring',1.0)],lamp_post(1.6,.24,AM,1.0,.9));sd=('sand',2.4,2,lambda p,h:[p('s_sand',1.2,.8)])
    halls(s,[ob,o2,lp,rg,sd],[ob,lp,sd],cov=.52)
    rest(s,[[('c_obel',0,0)],[('c_ring',0,0),glow_pt(1.6,.24,AM)],[('c_lamp',0,0),glow_pt(2.0,.38,AM)],[('s_sand',0,0),lambda s,x,y:drift(s,(('c',x,y,4.0,3.4),))]],[[('c_obel',0,0)],[('c_lamp',0,0),glow_pt(2.0,.38,AM)],[('s_sandb',0,0),lambda s,x,y:drift(s,(('b',x,y,3.4,2.8),))]],n_=9);return s
# ── 봉인 회랑: 쉴 시간을 주던 아르벨리아의 집. 창밖을 보던 오후, 다 쓰지 못한 편지 ───────────────
def kair02():
    s=Auto('kair02','p5v',59,most={'v_window':16,'v_pdesk':9,'v_shelf':12,'v_clock':10,'v_bench':12,'v_shadow':7,'v_fount':1,'v_plant':18,'v_lamp':16,'v_thread':5},cap=0x3a2a20,apron=[0,0,87,113,0,3.5],**KAI,hue=[1.06,0.98,1.02],tone={'floor':[1.30,1.24,1.18],'wall':[1.44,1.36,1.28],'cap':[1.05,1,.96]});z=s.z
    # 가운데 안뜰: 물이 멎은 분수
    for d,x,y in s.pits(2):
        x0,y0,x1,y1=37,66,51,75
        for r in rects([(int(j),int(i)) for i,j in np.argwhere(s.cell==0) if x0<=j<x1 and y0<=i<y1]):z.decal(A+'p5-garden.webp',*r,a=1,grid=4.5,z=1)
        z.decal(A+'p5-dial.webp',44.2-3,70.7-3,44.2+3,70.7+3,z=2,a=.9)   # 분수를 두른 돌바닥 해시계
        z.put('v_fount',44.2,70.7,free=True);glow_at(z,44.2,70.7,4.2,.34,WM)
        for a,b in((39.9,66.9),(43.0,66.9),(46.6,66.9),(38.0,70.4)):z.put('v_plant',a,b,free=True)
        z.d['open']=[[37,66,51,75]]
        break
    # 멈춘 발걸음: 한 발을 내딛다 멎은 그림자들
    for x,y in((43.2,91.5),(20.6,60.0),(16,27.0),(60.5,20.5),(78,34),(28,72.5),(43,48)):s.near(x,y,[('v_shadow',0,0),glow_pt(1.7,.22,CY)],3)
    # 아르벨리아 앞의 기록과 변조된 지시의 실
    s.near(14.6,9.4,[('v_pdesk',0,0),glow_pt(2.2,.36,WM)],3);s.near(23.6,10.6,[('v_thread',0,0),glow_pt(1.8,.30,RD)],3)
    for x0,y0,x1,y1 in((41.8,88.4,44.2,105.6),(41.8,43.4,44.2,52.6),(3,107.8,83,110.2),(18,96.8,38,99.2),(48,96.8,69,99.2),(20.8,43.4,23.2,58.0),(39.2,13,41.6,29.0),(8.2,62,10.6,67),(76.2,62,78.6,67)):
        if all(s.cell[int(b),int(a)] for a in np.arange(x0+.2,x1-.1,1) for b in np.arange(y0+.2,y1-.1,1)):strip(s,'p5-rug',x0,y0,x1,y1,3.0)
        else:print('융단이 바닥을 벗어남',x0,y0,x1,y1)
    wn=('win',2.2,2,lambda p,h:[h('v_window',1.1,0)],beam('p5-sun',2.0,3.6,.50,WM,1.1));wb=('winb',5.4,2,lambda p,h:[h('v_window',1.1,0),p('v_bench',2.7),h('v_window',4.3,0)],beam('p5-sun',2.0,3.6,.50,WM,1.1),beam('p5-sun',2.0,3.6,.50,WM,4.3))
    ds=('desk',2.4,3,lambda p,h:[p('v_pdesk',1.0),p('v_plant',2.1)],lamp_post(2.0,.34,WM,1.0,1.0));sh=('shelf',2.3,2,lambda p,h:[p('v_shelf',1.15)]);ck=('clock',2.2,2,lambda p,h:[p('v_clock',.5),p('v_plant',1.6)]);lp=('lamp',2.6,2,lambda p,h:[p('v_lamp',.4),p('v_bench',1.7)],lamp_post(2.0,.38,WM,.4,.9));bc=('bench',1.8,2,lambda p,h:[p('v_bench',.9)])
    halls(s,[wn,wb,ds,sh,ck,lp,bc],[wn,ck,lp,bc],cov=.60)
    rest(s,[[('v_lamp',0,0),('v_bench',1.2,0),glow_pt(2.0,.38,WM)],[('v_pdesk',0,0),glow_pt(2.0,.34,WM)],[('v_plant',0,0),('v_clock',.9,0)],[('v_thread',0,0),glow_pt(1.8,.28,RD)]],[[('v_lamp',0,0),glow_pt(2.0,.38,WM)],[('v_plant',0,0)],[('v_clock',0,0)]]);return s
# ── 세이렌 모르: 지역 전체가 하나의 시계. 어느 길로 돌아도 같은 곳으로 돌아온다 ─────────────────
def clockpos(s,k,cx=43.5,cy=75,lo=22,hi=31):
    """k시 자리: 가운데에서 그 방향으로 가장 바닥이 넉넉한 곳"""
    d2=cv2.distanceTransform(cv2.copyMakeBorder(s.cell,1,1,1,1,cv2.BORDER_CONSTANT,value=0),cv2.DIST_L2,5)[1:-1,1:-1];t=k*math.pi/6;return max(((min(3.0,d2[int(cy-r*math.cos(t)),int(cx+r*math.sin(t))]),-abs(r-26),cx+r*math.sin(t),cy-r*math.cos(t)) for r in np.arange(lo,hi,.5) if 0<=int(cy-r*math.cos(t))<s.H and 0<=int(cx+r*math.sin(t))<s.W))
def kair03():
    s=Auto('kair03','p5e',60,most={'q_core':1,'q_prod':8,'q_heap':12,'q_hand':4,'q_cable':16,'q_record':9,'q_lamp':16,'s_sand':6,'s_sandb':6},cap=0x2e2b36,**KAI,hue=[1.243,0.943,0.852],tone={'floor':[2.02,1.44,1.12],'wall':[1.98,1.36,1.04],'cap':[1.28,1.00,0.84]});z=s.z
    # 열두 시각의 숫자와 두 바늘(긴 바늘은 열두 시, 짧은 바늘은 세 시에 멎어 있다)
    for k in range(12):
        d,_,x,y=clockpos(s,k);i,j=divmod(k,4);r=2.3;z.decal(A+'p5-num.webp',x-r,y-r,x+r,y+r,z=3,a=.92,win=[round(x-r-2*r*j,2),round(y-r-2*r*i,2),round(x-r-2*r*j+8*r,2),round(y-r-2*r*i+6*r,2)])
    z.decal(A+'p5-hand-m.webp',41.6,53.0,45.4,68.2,z=3,a=.96,turn=1);z.decal(A+'p5-hand-h.webp',52.0,73.2,66.0,76.8,z=3,a=.96)
    for d,x,y in s.pits(1.6)[:9]:
        if abs(x-43)<4 and abs(y-75)<4:z.put('q_core',x+.1,y+.1,free=True);glow_at(z,x,y,5.0,.50,RD)
    heap=lambda s,x,y:drift(s,(('a',x,y,4.4,3.6),))
    for x,y in((36.6,70.0),(50.0,81.0),(37.0,80.6),(50.6,69.0)):s.near(x,y,[('q_heap',0,0),heap],2.6)
    for x,y in((20.6,62.0),(66.6,62.0),(66.0,86.6),(21.6,88.6)):s.near(x,y,[('q_cable',0,0)],3)
    s.near(15.0,9.4,[('q_record',0,0),glow_pt(1.8,.30,WM)],3)
    flow(s,(43.5,66.0),[(43.5,50.5),(20.5,75.5),(69.0,75.5),(43.5,97.0),(20.5,58.5),(67.0,58.5),(67.0,92.5),(21.0,92.5)],w=1.0,a=.95,kind='wire')
    pd=('prod',2.6,3,lambda p,h:[p('q_prod',1.3)],lamp_post(1.8,.26,RD,1.3,1.1));hp=('heap',2.8,3,lambda p,h:[p('q_heap',1.4)]);rc=('rec',3.0,2,lambda p,h:[p('q_record',.7),p('q_lamp',2.0)],lamp_post(1.9,.36,RD,2.0,.9));cb=('cable',2.4,2,lambda p,h:[p('q_cable',1.2)]);lp=('lamp',1.0,2,lambda p,h:[p('q_lamp',.5)],lamp_post(1.9,.38,RD,.5,.9));pl=('line',5.4,3,lambda p,h:[p('q_prod',1.3),p('q_cable',3.9)],lamp_post(2.0,.26,RD,1.3,1.1));hd=('hand',3.4,3,lambda p,h:[p('q_hand',1.6)])
    halls(s,[pd,hp,rc,cb,lp,pl,hd],[lp,cb,rc],cov=.56)
    rest(s,[[('q_heap',0,0),heap],[('q_cable',0,0)],[('q_lamp',0,0),glow_pt(1.9,.38,RD)],[('q_record',0,0),('q_lamp',1.1,0),glow_pt(1.9,.36,RD)],[('q_prod',0,0),glow_pt(1.8,.26,RD)]],[[('q_lamp',0,0),glow_pt(1.9,.38,RD)],[('s_sandb',0,0),heap],[('q_cable',0,0)]]);return s
# ── 최초명령 재작성: 금빛으로 물든 모래, 제각각 다시 가는 시계 ─────────────────────────
def restKairo():
    s=Auto('restKairo','p5z',61,most={'z_core':1,'z_clocks':7,'z_desk':2,'z_dune':9,'k_shelf':3,'k_banner':3,'k_rose':3,'t_lamp':8,'k_arcon':3},cap=0x4a4232,awake=1,day=0,apron=[3,3,53,50,.6,5],**KAI,hue=[1.116,0.996,0.697],tone={'floor':[1.66,1.46,1.02],'wall':[1.64,1.46,1.06],'cap':[1.10,1.02,0.84]});z=s.z
    for x,y in((14,19),(15,20)):s.keep.append((x,y,1.4))
    emb(s,'p5-dial',15.4,15.6,5.6,WM,.22);assert s.near(11.0,10.6,[('z_core',0,0),glow_pt(4.0,.50,WM)],2.6);assert s.near(19.6,9.0,[('z_desk',0,0),glow_pt(2.2,.36,WM)],2.6)
    drift(s,(('a',9.6,12.0,6.0,5.0),('b',19.6,18.6,5.4,4.6),('a',35.5,5.6,6.0,5.0),('b',44.0,30.0,6.4,5.2),('a',11.0,35.4,6.0,5.0),('b',32.4,34.8,5.4,4.8)),'gold')
    for d,x,y in s.pits(1.4):sky(s,x,y,'p5-swirl-g',WM,.1)
    ck=('clocks',2.2,2,lambda p,h:[p('z_clocks',1.1)],lamp_post(1.8,.30,WM,1.1,.9));lp=('lamp',1.0,2,lambda p,h:[p('t_lamp',.5)],lamp_post(2.0,.40,WM,.5,.9));dn=('dune',2.0,2,lambda p,h:[p('z_dune',1.0,.7)]);sh=('shelf',2.3,2,lambda p,h:[p('k_shelf',1.15)]);bn=('ban',1.8,2,lambda p,h:[h('k_banner',.9,-.05)]);rs=('rose',4.8,2,lambda p,h:[h('k_rose',2.4,-.05)],beam('p5-sun',2.2,3.6,.46,WM,2.4))
    for r in s.rooms:s.fill(r[1:],[ck,lp,dn,sh,bn,rs],cover=.55,cap=5)
    s.solo(s.all(),[[('t_lamp',0,0),glow_pt(2.0,.40,WM)],[('z_dune',0,0)],[('z_clocks',0,0),glow_pt(1.8,.30,WM)]],8,sep=4.6,lim=0)
    for i,p in enumerate(z.d['props']):   # 금빛 모래만은 제 색(지역 거르개가 잿빛으로 눌러 버린다)
        if p[0]=='z_dune':z.d['props'][i]=[*p[:3],{**(p[3] if len(p)>3 else {}),'f':'saturate(1.15) hue-rotate(8deg) brightness(1.02)'}]
    return s
ALL=dict(kair01=kair01,kair04=kair04,kair05=kair05,kair06=kair06,kair07=kair07,kair08=kair08,kair09=kair09,kair10=kair10,kair02=kair02,kair03=kair03,restKairo=restKairo)
if __name__=='__main__':
    for k in [a for a in sys.argv[1:] if a in ALL] or list(ALL):
        s=ALL[k]();s.report();preview(s.z,f'/tmp/w/r17/pv_{k}.jpg',f'{TILES}/{s.z.look}.webp',s=.34,grid='-g' in sys.argv,tone=(.62,.46,.52))
