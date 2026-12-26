# unwrap and paint the half rifle. python3 gunner_rifle_paint.py [size]
from gunner_rifle import *
import xatlas,cv2,sys;sys.path.insert(0,"/tmp/w/rig")
from soft import *
from PIL import Image
from scipy.spatial import cKDTree
from export import smooth
S=int(sys.argv[1]) if len(sys.argv)>1 else 1024;V,F=H,HF;nf=len(F)
CN=smooth(V,F,50);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);A=np.linalg.norm(fn,axis=1);fn/=A[:,None]
# the smoothing must run on across the middle plane: there the normal has no side component
q=np.abs(V[F][...,2])<1e-7;c=V[F].mean(1);cn=CN.copy();k=q&(np.abs(CN[...,2])<.999);flat=np.repeat((np.abs(fn[:,2])>.9)[:,None],3,1);k&=~flat;cn[k,2]=0;cn/=np.linalg.norm(cn,axis=2,keepdims=True)+1e-12;CN=cn
DEN=np.array([.95,1.,1.05,1.05,1.15,1.1,1.3,.8])[HK]
# faces that nobody sees (inside the body, behind plates) get few texels: how open is each face
full=np.r_[V[F],V[F][:,::-1]*[1,1,-1]];bvh(full);rng=np.random.default_rng(0);op=np.zeros(nf);D=rng.normal(size=(128,3));D/=np.linalg.norm(D,axis=1)[:,None]
# ask at the corners and along the edges too: a big face whose middle is covered may still show a sliver
BA=[(1/3,1/3,1/3)]+[tuple(np.roll(w,k)) for w in((.94,.03,.03),(.485,.485,.03),(.72,.25,.03),(.72,.03,.25)) for k in range(3)];SP=np.stack([(V[F]*np.array(w)[None,:,None]).sum(1)+fn*2e-4 for w in BA],1)
for d in D:
    j=np.flatnonzero((fn@d>.03)&(op<40));o=SP[j].reshape(-1,3);t,_=cast(o,np.repeat(d[None],len(o),0));op[j]+=(t.reshape(-1,len(BA))>9).sum(1)
hid=op<1;print('hidden faces',hid.sum(),'of',nf)
F,HK,HC,CN,DEN,fn,c,op=(a[~hid] for a in(F,HK,HC,CN,DEN,fn,c,op));nf=len(F)
atlas=xatlas.Atlas();co=xatlas.ChartOptions();co.max_cost=8;co.normal_deviation_weight=1;co.roundness_weight=.02;co.straightness_weight=2;co.normal_seam_weight=0;co.max_iterations=3;po=xatlas.PackOptions();po.padding=3;po.resolution=S;po.bilinear=True;po.bruteForce=True;maps=[]
for k in np.unique(np.round(DEN*100)):
    f=np.flatnonzero(np.round(DEN*100)==k);q,ix=np.unique(F[f],return_inverse=True);atlas.add_mesh((V[q]*k/100).astype(np.float32),ix.reshape(-1,3).astype(np.uint32));maps.append(f)
atlas.generate(co,po);UV=np.zeros((nf,3,2))
for i,f in enumerate(maps):_,ix,uv=atlas[i];UV[f]=uv[ix]
if UV.max()>1.5:UV/=[atlas.width,atlas.height]
UV*=np.array([atlas.width,atlas.height])/max(atlas.width,atlas.height)      # the binding scales each axis on its own: put the aspect back
print('charts',atlas.chart_count,'util',round(atlas.utilization,3),atlas.width,atlas.height)
I,B,_=raster(np.concatenate([UV*S,np.zeros((nf,3,1))],2),S,S,2.5);m=I>=0;f=I[m];b=B[m][...,None];Pt=(V[F[f]]*b).sum(1);Nt=(CN[f]*b).sum(1);Nt/=np.linalg.norm(Nt,axis=1)[:,None]+1e-9;mat=HK[f];comp=HC[f];x,y,z=Pt.T/SC;nx,ny,nz=Nt.T;n=len(Pt)      # x,y,z in the old model's metres
o=ao(Pt+fn[f]*2e-4,Nt,96,[.012,.05,.22]);np.savez('/tmp/w/tex/gunner-rifle-bake.npz',m=m,P=Pt,N=Nt,mat=mat,o=o)
# convex edges: where two faces of one shell meet with an outward bend
w=np.unique(np.round(V*1e6).astype(int),axis=0,return_inverse=True)[1].reshape(-1);G=w[F];E={}
for i,g in enumerate(G):
    for a,b_ in((0,1),(1,2),(2,0)):E.setdefault((min(g[a],g[b_]),max(g[a],g[b_])),[]).append(i)
wp=np.zeros((w.max()+1,3));wp[w]=V;Pc=[];Kc=[]
for (a,b_),fs in E.items():
    if len(fs)!=2 or HC[fs[0]]!=HC[fs[1]]:continue
    i,j=fs;ang=np.degrees(np.arccos(np.clip(fn[i]@fn[j],-1,1)))
    if ang<16 or (c[j]-c[i])@fn[i]>1e-7:continue
    L=np.linalg.norm(wp[a]-wp[b_]);t=np.linspace(0,1,max(2,int(L/.0012)))[:,None];p=wp[a]*(1-t)+wp[b_]*t;Pc.append(p);Kc.append(np.full(len(p),HC[i]))
Pc,Kc=np.concatenate(Pc),np.concatenate(Kc);de=np.full(n,.05)
for k in np.unique(comp):
    q=comp==k;s=Kc==k
    if s.any():de[q]=cKDTree(Pc[s]).query(Pt[q])[0]
def noise(f,seed,st=(1,1,1)):
    from paintlib import noise3
    return noise3((Pt*np.array(st)).astype(np.float32),f,seed)
C_=lambda *a:np.array(a,np.float32);mix=lambda a,b,k:a+(b-a)*np.clip(k,0,1)[:,None];ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
#            shade            middle            lit              edge
RAMP=dict(black=(C_(.030,.036,.050),C_(.082,.095,.118),C_(.185,.212,.250),C_(.50,.58,.66)),graph=(C_(.080,.098,.122),C_(.205,.240,.280),C_(.40,.455,.515),C_(.78,.86,.92)),carbon=(C_(.026,.030,.040),C_(.066,.074,.090),C_(.150,.168,.198),C_(.36,.41,.47)),
 deep=(C_(.026,.048,.098),C_(.072,.132,.240),C_(.180,.290,.455),C_(.56,.71,.87)),pearl=(C_(.335,.345,.395),C_(.620,.632,.668),C_(.850,.858,.872),C_(.985,.985,.985)),teal=(C_(.0,.18,.24),C_(.02,.50,.60),C_(.20,.86,.93),C_(.80,1.,1.)),glass=(C_(.0,.20,.27),C_(.03,.56,.68),C_(.25,.90,.97),C_(.85,1.,1.)),core=(C_(.02,.16,.62),C_(.08,.52,.96),C_(.50,.92,1.),C_(1.,1.,1.)))
n6_=lambda:noise(26,12)
# light of the painting: from above and a little from the front, broad bounce from below
up=nx*.62+np.abs(nz)*.52+ny*.12;tone=.50+.36*up;a1,a2,a3=o.T;occ=.45*a1+.35*a2+.20*a3
n1=noise(9,1);n2=noise(38,2,(1,.25,1));n3=noise(150,3);n4=noise(70,4)
col=np.zeros((n,3),np.float32);emi=np.zeros((n,3),np.float32);rough=np.full(n,.45,np.float32);metal=np.zeros(n,np.float32)
def ramp(name,t):r=RAMP[name];t=np.clip(t,0,1);return np.where((t<.5)[:,None],r[0]+(r[1]-r[0])*(t*2)[:,None],r[1]+(r[2]-r[1])*(t*2-1)[:,None])
side=np.abs(nz)>.86
for name,i in MAT.items():
    k=mat==i
    if not k.any() or name in('teal','glass','core'):continue
    t=tone+.060*n1+.050*n2+.018*n3
    # each plate runs from light at its upper front edge to dark at its lower back edge
    for q in np.unique(comp[k]):
        s=comp==q;lo,hi=x[s].min(),x[s].max();l0,l1=y[s].min(),y[s].max();t=np.where(s,t+.26*((x-lo)/(hi-lo+1e-6)-.5)*(hi-lo>.03)+.10*((y-l0)/(l1-l0+1e-6)-.5),t)
    t=t-.46*(1-ss(.10,.85,occ));c_=ramp(name,t);col[k]=c_[k]
    # ground edges: a clear light line, broken where the paint has rubbed
    wear=np.clip(.80+.45*n6_(),.45,1);e=np.exp(-(de/.00125)**2)*(.50+.50*np.clip(up+.45,0,1))*wear;e2=np.exp(-(de/.0048)**2)*.10;col[k]=(col+(RAMP[name][3]-col)*np.clip(e*(.72 if name!='pearl' else .70)+e2*np.clip(up+.3,0,1),0,1)[:,None])[k]
    rough[k]=dict(black=.46,graph=.38,carbon=.78,deep=.34,pearl=.30)[name];metal[k]=dict(black=.55,graph=.85,carbon=0,deep=.80,pearl=.05)[name]
n7=noise(60,13,(.12,1,1));solid=np.isin(mat,[MAT[q] for q in('black','graph','deep','pearl')])
soot=((1-ss(.18,.80,occ))*.55+ss(.18,.60,n7)*(1-ss(.35,.95,occ))*.22)*solid;col=col*(1-soot[:,None]*np.array([.62,.60,.54]))
def on(name,box=None,sd=True):
    k=(mat==MAT[name])
    if sd:k&=side
    if box:k&=(x>box[0])&(x<box[1])&(y>box[2])&(y<box[3])
    return k
def dk(k,v,a):col[k]*=(1-a*v[k])[:,None]
def lt(k,v,a,c_):col[k]=(col+(c_-col)*np.clip(v*a,0,1)[:,None])[k]
# seams that follow the outline of the big plates
for name,d0,cl in(('pearl',.0080,C_(1,1,1)),('deep',.0072,C_(.45,.62,.85)),('graph',.0072,C_(.62,.70,.77))):
    k=on(name);dk(k,np.exp(-((de-d0)/.00062)**2),.62 if name=='pearl' else .66);lt(k,np.exp(-((de-d0-.0013)/.0006)**2),.42,cl)
np.savez('/tmp/w/tex/gunner-rifle-uv.npz',V=V,F=F,UV=UV,CN=CN,K=HK,C=HC)
exec(open('/tmp/w/h/gunner_rifle_detail.py').read())
from scipy.ndimage import distance_transform_edt
def out(a,fill=True):
    im=np.zeros((S,S,3),np.float32);im[m]=np.clip(a,0,1);ix=distance_transform_edt(~m,return_distances=False,return_indices=True);return im[ix[0],ix[1]] if fill else im
def save(im,sz,p,q):Image.fromarray((np.clip(cv2.resize(im,(sz,sz),interpolation=cv2.INTER_AREA) if sz!=S else im,0,1)*255+.5).astype(np.uint8)).save(p,quality=q,method=6)
save(out(col),S,'/tmp/w/tex/gunner-rifle-map.webp',90);save(out(emi),S//2,'/tmp/w/tex/gunner-rifle-emi.webp',88);save(out(np.stack([np.ones(n),rough,metal],1)),S//3,'/tmp/w/tex/gunner-rifle-orm.webp',86)
# both halves again
nv=len(V);V2=np.r_[V,V*[1,1,-1]];F2=np.r_[F,F[:,::-1]+nv];CN2=np.r_[CN,(CN*[1,1,-1])[:,::-1]];UV2=np.r_[UV,UV[:,::-1]];np.savez('/tmp/w/tex/gunner-rifle.npz',V=V2,F=F2,CN=CN2,UV=UV2,K=np.r_[HK,HK]);print('rifle',len(F2),'faces',[os.path.getsize('/tmp/w/tex/gunner-rifle-'+k+'.webp') for k in('map','emi','orm')])
