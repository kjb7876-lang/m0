"""포구 주민 셋(R2055~R2057) 공용: 옆 3/4 원화 한 장(-50도)을 그대로 비춘다.
'N' = 원화 그대로(오른쪽과 앞), 'M' = 오른쪽을 왼쪽에도 거울로. 앞 +Z, 오른쪽 -X. sx = .643X + .766Z."""
from gob import *
from pose import *
YAW=50.;CAM=V(-math.sin(math.radians(YAW)),0,math.cos(math.radians(YAW)))
def views(m,cx,pitch=4):
    m.cx=cx;m.VW={'N':View(m.S,-YAW,pitch),'M':View(m.S,-YAW,pitch,1),'K':View(m.S,180,pitch)};m.PX={v:(m.k,cx,m.k,m.fl) for v in 'NMK'}   # K = 등: 같은 원화를 뒤에서 한 번 더 두른다
    def L(name,keep,cut=(),soft=8,patch=None):
        for v in 'NMK':m.VW[v].lay(name,keep,cut,soft=soft,patch=patch)
    return L
def ptube(m,C,r,W,name,g=1.05,nu=8,nv=None,tag='string',**k):i0=m.mark();m.tube(C,r,W,nu=nu,nv=nv,tag=tag);m.paint(name,i0,g=g,T=m.PX,**k)
def skW(top,bot,cz=0.,leg=.55,twist=.10,kn=.40):
    """치마 무게: 위는 hips, 아래로 갈수록 두 다리(x 로 나눔)와 늦게 따라오는 자락 뼈 넷(skF·skB·skL·skR)"""
    def f(p):
        k=float(smooth((top-p[1])/max(.12,(top-bot)*.70)));d=float(smooth((kn+.10-p[1])/.30));l=float(smooth(p[0]/(2*twist*2)+.5));o={'hips':1-k}
        for s,w in (('L',l),('R',1-l)):o['th'+s]=k*leg*w*(1-.6*d);o['si'+s]=k*leg*w*.6*d
        a=math.atan2(p[0],p[2]-cz);c={'F':max(0,math.cos(a)),'B':max(0,-math.cos(a)),'L':max(0,math.sin(a)),'R':max(0,-math.sin(a))};z=sum(v*v for v in c.values())
        for n,v in c.items():
            if v>0:q=k*(1-leg)*v*v/z;o['sk%s0'%n]=q*(1-d);o['sk%s1'%n]=q*d
        return {b:v for b,v in o.items() if v>1e-3}
    return pos(f)
def skbones(A,top,bot,rx,rz,cz):
    h=top*.52+bot*.48
    for n,(x,z) in {'F':(0,1),'B':(0,-1),'L':(1,0),'R':(-1,0)}.items():A('sk%s0'%n,(x*rx*.75,top-.04,cz+z*rz*.75),(x*rx*.9,h,cz+z*rz*.9),'hips');A('sk%s1'%n,(x*rx*.9,h,cz+z*rz*.9),(x*rx,bot,cz+z*rz),'sk%s0'%n)
def fold(n,a,seed=0,pw=1.):return lambda th,v:1+a*v**pw*np.sin(n*th+seed+2.*np.sin(3*th+seed))+a*.5*v**pw*np.sin((n*1.7//1)*th+2*seed)
def head(m,rings,nose,W,name='head',g=1.05,brow=None,hair=.0,hy=0.,ears=None,sock=.006,ey=None,ex=.034,nu=34,tag='head'):
    """머리 하나(얼굴+머리칼): rings (y,가로,앞뒤,z). nose (콧등 y,z, 코끝 y,z, 폭). 눈구멍은 살짝 판다"""
    Y0=[r[0] for r in rings];i0=m.mark()
    q=m.loft([((0,y,z),a,b) for y,a,b,z in rings],W,nu=nu,nv=2*len(rings)+5,p=2.15,tag=tag,dens=3.2);P=m.M.parts[-1]['P'];ey=ey
    for p in P.reshape(-1,3):
        for k in (-1,1):
            if ey and p[2]>nose[1]-.06:d=((p[0]-k*ex)/.020)**2+((p[1]-ey)/.013)**2;p[2]-=sock*math.exp(-d)
    y0,z0,y1,z1,w=nose;m.loft([((0,y0+.012,z0-.010),w*.40,.012),((0,y0*.6+y1*.4,z0*.55+z1*.45-.012),w*.62,.016),((0,y1+.006,z1-.016),w*.95,.018),((0,y1-.008,z1-.020),w*.95,.012),((0,y1-.012,z1-.026),w*.4,.006)],W,nu=12,nv=9,tag=tag,dens=2.6)
    if ears:
        for k in (-1,1):m.ball((k*ears[0],ears[1],ears[2]),(.010,.026,.017),W,nv=7,nu=10,tag=tag,dens=2.)
    m.paint(name,i0,g=g,ao=.32,top=.25,T=m.PX,vs=('M',),pw=1.)
def handopen(m,s,w,d,n,W,name='hand',r=.012,k=1.,g=1.05,curl=.35,spread=.30,ln=.078,T='fit'):
    """맨손: w 손목, d 손가락 쪽, n 손등 쪽"""
    d=nz(d);n=nz(n-d*(n@d));u=nz(np.cross(n,d))*(1 if s=='L' else -1);i0=m.mark();m.loft([(w-d*.02,.024*k,.019*k,u,n),(w+d*.022*k,.033*k,.020*k,u,n),(w+d*.060*k,.040*k,.018*k,u,n),(w+d*.088*k,.036*k,.014*k,u,n),(w+d*.098*k,.01,.006,u,n)],W,nu=12,nv=9,tag='hand',dens=1.8)
    for i in range(4):
        q=(i-1.5)/1.5;l=(ln-.010*abs(q))*k;b=w+d*.082*k+u*q*.029*k;d1=nz(d+u*q*spread*.4-n*curl*.35);d2=nz(d1-n*curl*1.5);m.tube([b-d*.012,b+d1*l*.45,b+d1*l*.45+d2*l*.55],[r*k,r*k*.95,r*k*.6],W,nu=7,nv=7,tag='hand',tip=.8,dens=1.6)
    t=-u;b=w+d*.030*k+t*.030*k;m.tube([b,b+nz(t*.75+d)*.036*k,b+nz(t*.75+d)*.036*k+nz(t*.2+d-n*.4)*.032*k],[r*1.2*k,r*1.05*k,r*.65*k],W,nu=7,nv=7,tag='hand',tip=.8,dens=1.6);m.paint(name,i0,g=g,ao=.45,top=.35,T=T,vs=('N',))
def cloth(m,name,S,E_,W_,strip,r,Wt,nv=16,gain=1.05,rk=1.,up=CAM,mirx=False):m.seg(strip,[S,S*.5+E_*.5,E_,E_*.5+W_*.5,W_],Wt,up,nv=nv,nu=13,rk=rk,flat=1.,tag='sleeve',gain=gain,ao=.45,top=.35,mirx=mirx,back=.86)
