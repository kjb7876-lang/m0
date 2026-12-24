"""등줄기 곡선으로 움직이는 몸(뱀·긴 꼬리). 자세 = 조종점 [(원화 x, 원화 y, 옆 m)…] 꼬리 → 머리. 마디마다 (숙임 φ, 옆 기울기 k, 길이 ds)로 바꿔 섞은 뒤 다시 이어 붙이므로 길이가 줄지 않는다.
뼈는 모두 root 의 자식이고 자리·방향을 그대로 적는다."""
import numpy as np,math
from moves import m2q
def cr(P,n):
    """캣멀롬 곡선을 거리 고르게 n 점으로"""
    P=np.asarray(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        for t in np.linspace(0,1,24,endpoint=False):o.append(.5*((2*Q[i])+(-Q[i-1]+Q[i+1])*t+(2*Q[i-1]-5*Q[i]+4*Q[i+1]-Q[i+2])*t*t+(-Q[i-1]+3*Q[i]-3*Q[i+1]+Q[i+2])*t**3))
    o.append(Q[-2]);o=np.array(o);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o[:,:3],axis=0),axis=1))];s=np.asarray(n) if np.ndim(n) else np.linspace(0,1,n);return np.stack([np.interp(s*d[-1],d,o[:,i]) for i in range(o.shape[1])],1),d[-1]
class Worm:
    def __init__(s,rest,to3,radius,N,anchor):
        """rest 조종점, to3 (x,y,옆)->3D, radius 마디별 반지름 함수(f 0~1), N 마디 수, anchor 땅에 닿아 버티는 마디 번호"""
        s.to3=to3;s.N=N;s.f=np.linspace(0,1,N);s.r=np.array([radius(f) for f in s.f]);s.a=anchor;s.rest=s.pose(rest);s.C0,s.R0=s.build(s.rest)
    def pose(s,P):
        P=np.array([list(s.to3(*q[:3])) for q in P]);C,_=cr(P,s.N);d=np.diff(C,axis=0);ds=np.linalg.norm(d,axis=1);d/=ds[:,None];h=np.hypot(d[:,1],d[:,2]);return dict(phi=np.unwrap(np.arctan2(d[:,1],d[:,2])),k=np.arctan2(d[:,0],h),ds=ds,p=C[s.a].copy(),roll=np.zeros(s.N))
    def mix(s,a,b,w):return {q:a[q]*(1-w)+b[q]*w for q in a}
    def build(s,o,floor=None):
        h=np.cos(o['k']);d=np.stack([np.sin(o['k']),h*np.sin(o['phi']),h*np.cos(o['phi'])],1)*o['ds'][:,None];C=np.vstack([np.zeros(3),np.cumsum(d,0)]);C+=o['p']-C[s.a]
        if floor is not None:C[:,1]+=floor-(C[:,1]-s.r*o.get('fl',1.)).min()
        ph=np.r_[o['phi'][0],(o['phi'][1:]+o['phi'][:-1])/2,o['phi'][-1]];k=np.r_[o['k'][0],(o['k'][1:]+o['k'][:-1])/2,o['k'][-1]];R=[]
        for p,q,ro in zip(ph,k,o['roll']):   # 앞 T, 위 U, 옆 S
            T=np.array([math.sin(q),math.cos(q)*math.sin(p),math.cos(q)*math.cos(p)]);S=np.array([math.cos(q),-math.sin(q)*math.sin(p),-math.sin(q)*math.cos(p)]);U=np.cross(T,S);c,n=math.cos(ro),math.sin(ro);R.append(np.stack([S*c+U*n,U*c-S*n,T],1))
        return C,np.array(R)
