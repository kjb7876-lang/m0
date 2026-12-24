"""팔다리를 '향할 쪽'으로 적는 자세 도우미. mot 의 E(숙임,돌기,기울기) 값으로 바꿔 준다.
raw(e) 를 부르면 '=뼈' 열쇠는 좌우 거울 없이 그대로 들어간다."""
from mot import *
def eul(R,g):
    i,j,k=['xyz'.index(c) for c in g];sg=1. if (i,j,k) in ((0,1,2),(1,2,0),(2,0,1)) else -1.;b=math.asin(np.clip(sg*R[i,k],-1,1));a=math.atan2(-sg*R[j,k],R[k,k]);c=math.atan2(-sg*R[i,j],R[i,i]);o=[0,0,0];o[i],o[j],o[k]=np.degrees([a,b,c]);return o
def m2e(R):
    for g in ('yxz','xyz','zyx','zxy','xzy','yzx'):
        r=eul(R,g)
        if np.abs(E(*r)-R).max()<1e-6:return V(*r)
    raise ValueError('E 순서')
def raw(e):
    ex=e.exp;e.exp=lambda k,v:[(k[1:],np.atleast_1d(np.array(v,float)))] if k[0]=='=' else ex(k,v);return e
def limb(R,bones,tw=None):
    """bones 사슬이 향할 쪽들(첫 뼈의 부모 좌표) → {'=뼈':값}. tw 뼈마다 제 축으로 비트는 각"""
    D=[nz(R.T[b]-R.J[b]) for b in bones]
    def f(*dirs,tw=None):
        W=I3;o={}
        for i,(b,d0,d) in enumerate(zip(bones,D,dirs)):
            Wn=fromto(d0,nz(np.asarray(d,float)))
            if tw and tw[i]:u=nz(np.asarray(d,float));a=tw[i]*D2/2;Wn=q2m(np.r_[u*math.sin(a),math.cos(a)])@Wn
            o['='+b]=m2e(W.T@Wn);W=Wn
        return o
    return f
