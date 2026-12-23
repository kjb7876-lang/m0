from clean import *
r0=np.load('/tmp/w/rig/slayer-rig.npz');d={k:r0[k] for k in r0.files};V,F=d['V'].copy(),d['F'];nv=len(V)
x=np.load('slayer-vis.npy');ids=x[:,0].astype(int);v=np.zeros(len(F));v[ids]=x[:,1];alive=np.zeros(len(F),bool);alive[ids]=True
# seen faces + one ring around them
vm=np.zeros(nv);np.maximum.at(vm,F.ravel(),np.repeat(v,3));keep=alive&((v>=.004)|(vm[F].max(1)>=.03));print('kept',keep.sum(),'dropped unseen',(alive&~keep).sum())
# doubled sheets at one edge: the less visible flap goes, until every edge has two faces at most
def nonmani(keep):
    f=np.flatnonzero(keep);E,fi=edges(F[f]);k=ekey(E,nv);o=np.argsort(k,kind='stable');kk=k[o];st=np.flatnonzero(np.r_[True,kk[1:]!=kk[:-1]]);n=np.diff(np.r_[st,len(kk)]);return f,o,fi,st,n
fn,ar=fnormal(V,F)
for it in range(12):
    f,o,fi,st,n=nonmani(keep);bad=np.flatnonzero(n>2);kill=set()
    ne=np.zeros(len(F),int);one=st[n==1];np.add.at(ne,f[fi[o[one]]],1)
    for q in bad:
        g=f[fi[o[st[q]:st[q]+n[q]]]];w=g[np.lexsort((ar[g],v[g]-.5*(ne[g]>0)))[0]]
        if v[w]<.25 or ne[w]>0 or ar[w]<3e-6:kill.add(int(w))
    if not kill:break
    keep[list(kill)]=False
f,o,fi,st,n=nonmani(keep);print('edges with 3+ faces left',(n>2).sum(),'after',it,'rounds; faces',keep.sum())
# bits cut loose by that
s=comps(F[keep],nv);ff=np.flatnonzero(keep);keep[ff[s<60]]=False;print('new loose bits',(s<60).sum())
# hidden stubs along open borders
for it in range(6):
    f,o,fi,st,n=nonmani(keep);one=f[fi[o[st[n==1]]]];k=one[(v[one]<.004)&(vm[F[one]].max(1)<.03)]
    if not len(k):break
    keep[k]=False
L=loops(F[keep],nv);V2v=np.zeros(nv);c=np.zeros(nv);fk=np.flatnonzero(keep)
for i in range(3):np.add.at(V2v,F[fk][:,i],v[fk]);np.add.at(c,F[fk][:,i],1)
V2v/=np.maximum(c,1);new=[];big=[]
for l in L:
    P=V[l];per=np.linalg.norm(P-np.roll(P,1,0),axis=1).sum();m=V2v[l].mean()
    if len(l)>=3 and (per<.07 and len(l)<=24 or per<.13 and len(l)<=30 and m>.05):new+=fill(V,l)
    else:big.append((per,len(l),m,P.mean(0)))
new=np.array(new,int);nn,na=fnormal(V,new);print('loops',len(L),'filled faces',len(new),'left open',len(big))
for b in sorted(big,key=lambda b:-b[2])[:14]:print('  open: perimeter %.3f edges %d visible %.3f at'%b[:3],b[3].round(3))
# doubled faces created by filling a slit are dropped
F2=np.r_[F[keep],new];src=np.r_[d['src'][keep],np.full(len(new),-1)];bar=np.r_[d['bar'][keep],np.tile(np.eye(3),(len(new),1,1))]
key=np.sort(F2,1);_,first,cnt=np.unique(key,axis=0,return_index=True,return_counts=True);first=np.sort(first);F2,src,bar=F2[first],src[first],bar[first]
La=np.r_[d['L'][keep],np.array([np.bincount(d['lab'][t],minlength=8).argmax() for t in new],int)][first]
_,ar2=fnormal(V,F2);ok=ar2>1e-10;F2,src,bar,La=F2[ok],src[ok],bar[ok],La[ok]
# drop unused vertices
u=np.unique(F2);mp=np.full(nv,-1);mp[u]=np.arange(len(u));d.update(V=V[u],F=mp[F2],o=d['o'][u],w=d['w'][u],lab=d['lab'][u],L=La,src=src,bar=bar);np.savez('/tmp/w/rig/slayer-clean.npz',**d)
E,_=edges(d['F']);k=ekey(E,len(u));_,cc=np.unique(k,return_counts=True);print('RESULT V',len(u),'F',len(d['F']),'open edges',(cc==1).sum(),'3+',(cc>2).sum(),'pieces',len(np.unique(comps(d['F'],len(u)))))
