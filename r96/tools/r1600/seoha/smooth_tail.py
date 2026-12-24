from see import *
from scipy.sparse import coo_matrix,diags
D='/tmp/w/h/seoha/';d=dict(np.load(D+'body1.npz'));V,F,L=d['V'],d['F'],d['L'];n=len(V)
w=np.zeros(n);tv=np.zeros(n,bool);tv[F[L==3]]=True
for q,R in(((.18,1.405,-.145),.055),((.167,1.298,-.139),.035),((.13,1.41,-.157),.03)):w=np.maximum(w,np.clip(1.6-1.6*np.linalg.norm(V-np.array(q),axis=1)/R,0,1))
w*=tv;e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr();A.data[:]=1;M=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
for i in range(12):V=V+(w*(.55 if i%2==0 else -.25))[:,None]*(M@V-V)
d['V']=V;np.savez(D+'body2.npz',**d)
# rulers for the hand and arm
def grid(img,y0,u0,sc,lab):
    from PIL import ImageDraw
    im=Image.open(img);dr=ImageDraw.Draw(im);W,H=im.size
    return im
gl=np.isin(L,[5]);p=V[np.unique(F[gl])];print('GL bbox',p.min(0),p.max(0))
gr=np.isin(L,[6]);q=V[np.unique(F[gr])];print('GR bbox',q.min(0),q.max(0))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
N,_=smoothn(V,F)
fig,ax=plt.subplots(1,3,figsize=(21,9))
for a,(i,j,s) in zip(ax,((2,1,0),(0,1,2),(0,2,1))):
    m=(p[:,1]<1.02);k=np.unique(F[gl]);k=k[m];front=N[k][:,s]>0 if s==0 else N[k][:,s]>0
    a.scatter(V[k][front,i],V[k][front,j],c=N[k][front][:,(s+1)%3],s=9,cmap='coolwarm');a.set_aspect('equal');a.grid(True,lw=.5);a.set_xticks(np.arange(*[(-.06,.2,.01),(.36,.52,.01),(.36,.52,.01)][[2,0,0].index(i) if i==2 else 1],) if 0 else a.get_xticks());a.minorticks_on();a.grid(True,which='minor',lw=.2);a.set_title('zyx'[2-i]+' vs '+'xyz'[j])
plt.tight_layout();plt.savefig('/tmp/w/s/hand.png',dpi=70)
