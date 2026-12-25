"""찌르는 자세를 자리로 푼다: 손과 바늘 끝이 갈 곳을 주면 aR 과 hR 을 돌려준다"""
import sys;sys.path[:0]=['/tmp/s98']
from pack98 import *
import motion98 as m,json
from scipy.optimize import least_squares
m.drape=m.hair=m.cords=lambda *a:{};m.build(R,only=['idle'],verbose=False);H=m.H;V=lambda *a:np.array(a,float);J=R.J
ln=np.linalg.norm(J['ndt']-J['ndl']);r0=np.linalg.norm(J['ndl']-J['handR'])
def go(kw,hand,tip,x0,roll):
    def f(x):
        c=H.mk(**kw,aR=V(x[0],x[1],x[2],.2,.1),hR=V(0,x[3],x[4],roll-H.BASE['hR'][3]),gR=V(.80,-14,0,0));P,W=H.solve(c);h=P['handR'];d=nz(W['handR']@(J['ndt']-J['ndl']));return h,d,P,W
    want=nz(tip-hand)
    def e(x):h,d,P,W=f(x);return np.r_[(h-hand)*6,(d-want)*2,np.array(x[:3])*.02]
    s=least_squares(e,x0,diff_step=1e-3);h,d,P,W=f(s.x);g=(np.linalg.norm(tip-h)-r0)/ln;return s.x.round(3).tolist(),h.round(3).tolist(),(h+d*np.linalg.norm(tip-h)).round(3).tolist(),round(float(g),2),P['armR'].round(3).tolist(),P['head'].round(2).tolist()
B=H.BASE
C1=dict(hip=V(.01,-.165,-.21),hipR=V(12,24,2),spi=V(5,8,0),che=V(4,14,0),lR=V(.03,0,-.40,34,14),lL=V(.0,0,.10,0,0))
C2=dict(hip=V(.01,-.180,-.195),hipR=V(14,27,2),spi=V(5,9,0),che=V(4,15,0),lR=V(.03,0,-.40,38,14),lL=V(.0,0,.10,0,0))
for n,c,h,t in (('.86',C1,V(-.04,1.00,.34),V(.0,.80,.77)),('1.02',C2,V(-.03,.97,.36),V(.01,.76,.79))):print(n,go(c,h,t,[-.27,0.,.6,-40,-20],24))
