"""chk.py : 압축 전 GLB(root.glb)에서 숫자 아닌 값, 넓이 없는 면, 뼈 무게 합, 동작 수를 센다"""
from paths34 import OUT9,ART9,HERE9
import json,struct,numpy as np,sys
b=open(sys.argv[1] if len(sys.argv)>1 else OUT9+'/root.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);d=b[20+n+8:]
T={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'};K=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);k=K[a['type']];t=np.dtype(T[a['componentType']]);s=v.get('byteStride',0)
    if s and s!=k*t.itemsize:return np.stack([np.frombuffer(d,t,k,o+r*s) for r in range(a['count'])])
    return np.frombuffer(d,t,a['count']*k,o).reshape(-1,k)
bad=sum(int((~np.isfinite(acc(i))).sum()) for i,a in enumerate(j['accessors']) if a['componentType']==5126);z=0;f=0;vn=0;w=0
for m in j['meshes']:
    for p in m['primitives']:
        P=acc(p['attributes']['POSITION']).astype(float);I=acc(p['indices']).reshape(-1,3).astype(int);A=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1)/2;z+=int((A<1e-12).sum());f+=len(I);vn+=len(P)
        if 'WEIGHTS_0' in p['attributes']:
            W=acc(p['attributes']['WEIGHTS_0']).astype(float);a=j['accessors'][p['attributes']['WEIGHTS_0']];W=W/{5121:255,5123:65535}.get(a['componentType'],1);w+=int((abs(W.sum(1)-1)>.02).sum())
print('숫자 아닌 값',bad,'넓이 없는 면',z,'무게 합 어긋남',w,'꼭짓점',vn,'면',f,'뼈',len(j['skins'][0]['joints']),'동작',len(j['animations']),[a['name'] for a in j['animations']][:3])
