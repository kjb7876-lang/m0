"""옷감·고무·금속을 원화 없이 칠하는 물감(R2782). 현대 옷처럼 원화가 시대에 안 맞을 때 쓴다."""
import numpy as np,cv2
from lib import Paint,V
def fab(col,g=1.,weave=.05,fold=.10,seam=0,hem=0.,shine=0.,seed=0,dirt=0.):
    """원화를 비추지 않는 옷감: 고른 색 + 큰 접힘 몇 줄 + 잔 올. seam = 가로 박음질 줄 수, shine = 나일론의 띠 빛"""
    def f(o,H,W,hm,wm,r):
        r=np.random.RandomState(seed+int(col[0]));v=np.linspace(0,1,H)[:,None];u=np.linspace(0,1,W)[None];c=np.ones((H,W,1),np.float32)*V(*col)
        mm=H/max(hm,1e-3);big=lambda sx,sy:(lambda q:q/(q.std()+1e-6))(cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=max(1.,sx*mm),sigmaY=max(1.,sy*mm)))
        yy,xx=np.mgrid[0:H,0:W].astype(np.float32);n0=cv2.remap(big(.050,.0075),xx,(yy+.34*np.abs(xx-W/2))%(H-1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);b=n0   # 비스듬히 당겨진 구김
        n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=.6,sigmaY=1.6);n/=n.std()+1e-6;k=1-fold*1.5*np.clip(-b-.55,0,1.3)+fold*.75*np.clip(b-.7,0,1.2)+weave*n;k=k*(1-dirt*np.clip((v-.55)/.45,0,1)*(.75+.25*np.clip(big(.03,.03),-1,1)))
        if seam:q=(v*seam)%1.;d=np.minimum(q,1-q)*np.ones_like(u);k=k*(1-.50*np.exp(-(d/.075)**2)+shine*np.exp(-((q-.34)/.13)**2)*(.75+.25*np.clip(b,-1,1)))
        if hem:k=k*np.where((v>1-hem),.80+.16*np.sign(np.sin(u*W*.9)),1.)
        return np.clip(c*k[...,None]*g,0,255)
    return Paint('leg1',fn=f,grain=0,ao=.55,top=.4)
