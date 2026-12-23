from paintlib import *
s=Paint('seoha');P,N,part,old,paint,w=s.P,s.N,s.part,s.old,s.paint,s.w.copy();x,y,z=P.T;ax=np.abs(x);t0=time.time()
COAT,BODY,HEAD,TAIL,HALO,GL,GR,PL,PR=range(9)
rel=s.relief();ed,dk=np.clip(rel,0,1)**1.2,np.clip(-rel,0,1);print('relief',round(time.time()-t0,1))
cov=w>.8;o=old.copy();up=np.clip(N[:,1],-.6,1)
cy=lambda c:np.clip(np.minimum(c[:,1],c[:,2])-c[:,0],0,1)      # how cyan
# the plate edges follow the sawtooth of the faces: decide per texel from a wider look around
for p_ in(PL,PR):
    k=np.flatnonzero((np.sign(x)==(1 if p_==PL else -1))&(ax>.10)&(y>1.22)&(y<1.40)&np.isin(part,[COAT,p_]));sub=k[np.random.default_rng(1).permutation(len(k))[:30000]];ts=cKDTree(P[sub]);v=(part[sub]==p_).astype(float);_,j=ts.query(P[sub],24,workers=4)
    for _ in range(4):v=v[j].mean(1)
    _,j=ts.query(P[k],4,workers=4);v=v[j].mean(1)
    if p_==PL:sub0,v0=P[sub],None;part[k]=np.where(v>.5,p_,COAT);TL,VL=cKDTree(P[k]),(v>.5).astype(float)
    else:
        _,j=TL.query(P[k]*[-1,1,1],12,workers=4);v=VL[j].mean(1);part[k]=np.where(v>.5,p_,COAT)
# ---- cloth ---------------------------------------------------------------
kc=part==COAT;q=kc&cov&(lum(paint)>.5)&(y<.72);CL=np.median(paint[q],0);print('cloth colour',CL.round(3))
rad=np.stack([x,0*x,z-.0],1);rad/=np.linalg.norm(rad,axis=1)[:,None]+1e-6;outer=(N*rad).sum(1);ang=np.degrees(np.arctan2(ax,z));sg=np.where(x>=0,1,-1)
fold=noise3(np.stack([ang*sg/11.,y*1.3,0*x],1),1.,3)*.6+noise3(np.stack([ang*sg/5.,y*2.2,0*x],1),1.,4)*.4
soft=noise3(P,9.,5)*.5+noise3(P,22.,6)*.3
sk=ss(.99,.90,y);l=1+.055*fold*sk*ss(.92,.55,y)+.022*soft+.10*up*(1-sk)+.03*up
key=.97+.05*N[:,2]*0-.10*ss(.0,-.9,N[:,1])
cl=CL[None]*(l*key)[:,None]*np.array([1.,.995,.985])
# darker and cooler towards the hem, as painted
cl*=(1-.10*ss(.60,.30,y))[:,None]
lining=kc&(outer<.05)&(y<.95);cl=np.where(lining[:,None],CL[None]*np.array([.60,.575,.56])*(1+.05*fold)[:,None],cl)
# seams: centre back, two shaped seams, yoke, and the stitched line along every free edge
def line(d,wd):return np.exp(-(d/wd)**2)
back=(z<-.02)&kc&~lining;dark=np.zeros(len(P));lite=dark.copy()
def seam(d,on,k=1.):
    global dark,lite
    dark=np.maximum(dark,line(d,.0016)*on*k);lite=np.maximum(lite,line(d-.0040,.0020)*on*k)
arm=(ax>.125)&(y>1.0)
seam(x,back&(y<1.335)&(y>.70)&~arm);p_=.052+.040*ss(1.02,1.26,y)+.030*ss(.98,.80,y);seam(ax-p_,back&(y<1.262)&(y>.965)&~arm);seam(y-1.262-.25*x*x*4,back&(ax<.125))
rim=s.rim(COAT,lambda c:np.stack([c[:,0],0*c[:,0],c[:,2]],1)/(np.hypot(c[:,0],c[:,2])[:,None]+1e-6),out=.12,box=lambda c:(c[:,1]<.80)&~((c[:,1]>.55)&(c[:,2]>.10)&(np.abs(c[:,0])>.10)))
de,_=rim.query(P,distance_upper_bound=.05,workers=4);de=np.where(np.isfinite(de),de,.05);on=(kc&(y<.90)&~lining)*1.
d1=np.abs(de-.0165);dark=np.maximum(dark,.85*line(d1,.0013)*on);lite=np.maximum(lite,.8*line(de-.0120,.0022)*on);dark=np.maximum(dark,.45*ss(.004,.0,de)*on)
crim=s.rim(COAT,lambda c:np.stack([c[:,0],0*c[:,0],c[:,2]+.0],1)/(np.hypot(c[:,0],c[:,2])[:,None]+1e-6),out=.0,box=lambda c:(c[:,1]>1.35)&(np.abs(c[:,0])<.17));dc,_=crim.query(P,distance_upper_bound=.05,workers=4);dc=np.where(np.isfinite(dc),dc,.05);on=(kc&(y>1.33))*1.
dark=np.maximum(dark,.8*line(np.abs(dc-.0150),.0013)*on);lite=np.maximum(lite,.7*line(dc-.0110,.0022)*on)
cl*=(1-.52*dark)[:,None];cl+=(.055*lite)[:,None]*CL;cl*=(1-.30*dk+.10*ed)[:,None]
o[kc]=cl[kc]
# ---- belt, pouch, cords, tags on the coat -------------------------------
LE=np.array([.105,.108,.115]);GO=np.array([.60,.42,.20]);lo=lum(old);warm=old[:,0]-old[:,1]
def lay(base,hi=.5,cr=.5,gl=.35):return base[None]*(1+gl*up+.0*x)[:,None]*(1-cr*dk)[:,None]+(hi*ed)[:,None]*(base[None]*.9+.06)
bz=kc&(y>.86)&(y<1.02)&(ax<.24)&~lining;rr0=np.hypot(x,z);on_=kc&~lining&(y>.60)&(y<1.03)&(ax<.27);hgt=np.zeros(len(P))
for sx in(1,-1):
    k=on_&(np.sign(x)==sx);A_=np.radians(ang[k])-1.6;Y_=(y[k]-.82)*4;X_=np.stack([A_**i*Y_**j for i in range(6) for j in range(4) if i+j<6],1);wt=np.ones(k.sum())
    for _ in range(25):co=np.linalg.lstsq(X_*wt[:,None],rr0[k]*wt,rcond=None)[0];e=rr0[k]-X_@co;wt=np.where(e>.0015,.04,1.)
    hgt[k]=e
k=np.flatnonzero(on_);sub=k[np.random.default_rng(2).permutation(len(k))[:45000]];ts=cKDTree(P[sub]);nb=ts.query_ball_point(P[sub],.020,workers=4);base=np.array([np.percentile(hgt[sub][q],18) for q in nb]);_,j=ts.query(P[k],5,workers=4);loc=np.zeros(len(P));loc[k]=hgt[k]-base[j].mean(1)
belt=on_&(y>.905)&(y<1.02)&(lo<.27)
fr=on_&(ang<75)&(z>.05)
tag=on_&(z>.08)&(ax>.060)&(ax<.1095)&(y>.827)&(y<.913)&(hgt>.007)
gold=on_&(loc>.0026)&(ang<125)&(y>.68)&~tag&~belt&(ax>.082)&((y>.86)|((ax>.137)&(y>.757)))&(ax<.24)
print('ornament',belt.sum(),tag.sum(),gold.sum())
if len(sys.argv)>1 and sys.argv[1]=='orn':
    c=o.copy();c[belt]=[0,0,1];c[gold]=[1,.6,0];c[tag]=[0,1,0];s.show(c,[(0,0,.4,(0,.85,0)),(35,0,.4,(.12,.85,.05)),(-40,0,.4,(-.12,.85,.05)),(75,0,.4,(.12,.85,.05)),(130,0,.4,(0,.85,0)),(-90,0,.4,(0,.85,0)),(180,0,.4,(0,.85,0)),(0,0,1.2,(0,.85,0))],'/tmp/w/s/a.jpg',cols=4,W=500,H=560);sys.exit()
Dp=np.array([np.sin(np.radians(130)),0,np.cos(np.radians(130))]);Rp=np.array([np.cos(np.radians(130)),0,-np.sin(np.radians(130))]);pa,pb=P@Rp-.004,y-.932;tl=np.radians(-9);pa,pb=pa*np.cos(tl)+pb*np.sin(tl),-pa*np.sin(tl)+pb*np.cos(tl);dp=P@Dp
box=np.maximum(np.abs(pa)-.052,np.abs(pb)-.050);qf=kc&(box<.004)&~lining&(z<0)
# height above the cloth: fitted from the ring of cloth around the pouch
A=lambda a,b:np.stack([a*0+1,a,b,a*a,a*b,b*b],1)
ring=kc&(box>.006)&(box<.030)&~lining&(z<0)&(np.abs(P@Dp-np.median(dp[qf]))<.06)&~belt;W=np.linalg.lstsq(A(pa[ring],pb[ring]),dp[ring],rcond=None)[0];ht=dp-A(pa,pb)@W
pouch=kc&(box<.014)&(ht>.0045)&~lining&(z<0)
def smooth_mask(m0,dom,r=12,t=.5):
    k=np.flatnonzero(dom);tr=cKDTree(P[k]);_,j=tr.query(P[k],r,workers=4);v=m0[k].astype(float)
    for _ in range(3):v=v[j].mean(1)
    out=np.zeros(len(P),np.float32);out[k]=v;return out
near=kc&(y>.60)&(y<1.03)&(ax<.27);bm=smooth_mask(belt,near);gm=smooth_mask(gold,near,8);pm=smooth_mask(pouch,near)
tm=smooth_mask(tag,near,8);bA,gA,pA,tA=[ss(.38,.62,v)[:,None] for v in(bm,gm,pm,tm)]
el=np.clip(.55+.45*up,.3,1)[:,None]
leather=(LE[None]*(1+.10*soft)[:,None]*(.75+.5*el))+(.13*ed)[:,None]-(.05*dk)[:,None]
goldc=GO[None]*(.62+.62*el)*(1+.12*soft)[:,None]+(.22*ed)[:,None]*np.array([1,.86,.6])-(.22*dk)[:,None]*GO
o=o*(1-.35*ss(.0,.5,smooth_mask(belt|pouch|gold,near,24)))[:,None]
o=o*(1-bA)+leather*bA;o=o*(1-gA)+goldc*gA
ta,tb=(ax-.0905)/.0180,(y-.870)/.040;sd=np.maximum((np.abs(ta)-1)*.0180,(np.abs(tb)-1)*.040);tg=leather*1.3+(.05*np.clip(tb,-1,1))[:,None];tg=tg+(goldc-tg)*(line(sd+.0045,.0020)[:,None])+0;arch=(np.hypot(ta/.55,np.maximum(tb-.05,0)/.45)<1)&(tb>-.62)&(np.abs(ta)<.55);tg=np.where(arch[:,None],np.array([[.045,.075,.085]])*(1.2+.8*tb)[:,None],tg);o=o*(1-tA)+tg*tA
# pouch: leather box with a flap, stitched gold edge and a gold clasp
q=pouch;pc_=[np.percentile(v[q],[2,98]) for v in(pa,pb)];ca,cb=[(a+b)/2 for a,b in pc_];ha,hb=[(b-a)/2 for a,b in pc_];ua,ub=(pa-ca)/ha,(pb-cb)/hb;print('pouch size',ha.round(3),hb.round(3),q.sum())
sd=np.maximum(np.abs(ua)*ha-ha,np.abs(ub)*hb-hb);pl=leather*1.22;pl=pl+(goldc-pl)*line(sd+.0065,.0016)[:,None]*.9
fl=ub-(-.05-.22*(1-ua*ua));pl=pl*(1-.45*np.exp(-np.clip(-fl,0,9)/.10)*(fl<0))[:,None];pl=pl+(goldc-pl)*(line(fl*hb-.0028,.0013)*(np.abs(ua)<.86))[:,None]*.9
cr=np.hypot((ua)*ha,(ub+.20)*hb);pl=np.where((cr<.0085)[:,None],goldc*1.12,pl);pl=np.where((cr<.0045)[:,None],np.array([[.35,.75,.78]]),pl);o=o*(1-pA)+pl*pA
# ---- hair -----------------------------------------------------------------
Q=np.load('/tmp/w/h/seoha/tailQ.npy');sl=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];sl/=sl[-1];uu=np.linspace(0,1,600);Q6=np.stack([np.interp(uu,sl,Q[:,k]) for k in range(3)],1);Tn=np.gradient(Q6,axis=0);Tn/=np.linalg.norm(Tn,axis=1)[:,None]
kt=part==TAIL;_,j=cKDTree(Q6).query(P[kt],workers=4);u=uu[j];T=Tn[j];B=np.cross(T,[0,0,1.]);B/=np.linalg.norm(B,axis=1)[:,None]+1e-6;M=np.cross(B,T);d=P[kt]-Q6[j];an=np.arctan2((d*M).sum(1),(d*B).sum(1))/(2*np.pi);rr=np.linalg.norm(d,axis=1)
HQ=(part==HEAD)&cov&(lum(paint)<.33)&(y>1.42)&(cy(paint)<.06);hc=np.percentile(lum(paint[HQ]),[4,25,50,75,95]);ht_=paint[HQ].mean(0);ht_/=lum(ht_);print('hair tones',hc.round(3),ht_.round(2))
def strands(an,u,seed):return .52*noise1(an*26+.7*noise1(u*5,8,seed+7),26,seed)+.34*noise1(an*61+.5*noise1(u*8,16,seed+5),61,seed+1)+.24*noise1(an*140,140,seed+2)
def hair(T,Nn,st,k0,relk,dkk):
    H=np.array([.15,.86,.48]);H=H/np.linalg.norm(H);sp=np.clip(1-(T@H)**2,0,1)**5;fz=np.clip(Nn@H*.5+.5,0,1);v=.36+.20*st+.42*sp*fz*(.6+.5*st)+.12*Nn[:,1]+.35*relk-.40*dkk;v=np.clip(v,0,1)
    L_=np.interp(v,[0,.25,.5,.75,1],[hc[0]*.8,hc[1],hc[2]*1.05,hc[3]*1.12,hc[4]*1.18]);tint=np.where((v>.6)[:,None],1,1)*(ht_*(1-ss(.5,1,v))[:,None]+np.array([.95,.96,1.22])*ss(.5,1,v)[:,None]);return L_[:,None]*tint
o[kt]=hair(T,N[kt],strands(an+.5,u,11),0,ed[kt],dk[kt])
face=(part==HEAD)&((lum(old)>.30)|((z>.045)&(ax<.062)&(y<1.53)&(y>1.40)));kh=(part==HEAD)&~(face&cov)&(lum(old)<.34)&(y>1.36)&(old[:,0]-old[:,2]<.16)
tie=np.array([0,1.565,-.055]);d=P[kh]-tie;D=d/np.linalg.norm(d,axis=1)[:,None];axs=np.array([0,-.35,.94]);a1=np.array([1.,0,0]);a2=np.cross(axs,a1);an=np.arctan2(D@a2,D@a1)/(2*np.pi);T=D-(D*N[kh]).sum(1)[:,None]*N[kh];T/=np.linalg.norm(T,axis=1)[:,None]+1e-6
o[kh]=hair(T,N[kh],strands(an+.5,np.linalg.norm(d,axis=1)*2,31),0,.5*ed[kh],.7*dk[kh])
# ---- halo: dark steel, lit edges --------------------------------------------
k=part==HALO;st=np.array([.150,.158,.172]);e=np.clip(.5+.5*up[k],0,1);v=.70+.55*e+.20*soft[k]+.10*noise3(P[k],60.,8);o[k]=st[None]*v[:,None]+(.26*ed[k])[:,None]*np.array([.92,1,1.08])-(.07*dk[k])[:,None]
# ---- black suit, armour, pauldrons ------------------------------------------
glow=np.zeros((len(P),3),np.float32);tp=np.zeros(len(P),np.float32)
for ps in([BODY],[GL],[GR],[PL],[PR]):
    k=np.isin(part,ps);q=k&cov
    q=q&(cy(paint)<.05)&((paint[:,0]>paint[:,2]*1.15)|(ps[0] not in(PL,PR)));m_,b=s.match(k,q);v=m_*(1+.10*soft[k])[:,None]+(.10*ed[k])[:,None]*np.array([.9,1,1.08])*(3.0 if ps[0] in(PL,PR) else 1.)*.8;v*=(1-.55*dk[k])[:,None]
    oldc=ss(*((.03,.10) if ps[0] in(PL,PR) else (.10,.22)),cy(old[k]))[:,None];v=v*(1-oldc)+(np.array([.10,.80,.86])[None]*(.45+1.1*lum(old[k]))[:,None])*oldc if ps[0]!=BODY else v
    o[k]=v
# one cut gem in the middle of each shoulder dome, in a gold ring
k=np.isin(part,[PL,PR]);z0=np.load('bake-seoha.npz')['part'];ch=(z0!=part)&(ax>.10)&(y>1.2);ta_=cKDTree(P[ch]);d_,_=ta_.query(P,distance_upper_bound=.008,workers=4);f_=np.where(np.isfinite(d_),0.,1.);ed,dk=ed*f_,dk*f_
t=np.clip(.42+.36*up[k]+.16*N[k,2]+.05*soft[k]+.45*ed[k]-.40*dk[k],0,1);BZ=[[.07,.045,.032],[.21,.135,.085],[.42,.285,.165],[.66,.49,.31],[.93,.80,.60]];o[k]=ramp(t,[0,.25,.52,.78,1],BZ)
gems=np.zeros(len(P),np.float32);gemk=np.zeros(len(P),bool)
for p_,sx in((PL,1),(PR,-1)):
    k=part==p_;q=k&(cy(old)>.06)&(N[:,0]*sx>.2);C=P[q].mean(0);n=N[q].mean(0);n/=np.linalg.norm(n);e1=np.cross([0,1,0],n);e1/=np.linalg.norm(e1);e2=np.cross(n,e1);d=P-C;aa,bb=d@e1/.019,d@e2/.024;rr=np.hypot(aa,bb);sel=k&(N@n>.15);print('gem',C.round(3),n.round(2),q.sum())
    g=1-ss(.94,1.02,rr);t=np.clip(.5+.5*bb,0,1);gc=ramp(t,[0,.45,.8,1],[[.02,.20,.26],[.05,.50,.56],[.20,.82,.86],[.45,.95,.95]])*(.82+.18*np.sign(np.sin(np.arctan2(bb,aa)*4+.4))*ss(.35,.6,rr))[:,None]+(.55*np.exp(-((aa+.32)**2+(bb-.40)**2)/.030))[:,None]
    ring=line(rr-1.14,.10);gap=line(rr-1.02,.05)+.7*line(rr-1.30,.06)
    v=o*(1-.75*np.clip(gap,0,1))[:,None];v=v+(goldc*1.25-v)*ring[:,None];v=v*(1-g)[:,None]+gc*g[:,None];o=np.where(sel[:,None],v,o);gems=np.where(sel,g*t,gems);gemk|=sel&(rr<1.7)
bk=s.through([BODY,GL,GR]);bk&=(N[:,2]<-.0);t=(ss(-.15,-.55,N[:,2])*bk)[:,None]*.92
fp=s.at();fp=np.where((cy(fp)>.05)[:,None]&(part==BODY)[:,None]&(y>1.0)[:,None],o,fp);o=o*(1-t)+fp*t*np.clip(1-.35*dk,.4,1)[:,None]
# the painting only counts where it shows the same thing as the surface: no steel or cloth on the hair, no hair on the steel
bad=np.zeros(len(P),bool);hp=lum(paint);sat_=paint[:,0]-paint[:,2];bad|=(part==TAIL)&((hp>.30)|(paint[:,1]>paint[:,0]*1.02)|(paint[:,2]<paint[:,0]*.80));bad|=part==HALO;bad|=np.isin(part,[PL,PR]);bad|=kh&((hp>.36)|(paint[:,1]>paint[:,0]*1.02))&(z<.05)
bad|=kc&((y<1.04)|(hp<.42)|(sat_>.20))
sat=paint[:,0]-paint[:,2];bad|=kc&(y>1.0)&(ax>.105)&((hp<.40)|(sat>.17));bad|=kc&(y>1.30)&(ax>.05)&(hp<.40);bad|=kc&(ax>.125)&(y>1.02)&(y<1.30)&(N[:,2]<.45)
k=np.isin(part,[TAIL,HALO,HEAD,COAT,PL,PR]);tr=cKDTree(P[bad]);dd,_=tr.query(P[k],distance_upper_bound=.012,workers=4);f_=np.ones(len(P));f_[k]=ss(.002,.010,np.where(np.isfinite(dd),dd,.02));w=w*f_
k=np.flatnonzero(kc);tr=cKDTree(P[k]);sub=np.random.default_rng(0).permutation(len(k))[:60000];ts=cKDTree(P[k][sub]);_,j=ts.query(P[k][sub],24,workers=4);v=w[k][sub]
for _ in range(3):v=np.minimum(v[j].mean(1),1)
_,j=ts.query(P[k],4,workers=4);w[k]=np.minimum(w[k],ss(.45,.92,v[j].mean(1)))
s.w=w.astype(np.float32)
k=(part==HEAD)&~kh&(z>.02)&(N[:,2]>-.2);o[k]=s.at()[k]
c=o*(1-w[:,None])+paint*w[:,None];
# ---- what shines by itself: the cyan lines and stones -------------------------
q=cy(c);em=ss(.16,.40,q)*(np.isin(part,[BODY,GL,GR]));em=np.maximum(em,gems*.8);cl_=c.max(1);G_=(c*em[:,None])*1.15
# ---- surface: cloth rough, leather and suit half, steel and gold smooth --------
rough=np.full(len(P),.90);metal=np.zeros(len(P))
def surf(k,r_,m_):
    global rough,metal;k=k.astype(float);rough=rough*(1-k)+r_*k;metal=metal*(1-k)+m_*k
surf(np.isin(part,[TAIL])|kh,.52,.0);surf(part==BODY,.55,.10);surf((part==BODY)&(y<.62),.42,.45);surf(np.isin(part,[GL,GR]),.42,.45);surf(np.isin(part,[PL,PR]),.36,.75);surf(part==HALO,.40,.75);surf(bA[:,0],.55,.05);surf(pA[:,0],.55,.05);surf(gA[:,0],.35,.8);surf(tA[:,0],.45,.35);surf(gems>.02,.12,.0)
if len(sys.argv)>1 and sys.argv[1]=='fin':
    C,E=finish(s,c,G_,rough,metal);np.savez('/tmp/w/h/seoha/ok.npz',a=1);s.show(C[s.m],[(yw,0,1.95,(0,.95,0)) for yw in(0,35,90,140,180,220,270,320)],'/tmp/w/s/a.jpg',cols=4,W=500,H=640)
else:
    hv=[(60,10,.42,(.1,1.3,0)),(-60,10,.42,(-.1,1.3,0)),(-130,10,.42,(-.1,1.3,0)),(0,0,.5,(0,.85,0)),(35,0,.4,(.12,.85,.05)),(-40,0,.4,(-.12,.85,.05)),(0,0,.3,(0,1.48,.05)),(20,0,.6,(0,.3,0))]
    s.show(c,hv,'/tmp/w/s/a.jpg',cols=4,W=500,H=560)
