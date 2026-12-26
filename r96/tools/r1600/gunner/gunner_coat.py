# The lower half of the gunner's coat, shared by the model, the weights and the paint. Heights are metres above the floor, angles run from the chest (0) round to the spine (pi).
# From behind the old art shows one long coat without a waist seam: a slit from the thigh down opens like an upside-down V, the hem lies below the knee and hangs lower toward the open front.
import numpy as np
T0=np.radians(35.);TOP=1.034;SLIT=.745                    # front edge, upper edge (inside the jacket), where the back slit begins
_s=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def hem(u):
    """height of the hem from the front edge (u 0) to the middle of the back (u 1)"""
    u=np.asarray(u,float);return .286+.112*_s(.00,.40,u)+.062*_s(.36,.70,u)-.050*_s(.64,.95,u)          # R2901: four long points, two in front and two beside the slit, instead of one even hem
def slit(h):
    """how far the back edge has moved away from the spine at this height (radians)"""
    d=np.clip((SLIT-np.asarray(h,float))/(SLIT-.43),0,.86);return np.radians(14.5)*d**1.15
def pull(h):return .115*np.clip((1.012-np.asarray(h,float))/.66,0,1)**1.05      # the open front draws the cloth round to the back on its way down
def ang(u,h):
    """angle of the panel line u at height h"""
    a=T0+(np.pi-T0)*np.asarray(u,float);te=np.pi-slit(h);a=T0+(a-T0)*(te-T0)/(np.pi-T0);return a+pull(h)*(te-a)
def line(a,h):
    """which panel line passes the angle a (0..pi) at height h: the inverse of ang"""
    te=np.pi-slit(h);p=pull(h);b=(np.asarray(a,float)-p*te)/(1-p);return (b-T0)/(te-T0)
def soften(V,F,P,pn,CN):
    """where the jacket runs into the long skirt, and down the spine above the slit, both sheets take one shared, blurred normal: no line shows where they meet"""
    from scipy.spatial import cKDTree
    k=np.flatnonzero(np.isin(P,[pn.index(t) for t in('coat','skirtL_out','skirtR_out')]));jac=P[k]==pn.index('coat');X=V[F[k]];c=X.mean(1);fn=np.cross(X[:,1]-X[:,0],X[:,2]-X[:,0]);ar=np.linalg.norm(fn,axis=1);fn=fn/(ar[:,None]+1e-15)
    rd=c*[1,0,1];rd/=np.linalg.norm(rd,axis=1)[:,None]+1e-9;see=((fn*rd).sum(1)>.35)&(np.abs(c[:,0])<.21)&np.where(jac,c[:,1]>1.014,c[:,1]<1.022);t=cKDTree(c[see]);sf,sa=fn[see],ar[see]
    Q=X.reshape(-1,3);n=CN[k].reshape(-1,3).copy();mid=np.abs(Q[:,0])<.21;w=np.maximum(mid*np.exp(-((Q[:,1]-1.017)/.030)**2),(Q[:,2]<0)*np.exp(-(Q[:,0]/.012)**2)*_s(SLIT-.01,SLIT+.03,Q[:,1])*_s(1.10,1.04,Q[:,1]))
    o=np.repeat(~((fn*rd).sum(1)>.2),3);w[o]=0;j=np.flatnonzero(w>.02);d,i=t.query(Q[j],40);g=sa[i]*np.exp(-(d/.022)**2);m=(sf[i]*g[...,None]).sum(1);m/=np.linalg.norm(m,axis=1)[:,None]+1e-12;n[j]=n[j]*(1-w[j])[:,None]+m*w[j][:,None];n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
    CN=CN.copy();CN[k]=n.reshape(-1,3,3);return CN
