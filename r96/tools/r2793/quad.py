"""여러 다리로 걷는 몹: 몸통은 hull.py 로 깎고, 다리·목은 옆그림에서 떠낸 결을 두른 관으로 따로 지어 끼운다(R2796).
python quad.py <이름> <나갈 자리> [값=…]  — 몹마다의 자리는 qspec.py. 단위: 그림은 512 화소, 200 화소 = 1 m, 앞 +Z, 옆그림의 오른쪽이 앞."""
import sys,os,time;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),'/tmp/w/v2050/t','/tmp/w/kit']
import hull
from hull import *
from mot import Engine,step,S_,C_
from qspec import SPEC
sm=lambda a,b,x:np.clip((x-a)/(b-a+1e-9),0,1)**2*(3-2*np.clip((x-a)/(b-a+1e-9),0,1))
STRIP=150
def carve(A,low=None,top=None):
    """그림에서 다리(low 아래)와 목(top 위)을 지운다. 지운 자리의 색은 남은 몸에서 번져 온다"""
    m,rgb=A;yy,xx=np.mgrid[:512,:512];m=m.copy()
    if low:m&=yy<=np.interp(xx,*zip(*low))
    if top:m&=yy>=np.interp(xx,*zip(*top))
    L,n=label(m);z=np.bincount(L.ravel());z[0]=0;m=L==z.argmax();e=edt(m)>1.5;ix=edt(~e,return_distances=False,return_indices=True);c=rgb[ix[0],ix[1]];far=edt(~e)>3
    s=np.stack([cv2.GaussianBlur(c[...,k],(0,0),2.5) for k in range(3)],-1);return m,np.where(far[...,None],s,c)
def fit(A,y0,y1):
    """위아래 끝을 옆그림 몸통에 맞춘다"""
    m,rgb=A;r=np.where(m.any(1))[0];a,b=r[0],r[-1];k=(y1-y0)/(b-a);M=np.float32([[1,0,0],[0,k,y0-a*k]]);return cv2.warpAffine(m.astype(np.uint8),M,(512,512),flags=cv2.INTER_NEAREST)>0,cv2.warpAffine(rgb.astype(np.float32),M,(512,512),borderMode=cv2.BORDER_REPLICATE)
def curve(P,n):
    """점들을 지나는 매끈한 선(거리 고르게)과 마디 자리"""
    P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        t=np.linspace(0,1,24,endpoint=False)[:,None];a,b,c,d=Q[i-1:i+3];cr=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3);o.append(cr*.7+(b+(c-b)*t)*.3)
    o=np.vstack(o+[P[-1:]]);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o,axis=0),axis=1))];s=np.linspace(0,L[-1],n);k=L[np.minimum(np.arange(len(P))*24,len(o)-1)]
    return np.stack([np.interp(s,L,o[:,i]) for i in range(P.shape[1])],1),k/L[-1]
def patch(A,uv,r,w,h):
    """그림 위의 휜 띠를 곧게 편다: 가로 = 길이, 세로 = 폭"""
    c,_=curve(uv,w);t=np.gradient(c,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9;n=np.stack([-t[:,1],t[:,0]],1);R=np.interp(np.linspace(0,1,w),np.linspace(0,1,len(r)),r);u=np.linspace(-1,1,h)[:,None,None]
    p=c[None]+n[None]*u*R[None,:,None]*.94;return np.stack([mc(A[1][...,k],[p[...,1],p[...,0]],order=1,mode='nearest') for k in range(3)],-1)
def tube(P,r,n=16,m=12,flat=.9,side=(0,0,0)):
    c,k=curve(P,n);t=nz(np.gradient(c,axis=0));R=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(r)),r);ref=np.array(side,float);D=nz(ref-t*(t@ref)[:,None]);A=nz(np.cross(D,t));th=np.linspace(0,2*np.pi,m,endpoint=False)
    V_=c[:,None]+A[:,None]*np.cos(th)[None,:,None]*R[:,None,None]+D[:,None]*np.sin(th)[None,:,None]*R[:,None,None]*flat;N=A[:,None]*np.cos(th)[None,:,None]+D[:,None]*np.sin(th)[None,:,None]
    # 결: 반 바퀴마다 띠 전체를 한 번씩(반대쪽은 거울) → 이음매가 맞물리고 늘어지지 않는다
    v=np.where(th<=np.pi,th/np.pi,2-th/np.pi);S=np.repeat(np.linspace(0,1,n)[:,None],m,1);T=np.repeat(v[None],n,0);F=[]
    for i in range(n-1):
        for j in range(m):a,b,cc,d=i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j;F+=[(a,b,cc),(a,cc,d)]
    V_,N,S,T=V_.reshape(-1,3),N.reshape(-1,3),S.ravel(),T.ravel();x=len(V_)
    V_=np.vstack([V_,c[0]-t[0]*R[0]*.5,c[-1]+t[-1]*R[-1]*.55]);N=np.vstack([N,-t[0],t[-1]]);S=np.r_[S,0,1];T=np.r_[T,.5,.5]
    for j in range(m):F+=[(x,(j+1)%m,j),(x+1,(n-1)*m+j,(n-1)*m+(j+1)%m)]
    F=np.array(F);g=np.cross(V_[F[:,1]]-V_[F[:,0]],V_[F[:,2]]-V_[F[:,0]]);F=F if (g*N[F].mean(1)).sum()>0 else F[:,::-1];return V_,N,F,S,T,c,k
def clips(R,P,spec,leg,K):
    """걷기·물기·쓰러짐. leg = [(이름, 앞뒤 자리 0뒤~1앞, 쪽)…]"""
    neck=[n for n in R.order if n.startswith('nk') and n[-1]=='a'];lg=[n for n,_,_ in leg];H=K['H'];lh=K['lh'];st,WT,hv,sag=K['step'],K['WT'],K['heavy'],K['sag'];IT=2.8;bk,ln=K['back'],K['lunge']
    e=Engine(R,P,ik={n:dict(b=('th'+n,'si'+n,'ft'+n),sp='world',body=.35) for n in lg},lift='hips',clamp=('Idle','Walk','Attack','Hit','Death'),floor=K['floor'])
    def nk(f):
        o={}
        for i,n in enumerate(neck):
            a=f(i)
            for q,v in zip('abc',a):o[n[:-1]+q]=v
        return o
    def idle(t):
        p=t/IT;return e.mkd({'hips.t':(.008*S_(p,.1),-.014+.010*S_(p),0),'hips':(.6*S_(p),0,1.*S_(p,.1)),'body':(1.*S_(p,.1),1.5*S_(p,.05),0),'chest':(1.2*S_(p,.2),1.5*S_(p,.15),0),'neck':(2.5*S_(p,.25),3*S_(p,.2),0),'head':(3*S_(p,.32),5*S_(p,.28),2*S_(p,.4)),**nk(lambda i:[(4*S_(p,.17*i),4*S_(p,.23*i+.1),0),(6*S_(p,.17*i+.1),5*S_(p,.23*i+.2),0),(8*S_(p,.17*i+.2),8*S_(p,.23*i+.3),0)])})
    ph={n:(.0 if s>0 else .5)+K['wave']*(1-z) for n,z,s in leg}
    def walk(t):
        p=t/WT;return e.mkd({**{n:step(p+ph[n],st,.11*hv*K['lift'],.60,K['toe'],K['toe']*.5,0,0) for n in lg},'hips.t':(.022*S_(p,.05)*hv,-.030*hv+.020*hv*C_(2*p,.1),0),'hips':(1.5*S_(2*p,.1),4*S_(p,.02),3.0*S_(p,.05)*hv),'body':(1.5*S_(2*p,.2),-4*S_(p,.04),-2*S_(p,.05)),'chest':(2*S_(2*p,.3),-4*S_(p,.06),-1.5*S_(p,.05)*hv),'neck':(3*S_(2*p,.35),2*S_(p,.1),0),'head':(4*S_(2*p,.45),3*S_(p,.15),0),**nk(lambda i:[(5*S_(2*p,.12*i),0,5*S_(p,.15*i)),(7*S_(2*p,.12*i+.12),0,6*S_(p,.15*i+.1)),(9*S_(2*p,.12*i+.24),6*S_(p,.1*i),0)])})
    fr=[n for n,z,_ in leg if z>K['fz']];hd=K['bite']
    A=lambda b,y,pit,h,n,ft=0.,fy=0.,ch=0.:{'hips.t':(0,y+(.11*(K['pit']-1) if pit<-2 else 0),b),'hips':(pit*(K['pit'] if pit<0 else 1+(K['pit']-1)*.5),0,0),'chest':(ch,0,0),'neck':(n,0,0),'head':(h,0,0),**{q:(0,fy,ft,0,0) for q in fr},**nk(lambda i:[(n*1.2,0,0),(n*1.5,0,0),(h*.8,0,0)])}
    atk=[(0,{}),(.13,A(.01,-.02,1,4,3)),(.34,A(-bk*.9,-.07*lh,-3,-14*hd,-9*hd,K['pull'],K['rear'],ch=-4)),(.42,A(-bk,-.09*lh,-4,-17*hd,-11*hd,K['pull'],K['rear'],ch=-5)),(.50,A(ln,-.10*lh,4,10*hd,12*hd,ln*.9,0,ch=5)),(.58,A(ln*1.04,-.13*lh,5,14*hd,14*hd,ln*.9,0,ch=6)),(.76,A(ln*.4,-.05*lh,2,4,4,ln*.45,.04))]
    z0={k:(0,)*len(v) for _,q in atk for k,v in q.items()};atk=e.keyed(atk+[(1.,z0)])
    hit=[(0,{}),(.06,{'hips.t':(.02,-.03,-.08),'hips':(-3,5,3),'body':(-3,4,2),'chest':(-4,4,3),'neck':(-10,-6,4),'head':(-16,-10,6),**nk(lambda i:[(-10,4*(-1)**i,6),(-16,0,8),(-18,0,0)])}),(.17,{'hips.t':(.01,-.02,-.06),'chest':(-2,2,1),'neck':(-4,-2,2),'head':(-6,-4,2)}),(.30,{'neck':(3,0,0),'head':(3,0,0)})]
    z0={k:(0,)*len(v) for _,q in hit for k,v in q.items()};hit=e.keyed(hit+[(.44,z0)])
    def sl(u,p,q):   # 다리가 벌어지며 배가 바닥에 닿고, 머리가 마지막에 떨어진다
        o={'hips.t':(.03*u,-lh*K['drop']*u,.03*u),'hips':(0,4*u,K['roll']*u),'body':(1*p,2*u,-2*u),'chest':(1.5*p,2*u,3*u),'neck':(K['nd']*.5*q,4*u,4*u),'head':(K['nd']*q,8*u,8*u),**{b+'.t':(0,-K['lid']*u,0) for b in R.order if b.startswith('ld')},**{b+'.t':(0,-K['sink']*q*K.get('sinkb',{}).get(b[2:4],1.),0) for b in R.order if b.startswith('pt')},**{b:((-K['fold'] if K['wing'] else 6)*q,0,((-16 if b[-1]=='L' else 16) if K['wing'] else 14 if i%2 else -10)*q) for i,b in enumerate(b for b in R.order if b.startswith('pt'))},**nk(lambda i:[(K['nf']*(.9 if i<3 else .35)*q,0,12*(-1)**i*q),(K['nf']*(.7 if i<3 else .5)*q,0,10*(-1)**i*q),(K['nf']*.3*q,0,0)]),**{n+'.t':(0,-K['nsink']*q*(i<3),0) for i,n in enumerate(neck)}}
        for n,z,s in leg:o[n]=(s*K['spl']*u,.015*u,(z-.45)*K['spl']*1.4*u,(20 if z<.5 else -12)*u*K.get('ftr',1.),s*18*u*K.get('ftr',1.))
        return o
    death=e.keyed([(0,{}),(.12,{'hips.t':(.01,.0,-.05),'hips':(-3,4,3),'chest':(-4,3,2),'neck':(-9,-5,3),'head':(-14,-8,5),**nk(lambda i:[(-10,0,6),(-14,0,8),(-16,0,0)])}),(.42,sl(.55,.5,.35)),(.52,sl(.60,.6,.45)),(.78,sl(1.,1.,.95)),(.90,sl(.96,.9,.88)),(1.08,sl(1.02,1.05,1.03)),(1.6,sl(1.03,1.08,1.06))])
    return e,[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',death,1.6,False)]
BASE=dict(pit=1.,wing={},fz=.7,fold=0,cells=(0,0,0),side='idle_side4',low=(None,None,None),top=(None,None,None),front='front',w=.5,infl=None,tri=9500,step=.17,WT=1.0,heavy=1.,lift=1.,toe=14,wave=.5,back=.13,lunge=.20,bite=1.,drop=.86,roll=8,nd=6,nf=32,spl=.16,sag=.5,flat_=.52,sinkm=.3,legon='',pull=-.02,rear=.03,nsink=0.,gb=.05,floor=0.,SAT=1.3,CON=1.35,GAIN=1.,CR=1.,zz=(.28,.62,.80),up=None,tint=None,roof=.55,hk={})
def make(name,out,**o):
    T0=time.time();K={**BASE,**SPEC[name],**o};fo=K['folder'];sh=('walk_down4',K['side'],'walk_up4');raw=[art(fo,q,i) for q,i in zip(sh,K['cells'])];S=carve(raw[1],K['low'][1],K['top'][1]);r=np.where(S[0].any(1))[0];y0,y1=r[0],r[-1]
    if K['front']=='side':   # 정면 그림이 비스듬한 몹: 옆그림 앞가슴의 결로 둥근 앞모습을 만든다
        yy,xx=np.mgrid[:512,:512];hw=K['w']*KG;m=np.abs((xx-256)/hw)**2.4+np.abs((yy-(y0+y1)/2)/((y1-y0)/2+1))**4<1;a,b=K['chestpx'];u=a+(b-a)*np.abs((xx-256)/hw).clip(0,1);rgb=np.stack([mc(S[1][...,k],[yy,u],order=1,mode='nearest') for k in range(3)],-1).astype(np.float32);Fr=Bk=(m,rgb);r=np.where(m.any(1))[0];Fr=Bk=fit(Fr,y0,y1)
    else:
        Bk=fit(carve(raw[2],K['low'][2],K['top'][2]),y0,y1);Fr=(Bk[0][:,::-1],Bk[1][:,::-1]) if K['front']=='back' else fit(carve(raw[0],K['low'][0],K['top'][0]),y0,y1)
    q=iter([Fr,S,Bk]);old=hull.art;hull.art=lambda *a:next(q)
    try:h=Hull(fo,cells=K['cells'],**K['hk'])
    finally:hull.art=old
    if K['infl']:   # 옆그림에서 가는 자리(주둥이, 꼬리)는 좌우로도 가늘게
        e=edt(S[0]);T,mx=thick(S[0]);T=np.maximum(T,1);w=np.sqrt(np.clip(e*(2*T-e),0,None))*K['infl'];w=np.where(S[0],np.maximum(w,3),-6);iy=np.clip(np.round(h.gy),0,511).astype(int);iz=np.clip(np.round(h.gz+h.cs),0,511).astype(int);h.V=np.minimum(h.V,(w[iy][:,iz][:,None,:]-np.abs(h.gx)[None,:,None])/h.H);h.V=gf(h.V,.7);L,n=label(h.V>-.12);z=np.bincount(L.ravel());z[0]=0;h.V=np.where((L>0)&(L!=z.argmax()),-.5,h.V);h.G=np.stack(np.gradient(h.V),-1);h.P,h.Fc=h.net(h.V+.12)
    P,N,F,im,uv=h.build(tri=K['tri'],size=(2048,1024-STRIP),up=K['roof']);uv=uv*np.array([1,(1024-STRIP)/1024]);im=np.vstack([im,np.zeros((STRIP,2048,3),np.uint8)])
    # 다리와 목
    pats=K['pat'];pw=2048//len(pats);col={}
    A_={'side':raw[1],'front':raw[0],'back':raw[2]}
    for i,(n,(sheet,q,r)) in enumerate(pats.items()):im[1024-STRIP+3:1021,i*pw+3:(i+1)*pw-3]=np.clip(patch(A_[sheet],q,r,pw-6,STRIP-6),0,255);col[n]=i
    R=Rig();lo,hi=P.min(0),P.max(0);cs=h.cs;zz=[lo[2]+(hi[2]-lo[2])*f for f in K['zz']];ym=lambda z:float(np.median(P[np.abs(P[:,2]-z)<.08][:,1])) if (np.abs(P[:,2]-z)<.08).any() else (lo[1]+hi[1])/2
    if K['up']:   # 의자처럼 서 있는 몸: 등뼈가 아래에서 위로
        Ys=[lo[1]+(hi[1]-lo[1])*f for f in K['up']];zc=(lo[2]+hi[2])/2;J=[V(0,lo[1]+.05,zc)]+[V(0,y,zc) for y in Ys]
    else:J=[V(0,ym((lo[2]+zz[0])/2),(lo[2]*.4+zz[0]*.6))]+[V(0,ym(z),z) for z in zz]
    J=J+[J[-1]+(V(0,.1,0) if K['up'] else V(0,0,.12))]*1;B=['hips','body','chest','neck','head'];J=J[:4]+[J[3]*.5+J[4]*.5] if len(J)>4 else J;R.add('root',V(0,0,0),V(0,.1,0));pa='root'
    for i,b in enumerate(B):R.add(b,J[i],J[i+1] if i<4 else J[4]+(V(0,.12,0) if K['up'] else V(0,0,.15)),pa);pa=b
    if not K['up']:
        for i,b in enumerate(B):q=V(0,hi[1]-(hi[1]-lo[1])*.2,J[i][2]);R.add('ld'+b,q,q+V(0,.1,0),b)
    c=P[:,1] if K['up'] else P[:,2];cuts=[(J[i][1] if K['up'] else J[i][2]) for i in range(1,5)];W={};k=np.ones(len(P));bw=[.10,.09,.06,.05]
    for b,x,w in zip(B,cuts,bw):t=sm(x-w,x+w,c);W[b]=k*(1-t);k=k*t
    W['head']=k;fl=np.zeros(len(P)) if K['up'] else sm(.22,.85,(P[:,1]-lo[1])/(hi[1]-lo[1]));ws=[{q:x for b in B if W[b][i]>.01 for q,x in ((b,float(W[b][i]*(1-fl[i]))),('ld'+b,float(W[b][i]*fl[i]))) if x>.004} for i in range(len(P))];AP,AN,AF,AU=[P],[N],[F],[uv];leg=[];nb=len(P)
    for n,q in K['limb'].items():
        for s in ((1,-1) if q.get('pair',1) else (1,)):
            m=n+('L' if s>0 else 'R') if q.get('pair',1) else n;pt=np.array(q['p'],float);pt=np.stack([pt[:,0]*s,(488-pt[:,1])/KG,(pt[:,2]-cs)/KG],1);sd=q.get('side',(1,0,0));v,nn,f,S1,T1,cc,kk=tube(pt,np.array(q['r'])/KG,n=q.get('n',16),m=q.get('m',12),flat=q.get('flat',.9),side=(sd[0]*s,sd[1],sd[2]));i=col[q['pat']]
            AP.append(v);AN.append(nn);AF.append(f+nb);nb+=len(v);AU.append(np.stack([(i*pw+5+S1*(pw-10))/2048,(1024-STRIP+5+T1*(STRIP-10))/1024],1))
            if q.get('post'):R.add('pt'+n,pt[0],pt[-1],'ld'+q['post']);ws+=[{'pt'+n:1.} for _ in S1];continue
            if q.get('claw'):ws+=[{'ft'+q['claw']+('L' if s>0 else 'R'):1.} for _ in S1];continue
            if q.get('neck'):
                a=['nk'+m+x for x in 'abc'];pj=[pt[0],pt[1],pt[2]];tp=[pt[1],pt[2],pt[-1]];pr=q.get('on','body');cu=[kk[1],kk[2]]
            else:a=[x+m for x in ('th','si','ft')];jn=q.get('jn',(0,1,2,3));pj=[pt[k_] for k_ in jn[:3]];tp=[pt[k_] for k_ in jn[1:]];zf=(pt[0][2]-lo[2])/(hi[2]-lo[2]);pr=q.get('on') or ('' if K['up'] else K['legon'])+('hips' if zf<.4 else 'chest' if zf>.6 else 'body');leg.append((m,float(np.clip(zf,0,1)),s));cu=[kk[jn[1]],kk[jn[2]]]
            for b,x,y in zip(a,pj,tp):R.add(b,x,y,pr);pr=b
            g=K['gb']
            for t in S1:
                u=float(sm(cu[0]-g,cu[0]+g,t));w=float(sm(cu[1]-g,cu[1]+g,t));z={a[0]:1-u,a[1]:u*(1-w),a[2]:u*w};ws.append({b:x for b,x in z.items() if x>.01})
    for n,w in K['wing'].items():   # 날개처럼 얇은 판: 옆그림 조각을 부풀려 등에 단다
        from asm import Asm,SIDE,ry,rz,rx
        if 'poly' in w:p_=np.array(w['poly']);w={**w,'box':(int(p_[:,0].min()),int(p_[:,1].min()),int(p_[:,0].max()),int(p_[:,1].max()))}
        i=col[n];x0,y0,x1,y1=w['box'];b=A_[w.get('sheet','side')];from scipy.ndimage import distance_transform_edt as _ed,binary_erosion as _be;ix_=_ed(~_be(b[0]>.5,iterations=3),return_distances=False,return_indices=True);b=(b[0],b[1][ix_[0],ix_[1]]);im[1024-STRIP+3:1021,i*pw+3:(i+1)*pw-3]=np.clip(cv2.resize(b[1][y0:y1,x0:x1],(pw-6,STRIP-6),interpolation=cv2.INTER_CUBIC),0,255)
        for s in ((1,) if w.get('face') else (1,-1)):
            t=Asm();at=V(w['x']*s,(488-w['piv'][1])/KG+w.get('dy',0.),(w.get('pz',w['piv'][0])+w.get('dz',0)-cs)/KG);M_=rx(-w['tilt']) if w.get('face') else ry(-w['yaw']*s)@rz(-w.get('tilt',0)*s)@SIDE;M_=M_*w.get('sc',1.)
            if 'poly' in w:from shard import leaf;leaf(t,b,w['poly'],w.get('T',5.),'z',at,w['piv'],M=M_,R=w.get('R'),tri=w.get('tri',500),curl=w.get('curl',0.),step=2.2)
            else:t.slab(b,w['box'],w.get('T',5.),'z',at,M=ry(-w['yaw']*s)@rz(-w.get('tilt',0)*s)@SIDE,R=w.get('R',8.),step=2.2,tri=w.get('tri',500),piv=w['piv'])
            v,nn,f=np.vstack(t.P),np.vstack(t.N),np.vstack(t.F);u=np.vstack(t.U)[:,1:];AP.append(v);AN.append(nn);AF.append(f+nb);nb+=len(v);AU.append(np.stack([(i*pw+5+u[:,0]*(pw-10))/2048,(1024-STRIP+5+u[:,1]*(STRIP-10))/1024],1))
            m='pt'+n+('L' if s>0 else 'R');R.add(m,at,v[np.abs(v-at).sum(1).argmax()],'ld'+w['on']);ws+=[{m:1.}]*len(v)
    for q in K.get('blk',()):   # 모난 덩이(책 꾸러미·상자): 그림 띠를 두른 들보를 등에 얹는다. p = (가로 m, 화소 y, 옆그림 화소 z)
        from asm import Asm
        t=Asm();i=col[q['pat']];t.rod(raw[1],[(0,0),(9,9)],[4,4],[(x*KG,y,z-cs) if 0 else (x,y,(z-cs)/KG) for x,y,z in q['p']],q['r'],'z',n=q.get('n',9),m=q.get('m',20),flat=q['flat'],side=q.get('side',(0,1,0)),hard=1,box=1,dent=q.get('dent',.03),w=16,h=16)
        v,nn,f=np.vstack(t.P),np.vstack(t.N),np.vstack(t.F);u=np.vstack(t.U)[:,1:];AP.append(v);AN.append(nn);AF.append(f+nb);nb+=len(v);AU.append(np.stack([(i*pw+5+u[:,0]*(pw-10))/2048,(1024-STRIP+5+u[:,1]*(STRIP-10))/1024],1));m='ptb%d'%len([b for b in R.order if b.startswith('ptb')]);R.add(m,v.mean(0),v.mean(0)+V(0,.1,0),'ld'+q['on']);ws+=[{m:1.}]*len(v)
    P,N,F,uv=np.vstack(AP),np.vstack(AN),np.vstack(AF),np.vstack(AU);g=P[:,1].min();P=P-V(0,g,0)
    for b in list(R.J):R.J[b]=R.J[b]-V(0,g,0);R.T[b]=R.T[b]-V(0,g,0)
    R.J['root']=V(0,0,0);R.T['root']=V(0,.1,0);K['H']=float(P[:,1].max());K['lh']=float(np.mean([R.J['th'+n][1] for n,_,_ in leg]))
    bt=lo[1]-g;tp=hi[1]-g;K['lid']=max(.03,(tp-bt)-K['flat_']*K['H'])+K['sag']*.05;K['sink']=K['sinkm']
    class M:parts=[{'P':P[:,None],'UV':uv,'W':[[w] for w in ws],'tag':'body'}]
    e,CL=clips(R,M.parts,K,leg,K);res=e.author(CL,verbose=os.environ.get('VB')=='1');im=tone(im,K['SAT'],K['CON'],K['GAIN'],K['CR'])
    if K['tint']:im=np.clip(im*np.array(K['tint'],np.float32),0,255).astype(np.uint8)
    Image.fromarray(im).save(out+'.png');print(os.path.basename(out),write_glb(out+'.glb',R,M,P,N,F,im,res),'높이',round(K['H'],2),'삼각형',len(F),round(time.time()-T0,1),'초')
if __name__=='__main__':
    k={};[k.__setitem__(a.split('=')[0],eval(a.split('=')[1],{}) if a.split('=')[1][0] in '(-.0123456789[{' else a.split('=')[1]) for a in sys.argv[3:]];make(sys.argv[1],sys.argv[2],**k)
