import sys
from mend import *
from clean_tex import *
from scipy.spatial import Delaunay
class Path:
    def __init__(s,Q):s.Q=np.asarray(Q)
    def contains_points(s,P):
        P=np.asarray(P).reshape(-1,2);A=s.Q;B=np.roll(A,-1,0);x,y=P[:,None,0],P[:,None,1];c=(A[None,:,1]>y)!=(B[None,:,1]>y);dy=B[:,1]-A[:,1];dy=np.where(dy==0,1e-12,dy);return ((c&(x<(B[:,0]-A[:,0])[None]*(y-A[None,:,1])/dy[None]+A[None,:,0])).sum(1)%2)==1
reg=region();u=np.zeros((H_,W_),bool)
for r_ in reg:u|=r_
big=nd.binary_dilation(u,iterations=DIL);vx=np.clip((a*SX).astype(int),0,W_-1);vy=np.clip(((1-y)*SY).astype(int),0,H_-1);hit=big[vy,vx]&(y<.72)&(y>.27)
ca,cy,_=cyl(c);m_=big[np.clip(((1-cy)*SY).astype(int),0,H_-1),np.clip((ca*SX).astype(int),0,W_-1)];kill=K&(hit[F].any(1)|m_)&(c[:,1]<.72)
nn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12;rd=c-cen;rd[:,1]=0;rd/=np.linalg.norm(rd,axis=1)[:,None]+1e-12;ou=(nn*rd).sum(1)
F2=F[~kill];U2=UV[~kill];o2=ou[~kill];L_,nf=rims(V,F2)
# radius of cloth and lining over the unrolled picture, holes filled smoothly
def radius(sign):
    t=T[ids].copy();t[...,2]*=sign;keep=~kill[ids];i,b,z=raster(t[keep].reshape(-1,9),W_,H_);g=i>=0;R=np.where(g,z*(1 if sign>0 else 1),0.);R=-R if sign>0 else R;bad=~(g&(np.abs(ou[ids[keep][np.maximum(i,0)]])>.3));return cv2.GaussianBlur(fill(R[...,None].astype(np.float32).repeat(1,2)[...,:1] if False else np.dstack([R]*3).astype(np.float32),bad)[...,0],(0,0),2)
Rin=radius(1);Rout=radius(-1);print('cloth thickness mm',np.percentile((Rout-Rin)[200:330][:, 250:1350]*1000,[5,50,95]).round(1))
def at(R,p):   # p: (arc px, height px)
    return R[np.clip(p[:,1].round().astype(int),0,H_-1),np.clip(p[:,0].round().astype(int),0,W_-1)]
def back(p,r):
    an=p[:,0]/SX;return np.stack([cen[0]+r*np.sin(an),1-p[:,1]/SY,cen[2]+r*np.cos(an)],1)
nV,nF,nFl,nW=[],[],[],[];base=len(V);nb_=len(names);dense=np.zeros((len(V),nb_));np.add.at(dense,(np.arange(len(V)).repeat(4),d['o'].reshape(-1)),d['w'].reshape(-1));k2=[.25*SX/SX,1]
def patch(v,outer):
    """v: rim (vertex ids, in the order of the free edges). flat picture coordinates in metres: arc*.25, height"""
    global base
    P=np.array([pt2[i] for i in v]);Q=P*[.25/SX,1/SY];poly=Path(Q)
    g=.02;x0,y0=Q.min(0);x1,y1=Q.max(0);G=np.array([(xx+(g/2 if j%2 else 0),yy) for j,yy in enumerate(np.arange(y0+g*.6,y1,g*.87)) for xx in np.arange(x0+g*.5,x1,g)]).reshape(-1,2)
    if len(G):
        inn=poly.contains_points(G);seg=Q[:,None]+(np.roll(Q,-1,0)-Q)[:,None]*np.linspace(0,1,8)[None,:,None];dd=np.linalg.norm(G[:,None]-seg.reshape(1,-1,2),axis=2).min(1) if len(G) else [];G=G[inn&(dd>g*.55)]
    A=np.r_[Q,G];tri=Delaunay(A).simplices;cc=A[tri].mean(1);tri=tri[poly.contains_points(cc)]
    E=set();[E.update({(min(t[i],t[(i+1)%3]),max(t[i],t[(i+1)%3])) for i in range(3)}) for t in tri];n_=len(Q);miss=[i for i in range(n_) if (min(i,(i+1)%n_),max(i,(i+1)%n_)) not in E]
    if miss:   # the rim is not respected: smallest lid without inner points
        tri=np.array(lid(np.array([pt3[i] for i in v])));G=np.zeros((0,2));A=Q
    ar=0;return Q,G,tri,ar,len(miss)
pt2={};pt3={};extra=[];log=[]
def addv(p2,outer,wt):
    global base
    r=at(Rout if outer else Rin,p2[None])[0];q=back(p2[None],np.array([r]))[0];i=base;base+=1;nV.append(q);nW.append(wt);pt2[i]=p2;pt3[i]=q;return i
def refine(f,outer,lim=.026):
    # long inner edges are split and the new points pushed onto the curved cloth
    f=[tuple(int(i) for i in t) for t in f];W=lambda i:dense[i] if i<len(V) else nW[i-len(V)]
    for _ in range(60):
        E={}
        for k,t in enumerate(f):
            for j in range(3):E.setdefault((min(t[j],t[(j+1)%3]),max(t[j],t[(j+1)%3])),[]).append(k)
        e=max((q for q in E if len(E[q])==2),key=lambda q:np.linalg.norm((pt2[q[0]]-pt2[q[1]])*[.25/SX,1/SY]),default=None)
        if e is None or np.linalg.norm((pt2[e[0]]-pt2[e[1]])*[.25/SX,1/SY])<lim:break
        i=addv((pt2[e[0]]+pt2[e[1]])/2,outer,(W(e[0])+W(e[1]))/2);new=[]
        for k in E[e]:
            t=f[k];j=[q for q in range(3) if {t[q],t[(q+1)%3]}==set(e)][0];p_,q_,r_=t[j],t[(j+1)%3],t[(j+2)%3];new+=[(p_,i,r_),(i,q_,r_)]
        f=[t for k,t in enumerate(f) if k not in E[e]]+new
    return np.array(f)
def lay(v,outer):
    v=np.array(v);
    for i in v:
        if i<len(V):pt2[i]=np.array([a[i]*SX,(1-y[i])*SY]);pt3[i]=V[i]
    P=np.array([pt2[i] for i in v]);wv=np.array([dense[i] if i<len(V) else nW[i-len(V)] for i in v]);
    Q,G,tri,ar,mi=patch(v,outer)
    iv=list(v)
    for g in G:
        p2=g*[SX/.25,SY];dd=1/np.linalg.norm(Q-g,axis=1)**3;iv.append(addv(p2,outer,(wv*(dd/dd.sum())[:,None]).sum(0)))
    iv=np.array(iv);f=iv[tri];X=np.array([V[i] if i<len(V) else pt3[i] for i in iv]);nr=np.cross(X[tri[:,1]]-X[tri[:,0]],X[tri[:,2]]-X[tri[:,0]]);cc=X[tri].mean(1)-cen;cc[:,1]=0;s=(nr*cc).sum(1)*(1 if outer else -1);
    f=np.where((s<0)[:,None],f[:,::-1],f)
    if mi:f=refine(f,outer)
    nF.append(f);nFl.append(np.full(len(f),1 if outer else -1));log.append((len(v),len(G),len(f),'outer' if outer else 'inner',mi))
for l in L_:
    l=np.array(l);v=F2[l//3,l%3];o=o2[l//3];ym=y[v].mean()
    if len(v)==3 or (ym<.42):   # a crumb of a rim, or a pinhole that opens into the torn hem: join cloth and lining with the shortest edge
        t=np.array(lid(V[v]));f=v[t][:,::-1];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,2]!=f[:,0])];nF.append(f);nFl.append(np.zeros(len(f),int));log.append((len(v),0,len(f),'hem',0));continue
    if (o>.3).sum()>3 and (o<-.3).sum()>3:   # the head of the back slit: two arcs, closed by a narrow pointed tear
        px=a[v]*SX;py=(1-y[v])*SY;rb=max((i for i in range(len(v)) if px[i]>800),key=lambda i:py[i]);lb_=max((i for i in range(len(v)) if px[i]<800),key=lambda i:py[i]);i0,i1=min(rb,lb_),max(rb,lb_);one=list(range(i0,i1+1));two=list(range(i1+1,len(v)))+list(range(0,i0))
        if o[one].mean()>o[two].mean():A_,rest=[v[i] for i in one],[v[i] for i in two]
        else:A_,rest=[v[i] for i in two],[v[i] for i in one]
        log.append(('slit',len(A_),len(rest)))
        for q in (A_,rest):
            for i in q:pt2[i]=np.array([a[i]*SX,(1-y[i])*SY]);pt3[i]=V[i]
        ends=[A_[0],A_[-1]];mx=np.mean([pt2[i][0] for i in ends]);top=min(pt2[i][1] for i in ends)-.045*SY;wo=dense[ends].mean(0)
        ao_=addv(np.array([mx,top]),True,wo);ai_=addv(np.array([mx,top]),False,dense[[rest[0],rest[-1]]].mean(0));lay(A_+[ao_],True);lay(rest+[ai_],False)
        a0,a1,r0,r1=A_[0],A_[-1],rest[0],rest[-1]   # order round the rim: A_ ... a1 | r0 ... r1 | a0
        st=[(a1,ao_,ai_),(a1,ai_,r0),(ao_,a0,r1),(ao_,r1,ai_)];nF.append(np.array(st));nFl.append(np.zeros(4,int));continue
    lay(v,(o>0).mean()>.5)
print(*log,sep='\n')
Fn=np.concatenate(nF);fl=np.concatenate(nFl);VV=np.r_[V,np.array(nV)];Fa=np.r_[F2,Fn];L3,free=rims(VV,Fa);print('free edges after',free,'edges open/multi',count(Fa),'faces',len(F),'->',len(Fa),'verts +',len(nV))
for l in L3:
    l=np.array(l);print('left',[(int(Fa[q//3,q%3]),VV[Fa[q//3,q%3]].round(3).tolist(),'old' if q//3<len(F2) else 'new') for q in l])
np.savez('mend.npz',VV=VV,Fa=Fa,n0=len(F2),fl=fl,kill=kill,nW=np.array(nW),U2=U2)
