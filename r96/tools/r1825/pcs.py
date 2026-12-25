"""오만의 폐허핵 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 관절마다 뒤에 깔린 쪽 조각의 속을 같은 원화 결로 저절로 메운다."""
from paths25 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG
from piece import *
cv2.setNumThreads(1)
from joints import V as JV
import os,math
PIC={};LAB={}
RELAB=dict(S=[      # 가까운 손에 묻어 간 허벅지·무릎
    ('handR','thighR',[[(166,606),(190,606),(216,640),(216,713),(205.5,713),(203.5,697),(204,686),(200,670),(199,660),(193,651.5),(183,643),(175,628),(171,624),(166,618)],
        [(172,671),(180.5,671),(183,681),(190,690),(198,698.5),(202,703),(206,713),(190,713),(183,716),(178,722),(171,722),(169,714),(175,706)],[(165,660.5),(175,664.5),(181,671),(181,677),(165,677)]]),
    ('handR','shinR',[[(178,721),(183,715),(190,712),(207,712),(207,760),(194,757),(191.5,751.5),(184.5,737),(177,722.5)],[(162.5,746),(168,741.5),(178,748),(188.5,755.7),(194,758),(194,770),(168,770),(166.5,760)]])],
    # 뒤꿈치 위 어두운 발목 속은 정강이가 아니라 발의 몫(정강이가 내려앉아도 뒤꿈치가 톱니로 잘리지 않게)
    FM=[('padR','armR',[[(188,229.5),(203.5,229.5),(208,236),(214.5,243.5),(214,250),(194,250),(190,240)]]),('padL','armL',[[(560,226.5),(584,226.5),(584,248),(566,246),(556,232)]])],      # 어깨 덮개 밑으로 묻어 간 위팔 돌
    B2=[('shinL','footL',[[(216,938),(226,930),(238,923),(252,920),(262,921),(273,926),(281,934),(285,938),(285,945),(214,945)]])],B3=[('shinR','footR',[[(334,935),(341,927),(350,921),(361,919),(372,922),(381,929),(389,937),(389,943),(334,943)]])])
def pic(v):
    if v not in PIC:PIC[v]=SG.art(v)
    return PIC[v]
def lab(v,n):
    if v not in LAB:
        z=np.load(OUT9+f'/{v}_lab.npz');A9=[str(x) for x in z['n']];l9=z['l'].copy()
        for p,q,Z9 in RELAB.get(v,()):      # 다른 조각에 묻어 간 자리를 제 조각으로 돌려준다
            for Q9 in Z9:m9=np.zeros(l9.shape,np.uint8);cv2.fillPoly(m9,[np.round(np.array(Q9,float)*16).astype(np.int32)],1,shift=4);l9[(m9>0)&(l9==A9.index(p))]=A9.index(q)
        LAB[v]=(A9,l9)
    a,l=LAB[v];return l==a.index(n)
def labc(a):q=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);return q[...,0],q[...,1]-128,q[...,2]-128
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    """p→q 를 잇는 띠(양끝 너비)"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def wrist(v,s,d=20):
    """손목 이음: 뒤에 깔린 아래팔을 손 속으로 d 칸 이어 둔다. 손목이 꺾여도 틈으로 바닥이 비치지 않는다"""
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d*JV[v]['PX']/400+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]
CHIP=dict(sh0=('SA',(240,638,300,674),.17),sh1=('SA',(484,610,530,646),.15),sh2=('SA',(346,644,402,682),.14),sh3=('FA',(80,610,130,650),.15),sh4=('SA',(510,548,530,574),.075))   # 바닥에서 튀는 돌 조각(원화, 칸 네모, 크기 m)
LIMB=('thigh','shin','foot')
def table(v):
    J=dict(JV[v]);k=J['PX']/400.;names=list(SG.ALL[v]);T={};r=lambda x:x*k
    def put(n,L,**o):
        if all(x in names for x in L):T[n]=(L,dict(dict(PX=J['PX'],open=1,q=0,dark=.6,fade=26*k+6,inner=1),**o))
    ring=lambda p,q:[[(p[0]+r(q)*math.cos(t),p[1]+r(q)*math.sin(t)) for t in np.linspace(0,2*np.pi,24,endpoint=False)]]
    if 'hip' in J:
        put('head',['head'],R=r(58),D=.13,open=0,ink=[('torso',7,70)])
        un=[quad(mid(J['neck'],J['top'],.16),mid(J['neck'],J['chest'],.6),r(44),r(70))]   # 턱 밑 목
        for s in 'RL':un.append(quad(mid(J['sh'+s],J['chest'],-.05),mid(J['sh'+s],J['belly'],.62),r(42),r(50)))
        put('torso',['torso'],R=r(96),D=.17,under=un,dark=.26,fade=9*k+3,open=0)
        put('gut',['gut'],R=r(56),D=.10,open=0,under=[quad(mid(J['belly'],J['chest'],.34),mid(J['waist'],J['hip'],.72),r(84),r(78))],dark=.62)
        put('hips',['hips'],R=r(46),D=.10,open=0,under=[quad(mid(J['hip'],J['waist'],.75),mid(J['hip'],J['waist'],-.35),r(74),r(50))],dark=.62)
        put('cab',['cab'],R=r(8),D=.004,open=0,q=0)
    for s in 'RL':
        if 'sh'+s in J:
            put('pad'+s,['pad'+s],R=r(52),D=.13,open=0,ink=[('torso',5,64),('arm'+s,5,64)])
            put('arm'+s,['arm'+s],R=r(44),D=.10,under=[quad(mid(J['sh'+s],J['el'+s],.05),mid(J['sh'+s],J['el'+s],1.0),r(34),r(24))],dark=.36,fade=12*k+3)
            put('fore'+s,['fore'+s],R=r(40),D=.085,under=wrist(v,s,16) if 'fore'+s in names and 'hand'+s in names else [],caps=[(*mid(J['el'+s],J['wr'+s],.12),r(25))],dark=.55,ink=[('arm'+s,6,70)])
            put('hand'+s,['hand'+s],R=r(30),D=.065,dark=.6,seam=ring(J['wr'+s],34),open=0)
        if 'hp'+s in J:
            put('thigh'+s,['thigh'+s],R=r(50),D=.11,under=[quad(mid(J['hp'+s],J['kn'+s],-.20),mid(J['hp'+s],J['kn'+s],.92),r(48),r(36))],dark=.55,ink=[('gut',6,64),('hips',6,64)])
            put('shin'+s,['shin'+s],R=r(46),D=.10,under=[quad(mid(J['kn'+s],J['an'+s],.0),mid(J['kn'+s],J['an'+s],1.02),r(30),r(28))],dark=.6,ink=[('thigh'+s,6,64)])
            put('foot'+s,['foot'+s],R=r(32),D=.08,open=3,caps=[(*mid(J['an'+s],J['to'+s],.0),r(30))],dark=.6,near=[('shin'+s,5)] if 'shin'+s in names else [])
    for n in ('tR','tH','tL','tE','tM'):put(n,[n],R=r(9),D=.004,open=0,q=0,dark=.8)
    return T
EDIT={}   # {(원화, 조각): 덧붙일 설정}
if os.path.exists(HERE9+'/edit.py'):exec(open(HERE9+'/edit.py').read())
SKIP={('FR','tE'),('S','tE')}
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));k['under']=[*k.get('under',()),*k.pop('under_add',())];own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    ext=k.pop('ext',18)
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v] and ext:   # 손목: 손 그림의 앞머리를 아래팔도 함께 가져 손이 돌아도 이음선이 보이지 않게
        own|=lab(v,'hand'+n[4])&(edt(~own)<=ext*JV[v]['PX']/400+2);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
    for q in k.pop('near',()):own|=lab(v,q[0])&(edt(~own)<=q[1]*JV[v]['PX']/400)      # 이웃 조각의 앞머리를 함께 가진다
    for q in k.pop('ink',()):      # 이웃과 맞닿은 자리의 먹선: 위에 얹히는 조각이 함께 가져, 관절이 꺾여도 밝은 테가 맨살로 드러나지 않게
        if q[0] in SG.ALL[v]:own|=lab(v,q[0])&(edt(~own)<=q[1]*JV[v]['PX']/400+1)&(pic(v)[...,:3].mean(2)<q[2] if len(q)>2 else True)
    a=pic(v);g=k.pop('gain',None);k.setdefault('sat0',1.);k.setdefault('desat',.06);lk=k.pop('like',None)
    if lk:   # 그늘에 든 조각의 빛깔을 같은 결의 또렷한 조각에 맞춘다(밝기 결은 살리고 평균과 폭만 옮긴다)
        q=lambda x,m:cv2.cvtColor(np.clip(x[m][:,:3],0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(np.float32);A,Bq=q(a,own),q(pic(lk[0]),lab(*lk));ink=lambda z:z[z[:,0]>34];m0,s0,m1,s1=ink(A).mean(0),ink(A).std(0),ink(Bq).mean(0),ink(Bq).std(0);w=np.clip((A[:,:1]-14)/26,0,1);N=(A-m0)*np.clip(s1/np.maximum(s0,1),.7,1.7)+m1;N=A*(1-w)+N*w;a=a.copy();a[own,:3]=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0]
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    # 필요한 네모만 잘라 넘긴다(빠르게)
    H,W=own.shape;ys,xs=np.where(own);P=[q for m in ('under','fillp','add','keep') for q in k.get(m,())];X=[xs.min(),xs.max()]+[x for q in P for x,_ in q]+[c[0]+z*c[2] for c in k.get('caps',()) for z in (-1,1)];Y=[ys.min(),ys.max()]+[y for q in P for _,y in q]+[c[1]+z*c[2] for c in k.get('caps',()) for z in (-1,1)]
    m=int(46*JV[v]['PX']/400);x0,x1,y0,y1=max(0,int(min(X))-m),min(W,int(max(X))+m),max(0,int(min(Y))-m),min(H,int(max(Y))+m);t=lambda q:[(x-x0,y-y0) for x,y in q]
    for q in ('under','fillp','add','keep','drop','seam','qsrc'):
        if q in k:k[q]=[t(z) for z in k[q]]
    if 'caps' in k:k['caps']=[(c[0]-x0,c[1]-y0,c[2]) for c in k['caps']]
    if 'ucopy' in k:k['ucopy']=[(t(z),*o) for z,*o in k['ucopy']]
    p=make(a[y0:y1,x0:x1].copy(),own[y0:y1,x0:x1],name=f'{n}_{v}',**k);p['x0']+=x0;p['y0']+=y0;return p
import hashlib,pickle
os.makedirs(OUT9+'/cache',exist_ok=True);CODE=open(HERE9+'/../r1592/piece.py','rb').read()
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};fn=k.get('clean');src=''
    if callable(fn):import inspect;src=inspect.getsource(fn)
    h=hashlib.md5(CODE+repr(('rc2',v,n,L,sorted((a,b if not callable(b) else src) for a,b in k.items()),SG.ALL[v],*([RELAB[v]] if v in RELAB else []))).encode()).hexdigest();f=OUT9+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[(v,n) for v in (vs or JV) for n in table(v) if (v,n) not in SKIP]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
