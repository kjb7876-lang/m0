# 4부 일곱 지역 배치. 서사: 두 아이의 꿈이 억지로 이어진 방 → 젖은 풀밭과 무너진 고성, 두 세계의 경계 → 숲길을 막은 고블린의 천막과 장미 인장 → 폭풍 속 성벽과 여섯으로 갈라진 기사
#  → 잠들지 못하는 갯마을 → 한약과 불면귀의 약초 마을 → 벽시계가 멎은 예배당
import sys,math
from z_p5 import *
MO,CR,LN,FI,RS=0xb9c9ff,0x9fd0ff,0xffc987,0xff9d52,0xd98a86
FT=dict(pools=0,yard=0,road=0,mood='memory',air={'fog':{'k':0},'motes':False})
class Field(Auto):
    """바위 언덕 지형(R204): 언덕 기슭이 바닥 쪽으로 물결치므로 물건은 바닥 가장자리에서 .75칸 안쪽에만 세운다"""
    IN=3
    def __init__(s,*a,**k):super().__init__(*a,**k);n=2*s.IN+1;s.core=cv2.erode(cv2.copyMakeBorder(s.free,1,1,1,1,cv2.BORDER_CONSTANT,value=0),np.ones((n,n),np.uint8))[1:-1,1:-1]
    def okbox(s,b,far=0):
        return super().okbox(b,far) and bool(s.core[int(math.floor(b[1]*Q)):int(math.ceil(b[3]*Q)),int(math.floor(b[0]*Q)):int(math.ceil(b[2]*Q))].all())
    def item(s,w,art,u,v=None,**k):
        if v is None:v=1.0-min([b[1] for b in footof(art)] or [0])
        return super().item(w,art,u,v,**k)
    def things(s):
        """온 땅을 덮는 그림은 볼거리로 세지 않는다"""
        d=s.z.d['decal'];s.z.d['decal']=[q for q in d if '/p4-g-' not in q[0]];o=super().things();s.z.d['decal']=d;return o
class Sq(Wide):
    """쉼터: 지역 검사와 같은 자(한 변 2.4칸 네모 몸)로 길을 잰다"""
    def _lab(s,f):
        e=cv2.erode(cv2.copyMakeBorder(f,1,1,1,1,cv2.BORDER_CONSTANT,value=0),np.ones((10,10),np.uint8))[1:-1,1:-1][::2,::2];n,l=cv2.connectedComponents(e,connectivity=4);o=[]   # 검사와 같은 반 칸 격자
        for x,y in s.pts:
            i,j=int(y*2),int(x*2);w=l[max(0,i-3):i+4,max(0,j-3):j+4];v=w[w>0];o.append(int(np.bincount(v).argmax()) if len(v) else 0)
        return o
VILLAGE=json.load(open('/tmp/w/geo/village.json'))
def village(s):
    """사용자가 승인한 마을(R730·R810: 기와집·등롱·석등·금줄·배)이 이미 선 자리는 비운다"""
    for k,x,y in VILLAGE[s.id]:s.keep.append((x,y,{'boat':2.2,'rack':1.9,'herbrack':1.9,'tree':1.7}.get(k,1.3)))
def ground(s,f,a=.78,**o): s.z.d['rock']=s.z.look+'2';s.z.decal(A+f+'.webp',0,0,s.W,s.H,z=0,a=a,grid=9,**o)
def road(s,f,root,targets,w=2.6,a=.86,wig=.45,near=2.6,n=5,also=None,fade=0):
    """길: 칸 길을 되짚어 root 로 모이는 띠. also = 같은 자리에 얹는 다른 띠"""
    n0=len(s.z.d['line']);s.tree(root,targets,0,w,a,wig=wig,near=near,n=n);L=list(s.z.d['line'])[n0:];del s.z.d['line'][n0:]
    for l in L:
        P=np.array(l[3]).reshape(-1,2).tolist()
        if len(P)>3:s.z.flow(A+f+'.webp',0xffffff,w,a,P,speed=0,n=1,solid=1,fade=fade)
    return L
def ring(s,x,y,r=2.0): emb(s,'p4-ring',x,y,r);s.z.decal(A+'p4-ring-glow.webp',x-r,y-r,x+r,y+r,z=4,a=.55,glow=1,color=MO)
def puddles(s,L):
    for f,x,y,r in L:
        if s.cell[int(y),int(x)]:s.z.decal(A+f'p4-puddle-{f}.webp',x-r,y-r,x+r,y+r,z=2,a=.92)
def dim(s,names,f):
    """지역 빛보다 희게 뜨는 돌만 한 단 어둡게"""
    P=s.z.d['props']
    for i,p in enumerate(P):
        if p[0] in names:P[i]=[*p[:3],{**(p[3] if len(p)>3 else {}),'f':f}]
    return s
def halfs(s,I,G,box,n_,limit=5.6,sep=5):half(s,I,G,box,n_,limit,sep)
# ── 중립 지역의 재각성: 젖은 풀밭, 무너져 내린 고성, 두 세계의 경계선 ─────────────────────────
SEAM=[(49,1.4),(50.4,7),(48.4,14),(46.2,20),(47.6,27),(45.6,33),(46.6,38.6)],[(45.4,46.4),(46.8,52),(44.4,58),(45.6,64),(43.8,70),(46.4,76),(44.6,83),(43.0,89),(44.2,96.6)]
def last304():
    s=Field('last304','p4n',41,most={'l_wall':8,'l_tower':3,'l_col':9,'f_ruin':3,'l_mark':6,'l_sign':5,'l_birch':14,'l_birchb':20,'l_spruce':20,'l_spruceb':18,'l_cart':3,'l_shrine':4,'l_fence':8,'l_grass':64,'l_rock':18,'l_lamp':10,'l_sotdae':7,'k_dol':5,'k_lant':7,'k_jang':4,'b_stair':2},cap=0x59604a,**FT,hue=[0.92,1.06,0.72],tone={'floor':[1.2,1.2,1.2],'wall':[1.2,1.2,1.2],'cap':[1,1,1]});z=s.z
    ground(s,'p4-g-grass')
    road(s,'p4-road-mud',s.gate(),[(88.5,58.5),(66.5,87.5),(30.5,93.5),(78.5,12.5),(13.5,80.5)],w=2.7)
    for P in SEAM:
        z.flow(A+'p4-seam.webp',0xffffff,2.6,1,P,speed=0,n=10,solid=1);z.flow(A+'p4-seam-glow.webp',0xcfe0ff,2.6,.62,P,speed=.02,n=10)
    # 갈림길마다 칼이 울린 자리
    for x,y in((74.5,53.5),(58.6,64.4),(36.6,72.4),(23.6,51.6),(84.6,30.4),(62.6,12.6)):
        if s.cell[int(y),int(x)]:ring(s,x,y,1.9)
    for x,y in((71.8,50.6),(56.2,67.0),(34.0,75.0),(86.6,27.6),(20.6,55.6)):s.near(x,y,[('l_sign',0,0)],3)
    puddles(s,(('a',90.4,56.8,1.9),('b',83.6,53.0,1.6),('c',68.4,58.4,1.7),('a',60.6,82.6,2.0),('b',33.4,79.4,1.8),('c',15.4,62.6,1.7),('a',88.0,40.4,1.7),('c',72.6,17.6,1.8),('b',56.6,26.0,1.8),('a',28.6,64.2,1.7),('b',14.6,40.6,1.6)))
    # 들판 건너 무너져 내린 고성: 서쪽
    RU=[[('l_tower',0,0),('l_wall',2.95,-.55),('l_col',2.6,2.3),('l_rock',.2,2.3),('l_grass',-1.4,1.9)],[('l_wall',0,0),('l_col',3.0,.1),('l_rock',.4,1.5),('l_grass',2.2,1.5)],[('f_ruin',0,0),('l_wall',2.75,-.1),('l_rock',1.2,1.4)]]
    for i,x,y in((0,11.6,49.6),(0,25.0,74.0),(0,34.6,9.6),(1,10.0,29.0),(1,25.0,88.0),(2,24.6,8.6),(2,13.0,71.0),(1,33.0,24.6)):s.near(x,y,RU[i],5) or s.near(x,y,RU[i][:2],5) or s.near(x,y,RU[i][:1],5)
    # 이쪽 땅: 장승과 돌탑이 선 어귀
    for x,y in((80.4,51.6),(68.0,9.4),(84.0,24.0)):s.near(x,y,[('k_jang',0,0),('k_dol',2.1,.5),('l_grass',1.0,1.5)],5) or s.near(x,y,[('k_dol',0,0),('l_grass',1.0,1.2)],5)
    for x,y in SEAM[0][1::2]+SEAM[1][1::2]:s.near(x-1.2,y,[('l_mark',0,0),glow_pt(1.8,.34,CR)],2.2)
    sp=[('l_spruce',0,0),('l_spruceb',1.2,.5),('l_grass',.4,1.3)];bi=[('l_birch',0,0),('l_birchb',1.5,-.5),('l_grass',.9,.8)];b2=[('l_birchb',0,0,{'flip':True}),('l_grass',.9,.6)];rk=[('l_rock',0,0),('l_grass',1.0,.5)];gr=[('l_grass',0,0),('l_grass',.9,.7)]
    WI=[[('l_col',0,0),('l_grass',1.5,.6)],sp,[('l_shrine',0,0),('l_grass',.8,.6),glow_pt(1.8,.34,LN)],[('l_cart',0,0),('l_grass',1.3,.8)],bi,[('l_fence',0,0),('l_grass',.6,.9)]]
    KI=[[('l_sotdae',0,0),('l_grass',.8,.6)],[('k_dol',0,0),('l_grass',1.2,.8)],[('k_lant',0,0),('l_grass',.9,.6),glow_pt(2.0,.36,LN)],sp,bi,rk]
    WG=[sp,b2,[('l_col',0,0)],[('l_lamp',0,0),glow_pt(1.9,.36,LN)],rk,gr];KG=[sp,b2,rk,[('k_lant',0,0),glow_pt(1.9,.36,LN)],gr,[('l_sotdae',0,0)]]
    for x,y in((51.6,13.0),(52.0,16.4)):s.near(x,y,bi,2.4)   # 경계 동쪽 북단
    halfs(s,WI,WG,(0,0,42,s.H-2),26,5.4,5);halfs(s,KI,KG,(52,0,s.W-2,s.H-2),30,5.4,5);s.sights([],[sp,b2,rk,gr],5.8);return dim(s,('l_col','l_rock','l_wall','l_tower','l_mark'),'saturate(.9) brightness(.8)')
# ── 고블린 두목과 장미 인장: 숲길을 막은 천막, 터전을 잃은 잠자리, 숲에 홀로 선 문들 ─────────────
def last305():
    s=Field('last305','p4o',42,most={'o_tent':9,'o_totem':6,'o_fire':8,'o_drum':3,'o_loot':4,'o_pal':14,'o_cage':3,'o_bed':9,'o_banner':7,'o_seat':1,'o_door':3,'o_kdoor':3,'o_arch':2,'o_briar':24,'o_log':10,'o_stump':14,'o_pipe':2,'l_spruce':22,'l_spruceb':18,'l_grass':34,'l_rock':10},cap=0x49503a,**FT,hue=[1.17,0.995,0.60],tone={'floor':[1.2,1.2,1.2],'wall':[1.2,1.2,1.2],'cap':[1,1,1]});z=s.z
    ground(s,'p4-g-forest')
    road(s,'p4-road-leaf',s.gate(),[(88.5,58.5),(63.5,94.5),(20.5,96.5),(88.5,10.5),(41.5,9.5)],w=2.7)
    emb(s,'p4-rose',16,12,3.9);z.decal(A+'p4-rose.webp',16-3.9,12-3.9,16+3.9,12+3.9,z=4,a=.16,glow=1,color=RS)
    s.near(10.4,8.8,[('o_seat',0,0)],3);s.near(8.2,13.0,[('o_banner',0,0)],2);s.near(14.6,6.9,[('o_banner',0,0)],2.4);s.near(23.4,8.0,[('o_briar',0,0),('o_briar',-.2,1.2)],2);s.near(8.4,18.0,[('o_briar',0,0),('o_briar',1.3,.2)],2)
    camp=lambda t:[('o_tent',0,0),('o_fire',2.3,1.5,{}),glow_at_(2.3,1.5,2.6,.46,FI),('o_log',.3,2.7),('o_stump',3.6,.5)]
    for x,y in((63.4,49.6),(37.6,49.4),(33.6,74.4),(64.6,5.4),(58.4,94.4),(36.4,29.4),(84.6,7.4)):s.near(x,y,camp(0),4) or s.near(x,y,[('o_tent',0,0),('o_fire',2.2,.9),glow_at_(2.2,.9,2.4,.44,FI)],4)
    for x,y in((71.4,57.6),(41.0,55.6),(24.4,83.8),(70.4,33.6),(47.6,8.6)):s.near(x,y,[('o_pal',0,0),('o_pal',2.35,0)],3.4) or s.near(x,y,[('o_pal',0,0)],3.4)
    s.near(17.6,88.6,[('o_pipe',0,0),glow_pt(2.0,.42,CR)],4);s.near(66.4,80.4,[('o_pipe',0,0),glow_pt(2.0,.42,CR)],4)
    for a,x,y in(('o_door',12.0,96.4),('o_kdoor',49.6,95.6),('o_door',93.0,44.6),('o_kdoor',89.6,6.4),('o_door',37.0,5.6),('o_kdoor',12.6,73.0)):s.near(x,y,[(a,0,0),glow_pt(2.2,.46,CR if a=='o_door' else 0xffd9a0)],3.6)
    s.near(18.0,42.6,[('o_arch',0,0)],3.4)
    fo=[('l_spruce',0,0),('l_spruceb',1.2,.5)];br=[('o_briar',0,0),('l_grass',1.0,.5)]
    I=[[('o_totem',0,0),('o_drum',1.2,.4)],[('o_loot',0,0),('o_stump',1.7,.5)],[('o_bed',0,0),('o_bed',1.6,.3)],[('o_cage',0,0),('o_stump',1.4,.6)],fo,br,[('o_totem',0,0)],[('o_banner',0,0),('o_log',1.6,.6)]]
    G=[fo,br,[('l_spruce',0,0)],[('o_stump',0,0),('l_grass',.8,.5)],[('l_rock',0,0),('l_grass',.9,.4)],[('o_bed',0,0)],[('l_spruceb',0,0),('o_briar',1.2,.3)]]
    halfs(s,I,G,(0,0,s.W-2,s.H-2),52,5.4,4.6);return s
def glow_at_(dx,dy,r,a,c): return lambda s,x,y:glow_at(s.z,x+dx+.2,y+dy+.2,r,a,c)
# ── 타락천사 기사: 폭풍 속 성벽 위. 벽 너머는 온통 검은 바다 ───────────────────────────────
def last301():
    s=Auto('last301','p4b',43,most={'b_ballista':7,'b_merlon':20,'b_lamp':18,'b_bell':3,'b_angel':4,'b_garg':7,'b_sword':9,'b_chain':5,'b_banner':10,'b_feather':18,'b_stock':8,'b_turret':3,'b_six':1,'b_stair':3,'l_rock':4},cap=0x4b515c,**FT,hue=[0.88,1.01,1.20],tone={'floor':[1.5,1.52,1.58],'wall':[1.5,1.52,1.6],'cap':[1.1,1.12,1.18]});z=s.z;M=12
    void=[(x,y) for y in range(-M,s.H-2+M) for x in range(-M,s.W-2+M) if not(0<=x<s.W and 0<=y<s.H and s.cell[y,x])]
    z.d['open']=[]
    for r in rects(void):z.decal(A.replace('decal/','storm/')+'p4-sea.webp',*r,z=0,a=1,grid=18,raw=1);z.d['open'].append([round(v,2) for v in r])
    x0,y0=min(x for x,_ in s.C),min(y for _,y in s.C);x1,y1=max(x for x,_ in s.C)+1,max(y for _,y in s.C)+1;z.d['apron']=[x0,y0,x1,y1,5,11.6,.06]
    emb(s,'p4-six',20,12,4.6,CR,.26);pick(s,15.6,8.2,[('b_six',0,0),glow_pt(3.2,.40,CR,0)],2.6)
    for x,y in((24.6,8.4),(13.0,17.6),(26.0,16.6)):s.near(x,y,[('b_feather',0,0)],2)
    for x,y in((46.6,34.0),(75.6,52.0),(12.6,90.0)):s.near(x,y,[('b_turret',0,0),glow_pt(2.4,.34,LN)],4)
    me=('merl',4.0,3,lambda p,h:[p('b_merlon',1.0),p('b_merlon',3.0)]);la=('lamp',1.2,2,lambda p,h:[p('b_lamp',.6)],lamp_post(2.2,.40,LN,.6,.9));ba=('ball',2.0,4,lambda p,h:[p('b_ballista',1.0)]);st=('stock',2.9,2,lambda p,h:[p('b_stock',.8),p('b_lamp',2.2)],lamp_post(2.1,.38,LN,2.2,.9))
    bn=('ban',4.4,2,lambda p,h:[p('b_banner',.5),p('b_merlon',2.1),p('b_banner',3.7)]);an=('ang',1.4,3,lambda p,h:[p('b_angel',.7)]);ga=('garg',2.6,2,lambda p,h:[p('b_garg',.6),p('b_sword',1.9)]);ch=('chain',1.6,2,lambda p,h:[p('b_chain',.8)]);be=('bell',1.4,3,lambda p,h:[p('b_bell',.7)]);sr=('stair',2.0,3,lambda p,h:[p('b_stair',1.0)])
    halls(s,[me,la,ba,st,bn,an,ga,ch,be,sr],[la,me,ga,bn],cov=.60,cap=6)
    rest(s,[[('b_sword',0,0),('b_feather',1.0,.5)],[('b_lamp',0,0),('b_stock',1.4,.2),glow_pt(2.1,.40,LN)],[('b_garg',0,0)],[('b_ballista',0,0)],[('b_feather',0,0)]],[[('b_lamp',0,0),glow_pt(2.1,.40,LN)],[('b_feather',0,0)],[('b_sword',0,0)]],n_=10)
    return s
# ── 잠들지 못하는 마을: 젖은 모래 해안과 갯마을 ─────────────────────────────────────────
def last302():
    s=Field('last302','p4j',44,any=1,most={'j_boat':2,'j_skiff':2,'j_net':6,'j_fish':6,'j_maru':6,'j_talis':12,'j_roof':6,'j_well':1,'j_anchor':3,'j_jars':6,'j_folk':20,'j_seot':5,'k_jang':4,'k_lant':3,'l_grass':20,'l_rock':10},cap=0x596068,keep=['r730:'],**FT,hue=[0.96,1.0,1.10],tone={'floor':[1.2,1.2,1.2],'wall':[1.2,1.2,1.2],'cap':[1,1,1]});z=s.z
    village(s);ground(s,'p4-g-sand')
    # 바다: 떠밀려 온 동쪽 물가
    for x0,y0,x1,y1 in((88.5,44.5,100.5,62.5),):z.decal(A+'p4-tide.webp',x0,y0,x1,y1,z=1,a=.95)
    z.flow(A+'p4-surf.webp',0xffffff,4.2,.95,[(97,45.5),(94.2,49.5),(93.6,54),(94.6,58.6),(97.4,62.4)],speed=.03,n=8,solid=1)
    road(s,'p4-road-stone',s.gate(),[(86.5,57.5),(30.5,86.5),(86.5,12.5),(53.5,32.5),(58.5,57.5)],w=2.3)
    for a,x,y in(('j_boat',90.6,50.6),('j_skiff',82.4,48.8),('j_boat',74.8,69.0),('j_boat',36.0,84.0),('j_skiff',92.4,38.0),('j_skiff',72.4,55.0)):s.near(x,y,[(a,0,0)],3.6)
    s.near(86.0,53.0,[('j_anchor',0,0)],3.6);s.near(84.0,56.0,[('k_jang',0,0)],3.6);s.near(24.4,30.0,[('k_jang',0,0)],3.4);s.near(12.6,66.0,[('k_jang',0,0)],3.4);s.near(60.6,68.0,[('k_jang',0,0)],3.4)
    s.near(40.6,76.0,[('j_well',0,0)],3.6)
    for x,y in((66.4,69.0),(27.0,69.0),(13.0,57.0),(36.4,17.0),(70.4,6.6),(84.4,31.6)):s.near(x,y,[('j_maru',0,0)],4)
    for x,y in((51.6,71.0),(20.0,72.4),(44.0,30.4),(90.4,13.0)):s.near(x,y,[('j_roof',0,0),('j_talis',1.8,.5)],4)
    # 보이지 않는 실에 끌리는 주민들: 검붉은 실이 모두 불면귀 쪽 문으로 모인다
    F=[]
    for x,y in((78.4,57.4),(68.6,75.4),(54.4,73.0),(41.4,71.6),(28.0,75.0),(13.6,70.4),(17.4,56.0),(12.6,44.0),(46.4,26.0),(38.4,15.0),(66.4,9.4),(86.0,18.0),(84.4,38.0),(56.0,30.4),(28.6,82.4)):
        q=s.near(x,y,[('j_folk',0,0),('j_folk',1.3,-.5)] if len(F)%3==0 else [('j_folk',0,0)],3)
        if q:F.append(q)
    g=s.gate();n0=len(z.d['line']);s.tree(g,[(float(a),float(b)) for a,b in F],0xb4322c,.12,.9,wig=.30,near=1.2,n=5);print('실',len(z.d['line'])-n0,'주민',len(F))
    for x,y,r in((24.4,34.6,1.9),(14.8,52.8,1.7),(45.0,74.6,1.8),(73.6,18.6,1.8)):
        if s.cell[int(y),int(x)]:emb(s,'p4-knot',x,y,r)
    I=[[('j_net',0,0),('j_jars',1.0,1.6)],[('j_fish',0,0),('j_jars',1.9,.3)],[('j_talis',0,0),('l_grass',.8,.5)],[('j_seot',0,0),('j_talis',1.2,.3)],[('k_lant',0,0),('j_jars',1.4,.4),glow_pt(2.1,.40,LN)],[('l_rock',0,0),('l_grass',.9,.4)]]
    G=[[('j_jars',0,0)],[('j_talis',0,0)],[('l_rock',0,0),('l_grass',.9,.4)],[('j_seot',0,0)],[('k_lant',0,0),glow_pt(2.0,.40,LN)],[('l_grass',0,0),('l_grass',.8,.6)]]
    halfs(s,I,G,(0,0,s.W-2,s.H-2),30,5.6,5);return s
# ── 한약과 불면귀: 안개 낀 약초 마을 ──────────────────────────────────────────────
def last303():
    s=Field('last303','p4i',45,any=1,most={'i_pot':14,'i_cab':6,'i_tray':12,'i_mill':8,'i_pyeong':7,'i_water':1,'i_dial':1,'i_smoke':14,'i_folk':12,'i_folkb':12,'i_herbs':12,'j_jars':4,'k_lant':2,'k_sot':4,'k_tree':3,'l_grass':20,'l_rock':6},cap=0x5b6058,keep=['r730:'],**FT,hue=[1.05,1.025,0.62],tone={'floor':[1.2,1.2,1.2],'wall':[1.2,1.2,1.2],'cap':[1,1,1]});z=s.z
    village(s);ground(s,'p4-g-yard')
    road(s,'p4-road-yard',s.gate(),[(86.5,57.5),(68.5,86.5),(44.5,93.5),(12.5,81.5),(86.5,14.5),(42.5,8.5)],w=2.5)
    # 주민들의 어깨에서 빠져나온 검은 안개가 문 쪽으로 엉긴다
    for x,y,r in((23.6,37.0,3.0),(16.4,46.0,2.6),(24.0,63.0,2.8),(36.0,78.0,2.8),(58.0,70.0,2.8),(74.0,56.0,2.6),(84.0,34.0,2.6),(70.4,13.6,2.8),(44.4,22.4,2.6)):
        if s.cell[int(y),int(x)]:emb(s,'p4-gloom',x,y,r)
    for P in([(76,52),(71,57),(66,64),(58,68)],[(54,73),(46,76),(38,77),(30,72)],[(26,68),(21,61),(17,53),(16,44)],[(88,26),(86,17),(77,13),(68,11)],[(50,14),(44,20),(42,28),(34,32)]):z.flow(A+'p4-mist.webp',0xffffff,4.6,.55,P,speed=.03,n=8,solid=1,fade=4)
    s.near(20.6,30.0,[('i_water',0,0),glow_pt(2.0,.34,CR)],4);s.near(63.6,68.6,[('i_dial',0,0)],4)
    for x,y in((66.0,58.0),(30.6,64.0),(41.0,73.6),(17.0,74.6),(84.6,30.0),(68.6,8.0),(40.0,7.6)):s.near(x,y,[('i_cab',0,0),('i_pot',2.2,.7),glow_at_(2.2,.7,2.0,.42,FI),('i_mill',.4,2.0)],4) or s.near(x,y,[('i_cab',0,0),('i_pot',2.2,.4),glow_at_(2.2,.4,2.0,.42,FI)],4)
    for x,y in((78.0,56.6),(56.0,64.0),(48.0,79.4),(27.4,75.0),(14.6,58.0),(24.0,42.0),(88.6,20.0),(60.0,12.4),(46.6,15.6),(36.0,34.0),(66.0,76.0)):s.near(x,y,[('i_folk',0,0),('i_folkb',1.7,.4,{'flip':int(x)%2==0})],3.6) or s.near(x,y,[('i_folkb',0,0,{'flip':True})],3.6)
    I=[[('i_herbs',0,0),('i_tray',.2,1.9)],[('i_pyeong',0,0),('i_tray',2.4,.3)],[('i_tray',0,0),('i_mill',1.9,.3)],[('i_smoke',0,0),('i_pot',1.5,.3),glow_pt(2.0,.40,FI)],[('k_tree',0,0),('l_grass',1.3,1.0)],[('j_jars',0,0),('i_smoke',1.5,.2),glow_at_(1.5,.2,1.8,.36,LN)]]
    G=[[('i_smoke',0,0),glow_pt(1.8,.36,LN)],[('i_tray',0,0)],[('i_herbs',0,0)],[('l_rock',0,0),('l_grass',.9,.4)],[('k_lant',0,0),glow_pt(2.0,.40,LN)],[('l_grass',0,0),('l_grass',.8,.6)],[('i_pot',0,0),glow_pt(1.8,.40,FI)]]
    halfs(s,I,G,(0,0,s.W-2,s.H-2),30,5.6,5);return s
# ── 끼어든 시간: 벽시계가 멎은 예배당 ─────────────────────────────────────────────
def restLast3():
    s=Sq('restLast3','p4u',46,most={'u_altar':1,'u_clock':2,'u_window':8,'u_organ':1,'u_record':7,'u_pew':16,'u_lamp':8,'u_font':2,'g_monitor':3},cap=0x4c4338,**KAI,hue=[1.07,0.985,0.94],tone={'floor':[1.4,1.36,1.28],'wall':[1.44,1.40,1.34],'cap':[1.05,1.02,.98]});z=s.z
    for x,y in((15.6,8.6),(12.0,8.6),(19.0,8.6)):
        if s.near(x,y,[('u_altar',0,0),glow_pt(3.0,.44,CY,0)],2.0):break
    emb(s,'p4-rift',52.6,19.6,3.0);z.decal(A+'p4-rift.webp',52.6-3,19.6-3,52.6+3,19.6+3,z=4,a=.20,glow=1,color=CY)
    s.near(36.6,8.6,[('u_organ',0,0),glow_pt(2.4,.34,WM)],3)
    wi=('win',1.9,2,lambda p,h:[h('u_window',.95,0)],beam('p5-sun',1.7,3.2,.38,0xbfd0ff,.95));ck=('clock',1.6,2,lambda p,h:[h('u_clock',.8,.1)],lamp_post(1.8,.30,WM,.8,.8));lp=('lamp',1.2,2,lambda p,h:[p('u_lamp',.6)],lamp_post(2.1,.40,WM,.6,.9));rc=('rec',3.0,3,lambda p,h:[p('g_monitor',1.0),p('u_record',2.4,1.3)],lamp_post(2.0,.34,CY,1.0,1.0))
    s.apron(.6,4.2);s.fill(s.room(0) or s.rooms[0][1:],[ck,wi,lp],cover=.55,cap=4);halls(s,[wi,lp,rc,ck],[wi,lp],cov=.52,cap=4,skip=(0,))
    for r in s.rooms:s.island(r[1:],[[('u_pew',0,0),('u_pew',0,1.7)],[('u_pew',0,0)]],wall=2.2,n=2)
    rest(s,[[('u_record',0,0)],[('u_pew',0,0)],[('u_lamp',0,0),glow_pt(2.1,.40,WM)],[('u_font',0,0),glow_pt(1.6,.30,CY)]],[[('u_record',0,0)],[('u_lamp',0,0),glow_pt(2.1,.40,WM)]],limit=4.6,n_=4);return s
# ── 환도 자아의 탄생: 두 아이의 꿈을 억지로 이어 붙인 방 ──────────────────────────────────────
def restU2():
    s=Sq('restU2','p4r',47,most={'r_hwando':1,'r_book':5,'r_toys':6,'r_shin':5,'g_cups':1,'v_lantern':6,'k_lant':7,'k_jar':3,'k_buk':2,'l_fence':2,'u_window':5,'k_altar':1,'v_bench':3},cap=0x4d4644,**KAI,hue=[1.06,0.965,1.18],tone={'floor':[1.38,1.36,1.40],'wall':[1.42,1.38,1.42],'cap':[1.05,1.02,1.06]});z=s.z
    for x,y in((15.5,9.0),(12.4,9.0),(18.6,9.0)):
        if s.near(x,y,[('r_hwando',0,0),glow_pt(3.0,.44,MO,0)],2.2):break
    s.apron(.6,4.2);s.near(11.0,13.6,[('g_cups',0,0),glow_pt(1.8,.30,WM)],3);emb(s,'p4-twins',43.2,25.5,2.1,MO,.18)
    bk=('book',2.0,3,lambda p,h:[p('r_book',1.0)],lamp_post(1.9,.32,WM,1.0,1.0));wi=('win',1.9,2,lambda p,h:[h('u_window',.95,0)],beam('p5-sun',1.7,3.2,.36,0xbfd0ff,.95));vl=('vl',1.2,2,lambda p,h:[p('v_lantern',.6)],lamp_post(2.0,.38,WM,.6,.9));ty=('toy',1.4,2,lambda p,h:[p('r_toys',.7)])
    sh=('shin',1.9,3,lambda p,h:[p('r_shin',.95)],lamp_post(1.9,.34,LN,.95,1.0));kl=('kl',1.2,2,lambda p,h:[p('k_lant',.6)],lamp_post(2.0,.38,LN,.6,.9));jr=('jar',1.8,2,lambda p,h:[p('k_jar',.9)]);bu=('buk',2.2,2,lambda p,h:[p('k_buk',1.1)])
    for r in s.rooms:
        c=(r[1]+r[3])/2;s.fill(r[1:],[bk,wi,vl,ty] if c<33 else [sh,kl,jr,bu],cover=.55,cap=4)
    rest(s,[[('r_toys',0,0)],[('r_book',0,0),glow_pt(1.9,.30,WM)]],[[('r_toys',0,0)]],limit=5.0,n_=2);return s
ALL=dict(last304=last304,last305=last305,last301=last301,last302=last302,last303=last303,restLast3=restLast3,restU2=restU2)
if __name__=='__main__':
    for k in [a for a in sys.argv[1:] if a in ALL] or list(ALL):s=ALL[k]();s.report()
