"""R1590 보스 공방 — 뼈대·조각(깃털·비늘·천)·원기둥 몸·그늘 굽기·GLB 쓰기. numpy + Blender(bpy, 그늘 광선)."""
import numpy as np, json, struct, io, math
from PIL import Image
def nz(v,ax=-1):v=np.asarray(v,float);return v/(np.linalg.norm(v,axis=ax,keepdims=True)+1e-12)
def smooth(x):x=np.clip(x,0,1);return x*x*(3-2*x)
def cat(P,t):
    P=np.asarray(P,float);n=len(P);t=np.asarray(t,float);i=np.clip(np.floor(t).astype(int),0,n-2);f=(t-i).reshape(-1,*([1]*(P.ndim-1)))
    g=lambda j:P[np.clip(j,0,n-1)];a,b,c,d=g(i-1),g(i),g(i+1),g(i+2);k=(i==0).reshape(f.shape);a=np.where(k,2*b-c,a);k=(i==n-2).reshape(f.shape);d=np.where(k,2*c-b,d)
    return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-3*c+d-a)*f**3)
def rot(ax,a):
    ax=nz(ax);c,s=math.cos(a),math.sin(a);x,y,z=ax;C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
class Rig:
    """뼈: 이름 → 머리 자리·꼬리 자리·부모. 쉬는 자세의 뼈 방향은 모두 세계축(회전 0)이라 동작 계산이 단순하다."""
    def __init__(s):s.J={};s.T={};s.P={};s.order=[]
    def add(s,n,head,tail,par=None):
        assert n not in s.J,n;s.J[n]=np.array(head,float);s.T[n]=np.array(tail,float);s.P[n]=par;s.order.append(n);return n
    def idx(s):return {n:i for i,n in enumerate(s.order)}
class Mesh:
    """꼭짓점 묶음: 자리·법선·uv·색(r 그늘 g 윤기 b 흔들림 몫 a 밝기)·무게"""
    def __init__(s):s.P=[];s.N=[];s.UV=[];s.TI=[];s.W=[];s.F=[];s.n=0;s.tag=[]
    def add(s,P,F,UV,W,N=None,tint=(1,1,1),gloss=0.,tag=''):
        P=np.asarray(P,float);F=np.asarray(F,int);UV=np.asarray(UV,float);k=len(P)
        if N is None:N=normals(P,F)
        ti=np.zeros((k,4));ti[:,:3]=np.asarray(tint) if np.ndim(tint)<2 else tint;ti[:,3]=gloss
        if isinstance(W,dict):W=[W]*k
        assert len(W)==k,(tag,len(W),k)
        s.P.append(P);s.N.append(N);s.UV.append(UV);s.TI.append(ti);s.W+=list(W);s.F.append(F+s.n);s.tag.append((tag,s.n,s.n+k));s.n+=k
    def arrays(s):return np.vstack(s.P),np.vstack(s.N),np.vstack(s.UV),np.vstack(s.TI),s.W,np.vstack(s.F)
def normals(P,F):
    a,b,c=P[F[:,0]],P[F[:,1]],P[F[:,2]];f=np.cross(b-a,c-a);N=np.zeros_like(P)
    for i in range(3):np.add.at(N,F[:,i],f)
    return nz(N)
def quads(nr,nc,wrap=False,flip=False):
    F=[]
    for r in range(nr-1):
        for c in range(nc if wrap else nc-1):
            a=r*nc+c;b=r*nc+(c+1)%nc;d=a+nc;e=b+nc
            F+= [(a,d,b),(b,d,e)] if not flip else [(a,b,d),(b,e,d)]
    return np.array(F,int)
class Atlas:
    """조각 그림들을 한 장에 모은다. 조각마다 줄별 좌우 끝(불투명 범위)도 재 둔다."""
    def __init__(s,W=2048,H=1024,pad=4):s.W=W;s.H=H;s.pad=pad;s.im=np.zeros((H,W,4),np.uint8);s.box={};s.edge={};s.items=[]
    def put(s,name,c,m,lo=200):s.items.append((name,np.clip(c,0,255).astype(np.uint8),np.clip(m*255,0,255).astype(np.uint8),lo))   # lo: 이보다 옅은 곳은 가장자리 색으로 채운다(불꽃처럼 스며드는 그림은 낮게)
    def pack(s):
        from scipy.ndimage import distance_transform_edt as edt
        x=y=sh=0;p=s.pad
        for n,c,a,lo in sorted(s.items,key=lambda i:-i[1].shape[0]):
            h,w=a.shape
            if x+w+2*p>s.W:x=0;y+=sh;sh=0
            assert y+h+2*p<=s.H,(n,y,h)
            if (a<lo).any() and (a>=lo).any():  # 비치는 곳에 가장자리 색을 번지게
                i=edt(a<lo,return_distances=False,return_indices=True);c=c[i[0],i[1]]
            t=np.pad(np.dstack([c,a]),((p,p),(p,p),(0,0)),mode='edge')
            if (a<250).any():t[:p,:,3]=0 if False else t[:p,:,3];t[-p:,:,3]=0;
            s.im[y:y+h+2*p,x:x+w+2*p]=t;s.box[n]=(x+p,y+p,w,h);x+=w+2*p;sh=max(sh,h+2*p)
            on=a>100;L=np.where(on.any(1),on.argmax(1),w//2)/w;R=np.where(on.any(1),w-on[:,::-1].argmax(1),w//2)/w;s.edge[n]=(L,R)
        s.used=y+sh;return s
    def uv(s,n,u,v):
        x,y,w,h=s.box[n];return np.stack([(x+np.asarray(u)*w)/s.W,(y+np.asarray(v)*h)/s.H],-1)
    def span(s,n,v0,v1):
        """v0~v1 구간에서 가장 넓은 좌우 끝"""
        L,R=s.edge[n];h=len(L);a=max(0,int(v0*h)-1);b=min(h,int(math.ceil(v1*h))+1);return L[a:b].min(),R[a:b].max()
def card(M,at,tex,C,X,Nn,width,W,nc=3,bulge=.12,v0=0.,v1=1.,tint=(1,1,1),gloss=0.,soft=None,flip=False,tag='',fit=True,ucrop=(0,1),asp=True):
    """얇은 조각 한 장. C 가운데 줄[k,3], X 너비 방향[k,3], Nn 바깥면 방향[k,3], width 전체 폭(그림 폭 기준) 줄마다"""
    k=len(C);C=np.asarray(C,float);X=nz(X);Nn=nz(Nn);width=np.broadcast_to(np.asarray(width,float),(k,))
    if asp and v0==0. and v1==1.:   # 짧은 조각에 긴 그림을 욱여넣어 붓질이 옆으로 눌리지 않게: 끝(해진 자락)을 살리고 뿌리 쪽을 덜 쓴다
        w0,h0=at.box[tex][2:];need=np.linalg.norm(np.diff(C,axis=0),axis=1).sum()/(width.mean()*h0/w0);v0=max(0.,1-max(need*1.12,.18)) if need<.85 else 0.
    v=np.linspace(v0,v1,k);P=[];U=[];V=[]
    for r in range(k):
        if fit:l,q=at.span(tex,v[max(r-1,0)] if r else v[0],v[min(r+1,k-1)]);l=max(ucrop[0],l-.02);q=min(ucrop[1],q+.02)
        else:l,q=ucrop
        us=np.linspace(l,q,nc)
        for u in us:
            e=u*2-1;P.append(C[r]+X[r]*(e*.5*width[r])-Nn[r]*(bulge*width[r]*e*e));U.append(1-u if flip else u);V.append(v[r])
    P=np.array(P);F=quads(k,nc);N=normals(P,F)
    if (N*np.repeat(Nn,nc,0)).sum()<0:F=F[:,[0,2,1]];N=-N
    if soft is not None:N=nz(N*(1-soft[1])+np.repeat(np.broadcast_to(soft[0],(k,3)),nc,0)*soft[1])
    if not isinstance(W,dict):W=[w for w in W for _ in range(nc)]
    M.add(P,F,at.uv(tex,np.array(U),np.array(V)),W,N,tint,gloss,tag)
def loft(M,at,tex,rings,W,nu=16,nv=None,tint=(1,1,1),gloss=0.,mirror='sin',vr=(0,1),ur=(0,1),arc=None,caps=(0,0),disp=None,flip=False,tag='',th0=0.):
    """rings: [(중심, 반폭a, 반폭b, 가로축, 앞축)] 위→아래. th 0 = 앞축 방향. 그림은 앞 절반에 펴고 뒤는 거울."""
    n=len(rings);nv=nv or (n-1)*2+1;t=np.linspace(0,n-1,nv);C=cat([r[0] for r in rings],t);R=np.maximum(cat([[r[1],r[2]] for r in rings],t),.0015);AX=nz(cat([r[3] for r in rings],t));AY=nz(cat([r[4] for r in rings],t))
    lo,hi=arc or (-np.pi,np.pi);nc=nu+1;th=np.linspace(lo,hi,nc);P=[];uv=[];Wt=[]
    for r in range(nv):
        v=r/(nv-1);k=1. if disp is None else disp(th,v)
        p=C[r]+np.outer(np.sin(th)*R[r,0]*k,AX[r])+np.outer(np.cos(th)*R[r,1]*k,AY[r]);P.append(p)
        a=(th+th0+np.pi)%(2*np.pi)-np.pi
        if mirror=='sin':u=(np.sin(a)*.94+1)/2
        elif mirror=='fold':u=1-np.abs(a)/np.pi       # 앞 1 → 뒤 0
        elif mirror=='ang':u=.5+.5*(.30*np.sin(a)+.70*np.arcsin(np.clip(np.sin(a),-1,1))/(np.pi/2))   # 옆면에서 그림이 옆으로 번지지 않게 각도로 고르게 편다
        elif mirror=='tri':u=np.abs(((a/np.pi*1.0+1)%2)-1)
        else:u=(th-lo)/(hi-lo)
        uv.append(at.uv(tex,ur[0]+(ur[1]-ur[0])*u,np.full(nc,vr[0]+(vr[1]-vr[0])*v)));w=W(v) if callable(W) else W
        Wt+=[w]*nc if isinstance(w,dict) else w
    P=np.vstack(P);uv=np.vstack(uv);F=quads(nv,nc);N=normals(P,F)
    # 이음매 법선 맞추기
    if arc is None:
        for r in range(nv):i,j=r*nc,r*nc+nc-1;m=nz(N[i]+N[j]);N[i]=N[j]=m
    out=P-np.repeat(C,nc,0);
    if (N*out).sum()<0:F=F[:,[0,2,1]];N=-N
    if flip:F=F[:,[0,2,1]];N=-N
    M.add(P,F,uv,Wt,N,tint,gloss,tag)
    for e,on in enumerate(caps):
        if on:
            r=0 if e==0 else nv-1;ax=nz(C[0]-C[1]) if e==0 else nz(C[-1]-C[-2]);ctr=C[r]+ax*on;q=np.vstack([P[r*nc:r*nc+nc],ctr]);f=[(nc,c,c+1) for c in range(nc-1)];f=np.array(f);nn=normals(q,f)
            if nn[nc]@ax<0:f=f[:,[0,2,1]];nn=-nn
            U=np.vstack([uv[r*nc:r*nc+nc],at.uv(tex,(ur[0]+ur[1])/2,vr[0] if e==0 else vr[1])]);ww=Wt[r*nc:r*nc+nc]+[Wt[r*nc]];M.add(q,f,U,ww,nz(nn+ax*.5),tint,gloss,tag+'cap')
def shade_bake(P,N,F,rays=56,far=.55,seed=3,up=np.array([-.25,.9,.35])):
    """꼭짓점마다 하늘이 얼마나 보이는지(위쪽 빛에 더 무게). Blender BVH 광선."""
    import bpy;from mathutils.bvhtree import BVHTree;from mathutils import Vector
    B=BVHTree.FromPolygons([tuple(p) for p in P],[tuple(int(i) for i in f) for f in F]);rs=np.random.RandomState(seed);D=nz(rs.normal(size=(rays*2,3)));up=nz(up);w=np.clip(D@up,-.2,1)*.6+.5;out=np.ones(len(P))
    for i in range(len(P)):
        n=N[i];g=(D@n);sel=np.where(g>.08)[0];a=b=0.;o=Vector(P[i]+n*.006)
        for j in sel:
            ww=w[j]*g[j];b+=ww;h=B.ray_cast(o,Vector(D[j]),far)
            if h[0] is None:a+=ww
            else:a+=ww*min(1,(h[3]/far))**.8*.85
        out[i]=a/(b+1e-9)
    return out
def weights4(W,ix):
    k=len(W);j=np.zeros((k,4),np.uint8);w=np.zeros((k,4),np.float32)
    for i,q in enumerate(W):
        q=sorted(q.items(),key=lambda t:-t[1])[:4];s=sum(v for _,v in q)
        for c,(b,v) in enumerate(q):j[i,c]=ix[b];w[i,c]=v/s
    return j,w
def glb(path,rig,M,png,clips=None,extra=None):
    """clips: {이름:(시간[], {뼈:(T|None[k,3], Q[k,4] xyzw)})}"""
    P,N,UV,TI,W,F=M.arrays();ix=rig.idx();assert len(ix)<256;j,w=weights4(W,ix);bv=[];acc=[];blob=bytearray()
    def buf(b,t=None):
        while len(blob)%4:blob.append(0)
        o=len(blob);blob.extend(b);v={'buffer':0,'byteOffset':o,'byteLength':len(b)}
        if t:v['target']=t
        bv.append(v);return len(bv)-1
    def ac(a,ct,ty,t=None,mm=False,norm=False):
        d={'bufferView':buf(a.tobytes(),t),'componentType':ct,'count':len(a),'type':ty}
        if mm:d['min']=np.atleast_1d(a.min(0)).tolist();d['max']=np.atleast_1d(a.max(0)).tolist()
        if norm:d['normalized']=True
        acc.append(d);return len(acc)-1
    at={'POSITION':ac(P.astype(np.float32),5126,'VEC3',34962,True),'NORMAL':ac(N.astype(np.float32),5126,'VEC3',34962),'TEXCOORD_0':ac(UV.astype(np.float32),5126,'VEC2',34962),
        'COLOR_0':ac(np.clip(TI*255,0,255).round().astype(np.uint8),5121,'VEC4',34962,norm=True),'JOINTS_0':ac(j,5121,'VEC4',34962),'WEIGHTS_0':ac(w.astype(np.float32),5126,'VEC4',34962)}
    if getattr(M,'SET',None) is not None:   # 보는 쪽마다 바꿔 끼우는 조각: 조각 묶음 번호/32
        at['TEXCOORD_1']=ac(np.stack([M.SET/32.,getattr(M,'GLOW',np.zeros(len(P)))],1).astype(np.float32),5126,'VEC2',34962)
    idx=ac(F.astype(np.uint32 if len(P)>65535 else np.uint16).ravel(),5125 if len(P)>65535 else 5123,'SCALAR',34963)
    nodes=[];kids={n:[] for n in rig.order}
    for n in rig.order:
        if rig.P[n]:kids[rig.P[n]].append(ix[n])
    for n in rig.order:
        p=rig.J[n]-(rig.J[rig.P[n]] if rig.P[n] else 0);d={'name':n,'translation':[float(x) for x in p]}
        if kids[n]:d['children']=kids[n]
        nodes.append(d)
    ibm=np.zeros((len(ix),4,4),np.float32)
    for n,i in ix.items():ibm[i]=np.eye(4);ibm[i][3,:3]=-rig.J[n]
    sk={'joints':list(range(len(ix))),'inverseBindMatrices':ac(ibm.reshape(-1,16),5126,'MAT4'),'skeleton':0}
    nodes.append({'name':'body','mesh':0,'skin':0});rb=[ix[n] for n in rig.order if rig.P[n] is None]
    g={'asset':{'version':'2.0','generator':'StoryWorld R1590 atelier'},'scene':0,'scenes':[{'nodes':rb+[len(ix)]}],'nodes':nodes,'skins':[sk],'meshes':[{'primitives':[{'attributes':at,'indices':idx,'material':0}]}],
       'materials':[{'name':'paint','doubleSided':True,'alphaMode':'MASK','alphaCutoff':.45,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.9}}],
       'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],'images':[{'bufferView':buf(png),'mimeType':'image/png'}]}
    if extra:g['extras']=extra;g['scenes'][0]['extras']=extra
    if clips:
        g['animations']=[]
        for nm,(tt,tr) in clips.items():
            ch=[];sm=[];ti=ac(np.asarray(tt,np.float32),5126,'SCALAR',mm=True)
            for b,(T,Q) in tr.items():
                if Q is not None:sm.append({'input':ti,'output':ac(np.asarray(Q,np.float32),5126,'VEC4'),'interpolation':'LINEAR'});ch.append({'sampler':len(sm)-1,'target':{'node':ix[b],'path':'rotation'}})
                if T is not None:sm.append({'input':ti,'output':ac(np.asarray(T,np.float32),5126,'VEC3'),'interpolation':'LINEAR'});ch.append({'sampler':len(sm)-1,'target':{'node':ix[b],'path':'translation'}})
            g['animations'].append({'name':nm,'channels':ch,'samplers':sm})
    g['bufferViews']=bv;g['accessors']=acc
    while len(blob)%4:blob.append(0)
    g['buffers']=[{'byteLength':len(blob)}];js=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode();js+=b' '*(-len(js)%4)
    with open(path,'wb') as f:f.write(struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(blob))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+bytes(blob))
    return len(P),len(F),len(ix)

def declutter(M,rounds=4,gap=.0016,keep=('blade','sole','solebot','guard','grip','pommel')):
    """서로 다른 조각이 거의 같은 자리·같은 방향으로 누워 깜빡이는 곳: 바깥에 있는 조각을 바깥쪽으로 조금씩 띄운다"""
    from scipy.spatial import cKDTree
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    P=np.vstack(M.P);F=np.vstack(M.F);tg=np.empty(len(P),object)
    for t,a,b in M.tag:tg[a:b]=t
    pr=cKDTree(P).query_pairs(2e-5,output_type='ndarray');I=np.r_[F[:,0],F[:,1],pr[:,0]];J=np.r_[F[:,1],F[:,2],pr[:,1]];n,lab=connected_components(coo_matrix((np.ones(len(I)),(I,J)),shape=(len(P),)*2),directed=False)
    rs=np.random.RandomState(1);hist=[]
    for rd in range(rounds+1):
        A=P[F];fn=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]);ar=np.linalg.norm(fn,axis=1)/2;fn=fn/(np.linalg.norm(fn,axis=1,keepdims=True)+1e-15);k=np.clip((ar/4e-5).astype(int),1,24);fi=np.repeat(np.arange(len(F)),k);r1=np.sqrt(rs.rand(len(fi)));r2=rs.rand(len(fi));S=A[fi,0]*(1-r1)[:,None]+A[fi,1]*(r1*(1-r2))[:,None]+A[fi,2]*(r1*r2)[:,None];sl=lab[F[fi,0]];sn=fn[fi]
        q,j=cKDTree(S).query(S,k=7,distance_upper_bound=.0045,workers=-1);push=np.zeros((n,3));cnt=np.zeros(n);bad=0
        for c in range(1,7):
            ok=np.isfinite(q[:,c]);jj=np.minimum(j[:,c],len(S)-1);ok&=sl[jj]!=sl;d=((S[jj]-S)*sn).sum(1);ok&=(np.abs(d)<.0008)&(np.abs((sn*sn[jj]).sum(1))>.985);bad+=ok.sum()
            a=np.where(ok&(sl>sl[jj]))[0];np.add.at(push,sl[a],sn[a]);np.add.at(cnt,sl[a],1)
        hist.append(round(100*bad/len(S),3))
        if rd==rounds:break
        m=(cnt>3);mv=np.zeros((n,3));mv[m]=nz(push[m])*gap*(.6+.8*rs.rand(m.sum()))[:,None]
        fix=np.isin(tg,list(keep));dv=mv[lab];dv[fix]=0;P=P+dv
    o=0
    for i,p in enumerate(M.P):M.P[i]=P[o:o+len(p)];o+=len(p)
    print('겹친 면 점(%)',hist);return hist
