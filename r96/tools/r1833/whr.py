from paths33 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
src=open(HERE9+'/root.py').read();i=src.index("# ================= 조각 달기");exec(src[:i])
import importlib.util as iu;_q=iu.spec_from_file_location("k5skin",HERE9+"/skin.py");skin=iu.module_from_spec(_q);_q.loader.exec_module(skin)
s=skin.Sk();k,t,cx,cy,w=sys.argv[1],float(sys.argv[2]),*map(float,sys.argv[3:6]);C9=float(sys.argv[6])
Y=s.pose(k,t);on=list(set(s.vis(k,t))|{0});sx=C9/2+(Y[:,0]-cx)*C9/w;sy=C9/2-C9/w*((Y[:,1]-cy)*.951+Y[:,2]*.309);T=s.I[np.isin(s.S[s.I[:,0]],on)]
W,H=at.W,at.H
for a in sys.argv[7:]:
    x,y=map(float,a.split(','));p=np.array([x,y]);A=[np.c_[sx[T[:,i]],sy[T[:,i]]] for i in range(3)];cr=lambda u,v:(v[:,0]-u[:,0])*(p[1]-u[:,1])-(v[:,1]-u[:,1])*(p[0]-u[:,0]);d=[cr(A[0],A[1]),cr(A[1],A[2]),cr(A[2],A[0])];m=np.all([q>=0 for q in d],0)|np.all([q<=0 for q in d],0)
    for f in sorted(T[m].tolist(),key=lambda f:-Y[f[0],2]):
        n=str(s.name[f[0]]);u=s.uv[f].mean(0)
        if n in D:
            a0=np.array(at.uv(n,0.,0.)).ravel();a1=np.array(at.uv(n,1.,1.)).ravel();h_,w_=D[n]['im'].shape[:2];r=(u-a0)/(a1-a0);X,Y9=r[0]*w_,r[1]*h_;im=D[n]['im'][int(min(max(Y9,0),h_-1)),int(min(max(X,0),w_-1))];print(a,n,'깊이',round(float(Y[f[0],2]),3),'원화 칸',[int(X+D[n]['x0']),int(Y9+D[n]['y0'])],'색',im.astype(int).tolist())
        else:print(a,n,round(float(Y[f[0],2]),3))
