# weights, labels and texture of the lids; the coat's lower half repainted; atlas 2048 -> 2176 (nothing resampled)
from clean_tex import *
import io
z=np.load('mend.npz');VV,Fa,n0,fl,kill,nW,U2=[z[k] for k in('VV','Fa','n0','fl','kill','nW','U2')];n0=int(n0);A=2192;B=2048
nb_=nW.shape[1];od=np.argsort(-nW,1)[:,:4];wd=np.take_along_axis(nW,od,1);wd/=wd.sum(1,keepdims=True)
o=np.r_[d['o'],od.astype(d['o'].dtype)];w=np.r_[d['w'],wd.astype(d['w'].dtype)]
Fn=Fa[n0:];a2,y2,r2=cyl(VV);PX=np.stack([a2*SX,(1-y2)*SY],1)   # unrolled px
# faces of the new mesh in the unrolled picture
keep=np.r_[(K&good)[~kill],np.ones(len(Fn),bool)];ids2=np.flatnonzero(keep);T3=np.stack([a2*SX,(1-y2)*SY,-r2],1)[Fa]
Uo=np.r_[U2,np.full((len(Fn),3,2),np.nan)]
C0=np.load('/tmp/w/tex/final-slayer.npy');G0=np.load('/tmp/w/tex/glow-slayer.npy')
def roll2(sign):
    t=T3[ids2].copy();t[...,:2]*=S;t[...,2]*=sign;i,b,zz=raster(t.reshape(-1,9),W_*S,H_*S);m=i>=0;f=np.where(m,ids2[np.maximum(i,0)],-1);old=m&(f<n0);out=np.zeros((H_*S,W_*S,3),np.float32);q=f[old];out[old]=tex(C0,(Uo[q]*b[old][:,:,None]).sum(1));return out,m,old
pic={}
for s,k in((-1,1),(1,-1)):
    p,m,old=roll2(s);q,band=repaint(p,old,k==1,m2=m);know=fill(np.sqrt(p),~old)**2;f=know*(1-band[...,None])+q*band[...,None];pic[k]=(f.astype(np.float32),band,m);Image.fromarray((np.sqrt(f*m[...,None])[200:760]*255).clip(0,255).astype(np.uint8)).save('/tmp/w/s/rp-%s.jpg'%('outer' if k==1 else 'inner'),quality=88)
def sample(k,px):   # px: unrolled px at S=1
    f=pic[k][0];x=np.clip(px[...,0]*S-.5,0,f.shape[1]-1.01);yy_=np.clip(px[...,1]*S-.5,0,f.shape[0]-1.01);x0=x.astype(int);y0=yy_.astype(int);fx=(x-x0)[...,None].astype(np.float32);fy=(yy_-y0)[...,None].astype(np.float32);return (f[y0,x0]*(1-fx)+f[y0,x0+1]*fx)*(1-fy)+(f[y0+1,x0]*(1-fx)+f[y0+1,x0+1]*fx)*fy
# 1) old texels of the coat
C=np.zeros((A,A,3),np.float32);C[:B,:B]=C0;p=U2*B;ti,tb,_=raster(np.concatenate([p,np.zeros((len(p),3,1))],2).reshape(-1,9).astype(np.float64),B,B);tm=ti>=0
nn=np.cross(VV[Fa[:,1]]-VV[Fa[:,0]],VV[Fa[:,2]]-VV[Fa[:,0]]);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12;cc=VV[Fa].mean(1);rd=cc-cen;rd[:,1]=0;rd/=np.linalg.norm(rd,axis=1)[:,None]+1e-12;ou=(nn*rd).sum(1);Ko=np.r_[(K&good&(L==0))[~kill],np.zeros(len(Fn),bool)]
on=tm&Ko[np.maximum(ti,0)];yy,xx=np.nonzero(on);f=ti[yy,xx];P=(PX[Fa[f]]*tb[yy,xx][:,:,None]).sum(1);k=np.where(ou[f]>=0,1,-1);hy=1-P[:,1]/SY;bw=np.clip((.665-hy)/.06,0,1);bw=bw*bw*(3-2*bw);q=np.where((k==1)[:,None],sample(1,P),sample(-1,P));C[yy,xx]=C[yy,xx]*(1-bw[:,None])+q*bw[:,None];print('texels repainted',(bw>0).sum())
# texels that a coat chart only touches at the border: the same paint, so that no hairline of old colour is left between charts
edge_=np.zeros((A,A),bool);rim_=[];fo=np.flatnonzero(Ko[:len(U2)])
for sx,sy in((.8,0),(-.8,0),(0,.8),(0,-.8),(.7,.7),(-.7,.7),(.7,-.7),(-.7,-.7)):
    t_=np.concatenate([p[fo]+[sx,sy],np.zeros((len(fo),3,1))],2).reshape(-1,9).astype(np.float64);i_,b_,_=raster(t_,B,B);e_=(i_>=0)&~tm&~edge_[:B,:B];Y_,X_=np.nonzero(e_);f_=fo[i_[Y_,X_]];P_=(PX[Fa[f_]]*b_[Y_,X_][:,:,None]).sum(1);k_=np.where(ou[f_]>=0,1,-1);h_=1-P_[:,1]/SY;w_=np.clip((.665-h_)/.06,0,1);w_=w_*w_*(3-2*w_);v_=np.where((k_==1)[:,None],sample(1,P_),sample(-1,P_));C[Y_,X_]=C[Y_,X_]*(1-w_[:,None])+v_*w_[:,None];edge_[Y_,X_]=True
G=np.zeros((A,A,3),np.float32);G[:B,:B]=G0
ss=lambda a_,b_,x:np.clip((x-a_)/(b_-a_),0,1)**2*(3-2*np.clip((x-a_)/(b_-a_),0,1))
def glow(c_,h):
    red=np.clip(c_[...,0]-np.maximum(c_[...,1],c_[...,2]),0,1);return c_*(ss(.34,.72,red)*ss(.66,.52,h)*.55)[...,None]
G[yy,xx]=G[yy,xx]*(1-bw[:,None])+glow(C[yy,xx],hy)*bw[:,None]
# 2) charts of the lids in the new strip on the right
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
e=np.r_[Fn[:,[0,1]],Fn[:,[1,2]]];side=np.r_[fl,fl];g=np.arange(len(Fn));E={}
par=list(range(len(Fn)))
def fd(i):
    while par[i]!=i:par[i]=par[par[i]];i=par[i]
    return i
for i,t in enumerate(Fn):
    for j in range(3):
        q_=(min(t[j],t[(j+1)%3]),max(t[j],t[(j+1)%3]),int(fl[i]))
        if q_ in E:par[fd(i)]=fd(E[q_])
        else:E[q_]=i
grp={}
for i in range(len(Fn)):grp.setdefault(fd(i),[]).append(i)
UVn=np.zeros((len(Fn),3,2));dens=660.;pad=4;boxes=[]
for r_,fs_ in grp.items():
    q_=PX[Fn[fs_]]*[.25/SX,1/SY]*dens;lo=q_.reshape(-1,2).min(0);hi=q_.reshape(-1,2).max(0);boxes.append((hi[1]-lo[1],hi[0]-lo[0],fs_,lo))
boxes.sort(key=lambda b_:-b_[0]);cx,cy_,rowh=B+pad,pad,0;TX=np.zeros((A,A),bool)
for h_,w_,fs_,lo in boxes:
    w1,h1=int(np.ceil(w_))+2*pad,int(np.ceil(h_))+2*pad
    if cx+w1>A:cx=B+pad;cy_+=rowh;rowh=0
    assert w1<=A-B-pad and cy_+h1<A,(w1,h1,cx,cy_)
    k=int(np.sign(fl[fs_[0]])) or 1;X_,Y_=np.meshgrid(np.arange(w1),np.arange(h1));loc=np.stack([(X_+.5-pad+lo[0])/dens*(SX/.25),(Y_+.5-pad+lo[1])/dens*SY],2);v_=sample(k,loc);C[cy_:cy_+h1,cx:cx+w1]=v_;G[cy_:cy_+h1,cx:cx+w1]=glow(v_,1-loc[...,1]/SY);TX[cy_:cy_+h1,cx:cx+w1]=True
    UVn[fs_]=((PX[Fn[fs_]]*[.25/SX,1/SY]*dens-lo)+pad+[cx,cy_])/A;cx+=w1;rowh=max(rowh,h1)
print('lid charts',len(boxes),'strip filled to',cy_+rowh)
# gutters again: every uncovered texel takes its nearest covered one
cov=np.zeros((A,A),bool);cov[:B,:B]=tm;cov|=TX;cov|=edge_;ix=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);C=C[ix[0],ix[1]];G=G[ix[0],ix[1]]
UVa=np.r_[U2*B/A,UVn]
orm=np.asarray(Image.open('/tmp/w/r2/old/slayer-orm.webp').convert('RGB')).astype(np.float32)/255;R=np.zeros((A//4,A//4,3),np.float32);R[:]=[.92,.82,0];R[:B//4,:B//4]=orm
def webp(a_,q_,sz_,path):
    if sz_:a_=cv2.resize(a_,sz_,interpolation=cv2.INTER_AREA)
    b_=io.BytesIO();Image.fromarray((np.clip(a_,0,1)*255+.5).astype(np.uint8)).save(b_,'WEBP',quality=q_,method=6);open(path,'wb').write(b_.getvalue());return len(b_.getvalue())
print('bytes',webp(C,86,None,'slayer-map.webp'),webp(G,82,(A//2,A//2),'slayer-emi.webp'),webp(R,80,None,'slayer-orm.webp'))
lab_=np.r_[d['lab'],np.full(len(nW),np.bincount(d['lab'][Fn[Fn<len(V)]]).argmax())];used=np.unique(Fa);re=-np.ones(len(VV),int);re[used]=np.arange(len(used))
new={k:d[k] for k in d.files};new.update(V=VV[used],F=re[Fa],o=o[used],w=w[used],lab=lab_[used],L=np.r_[d['L'][~kill],np.zeros(len(Fn),d['L'].dtype)],src=np.r_[d['src'][~kill],np.full(len(Fn),-1)],bar=np.r_[d['bar'][~kill],np.tile(np.eye(3),(len(Fn),1,1))])
np.savez('slayer-mend.npz',**new);np.save('slayer-uv.npy',UVa);print('V',len(used),'F',len(Fa))
