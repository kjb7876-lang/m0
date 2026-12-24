from see import *
from parts import segment
D='/tmp/w/h/seoha/';d=np.load(D+'sub.npz');w=np.load(D+'weld.npz');V,F,src=d['V'],d['F'],d['src'];col=w['col'][src];c=V[F].mean(1);x,y,z=c.T;fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);A=np.linalg.norm(fn,axis=1)/2
lum=col.mean(1);rg=col[:,0]-col[:,1];gb=col[:,1]-col[:,2]
# halo ring: fit from the thin plate behind the neck
S,ar=segment(V,F,conc=30,smooth=1);print('segments',S.max()+1,'top',np.round(ar[:20]*1e4))
NAMES=['COAT','BODY','HEAD','TAIL','HALO','GL','GR','PL','PR','GEAR'];COAT,BODY,HEAD,TAIL,HALO,GL,GR,PL,PR,GEAR=range(10)
H=np.array([.010,1.478]);r=np.hypot(x-H[0],y-H[1])

from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import cg
from parts import adj
pc=w['L'][src];un=fn/(2*A[:,None]+1e-15);hair=(rg>.012)&(lum<.22);cream=lum>.42;grey=(np.abs(rg)<.014)&~cream;ax_=np.abs(x)
hip,kne,ank=np.array([.075,.86,0]),np.array([.105,.47,.01]),np.array([.115,.09,-.01]);p=np.c_[ax_,y,z]
def sd(p,a,b):u=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(p-(a+u[:,None]*(b-a)),axis=1)
leg=np.minimum(sd(p,hip,kne),sd(p,kne,ank));sg=np.where(x>0,0,1);el=np.sqrt((x/.088)**2+((y-1.455)/.115)**2+(z/.105)**2);skin=(rg>.05)&(lum>.22);gem=np.linalg.norm(p-np.array([.185,1.325,0]),axis=1)
seed=np.full(len(F),-1);put=lambda m,k:seed.__setitem__(m&(seed<0),k)
halo=(z<-.112)&(z>-.162)&grey&(r>.12)&(r<.30)&(y>1.18);halo|=(z<-.108)&(z>-.166)&(r>.135)&(r<.30)&(x<.09)&(y>1.18)&~cream;put(halo|np.isin(pc,[2,9,5,27,30,33,35,36,37,39,40,41,43]),HALO)
put(np.isin(pc,[13,14,17,23,24]),GEAR);put(((lum<.3)&(ax_>.075)&(ax_<.135)&(y>.83)&(y<.925)&(z>.125)),GEAR)
put(np.isin(pc,[1,8,10])|(hair&(y>1.572)&(z<.04))|(hair&(x>.13)&(y>1.0)&(z<-.04))|(hair&(z<-.13)&(y<1.45)&(y>.6)),TAIL)
put(y<.215,BODY);put(np.isin(pc,[29,12,32,19,31,42]),HEAD);put((ax_<.082)&(z>-.02)&(y>1.352)&(y<1.56)&(skin|hair),HEAD);put((el<1.04)&(y>1.40)&(y<1.565)&~cream,HEAD);put(hair&(ax_<.11)&(z>-.03)&(y>1.30)&(y<1.55),HEAD)
put(grey&(ax_>.29)&(y<1.16)&(y>.75),0+GL);seed[(seed==GL)&(x<0)]=GR
put((gem<.032)|((gem<.085)&(gb>.07)&(ax_>.12))|((gem<.075)&~cream&(y>1.25)&(ax_>.13)),PL);seed[(seed==PL)&(x<0)]=PR
put(cream&(y<1.46)&(leg>.10),COAT);put((y<.84)&(leg>.135),COAT)
put(~cream&(y<.45)&(leg<.085),BODY);put(~cream&~hair&(y<.86)&(leg<.075),BODY);put(~cream&(ax_<.06)&(y>1.0)&(y<1.44)&(z>.02),BODY);put(~cream&(y<.95)&(y>.80)&(ax_<.05)&(z>.02),BODY)
a,b,e=adj(F,len(V));El=np.linalg.norm(V[e[:,0]]-V[e[:,1]],axis=1);ang=np.degrees(np.arccos(np.clip((un[a]*un[b]).sum(1),-1,1)));con=((c[b]-c[a])*un[a]).sum(1)-((c[b]-c[a])*un[b]).sum(1)>0
dc=np.abs(col[a]-col[b]).sum(1);W=El/.02*np.exp(-np.where(con,ang/12,ang/60))*np.exp(-dc/.12)+1e-4
M=coo_matrix((W,(a,b)),(len(F),)*2).tocsr();M=M+M.T;Lp=diags(np.asarray(M.sum(1)).ravel()+1e-9)-M;k=seed>=0;un_=np.flatnonzero(~k);print('seeded',k.mean(),np.bincount(seed[k],minlength=10))
Q=np.zeros((len(un_),10));Luu=Lp[un_][:,un_];Pre=diags(1/Luu.diagonal())
for q in range(10):
    s_=(seed==q).astype(float);rhs=-(Lp[un_][:,np.flatnonzero(k)]@s_[k]);Q[:,q],_=cg(Luu,rhs,M=Pre,rtol=1e-5,maxiter=3000)
L=seed.copy();L[un_]=Q.argmax(1);np.save(D+'L.npy',L);print(np.bincount(L,minlength=10))
if __name__=='__main__':
    pal=np.array([[.95,.9,.65],[.35,.5,.9],[.95,.6,.5],[.7,.25,.75],[.45,.75,.7],[.9,.45,.2],[.9,.45,.2],[.2,.85,.4],[.2,.85,.4],[.95,.2,.3]])
    clay(V,F,pal[L],[(0,),(90,),(180,),(270,),(0,0,.6,(.03,1.47,0)),(90,0,.6,(0,1.47,-.05)),(180,0,.6,(.03,1.47,0)),(25,0,.6,(0,.95,0))],'/tmp/w/s/a.jpg',W=560,H=700,cols=4)
# small stray islands take the label around them; the floating strand in front of the brow goes away
from scipy.sparse.csgraph import connected_components as cc_
for it in range(4):
    same=L[a]==L[b];k_,l_=cc_(coo_matrix((np.ones(same.sum()),(a[same],b[same])),(len(F),)*2),directed=False);ct=np.bincount(l_);small=ct[l_]<90;q=np.flatnonzero(~same)
    J=np.r_[a[q],b[q]];K=np.r_[b[q],a[q]];w_=np.r_[El[q],El[q]];g=small[J]&(~small[K]|(ct[l_[K]]>ct[l_[J]]));vt=np.zeros((k_,10));np.add.at(vt,(l_[J[g]],L[K[g]]),w_[g]);mv=(vt.sum(1)>0)&(ct<90);nl=vt.argmax(1);L=np.where(mv[l_],nl[l_],L)
L[np.isin(pc,[29])]=-1;np.save(D+'L.npy',L);print('final',np.bincount(L[L>=0],minlength=10))
if __name__=='__main__':
    keep=(L!=HALO)&(L>=0);pal=np.array([[.95,.9,.65],[.35,.5,.9],[.95,.6,.5],[.7,.25,.75],[.45,.75,.7],[.9,.45,.2],[.9,.45,.2],[.2,.85,.4],[.2,.85,.4],[.95,.2,.3]])
    clay(V,F[keep],pal[L[keep]],[(0,0,.6,(.1,1.40,0)),(90,0,.6,(0,1.40,-.05)),(180,0,.6,(.1,1.40,0)),(215,10,.6,(.1,1.40,0)),(180,0,.5,(.0,.92,0)),(90,0,.5,(.0,.92,-.1)),(180,0,.35,(.16,1.42,0)),(215,0,.35,(.16,1.42,0))],'/tmp/w/s/a.jpg',W=560,H=560,cols=4)
