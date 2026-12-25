"""손 둘레선(poly.py) → 부위 번호 그림. 둘레선 언저리(몇 칸)만 비워 두고 색·먹선을 따라 가장 가까운 부위로 채워 먹선에 딱 붙인다. 결과는 공용 틀의 나누기 저장 자리에 넣어 두어 그대로 쓰이게 한다."""
import sys;sys.path[:0]=['/tmp/b2/lib','/tmp/pup','/tmp/b2/21']
import numpy as np,cv2,os
from gcut import *
from piece import poly
WD=dict(armR=6,armL=6,wpn=3,head=5,handL=5,pot=5,ladle=2,legR=7,legL=7)
def cutmap(a,Q,wd={},ink=1.6,edge=9.,scale=2):
    H,W=a.shape[:2];al=a[...,3]>8;names=[*Q,'body'];R=np.full((H,W),len(Q));n=len(Q)
    for i in range(n-1,-1,-1):
        for p in Q[names[i]]:R[poly(p,(H,W))>.5]=i
    free=np.zeros((H,W),bool)
    for i,k in enumerate(names[:-1]):m=R==i;d=np.where(m,edt(m),edt(~m));free|=d<=wd.get(k,WD.get(k,5))
    M0=np.where(free|~al,-1,R);h,w=H//scale,W//scale;s=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA);A=s[...,3]>40
    c=cv2.cvtColor(np.clip(s[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);c=np.stack([gaussian_filter(c[...,i],.7) for i in range(3)],-1);dark=np.clip((95-c[...,0])/95,0,1)
    M=M0[::scale,::scale].copy()[:h,:w];M[~A]=-1;idx=-np.ones((h,w),int);idx[A]=np.arange(A.sum());r=[];cc_=[];D=[]
    for dy,dx in((0,1),(1,0),(1,1),(1,-1)):
        y0,y1=0,h-dy;x0,x1=max(0,-dx),w-max(0,dx);p=(slice(y0,y1),slice(x0,x1));q=(slice(y0+dy,y1+dy),slice(x0+dx,x1+dx));ok=A[p]&A[q];g=np.linalg.norm(c[p]-c[q],axis=-1)/100;d=(1+edge*g*4+ink*(dark[p]+dark[q])**2)*np.hypot(dx,dy);r.append(idx[p][ok]);cc_.append(idx[q][ok]);D.append(d[ok])
    r,cc_,D=map(np.concatenate,(r,cc_,D));N=A.sum();G=coo_matrix((np.r_[D,D],(np.r_[r,cc_],np.r_[cc_,r])),(N,N)).tocsr();src=idx[(M>=0)&A];lb=M[(M>=0)&A]
    d,_,so=dijkstra(G,indices=src,min_only=True,return_predecessors=True);m=np.zeros(N,int);m[src]=lb;o=-np.ones((h,w),int);k=so>=0;oo=-np.ones(N,int);oo[k]=m[so[k]];o[A]=oo
    best=np.zeros((H,W),np.float32)-1;L=-np.ones((H,W),int)
    for i in range(n+1):b=gaussian_filter((o==i).astype(np.float32),.8);b=cv2.resize(b,(W,H),interpolation=cv2.INTER_CUBIC);k=b>best;best[k]=b[k];L[k]=i
    L[a[...,3]<8]=-1;return names,L
def tidy2(L,n,keep=70):
    out=L.copy();bad=np.zeros(L.shape,bool)
    for i in range(n):
        l,k=cc(L==i,np.ones((3,3)))
        if k>1:
            z=np.bincount(l.ravel());z[0]=0
            for j in range(1,k+1):
                if z[j]<keep:bad|=l==j
    if bad.any():i=edt(bad|(L<0),return_distances=False,return_indices=True);out[bad]=L[i[0],i[1]][bad]
    return out
def rim(L,n):
    """둘레선 바깥으로 밀려 body 로 남은 가는 테(칼날 끝, 신발 바닥, 팔 바깥 먹선)를 이웃 부위로 돌려준다"""
    b=L==n-1;l,k=cc(b,np.ones((3,3)));z=np.bincount(l.ravel());z[0]=0;main=l==z.argmax();out=edt(L>=0)      # out: 그림 바깥까지 거리
    ker=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));op=cv2.morphologyEx(np.pad(main,12).astype(np.uint8),cv2.MORPH_OPEN,ker(4))[12:-12,12:-12]>0;thin=main&~(cv2.dilate(op.astype(np.uint8),ker(2))>0);oth=(L>=0)&~b;near=edt(~oth);bad=b&~main&(near<40)
    l,k=cc(thin,np.ones((3,3)))
    for j in range(1,k+1):
        m=l==j;a=m.sum()
        if near[m].min()<=2.5 and (out[m]<=2.5).mean()>.22 and near[m].max()<14:bad|=m
    if bad.any():
        i=edt(~oth,return_distances=False,return_indices=True);L=L.copy();L[bad]=L[i[0],i[1]][bad]
    return L
def run(c):
    """conf 모듈을 받아 둘레선이 있는 원화의 번호 그림을 미리 저장한다"""
    from eng import seeds,imgkey,h5,pic
    from poly import P
    for v,A in c.ART.items():
        q=P.get(A.get('poly',v))
        if q is None:      # 몸판(comp.py 가 만든 그림)은 통째로 body
            A['SEG']={'body':[([(512,512)],5)]};f=f"{c.DIR}/cache/lab_{v}_{h5(imgkey(c,v),sorted(seeds(c,v).items()))}.npz"
            if not os.path.exists(f):
                os.makedirs(c.DIR+'/cache',exist_ok=True);l=np.where(pic(c,v)[...,3]>40,0,-1);k,n=cc(l==0,np.ones((3,3)));z=np.bincount(k.ravel());z[0]=0;l[np.isin(k,np.where(z<400)[0])]=-1;np.savez(f,n=['body'],l=l)
            continue
        key=h5(repr(q),open(__file__).read());A['SEG']={'~':[([(float(int(key[:6],16)),float(int(key[6:],16)))],1)]}
        f=f"{c.DIR}/cache/lab_{v}_{h5(imgkey(c,v),sorted(seeds(c,v).items()))}.npz"
        if not os.path.exists(f):
            os.makedirs(c.DIR+'/cache',exist_ok=True);n,l=cutmap(pic(c,v),q,A.get('wd',{}));l=rim(tidy2(l,len(n)),len(n));np.savez(f,n=n,l=l)
if __name__=='__main__':
    from poly import P
    Z=float(sys.argv[2]);T=[]
    for v in sys.argv[3:]:
        a=load(f'/tmp/b2/21/art/{v}.png');n,l=cutmap(a,P[v]);l=rim(tidy2(l,len(n)),len(n));b=a[...,:3]*(a[...,3:]/255)+120*(1-a[...,3:]/255);m=l>=0;pal=PAL.copy();pal[len(n)-1]=(128,128,128);b[m]=b[m]*.62+pal[l[m]%len(pal)]*.38;e=np.zeros(l.shape,bool);e[:-1]|=l[:-1]!=l[1:];e[:,:-1]|=l[:,:-1]!=l[:,1:];b[e&m]=(255,255,255);ys,xs=np.where(m);im=Image.fromarray(np.clip(b,0,255).astype(np.uint8)).crop((xs.min()-4,ys.min()-4,xs.max()+5,ys.max()+5));T.append(im.resize((int(im.width*Z),int(im.height*Z)),Image.LANCZOS))
    o=Image.new('RGB',(sum(t.width+4 for t in T),max(t.height for t in T)));x=0
    for t in T:o.paste(t,(x,0));x+=t.width+4
    o.save(sys.argv[1],quality=88);print(o.size)
