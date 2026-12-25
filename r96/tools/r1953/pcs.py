"""백색 사수 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 총이나 팔이 가로지른 자리는 같은 천 결로 잇고, 관절 뒤는 같은 원화 결로 메운다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import seg as SG
from joints import V as JV
import piece as _PC
from piece import *
cv2.setNumThreads(1)
from paths953 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
import os,math,hashlib,pickle,inspect
PIC={};LAB={}
def pic(v):
    if v not in PIC:PIC[v]=SG.art(v)
    return PIC[v]
def lab(v,n):
    if v not in LAB:z=np.load(f'{OUT}/{v}_lab.npz');LAB[v]=([str(x) for x in z['n']],z['l'])
    a,l=LAB[v];return l==a.index(n)
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def ell(c,a,b=None,rot=0,n=24):
    t=np.linspace(0,2*np.pi,n,endpoint=False);b=b or a;x=a*np.cos(t);y=b*np.sin(t);r=math.radians(rot);return [(c[0]+x[i]*math.cos(r)-y[i]*math.sin(r),c[1]+x[i]*math.sin(r)+y[i]*math.cos(r)) for i in range(n)]
def wrist(v,s,d=20):
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d)&(edt(B)>2.);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>30]
WANT=dict(S=('head','torso','paul','armR','foreR','handR','handL','skN','thighL','shinL','footL'),A=('torso','paul','armR','foreR','handR','foreL','handL','wpn','pel','skN'),R=('thighR','shinR','footR'),L=('cap','armL','foreL','handL','skL','torso'))
CROSS=dict(torso=('wpn','foreR','handR','armR','paul','armL'),skN=('foreR',),armL=('wpn','handR','foreR'),foreL=('wpn',))
def table(v):
    J=JV[v];T={}
    def put(n,**o):
        if n in WANT[v]:T[n]=([n],dict(dict(PX=J['PX'],open=0,q=1,dark=.66,fade=30,inner=1),**o))
    put('head',R=40,D=.10,open=0,dark=.6)
    put('torso',R=54,D=.09,dark=.72)
    put('paul',R=34,D=.07);put('cap',R=26,D=.06)
    put('pel',R=44,D=.08,under=[quad(mid(J['waist'],J['hip'],.0),(J['hip'][0]+2,J['hip'][1]+34),40,34)],dark=.7)
    put('skN',R=44,D=.05,dark=.8);put('skL',R=44,D=.05,dark=.8);put('skF',R=44,D=.04,dark=.8)
    put('wpn',R=16,D=.03,dark=.55)
    for s in 'RL':
        put('arm'+s,R=28,D=.07,under=[quad(mid(J['sh'+s],J['el'+s],-.10),mid(J['sh'+s],J['el'+s],.4),15,16),quad(mid(J['sh'+s],J['el'+s],.55),mid(J['sh'+s],J['el'+s],1.0),14,12)],dark=.95)
        put('fore'+s,R=24,D=.06,under=[quad(mid(J['el'+s],J['wr'+s],-.02),mid(J['el'+s],J['wr'+s],.3),12,14)],dark=.95)
        put('hand'+s,R=16,D=.035,open=1,dark=.7)
        put('thigh'+s,R=34,D=.08,under=[quad(mid(J['hp'+s],J['kn'+s],-.10),mid(J['hp'+s],J['kn'+s],1.0),30,24)],dark=.62)
        put('shin'+s,R=26,D=.07,under=[quad(mid(J['kn'+s],J['an'+s],-.05),mid(J['kn'+s],J['an'+s],1.0),20,15)],dark=.7)
        put('foot'+s,R=20,D=.05,caps=[(*mid(J['an'+s],J['kn'+s],.03),17)],dark=.7)
    return T
EDIT={}
exec(open(HERE+'/edit.py').read())
def sleeve(a,own,under,hole):
    """소매의 관절 속: 민무늬 외투 천을 소매와 같은 밝기로 깔아 굽힌 팔꿈치가 끊겨 보이지 않게 한다"""
    import comp
    a=a.copy();H,W=own.shape;U=np.zeros((H,W),bool)
    for q in under:U|=poly(dense(q),(H,W))>.5
    A=own|U;L=a[...,:3].mean(-1);z=own&(L>120);t=np.percentile(a[...,:3][z],62,axis=0);m,d=comp.cloth(H,W,5);c=t+d*1.25;e=edt(A);c=c*(.80+.20*np.clip(e/8,0,1)**.7)[...,None];f=U&~own;w=cv2.GaussianBlur((own).astype(np.float32),(0,0),1.8)[...,None];r=own&(edt(own)<4)&U;a[f,:3]=c[f];a[r,:3]=(a[...,:3]*w+c*(1-w))[r];a[f,3]=255
    return a,A
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v]:own|=lab(v,'hand'+n[4])&(edt(~own)<=8);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0
    a=pic(v);cr=k.pop('cross',CROSS.get(n,()))
    if cr:
        w=np.zeros_like(own)
        for x in cr:
            if x in SG.ALL[v]:w|=lab(v,x)
        e=k.pop('gap',30);own=own&~(edt(~w)<=1.5);k['hole']=(cv2.morphologyEx(np.pad(own,e*2).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1)))[2*e:-2*e,2*e:-2*e]>0)&(edt(~w)<=3)&(a[...,3]>40)
    k.pop('gap',0);pre=k.pop('pre',None)
    if pre:a=pre(a.copy(),own)
    if isinstance(a,tuple):a,own=a
    if n[:3]=='arm' or n[:4]=='fore':a,own=sleeve(a,own,k.pop('under',()),k.get('hole'));k['under']=();k['q']=0
    k.setdefault('sat0',1.);k.setdefault('desat',.06);return make(a,own,name=f'{n}_{v}',**k)
CODE=open(_PC.__file__,'rb').read()+''.join(inspect.getsource(f) for f in (lab,wrist,quad,ell,sleeve,get)).encode();os.makedirs(OUT+'/cache',exist_ok=True)
def key(b):return inspect.getsource(b) if callable(b) else repr(b)
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};h=hashlib.md5(CODE+repr((v,n,L,sorted((a,key(b)) for a,b in k.items()),SG.ALL[v])).encode()).hexdigest();f=OUT+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[(v,n) for v in (vs or SG.ALL) for n in table(v)]
    for v in {q[0] for q in Q}:lab(v,SG.ALL[v] and next(iter(SG.ALL[v])))
    with Pool(int(os.environ.get('NP','4'))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    o={f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q}
    if vs is None:import comp;o.update(comp.extra())
    return o
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D))
