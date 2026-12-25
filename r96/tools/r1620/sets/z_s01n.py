# S-01 찻잔 안의 집(1 거실이 든 찻잔 · 2 봉합 정원 · 4 식탁 밑 · 5 안주인의 방)과 사몽 서문(P-1 코어 곁의 열린 문 · P-2 가장 굵은 뿌리 · P-3 바닥 아래 복도 · P-4 여섯 물건의 계단). 셋째 방(긴 식탁)은 z_s01.py 그대로 둔다
from setkit import *
import z_s06 as A
from z_s06 import Slots,light,must,keepof,D,WARM,BONE,COLD,RED
from z_s06b import many,out_
from z_s05 import mat_,links
from maze import info,path
from relax import relax,cover,walls
NIGHT='#8fa8d8';A.LC[NIGHT]=(.54,.68,1.0);MIST='#dfe6e4';A.LC[MIST]=(.60,.65,.64);ROSE='#ff9c86';A.LC[ROSE]=(1,.52,.44);CORE='#9cc4ff';A.LC[CORE]=(.46,.70,1.0)
SIX=('#ff6a5c','#ffb84a','#6fe08a','#5ccdf0','#7f92ff','#d67aec')
for c in SIX: A.LC[c]=tuple(round((int(c[i:i+2],16)/255)**1.3*.95,2) for i in(1,3,5))
PACK=[(r's1_(housewall|settee|wingchair|parlortable|chinacab|hatstand|slippers)','reset85'),(r's1_(spoon|sugar|tealeaf|needle|cupcrack|tilehand|rosepot|gardener|spoolcart|watercan|ironbench|gardenlamp)','reset86'),
 (r's1_(treerose|rosebed|rosearch|trellis|hedgeball)','reset87'),(r's1_(tableleg|bigshoe|napkin|fork|fallcup|watch)','reset88'),(r's1_(face|lap|hemgap)','reset89'),
 (r's1_(dressform|sewtable|apron|shears|spoolcab|wiltvase|sewbox|fallwing|pattern|ironboard|tableend|frontdoor)','reset90'),(r's1_(corecradle|opendoor|shoerow|crouch|guardchair|ironcot|nightstand|corepipe|rootrib|blankets)','reset91'),
 (r's1_(greatroot|nightsac|rootwound|rootknot)','reset92'),(r's1_(shade|chaser|flash|lonedoor|blankdoor|tendril|brokenslab)','reset93'),(r's1_','reset94')]
NAME={'S01-1':'s1_teacup','S01-2':'s1_garden','S01-4':'s1_undertable','S01-5':'s1_apron','P-1':'s1_core','P-2':'s1_rootweave','P-3':'s1_beamslab','P-4':'s1_tread'}
CAP={'S01-1':0x4a4642,'S01-2':0x20261d,'S01-4':0x2a211c,'S01-5':0x2c1e20,'P-1':0x26292e,'P-2':0x17141a,'P-3':0x1b1e26,'P-4':0x262329}
LOOK={'sz115-'+k:f for k,f in NAME.items()}
def Z(k,**o):
    i='sz115-'+k;z=Zone(i,look=i,cap={'color':CAP[k],'plain':1},**o);z.d['hide']=['r99:tree','r117:scene'];return z
def wall_(S,z,a,near,side,**k): return must(S.wall('s1_'+a,near,side,**{'maxd':2.6,**k}),a,near)
def rooms(z):
    g,C,R,at,_=info(z.id);P=lambda p:((p['x'],p['y']) if isinstance(p,dict) else p);r=lambda q:at[(int(P(q)[0]),int(P(q)[1]))];L=links(C,R);en,ex=r(g['entry']),r(g['exit']);return C,R,L,at,en,ex,path(L,en,ex)
def side(z,S,R,i,a,**k):
    x,y=R[i]['x'],R[i]['y'];return S.wall('s1_'+a,(x+3,y+1),'n',maxd=5,room=(x,y,5.6,6),**k) or S.wall('s1_'+a,(x+1,y+3),'w',maxd=5,room=(x,y,6,5.6),**k)
face=lambda dx,dy:('w' if dx>0 else 'e') if abs(dx)>abs(dy) else ('n' if dy>0 else 's')   # (dx,dy) 쪽을 보는 그림
def s1():
    """찻잔 안의 집: 거대한 흰 잔 바닥 한가운데 벽지 바른 거실 한 귀퉁이만 놓였다. 손잡이 그림자가 바닥을 가로지르고, 미지근한 타일 아래로 떠는 손이 비친다"""
    z=Z('S01-1');K=keepof(z,[(26.5,38.5,1.6)]);S=Slots(z,K);H=Slots(z)
    mat_(z,'s1_handle',35.4,46.4,19,13);mat_(z,'s1_rug',25.6,35.6,7.4,5.6,raw=1,color=0x8a8284)
    for k,x,y,t in((0,12.4,30.4,0),(1,15.0,51.4,0),(0,34.6,26.6,1),(1,42.6,36.8,0),(0,23.6,55.4,0),(1,9.4,41.6,1),(0,38.6,55.0,0)): mat_(z,'s1_under%d'%k,x,y,*((3.6,4.4) if t else (4.4,3.6)),**({'turn':1} if t else {}))
    for x,y in((18.6,46.8),(33.6,21.6),(41.0,43.6)): mat_(z,'s1_teapool',x,y,4.6,3.6,raw=1,color=0xa89c92)
    # 거실: 북쪽 벽 네 칸, 서쪽 벽 세 칸
    for i,x in enumerate((22.24,24.64,27.04,29.44)): obj(z,'s1_housewall%d_n'%(0,1,2,0)[i],x,31.30,pad=-.02)
    for i,y in enumerate((32.62,35.02,37.42)): obj(z,'s1_housewall%d_w'%(1,0,1)[i],21.02,y,pad=-.02)
    obj(z,'s1_settee_n',24.4,33.05,pad=-.06);obj(z,'s1_parlortable',25.1,35.45,pad=-.06);obj(z,'s1_wingchair_w',22.95,35.7,pad=-.06);obj(z,'s1_wingchair_e',27.35,35.9,pad=-.06);obj(z,'g_roselamp',29.7,32.7,pad=-.04);obj(z,'s1_chinacab_w',21.75,38.55,pad=-.04)
    light(z,25.1,35.2,3.6,.44,WARM);light(z,29.6,33.0,2.6,.36,WARM)
    # 잔 바닥에 남은 것들
    must(S.wall('s1_spoon',(20.4,16),'n',maxd=2.6),'숟가락');obj(z,'s1_needle',42.4,46.4,pad=-.10);obj(z,'s1_sugar0',40.2,30.4,pad=-.06);obj(z,'s1_sugar1',12.6,46.0,pad=-.06);obj(z,'s1_sugar1',30.8,57.4,pad=-.06)
    for k,x,y in((0,16.2,34.6),(1,30.8,23.2),(2,37.2,34.8),(1,19.0,52.4),(0,34.6,51.0),(2,24.8,25.0),(1,44.8,40.2)): obj(z,'s1_tealeaf%d'%k,x,y,pad=-.10)
    for k,x,y in((0,17.4,42.6),(1,37.0,39.8),(0,28.0,50.6),(1,13.0,36.6)): obj(z,'s1_tilehand%d'%k,x,y,pad=-.08)
    n=0
    for k,p,s in((0,(33.6,16),'n'),(1,(3,38.4),'w'),(0,(4,32.0),'w'),(1,(4,45.0),'w'),(1,(27.2,3),'n')): n+=bool(H.wall('s1_cupcrack%d'%k,p,s,maxd=3.4,hang=.17))
    assert n>=4,n
    # 들어오는 길, 나가는 길
    obj(z,'s1_hatstand',23.3,61.9,pad=-.06);wall_(S,z,'slippers',(22,64.4),'w');light(z,23.9,63.0,3.0,.38,WARM);mat_(z,'s1_petals',28.6,62.6,4.2,3,raw=1,color=0xa49a9a)
    for i,(x,y) in enumerate(((23.2,9.2),(29.3,9.2),(23.2,13.6),(29.3,13.6))): obj(z,'s1_rosepot%d'%(i%2),x,y,pad=-.06)
    light(z,26.8,11.0,3.2,.30,ROSE);mat_(z,'s1_petals',26.0,16.4,4.2,3,raw=1,color=0xa49a9a)
    for x,y,r,a in((38.4,28.4,5.0,.13),(12.0,46.6,5.0,.13),(40.6,47.0,5.0,.12),(20.0,20.4,4.4,.14)): light(z,x,y,r,a,NIGHT)
    z.d['clue']='wood';z.edge(4.4,.40);z.d['dark']=0x0b090b;return z
def s2():
    """봉합 정원: 자갈길이 둥근 뜰을 한 바퀴 돈다. 얼굴 없는 정원사들이 장미를 한 송이씩 오므려 웃는 입으로 꿰매고 지나간다"""
    z=Z('S01-2');K=keepof(z,[(32.5,47.5,5.4)]);S=Slots(z,K);cx,cy=32.5,47.5
    for y,h in((64.9,9),(73.7,9),(82.5,9),(88.4,3.2),(30.1,9),(21.3,9),(12.5,9),(5.6,5)): mat_(z,'s1_gravel',31.94,y,5,h)
    mat_(z,'s1_gravelring',cx,cy,28,28)
    for y,l in((74.6,.42),(18.6,.42)):
        z.put('s1_rosearch_n',31.94,y)
        for q in(-1,1): z.solid(31.94+q*1.65-.24,y-.34,31.94+q*1.65+.24,y+.34)
    T=[]
    for k,a in enumerate((24,58,122,156,204,238,302,336)): r=16.0;T.append((cx+r*math.cos(math.radians(a)),cy+r*math.sin(math.radians(a))))
    T+=[(27.4,67.6),(36.5,67.6),(27.4,26.4),(36.5,26.4)]
    for i,(x,y) in enumerate(T): obj(z,'s1_treerose%d'%(i%2),x,y,pad=-.10)
    G=((0,0,-1.6,0),(1,2,1.7,.2),(2,3,-.2,1.6),(3,1,1.6,.3),(5,2,.3,-1.7),(6,0,-1.7,.2),(8,1,-.3,-1.8))   # (나무, 자세, 나무에서 떨어진 자리)
    for t,p,dx,dy in((0,0,-1.55,.10),(2,2,1.60,.10),(3,1,.20,-1.65),(5,0,.10,1.60),(6,2,-1.60,.20),(8,1,1.70,.10),(11,0,.10,1.60)): x,y=T[t];obj(z,'s1_gardener%d_%s'%(p,face(-dx,-dy)),x+dx,y+dy,pad=-.08)
    for a,x,y in(('n',14.4,29.6),('n',14.4,33.0),('w',48.6,28.6),('w',52.0,28.6),('w',13.4,63.6),('w',16.8,63.6),('n',49.8,63.2),('n',49.8,66.6)): obj(z,'s1_rosebed_'+a,x,y,pad=-.04)
    for k,x,y in((0,18.4,27.4),(0,45.6,25.8),(0,20.0,67.0),(0,45.6,66.6),(1,10.0,37.4),(1,55.0,36.8),(1,10.0,58.0),(1,55.0,58.4),(1,25.0,76.4 if 0 else 71.2),(1,39.0,71.2)): obj(z,'s1_hedgeball%d'%k,x,y,pad=-.08)
    for p,s in(((25,19),'n'),((40,19),'n'),((3,45.0),'w'),((3,50.0),'w')): wall_(S,z,'trellis',p,s,maxd=3.2)
    for q in(45,135,225,315): x,y=cx+13.9*math.cos(math.radians(q)),cy+13.9*math.sin(math.radians(q));obj(z,'s1_gardenlamp',x,y,pad=-.02);light(z,x+.1,y+.2,3.4,.36,WARM)
    for x,y in((28.9,80.6),(35.0,13.0)): obj(z,'s1_gardenlamp',x,y,pad=-.02);light(z,x+.1,y+.2,3.2,.36,WARM)
    obj(z,'s1_ironbench_w',17.2,47.4,pad=-.06);obj(z,'s1_ironbench_e',47.9,47.6,pad=-.06);obj(z,'s1_spoolcart',38.9,64.6,pad=-.08);obj(z,'s1_watercan',24.6,65.0,pad=-.10);obj(z,'s1_spoolcart',20.6,31.4,pad=-.08);obj(z,'s1_watercan',47.0,56.4,pad=-.10)
    for x,y,t in((26.2,64.4,0),(41.0,63.0,0),(20.0,38.6,1),(47.4,40.0,1),(24.2,30.8,0)): mat_(z,'s1_petals',x,y,*((3,4.2) if t else (4.2,3)),raw=1,color=0xa49a9a,**({'turn':1} if t else {}))
    for x,y,t in((14.6,31.3,0),(50.3,28.6,1),(15.1,63.6,1),(49.8,64.9,0)): mat_(z,'s1_threadseam',x,y,*((1.5,8.4) if t else (8.4,1.5)),**({'turn':1} if t else {}))
    for x,y in((12.0,47.0),(53.6,47.6)): light(z,x,y,7.0,.10,NIGHT)
    z.d['clue']='stone';z.edge(4.8,.44);z.d['dark']=0x07090b;return z
def s4():
    """식탁 밑: 거인의 구두들이 가지런하고, 그 틈마다 우는·화난·지친 얼굴이 쓰레기처럼 밀려 들어갔다. 끝에는 떨리는 두 손이 얹힌 무릎 하나"""
    z=Z('S01-4');C,R,L,at,en,ex,way=rooms(z);K=keepof(z,(),1.2);S=Slots(z,K);H=Slots(z);xy=lambda i:(R[i]['x'],R[i]['y'])
    # 끝: 여자의 무릎
    x,y=xy(ex);obj(z,'s1_lap_n',x+1.35,y+1.42,pad=-.04);obj(z,'s1_face_cry_n',x+1.5,y+3.48,pad=-.06);light(z,x+1.6,y+2.9,3.0,.46,WARM)
    for i in(8,27,16,31): x,y=xy(i);obj(z,'s1_tableleg',x+1.15,y+1.15,pad=-.04);mat_(z,'s1_dustring',x+1.5,y+1.5,3.0 if 0 else 4.2,4.2)
    # 식탁보 틈으로 새는 등불
    n=0
    for i in(28,22,7,2,5,19,25,33):
        x,y=xy(i);w=(x+3,y-1) in C;p=S.wall('s1_hemgap',(x,y+3),'w',maxd=3,room=(x,y,6,6)) if w else S.wall('s1_hemgap',(x+1.5,y),'n',maxd=3,room=(x,y,6,6))
        if not p: continue
        n+=1;light(z,p[0]+(.9 if w else 0),p[1]+(0 if w else .9),2.8,.38,WARM);mat_(z,'s1_hemlight',p[0]+(1.7 if w else 0),p[1]+(0 if w else 1.7),*((3.4,5.4) if w else (5.4,3.4)),**({'turn':1} if w else {}))
    assert n>=6,n
    # 가지런한 구두와 그 사이의 얼굴. (방, 구두 둘, 얼굴)
    for i,a,b,c in((0,2,None,'numb'),(1,0,1,'cry'),(3,3,1,'rage'),(6,4,2,'numb'),(11,1,0,'cry'),(15,2,None,None),(17,0,3,'rage'),(24,4,1,None),(30,None,1,None),(13,2,None,'cry'),(21,0,None,'rage'),(23,3,None,'numb'),(14,4,None,'numb'),(33,None,0,None),(7,None,4,None)):
        x,y=xy(i);N=(x+3,y-1) not in C;s='n' if N else 'w'
        for k,q in((a,1.0),(b,2.9 if a is not None else 3.7)):
            if k is not None: S.wall('s1_bigshoe%d'%k,(x+q,y) if N else (x,y+q),s,maxd=3.2,room=(x,y,6,6))
        if c: q=2.7 if b is None else 4.6;obj(z,'s1_face_%s_%s'%(c,s),*((x+q,y+1.45) if N else (x+1.45,y+q)),pad=-.06)
    for i,k,dx,dy in((22,0,4.6,1.35),(2,1,4.6,1.35),(5,2,4.6,1.5),(19,0,4.6,1.35),(25,1,4.6,1.35),(12,1,4.95,4.95),(26,0,4.95,4.95),(34,0,4.95,4.95),(10,1,1.05,4.9),(20,1,1.05,4.95),(18,1,1.05,1.2)): x,y=xy(i);obj(z,'s1_faceheap%d_n'%k,x+dx,y+dy,pad=-.06)
    for a,i,dx,dy in(('fork',4,2.6,1.05),('face_numb_n',24,.9,4.8),('fallcup',9,.3,.3),('fallcup',29,1.05,1.1),('fallcup',25,.3,2.4),('watch',32,.95,1.1)): x,y=xy(i);obj(z,'s1_'+a,x+dx,y+dy,pad=-.08)
    x,y=xy(29);mat_(z,'s1_teapool',x+2.4,y+2.4,4.6,3.6,raw=1,color=0x9a8e84);x,y=xy(25);mat_(z,'s1_teapool',x+2.6,y+4.2,4.2,3.3,raw=1,color=0x9a8e84)
    x,y=xy(32);light(z,x+1.3,y+1.5,2.4,.36,BONE)
    for i in(14,17,4,29,34): x,y=xy(i);light(z,x+3,y+3,3.0,.16,NIGHT)
    z.d['clue']='wood';z.edge(2.2,.40);z.d['dark']=0x0a0606;return z
def s5():
    """안주인의 방: 조각보 앞치마를 입은 마네킹 몸들이 둘러서고 벽에는 재봉틀·실 서랍장·큰 가위. 계단 곁에는 봉제함, 식탁 끝에는 넘어진 의자와 열린 현관문"""
    z=Z('S01-5');K=keepof(z,[(17.25,17.25,4.2),(56.25,56.25,1.7),(43.5,40.5,1.5),(34.5,30.75,1.5),(7.5,9.5,1.0)]);S=Slots(z,K);H=Slots(z);cx=cy=17.25
    mat_(z,'s1_quilt',cx,cy,15,15,raw=1,color=0xd0c6c2)
    p=wall_(S,z,'sewtable',(16.0,3),'n');light(z,p[0],p[1]+1.0,3.0,.44,WARM);wall_(H,z,'shears',(19.6,3),'n',hang=.0);wall_(S,z,'spoolcab',(3,15.6),'w');wall_(H,z,'apronrail',(3,19.0),'w',hang=.0);light(z,5.0,19.0,2.8,.28,ROSE);wall_(H,z,'pattern',(12.6,4),'n',hang=.0);wall_(H,z,'pattern',(4,12.6),'w',hang=.0);wall_(H,z,'apronrail',(22.6,4),'n',hang=.0,maxd=3)
    for k,x,y in((0,9.0,11.6),(2,25.4,8.8),(1,8.0,24.6),(0,25.6,25.4),(2,14.0,28.2),(1,28.8,18.8),(2,6.4,20.8 if 0 else 21.6)): obj(z,'s1_dressform%d'%k,x,y,pad=-.06)
    obj(z,'s1_ironboard_w',27.6,13.4,pad=-.04);obj(z,'s1_apronheap',23.0,27.6,pad=-.10);obj(z,'s1_apronheap',10.4,7.6,pad=-.10)
    for x,y in((21.9,6.0),(6.2,25.1),(28.2,23.2),(50.2,53.4)): obj(z,'s1_wiltvase',x,y,pad=-.06)
    # 계단 옆 봉제함
    obj(z,'s1_sewbox',37.0,32.0,pad=-.06);light(z,36.9,32.3,2.8,.26,BONE);obj(z,'s1_apronheap',46.0,43.4 if 0 else 42.8,pad=-.10)
    # 식탁 끝
    obj(z,'s1_tableend_n',53.2,49.4,pad=-.04);obj(z,'s01_host',51.0,49.4,pad=-.06);obj(z,'s1_fallwing',57.8,50.4,pad=-.08);light(z,52.6,49.2,3.0,.40,WARM)
    p=wall_(S,z,'frontdoor',(48,53.2),'w',maxd=2.4);light(z,p[0]+1.5,p[1],2.8,.42,BONE);mat_(z,'s1_petals',55.4,53.6,4.2,3,raw=1,color=0xa49a9a);mat_(z,'s1_petals',21.6,24.4,4.2,3,raw=1,color=0xa49a9a)
    for x,y in((cx,cy),(41.4,40.0),(33.0,31.6)): light(z,x,y,3.6,.18,RED if x<20 else NIGHT)
    light(z,25.6,24.8,3.0,.22,ROSE)
    z.d['clue']='wood';z.edge(3.2,.42);z.d['dark']=0x0a0507;return z
def p1():
    """코어 곁의 열린 문: 빛이 드는 출구 앞에 주인 잃은 신발들이 문을 향해 놓였는데, 사람들은 아직 기둥과 벽에 기대 웅크린 채 입을 막고 있다. 간수의 의자는 비었다"""
    z=Z('P-1');K=keepof(z,[(4.5,12.5,1.0)]);S=Slots(z,K);H=Slots(z)
    for x,y in((14,9),(26,9),(14,15),(26,15)): z.block('s1_ribside','s1_ribtop',x,y)
    p=wall_(H,z,'opendoor',(6.8,3),'n');mat_(z,'s1_doorlight',p[0],p[1]+4.3,6.4,9);light(z,p[0],p[1]+1.4,4.6,.50,MIST)
    for i,(x,y) in enumerate(((4.55,9.3),(9.1,9.3),(4.55,10.9),(9.1,10.9),(9.1,7.7),(10.9,9.9))): obj(z,'s1_shoerow%d_s'%(i%3),x,y,pad=-.08)
    obj(z,'s1_guardchair_n',11.3,4.7,pad=-.06);light(z,11.3,5.2,2.2,.40,BONE)
    # 웅크린 사람들: 벽과 기둥에 등을 대고
    for k,d,x,y in((0,'n',15.5,12.85),(3,'n',27.5,12.85),(1,'n',26.7,18.85),(2,'n',28.6,18.85),(4,'w',17.75,16.4),(0,'w',29.75,10.4),(2,'w',3.75,17.4),(3,'w',3.75,19.9),(4,'n',35.6,4.0),(1,'n',34.0,4.0)): obj(z,'s1_crouch%d_%s'%(k,d),x,y,pad=-.06)
    # 여진이 남은 코어
    mat_(z,'s1_ripple',21.4,8.4,12,12);obj(z,'s1_corecradle',21.4,8.0,pad=-.06);light(z,21.4,8.7,4.4,.42,CORE)
    wall_(S,z,'corepipe',(19.6,3),'n');wall_(S,z,'corepipe',(24.0,3),'n');wall_(S,z,'rootrib',(29.4,3),'n');S.wall('s1_rootrib',(3,14.2),'w',maxd=4)
    for x,y,t in((29.4,6.6,0),(23.0,21.0,1)): mat_(z,'s1_rootspread',x,y,*((8,9) if t else (9,8)),**({'turn':1} if t else {}))
    obj(z,'s1_blankets',32.6,20.4,pad=-.06);obj(z,'s1_blankets',12.2,21.6,pad=-.06);light(z,32.0,20.0,3.0,.24,WARM);light(z,27.4,13.6,3.0,.16,NIGHT);light(z,5.0,18.6,3.0,.18,NIGHT)
    # 꿈꾸던 이의 잠자리
    p=wall_(S,z,'ironcot',(52.4,13),'n');q=wall_(S,z,'nightstand',(50.4,13),'n');light(z,q[0]+.2,q[1]+.7,3.0,.44,WARM);wall_(S,z,'rootrib',(54.6 if 0 else 46.0,13),'n',maxd=3)
    for x,y in((41.5,19.4),(48.0,19.6)): light(z,x,y,3.0,.16,NIGHT)
    z.d['clue']='steel';z.edge(2.8,.42);z.d['dark']=0x07090c;return z
def p2():
    """가장 굵은 뿌리: 여섯 빛깔 악몽 주머니에서 흘러나온 여섯 갈래 핏줄이 한가운데 좁은 문 하나로 모인다. 북쪽에는 칼이 박혔던 가장 굵은 줄기가 누웠다"""
    z=Z('P-2');K=keepof(z,[(30.5,30.5,6.4),(16.5,8.5,1.0)]);S=Slots(z,K);cx=cy=30.5
    mat_(z,'s1_sixroads',cx,cy,42,42,raw=1,color=0xd8d2d0);mat_(z,'s1_floordoor',cx,cy,4.6,5.4)
    for tab,ox,oy in(('s1_greatroot',20.2,11.6),('s1_greatrootb',41.4,11.6)):
        for n,ax,ay in TAB(tab): obj(z,n,ox+ax,oy+ay,pad=-.04)
    for k in range(6):
        a=math.radians(-60+60*k);r=19.4 if k in(1,2,3,4) else 16.6;x,y=cx+r*math.cos(a),cy+r*math.sin(a);obj(z,'s1_nightsac%d'%k,x,y,pad=-.06);light(z,x,y+.5,3.6,.42,SIX[k])
    for x,y,t in((27.6,12.2,1),(33.6,12.4,1),(12.0,39.0,0),(48.4,40.6,0)): mat_(z,'s1_rootspread',x,y,*((8,9) if t else (9,8)),**({'turn':1} if t else {}))
    for k,x,y in((1,46.6,20.6),(0,47.4,38.8),(1,30.8,51.2),(0,14.2,40.0),(1,13.6,21.8),(0,35.8,53.0 if 0 else 47.6),(0,25.4,46.4),(1,52.4,34.6)): obj(z,'s1_shade%d_%s'%(k,face(cx-x,cy-y)),x,y,pad=-.06)
    for p,s in(((3,26.6),'w'),((3,34.6),'w'),((38.0,4),'n')): wall_(S,z,'shade2',p,s,maxd=3.4)
    p=wall_(S,z,'rootwound',(3,30.4),'w');light(z,p[0]+1.0,p[1],3.0,.36,BONE)
    for k,x,y in((0,8.6,17.6),(1,51.6,17.2),(0,9.4,45.6),(1,18.6,52.6),(0,40.6,53.6),(1,51.4,45.4 if 0 else 41.0)): obj(z,'s1_rootknot%d'%k,x,y,pad=-.10)
    obj(z,'s1_flash_o',59.6,58.2,pad=-.10);mat_(z,'s1_beamb',55.9,58.2,6.6,3.8);light(z,57.0,58.3,3.0,.34,MIST)
    for x,y in((cx,cy),(cx,8.6),(46.0,46.0)): light(z,x,y,4.6,.16 if x>30.6 or y<10 else .22,NIGHT)
    z.d['clue']='stone';z.edge(4.4,.46);z.d['dark']=0x050408;return z
def p3():
    """바닥 아래 복도: 손전등이 닿은 만큼만 길이 있다. 빛이 닿지 않은 방은 바닥이 꺼졌고, 등 뒤에서 젖은 발소리가 따라온다. 홀로 선 문은 어디로도 이어지지 않는다"""
    z=Z('P-3');C,R,L,at,en,ex,way=rooms(z);K=keepof(z,(),1.2);S=Slots(z,K);xy=lambda i:(R[i]['x'],R[i]['y'])
    # 떨어진 손전등과 그 빛이 만든 길
    for i,d,dx,dy in((30,'e',4.4,2.0),(32,'n',1.4,4.6 if 0 else 1.9),(19,'o',1.5,4.3),(6,'e',4.5,1.7),(2,'e',4.4,1.5),(8,'s',1.6,4.6)):
        x,y=xy(i);x+=dx;y+=dy;obj(z,'s1_flash_'+d,x,y,pad=-.10);v={'e':(3.7,0),'o':(-3.7,0),'s':(0,3.7),'n':(0,-3.7)}[d];h=d in'eo';mat_(z,'s1_beam'+('' if d in'es' else 'b'),x+v[0],y+v[1],*((6.6,3.8) if h else (3.8,6.6)),**({} if h else {'turn':1}));light(z,x+v[0]*.55,y+v[1]*.55,3.0,.36,MIST)
    # 아직 나타나지 않은 바닥
    for i,(q,a) in enumerate(((5,'tendril0'),(16,'brokenslab0'),(20,'tendril1'),(22,'brokenslab1'),(28,'tendril0'),(35,'brokenslab0'),(10,'tendril1'),(23,'brokenslab1'),(13,'tendril0'))):
        x,y=xy(q);x+=3.4;y+=2.5;mat_(z,'s1_void',x,y,4.6,4.6);obj(z,'s1_'+a,x-next((d for d in(0,.3,.6,.9,1.2,1.5) if cover(walls(z),'s1_'+a,x-d,y)<=.25),1.5),y,pad=.06)
    # 뒤따르는 발자국과 형상: 온 길 쪽에서 가는 쪽으로
    m=0
    for a,b in zip(way[1:-1],way[2:]):
        (x0,y0),(x1,y1)=xy(a),xy(b);h=x0!=x1
        if m<9 and (way.index(a)%2==0 or m<2): f=(x1<x0) if h else (y1<y0);mat_(z,'s1_pursue'+('b' if f else ''),(x0+x1)/2+3.2,(y0+y1)/2+3.4,*((7,2.2) if h else (2.2,7)),**({} if h else {'turn':1}));m+=1
    assert m>=6,m
    for i,k,dx,dy in((25,0,4.6,4.6),(18,1,1.4,4.6),(8,2,1.35,1.7),(3,0,1.4,1.5),(26,2,4.5,1.5),(12,1,4.5,4.4)):
        x,y=xy(i);j=way.index(i);nx,ny=xy(way[j+1]);obj(z,'s1_chaser%d_%s'%(k,face(nx-x,ny-y)),x+dx,y+dy,pad=-.06)
    # 홀로 선 문과 메워진 문
    for i,k,a,dx,dy in((4,1,'n',4.4,4.6 if 0 else 1.6),(17,0,'n',4.3,1.7),(21,2,'n',1.5,1.6),(29,0,'n',1.6,4.6),(0,2,'w',4.6,3.0),(24,1,'w',1.5,2.6 if 0 else 4.6)): x,y=xy(i);obj(z,'s1_lonedoor%d_%s'%(k,a),x+dx,y+dy,pad=-.02)
    for i in(1,31,15,9,11,34): x,y=xy(i);p=S.wall('s1_blankdoor',(x+3,y),'n',maxd=3.4,room=(x,y,6,6)) if (x+3,y-1) not in C else S.wall('s1_blankdoor',(x,y+3),'w',maxd=3.4,room=(x,y,6,6)) if (x-1,y+3) not in C else None
    for i,a,dx,dy in((14,'tendril1',4.7,1.5),(27,'tendril0',1.5,1.5),(33,'brokenslab1',1.5,1.5)  ): x,y=xy(i);obj(z,'s1_'+a,x+dx,y+dy,pad=-.10)
    for i in(17,4,12): x,y=xy(i);light(z,x+3,y+3.2,3.0,.20,NIGHT)
    x,y=xy(ex);light(z,x+3.2,y+3.2,3.4,.30,CORE)
    z.d['clue']='stone';z.edge(2.4,.48);z.d['dark']=0x04050a;return z
def p4():
    """여섯 물건의 계단: 아래에는 헝겊 인형 하나, 층계참에는 그림만 다르고 마지막 문장이 같은 여섯 장과 덧칠한 먹, 꼭대기 단 위에 여섯 물건이 나란하다"""
    z=Z('P-4');K=keepof(z,[(49.5,4.5,1.0),(35,28,1.4)]);S=Slots(z,K);H=Slots(z)
    ox,oy=55.72,4.28;T=TAB('s1_sixstep')
    for k,(n,ax,ay) in enumerate(T): obj(z,n,ox+ax,oy+ay,pad=-.02);light(z,ox-4.0+1.6*k,oy+.35,1.9,.40,SIX[k])
    # 층계참: 여섯 장, 덧칠한 벽보
    p=wall_(H,z,'sixsheets',(31.6,21),'n',hang=.0);light(z,p[0],p[1]+1.6,3.4,.44,BONE);p=wall_(H,z,'obeywall',(38.2,21),'n',hang=.0);light(z,p[0],p[1]+1.5,2.8,.32,RED);mat_(z,'s1_blackpaint',38.4,24.2,4.2,3);obj(z,'s1_paintpot0',40.6,22.6,pad=-.06);obj(z,'s1_paintpot1',36.0,23.6 if 0 else 23.3,pad=-.08);obj(z,'s1_paintpot0',29.0,22.5,pad=-.06);mat_(z,'s1_blackpaint',29.4,23.8,3.4,2.4)
    wall_(S,z,'landingbench',(25,22.9),'w',maxd=3) if 0 else obj(z,'s1_landingbench_n',42.6,30.8,pad=-.06);obj(z,'s1_stairlamp',43.6,22.6,pad=-.04);light(z,43.4,23.0,3.0,.40,WARM);obj(z,'s1_stairlamp',9.4,26.4,pad=-.04);light(z,9.6,26.8,3.0,.36,WARM)
    # 계단 아래: 헝겊 인형 하나
    obj(z,'s1_ragdoll',14.4,42.6,pad=-.06);light(z,14.4,42.9,2.6,.46,BONE);obj(z,'s1_landingbench_n',5.4,40.3,pad=-.06)
    # 닳은 돌결(심사 권고: 가장 밋밋하던 바닥)
    for x,y,w,h,f in((9.4,46.4,10.0,7.0,0),(33.4,29.6,11.4,8.0,0),(41.2,25.0,6.4,4.5,1),(57.6,9.8,9.0,6.3,1),(17.4,41.6,5.6,3.9,1),(51.6,12.6,5.2,3.6,0)): mat_(z,'xc_treadwear',x,y,w,h,raw=1,a=.62,**({'flip':1} if f else {}))
    # 복도 어귀마다 난간 기둥
    for x,y in((8.75,38.6),(15.05,39.0),(24.5,25.75),(45.4,25.75),(53.8,15.4)): obj(z,'s1_newel',x,y,pad=-.02)
    for x,y,a in((8.5,34.6,'w'),(20.0,25.6,'n'),(48.4,25.6,'n'),(53.5,18.8,'w')): obj(z,'s1_handrail_'+a,x,y,pad=.0)
    light(z,56.8,18.6,3.2,.18,NIGHT);light(z,12.0,33.4,3.2,.18,NIGHT)
    z.d['clue']='wood';z.edge(3.0,.42);z.d['dark']=0x07060a;return z
TONE={'S01-1':(83,(1.02,.99,.95),(255,250,238)),'S01-2':(82,(.92,1.08,.84),(214,240,204)),'S01-4':(68,(1.08,.98,.88),(236,216,194)),'S01-5':(78,(1.10,.95,.95),(248,216,208)),'P-1':(74,(.95,1.0,1.07),(214,224,238)),'P-2':(66,(1.06,.96,.98),(232,212,214)),'P-3':(82,(.93,.99,1.10),(222,232,255)),'P-4':(72,(1.0,1.02,1.0),(226,226,226))}
EXTRA={}
FIX={'S01-1':('housewall','settee','parlortable','wingchair','chinacab','g_roselamp','spoon'),'S01-2':('rosearch','treerose','rosebed','gardenlamp','gardener','ironbench'),'S01-4':('lap','tableleg'),'S01-5':('tableend','host','sewbox','frontdoor'),'P-1':('corecradle','guardchair','shoerow','opendoor'),'P-2':('greatroot','nightsac'),'P-3':('void','tendril','brokenslab','flash'),'P-4':('sixstep','newel','handrail')}
def zones(tab):
    global TAB;TAB=tab
    import setkit as K
    for k,(L,h,w) in TONE.items(): LOOK['sz115-'+k]=K.tint(NAME[k],L,h,w)
    LOOK['sz115-S01-1']+=({'check':4},)   # 두 색 체스판 타일: 네 칸씩, 같은 색끼리 고르다
    return [(lambda z:relax(z,keepof(z,EXTRA.get(k,())),FIX[k],tie=.10,bur=.02))(f()) for k,f in(('S01-1',s1),('S01-2',s2),('S01-4',s4),('S01-5',s5),('P-1',p1),('P-2',p2),('P-3',p3),('P-4',p4))]
