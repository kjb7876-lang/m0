"""원화의 천 자락을 그 자리 그대로 떼어 세우는 띠. ribbon() 은 원화 화소 길을 따라가며 자리·결을 함께 옮기므로 옆에서 보면 원화와 같고, turn 으로 돌려 놓으면 앞뒤 부피가 생긴다."""
import math,numpy as np
from art import *
def ribbon(M,A,name,path,to3,off,W,side=1,turn=0.,axis=(0.,0.),nu=6,nv=12,camber=.55,rag=.10,g=1.,fn=None,seed=0,thick=.010,tag='veil',root=.55,edge=.30,dens=1.5,lift=.0,grow=1.,tint=(1,1,1),wave=.012,ao=.4,ext=None):
    """path [(x,y,반폭[,오른 반폭])] 뿌리→끝, off 몸 가운데에서 옆으로 떨어진 거리(m) 목록, side ±1 왼·오른, turn 세로축(axis x,z) 둘레로 도는 각(도, + 는 뒤로 벌어짐), ext 끝을 더 늘이는 배수"""
    r=np.random.default_rng(1000+seed);t=np.linspace(0,1,nv);cc,xx,wl,wr=band([tuple(q) for q in path],t,200);o=np.interp(t,np.linspace(0,1,len(off)),off);u=np.linspace(-1,1,nu);P=np.zeros((nv,nu,3));N=np.zeros((nv,nu,3));G=np.zeros((nv,nu,2));e=r.normal(size=(nv,2))*rag;e[0]=0;rg=r.uniform(0,rag*1.5,nu);f0=r.uniform(0,6.3);L=np.linalg.norm(np.diff(cc,axis=0),axis=1).sum();T=np.gradient(cc,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];a=math.radians(turn)*side
    for i in range(nv):
        for j in range(nu):
            v=u[j]*(1+(e[i,0] if j==0 else e[i,1] if j==nu-1 else 0));w=(wr[i] if v>0 else wl[i]);q=cc[i]+xx[i]*w*v-T[i]*(L*rg[j]*t[i]**4);G[i,j]=q;p=to3(q[0],q[1])+0.;p=(p-to3(*cc[i]))*grow+to3(*cc[i]);d=camber*w/200*grow
            p[0]=side*(o[i]+lift*t[i]-d*v*v+wave*math.sin(3.1*v+7*t[i]+f0)*t[i]);P[i,j]=p;n=np.array([side*1.,-.5*v*camber*xx[i][1],.5*v*camber*xx[i][0]]);N[i,j]=n
    if turn:
        c_,s_=math.cos(a),math.sin(a);ax=np.array([axis[0],0,axis[1]]);R_=np.array([[c_,0,-s_],[0,1,0],[s_,0,c_]]);P=(P-ax)@R_.T+ax;N=N@R_.T
    def sh(c,H,W_,hm,wm,r_):
        x=np.linspace(0,1,H)[:,None,None];y=np.linspace(-1,1,W_)[None,:,None];k=np.clip((np.abs(y)-.82)/.14,0,1)*np.clip(x/.25,0,1);c=c*(root+(1-root)*np.clip(x/.4,0,1)**1.2)*(1+edge*k);return fn(c,H,W_,hm,wm,r_) if fn else c
    quad(M,G,P,W,A,name,nz(N),g=g,ao=ao,thick=thick,tag=tag,dens=dens,fn=sh,tint=tint);return P

def planar(M,L,g=1.,ao=.4,top=.35,relief=0.,pw=3.,fn=None,q=None):
    """마지막 조각을 원화 투영으로 다시 칠한다. L = [(그림, 층, 3D 점 → 화소 함수, 법선 → 무게 함수)]. relief 만큼 밝은 결을 도드라지게 한다"""
    q=q or M.parts[-1];P=q['P'];N=q['N'];o=[(A,n,np.array([[f(p) for p in r] for r in P],float),np.array([[max(1e-3,k(v)) for v in r] for r in N],float)) for A,n,f,k in L]
    if relief:
        l=sum(cv2.remap(A.lay[n][0],((G[...,0]+.5)*K-.5).astype(np.float32),((G[...,1]+.5)*K-.5).astype(np.float32),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR).mean(2)*k**pw for A,n,G,k in o)/sum(k**pw for *_,k in o);l=(l-cv2.GaussianBlur(l,(0,0),2.5))/60;P+=N*np.clip(l,-1,1)[...,None]*relief
        P[:,-1]=P[:,0] if np.allclose(P[:,-1],P[:,0],atol=relief*3) else P[:,-1]
    q['paint']=art(o,g,ao,top,pw,fn=fn);return q

def polar(M,A,name,cx,cy,a0,a1,to3,th,W,nv=60,nu=6,g=1.,rmin=20,rmax=200,mask=None,tag='body',dens=1.8,lump=.0,seed=0,q=.5,ao=.4,fn=None,clip=None,rel=0.):
    """원화의 초승달·고리 모양을 가장자리까지 그대로 오려 좌우로 두툼한 몸으로 세운다. (cx,cy) 가운데 화소, 각은 화면 기준(오른쪽 0, 위 90, 도), to3(x,y) → 가운데 면의 3D 점, th(f) 반두께(m), W(p,i,j)"""
    ok=A.lay[mask or name][1];an=np.linspace(math.radians(a0),math.radians(a1),nv);rs=np.arange(rmin,rmax,.5);ri=[];ro=[]
    for i,a in enumerate(an):
        v=ok[np.clip(np.round(cy-np.sin(a)*rs).astype(int),0,A.h-1),np.clip(np.round(cx+np.cos(a)*rs).astype(int),0,A.h-1)];k=np.where(v)[0];lo,hi=(rs[k[0]],rs[k[-1]]) if len(k) else (np.nan,np.nan)
        if clip:c=clip(i/(nv-1));lo,hi=max(lo,c[0]),min(hi,c[1])
        ri.append(lo);ro.append(hi)
    ri,ro=(np.interp(np.arange(nv),np.where(np.isfinite(x))[0],np.array(x)[np.isfinite(x)]) for x in (ri,ro));r_=np.random.default_rng(seed);ph=r_.uniform(0,6.3,4);m=2*nu;P=np.zeros((nv,m+1,3));G=np.zeros((nv,m+1,2));O=np.zeros_like(P);O0=to3(cx,cy)
    for i,a in enumerate(an):
        f=i/(nv-1);rd=nz(to3(cx+math.cos(a)*50,cy-math.sin(a)*50)-O0)
        for j in range(m+1):
            b=(2*math.pi)*(j%m)/m;u=-math.cos(b);u2=(1-q)*u+q*(1-2*abs(1-(b/math.pi)))*-1 if 0 else (1-q)*u+q*((2*b/math.pi-1) if b<=math.pi else (3-2*b/math.pi));c=(ri[i]+ro[i])/2;h=max(1.,(ro[i]-ri[i])/2);r=c+h*u;x,y=cx+math.cos(a)*r,cy-math.sin(a)*r;rg=c+h*u2*.93;G[i,j]=(cx+math.cos(a)*rg,cy-math.sin(a)*rg);d=math.sin(b)*th(f)*(1+lump*math.sin(11*a+4*u+ph[0])+lump*.6*math.sin(23*a-5*u+ph[1]));p=to3(x,y).copy();p[0]+=d;P[i,j]=p;O[i,j]=V(1,0,0)*math.sin(b)+rd*u*.8
    M.add(P,[[W(P[i,j],i,j) for j in range(m+1)] for i in range(nv)],art([(A,name,G,np.ones(G.shape[:2]))],g,ao,.35,fn=fn),nz(O),True,dens,tag);return an,ri,ro
