# hips under the coat: the source has none (they were fused to the lining). A smooth shell is lofted just below the trousers and inside the lining; the shoulder openings under the pauldrons are closed
from see import *
from parts import adj
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
from scipy.spatial import cKDTree
import runpy
D='/tmp/w/h/seoha/';d=dict(np.load(D+'body3.npz'));DX=np.array([.016,0,0]);V=d['V']-DX;F,L,src,bar=d['F'],d['L'],d['src'],d['bar'];c=V[F].mean(1);x,y,z=c.T
rm=(L==1)&(y>.862)&(y<1.0)&((np.abs(x)>.105)|(z<.045))
rm|=(L==1)&(y>.80)&(y<1.0)&(z<-.02)
def isl(sel,minf):
    k=np.flatnonzero(sel);f=F[k];_,g=np.unique(f,return_inverse=True);g=g.reshape(-1,3);M=coo_matrix((np.ones(len(f)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),(g.max()+1,)*2);_,l=cc(M,directed=False);ct=np.bincount(l[g[:,0]]);return k[ct[l[g[:,0]]]<minf]
keep=~rm;q=isl((L==1)&keep,200);keep[q]=False;q=isl((L==0)&keep,60);keep[q]=False;print('removed',(~keep).sum())
F,L,src,bar=F[keep],L[keep],src[keep],bar[keep];N,fn=smoothn(V,F);un=fn/(np.linalg.norm(fn,axis=1)[:,None]+1e-15)
def dist(lab,O,Dr,outer):
    k=np.flatnonzero(L==lab);bvh(V[F[k]]);t,h=cast(O,Dr,.4);ok=(h>=0)&(t<.399);r=np.where(ok,t,np.nan);s=np.where(ok,(un[k][np.maximum(h,0)]*Dr).sum(1),0);return np.where((s>0) if outer else (s<0),r,np.nan) if outer is not None else r
def inpaint(R,cap,it=4000):
    m=np.isnan(R);W=np.where(m,np.nanmean(R),R)
    for _ in range(it):
        p=np.pad(W,((1,1),(0,0)),mode='edge');A=.25*(p[2:]+p[:-2]+np.roll(W,1,1)+np.roll(W,-1,1));W=np.where(m,np.minimum(A,cap),R)
    return W
nv=[];nf=[];b0=len(V)
def loft(P0,P1,ys,na,limit,name,inset=.003):
    """P0->P1 axis, rays level with the ground"""
    th=np.arange(na)/na*2*np.pi;O=np.stack([P0+(P1-P0)*((yy-P0[1])/(P1[1]-P0[1])) for yy in ys]);Dr=np.stack([np.sin(th),0*th,np.cos(th)],1);oo=np.repeat(O,na,0);dd=np.tile(Dr,(len(ys),1))
    R=dist(1,oo,dd,True).reshape(len(ys),na);C=dist(0,oo,dd,None).reshape(len(ys),na);C=np.where(np.isnan(C),.4,C)-.007;lim=limit(oo,dd).reshape(len(ys),na);R=np.where(R>lim,np.nan,R);R=np.where(R>C,np.nan,R);print(name,'known %.2f'%(1-np.isnan(R).mean()));W=np.minimum(inpaint(R,np.minimum(C,lim)),np.minimum(C,lim))-inset
    for _ in range(2):p=np.pad(W,((1,1),(0,0)),mode='edge');W=np.minimum(W,.5*W+.125*(p[2:]+p[:-2]+np.roll(W,1,1)+np.roll(W,-1,1)))
    P=(oo+dd*W.reshape(-1,1));s=b0+sum(map(len,nv));nv.append(P)
    f=[]
    for i in range(len(ys)-1):
        for j in range(na):a=s+i*na+j;b_=s+i*na+(j+1)%na;e=a+na;g=b_+na;f+=[[a,b_,g],[a,g,e]]
    nf.append(np.array(f));return P
hip,kne=np.array([.078,.850,.014]),np.array([.104,.462,.018])
for s in(1,-1):
    m=np.array([s,1,1.]);loft(hip*m,kne*m,np.linspace(.64,.875,10),24,lambda o,dr:np.where(dr[:,0]*s<-1e-3,(np.abs(o[:,0])+.002)/np.maximum(np.abs(dr[:,0]),1e-3),.4),'thigh %+d'%s)
loft(np.array([0,.80,.012]),np.array([0,1.0,.016]),np.linspace(.805,.985,8),36,lambda o,dr:np.full(len(o),.4),'pelvis')
V2=np.r_[V,np.concatenate(nv)];F2=np.concatenate(nf)
# outward faces
g=V2[F2];n=np.cross(g[:,1]-g[:,0],g[:,2]-g[:,0]);cen=g.mean(1);ax=np.where(np.arange(len(F2))<len(nf[0]),1,np.where(np.arange(len(F2))<2*len(nf[0]),-1,0));o=np.c_[.09*ax,cen[:,1],np.full(len(F2),.014)];fl=((cen-o)*n).sum(1)<0;F2[fl]=F2[fl][:,[0,2,1]]
kb=np.flatnonzero((L==1)&(V[F].mean(1)[:,1]<.86)&(V[F].mean(1)[:,1]>.55));tr=cKDTree(V[F[kb]].mean(1));sr=src[kb[tr.query(cen)[1]]]
FA=np.r_[F,F2];LA=np.r_[L,np.full(len(F2),1)];sA=np.r_[src,sr];bA=np.r_[bar,np.full((len(F2),3,3),1/3)]
# shoulder openings in the coat
import fix_fill
FA,LA,sA,bA,st=fix_fill.fill(V2,FA,LA,sA,bA,only=lambda P:np.abs(P.mean(0)[0])>.10 and P.mean(0)[1]>1.18,lab=0,maxn=140);print('coat fills',[(a,*np.round(b,2)) for a,b in st])
u=np.unique(FA);re=-np.ones(len(V2),int);re[u]=np.arange(len(u));d.update(V=V2[u]+DX,F=re[FA],L=LA,src=sA,bar=bA);np.savez(D+'body4.npz',**d);print('body4',len(u),len(FA))
pal=np.array([[.9,.85,.65],[.35,.45,.8]]+[[.5]*3]*8);v=[(a_,e_,1.0,(0,.62,0)) for a_,e_ in((0,5),(60,5),(110,5),(180,5),(-60,5),(180,35))]
clay(V2,FA[LA==1],pal[LA[LA==1]],v,'/tmp/w/s/a1.jpg',W=400,H=420,cols=6);clay(V2,FA[LA==0],pal[LA[LA==0]],[(a_,e_,.6,(0,1.2,0)) for a_,e_ in((0,5),(60,5),(110,5),(180,5),(-60,5),(180,35))],'/tmp/w/s/a2.jpg',W=400,H=420,cols=6)
Image.fromarray(np.concatenate([np.array(Image.open(f'/tmp/w/s/a{i}.jpg')) for i in(1,2)])).save('/tmp/w/s/a.jpg',quality=88)
