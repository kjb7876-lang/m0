"""치는 순간의 뻗기(reach.cjs)와 쓰러진 높이(lib.cjs)를 숫자로 맞춘다: python tune.py <이름> [뽑기 수] → tuned/<이름>.json (K 값과 동작마다 뼈에 더할 돌림)"""
import sys,json,os,numpy as np
import dream,beast,man,quad,dkit
from beast import *
from dkit import QUAD,clips2,KM
n=sys.argv[1];N=int(sys.argv[2]) if len(sys.argv)>2 else 500;os.environ['NOTUNE']='1'
import home1,home3,home4;dream.D={**dream.D,**home1.D,**home3.D3,**home4.D4};dkit.reg(dream.D);Q=n in QUAD;KPb=dict(beast.KP) if Q else dict(KM);cl=quad.clips if Q else clips2
a,R,G,K0=dream.D[n]('x') if n in dream.D else None;K0={**KPb,**K0}
P=np.vstack(a.P);g=P[:,1].min();P=P-V(0,g,0)
for b in R.J:
    if b!='root':R.J[b]=R.J[b]-V(0,g,0);R.T[b]=R.T[b]-V(0,g,0)
K0['H']=float(P[:,1].max());K0['lh']=float(np.mean([R.J['th'+m][1] for m,_,_ in G]));K0['lid']=K0.get('LID',0.);K0['sink']=0.;zz=[q for _,q,_ in G];lo,hi=min(zz),max(zz);G=[(m,float((q-lo)/((hi-lo) or 1.)),s) for m,q,s in G]
parts=[{'P':P[::9,None],'UV':None,'W':[[w] for w in a.W[::9]],'tag':'body'}];H=K0['H'];names=R.order;WM=np.array([[w.get(b,0.) for b in names] for w in a.W],np.float32);WM/=WM.sum(1,keepdims=True);sel=np.arange(0,len(P),4);PS,WS=P[sel],WM[sel]
def build(K,X):
    e,CL=cl(R,parts,None,G,K);e.warn={};return e,{c[0]:c[1] for c in CL}
E0,_=build(K0,{})
def val(x,t):
    if not x:return {}
    o={}
    for b,r in x.items():
        k=np.array([t_ for t_,_ in r]);v=np.array([np.zeros(3) if np.isscalar(q) else q for _,q in r],float);i=int(np.clip(np.searchsorted(k,t)-1,0,len(k)-2));u=np.clip((t-k[i])/(k[i+1]-k[i]),0,1);u=u*u*(3-2*u);o[b]=v[i]*(1-u)+v[i+1]*u
    return o
def pose(e,f,x,t,clamp=True):
    c=f(t)
    for b,v in val(x,t).items():c[b]=c[b]+v
    p,w=e.solve(c);S=np.zeros_like(PS)
    for i,b in enumerate(names):
        k=WS[:,i:i+1]
        if k.any():S+=k*((PS-R.J[b])@w[b].T+p[b])
    if clamp:S[:,1]+=max(0,-S[:,1].min())
    return S
X0=K0.get('X',{});e,F=build(K0,X0);rest=pose(e,F['Idle'],X0.get('Idle'),0);HH=rest[:,1].max()-rest[:,1].min();up=rest[:,1]>HH*.5
def out(S):
    z=np.sort(S[(S[:,1]>HH*.30)&(S[:,1]<HH*1.05)][:,2]);return (z[int(len(z)*.995)]-np.median(S[up][:,2]))/HH
b0=out(rest);q995=lambda S:np.sort(S[:,2])[int(len(S)*.995)]
rg=np.random.default_rng(1);res={'K':{},'X':{}}
# 쓰러짐
end=lambda K,X:(lambda e,F:pose(e,F['Death'],X.get('Death'),1.58))(*build(K,X))
def dx(v):
    x={k:dict(q) for k,q in X0.items()};d=dict(x.get('Death',{}))
    for b,r in v.items():
        base=d.get(b);nw=[(0,0),(.45,tuple(np.array(r)*.35)),(.82,tuple(r)),(1.6,tuple(r))]
        if base:
            ts=sorted({t for t,_ in base}|{0,.45,.82,1.6});nw=[(t,tuple(val({b:base},t)[b]+val({b:nw},t)[b])) for t in ts]
        d[b]=nw
    x['Death']=d;return x
T0=end(K0,X0)[:,1].max()/HH;best=(1e9,None)
arms=[b for b in ('uaL','faL','haL','uaR','faR','haR') if b in R.J]+['hips','chest']+[b for b in names if b in ('gn','fn','ca','cb','cu','cv','cd','ga','gb','gc','mz','kn','eye','rt','em','a1L','a2L','a1R','a2R','c0L','c0R','bk','rl','cl0','cl1')]
def rnd(s,c=None):
    k={};v={}
    if Q:
        for q,(l,h) in dict(drop=(.5,1.15),spl=(.08,.46),roll=(0,30)).items():k[q]=float(np.clip((c[0][q] if c else rg.uniform(l,h))+rg.normal(0,s*(h-l)*.3)*(c is not None),l,h))
    else:
        for q,(l,h) in dict(fall=(62,92),drop=(.5,.72),drop2=(.2,.5),dar=(-80,60)).items():k[q]=float(np.clip((c[0][q] if c else rg.uniform(l,h))+rg.normal(0,s*(h-l)*.3)*(c is not None),l,h))
        for b in arms:v[b]=tuple(np.clip((np.array(c[1][b]) if c else 0)+rg.normal(0,s*(70 if b[:2]=='ha' else 5 if n=='fishhook' and b in ('hips','chest') else 30),3)*(1,.5,.7),-110,110))
    return k,v
def cost(k,v):
    K={**K0,**k};S=end(K,dx(v));t=S[:,1].max()/HH;spread=np.ptp(S[:,0])/HH;low=np.quantile(S[:,1],.9)/HH
    return max(0,t-.50)*9+max(0,low-.36)*3+sum((np.array(q)/100)**2 for q in [np.linalg.norm(r) for r in v.values()])*.022+.15*max(0,spread-1.1),t,low
if T0>.55 or 1:
    c=None
    for i in range(N):
        k,v=rnd(1. if i<N*.35 else .35 if i<N*.7 else .12,c if i>=N*.35 else None)
        q=cost(k,v)
        if q[0]<best[0]:best=(q[0],(k,v),q);c=(k,v)
    res['K'].update(best[1][0]);res['X']['Death']={b:list(map(float,r)) for b,r in best[1][1].items()}
# 치기
sh=n in ('prism','pulse','gunner','sac','disc')
msg=''
if not Q and not sh:
    A=K0['arm'];h0=np.array(K0.get('hitarm',(-84,-4,0)),float)
    def atk(k,v):
        K={**K0,**k};x={m:dict(q) for m,q in X0.items()};d=dict(x.get('Attack',{}))
        e,F=build(K,x);S=pose(e,F['Attack'],{**d,**{b:[(0,0),(.40,0),(.50,r),(.58,r),(1.,0)] for b,r in v.items()}} if v else d,.52);S4=pose(e,F['Attack'],d,.40);S5=pose(e,F['Attack'],{**d,**{b:[(0,0),(.40,0),(.50,r),(.58,r),(1.,0)] for b,r in v.items()}},.50)
        return out(S),out(S)-b0,q995(S5)-q995(S4),q995(S5)-q995(rest),float(S5[S5[:,2]>S5[:,2].max()-.12][:,1].mean()/HH)
    bs=(1e9,);c=None
    for i in range(N):
        s=1. if i<N*.35 else .3 if i<N*.7 else .1;m=c if i>=N*.35 else None
        ha=(np.array(m[0]['hitarm']) if m else h0)+rg.normal(0,1,3)*(35,35,45)*s;ha=np.clip(ha,(-150,-60 if n!='fishhook' else -12,-95 if n!='fishhook' else -25),(-20,40 if n!='fishhook' else 12,95 if n!='fishhook' else 25));tw=float(np.clip((m[0]['twist'] if m else K0.get('twist',38))+rg.normal(0,14)*s,5,60 if n!='fishhook' else 14));am=float(np.clip((m[0]['aim'] if m else K0.get('aim',.85))+rg.normal(0,.5)*s,-.6,1.6))
        ch=float(np.clip((m[1] if m else 0)+rg.normal(0,9)*s,0,24));k=dict(hitarm=tuple(map(float,ha)),twist=tw,aim=am);r=atk(k,{'chest':(ch,0,0)});q=max(0,.47-r[0])*8+max(0,.29-r[1])*14+max(0,.30-r[2])*4+max(0,.2-r[3])*4+max(0,.38-r[4])*3+max(0,r[4]-.85)*3+np.sum(((ha-h0)/100)**2)*.12+abs(tw-38)/300+abs(am-.85)*.05+ch*.004
        if q<bs[0]:bs=(q,k,r,ch);c=(k,ch)
    res['K'].update(bs[1]);res['X']['Attack']={'chest':[bs[3],0,0]};msg='치기 뻗음 %.2f 더 %.2f 빠르기 %.2f 앞 %.2f 높이 %.2f '%bs[2]+str([round(x) for x in bs[1]['hitarm']])
os.makedirs('tuned',exist_ok=True);json.dump(res,open('tuned/%s.json'%n,'w'))
print(n,'쓰러짐 %.2f→%.2f(%.2f)'%(T0,best[2][1],best[2][2]),msg or '선 뻗음 %.2f'%b0)
