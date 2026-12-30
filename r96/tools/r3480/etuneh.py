"""떠 있는 몹(emo·emo2·emo3 의 makeF)의 치는 순간 뻗기와 쓰러진 높이를 숫자로 맞춘다: python etune.py <이름> [뽑기 수] [d|a|da] → tuned/<이름>.json
 치기 = 팔 뼈·가슴·엉덩이에 더할 돌림(원래 덧동작에서 적게 벗어날수록 좋음), 쓰러짐 = 눕는 각·굴림·팔, 바닥까지 남은 틈은 ddrop 으로 정확히 메운다"""
import sys,json,os,numpy as np
os.environ['NOTUNE']='1'
import emo,emo2,emo3,emo4,emo5,emo6
from emo import *
n=sys.argv[1];N=int(sys.argv[2]) if len(sys.argv)>2 else 500;mode=sys.argv[3] if len(sys.argv)>3 else 'da'
import home2,home4,home5;D={**home5.D5,**emo.D2,**emo2.D2,**emo3.D2,**home2.D2,**home4.E4};a,R,K0=D[n]();K0={**FK,**K0};P=np.vstack(a.P);g=P[:,1].min();P=P-V(0,g,0)
for b in R.J:
    if b!='root':R.J[b]=R.J[b]-V(0,g,0);R.T[b]=R.T[b]-V(0,g,0)
names=R.order;WM=np.array([[w.get(b,0.) for b in names] for w in a.W],np.float32);WM/=WM.sum(1,keepdims=True)
parts=[{'P':P[::9,None],'UV':None,'W':[[w] for w in a.W[::9]],'tag':'body'}];sel=np.arange(0,len(P),2);PS,WS=P[sel],WM[sel]
def val(r,t):
    k=np.array([q for q,_ in r]);v=np.array([np.zeros(3) if np.isscalar(q) else q for _,q in r],float);i=int(np.clip(np.searchsorted(k,t)-1,0,len(k)-2));u=np.clip((t-k[i])/(k[i+1]-k[i]),0,1);u=u*u*(3-2*u);return v[i]*(1-u)+v[i+1]*u
E=Engine(R,parts,lift='hips',clamp=(),floor=0.)
def pose(K,clip,t,add={}):
    c=dict((q[0],q[1]) for q in fclips(E,K))[clip](t)
    for b,r in K['X'].get(clip,{}).items():c[b]=c[b]+val(r,t)
    for b,v in add.items():c[b]=c[b]+np.array(v,float)
    p,w=E.solve(c);S=np.zeros_like(PS)
    for i,b in enumerate(names):
        k=WS[:,i:i+1]
        if k.any():S+=k*((PS-R.J[b])@w[b].T+p[b])
    return S
rest=pose(K0,'Idle',0);HH=np.ptp(rest[:,1]);y0=rest[:,1].min();up=rest[:,1]>HH*.5
def out(S):
    z=np.sort(S[(S[:,1]>HH*.30)&(S[:,1]<HH*1.05)][:,2]);return (z[int(len(z)*.995)]-np.median(S[up][:,2]))/HH
q9=lambda S:np.sort(S[:,2])[int(len(S)*.995)];b0=out(rest);zr=q9(rest);rg=np.random.default_rng(3);res={'K':{},'X':{}};msg=n
has=lambda b:b in R.J;arms=[b for b in ('uaL','faL','haL','uaR','faR','haR') if has(b)]
def search(cost,S0,dim,N):
    best=(cost(np.zeros(dim)),np.zeros(dim))
    for i in range(N):
        s=1. if i<N*.3 else .4 if i<N*.65 else .13;v=(best[1] if i>=N*.3 else 0)+rg.normal(0,1,dim)*S0*s*(rg.random(dim)<.5);q=cost(v)
        if q<best[0]:best=(q,v)
    return best
if 'a' in mode:
    S4=q9(pose(K0,'Attack',.40));L=[b for b in arms]+['chest','hips'];HP=float(os.environ.get('HP','2.5'));CH=float(os.environ.get('CH','10'));ST=np.array([[45,28,28]]*len(arms)+[[CH,5,1],[HP,HP,.6]],float).ravel();T=[b+'.t' for b in ('uaL','uaR') if has(b)] if os.environ.get('TT') else [];ST=np.r_[ST,np.array([[.04,.04,.07]]*len(T)).ravel()]
    def D_(v):
        o={b:v[3*i:3*i+3].copy() for i,b in enumerate(L)};k=3*len(L)
        for i,b in enumerate(T):o[b]=v[k+3*i:k+3*i+3]
        return o
    def meas(v):
        o=D_(v);S=pose(K0,'Attack',.52,o);S5=pose(K0,'Attack',.50,o);h=S5[S5[:,2]>S5[:,2].max()-.10][:,1].mean()/HH;return out(S),out(S)-b0,q9(S5)-S4,q9(S5)-zr,S[:,1].min(),h
    def cost(v):
        r=meas(v);return max(0,float(os.environ.get('RO','.46'))-r[0])*9+max(0,float(os.environ.get('RD','.275'))-r[1])*12+max(0,.30-r[2])*4+max(0,.2-r[3])*4+max(0,.03-r[4])*4+max(0,.42-r[5])*2+max(0,r[5]-.95)*2+float(((v/ST)**2).sum())*.0035+float((np.maximum(0,np.abs(v[3*len(arms)+3:3*len(arms)+6])-3*HP)).sum())*.2+max(0,abs(v[3*len(arms)])-28)*.1
    q,v=search(cost,ST,len(ST),N);r=meas(v);res['X']['Attack']={b:[round(float(x),4) for x in o] for b,o in D_(v).items() if np.abs(o).max()>1e-3};msg+=' 뻗음 %.2f(더 %.2f) 앞 %.2f %.2f 바닥 %.2f 높이 %.2f'%r
if 'd' in mode:
    ST=np.array([0,16,14]+[34,16,16]*len(arms),float);ST[0]=22;lim=float(os.environ.get('FLAT','.52'))
    def KD(v):return {**K0,'dfall':float(np.clip(K0['dfall']+v[0],40,96)),'droll':float(K0['droll']+v[1]),'dyaw':float(K0['dyaw']+v[2])}
    ad=lambda v:{b:v[3+3*i:6+3*i] for i,b in enumerate(arms)}
    def meas(v):S=pose(KD(v),'Death',1.58,ad(v));return np.ptp(S[:,1])/HH,np.quantile(S[:,1]-S[:,1].min(),.9)/HH,S[:,1].min()
    def cost(v):r=meas(v);return max(0,r[0]-lim)*9+max(0,r[1]-lim*.75)*3+float(((v/ST)**2).sum())*.006
    q,v=search(cost,ST,len(ST),N);r=meas(v);k=KD(v);res['K']={x:round(k[x],3) for x in ('dfall','droll','dyaw')};res['K']['ddrop']=round(float(K0['ddrop']+r[2]-.005),4);res['X']['Death']={b:[round(float(x),2) for x in o] for b,o in ad(v).items() if np.abs(o).max()>.5};msg+=' | 누운 높이 %.2f(%.2f) 틈 %.2f'%r
json.dump(res,open('tuned/%s.json'%n,'w'));print(msg)
