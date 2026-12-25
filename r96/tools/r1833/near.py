from paths33 import OUT9,ART9,HERE9
import sys,importlib.util as iu,numpy as np
q=iu.spec_from_file_location("k5skin",HERE9+"/skin.py");sk=iu.module_from_spec(q);q.loader.exec_module(sk);s=sk.Sk(sys.argv[1]);CY=float(sys.argv[2])
for a in sys.argv[3:]:
    k,t,x,y=a.split(',');t=float(t);x=float(x);y=float(y);Y=s.pose(k,t);on=list(set(s.vis(k,t))|{0});sx=320+Y[:,0]*640/4.6;sy=320-640/4.6*((Y[:,1]-CY)*.951+Y[:,2]*.309);m=np.isin(s.S,on);d=np.hypot(sx-x,sy-y);o=[i for i in np.argsort(d) if m[i]][:40];r={}
    for i in o:r[str(s.name[i])]=min(r.get(str(s.name[i]),9e9),round(float(d[i]),1))
    print(a,r)
