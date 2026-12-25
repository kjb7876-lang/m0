"""첫 번째 나팔 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 청동 나팔은 손에 가렸던 자리를 같은 청동 결로, 누더기는 같은 천 결로 메운다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import seg as SG
from piece import *
from paths952 import OUT,ART,SRC,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
cv2.setNumThreads(1)
import piece as _pc
_q0=_pc.quilt
def quilt(a,ok,fill,b=26,step=11,src=None,near=.0016,seed=0):
    """넓은 자리는 큰 조각보로 빠르게: 메울 자리 둘레 160칸 안의 결만 쓴다"""
    n=int((fill&~ok).sum());b,step=(26,11) if n<3500 else (36,17) if n<12000 else (48,25);ys,xs=np.where(fill)
    if not len(ys):return None
    H,W=fill.shape;q=90 if n>3500 else 120;y0,y1,x0,x1=max(ys.min()-q,0),min(ys.max()+q,H),max(xs.min()-q,0),min(xs.max()+q,W);c=(slice(y0,y1),slice(x0,x1));z=_q0(a[c],ok[c],fill[c],b,step,None if src is None else src[c],near,seed)
    if z is None:return _q0(a,ok,fill,26,14,src,near,seed)
    o=np.clip(a,0,255).astype(np.float32).copy();o[c]=z;return o
_pc.quilt=quilt
from joints import V as JV
import os,math,inspect,hashlib,pickle
PIC={};LAB={}
def pic(v):
    if v not in PIC:PIC[v]=SG.art(v)
    return PIC[v]
FIX={}
exec(open(HERE+'/fix.py').read())
def fixed(v,N,l):
    for x,P in FIX.get(v,()):l[(poly(P,l.shape)>.5)&(l>=0)]=N.index(x)
    return l
def lab(v,n):
    if v not in LAB:z=np.load(OUT+f'/{v}_lab.npz');N=[str(x) for x in z['n']];LAB[v]=(N,fixed(v,N,SG.tidy(z['l'].copy(),len(N))))
    a,l=LAB[v];return l==a.index(n)
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
DROP={f'{n}_{v}' for v in ('SA','SB','SC','SL','SD') for n in ('wpn','armR','foreR','handR','handL','foreL')}|{'pipe_SA','wpn_FA','wpn_BA','handR_FA','handL_FA','armR_F','armL_F','armR_FA','armL_FA'}
HANDS=('foreR','handR','armR','handL')
CROSS={'body':('armR','foreR','handR'),'kC':('foreR','handR'),'kL':('foreR',),'bB':('armR','foreR'),'kR':('handR','foreL'),'wpn':('handR','handL')}      # 팔이 가로지르는 조각: 끊긴 두 쪽을 잇는다
def table(v):
    J=dict(JV[v]);k=J['PX']/450.;names=list(SG.ALL[v]);T={};r=lambda x:x*k
    def put(n,L=None,**o):
        L=L or [n]
        if all(x in names for x in L) and f'{n}_{v}' not in DROP:T[n]=(L,dict(dict(PX=J['PX'],open=0,q=1,dark=.70,fade=30*k+6,inner=1),**o))
    put('head',R=r(56),D=.09,open=1,under=[quad(mid(J['neck'],J['top'],.45),mid(J['neck'],J['chest'],.35),r(36),r(52))] if 'top' in J else [])
    put('cowl',R=r(40),D=.05,under=[quad(mid(J['neck'],J['top'],.18),mid(J['neck'],J['chest'],.6),r(48),r(62))])
    put('pipe',R=r(20),D=.05,dark=.8,open=1)
    put('wpn',R=r(130),D=.20,dark=.9)
    put('body',R=r(90),D=.05,dark=.62)
    for s in 'RL':
        put('arm'+s,R=r(34),D=.07,under=[quad(mid(J['sh'+s],J['el'+s],-.05),mid(J['sh'+s],J['el'+s],1.02),r(22),r(14))],dark=.75)
        put('fore'+s,R=r(20),D=.04,under=[quad(mid(J['el'+s],J['wr'+s],-.04),mid(J['el'+s],J['wr'+s],1.06),r(15),r(12))],dark=.75)
        put('hand'+s,R=r(18),D=.035,open=1,dark=.8)
    for n,D in (('bA',.05),('bB',.05),('bC',.05),('kL',.04),('kC',.07),('kR',.05),('kM',.04),('kB',.04),('rA',.05),('rB',.05)):put(n,R=r(60),D=D,dark=.66)
    if v!='S':
        c=lambda a:J[a][0];side=v[0]=='S'
        def U(n,*q):
            if n in T:T[n][1]['under']=list(q)
        to=lambda a,b,t,w0,w1:quad(c(a),mid(c(a),J[b],t),r(w0),r(w1))
        U('bA',to('cA','chest',.8 if side else .55,40,60));U('bB',to('cB','belly' if side else 'waist',.8 if side else .6,55,72));U('bC',to('cC','hip',.8 if side else .7,50,68));U('kC',to('cM','belly',1.,72,66) if side else quad(mid(J['hip'],J['waist'],.8),mid(J['belly'],J['chest'],.9),r(104),r(100)));U('kB',to('cT','hip',.9,100,112))
        if 'body' in T:T['body'][1]['dark']=.42
        U('body',quad(mid(J['neck'],J['chest'],.2),mid(J['waist'],J['hip'],.6),r(62),r(90)))
        if side:U('kL',to('cL','waist',.8,36,44));U('kR',to('cR','waist',.7,40,46));U('kM',to('cK','hip',.9,55,62))
        else:U('rA',to('cR','chest',.5,46,60));U('rB',to('cK','waist',.6,60,76))
        if v[0]=='F':
            U('bB',to('cR','waist',.6,55,72))      # 앞모습에서는 오른쪽 어깨 누더기가 cB(허리에 달린 사슬), 왼쪽 옆구리가 cR 을 쓴다
            U('head',quad(mid(J['neck'],J['top'],.3),mid(J['neck'],J['belly'],.6),r(56),r(104)));U('pipe');U('armR');U('armL')
            if 'head' in T:T['head'][1]['dark']=.28
            if v=='F':U('pipe',quad((326,205),(304,304),r(17),r(17)))
            else:U('pipe',quad((386,176),(354,300),r(18),r(18)))
        if v[0]=='B':U('bA',to('cA','chest',.5,28,32));U('rA',to('cR','chest',.45,28,32))
        if v in PIPE:(a,b),(d,e)=PIPE[v];U('pipe',quad(a,b,r(17),r(20)),quad(d,e,r(15),r(13)))
    return T
PIPE=dict(SB=(((434,346),(484,362)),((452,281),(482,287))),SC=(((418,362),(446,384)),((468,279),(502,284))),SL=(((374,378),(406,397)),((428,299),(462,303))),SD=(((473,463),(492,482)),((494,404),(524,412))))
def disc(c,q,n=28):return [(c[0]+q*math.cos(2*math.pi*i/n),c[1]+q*math.sin(2*math.pi*i/n)) for i in range(n)]
EDIT={}
exec(open(HERE+'/edit.py').read())
def get(v,n):
    L,k=table(v)[n];k=dict(k);e9=dict(EDIT.get((v,n),{}));U=list(k.get('under',()))+list(e9.pop('under+',()));k.update(e9);
    if 'under' not in e9:k['under']=U
    own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    q=JV[v]['PX']/450
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v]:
        own|=lab(v,'hand'+n[4])&(edt(~own)<=10*q+2);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0
    if n in CROSS and k.pop('cross',1):
        w=np.zeros_like(own)
        for x in CROSS[n]:
            if x in SG.ALL[v] and x!=n:w|=lab(v,x)
        e=int(k.pop('gap',44)*q);own=own&~(edt(~w)<=1.5*q);k['hole']=(cv2.morphologyEx(np.pad(own,e*2).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1)))[2*e:-2*e,2*e:-2*e]>0)&(edt(~w)<=2*q+1)&(pic(v)[...,3]>40)
    k.pop('cross',0);k.pop('gap',0);a=pic(v);k.setdefault('sat0',1.);k.setdefault('desat',.06);return make(a,own,name=f'{n}_{v}',**k)
os.makedirs(OUT+'/cache',exist_ok=True)
CODE=open(_pc.__file__,'rb').read()+''.join(inspect.getsource(f) for f in (fixed,lab,quad,get,disc)).encode()+repr(CROSS).encode()      # 만드는 함수가 바뀐 조각만 다시 짓는다
def stamp(v):
    f=OUT+f'/{v}_lab.npz';return hashlib.md5(open(f,'rb').read()).hexdigest()+str(os.path.getmtime(ART+f'/{v}.png'))
import bell as BL
POST={('F','wpn'):BL.bellF,('B','wpn'):BL.bellB}
def belled(v,n):
    k=dict(table(v)[n][1]);k.pop('under',0);lab(v,n);N,l=LAB[v];o,own=POST[v,n](pic(v),(l,N));k.setdefault('sat0',1.);k.setdefault('desat',.06);return make(o,own,name=f'{n}_{v}',**k)
def sleek(v,n,p,cut=None):
    """메운 자리를 매끈한 쇠로: 관을 따라 이웃 빛깔을 넓게 풀어 얼룩을 없애고 조금 어둡게 둔다"""
    im=p['im'].astype(np.float32);h,w=im.shape[:2];o=lab(v,n)[p['y0']:p['y0']+h,p['x0']:p['x0']+w];o=np.pad(o,((0,h-o.shape[0]),(0,w-o.shape[1])))
    if cut:o[cut:]=False      # 원화에서 얼룩진 아래쪽은 버리고 매끈한 쇠로 잇는다
    a=im[...,3:]/255;f=o[...,None]*a
    me=(im[...,:3]*f).sum((0,1))/max(f.sum(),1);g=lambda s:(cv2.GaussianBlur(im[...,:3]*f,(0,0),s)+.02*me)/(cv2.GaussianBlur(f[...,0],(0,0),s)+.02)[...,None]
    d=edt(~(o&(a[...,0]>.5)));e=edt(a[...,0]>.5);t=np.clip(e/np.maximum(e.max(),1),0,1);sh=(.42+.62*np.sin(np.clip(t,0,1)*np.pi*.5))[...,None]      # 가장자리는 어둡고 가운데는 밝은 둥근 관
    A_,B_=(np.array(q,float) for q in AX[v]);u=(B_-A_)/np.linalg.norm(B_-A_);yy,xx=np.mgrid[0:h,0:w];X_=xx+p['x0']-A_[0];Y_=yy+p['y0']-A_[1];s_=X_*u[0]+Y_*u[1]+8*np.sqrt(np.clip(1-((X_*u[1]-Y_*u[0])/19)**2,0,1));s_=np.mod(s_,21.)
    rg=(1+.50*np.exp(-((s_-6)/2.6)**2)-.46*np.exp(-((s_-11.5)/1.7)**2)+.16*np.exp(-((s_-16)/2.4)**2))[...,None]      # 원화의 관처럼 테를 두른다
    c=np.maximum(g(26.),me*.8)*1.12*rg*sh*(1-.35*np.clip(d/60,0,1))[...,None];k=np.clip(d/7,0,1)[...,None];q=dict(p);im[...,:3]=im[...,:3]*(1-k)+c*k;q['im']=np.clip(im,0,255).astype(p['im'].dtype);return q
AX=dict(F=((326,205),(304,304)),FA=((386,176),(354,300)))
SLEEK={('F','pipe'):50,('FA','pipe'):None}
def rimmed(v,n):
    """빈 두건: 속은 검게 비우고, 메운 자리의 바깥 테두리는 두건 천으로 남긴다(검은 덩어리로 보이지 않게)"""
    e=EDIT.setdefault((v,n),{});q=dict(e);e['dark']=.07;p=get(v,n);e['dark']=.92;c=get(v,n);e.clear();e.update(q);im=p['im'].astype(np.float32);cl=c['im'].astype(np.float32);assert im.shape==cl.shape
    h,w=im.shape[:2];o=lab(v,n)[p['y0']:p['y0']+h,p['x0']:p['x0']+w];o=np.pad(o,((0,h-o.shape[0]),(0,w-o.shape[1])));a=im[...,3]>128;yy,xx=np.mgrid[0:h,0:w];g=np.random.default_rng(11)      # 아랫단은 밝은 테 없이 그늘로 두고 살짝만 고르지 않게(테를 두르면 이빨처럼 보인다)
    kn=np.arange(0,w+37,37);yb=np.where(a.any(0),h-1-np.argmax(a[::-1],0),0);tr=np.interp(np.arange(w),kn,np.where(np.arange(len(kn))%2,g.uniform(0,5,len(kn)),g.uniform(8,20,len(kn))));cv=np.clip((yb-tr)[None]-yy+.5,0,1);cv[o]=1;im[...,3]*=cv;a=im[...,3]>128
    d=edt(np.pad(a,1))[1:-1,1:-1];ys,xs=np.where(a);t=np.arctan2(yy-ys.mean(),xx-xs.mean());lo=np.clip((ys.max()-46-yy)/60.,0,1)
    z=np.random.default_rng(4).uniform(-1,1,19);z[-1]=z[0];wob=np.interp(t,np.linspace(-np.pi,np.pi,19),z);wd=(24+9*wob)*lo;k=np.clip((wd-d)/6+.5,0,1)*np.clip(edt(~o)/5,0,1);sh=np.clip(.55+.45*np.sin(np.clip(d/np.maximum(wd,1),0,1)*np.pi),0,1)
    cm=im[o&(im[...,3]>200)][:,:3];cm=cm[cm.sum(1)>np.percentile(cm.sum(1),55)].mean(0);cl=cl[...,:3]*.75+cm*.42      # 두건 천 빛깔 쪽으로 조금 밝힌다
    im[...,:3]=im[...,:3]*(1-k[...,None])+cl*(k*sh)[...,None];r=dict(p);r['im']=np.clip(im,0,255).astype(p['im'].dtype);return r
RIM={('F','head'),('FA','head')}
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};h=hashlib.md5((open(HERE+'/bell.py','rb').read() if (v,n) in POST else (inspect.getsource(sleek)+repr((SLEEK[v,n],AX))).encode() if (v,n) in SLEEK else inspect.getsource(rimmed).encode() if (v,n) in RIM else b'')+CODE+repr((v,n,L,sorted((a,repr(b)) for a,b in k.items() if not callable(b)),stamp(v),FIX.get(v))).encode()).hexdigest();f=OUT+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=belled(v,n) if (v,n) in POST else rimmed(v,n) if (v,n) in RIM else get(v,n);p=sleek(v,n,p,SLEEK[v,n]) if (v,n) in SLEEK else p;pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[q for q in ((v,n) for v in (vs or [x for x in JV if x in SG.ALL]) for n in table(v)) if f'{q[1]}_{q[0]}' not in DROP]
    for v in {q[0] for q in Q}:lab(v,'wpn')
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
