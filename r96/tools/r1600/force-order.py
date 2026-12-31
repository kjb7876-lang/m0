# R4150 실제 사람의 베기를 재는 자. 쓰기: python3 -I force-order.py <glb 폴더> (02_07·02_08·02_09-swordplay_skeleton.glb, CMU mocap 을 뼈대 glb 로 바꾼 것. 원본 자료는 저장소에 넣지 않는다)
# 골반·가슴·위팔·손·(손목→손가락 끝 방향) 이 가장 빨라지는 때(손 기준 ms)
import json,struct,sys,numpy as np
def q2m(q):
    x,y,z,w=np.moveaxis(q,-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def load(p,fps=60):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];t={5126:'<f4',5122:'<i2',5121:'u1',5123:'<u2',5120:'i1'}[a['componentType']]
        o=v.get('byteOffset',0)+a.get('byteOffset',0);d=np.dtype(t);st=v.get('byteStride') or d.itemsize*c
        r=np.stack([np.frombuffer(B,d,c,o+k*st) for k in range(a['count'])]).astype(float)
        if a.get('normalized'):r=r/{'<i2':32767,'u1':255,'<u2':65535,'i1':127}[t]
        return r
    N=g['nodes'];par=[-1]*len(N)
    for i,x in enumerate(N):
        for c in x.get('children',[]):par[c]=i
    A=g['animations'][0];T=max(acc(s['input'])[-1,0] for s in A['samplers']);t=np.arange(0,T+1e-6,1/fps);F=len(t)
    tr=[np.tile(np.array(x.get('translation',[0,0,0]),float),(F,1)) for x in N];ro=[np.tile(np.array(x.get('rotation',[0,0,0,1]),float),(F,1)) for x in N]
    for c in A['channels']:
        s=A['samplers'][c['sampler']];ti=acc(s['input'])[:,0];v=acc(s['output']);k=c['target']['node']
        if c['target']['path']=='rotation':
            v=v.copy()
            for i in range(1,len(v)):
                if (v[i]*v[i-1]).sum()<0:v[i]*=-1
        elif c['target']['path']!='translation':continue
        o=np.stack([np.interp(t,ti,v[:,j]) for j in range(v.shape[1])],-1)
        if c['target']['path']=='rotation':ro[k]=o/np.linalg.norm(o,axis=1,keepdims=True)
        else:tr[k]=o
    P=[None]*len(N);R=[None]*len(N)
    def go(i):
        if P[i] is not None:return
        r=q2m(ro[i]);p=par[i]
        sc=np.array(N[i].get('scale',[1,1,1]),float)
        if p<0:P[i]=tr[i];R[i]=r*sc
        else:go(p);P[i]=P[p]+np.einsum('nij,nj->ni',R[p],tr[i]);R[i]=R[p]@(r*sc)
    for i in range(len(N)):go(i)
    return dict(name=[x.get('name','') for x in N],par=par,P=np.array(P),R=np.array(R),t=t)
from numpy.linalg import norm
def ang(R,hz=60):
    d=np.einsum('nji,njk->nik',R[:-1],R[1:]);return np.degrees(np.arccos(np.clip((np.trace(d,axis1=1,axis2=2)-1)/2,-1,1)))*hz
def norm3(R):return R/norm(R,axis=1,keepdims=True)
def sm(x,k=2):
    w=np.hanning(2*k+3)[1:-1];w/=w.sum();return np.convolve(np.pad(x,k,mode='edge'),w,'valid')
for f in ['02_07','02_08','02_09']:
    m=load(f'{sys.argv[1]}/{f}-swordplay_skeleton.glb');n=m['name'];P=m['P'];R=m['R'];ix=n.index
    for s in 'rl':
        h=P[ix(s+'hand')];rt=P[ix('root')];v=sm(norm(np.diff(h-rt,axis=0),axis=1)*60)
        A={k:sm(ang(norm3(R[ix(j)]))) for k,j in [('골반','root'),('가슴','thorax'),('위팔',s+'humerus'),('손',s+'hand')]}
        fw=sm(norm(np.diff(rt[:,[0,2]],axis=0),axis=1)*60)
        for i in range(12,len(v)-12):
            if v[i]==v[i-12:i+13].max() and v[i]>3:
                a,b=max(0,i-24),min(len(v),i+10);o=[]
                for k,x in A.items():
                    j=a+int(np.argmax(x[a:b]));o.append(f'{k} {round((j-i)*1000/60):+4d}ms {x[j]:4.0f}')
                j=a+int(np.argmax(fw[a:b]));o.append(f'전진 {round((j-i)*1000/60):+4d}ms {fw[j]:.1f}')
                # 손이 최고의 10% 를 넘은 때(시작) 와 끝
                q=i
                while q>0 and v[q]>.25*v[i]:q-=1
                e=i
                while e<len(v)-1 and v[e]>.25*v[i]:e+=1
                print(f,s,f'{i/60:5.2f}s 손 {v[i]:.1f}m/s 시작 {round((q-i)*1000/60):+d} 끝 {round((e-i)*1000/60):+d} |',' | '.join(o))
