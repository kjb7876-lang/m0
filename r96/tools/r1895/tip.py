"""tip.py <spec> "clip t1,t2,…" … [뼈=wpn] : 구운 동작에서 무기 끝·손·머리의 자리(m, 앞 x·위 y)와 무기 각도를 잰다. 영웅은 앞 1.2~1.9 m, 키 1.7 m 쯤"""
import sys,json,struct,math
import numpy as np
def load(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=b[20+n+8:];return J,B
def acc(J,B,i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];t={5126:np.float32,5123:np.uint16,5121:np.uint8,5122:np.int16,5120:np.int8}[a['componentType']];o=v.get('byteOffset',0)+a.get('byteOffset',0);x=np.frombuffer(B,t,a['count']*n,o).reshape(-1,n).astype(np.float64)
    if a.get('normalized'):x=x/{np.int16:32767.,np.int8:127.,np.uint16:65535.,np.uint8:255.}[t]
    return x
def qm(q):x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
class FK:
    def __init__(s,f):
        s.J,s.B=load(f);N=s.J['nodes'];s.nm={n.get('name'):i for i,n in enumerate(N)};s.par={}
        for i,n in enumerate(N):
            for c in n.get('children',()):s.par[c]=i
        s.an={a['name']:a for a in s.J['animations']}
    def pose(s,clip,t):
        N=s.J['nodes'];T={i:np.array(n.get('translation',(0,0,0)),float) for i,n in enumerate(N)};R={i:np.array(n.get('rotation',(0,0,0,1)),float) for i,n in enumerate(N)}
        a=s.an[clip]
        for c in a['channels']:
            p=a['samplers'][c['sampler']];k=acc(s.J,s.B,p['input'])[:,0];v=acc(s.J,s.B,p['output']);i=c['target']['node'];h=c['target']['path'];j=int(np.clip(np.searchsorted(k,t)-1,0,len(k)-1));j2=min(j+1,len(k)-1);u=0 if j2==j else np.clip((t-k[j])/(k[j2]-k[j]),0,1);a0,a1=v[j],v[j2]
            if h=='rotation':
                if a0@a1<0:a1=-a1
                q=a0*(1-u)+a1*u;R[i]=q/np.linalg.norm(q)
            elif h=='translation':T[i]=a0*(1-u)+a1*u
        W={}
        def w(i):
            if i in W:return W[i]
            r,p=qm(R[i]),T[i]
            if i in s.par:R0,p0=w(s.par[i]);r,p=R0@r,p0+R0@p
            W[i]=(r,p);return W[i]
        for i in range(len(N)):w(i)
        return {n:W[i] for n,i in s.nm.items()}
if __name__=='__main__':
    sp=sys.argv[1];f=FK(f'/tmp/bk/out/{sp}/k0.glb');ex=None
    def find(o):
        if isinstance(o,dict):
            if 'reach' in o and 'tails' in o:return o
            for v in o.values():
                r=find(v)
                if r:return r
        elif isinstance(o,list):
            for v in o:
                r=find(v)
                if r:return r
    ex=find({k:v for k,v in f.J.items() if k in('extras','scenes','nodes','asset','skins','meshes')});re_=ex['reach']
    for q in sys.argv[2:]:
        c,ts=q.split()
        for t in map(float,ts.split(',')):
            W=f.pose(c,t);o=[]
            for n in ('wpn','head','hips',*[x for x in re_ if x[:3]=='arm' and x[3:] not in('R','L') or x in('handR','handL')]):
                if n not in W:continue
                r,p=W[n];tp=p+r@np.array(re_[n]) if n in re_ else p;a=math.degrees(math.atan2(*(tp-p)[[1,0]])) if n in re_ else 0;o.append(f'{n} 손({p[0]:.2f},{p[1]:.2f}) 끝({tp[0]:.2f},{tp[1]:.2f}) 각{a:.0f}')
            print(c,t,' | '.join(o))
