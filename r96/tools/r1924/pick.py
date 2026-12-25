"""pick.py clip t span cy cx cell X Y [X Y …] : 미리보기 그림의 그 칸을 덮은 조각 이름을 앞에서부터 적는다(pv.sh 와 같은 span·cy·cx·cell)"""
import io,contextlib,sys,json,struct,math,numpy as np
sys.path[:0]=['/tmp/b71']
with contextlib.redirect_stdout(io.StringIO()):
    import root as R
M=R.C.M;tag=M.tag;st=np.cumsum([0]+[len(p) for p in M.P])
clip=sys.argv[1];t,span,cy,cx=map(float,sys.argv[2:6]);cell=int(sys.argv[6]);pts=[tuple(map(float,sys.argv[7+2*i:9+2*i])) for i in range((len(sys.argv)-7)//2)]
b=open('/tmp/b71/out/root.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);bn=b[20+n+8:]
CT={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];k=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);d=CT[a['componentType']];s=v.get('byteStride',0)
    if s and s!=k*np.dtype(d).itemsize:return np.stack([np.frombuffer(bn,d,k,o+s*j) for j in range(a['count'])])
    return np.frombuffer(bn,d,a['count']*k,o).reshape(-1,k)
N=g['nodes'];ix={q.get('name'):i for i,q in enumerate(N)};P={c:i for i,q in enumerate(N) for c in q.get('children',[])};A=next(a for a in g['animations'] if a['name']==clip);TR={i:np.array(q.get('translation',[0,0,0]),float) for i,q in enumerate(N)};RO={i:np.array(q.get('rotation',[0,0,0,1]),float) for i,q in enumerate(N)}
for c in A['channels']:
    s=A['samplers'][c['sampler']];T=acc(s['input'])[:,0];V=acc(s['output']);k=int(np.clip(np.searchsorted(T,t+1e-4)-1,0,len(T)-1));k2=min(k+1,len(T)-1);v0=V[k].astype(float);v1=V[k2].astype(float);fr=0. if k2==k or s.get('interpolation')=='STEP' else float(np.clip((t-T[k])/max(T[k2]-T[k],1e-9),0,1))
    if c['target']['path']!='translation' and v0@v1<0:v1=-v1
    (TR if c['target']['path']=='translation' else RO)[c['target']['node']]=v0+(v1-v0)*fr
def Q(q):x,y,z,w=q/np.linalg.norm(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def W(i):
    m=np.eye(4);m[:3,:3]=Q(RO[i]);m[:3,3]=TR[i];return W(P[i])@m if i in P else m
sk=g['skins'][0];IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);J=np.stack([W(j)@IB[k] for k,j in enumerate(sk['joints'])])
pr=g['meshes'][0]['primitives'][0];X=acc(pr['attributes']['POSITION']);ji=acc(pr['attributes']['JOINTS_0']).astype(int);wt=acc(pr['attributes']['WEIGHTS_0']).astype(float);wt=wt/wt.sum(1,keepdims=True);F=acc(pr['indices']).reshape(-1,3).astype(int)
H=np.c_[X,np.ones(len(X))];Y=sum(wt[:,k:k+1]*np.einsum('nij,nj->ni',J[ji[:,k]],H)[:,:3] for k in range(4))
seg=[v for v in g['extras']['clips'][clip]['vis'] if v[0]<=t+1e-3][-1];slots=set(seg[1]);sl=np.concatenate(M.slot);ok=np.isin(sl,list(slots)) if len(sl)==len(X) else np.ones(len(X),bool)
pa=math.radians({'S':11.4,'F':0,'B':180}[clip[-1]]);e=math.radians(18);px=cell/span;x=Y[:,0]*math.cos(pa)+Y[:,2]*math.sin(pa);z=-Y[:,0]*math.sin(pa)+Y[:,2]*math.cos(pa);
if clip[-1]=='B':x=-Y[:,0];z=Y[:,2]          # 뒷모습은 돌리지 않고 좌우로 뒤집어 그린다: 앞뒤 차례는 그대로
U=cell/2+(x-cx)*px;Vv=cell/2-((Y[:,1]-cy)*math.cos(e)-z*math.sin(e))*px;dep=(Y[:,1])*math.sin(e)+z*math.cos(e)
f=F[ok[F].all(1)];a,b_,c=[np.stack([U[f[:,i]],Vv[f[:,i]]],1) for i in range(3)]
for q in pts:
    q=np.array(q);d=(b_[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(b_[:,1]-a[:,1]);d=np.where(abs(d)<1e-9,1e-9,d);u=((q[0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(q[1]-a[:,1]))/d;v=((b_[:,0]-a[:,0])*(q[1]-a[:,1])-(q[0]-a[:,0])*(b_[:,1]-a[:,1]))/d;h=np.where((u>=0)&(v>=0)&(u+v<=1))[0];o=[]
    for i in h:D=dep[f[i,0]]*(1-u[i]-v[i])+dep[f[i,1]]*u[i]+dep[f[i,2]]*v[i];o.append((round(float(D),3),tag[int(np.searchsorted(st,f[i,0],side='right')-1)] ))
    print(tuple(q),sorted(set(o),reverse=True)[:8])
