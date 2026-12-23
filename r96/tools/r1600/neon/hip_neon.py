# hips and thighs under the skirt: a smooth shell just below the armour and inside the cloth (as hip.py for Seoha)
from see import *
from parts import adj
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
from scipy.spatial import cKDTree
D='/tmp/w/h/neon/';d=dict(np.load(D+'sub.npz'));L=np.load(D+'L.npy');V,F,src,bar=d['V'].copy(),d['F'],d['src'],d['bar'];c=V[F].mean(1);x,y,z=c.T
fn0=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);fn0/=np.linalg.norm(fn0,axis=1)[:,None]+1e-15;rad=c*np.array([1,0,1.]);rad/=np.linalg.norm(rad,axis=1)[:,None]
for t in(10,11):
    dd,_=cKDTree(c[L==t]).query(c);q=(L==1)&(dd<.03)&((fn0*rad).sum(1)<.1)&(y>.83)&(y<.97)&(np.abs(x)>.11);L[q]=t;print('tasset inside',q.sum())
for t in(7,8):
    dd,_=cKDTree(c[L==t]).query(c);q=(L==1)&(dd<.014)&(y>1.355)&(np.abs(x)>.085);L[q]=t;print('collar plate',q.sum())
rm=(L==1)&((fn0*rad).sum(1)<-.1)&(y>.85)&(y<.975)&(np.abs(x)>.105)
rm|=(L==1)&(y>.80)&(y<.935)&(np.abs(x)<.17)&(z<.06)
def isl(sel,minf):
    k=np.flatnonzero(sel);f=F[k];_,g=np.unique(f,return_inverse=True);g=g.reshape(-1,3);M=coo_matrix((np.ones(len(f)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),(g.max()+1,)*2);_,l=cc(M,directed=False);ct=np.bincount(l[g[:,0]]);return k[ct[l[g[:,0]]]<minf]
keep=~rm;q=isl((L==1)&keep,200);keep[q]=False;print('removed',(~keep).sum())
F,L,src,bar=F[keep],L[keep],src[keep],bar[keep];N,fn=smoothn(V,F);un=fn/(np.linalg.norm(fn,axis=1)[:,None]+1e-15)
def dist(lab,O,Dr,outer):
    k=np.flatnonzero(L==lab);bvh(V[F[k]]);t,h=cast(O,Dr,.4);ok=(h>=0)&(t<.399);r=np.where(ok,t,np.nan);s=np.where(ok,(un[k][np.maximum(h,0)]*Dr).sum(1),0);return np.where((s>0) if outer else (s<0),r,np.nan) if outer is not None else r
def inpaint(R,cap,it=4000):
    m=np.isnan(R);W=np.where(m,np.nanmean(R),R)
    for _ in range(it):
        p=np.pad(W,((1,1),(0,0)),mode='edge');A=.25*(p[2:]+p[:-2]+np.roll(W,1,1)+np.roll(W,-1,1));W=np.where(m,np.minimum(A,cap),R)
    return W
nv=[];nf=[];b0=len(V)
def loft(P0,P1,ys,na,limit,name,floor=lambda o,dr:np.zeros(len(o)),inset=.003):
    """P0->P1 axis, rays level with the ground"""
    th=np.arange(na)/na*2*np.pi;O=np.stack([P0+(P1-P0)*((yy-P0[1])/(P1[1]-P0[1])) for yy in ys]);Dr=np.stack([np.sin(th),0*th,np.cos(th)],1);oo=np.repeat(O,na,0);dd=np.tile(Dr,(len(ys),1))
    R=dist(1,oo,dd,True).reshape(len(ys),na);C=dist(0,oo,dd,None).reshape(len(ys),na);C=np.where(np.isnan(C),.4,C)-.007;fl_=floor(oo,dd).reshape(len(ys),na);C=np.where(C<.8*fl_,np.maximum(C,fl_),C);lim=limit(oo,dd).reshape(len(ys),na);R=np.where(R>lim,np.nan,R);R=np.where(R>C,np.nan,R);print(name,'known %.2f'%(1-np.isnan(R).mean()));W=np.minimum(np.maximum(inpaint(R,np.minimum(C,lim)),floor(oo,dd).reshape(len(ys),na)*np.isnan(R)),np.minimum(C,lim))-inset
    for _ in range(2):p=np.pad(W,((1,1),(0,0)),mode='edge');W=np.minimum(W,.5*W+.125*(p[2:]+p[:-2]+np.roll(W,1,1)+np.roll(W,-1,1)))
    P=(oo+dd*W.reshape(-1,1));s=b0+sum(map(len,nv));nv.append(P)
    f=[]
    for i in range(len(ys)-1):
        for j in range(na):a=s+i*na+j;b_=s+i*na+(j+1)%na;e=a+na;g=b_+na;f+=[[a,b_,g],[a,g,e]]
    nf.append(np.array(f));return P
hip,kne=np.array([.088,.850,.002]),np.array([.100,.470,.010])
for s in(1,-1):
    m=np.array([s,1,1.]);loft(hip*m,kne*m,np.linspace(.60,.900,12),24,lambda o,dr:np.where(dr[:,0]*s<-1e-3,(np.abs(o[:,0])+.002)/np.maximum(np.abs(dr[:,0]),1e-3),.4),'thigh %+d'%s,lambda o,dr:np.interp(o[:,1],[.60,.72,.85,.90],[.066,.074,.082,.070]))
loft(np.array([0,.80,.0]),np.array([0,1.0,.012]),np.linspace(.866,.985,7),36,lambda o,dr:np.full(len(o),.4),'pelvis',lambda o,dr:1/np.sqrt((dr[:,0]/np.interp(o[:,1],[.80,.87,.93,.985],[.168,.166,.150,.128]))**2+(dr[:,2]/np.interp(o[:,1],[.80,.87,.93,.985],[.112,.112,.104,.092]))**2))
V2=np.r_[V,np.concatenate(nv)];F2=np.concatenate(nf)
# outward faces
g=V2[F2];n=np.cross(g[:,1]-g[:,0],g[:,2]-g[:,0]);cen=g.mean(1);ax=np.where(np.arange(len(F2))<len(nf[0]),1,np.where(np.arange(len(F2))<2*len(nf[0]),-1,0));o=np.c_[.09*ax,cen[:,1],np.full(len(F2),.014)];fl=((cen-o)*n).sum(1)<0;F2[fl]=F2[fl][:,[0,2,1]]
kb=np.flatnonzero((L==1)&(V[F].mean(1)[:,1]<.86)&(V[F].mean(1)[:,1]>.55));tr=cKDTree(V[F[kb]].mean(1));sr=src[kb[tr.query(cen)[1]]]
FA=np.r_[F,F2];LA=np.r_[L,np.full(len(F2),1)];sA=np.r_[src,sr];bA=np.r_[bar,np.full((len(F2),3,3),1/3)]
import fix_fill
FA,LA,sA,bA,st=fix_fill.fill(V2,FA,LA,sA,bA,only=lambda P:np.abs(P.mean(0)[0])>.09 and P.mean(0)[1]>1.18,lab=1,maxn=140);print('body fills',[(a,*np.round(b,2)) for a,b in st])
u=np.unique(FA);re=-np.ones(len(V2),int);re[u]=np.arange(len(u));np.savez(D+'body1.npz',V=V2[u],F=re[FA],L=LA,src=sA,bar=bA);print('body1',len(u),len(FA))
pal=np.array([[.9,.85,.65],[.35,.45,.8]]+[[.5]*3]*10)
if __name__=='__main__':
    F1=re[FA];V1=V2[u];P2=np.array([[.95,.9,.65],[.35,.5,.9],[.95,.6,.5],[.7,.25,.75],[.9,.9,.95],[.9,.45,.2],[.9,.45,.2],[.2,.85,.4],[.2,.85,.4],[.95,.2,.3],[.2,.8,.85],[.2,.8,.85]])
    rows=[]
    for i,(ls,vw) in enumerate([((1,),[(a_,e_,.75,(0,1.12,0)) for a_,e_ in((0,5),(60,5),(110,5),(180,5),(-60,5),(180,35))]),((1,5,6),[(a_,e_,.75,(0,1.12,0)) for a_,e_ in((0,5),(60,5),(110,5),(180,5),(-60,5),(180,35))]),(range(12),[(a_,e_,1.0,(0,1.2,0)) for a_,e_ in((0,5),(60,5),(110,5),(180,5),(-60,5),(0,-35))])]):
        k=np.isin(LA,list(ls));clay(V1,F1[k],P2[LA[k]],vw,f'/tmp/w/s/a{i}.jpg',W=340,H=340,cols=6);rows.append(np.array(Image.open(f'/tmp/w/s/a{i}.jpg')))
    Image.fromarray(np.concatenate(rows)).save('/tmp/w/s/a.jpg',quality=88)
