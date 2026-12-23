from paintlib import *
s=Paint('neon');P,N,part,old,paint,w=s.P,s.N,s.part,s.old,s.paint,s.w.copy();x,y,z=P.T;ax=np.abs(x);t0=time.time()
SKIRT,BODY,HEAD,TAIL,TABARD,GL,GR,PL,PR,LAMP,TL,TR=range(12)
rel=s.relief();ed,dk=np.clip(rel,0,1)**1.2,np.clip(-rel,0,1);print('relief',round(time.time()-t0,1))
gr=lambda c:np.clip(np.minimum(c[...,1]-c[...,0],c[...,1]*1.6-c[...,0]-c[...,2]*.35),0,1)      # how much of the rune green
cov=w>.8;o=old.copy();up=np.clip(N[:,1],-.6,1);soft=noise3(P,9.,5)*.5+noise3(P,22.,6)*.3;TEAL=np.array([.16,.86,.58])
glow=np.zeros(len(P),np.float32)
wv=np.load('bake-neon.npz')['wv'];k=part==SKIRT;w[k]=(ss(.10,.30,N[:,2])*wv)[k];k=np.isin(part,[PL,PR,GL,GR,TL,TR]);w[k]=(ss(.16,.42,N[:,2])*wv)[k]
Gim=(ss(.20,.40,gr(s.pw))*ss(.30,.55,s.pw[...,1])).astype(np.float32)           # the runes of the painting
# the lantern spills soft light round itself: that is not a rune
Yp,Xp=np.mgrid[0:s.H2,0:s.W2];xm=(Xp-s.W2/2)/s.sc+s.c[0];ym=(s.H2/2-Yp)/s.sc+s.c[1];Gim*=~((xm>.115)&(xm<.33)&(ym>.74)&(ym<1.07));Gat=lambda x,y:np.clip(samp(Gim,(x-s.c[0])*s.sc+s.W2/2,s.H2/2-(y-s.c[1])*s.sc)[:,0] if Gim.ndim>2 else samp(Gim[...,None].repeat(3,2),(x-s.c[0])*s.sc+s.W2/2,s.H2/2-(y-s.c[1])*s.sc)[:,0],0,1)
# ---- steel ----------------------------------------------------------------
ST=[[.012,.017,.022],[.048,.062,.072],[.125,.152,.165],[.34,.39,.40],[.74,.82,.82]]
def steel(k,tones):
    """painted tones on the old light and shade, plus lit edges and dark joints"""
    m_=lum(old[k]);a=np.percentile(m_,np.linspace(2,98,17));v=np.interp(m_,np.maximum.accumulate(a+np.arange(17)*1e-6),np.linspace(.10,.74,17));v=v*.50+.34*(.5+.5*up[k])+.05*soft[k]+.50*ed[k]-.42*dk[k];return ramp(np.clip(v,0,1),[0,.25,.5,.78,1],tones)
arm=np.isin(part,[BODY,GL,GR,PL,PR,TL,TR,LAMP]);o[arm]=steel(arm,ST)
# cloth between the plates: sleeves and the soft waist, brown-green as painted
sl=(part==BODY)&(ax>.165)&(y>1.02)&(y<1.262)&(old[:,0]>old[:,2]*1.10)
# legs and arms repeat their painted front on the back
bk=s.through([BODY,GL,GR]);bk&=(N[:,2]<0)&((y<.80)|(ax>.20));t=(ss(-.15,-.55,N[:,2])*bk)[:,None]*.85;fp=s.at();gf=gr(fp);fp=np.where((gf>.10)[:,None],o,fp);o=o*(1-t)+fp*t*np.clip(1-.35*dk,.4,1)[:,None]
# runes carried round the shoulder domes, the vambraces and the hip plates
def carry(p_,C,a,secs,half=34,keep=1.,shift=0.):
    k=np.flatnonzero(part==p_);a=np.array(a,float);a/=np.linalg.norm(a);f=np.array([0,0,1.])-a*a[2];f/=np.linalg.norm(f);e=np.cross(a,f);n=N[k];ph=np.degrees(np.arctan2(n@e,n@f));d=P[k]-np.array(C);best=np.zeros(len(k))
    for c0 in secs:
        q=(ph-c0+180)%360-180;fade=ss(half,half-10,np.abs(q))*ss(.25,.5,np.hypot(n@e,n@f));r=np.radians(-c0);u=(d@f)*np.cos(r)-(d@e)*np.sin(r);v_=(d@f)*np.sin(r)+(d@e)*np.cos(r);h=d@a;p2=np.array(C)+np.outer(u,f)+np.outer(v_,e)+np.outer(h,a);best=np.maximum(best,Gat(p2[:,0],p2[:,1])*fade)
    glow[k]=np.maximum(glow[k],best*keep*(1-ss(.35,.7,w[k])))
for p_,sx in((PL,1),(PR,-1)):carry(p_,(.200*sx,1.33,-.020),(0,1,0),[82*sx,160*sx])
for p_,sx in((GL,1),(GR,-1)):carry(p_,(.362*sx,1.065,.018),(-.70*sx,.70,-.15),[75*sx*-1,75*sx,150*sx*-1])
# ---- skirt -----------------------------------------------------------------
kc=part==SKIRT;rad=np.stack([x,0*x,z],1);rad/=np.linalg.norm(rad,axis=1)[:,None]+1e-6;outer=(N*rad).sum(1);ang=np.degrees(np.arctan2(ax,z));sg=np.where(x>=0,1,-1);rr0=np.hypot(x,z)
front=np.interp(y,[.17,.42,.585,.745,.92],[53.5,52.8,47.5,41.8,35.]);arc=np.radians(np.clip(ang-front,0,180))*rr0;tot=np.radians(180-front)*rr0
lining=kc&(outer<.03);out_=kc&~lining
q=out_&cov&(lum(paint)<.16)&(gr(paint)<.05);CL=np.median(paint[q],0);HEM=np.array([.150,.105,.062]);LIN=np.array([.125,.090,.058]);print('cloth',CL.round(3),q.sum())
fold=noise3(np.stack([ang*sg/8.,y*1.1,0*x],1),1.,3)*.6+noise3(np.stack([ang*sg/3.6,y*1.8,0*x],1),1.,4)*.45;grain=noise3(P,70.,12)*.4+soft
gul=ss(.10,-.55,fold);key=1.09+.40*fold+.07*grain+.30*np.clip(N[:,1],-.2,1)-.26*gul;cl=(np.array([.085,.082,.076])[None]*key[:,None])
hm=ss(.34,.16,y+.05*noise3(np.stack([ang*sg/5.,y*3,0*x],1),1.,9))[:,None]*.80;cl=cl*(1-hm)+HEM[None]*(key*(.92+.25*grain))[:,None]*hm
li=LIN[None]*(.80+.16*fold+.06*grain+.25*ss(.9,.3,y))[:,None];cl=np.where(lining[:,None],li,cl)
rim=s.rim(SKIRT,lambda c:np.stack([c[:,0],0*c[:,0],c[:,2]],1)/(np.hypot(c[:,0],c[:,2])[:,None]+1e-6),out=.05,box=lambda c:c[:,1]<.78);de,_=rim.query(P,distance_upper_bound=.05,workers=4);de=np.where(np.isfinite(de),de,.05)
line=lambda d,wd:np.exp(-(d/wd)**2)
on=out_*1.;cl=cl*(1-.55*ss(.005,.0,de)*on)[:,None];cl+=(line(de-.0085,.0020)*on*.050)[:,None]*np.array([1.25,1.0,.70])      # worn hem, one row of stitches
# centre back seam and two shaped panels
for d_ in(x,ang*np.pi/180*rr0-np.radians(128)*rr0):
    q=out_&(z<.02);cl*=(1-.45*line(d_,.0020)*q)[:,None];cl+=(line(np.abs(d_)-.0052,.0020)*q*.028)[:,None]*np.array([1.2,1,.8])
o[kc]=cl[kc]*(1-.30*dk[kc]+.12*ed[kc])[:,None]
# rune border: the painted corner, laid out flat, comes back mirrored on both sides of the back seam
q=out_&(w>.45)&(y<.56);cell=.0035;gi=np.round(arc[q]/cell).astype(int);gj=np.round((y[q]-.14)/cell).astype(int);na_,nh=int(.34/cell),int(.44/cell);ok=(gi>=0)&(gi<na_)&(gj>=0)&(gj<nh);M=np.zeros((nh,na_),np.float32);Wt=M.copy();np.add.at(M,(gj[ok],gi[ok]),ss(.20,.40,gr(paint[q]))[ok]*ss(.3,.55,paint[q][:,1])[ok]);np.add.at(Wt,(gj[ok],gi[ok]),1);M=G(M,.6)/(G(Wt,.6)+.02);reach=(Wt>0).any(0).nonzero()[0].max()*cell;print('rune panel reach',reach)
sb=tot-arc-.050;q=out_&(y<.56)&(z<.12)&(w<.5);m=samp(M[...,None].repeat(3,2),sb[q]/cell+.5,(y[q]-.14)/cell+.5)[:,0]*(sb[q]>0)*(sb[q]<reach-.01);glow[q]=np.maximum(glow[q],np.clip(m,0,1))
# ---- front cloth -------------------------------------------------------------
kt=part==TABARD;q=kt&cov;CT=np.median(paint[q],0);o[kt]=CT[None]*(.80+.10*soft[kt]+.10*N[kt,2]-.30*dk[kt])[:,None];w[kt&(N[:,2]>.25)]=1.
# ---- hair --------------------------------------------------------------------
Q=np.load('/tmp/w/h/neon/tailQ.npy');sl_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];sl_/=sl_[-1];uu=np.linspace(0,1,600);Q6=np.stack([np.interp(uu,sl_,Q[:,k]) for k in range(3)],1);Tn=np.gradient(Q6,axis=0);Tn/=np.linalg.norm(Tn,axis=1)[:,None]
ktl=part==TAIL;_,j=cKDTree(Q6).query(P[ktl],workers=4);u=uu[j];T=Tn[j];B=np.cross(T,[0,0,1.]);B/=np.linalg.norm(B,axis=1)[:,None]+1e-6;M_=np.cross(B,T);d=P[ktl]-Q6[j];an=np.arctan2((d*M_).sum(1),(d*B).sum(1))/(2*np.pi)
hq=np.isin(part,[HEAD,TAIL])&cov&(lum(paint)<.33)&(paint[:,2]>paint[:,0]*1.25)&(gr(paint)<.05);hc=np.percentile(lum(paint[hq]),[4,25,50,75,95]);ht_=paint[hq].mean(0);ht_/=lum(ht_);print('hair tones',hc.round(3),ht_.round(2))
def strands(an,u,seed):return .52*noise1(an*26+.7*noise1(u*5,8,seed+7),26,seed)+.34*noise1(an*61+.5*noise1(u*8,16,seed+5),61,seed+1)+.24*noise1(an*140,140,seed+2)
def hair(T,Nn,st,relk,dkk):
    H=np.array([.15,.86,.48]);H=H/np.linalg.norm(H);sp=np.clip(1-(T@H)**2,0,1)**5;fz=np.clip(Nn@H*.5+.5,0,1);v=np.clip(.36+.20*st+.42*sp*fz*(.6+.5*st)+.12*Nn[:,1]+.35*relk-.40*dkk,0,1)
    L_=np.interp(v,[0,.25,.5,.75,1],[hc[0]*.8,hc[1],hc[2]*1.05,hc[3]*1.15,hc[4]*1.35]);tint=ht_*(1-ss(.5,1,v))[:,None]+np.array([.72,.98,1.75])*ss(.5,1,v)[:,None];return L_[:,None]*tint
o[ktl]=hair(T,N[ktl],strands(an+.5,u,11),ed[ktl],dk[ktl])
skin=(part==HEAD)&(old[:,0]-old[:,2]>.075)&(lum(old)>.17)&~((y>1.49)&(z<.03));k=np.flatnonzero((part==HEAD)&(z>-.01)&(y<1.56));sub=np.random.default_rng(3).permutation(len(k))[:40000];ts=cKDTree(P[k][sub]);_,j=ts.query(P[k],110,workers=4);sm_=skin[k][sub][j].mean(1);skin[k]|=(sm_>.55)&(ax[k]<.082)&(z[k]>.01);skin|=(part==HEAD)&(np.abs(y-1.493)<.020)&(ax>.040)&(z>.046)&(x>0)&(old[:,2]<old[:,0]*1.25);fringe=(part==HEAD)&~skin&(old[:,2]>old[:,0]*1.25)&(lum(old)<.14);face=(part==HEAD)&~fringe&(skin|((z>.055)&(ax<.060)&(y<1.545)&(y>1.40)));kh=(part==HEAD)&~skin
tie=np.array([0,1.60,-.050]);d=P[kh]-tie;D=d/np.linalg.norm(d,axis=1)[:,None];axs=np.array([0,-.35,.94]);a1=np.array([1.,0,0]);a2=np.cross(axs,a1);an=np.arctan2(D@a2,D@a1)/(2*np.pi);T=D-(D*N[kh]).sum(1)[:,None]*N[kh];T/=np.linalg.norm(T,axis=1)[:,None]+1e-6
o[kh]=hair(T,N[kh],strands(an+.5,np.linalg.norm(d,axis=1)*2,31),.5*ed[kh],.7*dk[kh])
q=skin&cov&(lum(paint)>.35);SK=np.median(paint[q],0);print('skin',SK.round(3));sh=np.clip(.80+.16*N[:,2]+.12*up-.35*dk,.45,1.08);o[skin]=(SK[None]*sh[:,None]*np.array([1,.97,.95]))[skin]
# the jewel that holds the hair
gem=np.isin(part,[HEAD,TAIL])&(gr(s.at())>.12)&(y>1.575)&(z>-.075)&(x>-.034)
if len(sys.argv)>1 and sys.argv[1]=='look':
    c=o.copy();c[skin]=[1,.5,.4];c[gem]=[0,1,0];c[lining]=[.6,.3,.1];c[sl]=[.9,.8,.1];s.show(c,[(0,0,.42,(0,1.55,0)),(60,0,.42,(0,1.55,0)),(-60,0,.42,(0,1.55,0)),(180,20,.42,(0,1.55,0)),(0,0,1.95,(0,.87,0)),(60,0,1.95,(0,.87,0)),(120,0,1.95,(0,.87,0)),(180,-25,1.95,(0,.87,0))],'/tmp/w/s/a.jpg',cols=4,W=460,H=560);sys.exit()
# sleeves: worn brown cloth, one clean area between the plates
near=(part==BODY)&(ax>.15)&(y>1.0)&(y<1.30);k=np.flatnonzero(near);tr=cKDTree(P[k]);_,j=tr.query(P[k],14,workers=4);v=sl[k].astype(float)
for _ in range(4):v=v[j].mean(1)
slm=np.zeros(len(P));slm[k]=ss(.35,.60,v);cb=np.array([.150,.128,.088])[None]*(1.0+.30*noise3(P,26.,21)+.12*grain+.22*np.clip(up,-.3,1)-.55*dk+.10*ed)[:,None];o=o*(1-slm[:,None])+cb*slm[:,None]
# lantern: dark frame, lit glass
kl=part==LAMP;og=gr(old);glass=kl&(og>.10);k=np.flatnonzero(kl);tr=cKDTree(P[k]);_,j=tr.query(P[k],10,workers=4);v=glass[k].astype(float)
for _ in range(2):v=v[j].mean(1)
gm=np.zeros(len(P));gm[k]=ss(.4,.6,v);fl_=noise3(P*[1,.45,1],60.,33)
# six square tubes stand in a ring: each one is painted round, a bright core between dark edges, dim where it enters its cap
ga=np.array([.29,-.91,-.30]);ga/=np.linalg.norm(ga);g1=np.cross(ga,[0,0,1.]);g1/=np.linalg.norm(g1);g2=np.cross(ga,g1);k=np.flatnonzero(gm>.5);q2=np.stack([P[k]@g1,P[k]@g2],1);md=np.abs(P[k]@ga-np.median(P[k]@ga))<.030
c0=q2[md].mean(0);an=np.arctan2(*(q2[md]-c0).T);best=min((np.abs((an-a0+np.pi/6)%(np.pi/3)-np.pi/6).mean(),a0) for a0 in np.arange(0,np.pi/3,.02))[1];rm=np.linalg.norm(q2[md]-c0,axis=1).mean();ct=c0+rm*np.array([[np.sin(best+i*np.pi/3),np.cos(best+i*np.pi/3)] for i in range(6)])
for _ in range(8):
    jn=np.linalg.norm(q2[md][:,None]-ct[None],axis=2).argmin(1);ct=np.array([.5*(q2[md][jn==i].max(0)+q2[md][jn==i].min(0)) if (jn==i).any() else ct[i] for i in range(6)])
qa=np.stack([P@g1,P@g2],1);kg=np.flatnonzero(gm>.02);dc=np.linalg.norm(qa[kg][:,None]-ct[None],axis=2).min(1);h_=P[kg]@ga;h_=(h_-np.percentile(h_,50))/(np.ptp(np.percentile(h_,[1,99]))/2);print('tubes',ct.round(3).tolist(),np.percentile(dc,[2,25,50,75,98]).round(4))
lo,hi=np.percentile(dc,[4,88]);core=1-ss(lo,hi,dc);gv=np.zeros(len(P));gv[kg]=np.clip(.12+.80*core-.34*ss(.45,1.0,np.abs(h_))+.10*fl_[kg],0,1);gc=ramp(gv,[0,.30,.62,1],[[.008,.085,.060],[.030,.36,.24],[.20,.86,.58],[.82,1.,.92]])
o=o*(1-gm[:,None])+gc*gm[:,None];w[kl]*=(1-gm[kl]);print('glass',glass.sum())
# jewel
t=np.clip(.45+.35*up+.22*N[:,2]+.4*ed-.4*dk,0,1);jc=ramp(t,[0,.4,.75,1],[[.02,.22,.18],[.06,.55,.42],[.35,.92,.74],[.85,1.,.95]]);k=np.flatnonzero(np.isin(part,[HEAD,TAIL])&(y>1.55)&(z>-.12));tr=cKDTree(P[k]);_,j=tr.query(P[k],8,workers=4);v=gem[k].astype(float)
for _ in range(2):v=v[j].mean(1)
gj_=np.zeros(len(P));gj_[k]=ss(.4,.6,v);o=o*(1-gj_[:,None])+jc*gj_[:,None]
# ---- where the painting counts ------------------------------------------------
hp=lum(paint);pg=gr(paint);bad=np.zeros(len(P),bool);sat_=paint[:,0]-paint[:,2]
bad|=(part==TAIL)&((hp>.30)|(paint[:,1]>paint[:,2]*1.0)|(pg>.12));bad|=kh&((hp>.36)|(sat_>.10))&(z<.06)
bad|=kc&(hp>.55)&(pg<.08)|kc&(y>.80)&(ax<.10)
w[lining&((hp>.35)|(pg>.08)|(N[:,2]<.35))]=0;w[kh&~skin&~face&(hp>.30)&(sat_>.10)]=0
k=np.isin(part,[TAIL,HEAD,SKIRT,BODY,PL,PR,TL,TR]);tr=cKDTree(P[bad]);dd,_=tr.query(P[k],distance_upper_bound=.010,workers=4);f_=np.ones(len(P));f_[k]=ss(.001,.008,np.where(np.isfinite(dd),dd,.02));fk=face|skin;f_[fk]=1;w*=f_
# no ragged borders: the share of painting changes slowly over a surface
for ps,l0,h0 in(([SKIRT],.20,.62),([TAIL],.35,.85)):
    k=np.flatnonzero(np.isin(part,ps));sub=np.random.default_rng(0).permutation(len(k))[:70000];ts=cKDTree(P[k][sub]);_,j=ts.query(P[k][sub],20,workers=4);v=w[k][sub]
    for _ in range(2):v=np.minimum(v[j].mean(1),1)
    _,j=ts.query(P[k],4,workers=4);w[k]=np.minimum(w[k],ss(l0,h0,v[j].mean(1)))
tmp=1-ss(.050,.057,ax)*(skin&(y>1.46)&(x>0))*ss(.52,.38,lum(s.at()));fc=(ss(.26,.60,N[:,2])*face*tmp*(gr(s.at())<.1))[:,None];o=o*(1-fc)+s.at()*fc;w[face]=np.minimum(w[face],ss(.26,.60,N[face,2])*tmp[face])
s.w=w.astype(np.float32);c=o*(1-w[:,None])+paint*w[:,None]
# runes: one clear colour, brightest in the middle of the stroke, with a soft halo in the glow picture
g=np.clip(glow,0,1)*(1-ss(.35,.75,w));c=c*(1-g[:,None])+(TEAL*(.72+.28*g[:,None]))*g[:,None]
kt_=np.flatnonzero((part==TL)&(gr(c)>.115));kn=np.flatnonzero(part==TL);nr=cKDTree(P[kt_]).query(P[kn],distance_upper_bound=.012,workers=4)[0];bd=kn[np.isfinite(nr)&(nr<.005)];gd=kn[~np.isfinite(nr)|(nr>=.005)];_,j=cKDTree(P[gd]).query(P[bd],24,workers=4);c[bd]=c[gd][j].mean(1)      # a smear of rune light on the plain hip plate
pr=ss(.20,.40,gr(c))*ss(.30,.55,c[:,1])*(~np.isin(part,[LAMP,TAIL,HEAD]));em=np.maximum(pr,g);G_=(np.maximum(c,TEAL*.8*em[:,None])*em[:,None])*.95+(c*gm[:,None])*1.05+(c*gj_[:,None])*.35
# ---- surface ---------------------------------------------------------------------
rough=np.full(len(P),.92);metal=np.zeros(len(P))
def surf(k,r_,m_):
    global rough,metal;k=np.asarray(k,float);rough=rough*(1-k)+r_*k;metal=metal*(1-k)+m_*k
surf((part==TAIL)|kh,.50,.0);surf(arm,.38,.62);surf(slm,.92,.0);surf((part==BODY)&(ax<.11)&(y>.80)&(y<1.0)&(z<.05),.8,.1);surf(gm>.5,.18,.0);surf(gj_>.5,.14,.0);surf(skin|face,.72,.0)
VW=[(yw,0,1.95,(0,.87,0)) for yw in(0,35,90,140,180,220,270,320)]
if len(sys.argv)>1 and sys.argv[1]=='fin':
    C,E=finish(s,c,G_,rough,metal);s.show(C[s.m],VW,'/tmp/w/s/a.jpg',cols=4,W=500,H=640)
else:
    hv=[(55,3,.22,(.03,1.47,.06)),(0,3,.26,(0,1.47,.05)),(0,5,.7,(0,1.2,0)),(45,8,.62,(.12,1.15,0)),(90,8,.62,(.12,1.15,0)),(-40,8,.75,(-.1,1.1,0)),(-50,0,.95,(0,.5,0)),(45,0,.95,(0,.45,0))]
    s.show(c,hv,'/tmp/w/s/a.jpg',cols=4,W=500,H=560)
