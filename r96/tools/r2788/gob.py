"""고블린 둘(R2053·R2054)이 함께 쓰는 부품: 머리, 귀, 주먹, 갈퀴 손, 털 뭉치."""
from k2 import *
def hair(c,q,n,H,W):
    v=(np.arange(H)+.5)/H;u=np.abs((np.arange(W)+.5)/W*2-1);k=np.interp(v,[0,.25,.7,1],[.62,.84,1.05,1.22])[:,None]*(1.05-.16*u[None]);st=1+.07*np.sin(np.arange(W)*2.1+v[:,None]*1.5);return c*(k*st)[...,None]
def tuft(m,b,d,n,l,w,W,lift=.35,tag='fur',curl=.25,rows=4,th=.40):
    b=np.asarray(b,float);n=nz(np.asarray(n,float));d=np.asarray(d,float);d=nz(d-n*(d@n));t=np.linspace(0,1,rows);r=nz(np.cross(d,n));C=[b-n*w*.10+d*l*x+n*(l*lift*x*(1-curl*x)) for x in t];S=[(w*k,w*k) for k in np.interp(t,[0,.33,.67,1],[.62,1.,.70,.04])];ups=[nz(n-d*lift*(1-2*curl*x)) for x in t]
    return m.sweep(C,[r]*rows,ups,S,[(-1,-.10),(-.42,th*.5),(0,th),(.42,th*.5),(1,-.10)],W,tag=tag,cap=(0,0),dens=1.5)
def leaf(m,b,d,n,l,w,W,lift=.25,curl=.4,teeth=4,seed=1,tag='leaf',thick=.010):
    """톱니 잎: 한가운데 잎맥이 솟고 가장자리가 들쭉날쭉한 얇은 판(양면)"""
    r=np.random.RandomState(seed);b=np.asarray(b,float);n=nz(np.asarray(n,float));d=np.asarray(d,float);d=nz(d-n*(d@n));s=nz(np.cross(d,n));N=teeth*2+2;t=np.r_[0,np.linspace(.10,1,N-1)];P=np.zeros((N,6,3));O=np.zeros_like(P)
    for i,x in enumerate(t):
        c=b+d*l*x+n*(l*lift*x*(1-curl*x));e=math.sin(pi*min(1,.14+x*.86))**.75;k=(1.10 if i%2 else .66);a=w*e*k*(1 if x<.999 else .02);bL,bR=a*r.uniform(.85,1.15),a*r.uniform(.85,1.15);back=-d*(l*.05 if i%2 else 0)*0
        nn=nz(n-d*lift*(1-2*curl*x));P[i]=[c-s*bL-nn*a*.28,c-s*bL*.5+nn*a*.02,c+nn*thick,c+s*bR*.5+nn*a*.02,c+s*bR-nn*a*.28,c-nn*thick*.9];O[i]=[-s+nn*.6,nn-s*.3,nn,nn+s*.3,s+nn*.6,-nn]
    P=np.concatenate([P,P[:,:1]],1);O=np.concatenate([O,O[:,:1]],1);return m.M.add(P,W,Paint('leg1'),O,True,1.5,tag)
def ear(m,name,b,t,mid,W,w=.055,up=None,vs=None,g=1.1,gi=1.0,inner=(150,92,78),front=None,D=.40):
    """길고 뾰족한 귀: 앞쪽이 오목한 초승달 단면. b 밑동, t 끝, mid 휘는 점"""
    C=cat(np.array([b,b*.55+mid*.45,mid,mid*.45+t*.55,t],float),np.linspace(0,4,10));T=nz(np.gradient(C,axis=0));f=nz(np.asarray(front if front is not None else (0,.1,1.),float));ax=[nz(np.cross(T[i],f)) for i in range(10)];fx=[nz(np.cross(ax[i],T[i])) for i in range(10)];fx=[v if v@f>0 else -v for v in fx];k=np.interp(np.linspace(0,1,10),[0,.18,.45,.75,1],[.70,1.,.86,.45,.03]);S=[(w*q,w*q) for q in k]
    i0=m.mark();m.sweep(list(C),ax,fx,S,[(-1,.22),(-.80,-.25),(-.30,-D-.1),(.30,-D-.1),(.80,-.25),(1,.22),(.55,-.10),(0,-.26),(-.55,-.10)],W,tag='ear',cap=(0,0),dens=2.);m.paint(name,i0,g=g,ao=.35,top=.4,vs=vs)
    m.sweep([C[i]+fx[i]*w*k[i]*.02 for i in range(1,8)],ax[1:8],fx[1:8],[(w*q*.60,w*q*.5) for q in k[1:8]],[(-1,-.20),(0,-.42),(1,-.20),(0,-.05)],W,tag='ear',cap=(0,0),dens=1.3,paint=flat_col(inner,ao=.5,top=.25,noise=.12))
def claw(m,b,d,l,r,W,c=(56,40,34)):
    d=nz(np.asarray(d,float));m.tube([np.asarray(b,float),np.asarray(b,float)+d*l*.55+V(0,-l*.06,0),np.asarray(b,float)+d*l+V(0,-l*.22,0)],[r,r*.72,r*.06],W,nu=6,nv=6,tag='claw',paint=flat_col(c,ao=.2,top=.7,noise=.1))
def fingers(m,s,base,dirs,W,r=.021,seg=(.055,.045),bend=.5,name='hand',cl=.040,g=1.1,T='fit',vs=None,cc=(56,40,34)):
    """갈퀴 손가락: base 각 손가락 뿌리, dirs 첫 마디 방향, 둘째 마디는 아래로 굽는다"""
    i0=m.mark();E=[]
    for b,d in zip(base,dirs):
        b=mir(b,s) if s else np.asarray(b,float);d=nz(mir(d,s) if s else np.asarray(d,float));d2=nz(d+V(0,-bend,0));p1=b+d*seg[0];p2=p1+d2*seg[1];m.tube([b-d*.02,b+d*seg[0]*.5+V(0,.006,0),p1,p2],[r*.95,r,r*.92,r*.62],W,nu=7,nv=8,tag='hand',tip=.8);E.append((p2,d2))
    m.paint(name,i0,g=g,ao=.5,top=.4,T=T,vs=vs)
    for p,d in E:claw(m,p-d*.004,d+V(0,-.25,0),cl,r*.60,W,cc)
def fist(m,c,ax,W,r=.050,name='hand',g=1.1,T='fit',vs=None,n=4,k=1.):
    """자루를 쥔 주먹: c 자루가 지나는 점, ax=(손가락이 늘어선 쪽=자루 방향, 손등 쪽, 바깥)"""
    a,b,d=[nz(np.asarray(v,float)) for v in ax];c=np.asarray(c,float);i0=m.mark();m.ball(c+b*r*.30,(r*1.05,r*.72,r*.92),W,np.array([a,b,d]),nv=9,nu=14,tag='hand',dens=1.3)
    for i in range(n):
        q=c+a*(i-(n-1)/2)*r*.52;rr=r*(.33 if 0<i<n-1 else .30);m.tube([q+b*r*.62+d*r*.45*k,q+b*r*.10+d*r*.92*k,q-b*r*.62+d*r*.55*k,q-b*r*.60-d*r*.25*k],[rr,rr*1.05,rr,rr*.8],W,nu=7,nv=10,tag='hand',tip=.8)
    m.tube([c+b*r*.55-d*r*.70*k,c-b*r*.15-d*r*.98*k+a*r*.35,c-b*r*.55-d*r*.35*k+a*r*.75],[r*.36,r*.36,r*.26],W,nu=7,nv=8,tag='hand',tip=.8)
    m.paint(name,i0,g=g,ao=.55,top=.45,T=T,vs=vs)
