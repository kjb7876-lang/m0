"""대수문장 02 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 광배와 지팡이가 가리던 자리는 같은 원화의 두건·천 결로 메운다."""
from paths31 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG
from piece import *
cv2.setNumThreads(1)
from joints import V as JV,CV
import os,math,hashlib,pickle
PIC={};LAB={}
JP={**{k:v for k,v in JV.items() if k!='K'},'C':CV}
def grade(v,a):
    """옆모습의 밝은 자홍과 앞모습의 어두운 진홍을 서로 절반쯤 다가가게 하고, 번진 붓질을 조금 또렷하게"""
    a=a.copy();c=a[...,:3];m=a[...,3]>200
    if v!='C':b=cv2.GaussianBlur(c,(0,0),1.5);c=c+np.clip((c-b)*.85,-34,34)
    q=cv2.cvtColor(np.clip(c,0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);dl,da,db={'S':(-3,-3,2),'W':(-3,-3,2),'SR':(-3,-3,2),'SA':(-3,-3,2),'F':(7,5,1),'FR':(7,4,1),'FA':(5,3,1),'B':(2,3,1),'BR':(3,3,1),'BA':(3,3,1),'C':(9,2,0)}[v]
    w=np.clip((q[...,0]-26)/50,0,1);q[...,0]+=dl*w;r=np.clip((q[...,1]-136)/16,0,1);q[...,1]+=da*r;q[...,2]+=db*r;c=cv2.cvtColor(np.clip(q,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB).astype(np.float32);a[...,:3]=c;return a
def pic(v):
    if v not in PIC:PIC[v]=grade(v,SG.art(v))
    return PIC[v]
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def disc(c,r,n=28):return [(c[0]+r*math.cos(t),c[1]+r*math.sin(t)) for t in np.linspace(0,2*np.pi,n,endpoint=False)]
# 지팡이가 그려진 줄: 천 앞을 지나는 자루는 이 줄에서 가까운 칸만 지팡이로 본다(가운데 줄, 너비)
STF=dict(S=[(653,948,6),(655,800,6),(657,700,6),(660,600,6.5),(668,500,7),(679,392,8)],W=[(643,778,6),(650,700,6),(657,600,6.5),(668,500,7),(679,392,8)],SR=[(181,692,5),(215,653,6),(292,568,7),(328,527,7),(396,450,8),(450,372,8),(508,308,9)],SA=[(256,650,5),(363,619,6),(520,577,6.5),(640,545,7),(719,527,8),(862,491,9)],
 F=[(705,953,6),(703,900,6),(698,800,6),(694,700,6.5),(691,600,6.5),(689,500,7),(688,390,8)],FR=[(649,604,6),(670,552,7),(694,480,7),(712,420,8),(735,360,9)],FA=[(294,658,5),(380,602,7),(480,540,10),(600,464,14),(712,392,20)],B=[(711.5,963,6),(712.5,800,6),(714,700,6),(715,600,6.5),(717,500,7),(717,366,8)],BR=[(711,656,5.5),(725,617,6),(746,567,7),(766,492,7),(786,442,8),(818,362,9)],BA=[(701,414,6),(726,354,7),(755,304,8),(790,246,9)],
 C=[(651,936,6),(655,888,6),(662.6,799,6.5),(673,703,7),(684,614,7.5),(696,517,8),(705.5,436,8.5),(717,362,8.5),(729,270,10)])
def band(L,shape):
    m=np.zeros(shape,bool)
    for (x0,y0,w0),(x1,y1,w1) in zip(L,L[1:]):m|=poly(quad((x0,y0),(x1,y1),w0,w1),shape)>.5;m|=poly(disc((x1,y1),w1),shape)>.5
    return m
HEADP=dict(S=[(652,230),(790,230),(790,380),(650,410)],W=[(652,230),(790,230),(790,380),(650,410)],SR=[(465,200),(605,200),(605,330),(480,340)],SA=[(845,430),(1000,430),(1000,585),(845,585)],F=[(652,215),(770,215),(770,375),(660,410)],FR=[(715,205),(862,205),(862,400),(715,400)],FA=[(560,295),(965,295),(965,555),(840,470),(560,520)],B=[(682,240),(805,240),(805,385),(690,400)],BR=[(790,270),(915,270),(915,400),(795,400)],BA=[(760,160),(890,160),(890,290),(760,290)],C=[(690,100),(860,100),(860,300),(700,330)])
def lab(v,n):
    if v not in LAB:
        z=np.load(OUT9+f'/{v}_lab.npz');N=[str(x) for x in z['n']];l=z['l'].copy();H,W=l.shape
        if v in STF:      # 자루 둘레에 딸려 온 천은 이웃 조각으로 돌려준다
            m=band(STF[v],(H,W))|(poly(HEADP[v],(H,W))>.5);w=N.index('wpn');bad=(l==w)&~m;hd=l>=0
            for h in('handR','handL'):
                if h in N:hd&=l!=N.index(h)
            l[band(STF[v],(H,W))&hd&(l!=w)]=w
            k=~bad&(l>=0)&(l!=w)
            for h in('handR','handL','halo'):
                if h in N:k&=l!=N.index(h)
            i=edt(~k,return_distances=False,return_indices=True);l[bad]=l[i[0],i[1]][bad]
        if 'head' in N:      # 광배 축(꼭대기 장식)은 따로: 고리보다 앞에 온다
            h=N.index('head');c,n_=cc(l==h);ys=np.array([np.where(c==i)[0].min() if (c==i).sum()>60 else 9999 for i in range(1,n_+1)]);N=N+['spk'];l[c==1+ys.argmin()]=len(N)-1
        LAB[v]=(N,l)
    a,l=LAB[v];return l==a.index(n) if n in a else np.zeros(l.shape,bool)
HOOD=dict(S=[(536,238),(574,246),(578,262),(575,284),(574,304),(540,304),(522,287),(513,265),(522,252),(533,250)],SR=[(640,364),(677,377),(672,393),(660,403),(654,426),(632,428),(616,410),(609,392),(620,378),(632,374)],SA=[(536,364),(575,379),(573,394),(566,408),(562,430),(536,430),(521,413),(511,396),(520,382),(532,376)],
 F=[(511,254),(546,254),(550,268),(557,280),(562,296),(495,296),(500,280),(507,268)],FR=[(541,288),(581,288),(584,305),(595,318),(602,338),(526,338),(531,318),(539,305)],FA=[(539,266),(578,266),(581,285),(593,300),(599,320),(521,320),(526,300),(536,285)],
 B=[(570,240),(603,245),(605,262),(609,280),(555,278),(552,262),(566,256)],BR=[(617,308),(659,314),(663,332),(669,356),(605,350),(602,335),(613,326)],BA=[(523,288),(563,288),(567,304),(573,330),(511,330),(515,308)])
HOOD['W']=[(x+2,y+5) for x,y in HOOD['S']]
ONLY={('S','handL'):[(483,592),(504,590),(513,607),(519,622),(516,634),(513,654),(509,679),(502,680),(501,656),(497,651),(492,657),(484,656),(483,640),(486,620)],('W','handL'):[(517,600),(541,592),(552,611),(558,626),(564,634),(561,641),(554,640),(553,669),(546,674),(539,669),(529,661),(526,640),(525,620)],
 ('F','handL'):[(406,588),(439,585),(446,606),(446,619),(438,620),(433,604),(430,612),(432,621),(444,631),(442,641),(430,644),(417,635),(406,619),(404,604)],('B','handL'):[(458,598),(488,595),(492,612),(493,629),(485,632),(481,616),(478,629),(487,645),(485,657),(470,654),(456,631),(455,614)],
 ('FR','handL'):[(443,562),(480,555),(501,561),(532,579),(537,593),(527,594),(505,581),(501,583),(504,608),(495,612),(484,594),(490,622),(482,628),(470,613),(457,627),(444,613),(436,598),(439,580)],
 ('S','foreL'):[(473,521),(505,512),(508,540),(506,565),(507,590),(504,601),(479,603),(477,588),(475,560)],('W','foreL'):[(496,522),(528,515),(533,545),(538,575),(546,592),(541,601),(517,607),(511,590),(502,560)],('F','foreL'):[(411,546),(430,531),(453,545),(447,575),(442,589),(404,593),(408,572)],('B','foreL'):[(462,551),(480,537),(501,545),(497,575),(491,591),(458,599),(460,580)],
 ('SA','handR'):[(698,512),(722,508),(748,512),(752,528),(742,540),(716,546),(698,540)],('C','med'):None}
TKA=[(343,235),(341,205),(343,178),(353,157),(375,143),(399,141),(410,143),(416,150),(420,166),(424,184),(428,203),(422,207),(417,192),(410,177),(398,168),(381,170),(370,182),(370,200),(376,206),(378,232),(402,283),(409,284),(411,300),(404,304),(409,345),(386,352),(370,310),(364,304),(364,292),(350,250)]
def table(v):
    J=dict(JP[v]);k=J['PX']/340.;names=list(SG.ALL[v])+['spk'];T={};r=lambda x:x*k;ring=lambda p,q:[disc(p,r(q))]
    def put(n,L,**o):
        if all(x in names for x in L):T[n]=(L,dict(dict(PX=J['PX'],open=1,q=1,dark=.62,fade=26,inner=1),**o))
    if v=='C':
        put('wpn',['wpn'],R=11,D=.022,open=0,q=0,under=[quad((714,386),(725,298),6.5,6.5)],dark=.9,ucopy=[(quad((714,388),(725,296),7.5,7.5),(-9,76),1.)],inner=1);put('med',['body','med'],R=14,D=.03,open=0,q=0);put('tka',['body'],R=22,D=.06,open=0,q=0);T['tka'][1]['only']=[TKA];T['med'][1]['only']=[disc((503.5,585),21.5),disc((505,552),8),quad((517,498),(506,546),5,5)];return T
    side=v in('S','W','SR','SA');back=v[0]=='B'
    put('head',['head'],R=r(46),D=.10,under=[HOOD[v],quad(mid(J['neck'],J['top'],.18),mid(J['neck'],J['chest'],.75),r(26),r(34))],dark=.6,qrim=1)
    put('spk',['spk'],R=r(16),D=.03,open=0,q=0)
    put('tk',['tk'],R=r(18),D=.04,open=0,q=0);put('tube',['tube'],R=r(12),D=.03,open=0,q=0)
    put('man',['man'],R=r(60),D=.09,under=[quad(mid(J['neck'],J['chest'],-.1),mid(J['chest'],J['belly'],.35),r(30),r(40))],dark=.6)
    if v in('S','W','F','B'):
        put('armL',['armL'],R=r(34),D=.06,under=[quad(mid(J['shL'],J['elL'],-.08),mid(J['shL'],J['elL'],1.04),r(24),r(19))],dark=.75)
        put('foreL',['foreL'],R=r(24),D=.05,under=[quad(mid(J['elL'],J['wrL'],-.12),mid(J['elL'],J['wrL'],.35),r(13),r(15)),quad(mid(J['elL'],J['wrL'],.9),mid(J['wrL'],J['tpL'],.18),r(12),r(8))],dark=.7);put('handL',['handL'],R=r(15),D=.03,open=0,q=0)
    else:
        put('armL',['armL'],R=r(34),D=.06,under=[quad(mid(J['shL'],J['elL'],-.05),mid(J['shL'],J['elL'],1.04),r(22),r(19))],dark=.75);put('foreL',['foreL'],R=r(24),D=.05,under=[quad(mid(J['elL'],J['wrL'],-.1),mid(J['elL'],J['wrL'],.3),r(13),r(14)),quad(mid(J['elL'],J['wrL'],.9),mid(J['wrL'],J['tpL'],.16),r(9),r(7))],dark=.7);put('handL',['handL'],R=r(15),D=.03,open=0,q=0)
    if v=='FA':      # 앞으로 찌르는 원화에서는 그림 왼쪽 팔이 지팡이를 쥔다
        T.pop('armL');T.pop('foreL');T.pop('handL');put('armR',['armL'],R=r(34),D=.06,under=[quad(mid(J['shR'],J['elR'],.1),mid(J['shR'],J['elR'],1.),r(26),r(22))],dark=.7);put('foreR',['foreL'],R=r(28),D=.06,under=[quad(mid(J['elR'],J['wrR'],.05),mid(J['wrR'],J['tpR'],.2),r(20),r(16))],dark=.7);put('handR',['handL'],R=r(20),D=.05,open=0,q=0);put('wpn',['wpn'],R=26,D=.05,open=0,q=0,under=[quad((478,541),(604,462),10,15)],dark=.9,ucopy=[(quad((470,546),(612,457),12,17),(96,-62),.92)])
    else:
        put('armR',['armR'],R=r(34),D=.06,under=[quad(mid(J['shR'],J['elR'],-.12),mid(J['shR'],J['elR'],1.05),r(22),r(17))],dark=.75)
        put('foreR',['foreR'],R=r(24),D=.05,under=[quad(mid(J['elR'],J['wrR'],-.16),mid(J['elR'],J['wrR'],.4),r(15),r(14)),quad(mid(J['elR'],J['wrR'],.85),mid(J['wrR'],J['tpR'],.35),r(10),r(8))],dark=.7);put('handR',['handR'],R=r(14),D=.03,open=0,q=0);put('slvR',['slvR'],R=r(24),D=.03,open=0,under=[quad(J['sl'][0],J['sl'][1],r(17),r(13))] if 'sl' in J else [],dark=.7)
    ar=[quad(mid(J['elL'],J['shL'],.2),mid(J['elL'],J['wrL'],1.),r(34),r(30)),quad(J['wrL'],mid(J['wrL'],J['tpL'],1.1),r(30),r(28))] if v in('S','W','F','B') else []
    at_=ar if v in('F','B') else [];ar=[] if at_ else ar
    md=[quad(mid(J['md'][0],J['md'][1],-.2),mid(J['md'][0],J['md'][1],1.15),r(22),r(26))] if 'md' in J else []
    put('gown',['gown'],R=r(90),D=.12,under=[quad(mid(J['chest'],J['belly'],-.15),J['waist'],r(48),r(56)),quad(J['waist'],mid(J['hip'],J['c1'][1],.6),r(58),r(66))]+ar+md,dark=.62,qsrc=[quad(mid(J['hip'],J['c1'][1],.2),J['c1'][3],r(78),r(86))])
    put('tail',['tail'],R=r(80),D=.07,open=0,under=([quad(mid(J['c3'][0],J['waist'],.4),J['c2'][1],r(56),r(60)),quad(mid(J['c2'][0],J['c1'][0],.3),mid(J['c2'][2],J['c1'][2],.35),r(50),r(56))] if side or v in('BR','BA') else [quad(mid(J['c2'][0],J['hip'],.4),mid(J['c2'][2],J['c1'][3],.4),r(44),r(56)),quad(mid(J['c3'][0],J['hip'],.4),mid(J['c3'][2],J['c0'][3],.5),r(40),r(44))]+at_),dark=.5,q=0)
    for s in 'RL':
        put('th'+s,['th'+s],R=r(70),D=.10,under=[quad(mid(J['hp'+s],J['kn'+s],.1),mid(J['hp'+s],J['kn'+s],.8),r(44),r(40))],dark=.6,q=0)
        put('shin'+s,['shin'+s],R=r(26),D=.06,under=[quad(mid(J['kn'+s],J['an'+s],.02),mid(J['kn'+s],J['an'+s],1.02),r(25 if v in('F','B') else 22),r(17 if side else 21))],dark=.75)
        put('foot'+s,['foot'+s],R=r(22),D=.05,open=1,q=0,caps=[(*mid(J['an'+s],J['kn'+s],.03),r(14))],dark=.7)
    return T
EDIT={}
if os.path.exists(HERE9+'/edit.py'):exec(open(HERE9+'/edit.py').read())
def own_(v,L):
    o=np.zeros(pic(v).shape[:2],bool)
    for q in L:o|=lab(v,q)
    return o
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=own_(v,L);sh=own.shape;on=k.pop('only',None) or ([ONLY[v,n]] if ONLY.get((v,n)) else None)
    if on:
        m=np.zeros(sh,bool)
        for P in on:m|=poly(P,sh)>.5
        own=m&(pic(v)[...,3]>60)
    a=pic(v);g=k.pop('gain',None);k.setdefault('sat0',1.);k.setdefault('desat',.06)
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    return make(a,own,name=f'{n}_{v}',**k)
os.makedirs(OUT9+'/cache',exist_ok=True);CODE=open(HERE9+'/../r1592/piece.py','rb').read()+open(HERE9+'/seg.py','rb').read()
import inspect
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};src=inspect.getsource(grade)+inspect.getsource(lab)+inspect.getsource(get)
    h=hashlib.md5(CODE+repr(('k2a',v,n,L,sorted((a,repr(b)) for a,b in k.items()),ONLY.get((v,n)),STF.get(v),HEADP.get(v),src)).encode()).hexdigest();f=OUT9+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def whole(n,p,k=.05):
    """큰 덩어리의 5% 아래로 떨어져 나온 작은 천 조각을 뗀다(서 있을 때는 가려 있다가 움직일 때 허공에 뜬다)"""
    if n in('tail','gown','man','tube','slvR','armL','armR','head','tk'):
        a=p['im'][...,3];_,L,z,_=cv2.connectedComponentsWithStats((a>.02).astype(np.uint8),connectivity=8);z=z[:,cv2.CC_STAT_AREA];m=z[1:].max()
        for i in range(1,len(z)):
            if z[i]<k*m:a[L==i]=0
        for th in(110,150):
            _,L,z,_=cv2.connectedComponentsWithStats((a>th).astype(np.uint8),connectivity=4);z=z[:,cv2.CC_STAT_AREA];b=1+z[1:].argmax();near=cv2.dilate((L==b).astype(np.uint8),np.ones((5,5),np.uint8))>0
            for i in range(1,len(z)):
                if i!=b and z[i]<k*m:a[(cv2.dilate((L==i).astype(np.uint8),np.ones((7,7),np.uint8))>0)&~near]=0
    return p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[(v,n) for v in (vs or JP) for n in table(v)]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':whole(n,D[f'{n}_{v}']) for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
