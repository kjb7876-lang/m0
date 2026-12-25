"""종이 왕 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 접힌 종이 단마다 밝은 모서리에서 똑 끊기게, 뒤에 깔린 쪽은 같은 종이 결로 메운다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import seg as SG
from piece import *
from paths51 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
cv2.setNumThreads(1)
from joints import V as JV
import os,math
PIC={};LAB={}
def pic(v):
    if v not in PIC:PIC[v]=SG.art(v)
    return PIC[v]
# 앞에서 뒤로: 위에 덮인 조각의 아래 가장자리 그늘은 밑 조각의 것
ORD=['handL','foreL','handR','foreR','ribL2','ribL1','ribR','crown','head','hairR','mane','wing','armL','capeL','armR','torso','robe','thighR','thighL','shinR','shinL','footR','footL','skM','skR','skL','skB','body']
PAPER={'torso','armR','robe','skR','skL','skM','wing','mane','hairR','capeL','head','armL'}
def crisp(a,n,l,T=22.,deep=9):
    """덮인 종이 단의 아래 그늘(먹빛)은 밑에 깔린 조각으로 넘긴다: 단의 가장자리가 밝은 접힌 모서리에서 똑 끊긴다"""
    L=cv2.GaussianBlur(cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB)[...,0].astype(np.float32)*100/255,(0,0),.8);dk=L<T;k3=np.ones((3,3),np.uint8);l=l.copy();R={x:i for i,x in enumerate(ORD)}
    for i,x in sorted(enumerate(n),key=lambda q:R[q[1]]):
        if x not in PAPER:continue
        for j,y in enumerate(n):
            if R[y]<=R[x]:continue
            m=l==j
            for _ in range(deep):
                g=(cv2.dilate(m.astype(np.uint8),k3)>0)&(l==i)&dk
                if not g.any():break
                l[g]=j;m|=g
    return l
from fix import FIX
def fixed(v,N,l):
    for x,P in FIX.get(v,()):l[(poly(P,l.shape)>.5)&(l>=0)]=N.index(x)
    return l
def lab(v,n):
    if v not in LAB:
        import hashlib;f=f"{OUT}/cache/lab_{v}_{hashlib.md5((repr((SG.ALL[v],FIX.get(v)))+str(os.path.getmtime(f'{OUT}/{v}_lab.npz'))).encode()).hexdigest()[:12]}.npz"      # 다듬은 번호 그림은 디스크에 두고 다시 쓴다
        if not os.path.exists(f):z=np.load(f'{OUT}/{v}_lab.npz');N=[str(x) for x in z['n']];np.savez(f,n=np.array(N),l=fixed(v,N,SG.tidy(crisp(pic(v),N,z['l']),len(N))).astype(np.int8))
        z=np.load(f);LAB[v]=([str(x) for x in z['n']],z['l'])
    a,l=LAB[v];return l==a.index(n)
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def wrist(v,s,d=20):
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d*JV[v]['PX']/400+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]
DROP=set()
def table(v):
    J=dict(JV[v]);k=J['PX']/456.;names=list(SG.ALL[v]);T={};r=lambda x:x*k
    def put(n,L,**o):
        if all(x in names for x in L):T[n]=(L,dict(dict(PX=J['PX'],open=0,q=1,dark=.66,fade=34*k+4,inner=1),**o))
    g=lambda *P:[[tuple(map(float,p)) for p in q] for q in P]
    if v=='BA':J.update({k+'R':J[k+'R'] for k in ('sh','el','wr','tp')})
    put('crown',['crown'],R=r(24),D=.05)
    if 'neck' in J:put('head',['head'],R=r(60),D=.11,open=1,dark=.8,under=g(quad(mid(J['neck'],J['top'],.12),mid(J['neck'],J['top'],.45),r(16),r(30))))
    for s in 'RL':
        if 'sh'+s not in J:continue
        put('arm'+s,['arm'+s],R=r(40),D=.07,under=g(quad(mid(J['sh'+s],J['el'+s],-.18),mid(J['sh'+s],J['el'+s],.6),r(30),r(26))),dark=.6)
        put('fore'+s,['fore'+s],R=r(26),D=.05,under=g(quad(mid(J['el'+s],J['wr'+s],-.10),mid(J['el'+s],J['wr'+s],.95),r(18),r(10)))+(wrist(v,s,14) if 'fore'+s in names and 'hand'+s in names else []),dark=.62)
        put('hand'+s,['hand'+s],R=r(18),D=.035,open=0,dark=.7)
        if 'hp'+s in J:
            put('thigh'+s,['thigh'+s],R=r(34),D=.06,under=g(quad(mid(J['hp'+s],J['kn'+s],.22),mid(J['hp'+s],J['kn'+s],.96),r(26),r(22))),dark=.66)
            put('shin'+s,['shin'+s],R=r(30),D=.06,under=g(quad(mid(J['kn'+s],J['an'+s],-.05),mid(J['kn'+s],J['an'+s],.30),r(15),r(11))),dark=.78)
            put('foot'+s,['foot'+s],R=r(26),D=.05,open=2,caps=[(*mid(J['an'+s],J['kn'+s],.05),r(13))],dark=.75)
    if v in('S','B'):
        put('torso',['torso'],R=r(60),D=.08,dark=.58);put('robe',['robe'],R=r(70),D=.07,dark=.72,under=g(quad(mid(J['waist'],J['belly'],.55),mid(J['waist'],J['hip'],.6),r(24),r(60))))
        put('wing',['wing'],R=r(50),D=.06,dark=.7)
        put('mane',['mane'],R=r(36),D=.05,dark=.7)
        put('skR',['skR'],R=r(60),D=.05,dark=.7,under=g(quad(mid(J['c0'][0],J['hip'],.35),mid(J['c0'][0],J['c0'][1],.8),r(44),r(56))))
        put('skL',['skL'],R=r(60),D=.05,dark=.7,under=g(quad(mid(J['c2'][0],J['hip'],.35),mid(J['c2'][0],J['c2'][1],.8),r(40),r(50))))
        put('skM',['skM'],R=r(50),D=.05,dark=.7,under=g(quad(mid(J['c3'][0],J['hip'],.6),mid(J['c3'][0],J['c3'][1],.6),r(34),r(44))))
        put('skB',['skB'],R=r(70),D=.04,dark=.5,q=0,under=g(quad(mid(J['c4'][0],J['hip'],.5),J['c4'][1],r(80),r(150)),quad(mid(J['c4'][0],J['c4'][1],.8),mid(J['c4'][1],J['c4'][2],.55),r(140),r(165))))
        for n,c in (('hairR','hr'),('capeL','cp')):
            if n in names:put(n,[n],R=r(30),D=.04,dark=.62,under=g(quad(mid(J[c][0],J[c][1],-.22),mid(J[c][0],J[c][1],.5),r(18),r(18))))
    for n in ('ribR','ribL1','ribL2'):put(n,[n],R=r(14),D=.02,dark=.7)
    return T
# 떨어지는 조각: 원화의 찢긴 자락 끝을 오린 것(원화, 테두리 점, 크기 m). 넷째는 먹이 번진 자리
CHIP=dict(sc0=('S',[(250,770),(296,742),(330,788),(296,836),(262,820)],.10),sc1=('S',[(690,470),(706,468),(722,530),(704,604),(692,548)],.12),sc2=('S',[(742,800),(796,846),(812,900),(760,872),(728,838)],.085),sc3=('S',[(596,502),(660,520),(676,566),(628,592),(584,560)],.11))
EDIT={}
exec(open(HERE+'/edit.py').read())
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    q=JV[v]['PX']/456
    if k.pop('skin',0):      # 큰 손과 겹소매: 사이로 보이는 어두운 치마 부스러기를 떼고, 속 먹선은 메워 둔다
        from scipy.ndimage import binary_fill_holes
        g=cv2.GaussianBlur(pic(v)[...,:3].mean(-1),(0,0),1.6);own=binary_fill_holes(cv2.morphologyEx((own&(g>84)).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))>0)&own
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v]:
        own|=lab(v,'hand'+n[4])&(edt(~own)<=12*q+2);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
    k.setdefault('sat0',1.);k.setdefault('desat',.06);return make(pic(v),own,name=f'{n}_{v}',**k)
import hashlib,pickle
os.makedirs(OUT+'/cache',exist_ok=True);import inspect
CODE=open(HERE+'/../r1592/piece.py','rb').read()+''.join(inspect.getsource(f) for f in (crisp,fixed,lab,wrist,quad,get)).encode()
def key(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};h=hashlib.md5(CODE+repr((v,n,L,sorted((a,repr(b)) for a,b in k.items() if not callable(b)),SG.ALL[v],FIX.get(v))).encode()).hexdigest();return f'{OUT}/cache/{n}_{v}_{h[:12]}.pkl'
def one(q):
    v,n=q;f=key(q)
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def need(q):return f'{q[1]}_{q[0]}' not in DROP
def allp(vs=None):
    from multiprocessing import Pool
    Q=[q for q in ((v,n) for v in (vs or [x for x in SG.ALL]) for n in table(v)) if need(q)]
    if os.environ.get('QUICK'):      # 미리보기: 이미 지어 둔 가장 새 조각을 그대로 쓴다
        import glob;D={}
        for v,n in Q:F=[f for f in glob.glob(f'{OUT}/cache/{n}_{v}_*.pkl') if os.path.basename(f).rsplit('_',1)[0]==f'{n}_{v}'];D[f'{n}_{v}']=pickle.load(open(max(F,key=os.path.getmtime),'rb'))
        return D
    N9=[q for q in Q if not os.path.exists(key(q))];D=dict(one(q) for q in Q if q not in N9)
    if N9:
        try:
            for v in {q[0] for q in N9}:lab(v,next(iter(SG.ALL[v])))
        except KeyError:pass      # 나눈 번호 그림에 없는 이름만 있을 때
        with Pool(int(os.environ.get("NP","3"))) as p:D.update(p.imap_unordered(one,N9,chunksize=1))
    return {f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
