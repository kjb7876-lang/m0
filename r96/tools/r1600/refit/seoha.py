"""Yoon Seo-ha, the back: laced spine, four pointed star, ribbons, dark edge with a gold line, long points on the coat (after her 2D back and the portrait)"""
import sys;sys.path.insert(0,'/tmp/w/r30')
from kit import *
s=Hero('seoha').bake();COAT,BODY,HEAD,TAIL,HALO,GL,GR,PL,PR=range(9)
P,N,pt=s.P,s.NN,s.pt;x,y,z=P.T;ax=np.abs(x);sg=np.where(x>=0,1,-1);o=s.C[s.m].copy();em=s.E[s.m].copy();rgh=s.O[s.m].copy()
# ---- shape: the skirt ends in long points at the side of the back, short ones at the slit; less of a bell at the hips -----
bump=lambda a,c,w:np.clip(1-np.abs(a-c)/w,0,1)**1.35
def warp(V):
    A=np.degrees(np.arctan2(np.abs(V[:,0]),V[:,2]));D=.135*bump(A,124,34)+.050*bump(A,176,22)-.045*bump(A,152,20)-.020*bump(A,92,16)+.02*bump(A,60,20);t=ss(.74,.33,V[:,1])**1.4;Q=V.copy();Q[:,1]-=D*t;rad=unit(V*[1,0,1])
    return Q+rad*(.020*bump(A,124,34)*ss(.45,.2,Q[:,1])*t-.018*np.exp(-((V[:,1]-.79)/.085)**2)*ss(55,85,A)*ss(178,160,A))[:,None]
INK=np.array([.070,.078,.120]);INK2=np.array([.13,.145,.215]);GO=np.array([.60,.42,.20]);LIN=np.array([.165,.180,.330]);CY=np.array([.12,.72,.92])
ang=np.degrees(np.arctan2(ax,z));kc=pt==COAT;out=(N*unit(P*[1,0,1])).sum(1);lin=kc&(out<.05)&(y<.95);cl=kc&~lin
E=rim(s,COAT);Ea=np.degrees(np.arctan2(np.abs(E[:,0]),E[:,2]));E=E[(E[:,1]<.90)&((Ea>168)|(E[:,1]<.60)|((Ea<50)&(E[:,1]<.80)))];de,_=cKDTree(E).query(P,distance_upper_bound=.3,workers=4);de=np.where(np.isfinite(de),de,.3)
mix=lambda a,b,t:a*(1-np.asarray(t)[:,None])+b*np.asarray(t)[:,None]
n1,n2=noise3(P,14.,3),noise3(P,38.,4);vert=noise3(np.stack([ang*sg/4.2,y*1.1,0*x],1),1.,8);vert2=noise3(np.stack([ang*sg/1.7,y*1.6,0*x],1),1.,9)
# ---- cloth: deeper folds in the skirt, wear that climbs from the hem ----------
sk=ss(.98,.72,y)*cl;fold=np.clip(.55*vert+.35*vert2,-1.2,1.2);o[cl]*=.94;o*=(1+.10*fold*sk-.19*ss(.25,.95,-fold)*sk)[:,None]
hemd=np.clip(y-.33,0,1);climb=ss(.31,.0,hemd-.055*vert-.035*vert2)*cl*(y<.72);o=mix(o,o*np.array([.26,.29,.44]),.92*climb)
o=mix(o,o*np.array([.80,.80,.84]),.35*cl*ss(.3,1.2,n1)*ss(.75,.4,y))
# lining: blue violet, as in the picture of her
l0=lum(o);o=np.where(lin[:,None],LIN[None]*(np.clip(l0/np.median(l0[lin]),.55,1.5)*(1+.10*vert))[:,None],o)
# dark edge, gold line, light scuffs on the edge itself
skirt=kc&(y<.905);on=ss(.905,.86,y)*skirt;wd=.0265+.0170*ss(.52,.36,y)*ss(70,98,ang)+.0022*n1;e1=ss(wd+.0016,wd-.0016,de)*on
edge=mix(np.tile(INK,(len(P),1)),np.tile(INK2,(len(P),1)),np.clip(.35+.35*n2+.3*N[:,1],0,1));o=mix(o,edge,e1*np.where(lin,.75,1))
g=line(de-.0325-.0170*ss(.52,.36,y)*ss(70,98,ang),.0032)*on*~lin;o=mix(o,GO*(1.0+.25*n2[:,None]),.92*g);rgh[:,2]=np.maximum(rgh[:,2],.7*g);rgh[:,1]=rgh[:,1]*(1-.5*g)
sc=ss(.0035,.0008,de)*ss(.1,.8,n2)*on*(y<.50)*(de>0)*~((ang>165)&(y>.36))*~lin;o=mix(o,np.tile([.62,.62,.66],(len(P),1)),.75*sc)
# ---- faint ring of signs on each back panel --------------------------------------
Pw=warp(P);kk=cl&(z<0)&(np.abs(ang-141)<4)&(np.abs(y-.500)<.012);c0=np.array([np.abs(Pw[kk,0]).mean(),Pw[kk,1].mean(),Pw[kk,2].mean()]);n0=unit((N[kk]*np.c_[np.where(x[kk]>0,1,-1),np.ones(kk.sum()),np.ones(kk.sum())]).mean(0));up0=unit(np.array([0,1,0])-n0*n0[1]);e0=np.cross(up0,n0);q0=np.stack([np.abs(Pw[:,0]),Pw[:,1],Pw[:,2]],1)-c0;u,v=q0@e0,q0@up0;r=np.hypot(u,v);th=np.arctan2(v,u);W=.0024;ringm=np.maximum.reduce([line(r-.068,W),line(r-.050,W*.7),line(r-.059,.0045)*(np.sin(th*18)>.25)*.75]);sd=(np.abs(u)/.026)**.62+(np.abs(v)/.044)**.62;ringm=np.maximum(ringm,ss(1.06,.96,sd));ringm*=cl*(z<0)
o=mix(o,o*np.array([.22,.25,.40]),.95*ringm*(1-.25*np.clip(n2,0,1)))
# ---- trim on the side seams, gold cord -------------------------------------------
sa=(ang-112-6*ss(.9,.35,y))*np.pi/180*np.hypot(x,z);k=cl*(ss(.87,.84,y)*ss(.36,.38,y));cord=ss(.0052,.0036,np.abs(sa))*k;tw=.75+.35*np.sin((y*560+sa*900));o=mix(o,INK,.75*ss(.0095,.0065,np.abs(sa))*k);o=mix(o,GO[None]*tw[:,None],cord);rgh[:,2]=np.maximum(rgh[:,2],.7*cord)
# ---- collar: dark edge, gold line, blue thread; bands on the upper arms ----------
C_=rim(s,COAT,out=.0);C_=C_[(C_[:,1]>1.345)&(np.abs(C_[:,0])<.17)];dc,_=cKDTree(C_).query(P,distance_upper_bound=.1,workers=4);dc=np.where(np.isfinite(dc),dc,.1);co=kc&(y>1.325)&(ax<.17)
o=mix(o,INK2,ss(.0125,.0105,dc)*co*.95);o=mix(o,GO,line(dc-.0148,.0019)*co);t=line(dc-.0205,.0016)*co;o=mix(o,CY*.8,t*.85);em+=(CY*.45)[None]*t[:,None]
sh,el=np.array([.128,1.292,-.006]),np.array([.236,1.092,-.004]);d=unit(el-sh);q=np.stack([ax,y,z],1)-sh;t=q@d;arm=kc&(ax>.125)&(np.linalg.norm(q-t[:,None]*d,axis=1)<.085);b=ss(.0135,.0120,np.abs(t-.150))*arm;o=mix(o,INK*1.25,b);o=mix(o,GO,line(np.abs(t-.150)-.0118,.0017)*arm*.9)
# yoke seam in gold
yk=line(y-1.262-.25*x*x*4,.0022)*cl*(ax<.115)*(z<-.02);o=mix(o,GO,.85*yk)
# ---- halo: blue steel, a lit stone at the foot of every big spike -----------------
k=pt==HALO;c=np.array([-.006,1.478,-.245]);h=P[k]-P[k].mean(0);l=lum(o[k]);st=np.array([.165,.190,.250]);o[k]=st*np.clip(l/np.median(l),.45,2.4)[:,None]**1.15
hv=np.unique(s.F[s.L==HALO]);HV=s.V[hv];hc=HV.mean(0);_,_,ax3=np.linalg.svd(HV-hc,full_matrices=False);e1_,e2_,nn=ax3;up_=np.array([0,1,0])-nn*nn[1];up_=unit(up_);ri=np.cross(up_,nn)
hc=np.array([-.0057,1.4182,-.2431]);p=P[k]-hc;aa=np.degrees(np.arctan2(p@ri,p@up_));rr=np.hypot(p@ri,p@up_)
k_=np.flatnonzero(k);d=np.full(len(k_),9.)
for a_,sz in((0,1.15),(45,1),(-45,1),(90,1),(-90,1),(142,.72),(-142,.72)):da=(aa-a_+180)%360-180;d=np.minimum(d,(np.abs(np.radians(da)*rr)/.0095+np.abs(rr-.2065)/.021)/sz)
g_=ss(1.0,.90,d);rm=ss(1.42,1.30,d)-g_;o[k_]=mix(o[k_],GO*1.1,np.clip(rm,0,1));o[k_]=mix(o[k_],np.array([.30,.82,1.])*(1.1-.45*d.clip(0,1))[:,None],g_);em[k_]+=np.array([.10,.62,.85])*(g_*(1.15-.55*d.clip(0,1)))[:,None]
tip=ss(.225,.262,rr);o[k_]=mix(o[k_],o[k_]*1.9+np.array([.05,.07,.10]),tip)
# ---- R2913: her front at the size of the game (one texel of the screen = 1 cm): the face sank into brown hair and the legs were one olive mass ---------
def put(t,c):
    global o
    c=np.asarray(c,float);o=mix(o,c if c.ndim==2 else np.tile(c,(len(P),1)),np.clip(t,0,1))
rel=lambda k,p=.6:np.where(k,lum(o)/np.median(lum(o[k])),1.)**p
hd=pt==HEAD;c0=s.C[s.m];skin=hd&(c0[:,0]-c0[:,2]>.075)&(lum(c0)>.20)&(z>-.01)&(y<1.475);hair=(hd&~skin&~((lum(c0)>.42)&(z>.03)))|(pt==TAIL)
face=hd&(np.hypot(x/.062,(y-1.418)/.062)<1.)&(z>.02)
# hair: ink with a violet sheen, no longer the brown of a face in shadow; the strands keep their light
l=lum(o);q=ss(.10,.30,l+.012*n2);put(hair*1.*(1-.0*q),(np.array([.050,.043,.060])[None]*(1-q[:,None])+np.array([.225,.200,.285])[None]*q[:,None])*np.clip(rel(hair,.5),.6,1.5)[:,None])
# skin: paler and lit from the front, the shade the fringe threw over it is taken back
k=skin&(y>1.33);t_=np.clip(l/.62,.25,1.25);tone=o/np.maximum(l,.05)[:,None]*(.835*t_**.74)[:,None]*np.array([1.01,.995,.985]);put(k*ss(.16,.36,l)*.95,np.clip(tone,0,1))
# legs: axis of each leg, angle round it (0 = front)
bd=pt==BODY;ay=np.linspace(0,.95,39);K=bd&(x>.01);ax_=np.array([np.median(x[K&(np.abs(y-v)<.02)]) if v<.86 else .082 for v in ay]);az_=np.array([(np.percentile(z[K&(np.abs(y-v)<.02)],3)+np.percentile(z[K&(np.abs(y-v)<.02)],97))/2 for v in ay]);cx,cz=np.interp(y,ay,ax_),np.interp(y,ay,az_)
leg=bd&(y<.93);an=np.degrees(np.arctan2(ax-cx,z-cz));front=np.exp(-((an-8)/50.)**2);fold=noise3(P*[1,.28,1]+[0,3,0],46.,31);fine=noise3(P,130.,32)
# trousers: blue charcoal, the plane that looks at the camera is a full step lighter, long folds
k=leg&(y>.545);b_=np.array([.088,.094,.116])[None]*(.50+1.15*front)[:,None]*np.clip(rel(k,.55),.6,1.55)[:,None]*(1+.08*fine)[:,None];put(k*ss(.93,.88,y),b_)
put(k*ss(.5,1.4,fold)*(.25+.75*front)*.50*ss(.90,.86,y),[.225,.245,.300]);put(k*ss(-.6,-1.5,fold)*.5*ss(.90,.86,y),INK*.45)
# strap round the thigh: brown leather, gold edge
for yy in(.722,):q=np.abs(y-yy-.006*np.cos(np.radians(an)));k2=leg*ss(.0150,.0135,q);put(k2*(x<0),np.array([.150,.120,.115])[None]*(1+.8*front)[:,None]);put(leg*(x<0)*line(q-.0135,.0022),GO*.95)
# knee and shin: steel plates. a broad lit plane down the middle, dark at the sides, so that every step reads
kn=leg&(y<=.56)&(y>.13);pl=np.clip(rel(kn,.95),.35,2.4);sh_=np.exp(-((an-4)/30.)**2);st1=np.array([.072,.084,.116])*(1-sh_)[:,None]+np.array([.250,.290,.365])*sh_[:,None];put(kn*ss(.565,.555,y)*ss(.13,.15,y),st1*pl[:,None]*(1+.06*fine)[:,None])
cap=leg*np.clip(1-ss(.030,.034,np.hypot((ax-cx-.004)*.95,(y-.512)*.92)),0,1)*(z>cz);put(cap,(np.array([.33,.37,.44])[None]*np.clip(rel(leg&(cap>.5),1.0),.32,1.35)[:,None]*(.66+.40*ss(.482,.540,y))[:,None]))   # R2918: never brighter than the face (it flashed white in the run)
vee=np.abs(y-(.437-.012+.30*np.abs(ax-cx)));put(leg*line(vee,.0052)*(np.abs(an)<78)*(z>cz),GO*1.05);put(leg*line(vee-.0105,.0030)*(np.abs(an)<78)*(z>cz)*(y<.47),INK*.5)
# the light in the shin: long enough to be seen
lx=np.abs(ax-cx-.004);g=leg*(z>cz)*ss(.0088,.0066,lx+.0035*ss(.372,.305,y))*ss(.300,.308,y)*ss(.412,.406,y);put(leg*(z>cz)*ss(.0135,.0110,lx)*ss(.292,.300,y)*ss(.420,.413,y),INK*.4);put(g,[.62,.95,1.]);em+=(np.array([.10,.66,.86])[None]*g[:,None])
# boots: ink, a steel cap on the toe and a light down the instep, pale welt
bt=leg&(y<=.14);put(bt*ss(.145,.13,y),np.array([.082,.090,.128])[None]*(.75+.6*front)[:,None]*np.clip(rel(bt,.6),.55,1.8)[:,None]);tz=ss(.095,.120,z-np.interp(.05,ay,az_)*0);put(bt*tz*ss(.028,.036,y),np.array([.250,.285,.350])[None]*np.clip(rel(bt,.4),.6,1.5)[:,None]);put(line(y-.026,.0026)*bt*.9,[.36,.38,.45]);put(bt*(y<.022),INK*.45)
g=leg*(z>cz)*ss(1.,.75,np.abs(ax-cx)/.013+np.abs(y-.136)/.020);put(g,[.62,.95,1.]);em+=(np.array([.10,.62,.82])[None]*g[:,None])
# suit: a step out of the black in the middle of the body; gloves: cool steel instead of grey
k=bd&(y>=.93);put(k*(z>0)*ss(.10,.02,ax)*.55,o*np.array([1.30,1.42,1.62]));k=(pt==GL)|(pt==GR);put(k*.85,(np.array([.150,.165,.215])[None]*np.clip(rel(k,1.),.3,3.2)[:,None]))
# ---- pieces -------------------------------------------------------------------------
s.C[s.m]=o;s.E[s.m]=em;s.O[s.m]=rgh;s.grow(168);lace,ST,RB,SM=s.room(420,96),s.room(150,150),s.room(330,64),s.room(56,56)
yt,yb=1.225,.935;half=lambda t:.030-.010*t
nv,nu=13,5;tt=np.linspace(0,1,nv);xy=np.stack([np.stack([-np.linspace(-1,1,nu)*half(t),np.full(nu,yt+(yb-yt)*t)],1) for t in tt]);prof=np.array([.0035,.0062,.0070,.0062,.0035]);H=np.tile(prof,(nv,1));H[0]=H[-1]=.0035
sl=slab(s,xy,H,lace,[COAT],stiff=.012,turn=True)
sc_=(0,.905);star(s,sc_,.062,.017,ST,[COAT],inner=.30,stretch=(.78,1.))
for sx in(1,-1):
    nv,nu=9,3;L_=[]
    for t in np.linspace(0,1,nv):
        w=.0125*(1-.0*t) if t<1 else .0125;cx=sx*(.0165+.030*t+.006*np.sin(t*5));yy=.880-(.262+.018*(sx>0))*t;L_.append([[cx-sx*0-(q)*w,yy-(.030*(1-abs(q)) if t==1 else 0)] for q in(-1,0,1)])
    X=np.array(L_)
    if sx<0:pass
    slab(s,X,np.outer(np.linspace(1,1,nv),[.0040,.0075,.0040]),RB,[COAT],wall=True,sink=.001,turn=True)
# studs: small stars along the dark edge and the yoke
E2=E[(E[:,2]<-.03)];studs=[(q*.093,1.236) for q in(1,-1)]
for sx in(1,-1):
    for yy in(.66,.56,.46):
        e=E2[(np.sign(E2[:,0])==sx)&(np.abs(E2[:,1]-yy)<.01)&(np.abs(E2[:,0])<.10)]
        if len(e):studs.append((np.abs(e[:,0]).mean()*sx+sx*.0440,yy))
for c in studs:star(s,c,.0135,.0055,SM,[COAT],inner=.42)
print('pieces',len(s.F)-s.nf0,'tris')
# shade under the pieces
m=back_mask([np.r_[xy[0],xy[1:,-1],xy[-1][::-1],xy[::-1,0]]]+[X_ for X_ in []],s,blur=.009)*cl*(z<0);o*=(1-.45*m)[:,None]
a=np.arange(8)*np.pi/4;r8=np.where(np.arange(8)%2==0,.062,.030);m=back_mask([np.stack([np.sin(a)*r8*.85,.903+np.cos(a)*r8],1)],s,blur=.010)*cl*(z<0);o*=(1-.5*m)[:,None]
s.C[s.m]=o
# ---- pictures of the pieces ----------------------------------------------------------
def pic_lace(u,v):
    w=(u-.5)*2;c=np.ones(u.shape+(3,))*INK*1.15*(1+.35*(1-np.abs(w)))[...,None];n=13;f=(v*n)%1;s_=np.where((np.floor(v*n)%2)==0,1,-1)
    for sgn in(1,-1):
        d=np.abs(w*.62-sgn*(f-.5)*1.05)*48/np.hypot(1,1.);t=np.exp(-(d/3.0)**4)*(np.abs(w)<.62);c=c*(1-.6*np.exp(-(d/6.0)**4)*(np.abs(w)<.66))[...,None];c=c*(1-t[...,None])+np.array([.80,.76,.70])*(1-.25*np.abs(w))[...,None]*t[...,None]
    q=np.hypot((np.abs(w)-.64)*48,(((v*n)%1)-.0)*420/n);q=np.minimum(q,np.hypot((np.abs(w)-.64)*48,(((v*n)%1)-1.)*420/n));e=np.exp(-(q/4.6)**4);c=c*(1-e[...,None])+GO*1.25*e[...,None];e=np.exp(-(q/2.0)**4);c=c*(1-e[...,None])+.03*e[...,None]
    e=np.exp(-((np.abs(w)-.90)/.055)**2);return c*(1-e[...,None])+GO*1.05*e[...,None]
s.fill(lace,lambda u,v:pic_lace(v,u),rough=.55)
def pic_star(u,v):
    X,Y=(u-.5)*2,(.5-v)*2;a=np.arctan2(X,Y);r=np.hypot(X,Y);f=np.sign(np.sin(a*4));c=GO*(1.18+.30*f)[...,None]*(1-.10*r)[...,None];d=np.abs(X)*1.45+np.abs(Y)*.95;t=ss(.36,.33,d);rim_=ss(.44,.41,d)-t;c=c*(1-rim_[...,None])+np.array([.16,.10,.05])*rim_[...,None];g=np.array([.06,.42,.62])+np.array([.22,.45,.38])*np.clip(.5+.6*Y+.35*np.where(X<0,1,-1),0,1)[...,None];return c*(1-t[...,None])+g*t[...,None]
def glow_star(u,v):
    X,Y=(u-.5)*2,(.5-v)*2;d=np.abs(X)*1.45+np.abs(Y)*.95;return (ss(.36,.20,d)[...,None])*np.array([.06,.45,.62])
s.fill(ST,pic_star,glow_star,.35,.8)
s.fill(SM,lambda u,v:GO*(1.25+.35*np.sign(np.sin(np.arctan2(u-.5,.5-v)*4)))[...,None],rough=.35,metal=.8)
def pic_rib(u,v):
    w=np.abs(u-.5)*2;c=np.ones(u.shape+(3,))*np.array([.185,.205,.400])*(1.15-.35*v+.10*np.sin(u*9+v*5))[...,None];e=np.exp(-((w-.80)/.085)**2);c=c*(1-e[...,None])+GO*.95*e[...,None];q=np.exp(-((v-.80)/.012)**2)[...,None];return c*(1-q)+GO*1.1*q
s.fill(RB,lambda u,v:pic_rib(v,u),rough=.7)
s.weld()
V=s.V;kv=np.zeros(len(V),bool);kv[np.unique(s.F[np.isin(s.L,[COAT,99])])]=True;k=kv&(V[:,1]<.90)&(np.abs(V[:,0])<.36);V1=np.where(k[:,None],warp(V),V);s.weld();s.renormal(V1,k);print('lowest cloth',V1[k,1].min().round(3))
seal(s);s.save()
if __name__=='__main__':s.look([(180,0,1.75,(0,.86,0)),(135,15,1.75,(0,.86,0)),(155,15,.8,(0,.60,0)),(0,0,1.75,(0,.86,0))],f'{R}seoha1.jpg',cols=4)
