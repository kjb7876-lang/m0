# fill the small holes of the coat: cut a clean ring round each hole, lay one lid on the outer cloth and one on the lining
from hmap import *
from closefan import rims,lid,count
UV=np.load('/tmp/w/r2/old/slayer-uv.npy')
DIL=5
def region():
    R=[]
    for k in range(1,n+1):
        if k in edge or sz[k]<3:continue
        q=lab==k
        if nd.center_of_mass(q)[0]>290:   # a pinhole just above the hem: open it downwards, a hair of cloth under it helps nobody
            for j in range(1,16):q[j:]|=q[:-j]
        R.append(q)
    # the blunt head of the back slit becomes cloth again, the slit starts below as one narrow tear
    bulb=(lab==lab[222,800])&(np.arange(H_)[:,None]<244)&(np.abs(np.arange(W_)-800)<70);R.append(bulb);return R
if __name__=='__main__':
    reg=region();u=np.zeros((H_,W_),bool)
    for r_ in reg:u|=r_
    big=nd.binary_dilation(u,iterations=DIL);lb,nb=nd.label(big);print('groups',nb,'free edges before',count(F))
    vx=np.clip((a*SX).astype(int),0,W_-1);vy=np.clip(((1-y)*SY).astype(int),0,H_-1);hit=big[vy,vx]&(y<.72)&(y>.27)
    # faces: any corner or the middle inside the ring
    ca,cy,_=cyl(c);m=big[np.clip(((1-cy)*SY).astype(int),0,H_-1),np.clip((ca*SX).astype(int),0,W_-1)];kill=K&(hit[F].any(1)|m)&(c[:,1]<.72);print('faces to drop',kill.sum())
    F2=F[~kill];L_,nf=rims(V,F2);print('rims',len(L_),nf)
    N_=np.cross(V[F2[:,1]]-V[F2[:,0]],V[F2[:,2]]-V[F2[:,0]]);N_/=np.linalg.norm(N_,axis=1)[:,None]+1e-12;C2=V[F2].mean(1);rd=C2-cen;rd[:,1]=0;rd/=np.linalg.norm(rd,axis=1)[:,None];ou=(N_*rd).sum(1)
    for l in L_:
        l=np.array(l);v=F2[l//3,l%3];o=ou[l//3];p=V[v];print(len(l),'outer',(o>.3).sum(),'inner',(o<-.3).sum(),'at',p.mean(0).round(3),'size',np.ptp(p,axis=0).round(3))
