"""겉면 그림 굽기와 GLB 쓰기."""
import numpy as np,cv2,json,struct,bpy
from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt as edt
from scipy.spatial import cKDTree
from model import *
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
            u=p['uvw'][p['T']]+rg.uniform(0,1,2)
            if 'half' in p:u[p['half']:]+=V(3,0)
            uv[fi:fi+n]=u
        fi+=n
    fi=0
    for p in PARTS:   # 얼굴 판과 몽둥이는 두 쪽에서 비춘 그림 칸 둘
        n=len(p['T'])
        if p['kind'] in('head','club'):
            A=p['P'][p['T']];N_=nz(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]));ax,bx,cx=(Hx,Hy,nrm) if p['kind']=='head' else (V(0,0,1),V(0,1,0),V(1,0,0));sd=(N_@cx)<(-.15 if p['kind']=='head' else 0);u=np.stack([A@ax,A@bx],-1);u[sd]+=V(4,0);uv[fi:fi+n]=u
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
def bake(uv,src):
    img=np.zeros((TS,TS,3),np.float32);mask=np.zeros((TS,TS),bool);off=0;fi=0
    for i,p in enumerate(PARTS):
        n=len(p['T']);U=uv[fi:fi+n]*TS;fi+=n;P,T=p['P'],p['T'];FN=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);VN=np.zeros_like(P);[np.add.at(VN,T[:,k],FN) for k in range(3)];VN=nz(VN);p['N']=VN
        X=[];Y=[];B=[];I=[]
        for f in range(n):
            a,b,c=U[f];x0,y0=np.floor(U[f].min(0)-.5).astype(int);x1,y1=np.ceil(U[f].max(0)+.5).astype(int);xx,yy=np.meshgrid(np.arange(max(x0,0),min(x1,TS-1)+1),np.arange(max(y0,0),min(y1,TS-1)+1));q=np.stack([xx.ravel()+.5,yy.ravel()+.5],1);d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
            if abs(d)<1e-6:continue
            w1=((q[:,0]-a[0])*(c[1]-a[1])-(q[:,1]-a[1])*(c[0]-a[0]))/d;w2=((b[0]-a[0])*(q[:,1]-a[1])-(b[1]-a[1])*(q[:,0]-a[0]))/d;w=np.stack([1-w1-w2,w1,w2],1);m=w.min(1)>-.30
            w=np.clip(w[m],0,1);w/=w.sum(1,keepdims=True);X.append(xx.ravel()[m]);Y.append(yy.ravel()[m]);B.append(w);I.append(np.full(m.sum(),f))
        X,Y,B,I=map(np.concatenate,(X,Y,B,I));t=T[I];p3=np.einsum('ij,ijk->ik',B,P[t]);nn=nz(np.einsum('ij,ijk->ik',B,VN[t]));lu=np.einsum('ij,ijk->ik',B,p['lu'][t]) if 'lu' in p else None
        c=color(p,p3,nn,lu,I);img[Y,X]=c;mask[Y,X]=True
        if 'off' in p:p['P']=p['P']+p['off']
    ix=edt(~mask,return_distances=False,return_indices=True);return np.clip(img[ix[0],ix[1]],0,255)
mixc=lambda a,b,t:a*(1-t[:,None])+np.asarray(b,float)*t[:,None]
def field(g,p,n,key='all'):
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
def color(p,q,n,lu,I):
    k=p['kind']
    if k in('petal','rag','curl'):
        u,t=lu[:,0],lu[:,1];sd=p['seed'];r=np.random.default_rng(sd);back=I>=p['half'] ;f=fbm(q,38,sd%9);v=noise3(np.stack([u*5+sd,t*.7,u*0+sd*.3],1),1.,1)
        if k=='petal':
            c=np.tile(V(204,146,74)*r.uniform(.78,1.10),(len(q),1));c=mixc(c,(74,36,20),np.clip(1-t*2.3+.25*v,0,1)*.9);c=mixc(c,(200,158,100),np.clip(t*1.3-.35+.3*v,0,1)*.42);c=mixc(c,(70,42,24),np.clip((t-.80+.10*f+.05*v)/.12,0,1)*.85);c=mixc(c,(92,52,26),np.clip(f-.55,0,1)*.7)
            s=1-.42*np.exp(-(u/.10)**2)-.20*np.clip(abs(np.sin(u*9+v*.6))-.62,0,1)*1.8-.35*np.clip((abs(u)-.80)/.2,0,1);s*=np.clip(.36+t*1.9,0,1);s*=np.where(back,.62,1.)
        elif k=='curl':
            c=np.tile(V(70,60,54)*r.uniform(.8,1.15),(len(q),1));c=mixc(c,(118,96,74),np.clip(t*1.2-.3+.3*v,0,1)*.6);s=(1-.45*np.exp(-(u/.13)**2)-.35*np.clip((abs(u)-.75)/.25,0,1))*np.clip(.5+t,0,1)*np.where(back,.7,1.)
        else:
            c=np.tile(V(70,63,64)*r.uniform(.82,1.12),(len(q),1));c=mixc(c,(104,90,78),np.clip(t*1.1-.45+.35*f,0,1)*.65);c=mixc(c,(58,24,26),np.clip(f-.7,0,1)*.5);fo=noise3(np.stack([u*2.2+sd,t*.8,u*0+sd],1),1.,2);w=np.sin(q[:,1]*900)*np.sin((q[:,0]+q[:,2])*900);s=(1+.26*np.clip(fo,-1.4,1.2)+.05*w-.45*np.clip((abs(u)-.86)/.14,0,1))*np.clip(.42+t*1.7,0,1)*np.where(back,.70,1.)*(1-.35*np.clip((t-.90)/.1,0,1))
        return c*(s*(.90+.16*np.clip(n@L,-.5,1)+.10*f))[:,None]
    g=p['g'];off=0;Q,N,ao,cv,cw=field(g,q,n);f1,f2=fbm(Q,9,1),fbm(Q,42,4)
    if k=='head':
        a=(Q-HC)@Hx;b=(Q-HC)@Hy;z=(Q-HC)@nrm;r=np.hypot(a,b)/R0;front=(g.at('disc',Q)<g.at('calyx',Q)+.002)&(z>-.02)
        c=np.tile(V(82,56,38),(len(Q),1));c=mixc(c,(150,100,50),np.clip((r-.70)/.22,0,1)*(.75+.2*f2).clip(0,1));c=mixc(c,(38,25,22),np.clip(1-r*2.0,0,1)*.55);sd=cKDTree(np.array(SEED)).query(Q)[0];tip=np.clip(1-sd/.0042,0,1);c=mixc(c,(196,158,104),tip*.62);c=mixc(c,(92,24,26),np.clip(np.exp(-(((abs(a)-.052)/.026)**2+((b-.030)/.020)**2))*1.3-.2,0,1)*.75)
        cx=mixc(np.tile(V(66,72,46),(len(Q),1)),(40,38,30),np.clip(f2*.6+.4,0,1)*.6);c=np.where(front[:,None],c,cx);return finish(c,N,n,ao*.95,cv,cw,1.1,.9)
    if k=='club':
        core=g.at('core',Q)<g.at('stem',Q);t=np.hypot(Q[:,1]-WC[1],Q[:,2])/.15;c=np.where(core[:,None],mixc(np.tile(V(58,48,44),(len(Q),1)),(122,96,72),np.clip((t-.72)/.25,0,1)*.6),mixc(np.tile(V(92,82,64),(len(Q),1)),(48,42,38),np.clip(-Q[:,1]*1.3+.2*f2,0,1)));fi=np.sin(np.arctan2(Q[:,2],Q[:,0])*9+Q[:,1]*14);c=c*(1+np.where(core,0,.14*fi))[:,None];w=np.clip(1-abs(Q[:,1]-.0)/.10,0,1)*(~core);c=mixc(c,(110,34,34),np.clip(w*4,0,1)*np.where(np.sin(Q[:,1]*300)>-.6,.8,.35));return finish(c,N,n,ao,cv,cw,1.1)
    if k=='cord':
        c=np.tile(V(92,27,31),(len(Q),1));c=mixc(c,(56,17,22),np.clip(.5+f1*.9,0,1)*.65);c=mixc(c,(150,78,64),np.clip(cv*1.2,0,1)*.45);c=c*(1+.10*np.sin(Q@V(500,700,460)))[:,None];return finish(c,N,n,ao*.92,cv,cw,1.1,1.)
    D=np.stack([g.at(x,Q) for x in ('coat','pant','wrap','skin','btn')],1);m=D.argmin(1);g_=lambda a,b:np.clip((a-b)/.004+.5,0,1)
    weave=np.sin(Q[:,1]*1250)*np.sin((Q[:,0]*.8+Q[:,2])*1250)
    coat=mixc(np.tile(V(56,51,56),(len(Q),1)),(38,34,41),np.clip(.45+f1*.9,0,1)*.7);coat=mixc(coat,(126,106,90),np.clip(cv*1.6+cw*.2-.12+f2*.30,0,1)*.42);coat=coat*(1+.05*weave+.09*f2)[:,None];sm=np.clip(1-abs(Q[:,0]-.0-.010)/.0028,0,1)*(Q[:,2]>0)*(Q[:,1]>1.0)*(Q[:,1]<1.40);coat=mixc(coat,(20,17,18),sm*.85);coat=mixc(coat,(190,178,156),np.clip(1-abs(Q[:,1]-1.412)/.006,0,1)*(np.hypot(Q[:,0],Q[:,2]-.01)<.085)*.8)
    # 왼가슴의 이름표: 이름은 지워졌다
    tg=(abs(Q[:,0]-.075)<.030)&(abs(Q[:,1]-1.245)<.011)&(Q[:,2]>0);coat=np.where(tg[:,None],V(176,164,140)*(1-.5*np.clip(f2,0,1))[:,None],coat)
    pant=mixc(np.tile(V(60,54,59),(len(Q),1)),(40,35,40),np.clip(.4+f1*.8,0,1)*.6);pant=mixc(pant,(118,98,80),np.clip(.42-Q[:,1]+.12*f1,0,.35)*1.9);pant=pant*(1+.05*weave+.10*f2)[:,None]
    ba=np.sin(Q[:,1]*210+Q[:,0]*60*np.sign(Q[:,0])+Q[:,2]*90+1.2*f1);wrap=mixc(np.tile(V(134,114,92),(len(Q),1)),(104,80,60),np.clip(.35+f1*.8,0,1)*.65);wrap=mixc(wrap,(48,34,30),np.clip((ba-.80)/.2,0,1)*.80);wrap=mixc(wrap,(104,34,32),np.clip(f1*1.1-.55,0,1)*.55);wrap=mixc(wrap,(64,52,44),np.clip((.06-Q[:,1])/.06,0,1)*.6)
    skin=mixc(np.tile(V(134,112,100),(len(Q),1)),(78,46,48),np.clip(.40+f2*.8+f1*.3,0,1)*.6);skin=mixc(skin,(52,36,38),np.clip(-cv*1.4-.05,0,1)*.7);hd=np.min([np.linalg.norm(Q-HAND[x],axis=1) for x in 'LR'],0);skin=mixc(skin,(60,40,40),np.clip((hd-.050)/.035,0,1)*.75);btn=np.tile(V(168,132,70),(len(Q),1))
    c=np.choose(m[:,None],[coat,pant,wrap,skin,btn]);return finish(c,N,n,ao,cv,cw)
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
                h=(pi,int(t[k]),*np.round(uv[fi,k]*4096).astype(int));
                if h not in key:
                    key[h]=len(VP);VP.append(p['P'][t[k]]);VN.append(p['N'][t[k]]);VU.append((uv[fi,k,0],uv[fi,k,1]));w=p['W'][t[k]];s=np.argsort(-w)[:4];VJ.append(s);VW.append(w[s]/w[s].sum())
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
    g=dict(asset=dict(version='2.0',generator='r3760'),extensionsUsed=['EXT_texture_webp'],scene=0,scenes=[dict(nodes=[0,len(nodes)-1])],nodes=nodes,meshes=[dict(name='body',primitives=[prim])],skins=[sk],materials=[dict(name='paint',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=1))],textures=[dict(extensions=dict(EXT_texture_webp=dict(source=0)))],images=[dict(bufferView=iv,mimeType='image/webp')],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(buf))])
    if AN:g['animations']=AN
    while len(buf)%4:buf.append(0)
    g['buffers'][0]['byteLength']=len(buf);j=json.dumps(g,ensure_ascii=False).encode();j+=b' '*(-len(j)%4);open(path,'wb').write(b'glTF'+struct.pack('<II',2,28+len(j)+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf));print(path,len(VP),'점',len(FI)//3,'면',round((28+len(j)+len(buf))/1e6,2),'MB')
