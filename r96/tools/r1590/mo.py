"""R1590 동작 공방 — 몸통·팔다리 IK·날개를 '조종값'으로 적고, 30fps 뼈 회전으로 굽는다."""
import numpy as np, math
from kit import nz,smooth,cat
D2=math.pi/180
def Rx(a):c,s=math.cos(a*D2),math.sin(a*D2);return np.array([[1,0,0],[0,c,-s],[0,s,c]],float)
def Ry(a):c,s=math.cos(a*D2),math.sin(a*D2);return np.array([[c,0,s],[0,1,0],[-s,0,c]],float)
def Rz(a):c,s=math.cos(a*D2),math.sin(a*D2);return np.array([[c,-s,0],[s,c,0],[0,0,1]],float)
def E(p=0,y=0,r=0):return Ry(y)@Rx(p)@Rz(r)
def m2q(R):
    t=np.trace(R)
    if t>0:s=math.sqrt(t+1)*2;q=[(R[2,1]-R[1,2])/s,(R[0,2]-R[2,0])/s,(R[1,0]-R[0,1])/s,s/4]
    else:
        i=int(np.argmax(np.diag(R)));j,k=(i+1)%3,(i+2)%3;s=math.sqrt(max(1e-12,1+R[i,i]-R[j,j]-R[k,k]))*2;q=[0]*4;q[i]=s/4;q[j]=(R[j,i]+R[i,j])/s;q[k]=(R[k,i]+R[i,k])/s;q[3]=(R[k,j]-R[j,k])/s
    return nz(np.array(q))
def q2m(q):
    x,y,z,w=nz(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def slerp(A,B,t):
    a,b=m2q(A),m2q(B)
    if a@b<0:b=-b
    d=min(1,a@b);th=math.acos(d)
    if th<1e-5:return A if t<.5 else B
    return q2m((a*math.sin((1-t)*th)+b*math.sin(t*th))/math.sin(th))
def fromto(a,b):
    a,b=nz(a),nz(b);v=np.cross(a,b);c=a@b
    if c>1-1e-9:return np.eye(3)
    if c<-1+1e-6:
        p=nz(np.cross(a,[1,0,0] if abs(a[0])<.9 else [0,1,0]));return 2*np.outer(p,p)-np.eye(3)
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def powr(R,k,mx=None):
    q=m2q(R);q=q if q[3]>=0 else -q;a=2*math.acos(min(1,q[3]));ax=q[:3]/(math.sin(a/2)+1e-12);b=a*k
    if mx is not None:b=min(b,mx*D2)
    return q2m(np.r_[ax*math.sin(b/2),math.cos(b/2)])
def frame(d,p):
    d=nz(d);p=np.asarray(p,float);p=p-d*(p@d);p=nz(p);return np.stack([d,p,np.cross(d,p)],1)
def ik2(S,W,a,b,pole):
    v=W-S;d=np.linalg.norm(v);L=(a+b)*.9985;over=max(0,d-L);d=min(d,L);u=nz(v);x=(a*a-b*b+d*d)/(2*d);h=math.sqrt(max(0,a*a-x*x));p=np.asarray(pole,float);p=nz(p-u*(p@u));return S+u*x+p*h,S+u*d,over
def track(keys,t):
    """[(시각,값,(선택)기울기 배율)] — 넘침 없는 부드러운 곡선(각 성분마다 단조 3차)"""
    T=np.array([k[0] for k in keys],float);Y=np.array([np.atleast_1d(np.asarray(k[1],float)) for k in keys]);n=len(T)
    if n==1 or t<=T[0]:return Y[0]
    if t>=T[-1]:return Y[-1]
    h=np.diff(T)[:,None];dl=np.diff(Y,axis=0)/h;m=np.zeros_like(Y)
    for i in range(1,n-1):
        a,b=dl[i-1],dl[i];w1=2*h[i]+h[i-1];w2=h[i]+2*h[i-1];ok=(a*b)>0;m[i]=np.where(ok,(w1+w2)/(np.where(ok,w1/np.where(a==0,1,a)+w2/np.where(b==0,1,b),1)),0)
        if len(keys[i])>2:m[i]*=keys[i][2]
    i=int(np.searchsorted(T,t)-1);H=T[i+1]-T[i];s=(t-T[i])/H;return (2*s**3-3*s*s+1)*Y[i]+(s**3-2*s*s+s)*H*m[i]+(-2*s**3+3*s*s)*Y[i+1]+(s**3-s*s)*H*m[i+1]
def spring(vals,dt,f,z,r=0.,loop=False):
    """2차 따라가기: f 빠르기(Hz) z 감쇠 r 먼저 반응하는 몫"""
    x=np.asarray(vals,float);k1=z/(math.pi*f);k2=1/(2*math.pi*f)**2;k3=r*z/(2*math.pi*f);X=np.vstack([x]*3) if loop else x;y=X[0].copy();v=np.zeros_like(y);px=X[0];o=[]
    for c in X:
        xd=(c-px)/dt;px=c;kk=max(k2,dt*dt/2+dt*k1/2,dt*k1);y=y+dt*v;v=v+dt*(c+k3*xd-y-k1*v)/kk;o.append(y.copy())
    o=np.array(o);return o[-len(x):] if loop else o
