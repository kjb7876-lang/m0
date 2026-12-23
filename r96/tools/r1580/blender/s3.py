# stage3: garments. usage: blender -b -P s3.py -- out.blend [sim 0/1]
import bpy,math,bmesh,sys,numpy as np
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
A_=sys.argv[sys.argv.index('--')+1:];OUT=A_[0];SIM=int(A_[1]) if len(A_)>1 else 1
bpy.ops.wm.open_mainfile(filepath='/tmp/w/s2.blend');sc=bpy.context.scene
anat=bpy.data.objects['anat'];d=np.load('/tmp/w/anat.npz');pos=d['pos'];W=d['W'];vg=list(d['vg']);g=lambda *n:W[:,[vg.index(x) for x in n]].sum(1)
faces=[tuple(p.vertices) for p in anat.data.polygons]
rng=np.random.default_rng(1580)
# ---------- noise
_T=rng.random((64,64,64)).astype(np.float32)
def vn(p):
    p=np.asarray(p,float);i=np.floor(p).astype(int);f=p-i;f=f*f*(3-2*f);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                w=(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
                r=r+w*_T[(i[...,0]+a)%64,(i[...,1]+b)%64,(i[...,2]+c)%64]
    return r*2-1
def fbm(p,o=3): p=np.asarray(p,float);return sum(vn(p*2**k+k*7.3)*.5**k for k in range(o))
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def act(o): bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def mk(name,co,fs,mat,uv=None,smooth=True):
    m=bpy.data.meshes.new(name);m.from_pydata([tuple(map(float,c)) for c in co],[],[tuple(map(int,f)) for f in fs]);m.update()
    if uv is not None:
        l=m.uv_layers.new(name='UVMap');lv=np.empty(len(m.loops),int);m.loops.foreach_get('vertex_index',lv);l.data.foreach_set('uv',np.asarray(uv,np.float32)[lv].ravel())
    m.polygons.foreach_set('use_smooth',[smooth]*len(m.polygons))
    o=bpy.data.objects.new(name,m);sc.collection.objects.link(o);o['mat']=mat;return o
def grid(nu,nv,wrap=False):
    f=[]
    for j in range(nv-1):
        for i in range(nu if wrap else nu-1):
            k=(i+1)%nu;f.append((j*nu+i,j*nu+k,(j+1)*nu+k,(j+1)*nu+i))
    return f
def co(o): a=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',a);return a.reshape(-1,3).astype(float)
def setco(o,c): o.data.vertices.foreach_set('co',np.asarray(c,np.float32).ravel());o.data.update()
def nor(o): a=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('normal',a);return a.reshape(-1,3).astype(float)
def mod(o,t,**k):
    m=o.modifiers.new(t,t)
    for a,b in k.items(): setattr(m,a,b)
    act(o);bpy.ops.object.modifier_apply(modifier=m.name)
def sub(name,mask,mat,grow,vox=0,smooth=0):
    idx=np.where(mask)[0];s=set(idx.tolist());mp={i:k for k,i in enumerate(idx)}
    fs=[[mp[i] for i in f] for f in faces if all(i in s for i in f)]
    o=mk(name,pos[idx],fs,mat);c=co(o);N=nor(o);setco(o,c+N*(grow(c,N)[:,None] if callable(grow) else grow))
    if vox:
        bm=bmesh.new();bm.from_mesh(o.data)
        for _ in range(3):
            bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
        mod(o,'REMESH',mode='VOXEL',voxel_size=vox);
    if smooth: mod(o,'SMOOTH',factor=.5,iterations=smooth)
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));return o
def cut(o,keep):
    bm=bmesh.new();bm.from_mesh(o.data);bm.verts.ensure_lookup_table();c=co(o);k=keep(c);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not k[v.index]],context='VERTS');bm.to_mesh(o.data);bm.free()
parts=[]
Z=pos[:,2];AX=np.abs(pos[:,0]);armw=g('ArmL','ForeL','HandL','ArmR','ForeR','HandR')
# ---------- head + neck (face kept from the CC0 anatomy)
hm=(g('Head')>.05)&(Z>1.40)|((Z>1.38)&(AX<.09)&(armw<.05))
head=sub('head',hm,'skin',0.);_c=co(head);_c[:,1]+=.0165*ss(1.42,1.50,_c[:,2]);setco(head,_c);parts.append(head)
# ---------- gloves
for s,k in((1,'L'),(-1,'R')):
    m=(g('Hand'+k)>.25)|((g('Fore'+k)>.5)&(Z<.90))
    o=sub('glove'+k,m,'leather',.0028);parts.append(o)
# ---------- boots
for s,k in((1,'L'),(-1,'R')):
    m=(pos[:,0]*s>0)&(Z<.30)&(armw<.01)
    o=sub('boot'+k,m,'boot',lambda c,N:.009+.004*ss(.10,.2,c[:,2]),vox=.007,smooth=6)
    c=co(o);N=nor(o)
    # toe box volume, flat bottom, crease at the ankle, turned cuff
    toe=ss(-.05,-.12,c[:,1])*(c[:,2]<.09);c[:,2]+=toe*.010*ss(.015,.05,c[:,2])
    z=c[:,2];cr=np.sin((z-.085+.25*(c[:,1]+.02))*150)*np.exp(-((z-.115)/.045)**2)*.0032;c+=N*cr[:,None]
    c+=N*(.0035*fbm(c*np.array([26,26,40]))*ss(.03,.08,z))[:,None]
    c[:,2]=np.maximum(c[:,2],.016);setco(o,c);cut(o,lambda c:c[:,2]<.262);mod(o,'DECIMATE',ratio=.42);parts.append(o)
    # sole
    bot=c[(c[:,2]<.03)];ctr=bot.mean(0);th=np.linspace(0,2*np.pi,49)[:-1];rad=[]
    for t in th:
        dv=np.array([math.cos(t),math.sin(t)]);rad.append(((bot[:,:2]-ctr[:2])@dv).max())
    rad=np.array(rad);R=[]
    # support function -> convex outline points
    for i,t in enumerate(th):
        dv=np.array([math.cos(t),math.sin(t)]);q=bot[((bot[:,:2]-ctr[:2])@dv).argmax()][:2];R.append(q+dv*.0045)
    R=np.array(R);R=(np.roll(R,1,0)+2*R+np.roll(R,-1,0))/4;vs=[];
    for zz,e in((.020,.0),(.018,.002),(.004,.002),(0.,-.001)): vs+=[(p[0]+e*math.cos(t),p[1]+e*math.sin(t),zz) for p,t in zip(R,th)]
    f=grid(48,4,True);vs+=[(ctr[0],ctr[1],0.)];f+=[(3*48+i,3*48+(i+1)%48,len(vs)-1) for i in range(48)];f=[tuple(reversed(q)) for q in f]
    parts.append(mk('sole'+k,vs,f,'sole'))
# ---------- trousers (baggy, tucked in under the shin wraps)
def tg(c,N):
    z=c[:,2];bag=.004+.034*ss(.375,.50,z)*ss(.80,.58,z)+.006*ss(.6,.8,z);side=np.clip(np.abs(c[:,0])-.02,0,.05)/.05;return bag*(.35+.65*side)
tr=sub('trousers',(Z>.24)&(Z<1.04)&(armw<.02),'linen',tg,vox=.009,smooth=10)
c=co(tr);N=nor(tr);z=c[:,2];sg=np.sign(c[:,0]);ax=np.arctan2(c[:,1],c[:,0]-sg*.11)
fold=np.sin(z*62+2.2*np.sin(ax*2+sg)+3*vn(c*9))*np.exp(-((z-.475)/.06)**2)*.0085            # bunching over the wraps
fold+=np.sin(ax*7+z*14+3*vn(c*7))*.0045*ss(.36,.5,z)*ss(1.0,.8,z)+.006*fbm(c*np.array([14,14,7]))
setco(tr,c+N*fold[:,None]);cut(tr,lambda c:(c[:,2]>.355)&(c[:,2]<1.03));mod(tr,'DECIMATE',ratio=.38);parts.append(tr)
# ---------- shin wraps: parametric tube with overlapping spiral bandage
bv=BVHTree.FromPolygons([V(p) for p in pos],faces)
def limb(axis,rad0,nu,nv,mat,name,f,twist=0):
    axis=np.array(axis,float);seg=np.r_[0,np.cumsum(np.linalg.norm(np.diff(axis,axis=0),axis=1))];S=np.linspace(0,seg[-1],nv)
    C=np.stack([np.interp(S,seg,axis[:,i]) for i in range(3)],1);
    for _ in range(3): C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4
    T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];X=np.array([0,-1,0.]);out=[];uv=[]
    for j in range(nv):
        e1=X-T[j]*(X@T[j]);e1/=np.linalg.norm(e1);e2=np.cross(T[j],e1)
        for i in range(nu):
            t=2*np.pi*i/(nu-1)+0.;dv=e1*math.cos(t)+e2*math.sin(t);r=f(C[j],dv,t,S[j]/seg[-1],S[j]);out.append(C[j]+dv*r);uv.append((i/(nu-1)*.30+.0,S[j]))
    fs=grid(nu,nv);o=mk(name,out,fs,mat,uv);
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
    c_=co(o);N_=nor(o);k_=np.argmin(((c_[:,None]-C[None])**2).sum(2),1)
    if ((c_-C[k_])*N_).sum()<0: o.data.flip_normals()
    return o
def surf(c0,dv,lo,hi):
    h=bv.ray_cast(V(c0)+V(dv)*hi,-V(dv),hi);return (hi-h[3]) if h[0] is not None else lo
def spiral(t,s,pitch,amp):
    u=(s/pitch+t/(2*np.pi))%1.;return amp*(1-u)**1.0*ss(0,.10,u)+amp*.25*math.sin(u*9)
for s,k in((1,'L'),(-1,'R')):
    axL=[(s*.121,.018,.185),(s*.118,.022,.25),(s*.110,.012,.34),(s*.107,.004,.405)]
    parts.append(limb(axL,.05,33,58,'wrap','shinwrap'+k,lambda c0,dv,t,u,S,s=s:surf(c0,dv,.05,.085)+.011+.008*(1-float(ss(0,.35,u)))+.013*float(ss(.72,.95,u))+.004*math.sin(math.pi*u)+spiral(t*s,S,.034,.0052)+.0012*float(vn(np.array(c0+dv*.05)*40))))
# ---------- sleeves: parametric tubes with elbow + cuff folds, forearm wraps
def Mx(s,p): return (p[0]*s,p[1],p[2])
for s,k in((1,'L'),(-1,'R')):
    el=(.300,-.02 if s>0 else -.034,1.088);dr=np.array((.044,-.026,-.27) if s>0 else (.042,-.062,-.262));dr/=np.linalg.norm(dr);wr=np.array(el)+dr*.228
    sh=np.array((.205,0,1.385));cu=np.array(el)+dr*.150
    def fs(c0,dv,t,u,S,ph=s*1.7):
        zc=c0;base=.054+.008*ss(0,.25,u)+.004*math.sin(math.pi*min(1,u*1.05))**2+.006*ss(.7,.88,u)-.016*ss(.88,1.,u)
        down=max(0,-dv[2]) if abs(dv[2])>.0 else 0
        q=np.array(c0+dv*base);am=.35+.65*float(ss(-.35,.45,vn(q*13+3)));fo=am*math.sin(S*115+3.2*math.sin(t+ph)+1.5*t*0+5*float(vn(q*8)))*(.0055*math.exp(-((u-.60)/.14)**2)+.0050*math.exp(-((u-.88)/.08)**2))
        fo+=math.sin(t*5+S*16+ph)*.0035*ss(.05,.3,u)+.005*float(fbm(q*16,2))
        back=.010*max(0,dv[1])*math.sin(math.pi*u);return base+fo+back
    parts.append(limb([Mx(s,sh),Mx(s,(.250,-.006,1.25)),Mx(s,el),Mx(s,cu)],.06,30,46,'linen','sleeve'+k,fs))
    parts.append(limb([Mx(s,np.array(el)+dr*.120),Mx(s,wr+dr*.012)],.04,29,40,'wrap','armwrap'+k,lambda c0,dv,t,u,S,s=s:surf(c0,dv,.026,.055)+.0062+spiral(-t*s,S,.021,.0036)))
    # glove cuff strap
    parts.append(limb([Mx(s,wr-dr*.012),Mx(s,wr+dr*.016)],.04,25,7,'leather','cuff'+k,lambda c0,dv,t,u,S:surf(c0,dv,.026,.055)+.0085+.002*math.sin(math.pi*u)))
# ---------- tunic
tu=sub('tunic',(Z>.80)&(Z<1.47)&(armw<.72),'linen',lambda c,N:.011+0*c[:,2],vox=.010,smooth=14)
c=co(tu);N=nor(tu);z=c[:,2]
lap=(c[:,0]*.75+(z-1.20));front=ss(.03,-.04,c[:,1]);                       # crossed wrap front (left over right)
step=front*ss(-.012,.0,lap)*.007+front*np.exp(-((lap-.012)/.011)**2)*.007
fo=np.sin(np.arctan2(c[:,1],c[:,0])*9+z*10+3*vn(c*6))*.0045*ss(1.32,1.1,z)+np.sin((z*70)+4*vn(c*7))*.0035*np.exp(-((z-1.06)/.05)**2)+.005*fbm(c*11)
setco(tu,c+N*(step+fo)[:,None]);cut(tu,lambda c:(c[:,2]>.90));mod(tu,'DECIMATE',ratio=.36);parts.append(tu)
# ---------- collision proxy for cloth
def join_np(objs):
    cs=[];fs=[];o0=0
    for o in objs:
        c_=co(o);cs.append(c_);fs+=[tuple(i+o0 for i in p.vertices) for p in o.data.polygons];o0+=len(c_)
    return np.concatenate(cs),fs
def ring(bvh,z,n,cy=.0,out=.0,maxr=.6):
    r=[]
    for i in range(n):
        t=2*np.pi*i/n;dv=V((math.sin(t),-math.cos(t),0));h=bvh.ray_cast(V((0,cy,z))+dv*maxr,-dv,maxr);r.append((maxr-h[3]) if h[0] is not None else .1)
    return np.array(r)+out
tc,tf=join_np([tu,tr]);tb=BVHTree.FromPolygons([V(p) for p in tc],tf)
# ---------- belt + sash
n=96;th=np.arange(n)*2*np.pi/n
def bandring(z0,h,out,mat,name,wav=0.,seg=5,thick=.006,tilt=0.):
    vs=[];uv=[]
    prof=[(-.5,0),(-.5,1),(-.25,1.15),(0,1.2),(.25,1.15),(.5,1),(.5,0)]
    R=np.max([ring(tb,z0+q*h,n) for q in(-.4,0,.4)],0);
    for _ in range(4): R=np.maximum(R,(np.roll(R,1)+np.roll(R,-1)+R)/3)
    for (a,b) in prof:
        for i in range(n):
            t=th[i];r=R[i]+out+thick*b;zz=z0+a*h+tilt*math.sin(t)+wav*math.sin(t*3+a*5);vs.append((math.sin(t)*r,-math.cos(t)*r,zz))
    o=mk(name,vs,grid(n,len(prof),True),mat);return o,R
sash,_=bandring(1.015,.105,-.002,'linen','sash',.004,thick=.008)
c=co(sash);N=nor(sash);setco(sash,c+N*(.004*np.sin(c[:,2]*170+5*vn(c*6)))[:,None]);parts.append(sash)
# ---------- cloth tiers (tattered strips) with a real drape
bodyparts=[tu,tr,sash]+[o for o in parts if o.name.startswith(('shinwrap','boot'))]
sleeves=[o for o in parts if o.name.startswith(('sleeve','armwrap'))]
def envelope(objs,z0,z1,out=.004,ramp=.55,nt=128,nz=70,cy=0.):
    # smooth star-shaped hull of the inner layers, with a ramp above every ledge so outer cloth slides over it
    c_,f_=join_np(objs);b=BVHTree.FromPolygons([V(p) for p in c_],f_);zs=np.linspace(z0,z1,nz);R=np.stack([ring(b,z,nt,cy=cy) for z in zs]);dz=zs[1]-zs[0]
    for _ in range(3): R=np.maximum(R,(np.roll(R,1,1)+np.roll(R,-1,1)+R)/3)
    for j in range(1,nz): R[j]=np.maximum(R[j],R[j-1]-ramp*dz)
    for _ in range(2): R=(np.roll(R,1,1)+np.roll(R,-1,1)+2*R)/4
    R+=out;t=np.arange(nt)*2*np.pi/nt
    vs=[(math.sin(a)*r_,cy-math.cos(a)*r_,z) for z,row in zip(zs,R) for a,r_ in zip(t,row)]
    o=mk('env',vs,grid(nt,nz,True),'x');o.hide_render=True;return o
def collider(name,objs,thick):
    c_,f_=join_np(objs);o=mk(name,c_,f_,'x');m=o.modifiers.new('c','COLLISION');o.collision.thickness_outer=thick;o.collision.cloth_friction=12;o.hide_render=True;return o
def teeth(n,k,seed,lo=.62,**_):   # torn cloth: a few wide panels, V tears between them, a worn uneven hem and some loose tags (no leaf points)
    r=np.random.default_rng(seed);w=r.uniform(.45,1.75,k);e=np.r_[0,np.cumsum(w)]/w.sum();u=(np.arange(n)+.5)/n;i=np.clip(np.searchsorted(e,u,side='right')-1,0,k-1);f=(u-e[i])/(e[i+1]-e[i])
    amp=r.uniform(lo,1.,k)[i]*(1+r.uniform(-.30,.30,k)[i]*(f-.5));dep=r.uniform(.25,1.,k+1);dep=np.where(f<.5,dep[i],dep[i+1]);hw=r.uniform(.006,.016,k+1);hw=np.where(f<.5,hw[i],hw[i+1])
    d=np.minimum(u-e[i],e[i+1]-u);t=amp*(1-dep*np.clip(1-d/hw,0,1)**.8)
    for _ in range(k):                                    # short secondary rips inside the panels
        c=r.uniform();t*=1-r.uniform(.12,.42)*np.clip(1-np.abs(u-c)/r.uniform(.004,.009),0,1)
    q=np.stack([np.cos(2*np.pi*u)*7+seed,np.sin(2*np.pi*u)*7,u*0],1);t+=.10*vn(q)+.05*vn(q*3.1)+.030*r.uniform(-1,1,n);t[r.integers(0,n,k)]+=.13
    return np.clip(t,.05,1.15),i,f
def tier(name,z0,L,Lmin,k,seed,R0,flare,phi0,phi1,nu=260,nv=22,cy=.0,full=.12,drop=None,mat='hemp',wave=.004,top=None):
    closed=phi1-phi0>=2*np.pi-1e-6;th=phi0+(phi1-phi0)*(np.arange(nu)/(nu if closed else nu-1));tt,si,sf=teeth(nu,k,seed,pw=1.);
    r0=np.interp((th%(2*np.pi)),np.arange(len(R0)+1)*2*np.pi/len(R0),np.r_[R0,R0[0]])
    vs=[];uv=[]
    for j in range(nv):
        u=j/(nv-1);ll=(Lmin+(L-Lmin)*tt)*u
        if drop is not None: ll=ll*drop(th)
        lift=np.interp(si,np.arange(k),np.random.default_rng(seed+5).uniform(.0,.022,k))*u*np.sin(np.pi*np.clip(sf,0,1))
        pleat=full*(.35+.65*u)*r0*.18*np.sin(th*k*1.0+3*vn(np.stack([th*3,th*0+seed,th*0+u*2],1)))
        rr=r0+flare*ll+pleat*.6+lift
        zz=(z0 if top is None else top(th))-ll*math.sqrt(max(.05,1-flare*flare))
        vs+=list(np.stack([np.sin(th)*rr,cy-np.cos(th)*rr*1.0,zz],1));uv+=list(np.stack([th*.22+seed*.37,ll],1))
    o=mk(name,vs,grid(nu,nv,closed),mat,uv);o['nu']=nu;o['nv']=nv;o['closed']=closed
    g0=o.vertex_groups.new(name='pin')
    for j,w in((0,1.),(1,1.),(2,.35)): g0.add(list(range(j*nu,(j+1)*nu)),w,'REPLACE')
    return o
def drape(objs,frames=34):
    for o in objs:
        m=o.modifiers.new('cl','CLOTH');s=m.settings;s.quality=5;s.mass=.35;s.tension_stiffness=18;s.compression_stiffness=18;s.shear_stiffness=6;s.bending_stiffness=.45;s.vertex_group_mass='pin';s.air_damping=3
        m.collision_settings.collision_quality=3;m.collision_settings.distance_min=.004;m.point_cache.frame_end=frames
    for f in range(1,frames+1): sc.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get();res=[co_eval(o,dg) for o in objs]
    for o,c_ in zip(objs,res): o.modifiers.clear();setco(o,c_)
    sc.frame_set(1)
def co_eval(o,dg):
    m=o.evaluated_get(dg).to_mesh();a=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',a);return a.reshape(-1,3).astype(float)
allc=lambda: None
ac,af=join_np([tu,sash,tr]+[o for o in parts if o.name.startswith('sleeve')]);ab=BVHTree.FromPolygons([V(p) for p in ac],af)
def smr(R,k=6):
    for _ in range(k): R=np.maximum(R,(np.roll(R,1)+np.roll(R,-1)+R)/3)
    return R
D=math.radians
waist=smr(ring(tb,1.02,96,out=.012));chest=smr(ring(tb,1.18,96,out=.010))
env=envelope([tu,tr,sash],.45,1.10);col=collider('col0',bodyparts+[env],.004)
gap=lambda a:(D(a),2*np.pi-D(a))
sk1=tier('skirt1',1.018,.64,.30,9,11,waist,.20,*gap(1.5),nu=300,nv=30,full=.17)
sk2=tier('skirt2',1.022,.44,.20,7,23,waist+.008,.30,*gap(30),nu=280,nv=24,full=.17)
if SIM: drape([sk1,sk2],30)
sk=[sk1,sk2]
kc,kf=join_np([tu,tr,sash,sk1,sk2]);tb=BVHTree.FromPolygons([V(p) for p in kc],kf)
belt,BR=bandring(1.005,.044,.004,'leather','belt',0,thick=.006);parts.append(belt)
belt2,_=bandring(.972,.024,.007,'leather','belt2',0,thick=.005,tilt=-.022);parts.append(belt2)
def box(name,c,s,mat,rot=0,bev=.003):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c);o=bpy.context.object;o.name=name;o.scale=s;o.rotation_euler=(0,0,rot);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);mod(o,'BEVEL',width=bev,segments=2);o['mat']=mat;o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));return o
yb=-BR[0]-.017
for nm,cx_,sz in(('b1',-.024,(.005,.007,.050)),('b2',.024,(.005,.007,.050)),('b3',0,(.052,.007,.006)),('b4',0,(.052,.007,.006))):
    parts.append(box('buckle'+nm,(cx_,yb,1.005+(.022 if nm=='b3' else -.022 if nm=='b4' else 0)),sz,'metal',bev=.0015))
# pouch at the right-back hip
i=int(n*(.70));R_=BR[i]+.036;t=th[i];parts.append(box('pouch',(math.sin(t)*R_,-math.cos(t)*R_,.945),(.075,.040,.085),'leather',rot=t,bev=.012));parts.append(box('flap',(math.sin(t)*(R_+.004),-math.cos(t)*(R_+.004),.972),(.080,.044,.040),'leather',rot=t,bev=.010))
# ---------- scabbard at the left hip (slightly curved, tail back/down)
nv=26;nu=12;vs=[];C0=V((.205,-.105,.985));
for j in range(nv):
    u=j/(nv-1);L=.70*u;p=V((.238+.040*u,-.105+L*.80,.985-L*.54-.05*math.sin(math.pi*u)*-1*.5));w=.0165-.004*u;h=.0265-.006*u
    if j in(0,nv-1): w*=.6;h*=.6
    T=V((.040/.7,.80,-.54)).normalized();X=T.cross(V((0,0,1))).normalized();Y=X.cross(T)
    ring_=1.12 if (.03<u<.07 or .22<u<.245 or .40<u<.425 or u>.95) else 1.0
    for i in range(nu): t=2*np.pi*i/nu;q=p+X*(math.cos(t)*w*ring_)+Y*(math.sin(t)*h*ring_);vs.append(q)
f=grid(nu,nv,True);f+=[tuple(range(nu-1,-1,-1)),tuple(nu*(nv-1)+i for i in range(nu))];sb=mk('scabbard',vs,f,'lacquer');act(sb);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');parts.append(sb)
bpy.data.objects.remove(col);bpy.data.objects.remove(env);env=envelope([tu,sash,sk1,sk2,belt,belt2],.60,1.30);col=collider('col1',[env],.005)
mid1=tier('mid1',1.225,.225,.14,8,41,chest+.010,.06,*gap(34),nu=280,nv=20)
if SIM: drape([mid1],26)
bpy.data.objects.remove(col);bpy.data.objects.remove(env);env=envelope([tu,mid1,belt],.80,1.44);col=collider('col2',[env]+sleeves,.005)
# shoulder capes: follow neck -> shoulder slope
def capetop(z,out): 
    R=[];Zt=[]
    for i in range(96):
        t=2*np.pi*i/96;R.append(z+out*abs(math.sin(t))**1.5)
    return np.array(R)
nk=capetop(.098,.02)
def cape(name,L,Lmin,k,seed,nv,phi,flz,off):
    o=tier(name,1.44,L,Lmin,k,seed,nk+off,.86,*phi,nu=300,nv=nv,cy=.012,full=.10);return o
c1=cape('cape2',.45,.24,8,58,28,gap(13),0,.010)
if SIM: drape([c1],30)
bpy.data.objects.remove(col);bpy.data.objects.remove(env)
parts+=[sk1,sk2,mid1,c1]
# ---------- cowl (thick draped scarf)
nu,nv=140,44;vs=[];uv=[]
for j in range(nv):
    v=j/(nv-1);ang=v*math.pi*1.12-.10                                  # section: inner top -> over -> lower outer edge
    for i in range(nu):
        t=2*np.pi*i/nu;fr=max(0,math.cos(t));bk=max(0,-math.cos(t));sd=abs(math.sin(t))
        Rn=.082+.012*sd;thk=.070+.012*sd+.006*fr;ht=.088+.004*bk
        r=Rn+thk*(1-math.cos(ang))*.5+.018*v*sd;zz=1.420+ht*math.sin(ang)-.030*fr*v-.052*v*v*(1+.75*fr*(1-sd*.3)) -.010*fr
        ph=(v*3.4+.42*math.sin(t+.7)+.20*math.sin(2*t+2.)+.10*float(vn(np.array([math.sin(t)*2,math.cos(t)*2,v*2.]))))%1.
        band=(ph**.8)*float(ss(1.,.86,ph))*.017*float(ss(0,.1,v)*ss(1,.9,v));cr=.004*math.sin(v*46+5*math.sin(t+1)+4*float(vn(np.array([math.sin(t)*3,math.cos(t)*3,v*3.]))))
        k_=band+cr;r+=k_*.8+.0;zz+=k_*.5;r-=(.034+.045*bk-.026*fr)*float(ss(.76,1.,v));zz-=(.016+.012*fr)*float(ss(.7,1.,v))*(1+math.sin(3*t+1)+.6*math.sin(7*t))
        vs.append((math.sin(t)*r,.006-math.cos(t)*r*.92,zz));uv.append((t*.16+2,v*.24))
cw=mk('cowl',vs,grid(nu,nv,True),'hemp',uv);c=co(cw);N=nor(cw);setco(cw,c+N*(.0035*fbm(c*22))[:,None]);parts.append(cw)
# ---------- hood: two states share topology (open / drawn)
def hood(brow,peakf,rimz):
    nu,nv=72,36;vs=[];uv=[]
    for j in range(nv):
        v=j/(nv-1);z=1.425+v*(1.790-1.425)
        # horizontal section radii of the hood (skull+air), pointed tip leaning slightly back
        e=np.interp(v,[0,.10,.30,.55,.72,.86,.95,1],[.108,.116,.128,.126,.107,.072,.036,.004])
        eb=np.interp(v,[0,.10,.30,.55,.72,.86,.95,1],[.095,.108,.128,.132,.113,.076,.038,.004])
        ef=np.interp(v,[0,.10,.30,.55,.72,.86,.95,1],[.122,.136,.156,.160,.138,.092,.044,.004])
        cy=.016+.040*v**3
        zb=brow;op=math.radians(57+ (8 if rimz<1 else 0))*math.sqrt(max(0,1-((z-1.40)/(zb-1.40))**(3.6 if rimz<1 else 2.6))) if z<zb else 0.
        for i in range(nu):
            s=i/(nu-1);t=op+(2*np.pi-2*op)*s;ct=math.cos(t);st=math.sin(t);rf=ef*rimz if ct>0 else eb
            # rim pushed forward, edge worn uneven
            ed=min(s,1-s);rim=math.exp(-(ed/.045)**2)
            x=st*e*(1+.05*rim);y=-ct*rf
            y-=rim*(.012+.008*ss(1.44,zb,z)) if z<zb+.02 else 0
            if z>=zb: y-=.018*math.exp(-((z-zb)/.035)**2)*max(0,ct)**4*peakf
            fo=.0045*math.sin(v*22+ (t-math.pi)**2*1.1+2*float(vn(np.array([st*2,ct*2,v*3]))))*ss(0,.2,v)*ss(1,.75,v)+.0055*float(fbm(np.array([x,y,z])*13,2))
            # vertical drag folds down the back/sides
            fo+=.004*math.sin(t*6+v*4)*ss(.75,.35,v)
            zz=z+(-.020*rim*ss(1.5,1.44,z));wr_=(.0055*float(vn(np.array([v*21,s>.5,3.])))+.003*float(vn(np.array([v*53,s>.5,9.]))))*math.exp(-(ed/.012)**2)*(z<zb-.012);y+=wr_;x+=wr_*np.sign(st)*.5 
            nx,ny=st,-ct;x+=nx*fo;y+=ny*fo
            vs.append((x,cy+y,zz));uv.append(((t-math.pi)*.115+3,z))
    return vs,uv,nu,nv
for nm,args in(('hood',(1.672,.25,.95)),('hood_drawn',(1.578,1.5,1.))):
    vs,uv,nu,nv=hood(*args);o=mk(nm,vs,grid(nu,nv),'hemp',uv)
    if nm=='hood': hoodN=(nu,nv)
    # lining
    c=co(o);N=nor(o);zr=1.425+np.arange(nv)/(nv-1)*(1.790-1.425)
    for j in range(nv):  # closed front seam: one shared normal, otherwise the ink shell splits there
        if zr[j]>=args[0]: m_=N[j*nu]+N[j*nu+nu-1];m_[0]=0;N[j*nu]=N[j*nu+nu-1]=m_/(np.linalg.norm(m_)+1e-9)
    sgn=1 if (N[(nv//3)*nu+nu//2]@np.array([0,1,0]))>0 else -1
    if sgn<0: o.data.flip_normals();N=-N
    ln=mk(nm.replace('hood','lining'),c-N*.0055*np.r_[np.ones(len(c))][:,None],[tuple(reversed(f.vertices[:])) for f in o.data.polygons],'lining',uv)
    # tie the lining edge to the rim so the hood has thickness
    lc=co(ln);
    for j in range(nv):
        if zr[j]>=args[0]: continue
        for i in(0,nu-1): lc[j*nu+i]=c[j*nu+i]
    setco(ln,lc)
    if nm=='hood': parts+=[o,ln]
    else: o.hide_render=True;ln.hide_render=True
for o in(cw,):
    c=co(o);N=nor(o);r=c.copy();r[:,2]=0
    if (N*r).sum()<0: o.data.flip_normals()
def orient(o):
    c=co(o);N=nor(o);q=c.copy();q[:,2]*=0
    if (N*q).sum()<0: o.data.flip_normals()
def gblur(a,o,k):
    nu,nv,cl=o['nu'],o['nv'],o['closed'];a=a.reshape(nv,nu,-1).copy()
    for _ in range(k):
        p=np.concatenate([a[:1],a,a[-1:]],0);b=(p[:-2]+p[2:]+2*a)/4
        q=np.concatenate([b[:,-1:],b,b[:,:1]],1) if cl else np.concatenate([b[:,:1],b,b[:,-1:]],1);a=(q[:,:-2]+q[:,2:]+2*b)/4
    return a.reshape(nu*nv,-1)
def flare_(o,k,p=1.4):   # A-line: push the hem outward, more at the back and sides
    nu,nv=o['nu'],o['nv'];c=co(o).reshape(nv,nu,3);top=c[:1,:,2];dp=np.clip(top-c[:,:,2],0,1);R=np.hypot(c[...,0],c[...,1])+1e-6;f=k*dp**p*(1+.35*c[...,1]/R)
    c[...,0]*=1+f/R;c[...,1]*=1+f/R;setco(o,c.reshape(-1,3))
def lift(o,inner,d=.006,it=3):
    nu,nv=o['nu'],o['nv']
    for k in range(it):
        c_,f_=join_np(inner);b=BVHTree.FromPolygons([V(p) for p in c_],f_);c=co(o);up=np.zeros(len(c));N=gblur(nor(o),o,6);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
        for i,p in enumerate(c):                       # inner surface found outside of me -> move me past it, along my own smoothed normal
            n_=V(N[i]);h=b.ray_cast(V(p)-n_*d,n_,.045)
            if h[0] is not None: up[i]=h[3]
        m=gblur(up[:,None],o,2)[:,0];m=np.maximum(m,up);m=gblur(m[:,None],o,1)[:,0];setco(o,c+N*m[:,None])
for o in(sk1,sk2,mid1,c1): orient(o)
flare_(sk1,.38);flare_(sk2,.44);flare_(mid1,.10)
_k=np.repeat(np.linspace(1,0,c1['nv'])**.6,c1['nu'])[:,None];setco(c1,co(c1)*(1-_k)+gblur(co(c1),c1,3)*_k)
for o,inn in((sk2,[sk1]),(mid1,[tu,belt,sk2]),(c1,[tu,mid1])): lift(o,inn)
def overcape(src,name,L,Lmin,k,seed,nv,off):   # upper tier cut from the draped lower tier, so both layers hang the same way
    nu=src['nu'];c=gblur(co(src),src,3).reshape(src['nv'],nu,3);t0=bpy.data.objects.new('t',src.data);N=gblur(nor(src),src,8).reshape(src['nv'],nu,3);N/=np.linalg.norm(N,axis=2)[...,None]+1e-9
    al=np.concatenate([np.zeros((1,nu)),np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=2),0)],0);tt,si,sf=teeth(nu,k,seed);out=np.zeros((nv,nu,3));uv=np.zeros((nv,nu,2));lf=np.random.default_rng(seed).uniform(.004,.026,k)[si]*np.sin(np.pi*np.clip(sf,0,1))
    for i in range(nu):
        S=np.minimum((Lmin+(L-Lmin)*tt[i])*np.linspace(0,1,nv),al[-1,i]*.97);u=np.linspace(0,1,nv)
        p=np.stack([np.interp(S,al[:,i],c[:,i,q]) for q in range(3)],1);n_=np.stack([np.interp(S,al[:,i],N[:,i,q]) for q in range(3)],1)
        out[:,i]=p+n_*(off+lf[i]*u**1.5+.005*np.sin(i*.21+3*u))[:,None];uv[:,i]=np.stack([i*.0046+seed*.37+0*S,S],1)
    o=mk(name,out.reshape(-1,3),grid(nu,nv,src['closed']),'hemp',uv.reshape(-1,2));o['nu']=nu;o['nv']=nv;o['closed']=src['closed'];orient(o);return o
c2=overcape(c1,'cape1',.27,.11,7,67,20,.010);lift(c2,[c1],it=1);parts.append(c2)
# ---------- crossed straps over the cloak, tucked under the scarf and into the belt
_c,_f=join_np([tu,sash,mid1,c1,c2,belt,belt2]);sbv=BVHTree.FromPolygons([V(p) for p in _c],_f)
for fb,fn in((-1,'F'),(1,'B')):
    for sd in(1,-1):
        A_=np.array([sd*.120,1.395 if fb<0 else 1.41]);B_=np.array([-sd*.122,1.012]);nS=40;W_=.0205;d_=(B_-A_)/np.linalg.norm(B_-A_);nx=np.array([-d_[1],d_[0]]);Y=np.zeros((nS,5))
        for a in range(nS):
            for b in range(5):
                q=A_+(B_-A_)*a/(nS-1)+nx*W_*(b/2-1);h=sbv.ray_cast(V((q[0],fb*.6,q[1])),V((0,-fb,0)),.6);Y[a,b]=abs(h[0][1]) if h[0] is not None else .09
        y0=Y.max(1)
        for _ in range(5): y0=np.maximum(y0,(np.r_[y0[:1],y0[:-1]]+np.r_[y0[1:],y0[-1:]]+y0)/3)
        for _ in range(4): y0=(np.r_[y0[:1],y0[:-1]]+np.r_[y0[1:],y0[-1:]]+2*y0)/4
        prof=[(-1,-.004),(-1,.0045),(-.8,.0065),(0,.0072),(.8,.0065),(1,.0045),(1,-.004)];vs=[];uv=[]
        for a in range(nS):
            c_=A_+(B_-A_)*a/(nS-1)
            for (o_,t_) in prof: q=c_+nx*W_*o_*(1+.05*math.sin(a*.7+sd));vs.append((q[0],fb*(y0[a]+t_+(.0075 if sd>0 else 0)*math.exp(-((a/(nS-1)-.5)/.16)**2)),q[1]));uv.append((o_*.03,a*.01))
        st_=mk(f'strap{fn}{"P" if sd>0 else "N"}',vs,grid(len(prof),nS),'leather',uv);c_=co(st_);N_=nor(st_)
        if (N_[:,1]*fb).sum()<0: st_.data.flip_normals()
        parts.append(st_)
anat.hide_render=True
for o in parts: print('PART',o.name,len(o.data.vertices),sum(len(p.vertices)-2 for p in o.data.polygons))
print('TRIS',sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in parts))
bpy.ops.wm.save_as_mainfile(filepath=OUT)
