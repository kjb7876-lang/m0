"""떠다니는 몹 공용(다리 대신 꼬리 자락): 움직임 틀 Flo, 앞이 열린 두건 hood(), 찢긴 자락 rag(). hum.py 의 rig 를 그대로 쓰고 다리 뼈에는 조각을 달지 않는다.
꼬리 뼈는 rig(extra=[('t0',a,b,'hips'),('t1',…,'t0'),…]) 로 달고 Flo(…,tail=('t0','t1','t2')) 에 적는다."""
from hum import *
def hood(M,C,HV,BV,wd,dp,W,g=1.08,op=.60,cut=.62,drop=.085,tag='hood',bf=(5,.03,7.),dens=1.9,nu=26,nv=17,gb=.16):
    """두건: 뒤와 옆을 두른 큰 천 + 이마 위로 뾰족하게 내려온 챙. C·띠는 꼭대기→목. op = 앞이 열린 반각, cut = 챙이 끝나는 자리, drop = 옆으로 갈수록 내려오는 깊이"""
    fd=lambda th,v:1+bf[1]*np.sin(bf[0]*th+bf[2]*v)*smooth(v/.3);n=len(C);limb(M,C,HV,W,nu=nu,nv=nv,arc=(op,2*pi_-op),wide=wd,deep=dp,bump=fd,g=g,ao=.35,top=.25,tag=tag,cap=(.012,0),dens=dens);inner(M,.012,gb,tag+'in',.4,1)
    q=lambda L:[np.interp(x,np.linspace(0,1,len(L)),L) for x in np.linspace(0,cut,5)];c=cat(np.array(C,float),np.linspace(0,cut*(n-1),5));limb(M,c,BV,W,nu=16,nv=10,arc=(-op-.02,op+.02),wide=q(wd),deep=np.array(q(dp))*np.array([1,1,1,1.03,1.10]),bump=fd,g=g*1.04,ao=.25,top=.25,tag='brim',dens=dens);b=M.parts[-1]['P'];b[...,1]-=drop*(np.abs(np.linspace(-1,1,b.shape[1]))**1.3)[None]*(np.linspace(0,1,b.shape[0])**2.2)[:,None];inner(M,.012,gb*.9,tag+'in',.4,1)
pi_=math.pi
def rag(M,A,name,bd,P,hw,out,W,g=1.,nv=11,nu=5,thick=.014,wave=.020,gb=.45,dens=1.25,tag='rag'):
    """찢긴 자락 한 가닥: 원화 띠 bd 를 3D 줄 P 로 옮김. 끝은 뾰족하게(hw 마지막 값 .012 안팎)"""
    return strap(M,np.array(P,float),hw,out,W,A,name,bd,g,nv=nv,nu=nu,thick=thick,tag=tag,dens=dens,wave=wave,gb=gb)
class Flo(Hum):
    def __init__(s,R,tail=('t0','t1','t2'),tk=((.75,2.6,.40,70),(.45,2.1,.36,60),(.35,1.8,.34,60)),spr={},**k):
        """tail = 꼬리 뼈 사슬(위→끝), tk = 각 뼈의 (따라가는 정도, 빠르기, 감쇠, 한계)"""
        s.tail=tail;q={}
        for i,n in enumerate(tail):q[n]=(R.P[n],)+tuple(tk[min(i,len(tk)-1)])
        q.update(spr);super().__init__(R,spr=q,**k)
    def fidle(s,T=3.2,bob=.035,sway=1.,tail=7.,head=1.,arm=1.,wing=0.,add=None):
        """제자리에서 둥실둥실. tail = 꼬리 물결(도)"""
        def f(t):
            p=t/T;o=dict(hip=V(.012*S_(p,.2)*sway,bob*S_(p),0),hipR=V(1.8*S_(p,.15),2.2*sway*S_(p,.3),1.4*sway*S_(p,.05)),spi=V(1.2*S_(p,.25),0,0),che=V(1.8*S_(p,.32),1.*sway*S_(p,.1),-1.*sway*S_(p,.1)),hed=V(2.4*S_(p,.45),5*head*S_(p,.15),3*head*S_(p,.35)),w=V(wing*S_(p,.25)+wing*.3,-wing*.4*S_(p,.33),wing*.7*S_(p,.42)),aR=V(.004*S_(p,.2),.014*arm*S_(p,.35),.006*S_(p,.4)),aL=V(-.004*S_(p,.2),.014*arm*S_(p,.45),.006*S_(p,.5)),cp=V(tail*.6*S_(2*p,.1),tail*S_(2*p,.15),tail*.8*S_(p,.1)))
            return s.plus(o,add,p)
        return f,T
    def fwalk(s,T=1.3,bob=.045,lean=10.,tail=14.,sway=1.,arm=.02,wing=0.,back=10.,add=None):
        """앞으로 기울여 미끄러지듯 나아가고, 자락과 꼬리가 뒤로 물결친다"""
        def f(t):
            p=t/T;o=dict(hip=V(.018*S_(p,.1)*sway,bob*S_(p),.02*S_(p,.3)),hipR=V(lean+2.5*S_(p,.12),3.*sway*S_(p,.3),2.6*sway*S_(p,.05)),spi=V(1.6*S_(p,.22),0,0),che=V(2.4*S_(p,.3),1.6*sway*S_(p,.4),-1.8*sway*S_(p,.1)),hed=V(-lean*.75+3*S_(p,.45),-2*sway*S_(p,.35),-1.*S_(p,.1)),w=V(wing*(.6+S_(p,.38)),wing*.5*(.6+S_(p,.45)),wing*.7*S_(p,.55)),aR=V(0,arm*S_(p,.35),arm*S_(p,.45)),aL=V(0,arm*S_(p,.6),arm*S_(p,.7)),cp=V(back+tail*.6*S_(p,.45),back+tail*S_(p,.55),tail*.9*S_(p,.3)))
            return s.plus(o,add,p)
        return f,T
    def plus(s,o,add,p):
        if add:
            for a,v in add(p).items():o[a]=full(a,o.get(a,0*full(a,0)))+full(a,v)
        return s.mk(**o)
    def fdie(s,T=1.5,low=.20,pitch=82.,yaw=6.,fwd=.16,add={}):
        """힘이 풀려 떠 있던 몸이 툭 떨어지고, 앞으로 엎어지며 자락이 바닥에 퍼진다. low = 누웠을 때 골반 높이"""
        b=s.BASE;h=s.J['hips'][1]+b['hip'][1];bh,sb,cb,hb=[b[k][0] for k in ('hipR','spi','che','hed')];d=-(h-low);A=lambda x,y,z:(V(x,y,z,.4),V(x,y,z,.4));aa=lambda x,y,z:dict(zip(('aR','aL'),A(x,y,z)))
        K=[(.12,dict(hip=V(.01,.05,-.07),hipR=V(-14,6,3),spi=V(-6,2,0),che=V(-9,4,2),hed=V(-16,6,8),w=V(28,-12,-10),cp=V(-8,-10,4),**aa(.04,.05,.04))),
           (.34,dict(hip=V(0,.02,-.04),hipR=V(4-bh*.5,2,-3),spi=V(4,0,0),che=V(8,0,0),hed=V(18,-4,8),w=V(10,10,8),cp=V(4,8,-4),**aa(.02,-.02,.02))),
           (.62,dict(hip=V(0,d*.80,.03),hipR=V(34-bh,yaw,-4),spi=V(10-sb,0,0),che=V(14-cb,0,0),hed=V(20-hb,-6,10),w=V(14,16,14),cp=V(0,0,0),**aa(.05,.02,.02))),
           (.74,dict(hip=V(0,d*.96,.06),hipR=V(52-bh,yaw,-4),spi=V(10-sb,0,0),che=V(10-cb,0,0),hed=V(14-hb,-8,10),w=V(20,8,8),**aa(.08,.06,.02))),
           (.96,dict(hip=V(0,d,fwd),hipR=V(pitch+3-bh,yaw,-3),spi=V(1-sb,0,0),che=V(-3-cb,0,0),hed=V(-16-hb,-30,8),w=V(40,-10,-10),**aa(.14,.18,-.06))),
           (1.06,dict(hip=V(0,d-.012,fwd),hipR=V(pitch-1-bh,yaw,-3),w=V(30,2,4))),
           (1.20,dict(hip=V(0,d,fwd),hipR=V(pitch+2-bh,yaw,-3),spi=V(1-sb,0,0),che=V(-3-cb,0,0),hed=V(-14-hb,-36,8),w=V(36,-6,-6),cp=V(0,0,0),**aa(.14,.18,-.06)))]
        K=[(t,{**d_,**add.get(t,{})}) for t,d_ in K];K.append((T,dict(K[-1][1])));return s.keyed(K,True),T
