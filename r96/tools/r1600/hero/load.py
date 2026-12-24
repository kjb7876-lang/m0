# load one hero's original model: python3 load.py seoha -> /tmp/w/h/<hero>/raw.npz + textures, and a first look
import sys,os;sys.path[:0]=['/tmp/w/rig','/tmp/w/tex']
import numpy as np
from glb import Glb
hero=sys.argv[1];D=f'/tmp/w/h/{hero}';os.makedirs(D,exist_ok=True)
g=Glb(f'/tmp/w/src1024/{hero}-3d.glb');j=g.j
for k,m in enumerate(j['meshes']):
    for p in m['primitives']:
        a=p['attributes'];print(k,{n:j['accessors'][i]['count'] for n,i in a.items()},{n:(j['accessors'][i]['componentType'],j['accessors'][i].get('normalized')) for n,i in a.items()})
for i in range(len(j['images'])):open(f'{D}/tex{i}.webp','wb').write(g.image(i))
print([ (n.get('name'),n.get('mesh'),n.get('skin'),n.get('translation'),n.get('scale')) for n in j['nodes']])
