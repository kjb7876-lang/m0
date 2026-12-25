# 3부 여섯 지역 배치. 서사: 똑같은 폭격이 되감기는 전장(방어의 군단) → 칠수록 솟는 성벽(잔인한 구원) → 총구가 돌아보는 첫 기억의 문(시스템의 거부권)
#  → 아무 소리도 나지 않는 방들(관리자 권한) → 빈 기계 몸이 놓인 이주실 → 상처가 갑옷이 된 기억의 문
import sys,math
from z_p5 import *
FI,CO,GR,YE,TE,RO=0xffb066,0xbcd6ff,0xd6e6b8,0xffd27c,0x9beeff,0xffa0a4
CT=dict(pools=0,yard=0,road=0,mood='memory',air={'fog':{'k':0},'motes':False})
AP=[0,0,100,104,-.5,.03,1.52]
PF='saturate(1.35) brightness(.93)'   # 수묵 필터가 물건 빛깔까지 거둬 가므로 물건만 미리 진하게
def patch(s,f,L,z=2,a=.95,**o):
    """바닥 자국: 바닥이 있는 칸에만"""
    for x,y,r in L:
        q=[(i,j) for j in range(int(y-r),int(y+r)+1) for i in range(int(x-r),int(x+r)+1)];on=[(i,j) for i,j in q if 0<=i<s.W and 0<=j<s.H and s.cell[j,i]]
        if len(on)<len(q)*.45:continue
        if len(on)==len(q):s.z.decal(A+f+'.webp',x-r,y-r,x+r,y+r,z=z,a=a,**o)
        else:
            for b in rects(on):
              if min(b[2],x+r)-max(b[0],x-r)>.15 and min(b[3],y+r)-max(b[1],y-r)>.15:s.z.decal(A+f+'.webp',max(b[0],x-r),max(b[1],y-r),min(b[2],x+r),min(b[3],y+r),z=z,a=a,win=[round(v,2) for v in(x-r,y-r,x+r,y+r)],**o)
def lane(s,f,P,w,a=.97,keep=1.25,speed=0,glow=None,gc=0xffffff,fade=0):
    """바닥을 곧게 지나는 띠. 그 위에는 물건을 세우지 않는다"""
    L=[(round(x0+(x1-x0)*i/n,2),round(y0+(y1-y0)*i/n,2)) for (x0,y0),(x1,y1) in zip(P,P[1:]) for n in[max(1,int(math.hypot(x1-x0,y1-y0)/1.5))] for i in range(n)]+[tuple(P[-1])]
    bad=[p for p in L if not s.cell[min(s.H-1,int(p[1])),min(s.W-1,int(p[0]))]]
    if bad:print(s.id,'띠가 바닥을 벗어남',f,bad[:3])
    s.z.flow(A+f+'.webp',0xffffff,w,a,P,speed=speed,n=1,solid=1,**({'fade':fade} if fade else {}))
    if glow:s.z.flow(A+glow+'.webp',gc,w,.9,P,speed=.10,n=1)
    if keep:s.keep+=[(x,y,keep) for x,y in L[::2]]
def crater(s,x,y,r,k='a'): s.z.decal(A+f'p3-crater-{k}.webp',x-r,y-r,x+r,y+r,z=2,a=.96)
def fill(s,box,L,cov=.56,cap=8): s.fill(box,L,cover=cov,cap=cap)
def mend(s,I,limit=6.2): s.sights([],I,limit,npic=0)
def last(s,small,limit=6.2):
    """마지막 손질: 띠 가장자리까지 작은 물건을 허락하고, 남은 자리는 넉넉히 둘러본다"""
    s.keep=[(x,y,.75 if r==1.25 else r) for x,y,r in s.keep];skip=[]
    for _ in range(40):
        r,x,y=s.hole(skip)
        if r<=limit:break
        if not any(s.near(x,y,g,rad) for rad in(2.6,4.4,5.4) for g in small) or s.hole(skip)[1:]==(x,y):skip.append((x,y))
    print(s.id,'마지막 빈 자리',tuple(round(float(v),1) for v in s.hole()))
# ── 방어의 군단: 앞 발자국을 뒷발이 그대로 밟는 행진로, 똑같은 자리에 똑같이 터지는 폭격 ─────────────
def u201():
    s=Wide('u201','p3d',71,most={'x_hedge':34,'x_sand':30,'x_wire':30,'x_shells':32,'x_dud':5,'x_drone':5,'x_search':24,'x_boots':7,'x_dug':3},cap=0x4a3f30,apron=AP,filter=PF,**CT,hue=[1.17,.985,.65],tone={'floor':[1.5,1.5,1.5],'wall':[1.5,1.5,1.5],'cap':[1.1,1.1,1.1]});z=s.z
    for y in(48.6,55.0,68.4,75.0,88.6,95.4):lane(s,'p3-road-march',[(73.6,y),(3.4,y)],3.0,fade=4)
    for y in(5.0,25.2):
        for a,b in((96.6,44.8),(42.2,32.0)):lane(s,'p3-road-march',[(a,y),(b,y)],2.8,fade=4)
    lane(s,'p3-road-march',[(96.6,15.2),(33.0,15.2)],2.8,fade=4)
    for d,x,y in s.pits(1.2):sky(s,x,y,'p3-crater-b',FI,.06)
    # 되감기는 폭격: 줄마다 같은 간격, 같은 모양의 구덩이
    for y in(61.8,81.8):
        for x in(12.4,28.4,44.4,60.4):crater(s,x,y,3.3)
    for x,y in((88.6,52.0),(41.0,33.6),(70.0,35.4)):crater(s,x,y,2.9)
    for x,y in((20.6,64.8),(52.6,64.8),(36.6,79.0)):s.near(x,y,[('x_dud',0,0)],3.2)
    for x,y in((66.0,44.6),(9.0,44.6),(90.0,30.6)):s.near(x,y,[('x_dug',0,0),glow_pt(2.6,.40,FI)],4)
    for x,y in((52.0,51.8),(24.0,51.8),(38.0,71.8),(66.0,71.8),(14.0,71.8),(50.0,92.0),(22.0,92.0)):s.near(x,y,[('x_boots',0,0)],2.6)
    for x,y in((36.4,61.8),(20.4,81.8),(82.0,33.8),(48.4,31.2)):s.near(x,y,[('x_drone',0,0),glow_pt(1.8,.26,RD)],3.4)
    z.decal(A+'p3-shells.webp',14-2.6,34-2.6,14+2.6,34+2.6,z=3,a=.9)
    sd=('sand',4.6,2,lambda p,h:[p('x_sand',1.1),p('x_wire',3.4)]);se=('search',2.6,2,lambda p,h:[p('x_search',.5),p('x_shells',1.8)],lamp_post(2.0,.34,CO,.5,1.2));he=('hedge',1.9,2,lambda p,h:[p('x_hedge',.95)]);wi=('wire',2.3,2,lambda p,h:[p('x_wire',1.15)]);sh=('shell',1.7,2,lambda p,h:[p('x_shells',.85)]);sg=('sand1',2.2,2,lambda p,h:[p('x_sand',1.1)])
    halls(s,[sd,se,he,wi,sg],[sg,wi,se,sh],cov=.50);fill(s,(2,42,75,102),[sd,se,he,wi,sg,sh],.46,16);fill(s,(30,2,98,40),[sd,se,he,sg,sh],.46,14)
    I=[[('x_hedge',0,0),('x_hedge',1.9,.5)],[('x_sand',0,0),('x_search',1.7,.0),glow_pt(2.0,.34,CO)],[('x_shells',0,0),lambda s,x,y:z.decal(A+'p3-shells.webp',x-1.9,y-1.5,x+2.3,y+2.7,z=3,a=.9)],[('x_wire',0,0)],[('x_hedge',0,0)]];mend(s,I)
    s.solo(s.all(),[[('x_search',0,0),glow_pt(2.0,.34,CO)],[('x_hedge',0,0)],[('x_shells',0,0)]],8,sep=6,lim=0);last(s,[[('x_shells',0,0)],[('x_search',0,0),glow_pt(2.0,.34,CO)],[('x_wire',0,0)]]);return s
# ── 잔인한 구원: 칠수록 두꺼워지는 성벽, 그 안쪽의 담요 요새 ─────────────────────────────
def u202():
    s=Wide('u202','p3e',72,most={'x_bul':13,'x_jack':20,'x_shield':14,'x_tent':1,'x_winch':13,'x_lamp':30,'x_bed':0},cap=0x2c333c,apron=AP,filter=PF,**CT,hue=[.86,.99,1.33],tone={'floor':[1.5,1.5,1.5],'wall':[1.5,1.5,1.5],'cap':[1.1,1.1,1.1]});z=s.z
    emb(s,'p3-fort',31.2,71.4,6.4,CO,.12);emb(s,'p3-fort',45.4,71.4,5.4,CO,.08);assert s.near(30.2,69.4,[('x_tent',0,0),glow_pt(3.8,.50,WM,0)],1.6)
    emb(s,'p3-fort',16.4,12.4,6.0,CO,.10);emb(s,'p3-fort',63.5,20.0,6.4,CO,.10)
    for P in([(72.4,46.8),(4.6,46.8)],[(6.6,50.6),(6.6,98.4)],[(9.4,97.2),(71.6,97.2)],[(69.8,93.8),(69.8,50.6)],[(33.0,5.2),(95.6,5.2)],[(35.0,34.6),(95.0,34.6)]):lane(s,'p3-rail',P,2.2,keep=1.15)
    # 틈이 닫힌 자리: 방벽이 요새를 겹겹이 두르되 저마다 다른 쪽이 비어 있다
    for x,y in((28.6,60.6),(48.6,60.6),(24.6,82.6),(52.4,82.6),(18.6,71.0),(58.8,71.0),(38.6,56.4),(38.6,87.6)):s.near(x,y,[('x_bul',0,0),glow_pt(1.8,.22,RD)],3)
    for x,y in((45.4,70.6),(46.0,77.6),(34.0,62.8)):s.near(x,y,[('x_shield',0,0)],3)
    bl=('bul',5.2,2,lambda p,h:[p('x_bul',1.1),p('x_jack',2.9),p('x_lamp',4.1)],lamp_post(2.0,.38,CO,4.1,.9));sh=('shield',2.2,2,lambda p,h:[p('x_shield',1.1)]);wn=('winch',3.0,2,lambda p,h:[p('x_winch',.9),p('x_lamp',2.3)],lamp_post(2.0,.38,CO,2.3,.9));jk=('jack',2.6,2,lambda p,h:[p('x_jack',.6),p('x_jack',1.8)]);lp=('lamp',1.0,2,lambda p,h:[p('x_lamp',.5)],lamp_post(2.0,.40,CO,.5,.9))
    halls(s,[bl,sh,wn,jk,lp],[wn,jk,lp,sh],cov=.50);fill(s,(2,42,75,102),[bl,sh,wn,jk,lp],.48,16);fill(s,(30,2,98,40),[bl,sh,wn,jk,lp],.48,14)
    I=[[('x_jack',0,0),('x_lamp',1.2,.2),glow_pt(2.0,.36,CO)],[('x_shield',0,0)],[('x_winch',0,0)],[('x_lamp',0,0),glow_pt(2.0,.38,CO)],[('x_jack',0,0)]];mend(s,I);s.solo(s.all(),[[('x_lamp',0,0),glow_pt(2.0,.38,CO)],[('x_jack',0,0)]],8,sep=6,lim=0);last(s,[[('x_lamp',0,0),glow_pt(2.0,.38,CO)],[('x_jack',0,0)]]);return s
# ── 시스템의 거부권: 문턱에 발을 올리면 총구가 모두 돌아본다. 처음 열린 기억의 문 ─────────────────
def u204():
    s=Wide('u204','p3f',73,most={'x_turret':14,'x_mdoor':1,'x_faces':11,'x_barr':20,'x_siren':16,'x_circ':12,'x_shells':14},cap=0x3a3f36,apron=AP,filter=PF,**CT,hue=[.985,1.055,.60],tone={'floor':[1.4,1.4,1.4],'wall':[1.4,1.4,1.4],'cap':[1.1,1.1,1.1]});z=s.z
    x,y=pick(s,56.4,57.4,[('x_mdoor',0,0),glow_pt(3.6,.50,FI,0)],3);emb(s,'p3-target',x+1.4,y+4.8,5.0,GR,.10)
    for i,(dx,dy) in enumerate(((-6.4,1.6),(-6.0,6.4),(8.6,1.6),(8.4,6.4))):s.near(x+dx,y+dy,[('x_turret',0,0,{'flip':dx>0}),glow_pt(1.7,.28,RD)],2.6)
    for a,b,r in((16.6,12.4,5.4),(24.5,72.0,5.0),(67.6,15.0,4.4),(92.0,33.0,4.4),(15.0,92.0,4.4)):emb(s,'p3-target',a,b,r,GR,.08)
    for a,b in((12.0,60.0),(33.4,86.0),(80.0,33.4),(55.0,33.6),(46.0,94.0),(66.0,82.0),(9.6,49.0)):s.near(a,b,[('x_turret',0,0),glow_pt(1.7,.28,RD)],3.4)
    for a,b in((60,72),(50,83),(24,52),(8,76),(88,50),(43.6,14),(80,10)):z.decal(A+'p3-shells.webp',a-2.4,b-2.4,a+2.4,b+2.4,z=2,a=.85)
    ba=('barr',4.6,2,lambda p,h:[p('x_barr',1.05),p('x_siren',2.6),p('x_shells',3.8)],lamp_post(1.9,.32,RD,2.6,1.0));fa=('faces',1.9,2,lambda p,h:[p('x_faces',.95)]);ci=('circ',2.8,2,lambda p,h:[p('x_circ',.7),p('x_siren',2.1)],lamp_post(1.8,.30,TE,.7,.9));b1=('barr1',2.1,2,lambda p,h:[p('x_barr',1.05)]);si=('siren',1.0,2,lambda p,h:[p('x_siren',.5)],lamp_post(1.9,.32,RD,.5,.9))
    halls(s,[ba,fa,ci,b1,si],[b1,fa,si,ci],cov=.52);fill(s,(2,42,75,102),[ba,fa,ci,b1,si],.44,12);fill(s,(30,2,98,40),[ba,fa,ci,b1,si],.44,12)
    I=[[('x_barr',0,0)],[('x_faces',0,0)],[('x_siren',0,0),glow_pt(1.9,.32,RD)],[('x_shells',0,0)],[('x_circ',0,0),glow_pt(1.8,.30,TE)]];mend(s,I);s.solo(s.all(),[[('x_siren',0,0),glow_pt(1.9,.32,RD)],[('x_shells',0,0)]],6,sep=6,lim=0);mend(s,I);return s
# ── 관리자 권한: 감시탑 하나가 모든 방을 들여다본다. 방마다 침대와 닫힌 문 ─────────────────────
def u205():
    s=Wide('u205','p3q',74,most={'x_watch':1,'x_admin':5,'x_cell':14,'x_bed':14,'x_wedge':14,'x_eye':18,'x_closet':14},cap=0x4d4630,apron=AP,filter=PF,**CT,hue=[1.20,.985,.56],tone={'floor':[1.75,1.75,1.75],'wall':[1.7,1.7,1.7],'cap':[1.3,1.3,1.3]});z=s.z
    c0=s.commit;s.commit=lambda L:not any(q[0]=='x_cell' and any(math.hypot(q[1]-d[1],q[2]-d[2])<9.3 for d in s.g['doors']) for q in L) and c0(L)   # 방 안의 닫힌 문이 진짜 문과 헷갈리지 않게
    # 기억의 방·닫힌 구획은 마룻바닥, 복도는 누런 장판
    R=[(58,59,75,102),(2,59,17,102),(2,42,17,59),(58,42,75,59),(48,9,80,25),(88,2,98,32),(30,2,40,40),(68,33,98,40)]
    cover(s,'p3-room',lambda x,y:any(a<=x<c and b<=y<d for a,b,c,d in R))
    emb(s,'p3-gaze',34.2,76.8,4.8,YE,.16);assert s.near(32.4,75.0,[('x_watch',0,0),glow_pt(4.2,.46,YE,0)],.7)
    for k,x,y,r,t in(('a',29,55,3.4,0),('b',47,54,2.4,1),('a',22,70,2.0,1),('b',53,79,3.0,0),('b',30,87.6,2.2,0),('a',46,89,3.0,1),('a',43,17,2.6,0),('b',60,29.6,3.2,1),('b',84,16,2.2,0),('a',75,29.6,2.0,1)):patch(s,'p3-stain-'+k,[(x,y,r)],z=1,a=.9,**({'turn':1} if t else {}))
    emb(s,'p3-gaze',16.4,12.6,5.5,YE,.12)
    x,y=pick(s,64.0,15.0,[('x_admin',0,0),glow_pt(2.6,.40,YE)],3)
    # 방 하나마다: 침대, 벽장, 의자. 발자국은 문까지 왔다가 돌아선다
    for a,b in((67,66),(67,80),(66,95),(48,97.6),(29,97.6),(9.6,95),(9,80),(9,66),(9,50),(29,46.4),(93,9),(93,24),(35,7),(35,19.6)):
        s.near(23.6 if a==29 and b>90 else a-2.4,b-2.4,[('x_bed',0,0),glow_pt(1.9,.24,YE)],3) ;z.decal(A+'p3-steps.webp',a-1.6,b-.2,a+2.4,b+3.8,z=3,a=.9)
    for P in([(56.0,53.4),(20.4,53.4)],[(20.6,88.2),(56.0,88.2)],[(43.4,29.0),(85.0,29.0)],[(43.4,5.0),(85.0,5.0)]):lane(s,'p3-drag',P,2.6,.9,keep=0)
    ce=('cell',1.9,2,lambda p,h:[p('x_cell',.95)],lamp_post(1.8,.30,YE,.95,.9));cw=('cellw',4.4,2,lambda p,h:[p('x_cell',.95),p('x_wedge',2.4),p('x_eye',3.6)],lamp_post(1.8,.32,YE,.95,.9));cl=('closet',2.6,2,lambda p,h:[p('x_closet',.7),p('x_wedge',1.9)]);ey=('eye',1.0,2,lambda p,h:[p('x_eye',.5)],lamp_post(1.9,.32,YE,.5,.9));c1=('closet1',1.4,2,lambda p,h:[p('x_closet',.7)])
    halls(s,[cw,cl,ce,ey],[cl,ce,ey,c1],cov=.50,cap=4)
    I=[[('x_eye',0,0),glow_pt(1.9,.34,YE)],[('x_wedge',0,0)],[('x_bed',0,0)],[('x_closet',0,0)],[('x_admin',0,0),glow_pt(2.2,.34,YE)]];mend(s,I);s.solo(s.all(),[[('x_eye',0,0),glow_pt(1.9,.34,YE)],[('x_wedge',0,0)]],8,sep=5,lim=0);mend(s,I);return s
# ── 중앙 코어 이주실: 모든 케이블이 빈 기계 몸으로 이어진다 ──────────────────────────────
def u206():
    s=Wide('u206','p3c',75,most={'x_body':1,'x_pod':20,'x_parts':10,'x_trunk':15,'x_core':3,'x_clamp':18},cap=0x4a555c,apron=AP,filter=PF,**CT,hue=[.80,1.03,1.24],tone={'floor':[1.5,1.5,1.5],'wall':[1.45,1.45,1.45],'cap':[1.3,1.3,1.3]});z=s.z
    x,y=pick(s,38.5,67.6,[('x_body',0,0),glow_pt(4.6,.50,TE,0)],2.6);emb(s,'p3-shift',38.5,75.0,6.4,TE,.20)
    flow3(s,(x,y+1.3),[(65.5,50.0),(64.0,72.0),(13.0,73.0),(11.0,50.0),(38.0,46.5),(38.0,96.0),(12.0,94.5),(64.0,94.5)],1.5)
    emb(s,'p3-shift',16.4,12.6,5.5,TE,.16)
    for a,b in((64.4,69.0),(12.6,69.0)):s.near(a,b,[('x_core',0,0),glow_pt(3.4,.46,TE,0)],3.4)
    c=s.near(65.6,9.4,[('x_core',0,0),glow_pt(3.4,.46,TE,0)],3.4)
    flow3(s,(c[0],c[1]+1.1),[(88.0,13.0),(41.0,13.0),(87.6,32.0),(41.0,32.0),(65.0,32.0)],1.4)
    for a,b in((28.6,62.6),(48.8,62.6),(29.0,82.6),(48.6,82.4)):s.near(a,b,[('x_clamp',0,0),glow_pt(2.4,.36,CO)],2.6)
    pd=('pods',4.6,2,lambda p,h:[p('x_pod',.6),p('x_trunk',2.1),p('x_pod',3.7)],lamp_post(2.2,.32,TE,2.1,1.0));pa=('parts',3.2,2,lambda p,h:[p('x_parts',1.0),p('x_clamp',2.6)],lamp_post(2.0,.36,CO,2.6,.9));tr=('trunk',1.5,2,lambda p,h:[p('x_trunk',.75)],lamp_post(1.7,.28,TE,.7,.9));p1=('pod',1.2,2,lambda p,h:[p('x_pod',.6)],lamp_post(1.8,.32,TE,.6,.9));cm=('clamp',1.0,2,lambda p,h:[p('x_clamp',.5)],lamp_post(2.0,.38,CO,.5,.9))
    halls(s,[pd,pa,tr,p1,cm],[p1,tr,cm,pa],cov=.54,cap=6)
    I=[[('x_pod',-.8,0),('x_pod',.8,0),glow_pt(2.2,.34,TE)],[('x_parts',0,0)],[('x_trunk',0,0),glow_pt(1.7,.28,TE)],[('x_clamp',0,0),glow_pt(2.0,.38,CO)],[('x_pod',0,0),glow_pt(1.8,.32,TE)]];mend(s,I);s.solo(s.all(),[[('x_clamp',0,0),glow_pt(2.0,.38,CO)],[('x_pod',0,0),glow_pt(1.8,.32,TE)]],8,sep=5.4,lim=0);mend(s,I);return s
def flow3(s,root,targets,w):
    n0=len(s.z.d['line']);s.tree(root,targets,0x121016,w,1,wig=.25,near=2.0,n=4);L=list(s.z.d['line'])[n0:];del s.z.d['line'][n0:]
    for l in L:
        P=np.array(l[3]).reshape(-1,2).tolist();s.z.flow(A+'p3-cable.webp',0xffffff,w,.98,P,speed=0,n=1,solid=1);s.z.flow(A+'p3-cable-glow.webp',0xffffff,w,.9,P,speed=.10,n=1);s.z.decal(A+'p5-drain.webp',P[0][0]-.9,P[0][1]-.9,P[0][0]+.9,P[0][1]+.9,z=3)
# ── 기억의 문: 상처가 갑옷이 된 문 하나를 향해 곧게 뻗은 길. 끊긴 되감기 고리 ───────────────────
def u203():
    s=Wide('u203','p3g',76,most={'x_gate':1,'x_plate':34,'x_loop':22,'x_three':1,'x_mem':5,'x_memb':5,'x_memc':5,'x_lamp3':46},cap=0x3a3243,apron=AP,filter=PF,**CT,hue=[1.16,.91,1.42],tone={'floor':[1.5,1.5,1.5],'wall':[1.5,1.5,1.5],'cap':[1.1,1.1,1.1]});z=s.z
    lane(s,'p3-tape',[(73.6,72.4),(15.4,72.4)],2.6,fade=4);x,y=pick(s,8.4,67.4,[('x_gate',0,0),glow_pt(4.6,.50,RO,0)],3);emb(s,'p3-rewind',9.0,74.4,5.4,RO,.18)
    pick(s,12.2,80.6,[('x_three',0,0),glow_pt(2.0,.40,WM)],2.6)
    emb(s,'p3-rewind',16.4,12.6,6.0,RO,.16);emb(s,'p3-rewind',88.6,12.6,5.4,RO,.12)
    lane(s,'p3-tape',[(94.6,31.8),(33.4,31.8)],2.6,fade=4)
    # 길 양옆 여섯 기억 방: 저마다 다른 저녁의 문이 하나씩
    MM=[(k,c) for k,c in(('x_mem',RO),('x_memb',0xffb85a),('x_memc',0x7fa8ff))]
    for i,(a,b) in enumerate(((24.4,49.6),(37.4,49.6),(51.4,49.6),(24.4,91.0),(37.4,91.0),(51.4,91.0),(66.6,91.0),(38,9.0),(53.4,9.0),(70.4,9.0))):k,c=MM[i%3];s.near(a,b,[(k,0,0),glow_pt(2.4,.40,c)],3)
    for a,b in((24.4,54.6),(51.4,54.6),(37.4,96.0),(66.6,96.0),(53.4,15.0)):emb(s,'p3-rewind',a,b,3.6,RO,.07)
    for a in(24,30,36,48,60,70):
        for b in(68.4,76.6):s.near(a,b,[('x_lamp3',0,0),glow_pt(2.0,.38,RO)],1.8)
    for a in(42,56,70,84):s.near(a,35.2,[('x_lamp3',0,0),glow_pt(2.0,.38,RO)],2)
    for a,b in((92.0,27.6),(80,27.6)):s.near(a,b,[('x_plate',0,0)],3.4)
    pl=('plate',4.0,2,lambda p,h:[p('x_plate',.9),p('x_lamp3',2.6)],lamp_post(2.0,.38,RO,2.6,.9));lo=('loop',1.9,2,lambda p,h:[p('x_loop',.95)],lamp_post(1.8,.30,RO,.95,.9));p1=('plate1',1.7,2,lambda p,h:[p('x_plate',.85)]);lp=('lamp',.9,2,lambda p,h:[p('x_lamp3',.45)],lamp_post(2.0,.38,RO,.45,.9))
    halls(s,[pl,lo,p1,lp],[lp,p1,lo],cov=.46,cap=4)
    I=[[('x_plate',0,0)],[('x_loop',0,0),glow_pt(1.8,.30,RO)],[('x_lamp3',0,0),glow_pt(2.0,.38,RO)],[('x_mem',0,0),glow_pt(2.2,.38,RO)],[('x_memb',0,0),glow_pt(2.2,.38,0xffb85a)],[('x_memc',0,0),glow_pt(2.2,.38,0x7fa8ff)]];mend(s,I);s.solo(s.all(),[[('x_lamp3',0,0),glow_pt(2.0,.38,RO)],[('x_plate',0,0)]],8,sep=5.4,lim=0);last(s,[[('x_plate',0,0)],[('x_loop',0,0),glow_pt(1.8,.30,RO)],[('x_lamp3',0,0),glow_pt(2.0,.38,RO)]]);return s
ALL=dict(u203=u203,u206=u206,u205=u205,u204=u204,u202=u202,u201=u201)
if __name__=='__main__':
    for k in [a for a in sys.argv[1:] if a in ALL] or list(ALL):
        s=ALL[k]();s.report();preview(s.z,f'/tmp/w/r17/pv_{k}.jpg',f'{TILES}/{s.z.look}.webp',s=.34,tone=(.8,.8,.8))
