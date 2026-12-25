"""동작 하나에서 뼈마다 z 각(도)과 크기를 시각별로 찍는다: rot.py atk2S .86,.92 kA0,kA1 …"""
import json,struct,sys,numpy as np
b=open('/tmp/b2/18/out/root.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);bn=b[28+n:]
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];ct={5126:'<f4',5122:'<i2',5120:'i1',5123:'<u2',5121:'u1'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    o=v.get('byteOffset',0)+a.get('byteOffset',0);x=np.frombuffer(bn,ct,a['count']*k,o).reshape(-1,k).astype(float)
    if a.get('normalized'):x/={'<i2':32767,'i1':127,'<u2':65535,'u1':255}[ct]
    return x
A={a['name']:a for a in g['animations']};a=A[sys.argv[1]];T=[float(x) for x in sys.argv[2].split(',')];N=sys.argv[3].split(',')
nm=[x.get('name') for x in g['nodes']]
print('%6s'%'',*['%8.2f'%t for t in T])
for q in N:
    for c in a['channels']:
        if nm[c['target']['node']]!=q:continue
        p=c['target']['path'];s=a['samplers'][c['sampler']];t=acc(s['input'])[:,0];v=acc(s['output'])
        if p=='rotation':
            z=np.degrees(2*np.arctan2(v[:,2],v[:,3]));z=(z+180)%360-180
            print('%6s'%q,*['%8.1f'%np.interp(x,t,z) for x in T],'각')
        elif p=='translation':
            r=np.array(g['nodes'][c['target']['node']].get('translation',[0,0,0]));d=v-r
            print('%6s'%q,*['%4.2f,%4.2f'%(np.interp(x,t,d[:,0]),np.interp(x,t,d[:,1])) for x in T],'옮김')
        elif p=='scale':print('%6s'%q,*['%8.2f'%np.interp(x,t,v[:,1]) for x in T],'크기')
