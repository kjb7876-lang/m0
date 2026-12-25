"""재판관 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 종이 겹옷은 접힌 단마다 밝은 모서리에서 똑 끊기게, 뒤에 깔린 쪽은 같은 종이 결로 메운다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import seg as SG
from piece import *
from paths50 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
cv2.setNumThreads(1)
from joints import V as JV
import os,math
PIC={};LAB={}
def pic(v):
    if v not in PIC:PIC[v]=SG.art(v)
    return PIC[v]
# 앞에서 뒤로: 위에 덮인 조각의 아래 가장자리 그늘은 밑 조각의 것
ORD=['handR','wpn','foreR','head','handL','foreL','armL','torso','armR','cape','robe','skR','skL','skM','thighR','shinR','footR','thighL','shinL','footL','skB','haL','haR']
PAPER={'torso','armR','cape','robe','skR','skL','skM','foreR','armL'}
def crisp(a,n,l,T=15.5,deep=15):
    """덮인 종이 단의 아래 그늘(먹빛)은 밑에 깔린 조각으로 넘긴다: 단의 가장자리가 밝은 접힌 모서리에서 똑 끊긴다"""
    L=cv2.GaussianBlur(cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB)[...,0].astype(np.float32)*100/255,(0,0),.8);dk=L<T;k3=np.ones((3,3),np.uint8);l=l.copy();R={x:i for i,x in enumerate(ORD)}
    for i,x in sorted(enumerate(n),key=lambda q:R[q[1]]):
        if x not in PAPER:continue
        for j,y in enumerate(n):
            if R[y]<=R[x] or y in('haL','haR'):continue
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
    if v not in LAB:z=np.load(OUT+f'/{v}_lab.npz');N=[str(x) for x in z['n']];LAB[v]=(N,fixed(v,N,SG.tidy(crisp(pic(v),N,z['l']),len(N))))
    a,l=LAB[v];return l==a.index(n)
def labc(a):q=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);return q[...,0],q[...,1]-128,q[...,2]-128
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def wrist(v,s,d=20):
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d*JV[v]['PX']/400+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]
DROP={f'wpn_{v}' for v in ('S','SP','SA')}
CROSS=('robe','rob2','skR','skL','skM','torso','armR','arF','cape','armL','foreL')      # 의사봉이나 손이 가로지르는 조각: 끊긴 두 쪽을 잇는다
def table(v):
    J=dict(JV[v]);k=J['PX']/330.;names=list(SG.ALL[v]);T={};r=lambda x:x*k
    def put(n,L,**o):
        if all(x in names for x in L):T[n]=(L,dict(dict(PX=J['PX'],open=0,q=1,dark=.62,fade=26*k+6,inner=1),**o))
    ring=lambda p,q:[[(p[0]+r(q)*math.cos(t),p[1]+r(q)*math.sin(t)) for t in np.linspace(0,2*np.pi,24,endpoint=False)]]
    put('head',['head'],R=r(46),D=.10,open=1)
    put('haL',['haL'],R=r(20),D=.02);put('haR',['haR'],R=r(20),D=.02)
    put('torso',['torso'],R=r(44),D=.08,under=[quad(mid(J['neck'],J['top'],.30),mid(J['neck'],J['chest'],.75),r(34),r(52))],dark=.55)
    put('cape',['cape'],R=r(40),D=.05,under=[quad(mid(J['cp'][0],J['neck'],.2),J['cp'][1],r(34),r(26))],dark=.6)
    put('robe',['robe'],R=r(60),D=.07,under=[quad(mid(J['neck'],J['chest'],.35),J['belly'],r(44),r(58)),quad(J['belly'],J['hip'],r(56),r(50))],dark=.72)
    put('skR',['skR'],R=r(44),D=.05,under=[quad(mid(J['c0'][0],J['waist'],.55),J['c0'][1],r(46),r(48))],dark=.62)
    put('skL',['skL'],R=r(44),D=.05,under=[quad(mid(J['c2'][0],J['waist'],.45),J['c2'][1],r(40),r(26))],dark=.62)
    put('skM',['skM'],R=r(50),D=.05,under=[quad(mid(J['c3'][0],J['hip'],.8),J['c3'][1],r(52),r(50))],dark=.66)
    put('skB',['skB'],R=r(60),D=.04,under=[quad(mid(J['hip'],J['waist'],.0),J['c4'][1],r(92),r(120)),quad(J['c4'][0],mid(J['c4'][1],J['c4'][2],.72),r(110),r(112))],dark=.5)
    for s in 'RL':
        put('arm'+s,['arm'+s],R=r(40),D=.08,under=[quad(mid(J['sh'+s],J['el'+s],-.22),mid(J['sh'+s],J['el'+s],.55),r(34),r(34))],dark=.55)
        put('fore'+s,['fore'+s],R=r(26),D=.05,under=[quad(mid(J['el'+s],J['wr'+s],-.05),mid(J['el'+s],J['wr'+s],.95),r(20),r(13))]+(wrist(v,s,3 if (v,s)==('S','R') else 14) if 'fore'+s in names and 'hand'+s in names else []),dark=.5)
        put('hand'+s,['hand'+s],R=r(18),D=.035,open=1,dark=.7)
        put('thigh'+s,['thigh'+s],R=r(36),D=.07,under=[quad(mid(J['hp'+s],J['kn'+s],-.05),mid(J['hp'+s],J['kn'+s],1.0),r(34),r(28))],dark=.6)
        put('shin'+s,['shin'+s],R=r(32),D=.07,under=[quad(mid(J['kn'+s],J['an'+s],-.06),mid(J['kn'+s],J['an'+s],.96),r(25),r(19))],dark=.75)
        put('foot'+s,['foot'+s],R=r(26),D=.05,open=3,caps=[(*mid(J['an'+s],J['to'+s],.04),r(19)),(*mid(J['an'+s],J['kn'+s],.10),r(17))],dark=.7)
    put('wpn',['wpn'],R=r(46),D=.07,open=0,dark=.6)
    if v=='SP':put('rob2',['robe'],R=r(60),D=.07,under=[quad(mid(J['neck'],J['chest'],.35),mid(J['chest'],J['belly'],.8),r(44),r(56))],drop=[[(300,300),(396,300),(396,440),(300,440)],[(300,430),(434,430),(441,520),(446,640),(300,640)],[(462,422),(486,422),(486,448),(462,448)]],open=2,dark=.72)      # 등판: 앞섶 두 폭만 남긴다
    if v=='S7':put('arF',['armR'],R=r(40),D=.08,under=T['armR'][1]['under'],dark=.55,drop=[[(225,376),(240,340),(312,334),(309,352),(292,366),(268,388),(256,402),(240,404)],[(320,458.5),(343,461),(343,472),(320,472)]])      # 앞에서 쓰는 소매: 뒤쪽 그늘진 폭은 옷깃 뒤로 삐져나와 뺀다
    if v=='S':put('col',['torso'],R=r(44),D=.07,drop=[[(437,200),(700,200),(700,520),(437,520)],[(290,352),(437,352),(437,420),(290,420)]],open=1,dark=.8,q=0)
    return T
CHIP=dict(pk0=('S',[(302,521),(287,547),(264,579),(245,604),(198,626),(214,597),(240,553),(263,535)],.52),pk1=('SP',[(371,477),(344,541),(293,554),(326,508)],.42),pk2=('S',[(322,574),(350,563.5),(347.5,609)],.28),pk3=('SP',[(301,590),(298,630),(276,665),(240,706),(258,667),(281,625)],.48))      # 흩날리는 종이칼: 겹옷 단의 뾰족한 끝(원화, 둘레, 크기 m)
EDIT={}
exec(open(os.path.join(HERE,'edit.py')).read())
def pull(a):
    """S 치마 가운데: 겹옷에 가렸던 (365~482, 552~664) 를 바로 아래 폭의 결을 위로 끌어올려 채운다. 모이는 기울기까지 따라간다"""
    a=a.copy();Y=664;x0=np.arange(330,500,.25);s=np.interp(x0,[372,432,477],[.156,.095,-.01]);z=np.zeros(a.shape[:2],bool);xs=np.arange(330,500)
    for y in range(552,Y):
        q=np.interp(xs,x0+s*(Y-y),x0);r=Y+(Y-y)*.22;i=int(r);f=r-i;row=a[i,:,:3]*(1-f)+a[i+1,:,:3]*f;c=np.stack([np.interp(q,np.arange(a.shape[1]),row[:,j]) for j in range(3)],1);m=(q>366)&(q<475.5);u=np.clip((Y-y)/90.,0,1);a[y,xs[m],:3]=c[m]*(1-.34*u);a[y,xs[m],3]=255;z[y,xs[m]]=True
    return a,z
def bridge(a,G=(((330,380),(302,560)),((372,380),(330,560)),((396,380),(355,560)),((412.5,380),(404.5,560)),((446,380),(462.5,560)),((472.5,380),(492.5,560)),((505,380),(528,560))),U=((338,481.5),(512,427)),L=((338,516),(512,478)),X=(352,497)):
    """S 앞섶: 의사봉 자루가 가로지른 띠를, 접힌 폭의 줄(G)을 따라 위아래 결을 곧게 이어 채운다. 결 조각 메움은 자루를 치우면 비스듬한 이음선이 보인다"""
    a=a.copy();S=a.copy();z=np.zeros(a.shape[:2],bool);ln=lambda P,x:P[0][1]+(x-P[0][0])*(P[1][1]-P[0][1])/(P[1][0]-P[0][0]);k=np.arange(len(G));gx=lambda y:np.array([p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]) for p,q in G])
    S3=cv2.GaussianBlur(S[...,:3],(0,0),.6)
    def smp(u,P,d):
        x=np.interp(u,k,gx(460.))
        for _ in range(3):y=ln(P,x)+d;x=np.array([np.interp(q,k,gx(v)) for q,v in zip(u,y)])
        return cv2.remap(S3,x[None].astype(np.float32),y[None].astype(np.float32),cv2.INTER_LINEAR)[0]
    for y in range(int(min(U[1][1],U[0][1])),int(max(L[0][1],L[1][1]))+1):
        x=np.arange(X[0],X[1]+1);t=(y-ln(U,x))/(ln(L,x)-ln(U,x));m=(t>=0)&(t<=1);x=x[m]
        if not len(x):continue
        u=np.interp(x,gx(float(y)),k);s=t[m][:,None];s=s*s*(3-2*s);c=(smp(u,U,-5)*.5+smp(u,U,-9)*.5)*(1-s)+(smp(u,L,3)*.5+smp(u,L,7)*.5)*s;a[y,x,:3]=c;a[y,x,3]=255;z[y,x]=True
    return a,z
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    q=JV[v]['PX']/330
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v]:
        own|=lab(v,'hand'+n[4])&(edt(~own)<=12*q+2);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
    if n=='wpn':own=own&(poly(WPN,own.shape)>.5) if v=='S7' else own
    if n in CROSS and k.pop('cross',1):
        w=np.zeros_like(own)
        for x in ('wpn','handR','foreR','handL','foreL')+(('head',) if n=='torso' else ()):
            if x in SG.ALL[v] and x!=n:w|=lab(v,x)
        e=int(k.pop('gap',34)*q);own=own&~(edt(~w)<=1.5*q);k['hole']=(cv2.morphologyEx(np.pad(own,e*2).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1)))[2*e:-2*e,2*e:-2*e]>0)&(edt(~w)<=2*q+1)&(pic(v)[...,3]>40)
    k.pop('cross',0);k.pop('gap',0)
    a=pic(v)
    if v=='S' and n in ('skM','robe'):a,z=(pull if n=='skM' else bridge)(a);own|=z;k['hole']=k['hole']&~z
    if n in ('rob2','arF') or (v,n)==('S','robe'):
        for P in k['drop']:k['hole']&=poly(P,own.shape)<.5
    if n=='wpn':a=a.copy();a[536:584,328:394]=a[536:584,394:460];own[541:577,328:394]=True   # 손에 가렸던 자루: 오른쪽 눈금 자리를 옮겨 잇는다
    g=k.pop('gain',None);k.setdefault('sat0',1.);k.setdefault('desat',.06)
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    return make(a,own,name=f'{n}_{v}',**k)
import hashlib,pickle
os.makedirs(OUT+'/cache',exist_ok=True);import inspect
CODE=open(os.path.join(HERE,'../r1592/piece.py'),'rb').read()+''.join(inspect.getsource(f) for f in (crisp,fixed,lab,wrist,quad,pull,bridge,get)).encode()      # 이 조각들을 만드는 함수만: 표나 한 조각을 고칠 때 나머지는 다시 짓지 않는다
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};h=hashlib.md5(CODE+repr((v,n,L,sorted((a,repr(b)) for a,b in k.items() if not callable(b)),SG.ALL[v],FIX.get(v))).encode()).hexdigest();f=OUT+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
import comp as CP
def extra():
    """앞·뒤에만 쓰는 지은 조각"""
    o={}
    for n,f,R,Dp in (('head_hF',CP.hoodF,46,.10),('head_hB',CP.hoodB,60,.09),('foot_bt',CP.boot,22,.05),('gav_gF',CP.gavF,46,.07)):a=f();o[n]=make(a,a[...,3]>120,330.,R=R,D=Dp,name=n,q=0)
    return o
def need(q):return f'{q[1]}_{q[0]}' not in DROP
def allp(vs=None):
    from multiprocessing import Pool
    Q=[q for q in ((v,n) for v in (vs or [x for x in JV if x in SG.ALL]) for n in table(v)) if need(q)]
    for v in {q[0] for q in Q}:lab(v,'head')
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {**{f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q},**(extra() if vs is None else {})}
# ==== end
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
