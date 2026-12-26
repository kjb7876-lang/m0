# second pass on the gunner (R2901): what makes the white coat read as a person from above. exec'd by gunner_model.py right after the shoulder orbs.
#  a layered cloth yoke over the shoulder blades that ends in ink-dipped points, a dark harness that meets at a blue core on the spine, a half belt,
#  three lames under each shoulder orb, a bracer on each forearm, long greaves. Blender axes: x = his left, -y = front, z = up
def bvh_(names):
    c_,f_=join_np([o for o in parts if o.name.split('.')[0] in names]);return BVHTree.FromPolygons([V(p) for p in c_],f_)
def clean_(o,flat=False):
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();return o
BK=bvh_(('coat','skirtL_out','skirtR_out','yoke'))
def behind(b_,x,z,dflt=.10):h=b_.ray_cast(V((x,.55,z)),V((0,-1,0)),.7);return h[0].y if h[0] is not None else dflt
# ---- yoke: x runs from shoulder to shoulder, v from under the hood to the points
def low_(x):                                                                                                       # three hanging points, the middle one longest
    a=abs(x);return float(np.interp(a,[0,.018,.050,.078,.104,.128,.152],[1.088,1.110,1.184,1.200,1.148,1.206,1.322]))
nx,nz_=61,17;XX=np.linspace(-.152,.152,nx);G=np.zeros((nz_,nx,3))
for i,x_ in enumerate(XX):
    zt=1.372-.30*max(0,abs(x_)-.05)**1.35*2.2;zl=low_(x_)
    for j in range(nz_):
        v_=j/(nz_-1);z_=zt+(zl-zt)*v_;G[j,i]=(x_,behind(BK,x_,z_)+.0042+.0125*v_**1.6,z_)
for _ in range(5):G[1:-1,1:-1,1]=np.maximum((G[:-2,1:-1,1]+G[2:,1:-1,1]+G[1:-1,:-2,1]+G[1:-1,2:,1]+4*G[1:-1,1:-1,1])/8,G[1:-1,1:-1,1]-.0004)
for j in range(nz_):                                                                                               # soft gathers that run down into the points
    v_=j/(nz_-1);G[j,:,1]+=.0034*v_*np.cos(XX/.104*2*np.pi*1.0)+.0016*v_*np.sin(XX*140+3*v_)
yk=mk('mant',G.reshape(-1,3),grid(nx,nz_),'COAT');yk['nu'],yk['nv'],yk['closed']=nx,nz_,False
if np.array([g.normal[:] for g in yk.data.polygons]).mean(0)[1]<0:yk.data.flip_normals()
parts+=shell(yk,'COAT','CLIN',.0050);MT=bvh_(('mant_out',)) if any(o.name=='mant_out' for o in parts) else BK
def over(x,z):return max(behind(MT,x,z,-9),behind(BK,x,z))
def bstrip(name,pts,w,mat,out,h,step=.012):
    """a raised strip that follows his back along points (x,z)"""
    p=np.array(pts,float);L_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];m=max(6,int(L_[-1]/step));q=np.stack([np.interp(np.linspace(0,L_[-1],m),L_,p[:,i]) for i in(0,1)],1);T=np.gradient(q,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];S_=np.c_[-T[:,1],T[:,0]]
    Y=np.array([max(over(*(a+n_*w*t)) for t in(-.45,0,.45)) for a,n_ in zip(q,S_)])
    Y0=Y.copy()
    for _ in range(14):Y[1:-1]=np.maximum((Y[:-2]+2*Y[1:-1]+Y[2:])/4,Y0[1:-1]-.0004)          # pulled tight: it bridges the hollows
    vs=[]
    for a_,b2 in((-.5,-.9),(-.5,.55),(-.36,1.),(.36,1.),(.5,.55),(.5,-.9)):vs+=[(x+S_[i,0]*a_*w,Y[i]+out+h*b2,z+S_[i,1]*a_*w) for i,(x,z) in enumerate(q)]
    o=mk(name,vs,grid(m,6),mat);clean_(o);k_=np.array([g.normal[:] for g in o.data.polygons if abs(g.normal[1])>.5]).mean(0)
    if k_[1]<0:o.data.flip_normals()
    parts.append(o);return o
CZ=1.238;cy=over(0,CZ)
for s,k in((1,'L'),(-1,'R')):
    bstrip('hrn'+k,[(s*.018,CZ+.012),(s*.060,1.292),(s*.112,1.344),(s*.138,1.352)],.0270,'STRAP',.0010,.0052)                     # up over the shoulders
    bstrip('hrb'+k,[(s*.022,CZ-.018),(s*.058,1.158),(s*.084,1.088),(s*.098,1.034)],.0230,'STRAP',.0010,.0048)         # down round the ribs
bstrip('spine',[(0,CZ-.030),(0,1.15),(0,1.052)],.0290,'STRAP',.0010,.0054)
def girdle(name,w,z_of,a0,a1,mat,out,h,n_=57):
    """a belt over the coat: from side to side round his back, angles from the spine"""
    A_=np.linspace(D(a0),D(a1),n_);Zc=np.array([z_of(math.degrees(a)) for a in A_]);R=np.array([max(.205-(lambda hh:hh[3] if hh[0] is not None else .06)(BK.ray_cast(V((math.sin(a)*.205,math.cos(a)*.205,z+q*w)),V((-math.sin(a),-math.cos(a),0)),.205)) for q in(-.45,0,.45)) for a,z in zip(A_,Zc)])
    R0=R.copy()
    for _ in range(6):R[1:-1]=np.maximum((R[:-2]+2*R[1:-1]+R[2:])/4,R0[1:-1]-.0004)
    vs=[]
    for a_,b2 in((-.5,-.9),(-.5,.55),(-.40,1.),(.40,1.),(.5,.55),(.5,-.9)):vs+=[(math.sin(a)*(r+out+h*b2),math.cos(a)*(r+out+h*b2),z+a_*w) for a,r,z in zip(A_,R,Zc)]
    o=mk(name,vs,grid(n_,6),mat);clean_(o);q=co(o);m_=nor(o);t=np.arange(2*n_,4*n_)
    if (m_[t]*q[t]*[1,1,0]).sum()<0:o.data.flip_normals()
    parts.append(o);return o
girdle('halfb',.0380,lambda a:1.026+.010*(abs(a)/125)**2,-128,128,'STRAP',.0012,.0062)
for q_,(x_,z_,w_,h_) in enumerate(((0,1.030,.050,.044),(-.088,1.030,.030,.040),(.088,1.030,.030,.040))):
    yb_=over(x_,z_);parts.append(box('hbk%d'%q_,(x_,yb_+.0085,z_),(w_,.0100,h_),'TECH',bev=.0026))
n0_=np.array([0,1.,.16]);rc=.0370
disc('core',(0,cy+.0065,CZ),n0_,[(rc*math.cos(a),rc*.62*math.sin(a)+.004) for a in np.linspace(0,math.pi/2-.03,7)],'GLASS',29)
disc('corr',(0,cy+.0065,CZ),n0_,[(rc-.010,-.016),(rc+.0125,-.015),(rc+.0160,-.006),(rc+.0150,.0045),(rc+.0060,.0085),(rc-.0010,.0078),(rc-.0030,.003)],'TECH',29)
# ---- lames under the orbs and a bracer on each forearm: plates bent round the limb, bevelled, pointed at the lower edge
AR=bvh_(('coat','slvL','slvR'))
def wrap_(name,a,b,t0,t1,out,half,lift,h,mat,tip=0.,top=0.,nu=11,nv=7,s=1,flare=0.,deep=.010):
    a,b=np.array(a,float),np.array(b,float);L_=np.linalg.norm(b-a);d_=(b-a)/L_;o_=np.array(out,float);o_-=d_*(o_@d_);o_/=np.linalg.norm(o_);e_=np.cross(d_,o_)
    def rad(t,an):
        c0=a+d_*t*L_;dv=o_*math.cos(an)+e_*math.sin(an);r=.13;hh=AR.ray_cast(V(c0+dv*r),V(-dv),r);return r-hh[3] if hh[0] is not None else .05
    us=np.r_[-1,-.90,np.linspace(-.80,.80,nu-4),.90,1];vs_=np.r_[0,.10,np.linspace(.22,.78,nv-4),.90,1];tt=lambda u,v:t0+(t1-t0)*v+(tip*(1-abs(u))**1.2*v-top*(1-abs(u))**1.2*(1-v))/L_
    R=np.array([[rad(tt(u,v),half*u) for u in us] for v in vs_])
    for _ in range(3):R[1:-1]=np.maximum((R[:-2]+2*R[1:-1]+R[2:])/4,R[1:-1]-.001);R[:,1:-1]=np.maximum((R[:,:-2]+2*R[:,1:-1]+R[:,2:])/4,R[:,1:-1]-.001)
    P=[]
    for j,v in enumerate(vs_):
        for i,u in enumerate(us):
            e=min(i,nu-1-i,j,nv-1-j);r=R[j,i]+lift+flare*v+h*(0 if e==0 else 1.)+.0040*(1-abs(u))*(e>0);an=half*u;P.append(a+d_*tt(u,v)*L_+(o_*math.cos(an)+e_*math.sin(an))*r)
    f=grid(nu,nv);n1=len(P);ring_=[i for i in range(nu)]+[j*nu+nu-1 for j in range(1,nv)]+[(nv-1)*nu+i for i in range(nu-2,-1,-1)]+[j*nu for j in range(nv-2,0,-1)]
    for q in ring_:
        c0=a+d_*((np.array(P[q])-a)@d_);P.append(np.array(P[q])-(np.array(P[q])-c0)/np.linalg.norm(np.array(P[q])-c0)*deep)
    m_=len(ring_);f=f+[(ring_[(i+1)%m_],ring_[i],n1+i,n1+(i+1)%m_) for i in range(m_)];o=mk(name,[tuple(p) for p in P],f,mat);clean_(o);q=co(o);n_=nor(o);mid=nu*(nv//2)+nu//2;c0=a+d_*((q[mid]-a)@d_)
    if n_[mid]@(q[mid]-c0)<0:o.data.flip_normals()
    parts.append(o);return o
for s,k in((1,'L'),(-1,'R')):
    S0=np.array([s*.172,.022,1.322]);E0=np.array([s*.273,.017,1.070]);W0=np.array([s*.3145,-.038,.838]);ou=np.array([s*1.,.10,.35])
    for i,(t0,t1,hf,li) in enumerate(((.18,.45,72,.0150),(.35,.61,67,.0100),(.51,.76,61,.0050))):wrap_('lam%d%s'%(i,k),S0,E0,t0,t1,ou,D(hf),li,.0050,'TECH',tip=.016+.006*i,s=s,flare=.007)
    of_=np.array([s*1.,.55,.10]);wrap_('brc'+k,E0,W0,.30,.80,of_,D(64),.0035,.0062,'TECH',tip=.006,top=.030,nv=9,s=s)
    wrap_('brl'+k,E0,W0,.44,.70,of_,D(7.5),.0125,.0030,'TEAL',s=s,nu=7,nv=7,deep=.006)
    plate('grv'+k,s,6,.150,.352,W((0,.026),(.30,.040),(.80,.050),(.92,.046),(1,.022)),'TECH',h=.011,lift=.0045,nu=9,nv=13,peak=.006,edge=.12,deep=.012)
