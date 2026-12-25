"""숨이 끊긴 전령의 그림자 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. B(뒤)·F(앞)·K(내려앉은 옷)·L(긴 팔)·P(종이)는 comp 로 짠 층 그림(art/원화_조각.png)에서 바로 온다"""
from paths27 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG
from piece import *
cv2.setNumThreads(1)
from joints import V as JV
import os,math,functools
PIC={};LAB={};A=ART9+'/'
LAYER={('F','body'),('F','head'),('F','capF'),('S','body'),('SR','body'),('SA','body'),('SG','body')}|{('B',n) for n in('body','head','armN','armF','handN','foreF','wpn','capN','capF')}|{('K',n) for n in('body','cape','head','armN','handN','wpn')}|{('L','lng'),('P','pap'),('SA','mth'),('SG','mth'),('B','mth'),('KB','head'),('KB','cape'),('S','str')}
def path(v,n=None):return A+(f'{v}_{n}.png' if n and (v,n) in LAYER and v not in 'LP' else f'{v}.png')
def pic(v,n=None):
    p=path(v,n)
    if p not in PIC:PIC[p]=load(p)
    return PIC[p]
def lab(v,n):
    if v not in LAB:z=np.load(OUT9+f'/{v}_lab.npz');LAB[v]=([str(x) for x in z['n']],z['l'])
    a,l=LAB[v];return l==(a.index(n) if n in a else 250)
def quad(p,q,w0,w1):
    """p→q 를 잇는 띠(양끝 너비)"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
# 뒤에 깔린 조각이 앞 조각 밑으로 이어지는 자리
UN={('S','body'):[[(392,150),(470,150),(560,150),(588,260),(588,420),(560,540),(500,560),(440,480),(400,440),(362,420),(352,300)]],('S','armN'):[],('S','armF'):[[(528,176),(556,166),(580,196),(602,330),(562,360),(532,300)]],('S','foreF'):[quad((572,316),(606,362),11,10)],('S','handN'):[quad((400,292),(430,306),9,11)],('S','capN'):[[(340,176),(392,190),(398,300),(397,372),(391,420),(386,446),(383,412),(378,384),(372,424),(364,478),(360,436),(355,398),(349,430),(340,462),(337,424),(333,390),(325,402),(318,414),(319,380)],quad((161,494),(150,526),2.8,2.8),[(326,143),(346,129),(368,138),(386,168),(384,214),(352,196),(336,160)]],
 ('F','body'):[[(392,150),(470,150),(560,150),(588,260),(588,420),(560,540),(500,560),(440,480),(400,440),(362,420),(352,300)]],
 ('SR','body'):[[(330,220),(420,200),(500,220),(530,300),(520,430),(440,470),(320,430),(310,300)]],('SR','handN'):[quad((272,246),(288,200),10,11)],('SR','armF'):[[(486,236),(520,240),(556,380),(500,410),(484,320)]],('SR','capN'):[[(262,184),(276,166),(292,160),(316,172),(330,196),(332,238),(250,240),(244,222)],[(212,268),(258,230),(300,226),(322,230),(326,368),(244,392),(214,366)]],
 ('SA','armF'):[[(536,262),(576,256),(616,340),(590,360),(544,330)]],('SA','foreF'):[quad((600,326),(634,360),11,10)],('SA','foreN'):[quad((443,460),(449,492),9.5,11)],('SA','capN'):[[(376,250),(430,250),(420,540),(380,550),(356,400)]],
 ('SG','armF'):[[(440,215),(500,200),(545,260),(545,340),(500,380),(450,300)]],('SG','foreN'):[quad((331,482),(338,514),9.5,11)],('SG','capN'):[[(280,200),(330,176),(380,172),(396,188),(402,214),(398,246),(376,276),(320,500),(270,500),(252,320)]]}
HNDF=[(610,384),(652,384),(664,410),(655,414),(643,407),(635,409),(635,424),(637,437),(626,440),(621,424),(614,404)]
VOID=dict(S=[(462,84),(512,78),(532,92),(534,140),(520,166),(486,172),(462,160),(452,130),(456,92)],F=[(446,100),(482,92),(520,98),(532,116),(528,160),(500,186),(468,186),(440,160),(436,110)],SR=[(400,136),(440,126),(466,134),(472,160),(462,196),(430,214),(398,200),(384,170)],SA=[(478,238),(520,226),(548,238),(552,280),(536,316),(500,326),(474,308),(466,270)],SG=[(386,282),(424,272),(452,284),(458,322),(446,348),(412,360),(384,350),(374,316)])   # 두건 속: 두건이 젖혀지면 이 어둠이 드러난다
VCUT=32      # 몸 쪽 어둠은 목 언저리까지만: 두건이 뒤로 젖혀질 때 검은 혹이 삐져나오지 않게
@functools.lru_cache(None)
def table(v):
    names=[n for a,n in sorted(LAYER) if a==v]+[n for n in (SG.ALL[v] if v in SG.ALL else ()) if (v,n) not in LAYER]
    if v=='F':names=['body','head','capF']
    if v=='S':names.append('hndF')
    T={}
    for n in names:
        o=dict(PX=400.,open=1,q=1,dark=.62,fade=30,inner=1,sat0=1.,desat=.06,under=list(UN.get((v,n),[])))
        if n=='head':o.update(R=70,D=.13,q=0,open=2,under=[])
        elif n=='body':o.update(R=80,D=.13,open=2,dark=.60)
        elif n in('capN','capF'):o.update(R=30,D=.03,open=0)
        elif n in('armN','armF'):o.update(R=36,D=.06,open=2)
        elif n in('handN','foreN','foreF','hndF'):o.update(R=12,D=.03,open=0,ink=.4,**(dict(dark=.92,rimw=.25) if n=='foreN' else {}))
        elif n=='wpn':o.update(R=24,D=.045,q=0,open=0)
        elif n=='str':o.update(R=6,D=.01,q=0,open=0,ink=.2)
        elif n=='cape':o.update(R=50,D=.05,q=0,open=0)
        elif n=='lng':o.update(R=10,D=.03,q=0,open=0,ink=.2,PX=400.)
        elif n=='mth':o.update(R=30,D=.01,q=0,open=0,ink=.3)
        elif n=='pap':o.update(R=30,D=.03,q=0,open=0,ink=.3)
        o['q']=0;(n=='body') and o.update(under=[])      # 가려졌던 몸은 mkx 가 천 조각을 겹쳐 이미 메웠다. 나머지는 거울 접기로 넉넉하다
        T[n]=(['wpn'] if n=='hndF' else [n],o)
    return T
GAIN={('SG','head'):(1.34,46.),('SG','armN'):(1.16,30.),('SG','armF'):(.90,0),('SG','capN'):(.76,0),('SG','capF'):(.76,0),('SG','body'):(.90,0)}
def relief(v,n,a,own):
    """깊이 숙인 몸: 두건과 가까운 어깨는 살리고 그 뒤의 자락은 가라앉혀, 작은 화면에서도 두건이 털뭉치에 묻히지 않게"""
    g,r=GAIN[(v,n)];a=a.copy();c=a[...,:3];c*=(1+(g-1)*np.clip((c.max(-1)-14)/40.,0,1))[...,None]
    if r:m=cv2.GaussianBlur(own.astype(np.float32),(0,0),3.);gx=cv2.Sobel(m,cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(m,cv2.CV_32F,0,1,ksize=3);d=edt(own);c+=(np.exp(-((d-3.8)/2.6)**2)*np.clip((gy-.25*gx)/(np.hypot(gx,gy)+1e-4),0,1)*own*r)[...,None]*np.array([1.,1.02,1.06],np.float32)
    else:s=np.clip(cv2.GaussianBlur(cv2.dilate(lab(v,'head').astype(np.uint8),np.ones((9,9),np.uint8)).astype(np.float32),(0,0),9)*1.35,0,1);c*=(1-.55*s)[...,None]
    a[...,:3]=np.clip(c,0,255);return a
EDIT={};DIM={('SG','head'):([(372,172),(402,176),(412,208),(400,210),(376,196)],.62)}      # 두건 끝에 하얗게 튀는 실오라기를 누른다
if os.path.exists(HERE9+'/edit.py'):exec(open(HERE9+'/edit.py').read())
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));a=pic(v,n)
    if (v,n) in LAYER:own=a[...,3]>110
    else:
        own=np.zeros(a.shape[:2],bool)
        for q in L:own|=lab(v,q)
    if n in('handN','foreN') and v not in('B','K','KB'):   # 손가락 사이에 딸려 온 어두운 옷 자락을 덜어 낸다
        c=a[...,:3];m=c.max(-1);w=(m<66);w=cv2.morphologyEx(w.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8))>0;s0=own.copy();d=edt(~(own&~w));own=own&(~w|(d<(1.6 if n=='handN' else 1.1)))
    if v=='S' and n in('hndF','wpn'):   # 두루마리를 쥔 손은 따로 떼어, 손을 놓치면 두루마리만 떨어지게
        hm=poly(HNDF,own.shape)>.5;own=(own&hm&((a[...,0]-a[...,2])<44)) if n=='hndF' else (own&~cv2.dilate(hm.astype(np.uint8),np.ones((3,3))).astype(bool))
    if n=='hndF':l_,n_=cc(own,np.ones((3,3)));z_=np.bincount(l_.ravel());z_[0]=0;own=l_==z_.argmax()
    ex=k.pop('extra',None)
    if ex:own=ex(v,own)
    l_,n_=cc(own,np.ones((3,3)));z_=np.bincount(l_.ravel());z_[0]=0;own=np.isin(l_,np.where(z_>=max(30,z_.max()*(.02 if n[:3]!='cap' else .004)))[0])      # SPECK: 따로 떨어진 부스러기는 버린다
    if n=='body' and v in VOID:   # 두건 밑으로 이어진 빈 어둠
        yc=max(y for x,y in VOID[v])-VCUT if v in('S','F','SR') else -1;own=own&~((cv2.dilate((poly(dense(VOID[v]),own.shape)>.5).astype(np.uint8),np.ones((33,33)))>0)&(np.mgrid[0:own.shape[0],0:own.shape[1]][0]<yc))
        a=a.copy();m=poly(dense(VOID[v]),own.shape);m=m*(np.mgrid[0:m.shape[0],0:m.shape[1]][0]>yc);hd=(m>.5)&~own;a[hd,:3]=np.array([9,8,9],np.float32);a[hd,3]=255;own=own|hd
    if n=='head' and v in VOID and v!='F':   # 두건은 제 속의 어둠을 함께 지닌다: 숙이거나 젖혀도 빈 속이 따라다닌다
        bo=pic(v,'body')[...,3]>110 if (v,'body') in LAYER else lab(v,'body');arm=np.zeros(own.shape,bool)
        for q in('armN','armF','wpn','handN','foreN','foreF'):arm|=lab(v,q)
        a=a.copy();m=poly(dense(VOID[v]),own.shape)>.5;l=cv2.GaussianBlur(a[...,:3].max(-1),(0,0),2.2);hd=m&~own&~arm&(~lab(v,'body')|(l<46));hd=binary_opening(hd,np.ones((3,3)))
        blk=hd&~lab(v,'body');a[blk,:3]=np.array([9,8,9],np.float32);a[hd,3]=255;own=own|hd
    if (v,n) in GAIN:a=relief(v,n,a,own)
    if (v,n) in DIM:P_,q=DIM[(v,n)];a=a.copy();m=cv2.GaussianBlur(poly(P_,own.shape),(0,0),2.);a[...,:3]=np.clip(a[...,:3]*(1-q*m)[...,None],0,255)
    return make(a,own,name=f'{n}_{v}',**k)
import hashlib,pickle
os.makedirs(OUT9+'/cache',exist_ok=True);CODE=open(HERE9+'/../r1592/piece.py','rb').read()
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};S=lambda b:(b.__code__.co_code.hex()+repr(b.__code__.co_consts)) if callable(b) else b
    h=hashlib.md5(CODE+open(path(v,n),'rb').read()+repr(('S1','hs4' if n=='foreN' else 'hs5' if n=='hndF' else 'hs3',HNDF if n in('hndF','wpn') else 0,v,n,L,sorted((a,S(b)) for a,b in k.items()),SG.ALL.get(v),(VOID.get(v),DIM.get((v,n)),'h5') if n=='head' else (VOID.get(v),VCUT,'h9') if n=='body' else 0,('rl1',GAIN[(v,n)]) if (v,n) in GAIN else 0)).encode()).hexdigest();f=OUT9+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
VS=['S','F','SR','SA','SG','B','K','KB','L','P']
def allp(vs=None):
    from multiprocessing import Pool
    Q=[(v,n) for v in (vs or VS) for n in table(v)]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
