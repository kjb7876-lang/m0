"""네 발 짐승 공용: 몸통 뼈(hips→chest→head→jaw, 꼬리 t0..)는 Slug 처럼 적고, 다리 넷은 발 자리에서 거꾸로 푼다(IK).
다리 값 'FR','FL','BR','BL' = (바깥, 위, 앞, 발끝 굽힘 도, 발 돌림 도). 'free' = 0 이면 발이 땅에, 1 이면 몸을 따라간다(쓰러질 때)."""
from mound import *
import hum as _h
LG4=('FR','FL','BR','BL')
def qrig(hips,chest,head,jaw,nose,tail=(),front=None,hind=None,extra=()):
    """front/hind = (어깨, 팔꿈치, 손목, 발끝) 오른쪽 값을 +X 로"""
    R=Rig();A=R.add;A('root',V(0,0,0),V(0,.1,0));A('hips',V(*hips),V(*chest),'root');A('chest',V(*chest),V(*head),'hips');A('head',V(*head),V(*nose),'chest')
    if jaw is not None:A('jaw',V(*jaw),V(*nose)-Y*.08,'head')
    for i in range(len(tail)-1):A('t%d'%i,V(*tail[i]),V(*tail[i+1]),'t%d'%(i-1) if i else 'hips')
    R.L4={}
    for k in LG4:
        L=[MR(p,k[1]) for p in (front if k[0]=='F' else hind)];pa='chest' if k[0]=='F' else 'hips';R.L4[k]=L
        for n,a,b in zip('ulf',L,L[1:]):A(n+k,a,b,pa if n=='u' else ('u' if n=='l' else 'l')+k)
    for n,a,b,p in extra:A(n,V(*a),V(*b),p)
    return R
def w_leg4(R,k,b=.07,top=.12):
    """다리 무게를 자리로 잰다"""
    s,e,w,t=R.L4[k];pa='chest' if k[0]=='F' else 'hips';u=nz(e-s);v=nz(w-e);m=nz(u+v)
    def f(p,i=0,j=0):a=float(smooth(((p-s)@u+top)/(top+.10)));q=float(smooth(((p-e)@m+b)/(2*b)));c=float(smooth(((p-w)@v+.05)/.08));return {pa:1-a,'u'+k:a*(1-q),'l'+k:a*q*(1-c),'f'+k:a*q*c}
    return f
class Quad4(Slug):
    def __init__(s,R,spr={},pv=(0,0,0),base={}):
        super().__init__(R,spr,pv);s.lb={n+k for n in 'ulf' for k in LG4};s.nb=[n for n in s.nb if n not in s.lb]
        for n in s.lb:[s.BASE.pop(n+q) for q in ('','_','@')]
        for k in LG4:_h.N_[k]=5;s.BASE[k]=np.zeros(5)
        _h.N_['free']=1;s.BASE['free']=np.zeros(1)
        for a,v in base.items():s.BASE[a]=full(a,v)
    def solve(s,c,y=None):
        P,W=super().solve(c,y);J=s.J;R=s.R;fr=float(np.clip(c['free'][0],0,1))
        for k in LG4:
            u,l,f=['%s%s'%(n,k) for n in 'ulf'];pa=R.P[u];m=V(SX[k[1]],1,1);q=c[k];tip=R.L4[k][3];S=P[pa]+W[pa]@(J[u]-J[pa]);g=tip+q[:3]*m;h=P[pa]+W[pa]@(tip+q[:3]*m-J[pa]);Rf=Ry(q[4]*SX[k[1]])@Rx(q[3]);T=g*(1-fr)+h*fr
            if fr>0:
                a=slerp(I3,W[pa],fr);Rf=a@Rf
            A=T+Rf@(J[f]-tip);a,b=np.linalg.norm(J[l]-J[u]),np.linalg.norm(J[f]-J[l]);d=nz(J[f]-J[u]);v=J[l]-J[u];p0=nz(v-d*(v@d));pole=nz(p0*.35+(W[pa]@p0)*.65);mn=abs(a-b)*1.03;ds=np.linalg.norm(A-S)
            if ds<mn:s.warn['접힘'+k]=max(s.warn.get('접힘'+k,0),mn-ds);A=S+nz(A-S)*mn   # 두 마디 길이가 많이 다르면 너무 가까운 발은 못 접는다
            K,T_,ov=ik2(S,A,a,b,pole)
            if ov>.004:s.warn['다리'+k]=max(s.warn.get('다리'+k,0),ov)
            q0=nz(np.cross(d,p0));q1=nz(np.cross(nz(T_-S),pole));P[u]=S;W[u]=frame(nz(K-S),q1)@frame(nz(v),q0).T;P[l]=K;W[l]=frame(nz(T_-K),q1)@frame(nz(J[f]-J[l]),q0).T;P[f]=T_;W[f]=Rf
        s.P,s.W=P,W;return P,W
    def step(s,p,k,am=.20,lift=.10,duty=.62,toe=34.):
        """한 발의 걸음(0~1). 선 자세의 벌림은 걸음에서 가운데로 모은다"""
        p%=1.;b=s.BASE[k]
        if p<duty:u=p/duty;v=[0,.035*float(smooth((u-.70)/.30)),am-2*am*u,toe*float(smooth((u-.70)/.30))-6*float(1-smooth(u/.14))]
        else:u=(p-duty)/(1-duty);v=[.012*math.sin(math.pi*u),lift*math.sin(math.pi*u**.9)+.035*(1-u),-am+2*am*float(smooth(u)),float(np.interp(u,[0,.3,.65,1],[toe,toe*1.3,4,-6]))]
        return np.r_[v[0]-b[0]*.5,v[1]-b[1],v[2]-b[2],v[3]-b[3],0]
