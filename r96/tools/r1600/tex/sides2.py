# final colour of the slayer: front painting + limbs from behind + wrapped coat + processed side/back views
from sides import *
import warnings;warnings.filterwarnings('ignore')
import time
t0=time.time();COAT,PANTS,HEAD,GL,GR,PL,PR,BR=range(8)
z=np.load(f'bake-{hero}.npz');S=int(z['S']);m=z['m'];f=z['f'];P=z['P'];N=z['N'];part=z['part'];paint=z['paint'];w=z['w'];co=np.load(f'comp-{hero}.npz');d=np.load(f'/tmp/w/rig/{hero}-clean.npz');V,F,LF=d['V'],d['F'],d['L'];UV=np.load(f'{hero}-uv.npy');CN=corner_normals(V,F)
T=np.zeros((S,S,3),np.float32);T[m]=co['out'];Hm=1.95;H_=2400;W_=1100;s=H_/Hm;cen=(0,.9,0)
def proc(yaw):
    Wv=1700 if yaw==180 else W_
    i,b,zb,(r,u,vd)=view(V,F,yaw,0,Hm,cen,Wv,H_);k=i>=0;fi=np.maximum(i,0);pt=np.where(k,LF[fi],-1);uv=(UV[fi]*b[...,None]).sum(2);a=np.where(k[...,None],tex(T,uv),.17).astype(np.float32);p3=(V[F[fi]]*b[...,None]).sum(2);n3=(CN[fi]*b[...,None]).sum(2);n3/=np.linalg.norm(n3,axis=2,keepdims=True)+1e-9
    km=k.astype(np.float32);skin=(pt==HEAD)
    R=np.clip(a[...,0]-(a[...,1]+a[...,2])*.5,0,1)*(~skin)*k;y=p3[...,1];hem=ss(.62,.50,y)*(pt==COAT);rl=R*(1-hem)
    if yaw==180:rl*=1-((pt==COAT)&(y>1.0)&(np.abs(p3[...,0])<.21))*1.
    R1=G(rl,1.1e-3*s);rd=np.maximum(sato(R1,sigmas=[1.8e-3*s],black_ridges=False)*1.15,sato(R1,sigmas=[3.2e-3*s],black_ridges=False));loc=G(rl,.022*s)+.035;q=(rd/loc>.155)&(R1>.10)
    q=remove_small_objects(q,int((.0055*s)**2));sk=remove_small_objects(skeletonize(q),int(.013*s),connectivity=2)
    # width: strong ridges are wide, tips thin out
    st=np.clip(G(rd/loc*sk,.004*s)/(G(sk,.004*s)+1e-4),0,1.2);core=np.zeros_like(R)
    for lo,wd in((0,1.4),(.24,2.2),(.42,3.2)):
        q=(sk&(st>=lo));kz=max(1,int(round(wd*1e-3*s)));core=np.maximum(core,cv2.dilate(q.astype(np.float32),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(kz,kz))))
    if yaw!=180:core=core*(~np.isin(pt,[GL,GR,PL,PR]))
    core=np.clip(G(core,.55e-3*s)*1.25,0,1)
    if yaw!=180:core=np.maximum(core,arm_cracks(p3,n3,pt,yaw,s,Wv))
    # metal and cloth without the red fog
    rr=ss(.035,.13,G(rl,.0016*s));l=lum=a@np.array([.3,.59,.11],np.float32);ok=(1-rr)*km;gl=G(l*ok,.018*s)/(G(ok,.018*s)+1e-3);det=l-G(l*km,.008*s)/(G(km,.008*s)+1e-3);pl=np.clip(gl*.86+det*.10,0.03,1);g=a*(1-rr[...,None])+np.stack([pl*1.03,pl*.97,pl*1.0],2)*rr[...,None]
    # relief: lit upper edges, contact shadow below them
    zz=np.where(k,zb,np.nan);z0=np.where(k,zb,-9).astype(np.float32);bl=G(np.where(k,zb,0),.0032*s)/(G(km,.0032*s)+1e-3);h=np.clip((zb-bl)*k,-.004,.004)/.004;h=np.nan_to_num(h);plate=np.isin(pt,[GL,GR,PL,PR,BR])|((pt==COAT)&(np.abs(p3[...,0])>.19)&(y>1.02))|((pt==PANTS)&(y<.47))|((pt==COAT)&(y>.78)&(y<1.09)&(np.abs(n3@u)<.5))
    ed=np.clip(h,0,1)**1.3;dk=np.clip(-h,0,1);g=g*(1-.42*dk[...,None]);g=g+(ed*np.where(plate,.30,.10))[...,None]*np.array([.90,.95,1.05]);up=np.clip(n3[...,1],-.6,1);g=g*(1+.22*up*(~skin))[...,None]
    # fine wear on the metal
    rng=np.random.default_rng(int(yaw)%360+7);ns=G(rng.normal(size=R.shape),.8);ns=cv2.GaussianBlur(ns.astype(np.float32),(0,0),sigmaX=.7,sigmaY=5.);g=g*(1+np.where(plate,.50,.10)*np.clip(ns,-.35,.35))[...,None]
    if yaw==180:
        g=back_coat(g,p3,n3,pt,k,s,Wv);core=np.maximum(core,emblem(p3,pt,k,s,Wv))
    o=paint_cracks(g,core,2.0e-3*s);o=np.where(skin[...,None],a,o);return dict(yaw=yaw,im=np.clip(o,0,1).astype(np.float32),core=core,i=i,zb=zb,d=-vd,r=r,W=Wv)
def arm_cracks(p,n,pt,yaw,s,Wv):
    """cracks on the outer side of shoulder and forearm plates, running into the ones that come round from the front"""
    rng=np.random.default_rng(23 if yaw>0 else 41);h,w_=pt.shape;sx=-1 if yaw>0 else 1;px=lambda z,y:np.array([w_/2+sx*(z-(.033 if y>1.26 else 0))*s,h/2-(y-.9)*s]);mm=s*1e-3;L=[]
    J=lambda q,a=.12,it=3:jag([px(*v) for v in q],rng,a,it)
    j=lambda:rng.normal(0,.004)
    # shoulder: a node on the crown, arms to the front and back webs, two falling branches
    L.append((J([(.062,1.408),(.030,1.424+j()),(.0,1.412+j()),(-.030,1.421+j()),(-.062,1.406)],.11),3.2*mm,2.6*mm));L.append((J([(.0,1.412),(.007,1.438),(-.004,1.468)],.12),2.8*mm,1.0*mm));L.append((J([(.0,1.412),(-.008+j(),1.380),(.006,1.348),(-.004,1.322)],.12),3.4*mm,1.0*mm))
    L.append((J([(.006,1.348),(.026,1.334),(.034,1.316)],.12),2.2*mm,.9*mm));L.append((J([(-.030,1.421),(-.040,1.392),(-.030,1.362)],.12),2.4*mm,.9*mm));L.append((J([(.030,1.424),(.040,1.450)],.10,2),2.0*mm,.9*mm))
    # forearm: one long crack toward the wrist with side twigs
    a,b=GA,GB;q=lambda t,o:(a[0]+(b[0]-a[0])*t+o,a[1]+(b[1]-a[1])*t)
    L.append((J([q(.04,.002),q(.25,-.007),q(.48,.006),q(.72,-.004),q(.94,.003)],.10),3.4*mm,1.0*mm));L.append((J([q(.25,-.007),q(.14,-.026),q(.10,-.038)],.12),2.4*mm,.9*mm));L.append((J([q(.48,.006),q(.38,.026),q(.30,.036)],.12),2.4*mm,.9*mm));L.append((J([q(.48,.006),q(.62,.020)],.12,2),1.8*mm,.8*mm));L.append((J([q(.72,-.004),q(.80,-.020)],.12,2),1.8*mm,.8*mm))
    return cracks((h,w_),L)*np.isin(pt,[GL,GR,PL,PR])
_k=(part==GL)&(N[:,0]>.8)&(P[:,1]>.98);_q=P[_k];_t=np.percentile(_q[:,1],[97,4]);GA=(float(np.median(_q[np.abs(_q[:,1]-_t[0])<.012][:,2])),float(_t[0]));GB=(float(np.median(_q[np.abs(_q[:,1]-_t[1])<.012][:,2])),float(_t[1]));print('forearm line',GA,GB)
def back_coat(g,p,n,pt,k,s,Wv):
    """plain dark cloth with a centre seam, two shaped seams and a yoke; soft folds"""
    y=p[...,1];x=p[...,0];q=(pt==COAT)&(np.abs(x)<.215)&(y>1.045)&k;M=G(q,.003*s);lay=(n[...,1]*.45+n[...,2]*-.30+.62);rng=np.random.default_rng(5);h,w_=y.shape;ns=cv2.resize(rng.normal(size=(h//46+2,w_//30+2)).astype(np.float32),(w_,h),interpolation=cv2.INTER_CUBIC);fold=np.sin(x*62+ns*1.4+y*9)*.5+ns*.35
    l=.150*lay*(1+.13*fold*ss(1.36,1.20,y));hood=ss(1.375,1.40,y)
    def seam(d,wd=.0016):return np.exp(-(d/wd)**2),np.exp(-((d-.0045)/.0022)**2)
    D=[(x-.0,1),(np.abs(x)-(.078+.05*ss(1.10,1.34,y)),1),((y-1.352-.10*x*x*8),np.abs(x)<.17)]
    dark=np.zeros_like(l);lite=dark.copy()
    for dd,on in D:a,b=seam(dd);dark=np.maximum(dark,a*on);lite=np.maximum(lite,b*on)
    l=l*(1-.62*dark*(1-hood))+.075*lite*(1-hood);c=np.stack([l*1.0,l*1.0,l*1.05],2);M=(M*(1-hood))[...,None];return g*(1-M)+c*M
def emblem(p,pt,k,s,Wv):
    """one long crack down the spine that forks to both shoulder blades (the same hand as the front veins)"""
    rng=np.random.default_rng(11);L=[];h,w_=p.shape[:2];px=lambda x,y:np.array([w_/2-x*s,h/2-(y-.9)*s])
    J=lambda q,a=.13,it=3:jag([px(*v) for v in q],rng,a,it);mm=s*1e-3
    main=[(.004,1.385),(-.010,1.335),(.012,1.285),(-.006,1.235),(.006,1.180),(-.004,1.128)];L.append((J(main,.10),4.2*mm,1.2*mm))
    for sg,a in((1,0.),(-1,.006)):
        L.append((J([(-.008*sg*0+.0,1.337),(sg*.034,1.352+a),(sg*.070,1.343),(sg*.108,1.360-a),(sg*.150,1.348)],.12),3.4*mm,1.3*mm));L.append((J([(sg*.070,1.343),(sg*.084,1.312),(sg*.112,1.292-a)],.14),2.4*mm,.9*mm));L.append((J([(sg*.034,1.352+a),(sg*.047,1.372)],.1,2),1.8*mm,.9*mm))
        L.append((J([(.010,1.285),(sg*.036,1.268-a),(sg*.054,1.236),(sg*.085,1.222+a)],.14),2.8*mm,.9*mm));L.append((J([(sg*.054,1.236),(sg*.050,1.205)],.12,2),1.7*mm,.8*mm));L.append((J([(-.002,1.232),(sg*.022,1.205+a),(sg*.028,1.172)],.14,2),2.0*mm,.8*mm))
    c=cracks((h,w_),L);return c*((pt==COAT)&(p[...,1]<1.392))
VW=[proc(q) for q in(180,90,-90)];print('views',round(time.time()-t0,1),'s')
def samp(im,x,y,mode=cv2.INTER_LINEAR):
    n=len(x);q=4096;h=-(-n//q);X=np.zeros(h*q,np.float32);Y=X.copy();X[:n]=x-.5;Y[:n]=y-.5;o=cv2.remap(im,X.reshape(h,q),Y.reshape(h,q),mode,borderMode=cv2.BORDER_REPLICATE);return o.reshape((h*q,)+o.shape[2:])[:n]
acc=co['out']*.02;wt=np.full(len(P),.02);veins=np.zeros(len(P))
for q in VW:
    x=(P@q['r'])*s+q['W']/2;y=H_/2-(P[:,1]-.9)*s;fc=N@q['d'];xi=np.clip(x.astype(int),0,q['W']-1);yi=np.clip(y.astype(int),0,H_-1);dep=P@q['d'];zb=np.where(q['i']<0,-9,q['zb']).astype(np.float32);zc=0.;vis=np.abs(zb[yi,xi]-dep)<.005;zm=cv2.dilate(zb,np.ones((3,3)))[yi,xi]-dep<.02
    ww=ss(.10,.8,fc)**1.6*vis*zm+1e-4*ss(.0,.3,fc)*0;c=samp(q['im'],x,y);acc+=c*ww[:,None];wt+=ww;veins+=samp(q['core'],x,y)*ww
base=acc/wt[:,None];veins/=wt;unseen=wt<.03
np.savez(f'side-{hero}.npz',base=base.astype(np.float32),veins=veins.astype(np.float32),wt=wt.astype(np.float32));print('from side views',round(float((~unseen).mean()),3),round(time.time()-t0,1),'s')
ws,wb=co['ws'],co['wb'];o=base.copy();o=o*(1-ws[:,None])+co['cp']*ws[:,None];o=o*(1-wb[:,None])+co['bp']*wb[:,None];o=o*(1-w[:,None])+paint*w[:,None]
T2=np.zeros((S,S,3),np.float32);T2[m]=o;np.save(f'color-{hero}.npy',T2);sheet(hero,T2,FULL,'/tmp/w/s/mix2.jpg')
