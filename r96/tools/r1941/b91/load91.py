"""환도 영웅 몸(R1583)과 조선 환도를 날것에서 읽는다"""
import sys,json,io,numpy as np;sys.path[:0]=['/tmp/s91','/tmp/h3','/tmp/kn4']
import kit;from kit import nz,smooth
from PIL import Image
D='/tmp/s91/raw/';me=json.load(open(D+'meta.json'));f=lambda n,k,t=np.float32:np.fromfile(D+n+'.bin',t).reshape(-1,k)
JN=me['joints'];I0=np.linalg.inv(np.array(me['ibm']).reshape(-1,4,4).transpose(0,2,1));NP={n:np.array(v['m']).reshape(4,4).T[:3,3] for n,v in me['nodes'].items()}
A=np.array(me['prims'][0]['world']).reshape(4,4).T if False else None
V=f('0_POSITION',3).astype(float);s=(NP['Head_Hood']-NP['Pelvis'])[1]/(I0[JN.index('Head_Hood')][1,3]-I0[JN.index('Pelvis')][1,3]);o=NP['Pelvis']-I0[JN.index('Pelvis')][:3,3]*s;V=V*s+o
N=nz(f('0_NORMAL',3).astype(float));UV=f('0_TEXCOORD_0',2).astype(float);wi=f('0_JOINTS_0',4).astype(int);ww=f('0_WEIGHTS_0',4).astype(float);ww/=ww.sum(1,keepdims=True);F=np.fromfile(D+'0_idx.bin',np.uint32).reshape(-1,3).astype(int)
TEX=Image.open(D+'0_tex.webp').convert('RGB')
if __name__=='__main__':
    print(V.min(0),V.max(0),len(V),len(F),TEX.size,UV.min(0),UV.max(0));from collections import Counter
    c=Counter()
    for i in range(4):
        for j,w in zip(wi[:,i],ww[:,i]):
            if w>.3:c[JN[j]]+=1
    print(c.most_common())
    R=kit.Rig();R.add('root',(0,0,0),(0,.1,0));W=[{'root':1.}]*len(V)
    class M:SET=None
    M=M();M.arrays=lambda:(V,N,UV,np.tile([.72,.72,.72,.2],(len(V),1)),W,F);b=io.BytesIO();TEX.save(b,'PNG',compress_level=1)
    print(kit.glb('/tmp/gt/s91/raw.glb',R,M,b.getvalue(),{'idle':([0,1.],{'root':(None,np.tile([0,0,0,1.],(2,1)))})},dict(clips=dict(idle=dict(loop=1)),chains=[],tails={},cols=[],kick={},reach={})))
