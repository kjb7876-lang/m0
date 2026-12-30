"""떠다니는 몹 공용: 세 마디 자락 고리, 높이에 따라 몸과 자락을 섞는 무게, 겹천·바람 띠, 마른 손"""
from core import *
from core import _two
def ring3(n,y0,rx,rz,L,out=.22,K=46.,C=6.,g=.35):
    """허리에서 바닥까지 늘어진 세 마디 자락 뼈"""
    global RY;RY=(n,y0,L)
    for i in range(n):a=2*np.pi*(i+.5)/n;o=V(np.sin(a),0,np.cos(a));b=V(o[0]*rx,y0,o[2]*rz);chain(f'sk{i}_','hips',[b+o*out*(u**1.2)+V(0,-L*u,0) for u in (0,.34,.68,1.)],'skirt',K,C,g)
def rw(P,tau=.040,skip=(),up=.16):
    """허리 위는 몸, 아래는 자락 뼈"""
    P=np.atleast_2d(P);n,y0,L=RY;W=np.zeros((len(P),len(NAMES)));l=y0-P[:,1];h=np.clip((l+up*.35)/up,0,1);h=h*h*(3-2*h);a=np.arctan2(P[:,0],P[:,2]);f=(a/(2*np.pi)*n-.5)%n;j=f.astype(int)%n;q=f-f.astype(int);u=np.clip(l/L,0,1);k1=np.clip((u-.22)/.24,0,1);k2=np.clip((u-.56)/.24,0,1);w=[1-k1,k1*(1-k2),k2]
    for i in range(len(P)):
        for jj,x in ((j[i],1-q[i]),((j[i]+1)%n,q[i])):
            for s in range(3):W[i,IX[f'sk{jj}_{s}']]+=x*w[s][i]*h[i]
    return top4(W+wbody(P,tau,skip+tuple(k+m for k in('th','si','ft') for m in 'LR'))*(1-h)[:,None])
def cloth(f,nu,nv,W,sd,kind,den=1.,th=.008,uw=(.2,.5)):
    """둘러 감긴 천 두 겹. f(각, 길이 비율, 줄 번호) → 자리, 바깥"""
    A=[];O=[];uv=[];w=[]
    for side in (1,-1):
        for it in range(nv+1):
            for i in range(nu+1):a=2*np.pi*(i%nu)/nu;t=it/nv;p_,o=f(a,t,i%nu);A.append(p_+(o*th*(1 if it<nv else 0) if side>0 else 0));O.append(o);uv.append((2*i/nu-1,t));w.append((2*np.pi*i/nu*uw[0],t*uw[1]))
    A=np.array(A,float);_two(A,nv+1,nu+1,W(A),np.array(uv),np.array(w),kind,sd,den,np.array(O))
def teeth(n,sd,am,per=0):
    """찢긴 밑단 길이: 이웃끼리 들쭉날쭉, per 이면 크게 늘어진 갈래"""
    r=np.random.default_rng(sd);b=1+(am*.9*np.sin(np.arange(n)*2*np.pi*per/n+sd) if per else 0);return b*np.where(np.arange(n)%2,1-am*r.uniform(.2,.9,n),1+am*r.uniform(0,.7,n))
def claw(g,n,s,L=1.,sz=1.):
    """마른 갈고리 손: 마디 진 손가락 넷과 엄지. 'ha','k1','k2','tb' 를 채운다"""
    w=J['ha'+n][1];e=J['fa'+n][1];d=nz(w-e);z=nz(V(0,0,1.)-d*d[2]);xo=np.cross(d,z);xo=xo*np.sign(xo[0])*s;R=np.stack([np.cross(d,z),d,z],1)
    g.cone('ha'+n,e*.5+w*.5,w,.030*sz,.024*sz,.01);g.cone('ha'+n,w,w+d*.03*sz,.025*sz,.026*sz,.01);g.slab('ha'+n,w+d*.048*sz,R,V(.0145,.040,.038)*sz,.012,(0,-.12),sm=.018);g.cone('ha'+n,w+d*.02*sz+z*.026*sz,w+d*.045*sz+z*.046*sz,.016*sz,.014*sz,.02)
    for i in range(4):
        q=w+(d*(.086-.004*abs(i-1.4))+z*(.034-.0225*i))*sz;l=(.060,.068,.064,.052)[i]*L*sz;o=nz(d+z*(.16-.107*i));g.cone('ha'+n,q-d*.055*sz,q,.007*sz,.0115*sz,.008);g.cone('k1'+n,q-d*.004,q+o*l,.0115*sz,.0088*sz,.001);g.ball('k1'+n,q+o*l,.0118*sz,.005);g.cone('k2'+n,q+o*l,q+o*l*1.62,.0098*sz,.0090*sz,.001);g.cone('k2'+n,q+o*l*1.62,q+o*l*2.15,.0092*sz,.0026*sz,.003)
    g.cone('tb'+n,w+(d*.032+z*.040)*sz,w+(d*.070+z*.074)*sz,.0140*sz,.0110*sz,.001);g.cone('tb'+n,w+(d*.070+z*.074)*sz,w+(d*.124+z*.094)*sz,.0108*sz,.0032*sz,.003)
def floatpose(q,p,am=.030):
    """떠 있는 몸: 다리는 접어 감추고 오르내린다"""
    return q
