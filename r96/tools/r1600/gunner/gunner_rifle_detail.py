# lights
def light(name,wide):
    """a tube: deep colour at the rim, white hot in the middle"""
    k=mat==MAT[name];g=np.clip(nz if False else np.abs(nz)*.75+nx*.25,0,1);c_=mix(np.broadcast_to(C_(.01,.40,.52),(n,3)),np.broadcast_to(C_(.10,.86,.95),(n,3)),ss(.05,.55,g));c_=mix(c_,np.broadcast_to(C_(.86,1.,1.),(n,3)),ss(.55,.98,g)*wide);col[k]=c_[k];emi[k]=(c_*np.clip(.55+.45*g,0,1)[:,None])[k];rough[k]=.25
light('teal',.80);light('glass',.90)
k=mat==MAT['core'];g=np.clip(np.abs(nz)*.8+nx*.45+.05,0,1);sw=np.abs(np.sin((y*46+x*30+.9*n1)*np.pi));c_=mix(np.broadcast_to(C_(.03,.22,.80),(n,3)),np.broadcast_to(C_(.12,.62,1.),(n,3)),ss(.0,.45,g));c_=mix(c_,np.broadcast_to(C_(.55,.95,1.),(n,3)),ss(.35,.80,g)*.85);c_=mix(c_,np.broadcast_to(C_(1.,1.,1.),(n,3)),ss(.74,.98,g));c_=mix(c_,np.broadcast_to(C_(.85,1.,1.),(n,3)),np.exp(-(sw/.16)**2)*.45);col[k]=c_[k];emi[k]=(c_*.95)[k];rough[k]=.12
