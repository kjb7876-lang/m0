# final mesh + skeleton + sword -> raw arrays for pack.mjs
import sys,json;sys.path.insert(0,'/tmp/w/rig')
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
S=16384.
def smooth(V,F,ang=48):
    """auto smooth: corners joined across edges flatter than ang share one normal"""
    a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]];fn=np.cross(b-a,c-a);A=np.linalg.norm(fn,axis=1);n=fn/(A[:,None]+1e-20);nf=len(F);E={}
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);fi=np.tile(np.arange(nf),3);ci=np.repeat(np.arange(3),nf);k=np.sort(e,1);o=np.lexsort((k[:,1],k[:,0]));k,e,fi,ci=k[o],e[o],fi[o],ci[o]
    same=(k[1:]==k[:-1]).all(1);i=np.flatnonzero(same);j=i+1;ok=(n[fi[i]]*n[fi[j]]).sum(1)>np.cos(np.radians(ang));i,j=i[ok],j[ok]
    cor=lambda t,v:fi[t]*3+np.where(F[fi[t],0]==v,0,np.where(F[fi[t],1]==v,1,2));R=np.concatenate([cor(i,k[i,0]),cor(i,k[i,1])]);C=np.concatenate([cor(j,k[i,0]),cor(j,k[i,1])])
    _,g=connected_components(coo_matrix((np.ones(len(R)),(R,C)),shape=(nf*3,nf*3)),directed=False)
    # angle weights
    P=V[F];w=np.zeros((nf,3))
    for t in range(3):
        u=P[:,(t+1)%3]-P[:,t];v=P[:,(t+2)%3]-P[:,t];w[:,t]=np.arccos(np.clip((u*v).sum(1)/(np.linalg.norm(u,axis=1)*np.linalg.norm(v,axis=1)+1e-20),-1,1))
    N=np.zeros((g.max()+1,3));np.add.at(N,g,np.repeat(n,3,0)*w.reshape(-1,1));N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-20;return N[g].reshape(nf,3,3)
def prim(V,CN,UV,F,o,w,name,rigid=False):
    p=np.round(V*S).astype(int);assert np.abs(p).max()<32767
    _,on=np.unique(p,axis=0,return_inverse=True);g=on.reshape(-1)[F];ok=(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,2]!=g[:,0]);F,CN,UV=F[ok],CN[ok],UV[ok]   # faces that vanish on the file's grid
    q=np.round(CN*127).astype(int).reshape(-1,3);u=np.round(np.clip(UV,0,1)*65535).astype(int).reshape(-1,2);k=np.concatenate([F.reshape(-1,1),q,u],1);U_,ix=np.unique(k,axis=0,return_inverse=True);vi=U_[:,0];ix=ix.reshape(-1,3)
    ix=ix[(ix[:,0]!=ix[:,1])&(ix[:,1]!=ix[:,2])&(ix[:,2]!=ix[:,0])]
    if rigid:
        rec=np.zeros(len(U_),dtype=[('p','<i2',4),('n','i1',4),('uv','<u2',2)]);rec['p'][:,:3]=p[vi];rec['n'][:,:3]=U_[:,1:4];rec['uv']=U_[:,4:6]
        rec.tofile(f'/tmp/w/out/{name}.vtx');ix.astype('<u4').tofile(f'/tmp/w/out/{name}.idx');return dict(name=name,verts=len(U_),tris=len(ix),stride=16,parent='Weapon',min=[int(x) for x in rec['p'][:,:3].min(0)],max=[int(x) for x in rec['p'][:,:3].max(0)])
    W=np.array(w,float)[vi];W/=W.sum(1,keepdims=True);W8=np.floor(W*255).astype(int);r=255-W8.sum(1);od=np.argsort(-(W*255-W8),1)
    for t in range(4):m=r>t;W8[np.flatnonzero(m),od[m,t]]+=1
    J=np.array(o)[vi].astype(int);J=np.where(W8>0,J,0)
    n=len(U_);rec=np.zeros(n,dtype=[('p','<i2',4),('n','i1',4),('uv','<u2',2),('j','u1',4),('w','u1',4)]);rec['p'][:,:3]=p[vi];rec['n'][:,:3]=U_[:,1:4];rec['uv']=U_[:,4:6];rec['j']=J;rec['w']=W8
    rec.tofile(f'/tmp/w/out/{name}.vtx');ix.astype('<u4').tofile(f'/tmp/w/out/{name}.idx');return dict(name=name,verts=n,tris=len(ix),min=[int(x) for x in rec['p'][:,:3].min(0)],max=[int(x) for x in rec['p'][:,:3].max(0)])
ARMS=dict(slayer=('sword-closed','sword',None),neon=('neon-spear','spear','neon_cfg'))     # hero -> mesh file, primitive name, module with the grip numbers
def quat(R):
    from scipy.spatial.transform import Rotation as Q;return Q.from_matrix(R).as_quat()
if __name__=='__main__':
    hero=sys.argv[1] if len(sys.argv)>1 else 'slayer'
    d=np.load(f'/tmp/w/rig/{hero}-clean.npz');V,F=d['V'],d['F'];UV=np.load(f'/tmp/w/tex/{hero}-uv-final.npy' if hero!='slayer' else f'/tmp/w/tex/{hero}-uv.npy');names=[str(n) for n in d['names']];par=[int(x) for x in d['par']];pos=d['pos'];R=d['R']
    P2,R2=pos,R;prims=[prim(V,smooth(V,F),UV,F,d['o'],d['w'],'body')]
    if hero in ARMS:
        # the sword hangs on its own bone below the right hand (rest: closed fist round the handle). it is steel: a plain mesh, no skinning
        file,part,cfg=ARMS[hero];s=np.load(f'/tmp/w/tex/{file}.npz')
        from ctrl import Ctrl,Rig
        sys.path.insert(0,'/tmp/w/h');rig=Rig(f'/tmp/w/rig/{hero}-clean.npz');c=Ctrl(rig,__import__(cfg).WEAPON if cfg else None);i=rig.ix['Weapon_Socket_R'];palm=np.array(c.w['palm'])*[-1,1,1];Wr=np.stack([[0,0,1.],[0,-1.,0],[1.,0,0]],1)
        names.append('Weapon');par.append(i);P2=np.r_[pos,(palm-Wr[:,1]*c.w['gR'])[None]];R2=np.r_[R,Wr[None]]
        prims.append(prim(s['V'],s['CN'],s['UV'],s['F'],None,None,part,rigid=True))
    nodes=[]
    for k,n in enumerate(names):
        p=par[k];t=P2[k] if p<0 else R2[p].T@(P2[k]-P2[p]);q=quat(R2[k] if p<0 else R2[p].T@R2[k]);nodes.append(dict(name=n,parent=p,t=[float(x) for x in t],q=[float(x) for x in q],ibm=[float(x) for x in np.r_[np.c_[R2[k].T/S,-R2[k].T@P2[k]],[[0,0,0,1]]].T.reshape(-1)]))
    json.dump(dict(hero=hero,scale=1/S,prims=prims,nodes=nodes),open(f'/tmp/w/out/{hero}.json','w'));print(prims)
