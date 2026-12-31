"""기억사수 얼굴 시험판(R4010): 게임 GLB 의 살·머리카락만 새것으로 바꿔 끼움. 뼈·옷·두건·동작 그대로"""
import sys,json,os,subprocess,io;sys.path[:0]=['/tmp/w/fc','/tmp/w/tex']
import numpy as np,cv2
from PIL import Image
from load import load
from shape import parts,G,ss
from soft import raster,bvh,cast,ao,tex
from scipy.ndimage import gaussian_filter as gf
K=json.loads(os.environ.get('K','{}'));W0=K.get('W',.0640);EY=K.get('EY',1.516);Z0=K.get('Z0',.089)
rng=np.random.default_rng(4010);unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def vnorm(V,F):
    g=np.unique(np.round(V*2e4).astype(int),axis=0,return_inverse=True)[1].ravel();n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros((g.max()+1,3))
    for k in range(3):np.add.at(N,g[F[:,k]],n)
    return unit(N)[g]
def smooth(V,F,X,it,mask=None):
    from scipy.sparse import coo_matrix,diags
    n=len(V);e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr();A=((A+A.T)>0).astype(float);D=diags(1/np.maximum(A.sum(1).A1 if hasattr(A.sum(1),'A1') else np.asarray(A.sum(1)).ravel(),1))
    for _ in range(it):X=.5*X+.5*(D@A@X)
    return X
RP=512   # rows the new paint takes in the shipped picture
m,P,J,Wt,UV,I=load();L=np.load('/tmp/w/fc/part.npy')
O=parts('/tmp/w/fc/p1.json',K.get('P',{}));SV,SF,_=O['Surface']
# ears stay under the hair: drop the triangles that nobody sees
c=SV[SF].mean(1);SF=SF[(c[:,1]>-1.80)&(c[:,1]<K.get('top',1.02))&(c[:,2]>K.get('back',-1.45))]
# ---- shading normals: a broad convex field, real form only at the nose, lips and lids (the guide's 'smooth field from a convex guide')
Ng=vnorm(SV,SF);Np=unit(smooth(SV,SF,Ng,K.get('its',140))*[K.get('nx',1.55),1,1]);x,y,z=SV.T;ax=abs(x)
real=np.clip(.95*np.exp(-(ax/.20)**4)*ss(-.86,-.78,y)*ss(.05,-.35,y)+.75*np.exp(-(ax/.36)**4)*np.exp(-((y+1.07)/.16)**4)+.8*np.exp(-((ax-.56)/.36)**4-((y-.02)/.22)**4)+K.get('nb',.30),0,1)
SN=unit(Np*(1-real[:,None])+Ng*real[:,None])
json.dump(dict(v=SV.round(5).tolist(),n=SN.round(4).tolist(),f=SF.tolist()),open('/tmp/w/fc/_s.json','w'))
print(subprocess.run(['node','/tmp/w/fc/simp.mjs','/tmp/w/fc/_s.json','/tmp/w/fc/_o.json',str(K.get('tris',4730)),'0.02'],capture_output=True,text=True).stdout.strip())
SF=np.array(json.load(open('/tmp/w/fc/_o.json'))).reshape(-1,3)
# ---- atlas: 1024 new rows. skin 1152 wide, then hair 512, then eyes 256
R=1024;PXW=R/3.2;fu=lambda V:np.sign(V[:,0])*(abs(V[:,0])+.5*np.maximum(0,-V[:,2]-.3)*ss(.55,1.,abs(V[:,0])))
def skinuv(V):return np.stack([(fu(V)+1.8)*PXW,(1.49-V[:,1])*PXW],1)
suv=skinuv(SV)
parts_=[]   # (V,F,N,uvpx,glow)
def put(V,F,N,uv,bone=None):   # bone: how far each point follows the soft fringe bone (hair) or the neck (skin tube)
    parts_.append((np.asarray(V,float),np.asarray(F),np.asarray(N,float),np.asarray(uv,float),bone))
# the cloth of the hood as points: hair keeps this far below it, or its ink shell breaks through the white as black dots
from scipy.spatial import cKDTree
hT=P[I[(L<2)]];hT=hT[hT[:,:,1].min(1)>1.42];q_=rng.random((6,2));q_=np.where(q_.sum(1,keepdims=True)>1,1-q_,q_);hP=np.concatenate([hT[:,0]*(1-a-b)+hT[:,1]*a+hT[:,2]*b for a,b in q_]+[hT[:,k] for k in range(3)]);hK=cKDTree((hP-[0,EY,Z0])/W0)
def under(V,gap):
    V=np.array(V,float)
    for _ in range(12):
        d=hK.query(V)[0];go=np.maximum(0,gap-d);V+=unit(np.array([0,.25,-.35])-V)*go[:,None]
    return V
g_=ss(.35,.65,SV[:,1])[:,None];SV=SV*(1-g_)+under(SV,.19)*g_;put(SV,SF,SN,suv)
# ---- eyes: ball and iris painted from the front
rims=O['rims']
def lidcurves(r):
    s=np.sign(r[:,0].mean());a=abs(r[:,0]);u=np.linspace(a.min()+1e-3,a.max()-1e-3,60);i0,i1=a.argmin(),a.argmax()
    lo,hi=min(i0,i1),max(i0,i1);A=r[lo:hi+1];B=np.r_[r[hi:],r[:lo+1]];f=lambda q:np.stack([np.interp(u,abs(q[np.argsort(abs(q[:,0])),0]),q[np.argsort(abs(q[:,0])),k]) for k in(1,2)],1);A,B=f(A),f(B)
    up,dn=(A,B) if A[30,0]>B[30,0] else (B,A);return s,u,up,dn
EU=1152+512;eyeuv=lambda V:np.stack([EU+128+(abs(V[:,0])-.55)*np.sign(V[:,0])*np.sign(V[:,0])*330,128-V[:,1]*330],1)
for e in('R','L'):
    for k in('Sclera','Iris'):
        V,F,_=O[f'{k}_{e}'];n=vnorm(V,F)
        json.dump(dict(v=V.round(5).tolist(),n=n.round(4).tolist(),f=F.tolist()),open('/tmp/w/fc/_s.json','w'));subprocess.run(['node','/tmp/w/fc/simp.mjs','/tmp/w/fc/_s.json','/tmp/w/fc/_o.json','130' if k=='Sclera' else '64','0.05'],capture_output=True)
        F=np.array(json.load(open('/tmp/w/fc/_o.json'))).reshape(-1,3);q=eyeuv(V);q[:,1]+=0 if k=='Iris' else 256
        nn=unit(np.array([0,.25,1.])+0*V);put(V,F,nn,q)      # flat light on the eye: it must read in every pose
# ---- upper lashes: one tapered band on the lid edge
for r in rims:
    s,u,up,dn=lidcurves(r);g=np.r_[0:60:4,59];t=((u-u[0])/(u[-1]-u[0]))[g];P0=np.stack([s*u,up[:,0],up[:,1]],1)[g];tail=K.get('tail',(.085,-.012))
    ex=np.linspace(0,1,4)[1:,None];P0=np.r_[P0,P0[-1]+ex*np.array([s*tail[0],tail[1],-.045])];tt=np.r_[t,1+ex[:,0]*.18]
    th=np.interp(tt,[0,.08,.3,.6,.9,1.0,1.18],[.006,.022,.044,.056,.060,.050,.002])*K.get('lash',1.);out=np.array([0,0,1.])
    d=unit(np.gradient(P0,axis=0));nrm=np.cross(d,out)*(-s);nrm=unit(nrm*np.sign(nrm[:,1:2]+1e-9));rows=[P0+out*.004-nrm*.010,P0+out*.030+nrm*th[:,None]*.45,P0+out*.012+nrm*th[:,None]];V=np.concatenate(rows);n=len(P0);F=[]
    for a in range(2):
        for i in range(n-1):q=[a*n+i,a*n+i+1,(a+1)*n+i+1,(a+1)*n+i];F+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
    F=np.array(F);F=F if s>0 else F[:,::-1];F=np.r_[F,F[:,::-1]];put(V,F,unit(np.array([0,.2,1.])+0*V),np.tile([EU+230.,500.],(len(V),1)))
# ---- neck: one tube from the collar up into the jaw
an=np.linspace(0,2*np.pi,25);NV=[];NU=[]
for i,(yy_,rx,rz,cz) in enumerate([(-2.55,.56,.60,-1.30),(-2.14,.57,.62,-1.27),(-1.88,.555,.62,-1.25),(-1.50,.57,.63,-1.20),(-1.00,.58,.55,-1.20),(-.35,.56,.50,-1.22)]):
    for a in an:NV.append((rx*np.sin(a),yy_,cz+rz*np.cos(a)));NU.append((1152+6*64+10+(a/(2*np.pi))*108,12+max(0,i-1)*150+(i>0)*20))
NV=np.array(NV);NF=[]
for i in range(5):
    for j in range(24):a=i*25+j;NF+=[(a,a+1,a+26),(a,a+26,a+25)]
NF=np.array(NF);put(NV,NF,unit(NV*[1,0,1]-[0,0,-1.0]),NU,('Neck',1-ss(-2.06,-1.55,NV[:,1])))
# ---- hair: solid locks, ridge in the middle, drawn from the crown to the tip
skz=lambda x,y:np.interp(y,[-1.5,-1.,-.6,-.2,.2,.6,1.0,1.4],[-.55,-.35,-.2,-.12,-.03,.02,-.05,-.35])-.42*abs(x)**2.2
hv=[];lk=0
def lock(ctrl,w,th=.09,strip=0,rings=9,twist=0.,pt=.75,soft=.6):
    global lk
    C=np.array(ctrl,float);from scipy.interpolate import CubicSpline as CS;k=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];k/=k[-1];cs=CS(k,C);t=np.linspace(0,1,rings);Q=cs(t);T=unit(cs(t,1));cen=np.array([0,.35,-.95]);out=unit(Q-cen);S=unit(np.cross(T,out));out=unit(np.cross(S,T))
    a=twist*t[:,None];S,out=S*np.cos(a)+out*np.sin(a),out*np.cos(a)-S*np.sin(a)
    wd=w*np.interp(t,[0,.18,.45,.75,1],[.55,.95,1.,.72,0])**1;hh=th*np.interp(t,[0,.3,.8,1],[.8,1,.6,0]);V=[];U=[];n=5
    sec=[(-1,-.15),(-.40,.78),(.36,.94),(1,-.15),(0,-.55)]
    for i in range(rings):
        for (a_,b_) in sec:V.append(Q[i]+S[i]*a_*wd[i]+out[i]*b_*hh[i]);U.append((1152+strip*64+32+a_*29*(1 if b_>-.5 else .9),8+t[i]*1008))
    V=under(V,K.get('gap',.25));F=[]
    for i in range(rings-1):
        for j in range(n):a_,b_=i*n+j,i*n+(j+1)%n;F+=[(a_,b_,b_+n),(a_,b_+n,a_+n)]
    F=np.array(F);ctr=V[F].mean(1);nn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    if (nn*(ctr-Q[np.minimum(F[:,0]//n,rings-1)])).sum()<0:F=F[:,::-1]
    N=vnorm(V,F);N=unit(N+.55*unit(V-cen));put(V,F,N,U,('Hair_F',soft*np.repeat(t,n)**1.6));hv.append((V,F));lk+=1
def bang(tx,ty,w,lift=0.,strip=0,root=None,bow=0.,th=.08,dz=.10,rings=9):
    rx=root if root is not None else tx*.50+.16;P3=(tx,ty,skz(tx,ty)+dz*.85+lift);mx=(rx*.45+tx*.55)+bow
    lock([(rx*.95,1.32,-.46),(rx*.85+tx*.15+bow*.4,1.11,.01+lift+(.07 if th<.05 else 0)-.30*abs(rx)**2),(mx,(1.05+ty)/2+.12,skz(mx,.55)+.185+lift),P3],w,th,strip,rings)
B=json.load(open(K.get('hair','/tmp/w/fc/hair.json')))
for b in B['bangs']:bang(**b)
for b in B['sides']:
    for s in(-1,1):
        q=np.array(b['c'],float);q[:,0]*=s;j=np.array(b.get('j',[0,0,0]))*(s<0);q[-1]+=j;lock(q,b['w'],b.get('th',.09),b.get('strip',0),soft=.35)
print('locks',lk)
# ---- the picture
H=2048+R;im=np.zeros((H,2048,3),np.float32);old=np.asarray(Image.open('/tmp/w/fc/g/gunner-map.webp').convert('RGB'),np.float32)/255;im[:2048]=old
em=np.zeros_like(im);om=np.zeros_like(im);rs=lambda k:cv2.resize(np.asarray(Image.open(f'/tmp/w/fc/g/gunner-{k}.webp').convert('RGB'),np.float32)/255,(2048,2048),interpolation=cv2.INTER_CUBIC);em[:2048]=rs('emi');om[:2048]=rs('orm');om[2048:]=(1,.75,0)
exec(open('/tmp/w/fc/paint.py').read())
# ---- pack: the skin keeps only the rows between brow line and collar, the rest is halved
SKT=165;st=im[2048:].copy();pk=lambda a:np.concatenate([cv2.resize(a[SKT:,:1152],(1152,RP),interpolation=cv2.INTER_AREA),cv2.resize(a[:,1152:],(2048-1152,RP),interpolation=cv2.INTER_AREA)],1)
im,em,om=[np.concatenate([a[:2048],pk(a[2048:])]) for a in(im,em,om)];H=2048+RP
def row(uv):
    q=np.asarray(uv,float).copy();sk_=uv[:,0]<1152;q[sk_,1]=np.clip((uv[sk_,1]-SKT)*RP/(R-SKT),1,RP-1);q[~sk_,1]=uv[~sk_,1]*RP/R;return q
# ---- every piece is a closed body: weld what falls on one point, drop flat faces, cap each open rim from inside
def close(V,f,N,uv,bn):
    q=np.round((V*W0+[0,EY,Z0])/m['scale']).astype(int);w=np.unique(q,axis=0,return_inverse=True)[1].ravel();g=w[f];f=f[(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2])];g=w[f]
    e=np.r_[g[:,[0,1]],g[:,[1,2]],g[:,[2,0]]];ev=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]];k=np.sort(e,1);_,iv,ct=np.unique(k,axis=0,return_inverse=True,return_counts=True);op=ct[iv.ravel()]==1;e,ev=e[op],ev[op]
    if not len(e):return V,f,N,uv,bn
    par={}
    def fd(a):
        while par.setdefault(a,a)!=a:a=par[a]
        return a
    for a,b in e:par[fd(a)]=fd(b)
    grp={}
    for (a,b),(i,j) in zip(e,ev):grp.setdefault(fd(a),[]).append((i,j))
    V,N,uv=list(V),list(N),list(uv);bw=None if bn is None else list(bn[1]);add=[]
    for L_ in grp.values():
        P_=np.array([V[i] for i,_ in L_]);c=P_.mean(0);face_=len(N)>800 and bn is None                       # the skin: eye holes and the cut at the back
        if face_:big=len(L_)>90 and P_[:,2].min()<-.9;u_=np.array([1152+5*64+32,300.]) if big else np.array([EU+230.,500.]);c=c+([0,0,-.05] if big else [0,0,-1.10])
        elif bn is None:u_=np.array([EU+230.,500.]);c=c+[0,0,-.10]                                     # behind the eye
        else:u_=np.array(uv[L_[0][0]])
        n0=unit(c-np.array([0,0,-.9])) if face_ else unit(np.array([0,.2,1.]));base={}
        def nv(i,p):
            V.append(p);N.append(n0);uv.append(u_)
            if bw is not None:bw.append(bw[i])
            return len(V)-1
        ce=nv(L_[0][0],c)
        for i,j in L_:
            for x_ in(i,j):
                if x_ not in base:base[x_]=nv(x_,V[x_])
            add.append((base[j],base[i],ce))
    return np.array(V),np.r_[f,np.array(add)],np.array(N),np.array(uv),(None if bn is None else (bn[0],np.array(bw)))
parts_=[close(*q) for q in parts_]
# ---- put together
keep=(L!=3)&(L!=2);neck=(L==2)&keep;F=I[keep];used=np.unique(F);re=-np.ones(len(P),int);re[used]=np.arange(len(used));raw=np.fromfile('/tmp/w/fc/g/gunner.vtx',np.uint8).reshape(-1,24)[used].copy()
sc=2048/H;uvo=UV[used]*[1,sc];raw[:,12:16]=np.round(uvo*65535).astype('<u2').view(np.uint8).reshape(-1,4);F=[re[F]];rows=[raw];n=len(used);hd=m['joints'].index('Head')
for V,f,N,uv,bn in parts_:
    u=np.unique(f);q=-np.ones(len(V),int);q[u]=np.arange(len(u));V,N,uv=V[u],N[u],uv[u];bn=bn and (m['joints'].index(bn[0]),np.round(np.clip(bn[1][u],0,1)*255).astype(np.uint8));f=q[f];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    p=V*W0+[0,EY,Z0];r=np.zeros((len(V),24),np.uint8);r[:,0:6]=np.round(p/m['scale']).astype('<i2').view(np.uint8).reshape(-1,6);r[:,8:11]=np.round(unit(N)*127).astype(np.int8).view(np.uint8)
    uv=row(uv);t=np.stack([uv[:,0]/2048,(uv[:,1]+2048)/H],1);r[:,12:16]=np.round(np.clip(t,0,1)*65535).astype('<u2').view(np.uint8).reshape(-1,4);r[:,16]=hd;r[:,20]=255
    if bn:r[:,17]=np.where(bn[1]>0,bn[0],0);r[:,21]=bn[1];r[:,20]=255-bn[1]
    rows.append(r);F.append(f+n);n+=len(V)
r=np.concatenate(rows);F=np.concatenate(F);od='/tmp/w/fc/o/';os.makedirs(od,exist_ok=True);r.tofile(od+'gunner.vtx');F.astype('<u4').tofile(od+'gunner.idx');json.dump(dict(m,verts=len(r)),open(od+'gunner.json','w'))
def wp(a,k,sz,q):
    a=cv2.resize(a,(a.shape[1]//sz,a.shape[0]//sz),interpolation=cv2.INTER_AREA) if sz>1 else a;b=io.BytesIO();Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(b,'WEBP',quality=q,method=4);open(od+f'gunner-{k}.webp','wb').write(b.getvalue())
wp(im,'map',1,90);wp(em,'emi',2,86);wp(om,'orm',2,86);print('verts',len(r),'tris',len(F),'new',sum(len(q[1]) for q in parts_))
print(subprocess.run(['node','/tmp/wt-gc/r96/tools/r1600/refit/reglb.mjs','gunner','/tmp/w/fc/gl/out/gunner-3d.glb' if not os.path.exists('/tmp/w/fc/base.glb') else '/tmp/w/fc/base.glb',K.get('out','/tmp/w/fc/new.glb')],env=dict(os.environ,OUT=od),capture_output=True,text=True))
