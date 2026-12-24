"""bb.py 번호 : 조각마다 카드 평면에서 차지하는 자리(m)"""
import sys,json,struct,numpy as np
n=sys.argv[1];d=open(f'/tmp/b2/{n}/out/root.glb','rb').read();L=struct.unpack('<I',d[12:16])[0];g=json.loads(d[20:20+L]);b=d[28+L:];a=g['accessors'][g['meshes'][0]['primitives'][0]['attributes']['POSITION']];v=g['bufferViews'][a['bufferView']];P=np.frombuffer(b,np.float32,a['count']*3,v['byteOffset']).reshape(-1,3)
for t,i,j in json.load(open(f'/tmp/b2/{n}/tags.json')):
    if len(sys.argv)>2 and not any(q in t for q in sys.argv[2:]):continue
    q=P[i:j];print(t,j-i,'x',q[:,0].min().round(2),q[:,0].max().round(2),'y',q[:,1].min().round(2),q[:,1].max().round(2),'z',q[:,2].min().round(2),q[:,2].max().round(2))
