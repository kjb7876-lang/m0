# small repairs of the rest shape that keep the triangles and the atlas: hem line, fins at the waist
from paintlib import *
d=dict(np.load('/tmp/w/rig/seoha-rig.npz'));V,F,L=d['V'].copy(),d['F'],d['L'];x,y,z=V.T
vb=np.unique(F[L==1]);vb=vb[(y[vb]>.84)&(y[vb]<1.0)&(np.abs(x[vb])>.082)&(z[vb]>.055)];print('fins',len(vb));V[vb,0]=np.sign(x[vb])*.080;V[vb,2]=np.minimum(z[vb],.085)
vs=np.unique(F[L==0]);vs=vs[(np.abs(x[vs])<.0675)&(y[vs]>.86)&(y[vs]<.95)&(z[vs]>.09)];print('stray',len(vs));V[vs,2]-=.03
d['V']=V;np.savez('/tmp/w/rig/seoha-clean.npz',**d)
from holes import close
UV=np.load('/tmp/w/tex/seoha-uv.npy');d,UV=close(np.load('/tmp/w/rig/seoha-clean.npz'),UV);np.savez('/tmp/w/rig/seoha-clean.npz',**d);np.save('/tmp/w/tex/seoha-uv-final.npy',UV)
