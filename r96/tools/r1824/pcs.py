"""중독을 부르는 주사기 환영체 조각: 나눈 번호 그림 → 관절 조각. 겹친 자락 뒤는 같은 원화 결로 메운다. 주사기는 syr.py 의 한 자루를 모든 보기에 빌려 쓴다."""
from paths24 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG
from piece import *
cv2.setNumThreads(1)
from joints import V as JV
import syr as SY
import os,math,functools,hashlib,pickle
from scipy.ndimage import binary_fill_holes,gaussian_filter1d
PIC={};LAB={}
VS=['S','SA','F','FA','B','BA']
def lum(a):return a[...,:3]@np.array([.30,.59,.11],np.float32)
TONE={}
if os.path.exists(HERE9+'/tone.py'):exec(open(HERE9+'/tone.py').read())
def tone(a,v):
    """시트 원화의 빛깔을 콘셉트 그림과 같은 몸으로 보이게: 밝기 결은 두고 평균과 폭만 옮긴다. 또렷하게 한 번"""
    k=TONE.get(v)
    if not k:return a
    m0,s0,m1,s1,sh=k;c=np.clip(a[...,:3],0,255).astype(np.uint8);L=cv2.cvtColor(c,cv2.COLOR_RGB2LAB).astype(np.float32);L=(L-np.array(m0))*np.array(s1)/np.array(s0)+np.array(m1);o=a.copy();q=cv2.cvtColor(np.clip(L,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB).astype(np.float32)
    if sh:q=q+(q-cv2.GaussianBlur(q,(0,0),1.5))*sh
    o[...,:3]=np.clip(q,0,255);return o
def pic(v):
    if v not in PIC:PIC[v]=tone(SG.art(v),v)
    return PIC[v]
def labs(v):
    if v in LAB:return LAB[v]
    z=np.load(OUT9+f'/{v}_lab.npz');a=[str(x) for x in z['n']];l=z['l'].copy();H_,W_=l.shape
    if v=='S':   # 주사기는 축을 따라 잰 굵기로 정확히 도려낸다: 그 밖의 자리는 옆 천에 돌려준다
        y,x=np.mgrid[0:H_,0:W_].astype(np.float32);s=(x-SY.J0[0])*SY.U0[0]+(y-SY.J0[1])*SY.U0[1];t=(x-SY.J0[0])*SY.N0[0]+(y-SY.J0[1])*SY.N0[1]
        lo=np.interp(s,[-20,-6,0,8,20,29,50,58,192,200,214,216,258,300,470],[-20,-28,-38,-42,-42,-52,-50,-45,-42,-46,-46,-46,-46,-14,10]);hi=np.interp(s,[-20,-6,5,22,30,48,58,192,214,258,276,300,470],[26,30,37,42,48,46,37,36,40,40,28,20,34]);bad=(l==a.index('syr'))&~((t>lo)&(t<hi)&(s>-30))
        ok=(l>=0)&~bad&(l!=a.index('syr'))&(l!=a.index('plg'))&(l!=a.index('handR'))&(l!=a.index('handL'));i=edt(~ok,return_distances=False,return_indices=True);l[bad]=l[i[0],i[1]][bad];z2=(l!=a.index('syr'))&(l!=a.index('handR'))&(l!=a.index('handL'))&(l>=0)&(l!=a.index('plg'))&(l!=a.index('foreR'))&(t>lo-1)&(t<hi+1)&(s>-6)&(s<262);l[z2]=a.index('syr')
    if 'beak' in a:   # 뼈빛 부리만 떼고, 둘레의 어둠은 두건에 남긴다
        i=a.index('beak');m=l==i;p=pic(v);b=m&(cv2.GaussianBlur(lum(p),(0,0),1.)>BK[v]);b=cv2.morphologyEx(b.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)));k,q=cc(b);z=np.bincount(k.ravel());z[0]=0;b=k==z.argmax();b=cv2.morphologyEx(b.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)))>0;l[m&~b]=a.index('head')
    LAB[v]=(a,l);return LAB[v]
BK=dict(S=74,SA=84,F=74,FA=74)
def lab(v,n):
    a,l=labs(v);return l==(a.index(n) if n in a else 250)
def quad(p,q,w0,w1):
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
UN={
 ('F','rb1'):[[(446,279),(500,276),(506,300),(446,290)]],('F','rb2'):[[(441,298),(500,296),(506,320),(441,308)]],
 ('S','rb1'):[[(466,117),(496,117),(496,131),(466,131)],[(528,114),(560,106),(574,118),(560,134),(528,127)]],('S','rb2'):[[(533,90),(572,80),(592,98),(578,126),(538,117)]],
 ('S','torso'):[[(534, 188), (585, 172), (630, 184), (645, 215), (600, 240), (540, 225)], [(595, 275), (640, 270), (650, 322), (632, 342), (600, 332)], [(393, 206), (425, 198), (425, 300), (403, 292)], [(402, 395), (470, 400), (560, 378), (566, 430), (520, 478), (470, 500), (412, 480)]],
 ('S','head'):[[(598,150),(655,140),(652,175),(628,215),(600,185)]],
 ('S','slvR'):[[(370,200),(430,192),(440,300),(395,330),(360,300)],[(285,300),(330,275),(372,290),(400,345),(370,385),(320,365)]],
 ('S','slvL'):[[(605,285),(670,265),(690,330),(620,340)],[(612,395),(650,380),(688,395),(690,450),(650,470),(612,450)]],
 ('S','foreR'):[quad((372,382),(392,432),22,20)],('S','foreL'):[quad((655,500),(655,545),20,19)],
 ('S','handR'):[],('S','handL'):[],
 ('S','k0'):[[(372,440),(415,440),(415,520),(385,545),(365,520)]],
 ('S','k1'):[[(395,520),(465,520),(490,590),(440,650),(380,680),(350,650)]],
 ('S','k2'):[[(440,515),(570,560),(565,650),(480,640),(430,600)]],
 ('S','k3'):[[(525,560),(590,575),(585,660),(545,670),(520,620)]],
 ('S','k4'):[[(555,530),(625,565),(620,630),(600,690),(565,660)]],
 ('S','k5'):[[(556,590),(600,600),(612,700),(570,720),(552,670)]],
 ('S','skB'):[[(400,415),(480,425),(590,385),(604,470),(606,600),(600,700),(575,790),(540,845),(470,850),(415,815),(372,770),(335,745),(330,715),(385,640),(388,560),(385,500)]],
 ('SA','torso'):[[(400, 505), (470, 480), (530, 500), (538, 560), (498, 618), (456, 672), (376, 690), (345, 630), (372, 565)]],('SA','head'):[[(558,498),(596,498),(588,556),(562,548)]],
 ('SA','slvR'):[[(440,545),(500,560),(520,600),(500,640),(450,620)]],('SA','foreR'):[quad((480,560),(530,600),24,24)],('SA','armL'):[[(490,545),(560,555),(620,575),(620,605),(540,600),(495,580)]],
 ('SA','k1'):[[(380,615),(470,620),(485,690),(400,695)]],('SA','k2'):[[(380,650),(485,650),(475,730),(390,735)]],('SA','k3'):[[(360,690),(470,680),(462,765),(370,790)]],('SA','k4'):[[(436,630),(492,632),(484,710),(446,712)]],
 ('SA','skB'):[[(335, 640), (442, 630), (436, 700), (396, 750), (330, 772), (262, 762), (240, 720), (270, 680)]],
 ('F','torso'):[[(452, 364), (508, 352), (562, 364), (570, 420), (445, 420)], [(420, 390), (450, 395), (455, 495), (430, 495)], [(560, 400), (592, 390), (588, 476), (562, 486)], [(446, 480), (572, 500), (580, 580), (545, 612), (505, 600), (470, 615), (438, 580)]],('F','head'):[[(486,290),(528,290),(532,330),(508,368),(486,335)]],
 ('F','slvR'):[[(418,375),(452,390),(455,490),(425,490)],[(380,450),(420,436),(452,475),(440,520),(400,525),(370,490)]],('F','slvL'):[[(560,395),(600,385),(598,480),(562,480)],[(586,470),(615,455),(645,470),(642,530),(605,550),(578,515)]],
 ('F','foreR'):[quad((428,495),(440,545),22,21)],('F','foreL'):[quad((603,520),(594,570),18,18)],
 ('F','k1'):[[(410,550),(480,550),(480,630),(430,645)]],('F','k2'):[[(430,590),(500,590),(490,690),(440,690)]],('F','k3'):[[(470,560),(550,560),(550,650),(480,650)]],('F','k4'):[[(550,560),(622,580),(622,650),(570,650)]],('F','k5'):[[(515,580),(575,580),(590,680),(545,690)]],
 ('F','skB'):[[(425, 530), (590, 530), (610, 610), (590, 690), (545, 742), (500, 755), (455, 735), (420, 690), (405, 610)]],
 ('FA','torso'):[[(590, 370), (715, 370), (705, 480), (620, 480)], [(565, 455), (760, 455), (795, 590), (770, 680), (700, 706), (630, 690), (560, 660), (520, 580)], [(500, 320), (565, 330), (585, 465), (545, 468)], [(735, 345), (790, 335), (765, 475), (720, 500)]],('FA','head'):[[(612,300),(688,300),(690,350),(648,408),(606,350)]],
 ('FA','slvR'):[[(500,310),(570,330),(570,460),(520,440)],[(425,400),(490,360),(550,400),(560,480),(480,520),(425,470)]],('FA','slvL'):[[(745,340),(800,335),(780,470),(730,480)],[(722,470),(775,435),(835,470),(840,560),(780,600),(722,560)]],
 ('FA','foreR'):[quad((505,470),(528,538),38,35)],('FA','foreL'):[quad((775,570),(775,612),36,35)],
 ('FA','k1'):[[(460,560),(540,560),(540,650),(470,650)]],('FA','k2'):[[(490,590),(600,600),(580,700),(490,700)]],('FA','k3'):[[(550,600),(660,640),(660,740),(570,740)]],('FA','k4'):[[(670,640),(780,680),(760,750),(690,740)],[(820,570),(870,560),(880,640),(830,630)]],('FA','k5'):[[(630,640),(710,650),(700,760),(645,760)]],
 ('FA','skB'):[[(500, 580), (780, 640), (760, 700), (700, 745), (620, 760), (540, 730), (490, 680), (470, 630)]],
 ('B','torso'):[[(498, 344), (560, 336), (622, 344), (645, 385), (475, 385)], [(445, 400), (470, 400), (470, 482), (450, 486)], [(630, 400), (668, 394), (660, 484), (630, 504)]],
 ('B','slvL'):[[(440,390),(480,400),(480,490),(440,500)],[(405,480),(440,480),(460,520),(430,550),(405,530)]],('B','slvR'):[[(635,390),(690,380),(680,480),(640,490)],[(660,490),(700,465),(730,490),(730,550),(680,560),(655,530)]],
 ('B','foreL'):[[(410,480),(445,480),(450,520),(415,520)]],('B','foreR'):[],
 ('B','k1'):[[(480,490),(600,460),(615,560),(520,600)]],('B','k2'):[[(530,510),(610,510),(605,610),(530,650)]],('B','k3'):[[(560,590),(628,590),(625,710),(560,720)]],('B','k4'):[[(590,470),(670,490),(665,590),(605,590)]],('B','k5'):[[(595,570),(672,585),(670,690),(620,690)]],
 ('B','skB'):[[(455, 540), (650, 520), (680, 610), (668, 680), (620, 730), (560, 760), (505, 730), (455, 690), (440, 620)]],
 ('BA','torso'):[[(530,350),(700,350),(710,425),(530,430)]],('BA','armB'):[[(680,380),(740,378),(740,480),(690,480)],[(770,380),(830,378),(830,445),(770,445)]],
 ('BA','k1'):[[(630,470),(715,470),(715,560),(630,570)]],('BA','k2'):[[(620,530),(712,525),(705,630),(630,650)]],('BA','k3'):[[(610,580),(695,580),(690,690),(620,695)]],('BA','k4'):[[(672,490),(728,490),(728,590),(690,590)]],('BA','k5'):[[(645,570),(705,570),(695,690),(652,690)]],
 ('BA','skB'):[[(560,490),(648,500),(646,600),(618,676),(570,706),(510,694),(480,650),(490,570)]]}
def rag(P,amp=4.5,step=7.5,seed=0):
    """메울 자리의 둘레를 해진 천 끝처럼: 간격과 깊이가 제각각인 찢김(고른 톱니는 오려 낸 종이로 보인다)"""
    Q=dense(P,1.);Q=np.stack([gaussian_filter1d(Q[:,j],2.5,mode='wrap') for j in(0,1)],1);rs=np.random.RandomState(seed*7+3);c=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([Q,Q[:1]]),axis=0),axis=1))];A=np.sum(Q[:,0]*np.roll(Q[:,1],-1)-np.roll(Q[:,0],-1)*Q[:,1]);o=[];s=0.;i=0
    while s<c[-1]-step*.6:
        j=int(np.searchsorted(c,s,'right')-1)%len(Q);d=Q[(j+4)%len(Q)]-Q[j-4];d=d/max(np.hypot(*d),1e-6);n=np.array([d[1],-d[0]])*(1 if A>0 else -1);h=amp*(.10+.95*rs.rand()**1.6) if i%2 else -amp*(.15+1.35*rs.rand()**2.2);o.append(tuple(np.round(Q[j]+n*h+d*amp*.9*(rs.rand()-.5),1)));s+=step*((.35+.75*rs.rand()) if i%2 else (.55+2.0*rs.rand()**1.7));i+=1
    return o
def inside(P,v,amp,seed):
    """메울 자리를 원화에 그려진 몸 테두리 안으로 자르고, 둘레를 크기가 제각각인 해진 끝으로: 자락이 벌어져도 둥근 덩어리가 비어져 나오지 않는다"""
    al=pic(v)[...,3]>128;sil=cv2.erode(binary_fill_holes(al).astype(np.uint8),np.ones((3,3)));m=((poly(dense(P),sil.shape)>.5)&(sil>0)).astype(np.uint8);C,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    if not C:return P
    Q=max(C,key=cv2.contourArea)[:,0].astype(float);Q=np.stack([gaussian_filter1d(Q[:,j],3.,mode='wrap') for j in(0,1)],1);rs=np.random.RandomState(seed+5);c=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([Q,Q[:1]]),axis=0),axis=1))];A=np.sum(Q[:,0]*np.roll(Q[:,1],-1)-np.roll(Q[:,0],-1)*Q[:,1]);o=[];s=0.;i=0
    while s<c[-1]-4:
        j=int(np.searchsorted(c,s,'right')-1)%len(Q);d=Q[(j+4)%len(Q)]-Q[j-4];d=d/max(np.hypot(*d),1e-6);n=np.array([d[1],-d[0]])*(1 if A>0 else -1);o.append(tuple(np.round(Q[j]+n*amp*(.25*rs.rand() if i%2 else -(.3+1.5*rs.rand()**1.6)),1)));s+=amp*((.7+1.3*rs.rand()) if i%2 else (1.0+2.4*rs.rand()));i+=1
    return o
CLIP={('SA','torso'),('SA','skB'),('F','torso'),('F','k4'),('BA','skB'),('BA','torso'),('FA','skB'),('FA','torso'),('SA','k1'),('SA','k2'),('SA','k3'),('SA','k4'),('BA','k1'),('BA','k2'),('BA','k3'),('BA','k4'),('BA','k5')}
FRONT=dict(S=dict(sfR=[(250,325),(270,298),(300,283),(335,280),(362,292),(384,330),(395,360),(450,340),(450,170),(250,170)],sfL=[(585,392),(612,398),(640,386),(672,388),(700,412),(715,400),(715,255),(585,255)]),
 F=dict(sfR=[(345,470),(372,452),(395,440),(425,446),(446,475),(458,500),(470,480),(470,340),(345,340)],sfL=[(560,470),(575,480),(592,466),(618,458),(640,470),(650,500),(690,520),(690,370),(560,370)]),
 FA=dict(sfR=[(280,520),(380,520),(405,440),(440,385),(490,368),(540,380),(570,420),(590,430),(590,280),(280,280)],sfL=[(720,470),(745,445),(780,436),(815,445),(845,480),(860,560),(960,560),(960,280),(720,280)]))   # 소매 앞자락: 팔뚝 앞에 오는 쪽
@functools.lru_cache(None)
def table(v):
    J=JV[v];k=J['PX']/400.;names=[n for n in SG.ALL[v] if n!='plg' and (n!='syr' or v=='FA')];T={};r=lambda x:x*k
    def put(n,L,**o):T[n]=(L,dict(dict(PX=J['PX'],open=1,q=1,dark=.62,fade=26*k+6,inner=1),**o))
    for n in names:
        o=dict(under=list(UN.get((v,n),[])))
        if n=='head':o.update(R=r(80),D=.13,q=0,dark=.22,maxl=34.,fade=8,open=1)
        elif n=='beak':o.update(R=r(22),D=.05,open=0,q=0)
        elif n in('rb1','rb2'):o.update(R=r(8),D=.015,open=0,q=0)
        elif n=='syr':o.update(R=r(40),D=.05,open=0,q=0)
        elif n=='torso':o.update(R=r(80),D=.12,dark=.62)
        elif n in('slvR','slvL'):o.update(R=r(44),D=.07,dark=.34)
        elif n in('foreR','foreL'):o.update(R=r(24),D=.05,dark=.6)
        elif n in('handR','handL'):o.update(R=r(22),D=.045,q=0)
        elif n in('armB','armL'):o.update(R=r(40),D=.06,dark=.6)
        elif n=='skB':o.update(R=r(80),D=.07,open=0,dark=.58,maxl=150.)
        else:o.update(R=r(40),D=.05,open=0,dark=.62)
        put(n,[n],**o)
    for n,P in FRONT.get(v,{}).items():put(n,['slv'+n[-1]],R=r(44),D=.07,q=0,under=[],only=P)
    return T
EDIT={}
if os.path.exists(HERE9+'/edit.py'):exec(open(HERE9+'/edit.py').read())
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    on=k.pop('only',None)
    if on:own&=poly(on,own.shape)>.5
    if (v,n) in CLIP:k['under']=[inside(P,v,4.6,i) for i,P in enumerate(k['under'])]
    elif n[0]=='k' or n[:2] in('to','sl','sk'):k['under']=[rag(P,4.6*pic(v).shape[0]/1024 if v=='S' else 4.2,8.5 if v=='S' else 7.,i) for i,P in enumerate(k['under'])]
    if v=='S' and (n[0]=='k' or n=='torso'):   # 주사기·손과 맞닿았던 둘레의 섞인 빛깔을 물려 두고 속결로 메운다
        z=np.zeros(own.shape,bool)
        for q in('syr','plg','handR','handL'):z|=lab(v,q)
        k['away']=(z,3.6)
    k.setdefault('sat0',1.);k.setdefault('desat',.06);return make(pic(v),own,name=f'{n}_{v}',**k)
os.makedirs(OUT9+'/cache',exist_ok=True);CODE=open(HERE9+'/../r1592/piece.py','rb').read()
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};h=hashlib.md5(CODE+repr(('sy3' if (v,n) in CLIP else 'sy4' if n[0]=='k' or n[:2] in('to','sl','sk') else 'sy1',v,n,L,sorted((a,repr(b)) for a,b in k.items()),SG.ALL[v],TONE.get(v),BK)).encode()).hexdigest();f=OUT9+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[(v,n) for v in (vs or VS) for n in table(v)]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    o={f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q}
    if not vs:o.update(SY.pieces())
    return o
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
