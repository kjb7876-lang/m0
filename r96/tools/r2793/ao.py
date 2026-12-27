"""굴곡마다 그늘(R2821): 칸으로 나눈 몸 둘레를 여러 쪽으로 더듬어, 가려진 만큼 점마다 어둡게 적는다(COLOR_0). 게임은 몸이 100화소 남짓이라 결보다 덩어리의 그늘이 형태를 말해 준다.
쓰기: shade(P,N,F) → 점마다 0~1. 이미 지은 모델에는 python ao.py <들어갈 glb> <나갈 glb> [세기]"""
import json,struct,sys
import numpy as np
def shade(P,N,F,k=1.,vox=.026,far=.36,nd=48,seed=3):
    P=np.asarray(P,float);N=np.asarray(N,float);F=np.asarray(F);rg=np.random.default_rng(seed)
    A,B,C=P[F[:,0]],P[F[:,1]],P[F[:,2]];w=np.linalg.norm(np.cross(B-A,C-A),axis=1);i=rg.choice(len(F),240000,p=w/w.sum());u,v=rg.random((2,len(i)));m=u+v>1;u[m],v[m]=1-u[m],1-v[m];S=A[i]+(B-A)[i]*u[:,None]+(C-A)[i]*v[:,None]
    lo=P.min(0)-far-vox*2;n=np.ceil((P.max(0)+far+vox*2-lo)/vox).astype(int)+1;G=np.zeros(n,bool);q=((S-lo)/vox).astype(int);G[tuple(q.T)]=1
    a=np.arange(nd)+.5;y=1-2*a/nd;t=np.pi*(1+5**.5)*a;D=np.stack([np.sqrt(1-y*y)*np.cos(t),y,np.sqrt(1-y*y)*np.sin(t)],1)
    c=N@D.T;W=np.clip(c-.12,0,None)*(1+.35*D[:,1]);oc=np.zeros(len(P));st=np.arange(.055,far,vox*.95);T=np.zeros((len(P),nd));o=P+N*.022
    for d in st[::-1]:   # 먼 데서 가까운 데로: 가장 가까운 가림이 남는다
        h=G[tuple(((o[:,None]+D[None]*d-lo)/vox).astype(int).transpose(2,0,1))];T=np.where(h,1-.75*d/far,T)
    oc=(T*W).sum(1)/np.maximum(W.sum(1),1e-9)
    # 이웃끼리 고르게(같은 자리의 점을 묶고 두 번 문지른다)
    _,g=np.unique(np.round(P,3),axis=0,return_inverse=True);g=g.ravel();E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);M=g.max()+1
    x=np.bincount(g,oc,M)/np.bincount(g,minlength=M)
    for _ in range(2):s=np.bincount(g[E[:,0]],x[g[E[:,1]]],M)+np.bincount(g[E[:,1]],x[g[E[:,0]]],M);cn=np.bincount(g[E[:,0]],minlength=M)+np.bincount(g[E[:,1]],minlength=M);x=np.where(cn>0,.5*x+.5*s/np.maximum(cn,1),x)
    a,b=np.quantile(x,[.04,.60]);u=np.clip((x-a)/(b-a+1e-6),0,1)[g];u=u*u*(3-2*u);up=.5+.5*N[:,1]
    return np.clip((1-.66*k*u)*(1-.30*k*(1-up)),.17,1)**2.   # 점 빛깔은 선형이라 제곱해야 눈에 그만큼 어둡다
def read(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),bytearray(b[28+n:])
def arr(g,B,i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);x=np.frombuffer(bytes(B[o:o+a['count']*c*np.dtype(t).itemsize]),t);return x.reshape(-1,c)
def put(src,dst,k=1.):
    g,B=read(src);p=g['meshes'][0]['primitives'][0];at=p['attributes'];s=shade(arr(g,B,at['POSITION']),arr(g,B,at['NORMAL']),arr(g,B,p['indices']).reshape(-1,3),k);c=np.repeat(np.round(s*255).astype(np.uint8)[:,None],4,1);c[:,3]=255
    while len(B)%4:B.append(0)
    g['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':c.size,'target':34962});B+=c.tobytes();g['accessors'].append({'bufferView':len(g['bufferViews'])-1,'componentType':5121,'normalized':True,'count':len(c),'type':'VEC4'});at['COLOR_0']=len(g['accessors'])-1;g['buffers']=[{'byteLength':len(B)}]
    g['materials'][0]['name']='paint-ao'   # 게임은 이 이름을 보고 스스로 비추는 빛에도 그늘을 곱한다
    j=json.dumps(g,ensure_ascii=False).encode();j+=b' '*(-len(j)%4);open(dst,'wb').write(struct.pack('<III',0x46546c67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(B),0x4e4942)+bytes(B));return s
if __name__=='__main__':s=put(sys.argv[1],sys.argv[2],float((sys.argv+['1'])[3]));print(sys.argv[2].split('/')[-1],np.round(np.quantile(s,[.05,.25,.5,.75,.95]),2))
