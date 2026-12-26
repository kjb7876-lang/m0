# clip layer: keys -> smooth channels -> pose dicts for ctrl.Ctrl. Times in seconds, angles in degrees, metres.
import numpy as np
from scipy.interpolate import PchipInterpolator,CubicSpline
from ctrl import ypr,rot,U,angle_about
def ease(x):x=np.clip(x,0,1);return x*x*x*(x*(6*x-15)+10)
class Chan:
    """auto-clamped cubic through keys (no overshoot, zero speed only at extremes)"""
    def __init__(s,keys,cyc=None,wrap=0.,smooth=False):
        """wrap: added per loop to the first component (full turns)"""
        keys=sorted(keys,key=lambda k:k[0]);t=np.array([k[0] for k in keys],float);v=np.array([np.atleast_1d(k[1]) for k in keys],float)
        if cyc:
            w=np.zeros(v.shape[1]);w[0]=wrap;t=np.r_[t-cyc,t,t+cyc];v=np.r_[v-w,v,v+w];ok=np.r_[True,np.diff(t)>1e-5];t,v=t[ok],v[ok]
        if len(t)==1:t=np.r_[t,t+1];v=np.r_[v,v]
        s.a,s.b=t[0],t[-1];s.f=CubicSpline(t,v,axis=0) if smooth and len(t)>3 else PchipInterpolator(t,v,axis=0)
    def __call__(s,t):return s.f(np.clip(t,s.a,s.b))
class Path:
    """direction on the sphere: geometry (spline over arc length) and timing are separate, so reversals become loops, not corners"""
    def __init__(s,keys,cyc=None,sphere=True):
        keys=sorted(keys,key=lambda k:k[0]);t=np.array([k[0] for k in keys],float);v=np.array([k[1] for k in keys],float)
        if sphere:v/=np.linalg.norm(v,axis=1,keepdims=True)
        if cyc:t=np.r_[t-cyc,t,t+cyc];v=np.r_[v,v,v];ok=np.r_[True,np.diff(t)>1e-5];t,v=t[ok],v[ok]
        d=np.linalg.norm(np.diff(v,axis=0),axis=1);keep=np.r_[True,d>1e-4]
        # repeated keys mean "hold": keep timing, drop from the geometry
        u=np.r_[0,np.cumsum(d)];s.sph=sphere;gv=v[keep];gu=u[keep];s.g=CubicSpline(np.sqrt(1.)*gu,gv,bc_type='natural') if len(gu)>2 else (lambda x:gv[0]+(gv[-1]-gv[0])*np.clip(x/(gu[-1] or 1),0,1)[...,None] if len(gu)>1 else np.tile(gv[0],np.shape(x)+(1,)))
        U_=np.linspace(0,u[-1],max(2,int(len(t)*60)));q=s._n(s.g(U_));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];s.U,s.L=U_,L;s.t0,s.t1=t[0],t[-1];s.s=PchipInterpolator(t,np.interp(u,U_,L))
    def _n(s,x):return x/np.linalg.norm(x,axis=-1,keepdims=True) if s.sph else x
    def __call__(s,t):return s._n(s.g(np.interp(s.s(np.clip(t,s.t0,s.t1)),s.L,s.U)))
class Foot:
    """ball position + yaw. moves only inside steps, turns on the ball inside pivots"""
    def __init__(s,side,x,z,yaw,ctrl,cyc=None):
        s.k=side;s.st=[];s.x0=(x,z,yaw);s.pv=[];s.hl=[];s.cyc=cyc;b=ctrl.tail('Foot_'+side);a=ctrl.p('Foot_'+side);s.d=np.array([b[0]-a[0],b[2]-a[2]])
    def step(s,t0,t1,x,z,yaw,h=.07,heel=18,land=-6,arc=(0,0)):s.st.append((t0,t1,x,z,yaw,h,heel,land,arc));s.st.sort();return s
    def pivot(s,t0,t1,yaw):s.pv.append((t0,t1,yaw));s.pv.sort();return s
    def heel(s,*keys):s.hl+=list(keys);return s
    def spin(s,t0,t1,yawfn,about=None,h=0.,heel=0.,to=None):
        """turn with the body between t0 and t1 (about=None: on the own ball; else orbit around that point, lifted by h). to: where a leap comes down"""
        s.sp=getattr(s,'sp',[])+[(t0,t1,yawfn,about,h,heel,to)];return s
    def __call__(s,t):
        x,z,y=s.x0;lift=0.;pit=0.;ev=sorted([(a[0],0,a) for a in s.st]+[(a[0],1,a) for a in s.pv]+[(a[0],2,a) for a in getattr(s,'sp',[])],key=lambda e:e[0])
        for t0,kd,e in ev:
            if t<=t0:break
            if kd==1:
                k=ease((t-e[0])/(e[1]-e[0]));y=y+(e[2]-y)*k;continue
            if kd==2:
                _,t1,fn,ab,h,hp,to=e;tot=fn(t1)-fn(t0);turn=360*np.round(tot/360) or tot;d=(fn(min(t,t1))-fn(t0))*turn/tot;u=np.clip((t-t0)/(t1-t0),0,1)
                if ab is not None:
                    r=np.radians(d);c_,s_=np.cos(r),np.sin(r);dx,dz=x-ab[0],z-ab[1];x,z=ab[0]+c_*dx+s_*dz,ab[1]-s_*dx+c_*dz
                if to is not None:k=ease(u);x,z=x+(to[0]-x)*k,z+(to[1]-z)*k
                y=y+d;lift=h*np.sin(np.pi*u)**.8 if 0<u<1 else 0.;pit=hp*np.sin(np.pi*u) if u<1 else 0.;continue
            _,t1,nx,nz,ny,h,hp,ld,arc=e;u=np.clip((t-t0)/(t1-t0),0,1);k=ease(u)
            x,z,y=x+(nx-x)*k+arc[0]*np.sin(np.pi*k),z+(nz-z)*k+arc[1]*np.sin(np.pi*k),y+(ny-y)*k
            lift=h*np.sin(np.pi*u**.85)**1.2 if u<1 else 0.;pit=(hp*np.sin(np.pi*min(1,u/.62)) if u<.62 else ld*np.sin(np.pi*(u-.62)/.38))
        if s.hl:
            if getattr(s,'_h',None) is None:s._h=Chan(s.hl,s.cyc)
            pit+=float(s._h(t)[0])
        r=np.radians(y);c,sn=np.cos(r),np.sin(r);bx=x-(c*s.d[0]+sn*s.d[1]);bz=z-(-sn*s.d[0]+c*s.d[1])
        return bx,bz,y,lift,pit
BODY=('pel','pr','sp','hd','g','eR','eL','shR','shL','kL','kR','shrug','bL','bR','fpL','fpR','ftL','ftR','fistL','fistR','swL','swR','slL','slR','kp')
class Motion:
    def __init__(s,ctrl,T,cyc=False,lead=None):
        s.c=ctrl;s.T=T;s.cyc=T if cyc else None;s.K={k:[] for k in BODY};s.B=[];s.E=[];s.feet={};s.lead=dict(pel=0.,pr=0.,sp=0.,hd=0.,g=0.);s.lead.update(lead or {});s.freehand={};s.extra=[];s.wrap=0.;s.smooth=False
    def key(s,t,**kw):
        for k,v in kw.items():
            if k=='b':s.B.append((t,v))
            elif k=='e':s.E.append((t,v[:3],v[3] if len(v)>3 else 1.))
            else:s.K[k].append((t,v))
        return s
    def foot(s,k,x,z,yaw):s.feet[k]=Foot(k,x,z,yaw,s.c,s.cyc);return s.feet[k]
    def build(s,fps=60):
        c=s.cyc;s.ch={k:Chan(v,c,s.wrap if k in('pr','hd') else 0.,s.smooth) for k,v in s.K.items() if v};s.path=Path(s.B,c) if s.B else None;n=int(round(s.T*fps));s.ts=np.arange(n+1)/fps
        s.fps=fps
        if s.path is not None:s._roll()
        return s
    def body(s,t):
        q=dict(sp=(0,0,0),pr=(0,0,0),hd=(0,0,0),pel=(0,0,0))
        for k,f in s.ch.items():
            v=f(t+s.lead.get(k,0.));q[k]=float(v[0]) if len(v)==1 else v
        return q
    def centre(s,q):
        r=s.c.r;pel=ypr(*q['pr']);sy,sp,sr=q['sp'];lo=pel@ypr(sy*.42,sp*.45,sr*.5);ch=pel@ypr(sy,sp,sr);p=lambda n:r.pos[r.ix[n]]
        P=p('Pelvis')+np.array(q['pel']);L=P+pel@(p('Spine_Low')-p('Pelvis'));C=L+lo@(p('Spine_Chest')-p('Spine_Low'));return C+ch@np.array([0,s.c.w.get('top',.215),0]),ch
    def _roll(s):
        """edge follows the cut: angle of the tip velocity around the blade, mod 180, smoothed where the sword is slow"""
        n1=int(round(s.T*240));H=n1/s.T if s.cyc else 240.;t=(np.arange(-n1,2*n1+1) if s.cyc else np.arange(n1+1))/H;b=s.path(t);g=[]   # a loop is solved three times over and the middle one is kept: its ends meet
        for x in t:
            q=s.body(x);C,ch=s.centre(q);g.append(C+ch@np.array(q['g']))
        g=np.array(g);tip=g+b*1.15;v=np.gradient(tip,1/H,axis=0);v-=b*(v*b).sum(1,keepdims=True);sp=np.linalg.norm(v,axis=1)
        # parallel transported frame
        X=np.zeros_like(b);X[0]=U(np.cross([0,1,0] if abs(b[0][1])<.9 else [1,0,0],b[0]))
        for i in range(1,len(b)):x=X[i-1]-b[i]*(X[i-1]@b[i]);X[i]=U(x)
        Y=np.cross(b,X);a=np.arctan2((v*Y).sum(1),(v*X).sum(1));w=(sp/6.)**2;w=np.minimum(w,1.)
        # hints (idle, carry): weight by nearness in time
        for te,e,we in s.E:
            e=np.array(e,float);k=np.exp(-((t-te)/.05)**2)*we
            if s.cyc:k=np.maximum(k,np.maximum(np.exp(-((t-te-s.T)/.05)**2),np.exp(-((t-te+s.T)/.05)**2))*we)
            ae=np.arctan2(Y@e,X@e);bs=k>w;a=np.where(bs,ae,a);w=np.where(bs,k,w)
        # unwrap mod pi, only trusting confident samples
        o=np.zeros(len(a));last=None
        for i in range(len(a)):
            if last is None:o[i]=a[i]
            else:o[i]=a[i]+np.pi*np.round((last-a[i])/np.pi)
            if w[i]>.12 or last is None:last=o[i]
        n=len(o);lam=(H/60.)**4*18;from_=np.zeros((5,n));import scipy.linalg as sl
        D=np.zeros((n-2,n));I=np.arange(n-2);D[I,I]=1;D[I,I+1]=-2;D[I,I+2]=1;A=lam*D.T@D+np.diag(w+1e-3);al=np.linalg.solve(A,(w+1e-3)*np.where(w>.02,o,np.interp(t,t[w>.02],o[w>.02]) if (w>.02).any() else o))
        if s.cyc:q=slice(n1,2*n1+1);t,al,X,Y,sp=t[q],al[q],X[q],Y[q],sp[q]
        s.rH=H;s.rt,s.ra,s.rX,s.rY,s.tipspeed=t,al,X,Y,sp
    def W(s,t):
        b=U(s.path(t));i=np.clip(t*s.rH,0,len(s.rt)-1);j=int(i);k=min(j+1,len(s.rt)-1);f=i-j;a=s.ra[j]*(1-f)+s.ra[k]*f+sum(np.radians(d)*float(ease((t-t0)/(t1-t0))) for t0,t1,d in getattr(s,'drill',()));X=U(s.rX[j]*(1-f)+s.rX[k]*f);X=U(X-b*(X@b));Y=np.cross(b,X);e=X*np.cos(a)+Y*np.sin(a);return np.stack([e,b,np.cross(e,b)],1)
    def sample(s,t):
        q=s.body(t)
        if hasattr(s,'give'):q['slL']=q.get('slL',0.)+s.give(t)      # the front hand gives way along a shaft it cannot reach
        for k,f in s.feet.items():x,z,y,l,p=f(t);q['f'+k]=(x,z,y);q['y'+k]=l;q['h'+k+'l']=p
        if s.path is not None:
            C,ch=s.centre(q);q['W']=s.W(t)
            if 'g' in q:q['G']=C+ch@np.array(q['g'])
        for k in'LR':
            if s.freehand.get(k):
                C,ch=s.centre(q);f=q.get('ft'+k,(0,0,0,0));q['h'+k]=dict(p=C+ch@np.array(q['fp'+k]),tw=f[0],r=f[1:4]);q['hold'+k]=0
        for k,f in getattr(s,'ch2',{}).items():
            v=f(np.clip(t,f.x[0],f.x[-1]));q[k]=v if v.ndim else float(v)
        fw=getattr(s,'free_w',None)
        if fw:
            a,b,c_,d=fw;w=float(ease((t-a)/(b-a))*(1-ease((t-c_)/(d-c_))))
            if w>0:
                C,ch=s.centre(q);f=q.get('ftL',(0,0,0,0));qf=dict(q,holdL=0,hL=dict(p=C+ch@np.array(q['fpL']),tw=f[0],r=f[1:4]))
                if w>=1:q=qf
                else:
                    for x in(q,qf):x['fast']=1
                    Ra,Pa,_=s.c.solve(q);Rb,Pb,_=s.c.solve(qf);i=s.c.ix['Weapon_Socket_L'];from ctrl import half2;q=dict(qf,hL=dict(p=Pa[i]*(1-w)+Pb[i]*w,R=Ra[i]@half2(Ra[i].T@Rb[i],w)))
        for f in s.extra:f(t,q)
        q['rollmax']=180;q['fast']=getattr(s,'fast',0)
        return q
    def solve(s,t):return s.c.solve(s.sample(t))
    def swivel(s,fps=30,grid=np.arange(-100,101,12.5),sm=.03,pass_=0,keep=None):
        """choose how far each elbow swings round the shoulder-hand line so forearm twist and wrist bend stay human; smooth in time"""
        n=int(round(s.T*fps));t=np.arange(n+(0 if s.cyc else 1))/fps;C={k:np.zeros((len(t),len(grid))) for k in'LR'};s.ch2=dict(keep or {});qs=[s.sample(x) for x in t]
        def col(j):
            d=grid[j];out={k:np.zeros(len(t)) for k in'LR'}
            for i,q in enumerate(qs):
                q=dict(q,swL=d,swR=-d);_,_,f=s.c.solve(q)
                for k,sg in(('L',1),('R',-1)):
                    dd=d*sg;r=f['ch'].T@(f['E'+k]-f['Pch']);side=r[0]*sg
                    out[k][i]=(max(0,abs(f['twist'+k])-50)/22)**2+(max(0,f['dev'+k]-35)/20)**2+.30*(d/60)**2+(max(0,.20-side)/.05)**2*(r[2]<.16)+(max(0,f['E'+k][1]-f['S'+k][1]-.05)/.10)**2*.6
            return out
        import multiprocessing as mp;global _one
        for q in qs:q['fast']=1
        _one=col
        with mp.get_context('fork').Pool(4) as p:
            for j,o in enumerate(p.map(_call,range(len(grid)),chunksize=1)):
                for k in'LR':C[k][:,j]=o[k]
        for k in'LR':
            c=C[k];m=len(grid);D=((grid[:,None]-grid[None])/ (9.*60/fps))**2;rep=2 if s.cyc else 1;cc=np.tile(c,(rep,1));N=len(cc);J=np.zeros((N,m));B=np.zeros((N,m),int);J[0]=cc[0]
            for i in range(1,N):
                x=J[i-1][None]+D;B[i]=x.argmin(1);J[i]=cc[i]+x.min(1)
            p=np.zeros(N,int);p[-1]=J[-1].argmin()
            for i in range(N-1,0,-1):p[i-1]=B[i][p[i]]
            v=grid[p].astype(float);w=np.arange(-6,7)/fps;g=np.exp(-(w/sm)**2/2);g/=g.sum()
            if s.cyc:v=v[len(t)//2:len(t)//2+len(t)];v=np.roll(v,len(t)//2);v=np.convolve(np.r_[v[-6:],v,v[:6]],g,'valid');tt=np.r_[t,s.T];v=np.r_[v,v[0]]
            else:v=np.convolve(np.r_[[v[0]]*6,v,[v[-1]]*6],g,'valid');tt=t
            s.ch2['sw'+k]=PchipInterpolator(tt,v*(1 if k=='L' else -1))
        # hand roll on the handle and lean: cheapest smooth path over the whole clip, starting and ending on the given grips
        if s.path is not None and pass_==0:
            n=int(round(s.T*60));t=np.linspace(0,s.T,n+1)      # the last sample is the end itself, or a loop does not close
            for k in'LR':
                Jt=[];Lt=[];have=[]
                for i,x in enumerate(t):
                    q=s.sample(x);q['wantJ']=1;q.pop('handL',0);q.pop('handR',0);f=s.c.solve(q)[2]
                    if 'gJ'+k in f:Jt.append(f['gJ'+k]);Lt.append(f['gl'+k]);have.append(i)
                if len(have)<2:continue
                Jt,Lt=np.array(Jt),np.array(Lt);M=Jt.shape[1];g=-180+6.*np.arange(M);d=(np.arange(M)[:,None]-np.arange(M)[None]+M//2)%M-M//2;gap=np.diff(have);TR=.10*(d*6/10.)**2;pin=lambda ref:1e3*(((g-ref+180)%360-180)/6.)**2
                def ref(g_,tt):
                    """the wanted hand, expressed on this clip's blade (whose edges may be swapped)"""
                    if not g_:return None
                    W0,h=g_;W1=s.W(tt);d_=angle_about(W1[:,1],W0[:,0],W1[:,0]);return {k:(h[k][0]-d_,h[k][1])}
                r0,r1=ref(getattr(s,'grip0',None),0.),ref(getattr(s,'grip1',None),s.T)
                if r0 and have[0]==0:Jt[0]=pin(r0[k][0])
                if r1 and have[-1]==n:Jt[-1]=pin(r1[k][0])
                rep=3 if s.cyc and not r0 else 1;JJ=np.tile(Jt[:-1] if rep>1 else Jt,(rep,1));N=len(JJ);A=JJ[0].copy();B=np.zeros((N,M),int)
                for i in range(1,N):
                    c=A[None]+TR/(1 if rep>1 else gap[i-1]);B[i]=c.argmin(1);A=JJ[i]+c.min(1)
                p=np.zeros(N,int);p[-1]=A.argmin()
                for i in range(N-1,0,-1):p[i-1]=B[i][p[i]]
                if rep>1:m0=N//3;p=np.r_[p[m0:2*m0],p[m0]]
                a=np.degrees(np.unwrap(np.radians(g[p])));l=Lt[np.arange(len(have)),p];a=np.interp(np.arange(n+1),have,a);l=np.interp(np.arange(n+1),have,l);w=np.arange(-6,7)/60;gs=np.exp(-(w/.03)**2/2);gs/=gs.sum()
                if s.cyc:
                    turn=360*round((a[-1]-a[0])/360);a=a-(a[-1]-a[0]-turn)*np.linspace(0,1,len(a));l=l-(l[-1]-l[0])*np.linspace(0,1,len(l));f=lambda v,e=0:np.convolve(np.r_[v[-7:-1]-e,v,v[1:7]+e],gs,'valid');a=f(a,turn);l=f(l)
                else:
                    def f(v,e0,e1):
                        o=np.convolve(np.r_[[v[0]]*6,v,[v[-1]]*6],gs,'valid');x=np.arange(len(o))/60.
                        if e0 is not None:e=(e0-o[0]);o=o+e*np.exp(-x/.05)
                        if e1 is not None:e=(e1-o[-1]);o=o+e*np.exp(-(x[-1]-x)/.05)
                        return o
                    un=lambda ref,v:None if ref is None else v+((ref-v+180)%360-180)
                    a=f(a,un(r0 and r0[k][0],a[0]),un(r1 and r1[k][0],a[-1]));l=f(l,r0 and r0[k][1],r1 and r1[k][1])
                s.ch2['hand'+k]=PchipInterpolator(t,np.stack([a,l],1))
            keep={k:v for k,v in s.ch2.items() if k.startswith('hand')};s.swivel(fps,grid,sm,pass_=1,keep=keep)
        return s
def report(m,fps=60):
    """numbers that expose bad poses: reach misses, wrist bend, twist, ground and body contact"""
    c=m.c;rows=[]
    for t in m.ts:
        R,P,i=m.solve(t);ix=c.ix;r=dict(t=t)
        for k in('missL','missR','wristL','wristR','twistL','twistR','elbowL','elbowR','legmissL','legmissR','kneeL','kneeR','extL','extR'):r[k]=i[k]
        for k in'LR':r['dev'+k]=i.get('dev'+k,0.)
        if 'W' in i:
            b=i['W'][:,1];o=i['Wp'];seg=o+np.linspace(.16,1.5,24)[:,None]*b;r['tip']=(o+1.5*b)[1]
            def cap(a,b_,rad):
                d=b_-a;u=np.clip(((seg-a)@d)/(d@d),0,1);return (np.linalg.norm(seg-a-u[:,None]*d,axis=1)-rad).min()
            hd=P[ix['Head']]+R[ix['Head']]@np.array([0,.10,.015]);r['dhead']=np.linalg.norm(seg-hd,axis=1).min()-.12
            r['dbody']=cap(P[ix['Pelvis']]-[0,.05,0],P[ix['Neck']]-(P[ix['Neck']]-P[ix['Spine_Chest']])*.25,.15);r['dleg']=min(cap(P[ix['Thigh_'+k]],P[ix['Shin_'+k]],.085) for k in'LR');r['dleg']=min(r['dleg'],*(cap(P[ix['Shin_'+k]],P[ix['Foot_'+k]],.065) for k in'LR'))
        rows.append(r)
    return rows
def table(rows,every=3,cols=('missL','missR','wristL','wristR','twistL','twistR','elbowL','elbowR','legmissL','legmissR','tip','dhead','dbody','dleg')):
    print('  t   '+' '.join(f'{c[:7]:>7}' for c in cols))
    for r in rows[::every]:print(f"{r['t']:.3f} "+' '.join(f"{r.get(c,0):7.2f}" for c in cols))
def comfort(m,t):
    R,P,i=m.solve(t);J=0.
    for k in'LR':
        J+=(max(0,abs(i['twist'+k])-55)/20)**2+(max(0,i['dev'+k]-30)/15)**2+(i['miss'+k]/.008)**2+(max(0,i['ext'+k]-.955)/.02)**2
    b=i['W'][:,1];o=i['Wp'];J+=(max(0,.03-(o+1.5*b)[1])/.02)**2
    ix=m.c.ix;seg=o+np.linspace(.16,1.5,16)[:,None]*b;hd=P[ix['Head']]+R[ix['Head']]@np.array([0,.10,.015]);J+=(max(0,.20-np.linalg.norm(seg-hd,axis=1).min())/.03)**2
    a=P[ix['Pelvis']]-[0,.05,0];d=P[ix['Neck']]-a;u=np.clip(((seg-a)@d)/(d@d),0,1);J+=(max(0,.21-np.linalg.norm(seg-a-u[:,None]*d,axis=1).min())/.03)**2
    # hands and pommel stay out of the trunk
    pts=np.array([o+b*.02,o-b*.165,o-b*.30]);u=np.clip(((pts-a)@d)/(d@d),0,1);D=np.linalg.norm(pts-a-u[:,None]*d,axis=1);J+=((np.maximum(0,.215-D)/.03)**2).sum()
    return J
def relax(m,sweeps=2,step=(.035,.018),lim=.14,verbose=True):
    """move the grip keys a little (never the body, blade or timing) until arms and wrists are comfortable"""
    ks=sorted(m.K['g'],key=lambda k:k[0]);org=[np.array(v,float) for _,v in ks];cur=[v.copy() for v in org];T=[t for t,_ in ks];n=len(T)
    def setg():m.K['g']=list(zip(T,cur));m.ch['g']=Chan(m.K['g'],m.cyc)
    def win(i):
        a=T[i-1] if i else (T[-1]-m.T if m.cyc else T[0]);b=T[i+1] if i<n-1 else (T[0]+m.T if m.cyc else T[-1]);lead=m.lead['g']
        ts=[T[i]]+[T[i]+(x-T[i])*f for x in(a,b) for f in(.3,.6)];return [((t-lead)%m.T if m.cyc else min(max(t-lead,0),m.T)) for t in ts]
    def J(i,ts):return sum(comfort(m,t)*w for t,w in zip(ts,(1.5,1,.7,1,.7)))+((cur[i]-org[i])**2).sum()/.05**2
    def one(i):
        ts=win(i);best=J(i,ts)
        if best<.25:return i,cur[i],best
        for st in step:
            for ax in range(3):
                for sg in(1,-1):
                    moved=False
                    for _ in range(3):
                        old=cur[i].copy();cur[i][ax]+=sg*st
                        if np.abs(cur[i]-org[i]).max()>lim:cur[i]=old;setg();break
                        setg();j=J(i,ts)
                        if j<best-1e-3:best=j;moved=True
                        else:cur[i]=old;setg();break
                    if moved:break
        return i,cur[i],best
    import multiprocessing as mp;global _one
    m.fast=1
    for sw in range(sweeps):
        tot=0
        for ph in range(3):
            _one=one;idx=list(range(ph,n,3))
            with mp.get_context('fork').Pool(4) as p:res=p.map(_call,idx,chunksize=1)
            for i,v,b_ in res:cur[i]=v;tot+=b_
            setg()
        if verbose:print('relax',sw,round(tot,1),'max move',round(max(np.abs(a-b).max() for a,b in zip(cur,org)),3))
    m.fast=0
    return m

_one=None
def _call(i):return _one(i)
