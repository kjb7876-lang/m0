import runpy,sys;sys.path.insert(0,'/tmp/w/h');sys.path.insert(0,'/tmp/w/rig')
import numpy as np;from see import *
from soft import *
g=runpy.run_path('/tmp/w/h/fix_seoha.py',run_name='q');globals().update({k:g[k] for k in('V','F','L','src','H','hs','c','loops','boundary','D')})
d=np.load(D+'sub.npz');bar=d['bar'].copy() # (nf,3,3)
print('bar',bar.shape)
# body without halo
k=np.flatnonzero((L>=0)&(L!=4));F1=F[k];L1=L[k];src1=src[k];bar1=bar[k]
def fill(V,F1,L1,src1,bar1,maxn=60,only=None):
    e=np.concatenate([F1[:,[0,1]],F1[:,[1,2]],F1[:,[2,0]]]);fid=np.tile(np.arange(len(F1)),3);key={(a,b):f for (a,b),f in zip(map(tuple,e),fid)};be=[(a,b) for (a,b) in key if (b,a) not in key]
    ls0=loops(np.array(be));ls=[]
    for l in ls0:      # a loop that touches itself is split there
        st=[]
        for v_ in l:
            if v_ in st:i_=st.index(v_);ls.append(st[i_:]);st=st[:i_+1]
            else:st.append(v_)
        ls.append(st);nf=[];nl=[];ns=[];stat=[]
    for l in ls:
        l=l[::-1]          # reversed loop gives the filling faces the outside orientation
        if len(l)<3 or len(l)>maxn or len(set(l))<len(l):stat.append(('skip',len(l),*np.round(V[l].mean(0),3)));continue
        stat.append(('fill',len(l),*np.round(V[l].mean(0),3)))
        P=list(l);lab=np.bincount([L1[key[(b,a)]] for a,b in zip(l,l[1:]+l[:1]) if (b,a) in key]).argmax()
        while len(P)>3:      # clip the ear with the shortest cut, never a flipped one
            n=len(P);q=V[P];pv=q[np.arange(n)-1];nx=q[(np.arange(n)+1)%n];d_=np.linalg.norm(nx-pv,axis=1);N=np.cross(q-q.mean(0),nx-q.mean(0)).sum(0);N/=np.linalg.norm(N)+1e-15;cr=np.cross(q-pv,nx-q)@N;d_=np.where(cr<=0,d_+1,d_);i=int(d_.argmin());nf.append((P[i-1],P[i],P[(i+1)%n]));nl.append(lab);ns.append(key.get((P[i],P[i-1]),key.get((P[(i+1)%n],P[i]),0)));P.pop(i)
        nf.append(tuple(P));nl.append(lab);ns.append(key.get((P[1],P[0]),0))
    nf=np.array(nf);ns=np.array(ns);return np.r_[F1,nf],np.r_[L1,nl],np.r_[src1,src1[ns]],np.r_[bar1,np.full((len(nf),3,3),1/3)],stat
F2,L2,src2,bar2,stat=fill(V,F1,L1,src1,bar1);print(len(stat),'loops');[print(q) for q in sorted(stat,key=lambda q:-q[1])[:26]]
t=c[L==3];r=np.hypot(t[:,0]-H[0],t[:,1]-H[1]);m=(r>.10)&(r<.31);print('tail back over ring, z pct',np.round(np.percentile(t[m][:,2],[0,.5,2,5,20]),3))

# ---- halo: half ring cut exactly on the middle plane, mirrored, set back behind the hair
def cut(V,F,src,bar,x0):
    V=list(V);oF=[];oS=[];oB=[];mid={}
    for f,s,b in zip(F,src,bar):
        p=[V[i] for i in f];ins=[q[0]<=x0+1e-9 for q in p]
        if all(ins):oF.append(tuple(f));oS.append(s);oB.append(b);continue
        if not any(ins):continue
        poly=[]
        for k in range(3):
            i,j=f[k],f[(k+1)%3];pi,pj=p[k],p[(k+1)%3];bi,bj=b[k],b[(k+1)%3]
            if ins[k]:poly.append((i,bi))
            if ins[k]!=ins[(k+1)%3]:
                t=(x0-pi[0])/(pj[0]-pi[0]);key=(min(i,j),max(i,j))
                if key not in mid:V.append(pi+(pj-pi)*t);mid[key]=len(V)-1
                poly.append((mid[key],bi+(bj-bi)*t))
        for k in range(1,len(poly)-1):oF.append((poly[0][0],poly[k][0],poly[k+1][0]));oS.append(s);oB.append(np.stack([poly[0][1],poly[k][1],poly[k+1][1]]))
    return np.array(V),np.array(oF),np.array(oS),np.array(oB)
h=np.flatnonzero(L==4);h=h[(V[F[h]][:,:,0].min(1)<=H[0])];u,fh=np.unique(F[h],return_inverse=True);Vh,Fh,sh,bh=cut(V[u],fh.reshape(-1,3),src[h],bar[h],H[0])
fr,cn=np.unique(Fh,return_counts=True);re=-np.ones(len(Vh),int);re[fr]=np.arange(len(fr));Vh=Vh[fr];Fh=re[Fh];nh=len(Vh);seam=np.abs(Vh[:,0]-H[0])<1e-6
Vm=Vh.copy();Vm[:,0]=2*H[0]-Vm[:,0];mi=np.where(seam,np.arange(nh),0);k=np.flatnonzero(~seam);mi[k]=nh+np.arange(len(k));VH=np.r_[Vh,Vm[k]];FH=np.r_[Fh,mi[Fh][:,[0,2,1]]];sH=np.r_[sh,sh];bH=np.r_[bh,bh[:,[0,2,1]]]
VH[:,2]-=.105;e=np.concatenate([FH[:,[0,1]],FH[:,[1,2]],FH[:,[2,0]]]);kk=set(map(tuple,e));print('halo faces',len(FH),'open edges',sum((b,a) not in kk for a,b in kk))
FA=np.r_[F2,FH+len(V)];VA=np.r_[V,VH];LA=np.r_[L2,np.full(len(FH),4)];sA=np.r_[src2,sH];bA=np.r_[bar2,bH]
fr=np.unique(FA);re=-np.ones(len(VA),int);re[fr]=np.arange(len(fr));VA=VA[fr];FA=re[FA];print('all',len(VA),len(FA),np.bincount(LA,minlength=10))
np.savez(D+'body1.npz',V=VA,F=FA,L=LA,src=sA,bar=bA)
if __name__=='__main__':
    pal=np.array([[.95,.9,.65],[.35,.5,.9],[.95,.6,.5],[.7,.25,.75],[.45,.75,.7],[.9,.45,.2],[.9,.45,.2],[.2,.85,.4],[.2,.85,.4],[.95,.2,.3]]);t=LA!=4
    clay(VA,FA[t],pal[LA[t]],[(90,0,.45,(.16,1.42,-.1)),(180,0,.45,(.16,1.42,-.1)),(135,0,.45,(.16,1.42,-.1))],'/tmp/w/s/a1.jpg',W=520,H=520,cols=5)
    clay(VA,FA,pal[LA],[(0,),(90,),(180,),(225,35),(45,35)],'/tmp/w/s/a2.jpg',W=520,H=760,cols=5)
    Image.fromarray(np.concatenate([np.array(Image.open(f'/tmp/w/s/a{i}.jpg')) for i in(1,2)])).save('/tmp/w/s/a.jpg',quality=88)
