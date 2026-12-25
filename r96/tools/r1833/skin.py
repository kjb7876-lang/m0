"""k5 자세 계산: 동작·시각의 꼭짓점 자리. python3 -I skin.py glb → 늘어난 조각 목록"""
from paths33 import OUT9,ART9,HERE9
import sys,json,struct,numpy as np
T5={5126:np.float32,5123:np.uint16,5121:np.uint8,5125:np.uint32,5122:np.int16,5120:np.int8};CN={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def qm(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
class Sk:
    def __init__(s,f=OUT9+'/out/root.glb',tags=OUT9+'/tags.json'):
        b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=s.g=json.loads(b[20:20+n]);B=b[28+n:]
        def acc(i):
            a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);c=CN[a['type']];t=T5[a['componentType']];z=v.get('byteStride',0) or c*np.dtype(t).itemsize
            r=np.ndarray((a['count'],c),t,B,o,(z,np.dtype(t).itemsize));return r.astype(np.float32)/(255. if t is np.uint8 else 65535.) if a.get('normalized') else np.array(r)
        N=s.N=g['nodes'];s.nm=[x.get('name') for x in N];pr=g['meshes'][0]['primitives'][0];A=pr['attributes'];s.P=acc(A['POSITION']).astype(float);s.J=acc(A['JOINTS_0']).astype(int);s.W=acc(A['WEIGHTS_0']).astype(float);s.I=acc(pr['indices']).reshape(-1,3).astype(int);s.S=np.round(acc(A['TEXCOORD_1'])[:,0]*32).astype(int);s.uv=acc(A['TEXCOORD_0']).astype(float)
        sk=g['skins'][0];s.jo=sk['joints'];s.IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float);s.par=np.full(len(N),-1)
        for i,x in enumerate(N):
            for c in x.get('children',[]):s.par[c]=i
        s.od=[]
        def go(i):
            s.od.append(i)
            for c in N[i].get('children',[]):go(c)
        for i in g['scenes'][0]['nodes']:go(i)
        s.tr={};s.D={};s.cl=g['extras']['clips']
        for an in g['animations']:
            t={}
            for c in an['channels']:
                q=an['samplers'][c['sampler']];t.setdefault(c['target']['node'],{})[c['target']['path']]=(acc(q['input'])[:,0],acc(q['output']).astype(float))
            s.tr[an['name']]=t;s.D[an['name']]=max(v[0][-1] for q in t.values() for v in q.values())
        s.tag=json.load(open(tags));s.name=np.array(['']*len(s.P),dtype='U24')
        for n,a,b in s.tag:s.name[a:b]=n
    def grow(s,k,t):
        m=s.cl[k].get('grow') or {};o={}
        for b,q in (m.items() if isinstance(m,dict) else m):
            q=np.array(q,float);o[b]=float(np.interp(t,q[:,0],q[:,1]))
        return o
    def mats(s,k,t):
        M=np.zeros((len(s.N),4,4));g=s.grow(k,t)
        for i in s.od:
            x=s.N[i];p=np.array(x.get('translation',[0,0,0]),float);q=np.array(x.get('rotation',[0,0,0,1]),float);z=np.array(x.get('scale',[1,1,1]),float)
            for pa,(ti,v) in s.tr[k].get(i,{}).items():
                if len(ti)>1:
                    k1=min(max(np.searchsorted(ti,t),1),len(ti)-1);f=np.clip((t-ti[k1-1])/max(ti[k1]-ti[k1-1],1e-6),0,1);a,b=v[k1-1],v[k1]
                else:a=b=v[0];f=0
                if pa=='rotation':b=b if a@b>=0 else -b;q=a*(1-f)+b*f;q/=np.linalg.norm(q)
                elif pa=='translation':p=a*(1-f)+b*f
                else:z=a*(1-f)+b*f
            if s.nm[i] in g:z=z*g[s.nm[i]]
            L=np.eye(4);L[:3,:3]=qm(q)*z;L[:3,3]=p;M[i]=M[s.par[i]]@L if s.par[i]>=0 else L
        return M
    def pose(s,k,t):
        M=s.mats(k,t);B=np.stack([M[j] for j in s.jo])@s.IB;return np.einsum('vj,vjab,vb->va',s.W,B[s.J],np.c_[s.P,np.ones(len(s.P))])[:,:3]
    def vis(s,k,t):return [z for z in s.cl[k]['vis'] if z[0]<=t+1e-6][-1][1]
def stretch(s,step=.1,lim=2.6):
    E=np.vstack([s.I[:,[0,1]],s.I[:,[1,2]],s.I[:,[2,0]]]);E=np.unique(np.sort(E,1),axis=0);uv=s.uv*np.array([2048,1856.]);u=np.linalg.norm(uv[E[:,0]]-uv[E[:,1]],axis=1);out={}
    for k in s.tr:
        for t in np.arange(0,s.D[k]+1e-6,step):
            Y=s.pose(k,t);on=set(s.vis(k,t))|{0};l=np.linalg.norm((Y[E[:,0]]-Y[E[:,1]])[:,:2],axis=1);m=np.isin(s.S[E[:,0]],list(on))
            for n in np.unique(s.name[E[m,0]]):
                q=m&(s.name[E[:,0]]==n)&(u>4);r=l[q]/u[q];md=np.median(r);w=r>lim*md
                if w.sum()>=3:
                    c=Y[E[q][w][:,0]].mean(0);b=out.get((k,n));v=(int(w.sum()),round(float(r.max()/md),1),round(float(t),2),[round(float(x),2) for x in c])
                    if b is None or v[0]>b[0]:out[(k,n)]=v
    return out
if __name__=='__main__':
    s=Sk()
    for (k,n),v in sorted(stretch(s,float(sys.argv[1]) if len(sys.argv)>1 else .1,float(sys.argv[2]) if len(sys.argv)>2 else 2.6).items(),key=lambda x:-x[1][0])[:60]:print(k,n,'늘어난 모서리',v[0],'가장',v[1],'배 때',v[2],'자리',v[3])
