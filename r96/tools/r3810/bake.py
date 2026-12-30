"""겉면 그림 굽기와 GLB 쓰기."""
import numpy as np,cv2,json,struct,bpy
from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt as edt
from scipy.spatial import cKDTree
from core import *
TS=1024
def unwrap():
    off=0;P=[];T=[];src=[]
    for i,p in enumerate(PARTS):
        k=np.sqrt(p['den']);c=p['P'].mean(0);P.append(p['P']+p.get('off',0)*0);T.append(p['T']+off);src+=[i]*len(p['T']);off+=len(p['P'])
    P=np.concatenate(P);T=np.concatenate(T);me=bpy.data.meshes.new('u');me.from_pydata(P.tolist(),[],T.tolist());o=bpy.data.objects.new('u',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
    ly=me.uv_layers.new(name='uv');sdf=np.array(['uvw' not in PARTS[i] for i in src])
    me.polygons.foreach_set('select',sdf);me.edges.foreach_set('select',np.zeros(len(me.edges),bool));me.vertices.foreach_set('select',np.zeros(len(me.vertices),bool));me.polygons.foreach_set('select',sdf)
    bpy.context.tool_settings.mesh_select_mode=(False,False,True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.uv.smart_project(angle_limit=np.radians(80),island_margin=.002);bpy.ops.object.mode_set(mode='OBJECT')
    uv=np.zeros(len(me.loops)*2);ly=me.uv_layers[0];ly.data.foreach_get('uv',uv);uv=uv.reshape(-1,3,2);off=0;fi=0
    for p in PARTS:
        n=len(p['T'])
        if 'uvw' in p:
            u=(p['uvf'] if 'uvf' in p else p['uvw'][p['T']])+rg.uniform(0,1,2)
            if 'half' in p:u[p['half']:]+=V(3,0)
            uv[fi:fi+n]=u
        fi+=n
    fi=0
    for p in PARTS:   # 납작한 덩이는 두 쪽에서 비춘 그림 칸 둘
        n=len(p['T'])
        if 'proj' in p:   # (가로축, 세로축, 보는 축, 문턱)
            A=p['P'][p['T']];N_=nz(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]));ax,bx,cx,th=p['proj'];sd=(N_@V(*cx))<th;u=np.stack([A@V(*ax),A@V(*bx)],-1);u[sd]+=V(4,0);uv[fi:fi+n]=u
        fi+=n
    uv=pack(uv,src,np.concatenate([p['P'][p['T']] for p in PARTS]));print('그림 칸 사용',round(abs(np.linalg.det(np.stack([uv[:,1]-uv[:,0],uv[:,2]-uv[:,0]],1))).sum()/2,2));return uv,np.array(src)
def pack(uv,src,P3):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    n=len(uv);k=np.concatenate([np.repeat(src,3)[:,None],np.round(uv.reshape(-1,2)*2e4)],1).astype(np.int64);_,iv=np.unique(k,axis=0,return_inverse=True);iv=iv.ravel();f=np.repeat(np.arange(n),3);g=coo_matrix((np.ones(3*n),(f,iv+n)),shape=(n+iv.max()+1,)*2);_,lab=connected_components(g,False);lab=lab[:n];_,lab=np.unique(lab,return_inverse=True);S=[]
    for i in range(lab.max()+1):
        m=np.where(lab==i)[0];u=uv[m];A2=abs(np.linalg.det(np.stack([u[:,1]-u[:,0],u[:,2]-u[:,0]],1))).sum();A3=np.linalg.norm(np.cross(P3[m][:,1]-P3[m][:,0],P3[m][:,2]-P3[m][:,0]),axis=1).sum();pt_=u.reshape(-1,2);k=np.sqrt(A3/max(A2,1e-12)*PARTS[src[m[0]]]['den']);best=None
        for a in np.linspace(0,np.pi/2,19)[:-1]:
            q=pt_@np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]);d=np.ptp(q,axis=0)
            if best is None or d.prod()<best[0]:best=(d.prod(),q,d)
        q=best[1]-best[1].min(0);d=best[2]
        if d[0]>d[1]:q=q[:,::-1]*[1,1];d=d[::-1]
        S.append([m,q*k,d*k])
    S.sort(key=lambda s:-s[2][1]);print('조각',len(S));mg=2.5/TS
    def place(z):
        x=y=mg;h=0;o=[]
        for m,q,d in S:
            w,t=d*z
            if x+w+mg>1:x=mg;y+=h+mg;h=0
            if y+t+mg>1 or w+2*mg>1:return None
            o.append((x,y));x+=w+mg;h=max(h,t)
        return o
    lo,hi=0,20
    for _ in range(30):
        z=(lo+hi)/2
        if place(z):lo=z
        else:hi=z
    out=np.zeros_like(uv)
    for (m,q,d),o in zip(S,place(lo)):out[m]=(q*lo+o).reshape(-1,3,2)
    return out
def noise3(p,f,s):
    n=getattr(noise3,'n',None)
    if n is None:n=noise3.n=np.random.default_rng(3).normal(size=(48,48,48)).astype(np.float32)
    q=(np.asarray(p)*f+s*7.7)%47;return map_coordinates(n,q.T,order=1,mode='wrap')
def fbm(p,f,s=0,o=4):return sum(noise3(p,f*2**i,s+i)*.55**i for i in range(o))/1.6
L=nz(V(-.45,.75,.55))
def corner(P,T,FN,VN,deg):
    """모서리가 deg 도보다 꺾이면 면끼리 법선을 나눈다(단단한 조각)"""
    if not deg:return VN[T]
    U=nz(FN);C=np.cos(np.radians(deg));o=np.zeros((len(T),3,3));by=[[] for _ in P]
    for f,t in enumerate(T):
        for k in t:by[k].append(f)
    for f,t in enumerate(T):
        for j,k in enumerate(t):
            q=np.array(by[k]);q=q[U[q]@U[f]>C];o[f,j]=FN[q].sum(0) if len(q) else FN[f]
    return nz(o)
def bake(uv,src):
    img=np.zeros((TS,TS,3),np.float32);mask=np.zeros((TS,TS),bool);off=0;fi=0
    for i,p in enumerate(PARTS):
        n=len(p['T']);U=uv[fi:fi+n]*TS;fi+=n;P,T=p['P'],p['T'];FN=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);VN=np.zeros_like(P);[np.add.at(VN,T[:,k],FN) for k in range(3)];VN=nz(VN);p['N']=VN;CN=corner(P,T,FN,VN,p.get('hard',0))
        X=[];Y=[];B=[];I=[]
        for f in range(n):
            a,b,c=U[f];x0,y0=np.floor(U[f].min(0)-.5).astype(int);x1,y1=np.ceil(U[f].max(0)+.5).astype(int);xx,yy=np.meshgrid(np.arange(max(x0,0),min(x1,TS-1)+1),np.arange(max(y0,0),min(y1,TS-1)+1));q=np.stack([xx.ravel()+.5,yy.ravel()+.5],1);d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
            if abs(d)<1e-6:continue
            w1=((q[:,0]-a[0])*(c[1]-a[1])-(q[:,1]-a[1])*(c[0]-a[0]))/d;w2=((b[0]-a[0])*(q[:,1]-a[1])-(b[1]-a[1])*(q[:,0]-a[0]))/d;w=np.stack([1-w1-w2,w1,w2],1);m=w.min(1)>-.30
            w=np.clip(w[m],0,1);w/=w.sum(1,keepdims=True);X.append(xx.ravel()[m]);Y.append(yy.ravel()[m]);B.append(w);I.append(np.full(m.sum(),f))
        X,Y,B,I=map(np.concatenate,(X,Y,B,I));t=T[I];p3=np.einsum('ij,ijk->ik',B,P[t]);CI=np.einsum('fkab,fkb->fka',p['turn'][T],CN) if 'turn' in p else CN;nn=nz(np.einsum('ij,ijk->ik',B,CI[I]));lu=np.einsum('ij,ijk->ik',B,p['luf'][I] if 'luf' in p else p['lu'][t]) if 'lu' in p or 'luf' in p else None
        p['CN']=CN;c=color(p,p3,nn,lu,I);img[Y,X]=c;mask[Y,X]=True
        if 'off' in p:p['P']=p['P']+p['off']
    ix=edt(~mask,return_distances=False,return_indices=True);return np.clip(img[ix[0],ix[1]],0,255)
mixc=lambda a,b,t:a*(1-t[:,None])+np.asarray(b,float)*t[:,None]
def field(g,p,n,key='all',sharp=None):
    """겉면으로 끌어다 붙인 자리, 고운 법선, 굴곡 그늘, 굽이(+ 볼록, - 골)"""
    h=g.h;q=p.copy();e=np.eye(3)*h
    def gr(q,k=1.):return nz(np.stack([g.at(key,q+e[i]*k)-g.at(key,q-e[i]*k) for i in range(3)],1))
    for _ in range(3):q=q-gr(q)*np.clip(g.at(key,q),-.01,.01)[:,None]
    N=gr(q);N2=gr(q,2.5);ao=0
    for d,w in ((.010,.30),(.022,.30),(.045,.25),(.085,.15)):ao=ao+w*np.clip(1-g.at(key,q+nz(N2+n*.5)*d)/d,0,1.2)
    if key+'b' not in g.F:g.F[key+'b']=gaussian_filter(g.F[key],1.6)-g.F[key]
    if key+'c' not in g.F:g.F[key+'c']=gaussian_filter(g.F[key],4.)-g.F[key]
    return q,N,ao,g.at(key+'b',q)/h,g.at(key+'c',q)/h
def finish(c,N,n,ao,cv,cw,k=1.,ink=1.):
    s=.80+.30*np.clip(N@L,-.4,1)+.55*((N@L)-(n@L));s=s*np.clip(1.06-1.02*ao,.13,1.1);s=s*(1+np.clip(cv*.8+cw*.32,-.6,.5)*k)
    line=np.clip((-cv-.22)/.35,0,1)*ink;return c*s[:,None]*(1-.75*line)[:,None]
COLOR={}
def color(p,q,n,lu,I):return COLOR['f'](p,q,n,lu,I)
def quat(M):
    from scipy.spatial.transform import Rotation as R_;return R_.from_matrix(M).as_quat()
def write(path,uv,img,clips):
    """clips: [(이름, 시각[], {뼈:(회전 n×4, 이동 n×3 또는 None)})]"""
    buf=bytearray();views=[];acc=[]
    def put(a,ct,ty,tgt=None,mm=False):
        while len(buf)%4:buf.append(0)
        b=a.tobytes();v=dict(buffer=0,byteOffset=len(buf),byteLength=len(b));buf.extend(b)
        if tgt:v['target']=tgt
        views.append(v);d=dict(bufferView=len(views)-1,componentType=ct,count=len(a),type=ty)
        if mm:d['min']=np.atleast_2d(a.T).T.min(0).tolist() if a.ndim>1 else [float(a.min())];d['max']=a.max(0).tolist() if a.ndim>1 else [float(a.max())]
        acc.append(d);return len(acc)-1
    VP=[];VN=[];VU=[];VJ=[];VW=[];FI=[];fi=0;key={}
    for pi,p in enumerate(PARTS):
        for f,t in enumerate(p['T']):
            for k in range(3):
                nv=p['CN'][f,k];h=(pi,int(t[k]),*np.round(uv[fi,k]*4096).astype(int),*np.round(nv*20).astype(int));
                if h not in key:
                    key[h]=len(VP);VP.append(p['P'][t[k]]);VN.append(nv);VU.append((uv[fi,k,0],uv[fi,k,1]));w=p['W'][t[k]];s=np.argsort(-w)[:4];VJ.append(s);VW.append(w[s]/w[s].sum())
                FI.append(key[h])
            fi+=1
    J_=np.array(VJ,np.uint8);W_=np.array(VW,np.float32);J_[W_==0]=0;prim=dict(attributes=dict(POSITION=put(np.array(VP,np.float32),5126,'VEC3',34962,True),NORMAL=put(np.array(VN,np.float32),5126,'VEC3',34962),TEXCOORD_0=put(np.array(VU,np.float32),5126,'VEC2',34962),JOINTS_0=put(J_,5121,'VEC4',34962),WEIGHTS_0=put(W_,5126,'VEC4',34962)),indices=put(np.array(FI,np.uint32),5125,'SCALAR',34963),material=0)
    ok,png=cv2.imencode('.webp',cv2.cvtColor(img.astype(np.uint8),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_WEBP_QUALITY,90])
    while len(buf)%4:buf.append(0)
    views.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(png.tobytes())));buf.extend(png.tobytes());iv=len(views)-1
    nodes=[dict(name=n,translation=(J[n][1]-(J[J[n][0]][1] if J[n][0] else 0)).tolist(),children=[IX[c] for c in NAMES if J[c][0]==n]) for n in NAMES]
    for n in nodes:
        if not n['children']:del n['children']
    nodes.append(dict(name='body',mesh=0,skin=0));ibm=np.tile(np.eye(4,dtype=np.float32),(len(NAMES),1,1))
    for n in NAMES:ibm[IX[n]][3,:3]=-J[n][1]
    sk=dict(joints=list(range(len(NAMES))),skeleton=0,inverseBindMatrices=put(ibm.reshape(-1,16),5126,'MAT4'));AN=[]
    for nm,ts,tr in clips:
        ti=put(np.array(ts,np.float32),5126,'SCALAR',None,True);S=[];Ch=[]
        for b,(r,t) in tr.items():
            r=np.array(r,np.float32)
            for i in range(1,len(r)):
                if r[i]@r[i-1]<0:r[i]=-r[i]
            S.append(dict(input=ti,output=put(r,5126,'VEC4')));Ch.append(dict(sampler=len(S)-1,target=dict(node=IX[b],path='rotation')))
            if t is not None:S.append(dict(input=ti,output=put(np.array(t,np.float32),5126,'VEC3')));Ch.append(dict(sampler=len(S)-1,target=dict(node=IX[b],path='translation')))
        AN.append(dict(name=nm,samplers=S,channels=Ch))
    g=dict(asset=dict(version='2.0',generator='r3810'),extensionsUsed=['EXT_texture_webp'],scene=0,scenes=[dict(nodes=[0,len(nodes)-1])],nodes=nodes,meshes=[dict(name='body',primitives=[prim])],skins=[sk],materials=[dict(name='paint',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=1))],textures=[dict(extensions=dict(EXT_texture_webp=dict(source=0)))],images=[dict(bufferView=iv,mimeType='image/webp')],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(buf))])
    if AN:g['animations']=AN
    while len(buf)%4:buf.append(0)
    g['buffers'][0]['byteLength']=len(buf);j=json.dumps(g,ensure_ascii=False).encode();j+=b' '*(-len(j)%4);open(path,'wb').write(b'glTF'+struct.pack('<II',2,28+len(j)+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf));print(path,len(VP),'점',len(FI)//3,'면',round((28+len(j)+len(buf))/1e6,2),'MB')
