"""bend.py <spec…> [k=0.5] : 무기·손·아래팔이 큰 동작에서 졸아들거나 늘어나 휘는 순간을 찾는다(모든 동작 × 30분의 1초).
세모마다 원화(그림판)에 견준 넓이 비와 가장 길어진 변의 비를 재고, 무기 뼈 무게가 섞인 세모가 넓이 k 아래로 졸아들거나 1.7배 넘게 늘어난 넓이가 무기 넓이의 3%를 넘으면 적는다"""
import sys,json,struct,numpy as np
T5={5126:np.float32,5123:np.uint16,5121:np.uint8,5125:np.uint32,5122:np.int16};CN={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);c=CN[a['type']];t=T5[a['componentType']];s=v.get('byteStride',0) or c*np.dtype(t).itemsize
        r=np.ndarray((a['count'],c),t,B,o,(s,np.dtype(t).itemsize));return r.astype(np.float32)/(255. if t is np.uint8 else 65535.) if a.get('normalized') else np.array(r)
    return g,acc
def qm(q):
    x,y,z,w=q.T;return np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],1).reshape(-1,3,3)
def run(sp,k=.5,fps=30,verbose=True):
    g,acc=load(f'/tmp/bk/out/{sp}/k0.glb');N=g['nodes'];nm=[x.get('name') for x in N];pr=g['meshes'][0]['primitives'][0];A=pr['attributes'];P=acc(A['POSITION']);J=acc(A['JOINTS_0']).astype(int);W=acc(A['WEIGHTS_0']);I=acc(pr['indices']).reshape(-1,3).astype(int);S=acc(A['TEXCOORD_1']) if 'TEXCOORD_1' in A else None
    sk=g['skins'][0];jo=sk['joints'];IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);par=np.full(len(N),-1)
    for i,x in enumerate(N):
        for c in x.get('children',[]):par[c]=i
    od=[]
    def go(i):
        od.append(i)
        for c in N[i].get('children',[]):go(c)
    for i in g['scenes'][0]['nodes']:go(i)
    tags=json.load(open(f'/tmp/bk/out/{sp}/tags.json'));slot=None
    wj=[jo.index(nm.index(n)) for n in('wpn','wpn2') if n in nm];hj=[jo.index(nm.index(n)) for n in('handR','handL','foreR','foreL') if n in nm];JW=np.zeros((len(P),len(jo)),np.float32);np.add.at(JW,(np.arange(len(P))[:,None],J),W);w=JW[:,wj].max(1) if wj else np.zeros(len(P));h=JW[:,hj].max(1)
    tw=w[I].max(1)>.25;Ia=I[tw]
    def area(X,Q):a,b,c=X[Q[:,0]],X[Q[:,1]],X[Q[:,2]];return .5*np.linalg.norm(np.cross(b-a,c-a),axis=1)
    def edge(X,Q):return np.stack([np.linalg.norm(X[Q[:,i]]-X[Q[:,(i+1)%3]],axis=1) for i in range(3)],1)
    import io;from PIL import Image
    im=g['images'][0];vb=g['bufferViews'][im['bufferView']];raw=open(f'/tmp/bk/out/{sp}/k0.glb','rb').read();n0=struct.unpack('<I',raw[12:16])[0];aw,ah=Image.open(io.BytesIO(raw[28+n0+vb.get('byteOffset',0):][:vb['byteLength']])).size;UV=acc(A['TEXCOORD_0'])*[aw,ah];UV=np.c_[UV,np.zeros(len(UV))];a0=area(UV,Ia);e0=edge(UV,Ia);aa=area(UV,I);pl=np.zeros(len(P),int)-1
    for i,(t,a,b) in enumerate(tags):pl[a:b]=i
    kp={};tp=pl[Ia[:,0]];nmP=[t for t,_,_ in tags];out=[]
    X=g.get('extras');cl=X['clips'];sv=None
    if S is not None:sv=np.round(S[:,0]*32).astype(int)
    for an in g['animations']:
        n=an['name'];tr={}
        for c in an['channels']:
            s=an['samplers'][c['sampler']];tr.setdefault(c['target']['node'],{})[c['target']['path']]=(acc(s['input'])[:,0],acc(s['output']))
        T=max(v[0][-1] for q in tr.values() for v in q.values());vis=cl[n]['vis'];bad=[]
        for t in np.arange(0,T+1e-6,1/fps):
            M=np.zeros((len(N),4,4))
            for i in od:
                x=N[i];p=np.array(x.get('translation',[0,0,0]),float);q=np.array(x.get('rotation',[0,0,0,1]),float);s=np.array(x.get('scale',[1,1,1]),float)
                for pa,(ti,v) in tr.get(i,{}).items():
                    k1=min(max(np.searchsorted(ti,t),1),len(ti)-1) if len(ti)>1 else 0;f=np.clip((t-ti[k1-1])/max(ti[k1]-ti[k1-1],1e-6),0,1) if len(ti)>1 else 0;a,b=v[k1-1 if len(ti)>1 else 0],v[k1]
                    if pa=='rotation':b=b if a@b>=0 else -b;q=a*(1-f)+b*f;q/=np.linalg.norm(q)
                    elif pa=='translation':p=a*(1-f)+b*f
                    else:s=a*(1-f)+b*f
                L=np.eye(4);L[:3,:3]=qm(q[None])[0]*s;L[:3,3]=p;M[i]=M[par[i]]@L if par[i]>=0 else L
            B=np.stack([M[j] for j in jo])@IB;v=[z for z in vis if z[0]<=t+1e-6][-1];on=np.isin(sv[Ia[:,0]],v[1]) if sv is not None else np.array([nmP[i].rsplit('_',1)[-1]==v[2] for i in tp])
            if not on.any():continue
            
            for i in np.unique(tp[on]):
                if i not in kp:
                    q9=I[pl[I[:,0]]==i];u9,v9=np.unique(q9,return_inverse=True);v9=v9.reshape(q9.shape);Y9=np.einsum('vj,vjab,vb->va',W[u9],B[J[u9]],np.c_[P[u9],np.ones(len(u9))])[:,:3];kp[i]=float(np.median(np.sqrt(area(Y9,v9)/np.maximum(area(UV,q9),1e-9))))
            K9=np.array([kp[i] for i in tp[on]]);Q=Ia[on];u,iv=np.unique(Q,return_inverse=True);iv=iv.reshape(Q.shape);Y=np.einsum('vj,vjab,vb->va',W[u],B[J[u]],np.c_[P[u],np.ones(len(u))])[:,:3];a=area(Y,iv)/np.maximum(a0[on],1e-9)/K9**2;e=(edge(Y,iv)/np.maximum(e0[on],1e-9)).max(1)/K9;z=a0[on].sum();lo=a0[on][a<k].sum()/z;hi=a0[on][e>1.7].sum()/z;m=max(lo,hi)
            if m>.03:bad.append((round(float(t),2),v[2],round(float(lo),2),round(float(hi),2)))
        if bad:
            w9=max(bad,key=lambda r:max(r[2:]));out.append((n,bad[0][0],bad[-1][0],len(bad),w9))
            if verbose:print(f'  {n:7s} {bad[0][0]:.2f}~{bad[-1][0]:.2f}초 {len(bad)}장, 가장 심한 때 {w9[0]:.2f}초({w9[1]}): 졸아든 넓이 {w9[2]*100:.0f}%, 늘어난 넓이 {w9[3]*100:.0f}%')
    print(sp,'무기 휘는 동작',len(out),'/',len(g['animations']));return out
if __name__=='__main__':
    k=[a for a in sys.argv[1:] if a[:2]=='k='];[run(s,float(k[0][2:]) if k else .5) for s in sys.argv[1:] if s[:2]!='k=']
