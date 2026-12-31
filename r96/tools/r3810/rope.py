"""케이블 도구: 바탕 몸 위에 굵은 줄을 눕히고(거리장), 떠 있는 줄은 가는 관으로 따로 만든다. 줄마다 꼬임 무늬를 그린다."""
from core import *
from bake import fbm,mixc,noise3
from scipy.spatial import cKDTree
LINES=[]   # (점들, 접선, 자리, 번호, 굵기)
def path(P,m=10):P=[np.asarray(p,float) for p in P];return np.array([cr(P,x) for x in np.linspace(0,len(P)-1,(len(P)-1)*m+1)])
def frames(C,up=(0,1,0)):
    """길을 따라가는 틀: 접선, 위쪽, 옆쪽"""
    T=nz(np.gradient(C,axis=0));u=V(*up);U=nz(u-T*(T@u)[:,None]);return T,U,np.cross(U,T)
def cast(g,keys,c,d,hi=.45):
    """안쪽 자리 c 에서 d 쪽으로 겉면까지의 거리"""
    r=np.linspace(0,hi,120);v=np.min([g.at(k,c+d*r[:,None]) for k in keys],0);i=np.where(v>0)[0];return r[i[0]] if len(i) else hi
def note(P,r,i):P=np.asarray(P);LINES.append((P,nz(np.gradient(P,axis=0)),np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))],i,r))
def lay(g,src,key,C,ang,r,i,t0=0.,t1=1.,out=.35,up=(0,1,0),n=14,sm=.006,hump=None,lim=.45,tip=1.):
    """속 줄기 C 둘레의 각 ang(t)(0 위, + 는 왼쪽)를 따라 겉면에 줄 하나를 눕힌다. hump(t) 만큼 겉면에서 뜬다"""
    T,U,S=frames(C,up);P=[]
    for t in np.linspace(t0,t1,n):
        x=t*(len(C)-1);k=min(int(x),len(C)-2);h=x-k;c=C[k]*(1-h)+C[k+1]*h;a=ang(t);d=nz((U[k]*(1-h)+U[k+1]*h)*np.cos(a)+(S[k]*(1-h)+S[k+1]*h)*np.sin(a));P.append(c+d*(cast(g,[src] if isinstance(src,str) else src,c,d,lim)+r*(out)+(hump(t) if hump else 0)))
    R=[r*(tip if j in(0,n-1) else 1) for j in range(n)];Q=g.tube(key,P,R,sm,m=3);note(Q,r,i);return Q
def rope(P,R,wf,kind,seed,ns=5,den=.8,m=4):
    """떠 있는 줄(관). wf(점들) -> 무게 행렬"""
    C=path(P,m);n=len(C);T,U,S=frames(C,(.13,1,.21));r=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(R)),R);A=[];F=[];uvf=[];luf=[];L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    for i in range(n):
        for j in range(ns):b=2*np.pi*j/ns;A.append(C[i]+(U[i]*np.cos(b)+S[i]*np.sin(b))*r[i])
    for i in range(n-1):
        for j in range(ns):
            q=[(i,j),(i,j+1),(i+1,j+1),(i+1,j)]
            for t in ((0,1,2),(0,2,3)):F.append([q[k][0]*ns+q[k][1]%ns for k in t]);uvf.append([(q[k][1]*2*np.pi/ns*max(r),L[q[k][0]]) for k in t]);luf.append([(q[k][1]/ns,L[q[k][0]]) for k in t])
    A=np.array(A);F=np.array(F);uvf=np.array(uvf);luf=np.array(luf)
    if (np.cross(A[F[:,1]]-A[F[:,0]],A[F[:,2]]-A[F[:,0]])*(A[F].mean(1)-C[[t[0]//ns for t in F]])).sum()<0:F=F[:,::-1];uvf=uvf[:,::-1];luf=luf[:,::-1]
    PARTS.append(dict(P=A,T=F,W=top4(wf(A,C)),kind=kind,uvw=np.zeros((len(A),2)),uvf=uvf,luf=luf,lu=np.zeros((len(A),2)),seed=seed,den=den,rad=float(max(r))))
def along(names):
    """줄을 따라 뼈 names 를 차례로 섞는 무게"""
    def f(A,C):
        n=len(C);ns=len(A)//n;W=np.zeros((len(A),len(NAMES)))
        for i in range(n):
            x=i/(n-1)*(len(names)-1);k=min(int(x),len(names)-2);h=x-k;w=np.zeros(len(NAMES));w[IX[names[k]]]+=1-h;w[IX[names[k+1]]]+=h;W[i*ns:(i+1)*ns]=w
        return W
    return f
TREE={}
def weave(s,a,r,pitch,k):
    """비늘처럼 엇갈려 짠 무늬: s 길이, a 둘레(0~1), k 둘레 칸 수"""
    x=s/(r*pitch);return np.sqrt((1-np.abs(((x+a*k)%1)-.5)*2)*(1-np.abs(((x-a*k)%1)-.5)*2))
def braid(q,n,pitch=0):
    """겉면 자리 q 가 어느 줄의 어디인지: (꼬임 무늬 0~1, 줄 번호 난수, 줄 가운데에서 벗어난 정도 0~1)"""
    if 'k' not in TREE:
        TREE['P']=np.concatenate([l[0] for l in LINES]);TREE['T']=np.concatenate([l[1] for l in LINES]);TREE['s']=np.concatenate([l[2] for l in LINES]);TREE['i']=np.concatenate([np.full(len(l[0]),l[3]) for l in LINES]);TREE['r']=np.concatenate([np.full(len(l[0]),l[4]) for l in LINES]);TREE['k']=cKDTree(TREE['P'])
    d,k=TREE['k'].query(q);T=TREE['T'][k];v=q-TREE['P'][k];s=TREE['s'][k]+(v*T).sum(1);v=v-T*(v*T).sum(1)[:,None];a=nz(np.cross(T,V(.31,.9,.27)));b=np.cross(T,a);th=np.arctan2((v*b).sum(1),(v*a).sum(1));r=TREE['r'][k];e=np.linalg.norm(v,axis=1)/r
    h=np.sin(TREE['i'][k]*12.9898)*43758.5453;h=h-np.floor(h);p=weave(s,th/(2*np.pi),r,pitch,3) if pitch else np.abs(((s/(r*2.1)+th/(2*np.pi)*2)%1)-.5)*2;return p,h,np.clip(e,0,2)
