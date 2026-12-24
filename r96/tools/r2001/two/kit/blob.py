"""둥근 덩어리(떠다니는 구슬·열매·사탕)를 여러 방향 원화로 비춰 입히는 도구.
View(원화, 층, 방위, 짝[(모델 점, 원화 화소)…]) : 모델 점을 그 방향에서 본 자리로 옮긴 뒤 얇은 판 휨으로 원화 화소에 맞춘다. skin() 이 면 방향에 따라 섞어 입힌다."""
from art import *
from scipy.interpolate import RBFInterpolator as RBF
class View:
    def __init__(s,A,lay,az,pairs,el=0.,flip=False,off=0.,sm=.0):
        """az: 카메라 방위(도, 0 앞, -90 몸의 오른쪽(-X), 180 뒤). flip: 왼쪽 몸에 거울로 쓸 때 짝은 그대로 두고 x 를 뒤집는다. off: 섞는 경계를 옮길 때 무게 방향만 돌리는 각"""
        s.A,s.lay,s.flip=A,lay,flip;a,e=math.radians(az),math.radians(el);s.c=V(math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e));s.r=nz(np.cross(Y,s.c));s.u=np.cross(s.c,s.r);w=math.radians(az+off);s.w=V(math.sin(w)*math.cos(e),math.sin(e),math.cos(w)*math.cos(e))
        p=np.array([s.p2(q) for q,_ in pairs]);g=np.array([q for _,q in pairs],float);s.f=RBF(p,g,kernel='thin_plate_spline',smoothing=sm)
    def p2(s,q):q=np.asarray(q,float);q=q*V(-1,1,1) if s.flip else q;r=s.r;return np.stack([q@s.r,q@s.u],-1)
    def uv(s,P):sh=P.shape[:-1];return s.f(s.p2(P.reshape(-1,3))).reshape(*sh,2)
    def k(s,N):n=N*V(-1,1,1) if s.flip else N;return np.clip(n@s.w*.5+.5,0,1)
def normals(P,wrap,O):
    du=np.gradient(P,axis=1);dv=np.gradient(P,axis=0)
    if wrap:du[:,0]=du[:,-1]=(P[:,1]-P[:,-2])/2
    N=np.cross(du,dv);N=-N if (N*O).sum()<0 else N;b=np.linalg.norm(N,axis=2)<1e-10;return nz(np.where(b[...,None],O,N))
def skin(M,P,O,VW,W,g=1.,wrap=True,dens=1.5,tag='body',pw=14.,ao=.4,top=.35,fn=None,tint=(1,1,1),gs=None,soft=None):
    N=normals(P,wrap,np.asarray(O,float));N2=N if soft is None else nz(N*(1-soft)+nz(np.asarray(O,float))*soft);L=[(v.A,v.lay,v.uv(P),v.k(N2)) for v in VW];return M.add(P,W,art(L,g,ao,top,pw,fn,tint),O,wrap,dens,tag)
def lum(A,lay,s1=10,s2=60):
    l=cv2.GaussianBlur(A.lay[lay][0].mean(2),(0,0),s1);return l-cv2.GaussianBlur(l,(0,0),s2)
def pick(L,G):
    q=np.clip(((G+.5)*K-.5).astype(int),0,L.shape[0]-1);return L[q[...,1],q[...,0]]
def sph(nv,nu,th0=0.):
    """위 꼭지에서 아래 꼭지로 가는 구 방향 격자"""
    f=np.linspace(.012,math.pi-.012,nv)[:,None];t=(np.linspace(0,2*math.pi,nu+1)+th0)[None];return np.stack([np.sin(f)*np.sin(t),np.cos(f)*np.ones_like(t),np.sin(f)*np.cos(t)],-1)
