"""drop what no pose ever shows (two rings of margin), so closing the skin stays cheap"""
import sys;sys.path.insert(0,'/tmp/w/rig');sys.path.insert(0,'/tmp/w/tex')
from seal import *
if __name__=='__main__':
    src,uvp,dst,uvo=sys.argv[1:5];d0=np.load(src);d={k:d0[k] for k in d0.files};UV=np.load(uvp);t=time.time();fr,bk=seen(d['V'],d['F'],d['o'],d['w'],2);see=(fr+bk)>0;F=d['F'];vm=np.zeros(len(d['V']),bool);vm[F[see].ravel()]=True
    for _ in range(2):s=vm[F].any(1);vm[F[s].ravel()]=True
    keep=vm[F].any(1);print('faces',len(F),'seen',see.sum(),'hidden with margin',(~keep).sum(),round(time.time()-t,1),'s')
    keep2=keep.copy();g=parts(F[keep]);n=np.bincount(g);ff=np.flatnonzero(keep);keep2[ff[n[g]<60]]=False;print('bits cut loose',(keep&~keep2).sum());d,UV=cut(d,UV,keep2);np.savez(dst,**d);np.save(uvo,UV);print('left',len(d['F']))
