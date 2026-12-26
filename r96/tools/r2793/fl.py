"""깎은 몸(hull)에 다리 없는 몹의 뼈와 다섯 동작을 단다. 쓰기: python fl.py <이름> <원화 폴더> <출력 앞말> [값=…]
kind F = 떠 있는 몸(아래는 끌리는 자락), P = 바닥에 앉은 몸(밑동은 두고 윗몸이 덮친다).
bend 등뼈가 휘는 정도(돌·쇠는 .3), side 옆자락·날개가 움직이는 정도, hy 떠 있는 몸의 골반 높이, twist 칠 때 몸을 트는 각, fall 쓰러짐(top 엎어짐 / sink 주저앉아 무너짐), seed 흔들림의 위상·쓰러지는 쪽"""
import sys,os,time;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),'/tmp/w/kit']
from hull import *
from core import Core,S_,f6,rot
sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def rig(P,kind,hy,side):
    lo,hi=P.min(0),P.max(0);H=hi[1]-lo[1];Y=lambda f:lo[1]+f*H
    def c(f):   # 그 높이 언저리의 가운데
        m=np.abs(P[:,1]-Y(f))<.07*H;q=P[m] if m.any() else P;return V((q[:,0].min()+q[:,0].max())/2,Y(f),(q[:,2].min()+q[:,2].max())/2)
    R=Rig();R.add('root',V(0,0,0),V(0,.1,0))
    up=np.linspace(hy,1,5) if kind=='F' else np.r_[0,np.linspace(.24,1,4)]
    nm=['hips','s1','s2','hd'];f=up[:-1]
    for i,n in enumerate(nm):R.add(n,c(f[i]),c(up[i+1]),'root' if i==0 else nm[i-1])
    tl=[]
    if kind=='F':
        g=np.linspace(hy,0,4)
        for i in range(3):tl.append('t%d'%i);R.add('t%d'%i,c(g[i]),c(g[i+1]),'hips' if i==0 else 't%d'%(i-1))
    # 높이에 따른 무게
    y=(P[:,1]-lo[1])/H;W={}
    b=np.r_[f[1:],2.];w=np.ones(len(P));bw=(up[-1]-up[1])/6 if kind=='F' else .11
    acc=np.zeros((len(P),4));k=np.ones(len(P))
    for i in range(4):
        n_=sm(b[i]-bw,b[i]+bw,y) if i<3 else np.zeros(len(P));acc[:,i]=k*(1-n_);k=k*n_
    for i,n in enumerate(nm):W[n]=acc[:,i]
    if tl:
        g=np.linspace(hy,0,4);bt=hy/7;k=np.ones(len(P));T=[]
        for i in range(3):n_=sm(g[i]+bt,g[i]-bt,y);T.append(n_)
        w0=1-T[0];W['hips']=W['hips']*w0
        for i in range(3):W['t%d'%i]=T[i]*(1-(T[i+1] if i<2 else 0))
    if side:
        cx=np.interp(y,np.linspace(0,1,9),[c(q)[0] for q in np.linspace(0,1,9)]);d=P[:,0]-cx;hw=np.percentile(np.abs(d),96);j=.42*hw;ym=.62
        for s_,n in ((1,'aL'),(-1,'aR')):
            q=sm(.40*hw,.95*hw,d*s_)*sm(.18,.42,y)*.85;o=c(ym);par='s1';R.add(n,V(o[0]+s_*j,Y(ym),o[2]),V(o[0]+s_*hw,Y(ym),o[2]),par)
            for a in W:
                if a not in('aL','aR'):W[a]=W[a]*(1-q)
            W[n]=q
    t=sum(W.values());names=list(W);M_=np.stack([W[n]/t for n in names],1)
    ws=[]
    for r in M_:
        ix=np.argsort(-r)[:4];ix=[i for i in ix if r[i]>.01];s_=sum(r[i] for i in ix);ws.append({names[i]:float(r[i]/s_) for i in ix})
    return R,ws,H
def clips(R,H,kind,bend,side,twist,fall,seed,reach=1.,sag=.66,droop=0):
    ph=(seed*.37)%1;sg=1 if seed%2 else -1;b=bend;L=R.J;A=lambda x,y,z:{'aL':(x,y,z),'aR':(x,-y,-z)} if side else {}
    tl=[n for n in ('t0','t1','t2') if n in L];lag={}
    for i,n in enumerate(tl):lag[n]=((2.8,2.3,1.9)[i],.34,(.55,.45,.35)[i]*b,(60,45,40)[i]*b,(38,32,30)[i])
    if side:lag['aL']=lag['aR']=(3.4,.35,.30,18,14)
    c=Core(R,lag=lag);sp=lambda a,y=0.,r=0.:{'s1':(a*b,y*b,r*b),'s2':(a*1.1*b,y*b,r*b),'hd':(a*.9*b,y*b,r*b)}
    T=lambda a,r=0.:{n:(a*k*(.35+.65*b),0,r*k) for n,k in zip(tl,(.8,1.,1.2))}
    F=kind=='F';IT=3.;WT=1.2 if F else 1.0
    def idle(t):
        p=t/IT+ph;return c.add({'hips':(1.6*S_(p,.1),3*S_(p,.3),(1.6 if F else .5)*S_(p,.05),.012*S_(p,.2) if F else 0,.028*S_(p) if F else 0,0),**{n:(3.2*b*S_(p,.12+.09*i),3*b*S_(p,.2+.1*i),2.2*b*S_(p,.05+.1*i)) for i,n in enumerate(('s1','s2','hd'))},**{n:(4.5*b*S_(p,.25+.14*i),0,5*b*S_(p,.1+.14*i)) for i,n in enumerate(tl)},**A(2*S_(p,.2),3*S_(p,.3),side*7*S_(p,.15))})
    def walk(t):
        p=t/WT+ph
        if F:return c.add({'hips':(9+2.5*S_(p,.12),3.5*S_(p,.3),3*S_(p,.05),.016*S_(p,.1),.040*S_(p),.02*S_(p,.3)),**{n:(2.2*b+3.4*b*S_(p,.15+.1*i),2.5*b*S_(p,.4),-2*b*S_(p,.1*i)) for i,n in enumerate(('s1','s2','hd'))},**{n:(5+7*b*S_(p,.25+.17*i),0,6*b*S_(p,.1+.17*i)) for i,n in enumerate(tl)},**A(-4,5*S_(p,.3),side*(6+11*S_(p,.2)))})
        u=max(0.,S_(p));return c.add({'hips':(5*S_(p,.10),5*S_(p*1,.25),2.4*S_(p,.0),0,.035*u,.055*S_(p,.05)),**{n:(4*b+7*b*S_(p,.22+.10*i),2.5*b*S_(p,.4),-2.5*b*S_(p,.05+.1*i)) for i,n in enumerate(('s1','s2','hd'))},**A(3*S_(p,.3),4*S_(p,.3),side*7*S_(p,.3))})
    q=reach
    if F:
        atk=c.keyed([(.13,{'hips':(5,-.3*twist*sg,0,0,-.01,.03),**sp(3),**T(-4)}),
         (.32,{'hips':(-15,-1*twist*sg,3*sg,0,.075,-.17*q),**sp(-11,-.2*twist*sg),**T(12),**A(-6,-16*side,side*20)}),(.42,{'hips':(-19,-1.15*twist*sg,4*sg,0,.09,-.21*q),**sp(-13,-.25*twist*sg),**T(15),**A(-8,-20*side,side*25)}),
         (.50,{'hips':(30,.9*twist*sg,-3*sg,0,.0,.33*q),**sp(12,.25*twist*sg),**T(-10),**A(8,26*side,-side*14)}),(.58,{'hips':(33,1.05*twist*sg,-4*sg,0,-.02,.345*q),**sp(12.5,.28*twist*sg),**T(-14),**A(10,30*side,-side*18)}),
         (.74,{'hips':(16,.4*twist*sg,0,0,-.01,.16*q),**sp(4),**T(-4),**A(3,10*side,-side*4)}),(.88,{'hips':(-4,0,0,0,.012,.01),**sp(-3),**T(3)}),(1.,{})])
    else:
        atk=c.keyed([(.13,{'hips':(2,-.2*twist*sg,0,0,0,.02),**sp(5)}),(.32,{'hips':(-5,-.6*twist*sg,2*sg,0,0,-.10*q),**sp(-15,-.25*twist*sg),**A(-5,-14*side,side*16)}),(.42,{'hips':(-6,-.7*twist*sg,2*sg,0,0,-.12*q),**sp(-18,-.3*twist*sg),**A(-6,-18*side,side*20)}),
         (.50,{'hips':(8,.5*twist*sg,-2*sg,0,.02,.22*q),**sp(24,.3*twist*sg),**A(8,24*side,-side*12)}),(.58,{'hips':(10,.6*twist*sg,-2*sg,0,.0,.25*q),**sp(27,.34*twist*sg),**A(9,27*side,-side*15)}),(.74,{'hips':(4,.2*twist*sg,0,0,0,.10*q),**sp(9),**A(3,8*side,0)}),(.88,{'hips':(-1,0,0,0,0,.0),**sp(-4)}),(1.,{})])
    hit=c.keyed([(.06,{'hips':(-13 if F else -5,8*sg,6*sg if F else 2*sg,.02*sg,.02 if F else 0,-.13 if F else -.07),**sp(-10,4*sg,3*sg),**T(12),**A(-8,-12*side,side*14)}),(.16,{'hips':(-9 if F else -3,5*sg,3*sg if F else 1*sg,.01*sg,.01 if F else 0,-.10 if F else -.05),**sp(-5,2*sg),**T(4),**A(-4,-6*side,side*8)}),(.30,{'hips':(3,0,0,0,0,.01),**sp(3),**T(-3)}),(.44,{})])
    h=L['hips'][1];sg2=sg
    if fall=='top':
        d=-h-.25;tw=16*sg
        death=c.keyed([(.12,{'hips':(-12,6*sg,5*sg,.01,.045 if F else 0,-.09),**sp(-9,3*sg,3*sg),**T(10),**A(-10,-14*side,side*22)}),(.32,{'hips':(10,tw*.4,6*sg,0,-.04,-.05),**sp(14,0,4*sg),**T(4),**A(4,8*side,-side*18)}),
         (.62,{'hips':(58,tw*.8,9*sg,0,d*.75,.04),**sp(13,3*sg,4*sg),**T(-4,5*sg),**A(6,10*side,side*12)}),(.76,{'hips':(80,tw,10*sg,0,d,.08),**sp(5,4*sg,4*sg),**T(4,8*sg),**A(0,0,side*4)}),(.88,{'hips':(76,tw,10*sg,0,d,.08),**sp(3,4*sg,4*sg),**T(2,8*sg),**A(0,0,side*6)}),
         (1.05,{'hips':(82,tw,10*sg,0,d,.09),**sp(4,5*sg,5*sg),**T(5,9*sg),**A(0,0,0)}),(1.6,{'hips':(83,tw,10*sg,0,d,.09),**sp(4,5*sg,5*sg),**T(6,10*sg),**A(0,0,0)})],hold=True)
    else:
        bt=1. if F else .3;S1,S2,S3=[np.linalg.norm(L[a]-L[z]) for a,z in (('hips','s1'),('s1','s2'),('s2','hd'))];k=sag;dn=lambda u,a,r,pf=(droop if droop else .7 if F else .35):{'s1':(a*pf,3*sg,r*sg,0,-S1*k*u,0),'s2':(a*1.2*pf,3*sg,r*sg,0,-S2*k*u,0),'hd':(a*1.5*pf,5*sg,r*1.4*sg,0,-S3*k*u,0),**{n:(0,0,(4+4*i)*u*sg,0,np.linalg.norm(R.T[n]-L[n])*.55*u,0) for i,n in enumerate(tl)}};d=-h-.3 if F else 0;A0=A;A=lambda x,y,z,u=1.:{n:(*v,0,-(S2+S3*.6)*k*u,0) for n,v in A0(x,y,z).items()}
        death=c.keyed([(.12,{'hips':(-7,5*sg,3*sg,0,.03 if F else 0,-.06),**sp(-9,3*sg,3*sg),**A0(-8,-10*side,side*16)}),(.34,{'hips':(4,4*sg,2*sg,0,-.05 if F else 0,-.03),**dn(.25,7,2),**A(2,4*side,-side*8,.25)}),
         (.66,{'hips':(9*bt,8*sg,4*bt*sg,0,d*.8,.02),**dn(.88,11,4),**A(4,6*side,-side*18,.88)}),(.78,{'hips':(11*bt,9*sg,5*bt*sg,0,d,.03),**dn(1.,13,5),**A(4,6*side,-side*22)}),(.92,{'hips':(10*bt,9*sg,5*bt*sg,0,d,.03),**dn(.94,11,5),**A(4,6*side,-side*20)}),(1.12,{'hips':(12*bt,10*sg,5*bt*sg,0,d,.03),**dn(1.03,14,6),**A(4,6*side,-side*24)}),(1.6,{'hips':(12*bt,10*sg,5*bt*sg,0,d,.03),**dn(1.05,15,6),**A(4,6*side,-side*25)})],hold=True)
    c.CL=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',death,1.6,False)];return c
def make(folder,out,kind='F',hy=.42,bend=1.,side=.6,twist=8.,fall='top',seed=1,reach=1.,sag=.66,droop=0,SAT=1.3,CON=1.35,GAIN=1.1,CR=1.,tri=12000,**hk):
    T0=time.time();h=Hull(folder,**hk);P,N,F,im,uv=h.build(tri=tri)
    if kind=='P':P=P-V(0,P[:,1].min(),0)   # 앉은 몸은 바닥에 붙인다(원화는 살짝 떠 있다)
    else:P=P+V(0,np.clip(P[:,1].min(),.07,.13)-P[:,1].min(),0)   # 떠 있는 몸은 흔들려도 바닥에 닿지 않고, 2D 보다 높이 뜨지도 않게
    R,ws,H=rig(P,kind,hy,side)
    class M:parts=[{'P':P[:,None],'UV':uv,'W':[[w] for w in ws],'tag':'body'}]
    c=clips(R,H,kind,bend,side,twist,fall,seed,reach,sag,droop);c.ground(M,lo=-.012,clips=('Idle','Walk','Attack','Hit','Death'));res={}
    g0=c.gnd
    for n,f,d,lp in c.CL:
        c.gnd=(*g0[:2],.032 if kind=='F' and lp else g0[2],*g0[3:])   # 떠 있는 몸은 쉴 때와 걸을 때 바닥에서 떨어져 있다
        c.bake(n,f,d,lp);Ps,Ws=c.LOG[n];c.LIFT[n]=c._lift(n,Ps,Ws,lp);res[n]=c.bake(n,f,d,lp)
    Image.fromarray(im).save(out+'.png');print(os.path.basename(out),write_glb(out+'.glb',R,M,P,N,F,tone(im,SAT,CON,GAIN,CR),res),'높이',round(H,2),'앞',P[:,2].max().round(2),round(time.time()-T0,1),'초')
if __name__=='__main__':
    k={};[k.__setitem__(a.split('=')[0],eval(a.split('=')[1],{}) if a.split('=')[1][0] in '(-.0123456789' else a.split('=')[1]) for a in sys.argv[3:]];make(sys.argv[1],sys.argv[2],**k)
