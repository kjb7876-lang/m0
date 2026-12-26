from paintlib import *
from holes import border
s=Paint('gunner');P,N,part=s.P,s.N,s.part;x,y,z=P.T;ax=np.abs(x);d=np.load('/tmp/w/rig/gunner-rig.npz');pn=[str(q) for q in d['pn']];FP=d['P'];pid=FP[s.f];V,F=s.V,s.F;n=len(P)
COAT,CLIN,SKIN,HAIR,SUIT,STRAP,PANTS,GLOVE,BOOTS,TECH,TEAL,GLASS=range(12);RP='/tmp/w/s/g_rel.npy';RP2='/tmp/w/s/g_rel2.npy';import gunner_coat as GC
of=lambda *a:np.isin(pid,[i for i,q in enumerate(pn) if q in a or q.split('.')[0] in a])
if os.path.exists(RP) and len(np.load(RP,mmap_mode='r'))==n and 'relief' not in sys.argv:rel=np.load(RP)
else:rel=s.relief(Hm=1.80,cen=(0,.84,0));np.save(RP,rel);np.save(RP2,s.relief(Hm=1.80,cen=(0,.84,0),wd=.017))
rel2=np.load(RP2)                                       # the same depth picture blurred wide: the long soft folds
ed,dk=np.clip(rel,0,1)**1.2,np.clip(-rel,0,1);up=np.clip(N[:,1],-.6,1);soft=noise3(P,9.,5)*.5+noise3(P,22.,6)*.3;fine=noise3(P,60.,7);grain=noise3(P,190.,8);th=np.arctan2(x,z);sx=np.where(x>=0,1,-1)
line=lambda d_,wd:np.exp(-(d_/wd)**2);mix=lambda a,b,m:a*(1-m[:,None])+b*m[:,None];tile=lambda *q:np.tile(np.array(q,float),(n,1))
R5=[0,.25,.5,.75,1]
WHI=[[.320,.335,.420],[.545,.565,.650],[.735,.752,.812],[.858,.870,.905],[.945,.952,.968]]     # coat: white cloth with cool shade
LNG=[[.105,.112,.165],[.185,.198,.270],[.285,.300,.385],[.410,.428,.520],[.600,.615,.700]]     # its lining
LNK=[[.215,.225,.295],[.345,.360,.440],[.480,.495,.575],[.595,.610,.685],[.735,.750,.815]]     # the lining below the belt, seen behind the dark legs: one step lighter (as in the drawing) so the legs stand out from it on a dark floor
SUT=[[.055,.068,.078],[.118,.142,.156],[.205,.240,.258],[.310,.352,.372],[.500,.552,.570]]     # tech suit
STR=[[.034,.044,.050],[.075,.092,.100],[.125,.150,.160],[.195,.228,.238],[.380,.425,.432]]     # webbing
PAN=[[.032,.036,.044],[.072,.078,.092],[.122,.131,.150],[.192,.204,.227],[.340,.357,.385]]
GLO=[[.032,.038,.044],[.072,.083,.093],[.122,.138,.150],[.200,.222,.236],[.410,.445,.460]]
BOO=[[.040,.048,.055],[.092,.108,.119],[.158,.181,.196],[.250,.281,.296],[.470,.510,.525]]
STL=[[.058,.071,.084],[.128,.152,.172],[.215,.248,.275],[.335,.378,.408],[.700,.752,.780]]     # armour plates
SIL=[[.300,.312,.350],[.490,.505,.550],[.680,.695,.735],[.840,.852,.882],[.985,.99,1.0]]
im=s.pw
def art(px,py):return np.clip(samp(im,px*2,py*2),0,1)
c=np.zeros((n,3));rough=np.full(n,.8);metal=np.zeros(n);glow=np.zeros((n,3))
# ---- distance to the cut edge of each coat sheet
edge=np.full(n,.09)
def rimof(names,src,box=None,cap=.09):
    k=np.flatnonzero(np.isin(FP,[pn.index(q) for q in src]));f_=F[k];g,E,_=border(V,f_);Q=np.zeros((g.max()+1,3));Q[g]=V;a,b=Q[E[:,0]],Q[E[:,1]]
    if box is not None:m=box((a+b)/2);a,b=a[m],b[m]
    t=np.linspace(0,1,9)[None,:,None];pt=(a[:,None]*(1-t)+b[:,None]*t).reshape(-1,3);q=np.flatnonzero(of(*names));dd,_=cKDTree(pt).query(P[q],workers=4);edge[q]=np.minimum(dd,cap)
uq=lambda q:np.clip(GC.line(np.arctan2(np.abs(q[:,0]),q[:,2]),q[:,1]),0,1.05)
for k in'LR':rimof(('skirt%s_out'%k,'skirt%s_in'%k),('skirt%s_out'%k,),lambda q:(q[:,1]<GC.hem(uq(q))+.012)|(uq(q)>.97)&(q[:,1]<GC.SLIT-.004))      # hem and slit
def sharp(names,ang=50,cap=.09):
    """distance to the folded outline of a solid sheet"""
    k=np.flatnonzero(np.isin(FP,[i for i,q in enumerate(pn) if q in names]));f_=F[k];_,g=np.unique(np.round(V[f_].reshape(-1,3)*2e5),axis=0,return_inverse=True);g=g.reshape(-1,3);fn=np.cross(V[f_[:,1]]-V[f_[:,0]],V[f_[:,2]]-V[f_[:,0]]);fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-12;D_={}
    for i,t in enumerate(g):
        for a,b in((0,1),(1,2),(2,0)):D_.setdefault((min(t[a],t[b]),max(t[a],t[b])),[]).append((i,f_[i][a],f_[i][b]))
    pt=[V[a]*(1-t)+V[b]*t for r in D_.values() if len(r)==2 and fn[r[0][0]]@fn[r[1][0]]<np.cos(np.radians(ang)) for _,a,b in r[:1] for t in np.linspace(0,1,7)]
    q=np.flatnonzero(of(*names));dd,_=cKDTree(np.array(pt)).query(P[q],workers=4);edge[q]=np.minimum(dd,cap)
for k in'LR':sharp(('lapel'+k,));sharp(('plk'+k,))
rimof(('mant_out','mant_in'),('mant_out',));_new=[q for q in pn if q[:3] in('lam','brc','grv','knp','shp','hbk')];[sharp((q,),40,.05) for q in _new]
rimof(('hood_out','hood_in'),('hood_out',),lambda q:np.hypot(q[:,0],q[:,2]+.0247)>.012);rimof(('collarc_out','collarc_in'),('collarc_out',))
# ---- white cloth: broad cool shade, soft pulls at waist and elbow, dust only at the hem
cl=np.isin(part,[COAT,CLIN]);sk=of('skirtL_out','skirtR_out');uc=uq(P);sc_=(np.pi-GC.T0)*np.hypot(x,z);run=np.clip(rel2,-1,1)*.75+noise3(np.stack([th*2.2,y*.9,0*x],1),1.,3)*.5;ct=of('coat')
thr=noise3(np.stack([th*95,y*70,z*60],1),1.,9);low=ss(.17,.0,y-GC.hem(uc))*of('skirtL_out','skirtR_out','skirtL_in','skirtR_in')
mj=ss(1.075,.975,y)*(sk|ct&(ax<.21))                 # jacket and skirt change over into each other's folds
sh_=.62+.17*up+.08*N[:,2]+.13*mj*run+.13*(1-mj)*(.6*soft+.30*np.clip(rel2,-1,1)*ct)+.045*soft+.022*thr+.02*grain+(.30*ed-.40*dk)*(1-.55*mj)-.10*low
# seams: coat front beside the lapel, shoulder yoke, side seam, sleeve seam, elbow patch; each a dark line with a light lip
ad=lambda a,b:np.abs((a-b+np.pi)%(2*np.pi)-np.pi);wr_=np.array([.3145,.838,.038]);el_=np.array([.273,1.070,-.017]);shd=np.array([.172,1.322,-.022]);Ps=P*np.stack([sx,1+0*sx,1+0*sx],1)
armk=ct&(ax>.205)|of('slvL','slvR');body=ct&~armk
def seam(dv,w=.0013):return line(dv,w)
S1=body*seam(ax-np.interp(y,[1.0,1.12,1.25,1.33],[.118,.112,.118,.140]))*(z>.0)*ss(1.335,1.315,y);yk_=1.262+.34*np.maximum(ax-.004,0);S2=body*seam(y-yk_,.0016)*(z<-.02);S3=(body|sk)*seam(x)*(z<0)*ss(1.262,1.256,y)*(y>GC.SLIT);S4=(body*(y>1.017)|sk)*seam(ax-np.interp(y,[.80,.90,1.0,1.1,1.24],[.084,.073,.067,.072,.092]))*(z<-.02)*ss(0,-.006,y-yk_)*ss(.82,.92,y)
u1=(Ps-el_)@((wr_-el_)/np.linalg.norm(wr_-el_));qa=np.cross(Ps-el_,(wr_-el_)/np.linalg.norm(wr_-el_));S5=armk*ct*(seam(u1-.150)+seam(u1+.060)*(z<.03));
v0=np.arctan2(z-(-.0),ax-np.interp(y,[.84,1.07,1.32],[.3145,.273,.172]));S6=armk*ct*seam(ad(v0,np.pi*.62)*.045)
K1=sk*seam((uc-.30)*sc_)*ss(1.0,.99,y)
pk=sk*line(np.abs((y-.86)+(.55*(np.abs(np.degrees(th))-58)/57.3*.16)),.0022)*ss(44,47,np.abs(np.degrees(th)))*ss(76,73,np.abs(np.degrees(th)))
hd=of('hood_out');H1=hd*(seam(ax-np.interp(z,[-.10,0,.08],[.050,.056,.044]),.0012)*(y>1.42)*(N[:,1]>-.2)+seam(x,.0012)*(y>1.5))
S_=np.clip(S1+S2+S3+S4+S5+S6+K1+H1,0,1)*(cl&(part==COAT));lip=np.zeros(n)
hemb=line(edge-.0165,.0011)*(sk|hd);stc=line(edge-.0128,.0009)*(np.mod((y+.6*x+.8*z)*150,1)<.58)*(sk|hd)
# folds a game pixel can hold (2 cm and wider): the coat gathers at the waist, pulls from the armpits over the shoulder blades and creases inside the elbow, the hood lies in folds on the neck and shades it. lying on his face the back is all one sees of him
def fold(px_,py_,m,pts,w,a):
    """a valley with a lit lip on its upper side, along a smooth line through pts (px_, py_ = place on the cloth); it opens and closes at the ends"""
    q=np.array(pts,float);q=np.vstack([2*q[0]-q[1],q,2*q[-1]-q[-2]]);u=np.linspace(0,1,7)[:-1,None];L=[.5*(2*b_+(c_-a_)*u+(2*a_-5*b_+4*c_-d_)*u**2+(3*b_-a_-3*c_+d_)*u**3) for a_,b_,c_,d_ in zip(q,q[1:],q[2:],q[3:])];L=np.vstack(L+[q[-2][None]])
    k=np.flatnonzero(m);D=np.full(len(k),9.);side=np.zeros(len(k));arc=np.zeros(len(k));X,Y=px_[k],py_[k];g=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))]
    for i,(p0,p1) in enumerate(zip(L[:-1],L[1:])):
        e=p1-p0;t=np.clip(((X-p0[0])*e[0]+(Y-p0[1])*e[1])/(e@e),0,1);dx,dy=X-p0[0]-t*e[0],Y-p0[1]-t*e[1];d_=np.hypot(dx,dy);r=d_<D;D[r]=d_[r];side[r]=dy[r];arc[r]=((g[i]+t*(g[i+1]-g[i]))/g[-1])[r]
    tp=np.sin(np.pi*np.clip(arc,.02,.98))**.6;o=np.zeros(n);o[k]=a*tp*(-np.exp(-(D/w)**2)+.42*np.exp(-((D-1.9*w)/w)**2)*ss(-.002,.004,side));return o
bk=(body|sk)&(z<.03);fd=np.zeros(n)
for pts,w,a in(([(.172,1.052),(.120,1.030),(.062,1.022),(.006,1.034)],.0125,.24),([(-.172,1.040),(-.112,1.018),(-.050,1.026)],.0120,.23),([(.170,1.108),(.112,1.076),(.050,1.066)],.0130,.20),([(-.170,1.098),(-.118,1.070),(-.066,1.072),(-.022,1.088)],.0125,.21),   # the waist, drawn in by the belt
  ([(.176,1.205),(.128,1.182),(.086,1.146),(.060,1.104)],.0140,.21),([(-.176,1.198),(-.120,1.176),(-.074,1.132)],.0140,.21),([(.170,1.258),(.116,1.240),(.066,1.208)],.0125,.18),([(-.170,1.252),(-.122,1.240),(-.078,1.214),(-.046,1.176)],.0125,.18),                    # shoulder blades
  ([(.052,.985),(.060,.930),(.074,.860)],.0115,.16),([(.128,.985),(.142,.920),(.160,.840)],.0125,.16),([(-.074,.985),(-.084,.920),(-.090,.850)],.0120,.16),([(-.146,.985),(-.158,.930),(-.168,.870)],.0115,.15)):fd+=fold(x,y,bk,pts,w,a)                                  # gathers below it
aa=ad(v0,np.pi*.5)*.055                                                                                                                                    # round the sleeve, from the crook of the elbow outwards
for u0,w,a,sl in((-.022,.0115,.20,.35),(.020,.0120,.22,-.25),(.062,.0110,.15,.30)):fd+=fold(aa,u1-sl*aa,armk*ct>0,[(-.10,u0),(-.02,u0),(.03,u0+.006),(.085,u0-.004)],w,a)
hb_=of('hood_out')&(z<.02);ha=np.arctan2(x,-(z+.01))*.105                                                                                                   # the hood's own drape round the neck
for pts,w,a in(([(-.17,1.452),(-.09,1.418),(.0,1.404),(.10,1.424),(.17,1.462)],.0130,.22),([(-.16,1.512),(-.07,1.470),(.03,1.462),(.12,1.488)],.0125,.17)):fd+=fold(ha,y,hb_,pts,w,a)
hk=np.flatnonzero(FP==pn.index('hood_out'));hp=V[np.unique(F[hk])];hp=hp[hp[:,1]<np.quantile(hp[:,1],.30)];q=np.flatnonzero(body&(y>1.20));dn=np.full(n,9.);dn[q]=cKDTree(hp).query(P[q],workers=4)[0];fd-=.24*np.exp(-(np.maximum(dn-.004,0)/.020)**2)*body                  # its shade on the shoulders
sh_=sh_+1.8*fd
v=np.clip(sh_+.135-.30*S_-.26*hemb-.34*pk+.07*ss(.0165,.0145,edge)*(sk|hd),0,1);o=ramp(v,R5,WHI);o=mix(o,tile(.56,.58,.66),.45*stc);o=mix(o,tile(.47,.46,.50),np.clip(.42*low*(.6+.6*np.clip(run+.3,0,1)),0,.6));k=part==COAT;c[k]=o[k];rough[k]=.86
INK=[[.030,.036,.080],[.052,.066,.138],[.092,.120,.225],[.165,.215,.365],[.330,.410,.590]];WSH=[[.250,.290,.440],[.400,.460,.620],[.560,.620,.755],[.690,.740,.840],[.840,.870,.930]]
mt=of('mant_out','mant_in');mlow=np.interp(ax,[0,.018,.050,.078,.104,.128,.152],[1.088,1.110,1.184,1.200,1.148,1.206,1.322]);skh_=of('skirtL_out','skirtR_out','skirtL_in','skirtR_in','plkL','plkR')
stk=noise3(np.stack([th*13,y*1.6,z*2],1),1.,51)*.60+noise3(np.stack([th*37,y*3.2,z*3],1),1.,52)*.34+noise3(np.stack([th*96,y*6,z*4],1),1.,53)*.16                                   # brush hairs: long and thin, along the fall of the cloth
hi_=np.where(skh_,(y-GC.hem(np.clip(uc,0,1)))/.184,np.where(mt,(y-mlow)/.105,9.));hi_=np.where(of('plkL','plkR'),(y-.286)/.184,hi_)
deep_=ss(.46,.10,hi_+.34*stk);wash=ss(.86,.30,hi_+.42*stk);inkm=lambda o,v_,k_:mix(mix(o,ramp(np.clip(v_,0,1),R5,WSH),wash*k_*.92),ramp(np.clip(v_-.06,0,1),R5,INK),deep_*k_)
c[k]=inkm(o,v,(skh_|mt)*1.)[k]
# navy border where the cloth is cut: hood, yoke
bd=np.where(y>1.578,ss(.0082,.0064,ax)*(z>-.02),ss(.0170,.0145,edge))*(hd|of('hood_in'))+ss(.0095,.0075,edge)*of('mant_out');c[k]=mix(c,ramp(np.clip(v-.10,0,1),R5,INK),np.clip(bd,0,1)*.94)[k]
lp=of('lapelL','lapelR','plkL','plkR');lv=np.clip(sh_+.05-.30*line(edge-.0074,.0010)+.06*ss(.0070,.0056,edge)-.10*line(edge-.0092,.0016),0,1);c[lp]=inkm(mix(ramp(lv,R5,WHI),ramp(np.clip(lv-.12,0,1),R5,INK),np.maximum(ss(.0125,.0105,edge)*~of('plkL','plkR'),of('plkL','plkR')*ss(.0215,.0195,(np.abs(th)-GC.ang(0.,y))*np.hypot(x,z)))*.94),lv,of('plkL','plkR')*0.)[lp];sl_=of('slvL','slvR');lv=np.clip(sh_-.26*line(u1-.196,.0012),0,1);c[sl_]=mix(ramp(np.clip(lv-.08,0,1),R5,INK),tile(.16,.74,.86),line(u1-.196,.0024))[sl_]
v=np.clip(.44+.14*up+.12*run*of('skirtL_in','skirtR_in')+.05*soft+.02*thr+.26*ed-.36*dk-.12*low-.16*ss(.12,-.03,z)*of('hood_in')+.10*line(edge-.0165,.0016),0,1);k=part==CLIN;c[k]=ramp(v,R5,LNG)[k];rough[k]=.88;k=of('skirtL_in','skirtR_in');c[k]=mix(ramp(np.clip(v+.25,0,1),R5,LNK),ramp(np.clip(v-.04,0,1),R5,INK),deep_*.10)[k];k=of('mant_in');c[k]=ramp(v,R5,INK)[k]
# ---- tech suit: sculpted panels cut by dark grooves, each with a lit lower lip; the seam down the middle glows
k=part==SUIT;tk=of('torso')&(z>-.01)&(ax<.20)
def poly(pts):
    """distance (metres, on x-y) to a mirrored broken line"""
    q=np.array(pts,float);dd=np.full(n,9.)
    for a,b in zip(q[:-1],q[1:]):
        e=b-a;t=np.clip(((ax-a[0])*e[0]+(y-a[1])*e[1])/(e@e),0,1);dd=np.minimum(dd,np.hypot(ax-a[0]-t*e[0],y-a[1]-t*e[1]))
    return dd
g_=np.minimum.reduce([poly(q) for q in([(.022,1.318),(.040,1.298),(.092,1.300)],[(.014,1.205),(.040,1.196),(.072,1.205),(.110,1.232)],[(.052,1.196),(.048,1.120),(.060,1.040),(.058,.975)],[(.014,1.105),(.048,1.112)],[(.054,1.080),(.100,1.115)],[(.022,1.318),(.022,1.330),(.050,1.356)])])
gr=tk*line(g_,.0017);gl_=tk*line(g_-.0036,.0016);colr=of('collar')
wv=.5+.5*np.sin((x+y*.5)*900)*np.sin((y-x*.5)*900);v=np.clip(.45+.22*up+.10*N[:,2]+.09*soft+.03*wv+.03*grain+.46*ed-.48*dk-.34*gr+.20*gl_+.05*colr-.16*colr*line(y-1.372,.0014),0,1);o=ramp(v,R5,SUT);ry=of('railL','railR');py=np.interp(y,[.935,.985,1.291,1.3945,1.41],[545,508,282,217,207]);dx=x*738.6;lm=np.interp(py,[206,220,240,262,290,360,400,440,480,508],[30,33,37,38,43,45,45,48,53,58]);w=ss(lm,lm-6,np.abs(dx))*ss(.12,.45,N[:,2])*(z>.02)*(y>.975)
AR=art(448.3+dx,py)*(1.06-.22*dk+.20*ed+.03*grain)[:,None];o=mix(o,AR,w);c[k]=o[k];rough[k]=.52
# ---- trousers: dark, dull, with seams and a flat fly
k=part==PANTS;lx=ax-np.interp(y,[.1,.45,.84],[.113,.102,.092]);la=np.arctan2(z-.008,lx);sm=line(la,.035)*(y<.90)+line(la-np.pi*.999,.03)*(y<.80)+line(ad(la,1.05),.028)*ss(.90,.88,y)*ss(.55,.57,y);fly=line(x,.0012)*(z>0)*ss(.80,.815,y)*ss(.93,.92,y)+line(ax-.026,.0011)*(z>0)*ss(.845,.85,y)*ss(.93,.92,y)
fo=noise3(np.stack([la*2.2,y*16,sx*3.],1),1.,13);v=np.clip(.42+.22*up+.07*N[:,2]+.10*fo*(.4+.6*line(y-.42,.10))+.06*soft+.03*grain+.42*ed-.46*dk-.22*np.clip(sm+fly,0,1),0,1);c[k]=ramp(v,R5,PAN)[k];rough[k]=.84
# ---- gloves without fingers: hard knuckle plate, stitched edge; past the first joint the skin shows
k=part==GLOVE;J=__import__('gunner_cfg').J;fing=['Index','Middle','Ring','Pinky'];cutd=np.full(n,-.1);best=np.full(n,9.)
for f_ in fing+['Thumb']:
    a,b,e=[np.array(J[f_+q]) for q in'123'];m0=a+(b-a)*(.62 if f_!='Thumb' else .75);dv=(b-a)/np.linalg.norm(b-a)
    for p0,p1 in((a,b),(b,e)):
        ee=p1-p0;t=np.clip(((Ps-p0)@ee)/(ee@ee),0,1.3);dd=np.linalg.norm(Ps-p0-t[:,None]*ee,axis=1);w=dd<best;w&=k;sg=(Ps-m0)@dv if p0 is a else np.full(n,.02);cutd[w]=sg[w];best[w]=dd[w]
bare=ss(-.0008,.0008,cutd)*k;hb=k&(y<.80)&(y>.735)&(ax>.318);kn_=hb*ss(.012,.009,np.abs(y-.768))*(1-ss(.028,.034,np.abs(z-.050)))
v=np.clip(.44+.24*up+.10*np.abs(N[:,0])+.07*soft+.05*fine+.50*ed-.46*dk+.12*kn_-.30*line(np.abs(y-.768)-.0125,.0014)*hb*(1-ss(.028,.034,np.abs(z-.050)))+.22*line(cutd+.0028,.0013)-.25*line(cutd+.0055,.0008),0,1);SK=np.array([.835,.690,.615]);skh=np.clip(.92+.10*up-.34*dk+.12*ed+.05*soft,.45,1.05)
c[k]=mix(ramp(v,R5,GLO),SK[None]*skh[:,None]*np.array([1,.985,.97]),bare)[k];rough[k]=.55;rough[k&(bare>.5)]=.70
# ---- webbing and belt
k=part==STRAP;v=np.clip(.45+.20*up+.09*soft+.05*grain+.05*np.sin((y+.3*th)*1500)+.46*ed-.46*dk,0,1);o=ramp(v,R5,STR);bl=of('belt');w=ss(61,55,np.abs(x*742))*ss(.2,.5,N[:,2])*(z>0)*bl;o=mix(o,art(448.3+x*742,508+np.clip((.9750-y)/.040,0,1)*32)*(1.08-.2*dk+.2*ed)[:,None],w);c[k]=o[k];rough[k]=.70
# ---- boots
k=part==BOOTS;sole=of('soleL','soleR');bx=ax-np.interp(y,[.0,.1,.45],[.122,.112,.102]);fs=line(bx,.0014)*(z>-.01)*ss(.12,.14,y)*ss(.29,.28,y);toe=line(z-(.088-.45*np.abs(bx)),.0015)*(y>.03)*(y<.08);cuf=of('bcuffL','bcuffR');lac=(z>0)*(np.abs(bx)<.022)*(y>.10)*(y<.24)*line(np.mod(y*38+np.abs(bx)*9,1)-.5,.13)
v=np.clip(.44+.22*up+.07*N[:,2]+.10*soft+.07*fine+.04*grain+.50*ed-.46*dk-.26*np.clip(fs+toe,0,1)+.05*cuf-.18*lac-.08*ss(.07,.02,y)+.09*ss(.10,.16,y),0,1);o=ramp(v,R5,BOO);x0=np.interp(y,[0,.08,.2,.32],[.118,.113,.1055,.0985]);py=np.interp(y,[0,.04,.06,.108,.188,.268,.318],[1163,1138,1112,1078,1050,1027,994]);px=np.interp(py,[992,1040,1095,1165],[365,367,362,350])-(ax-x0)*np.interp(y,[0,.06,.12,.32],[790,740,560,560]);px=np.clip(px,np.interp(py,[992,1040,1095,1125,1165],[334,340,334,316,309]),np.interp(py,[992,1040,1095,1125,1165],[393,391,390,389,389]));o=mix(o,art(px,py)*(1.22-.25*dk+.34*ed)[:,None],ss(.30,.65,N[:,2])*.85*(1-of('soleL','soleR')));dirt=ss(.11,.02,y)*(.35+.4*np.clip(soft+.4,0,1));o=mix(o,tile(.175,.170,.168),dirt*.4);o[sole]=(np.array([.062,.066,.072])*(1+.5*ed-.4*dk+.25*soft)[:,None])[sole];c[k]=o[k];rough[k]=.58;rough[sole]=.8
# ---- plates and rings: brushed steel with bright worn bevels, two rivets on the knee
k=part==TECH;br=noise3(np.stack([x*60,y*420,z*60],1),1.,31);v=np.clip(.43+.26*up+.16*N[:,2]+.05*br+.06*fine+.06*soft+.66*ed-.44*dk,0,1);o=ramp(v,R5,STL);x0=np.interp(y,[.08,.45,.84],[.110,.099,.096]);off=ax-x0;fa=1.30-.25*dk+.34*ed+.05*br
m=of('thpL','thpR');py=np.interp(y,[.560,.607,.722,.800],[758,726,642,587]);lo_=np.interp(py,[585,640,680,740,760],[368,349,342,338,336]);ag=np.degrees(np.arctan2(off,z+.006));px=np.maximum(np.interp(py,[585,760],[380,374])-ag*.92,lo_+3+2*soft);o=mix(o,art(px,py)*fa[:,None]*1.10,m*.88)
m=of('knpL','knpR');o=mix(o,art(376.5-(off-.008)*800,np.interp(y,[.392,.545],[868,772]))*fa[:,None],m*ss(.10,.45,N[:,2])*.92)
m=of('shpL','shpR');o=mix(o,art(372.5-(off-.008)*880,np.interp(y,[.318,.405],[932,860]))*fa[:,None],m*ss(.10,.45,N[:,2])*.92)
m=of('buckle');o=mix(o,art(448.3+x*736,508.5+np.clip((.9765-y)/.043,0,1)*31)*(1.25+.3*ed)[:,None],m*ss(.2,.6,N[:,2]))
m=of('railL','railR');o=mix(o,art(448.3+x*738.6,np.interp(y,[.985,1.291],[508,282]))*1.1,m*1.);c[k]=o[k];rough[k]=.40;metal[k]=.45
# ---- light strips
SHL=[[.235,.255,.340],[.440,.468,.560],[.660,.690,.765],[.835,.858,.900],[.965,.975,.995]]
lam_=of('lam0L','lam1L','lam2L','lam0R','lam1R','lam2R');shl=of('grvL','grvR','knpL','knpR','shpL','shpR')|lam_;v=np.clip(.60+.22*up+.16*N[:,2]+.03*br+.05*soft+.30*ed-.40*dk-.10*ss(.25,.14,y),0,1);o=ramp(v,R5,SHL);eb=ss(.0062,.0046,edge);chv=of('knpL','knpR')*line(y-.468+.55*np.abs(off-.008)-.016,.0021)*(np.abs(off-.008)<.040)*ss(.20,.45,N[:,2]);o=mix(o,ramp(np.clip(v-.22,0,1),R5,STL),np.clip(eb+.9*chv,0,1));c[shl]=o[shl];rough[shl]=.42;metal[shl]=.10
dst=of('brcL','brcR');v=np.clip(.40+.24*up+.12*N[:,2]*0+.05*br+.05*soft+.50*ed-.40*dk+.34*line(edge-.0034,.0022)-.22*line(edge-.0088,.0012),0,1);c[dst]=ramp(v,R5,STL)[dst];rough[dst]=.38
k=part==TEAL;tp=np.where(of('brlL','brlR'),.80,0)+np.where(of('light'),ss(.98,1.24,y),ss(.612,.715,y));t=np.clip(.62+.42*tp+.10*ed-.1*dk,0,1.05);core=ss(.0042,.0012,np.where(of('light'),np.abs(x),.0042));cl_=np.array([.10,.62,.78])[None]*(1-tp)[:,None]+np.array([.30,.98,.98])[None]*tp[:,None]+np.array([.30,.06,.04])[None]*(core*tp)[:,None];c[k]=np.clip(cl_*t[:,None],0,1)[k];glow[k]=np.clip(cl_*t[:,None]*.80,0,1)[k];rough[k]=.3
# ---- blue glass: deep at the rim, lit from below, one hard window of light
k=part==GLASS
for q in('orbL','orbR','lenL','lenR','core'):
    m=of(q);C0=P[m].mean(0);r_=np.linalg.norm(P[m]-C0,axis=1).max();nn=N[m];axis=nn.mean(0);axis/=np.linalg.norm(axis);fr=1-np.clip(nn@axis,0,1);L1=np.array([-.35,.80,.50]);L1/=np.linalg.norm(L1);hl=np.clip(nn@L1,0,1);b=np.clip(nn@-np.array([-.2,.85,-.1]),0,1)
    ax_=np.clip(nn@axis,0,1);sf=np.clip(.5+.5*(nn@L1),0,1);cd=(noise3(P[m],34.,41)*.6+noise3(P[m],75.,42)*.4)*.5;q_=np.clip(.10+.72*sf**1.5+.16*cd-.42*ss(.45,.05,ax_)+.26*b**2,0,1)
    o=ramp(q_,[0,.25,.5,.75,1],[[.010,.030,.150],[.022,.095,.430],[.045,.215,.760],[.130,.420,.960],[.420,.740,1.]]);w_=ss(.958,.985,hl)*.95+.22*ss(.86,.955,hl);o=o*(1-w_[:,None])+np.array([.90,.96,1.])*w_[:,None]
    c[m]=np.clip(o,0,1);glow[m]=np.clip(o*.26,0,1);rough[m]=.12
# ---- hair
k=part==HAIR;i0=pn.index('hair');fk=np.flatnonzero(FP==i0);lk=np.zeros(len(F),int);lk[fk]=(F[fk].min(1)-F[fk].min())//66;ton=np.random.default_rng(3).uniform(-1,1,199)[lk[s.f]]*(pid==i0)
sth=noise3(np.stack([x*210,y*13,z*210],1),1.,21)*.6+noise3(np.stack([x*430,y*20,z*430],1),1.,22)*.4;v=np.clip(.50+.10*up+.08*N[:,2]+.130*ton+.190*sth+.26*ed-.50*dk-.30*ss(1.560,1.600,y)+.18*line(y-1.545,.017)*(.5+.6*np.clip(sth+.5,0,1))-.16*ss(.045,-.02,z),0,1);c[k]=ramp(v,R5,SIL)[k];rough[k]=.50
# ---- face: the painted face, brought onto the head by its eyes, nose, mouth and chin
from face_fit import fit;yf=fit(P)      # where the point sits once the face is fitted to the picture
k=part==SKIN;py=np.interp(yf,[1.380,1.4184,1.4515,1.4655,1.479,1.512,1.560,1.6],[236,210,186,175.5,166,144.5,104,76]);kx=np.interp(yf,[1.418,1.453,1.512],[745,755,815]);px_=448.3+x*kx;im=s.pw
def ref(px,py):return np.clip(samp(im,px*2,py*2),0,1)
SK=np.array([.880,.720,.640]);sh=np.clip(.94+.07*N[:,2]+.10*up-.32*dk+.12*ed-.24*ss(1.425,1.395,y)*(z<.10)-.18*ss(.070,.015,z),.40,1.04);skin=SK[None]*sh[:,None]*np.array([1,.985,.97])
fz=(z>.045)&(N[:,2]>.05);dxp=np.abs(px_-448.3);jw=np.interp(py,[150,172,180,188,196,202,207,211],[29,28,26.5,24,19.5,14.5,8.5,2]);low_=ss(150,161,py)*ss(212,206,py)*ss(jw,jw-9,dxp)
eye=np.maximum(*[ss(1.0,.80,np.hypot((px_-ex)/14.0,(py-144.5)/8.0)) for ex in(426.,470.5)])
w=np.clip(low_+eye,0,1)*fz*ss(.10,.50,N[:,2]);R=ref(px_,py);o=mix(skin,R,w)
brow=np.maximum(*[line((py-(133.8+(-.10)*(q*(px_-448.3)-22))),2.1)*ss(8,11,q*(px_-448.3))*ss(36,32,q*(px_-448.3)) for q in(1,-1)])*fz*(1-ss(.5,.9,eye)*.4);o=mix(o,tile(.20,.20,.25),np.clip(brow*1.05,0,1))
c[k]=o[k];rough[k]=.70
ir=(R[:,2]>R[:,0]*1.45)&(R[:,2]>.35);gl=eye*fz*ir*k;glow+=(np.stack([.15*R[:,0],.50*R[:,1],.70*R[:,2]],1)*gl[:,None])
# ---- no pepper: on white cloth a seam, stitch or crease thinner than a game pixel stays a soft line (in the game picture it breaks up into black dots)
def calm(k,drop,keep,seed=5,n_=120000,near=24,rank=14):
    l=lum(c[k].astype(np.float32));rs=np.random.default_rng(seed).choice(len(k),min(len(k),n_),replace=False);_,q=cKDTree(P[k[rs]]).query(P[k],near,workers=4);fl=np.sort(l[rs][q],1)[:,rank]-drop;g=np.where(l<fl,(fl+(l-fl)*keep)/np.maximum(l,1e-3),1);c[k]=np.clip(c[k]*g[:,None],0,1);print('calmed',len(k),round(float((g>1).mean()),3),'most',round(float(g.max()),2))
calm(np.flatnonzero((part==COAT)&~mt&~of('slvL','slvR','plkL','plkR','lapelL','lapelR')),.10,.20)
# lying on his face he is one white lump: the furrow down the back and the shade under the hood part it into hood, two shoulder blades and skirt (a cool shade, a quarter at its deepest; shoulder blades, sleeves and the edges of the skirt keep their white)
dnw=np.full(n,9.);q=np.flatnonzero((body|sk)&(y>1.12));dnw[q]=cKDTree(hp).query(P[q],workers=4)[0]
furrow=np.exp(-(x/.082)**2)*ss(1.38,1.27,y)*ss(.80,.95,y)*ss(.0,-.05,z)*(body|sk);hoodsh=np.exp(-(np.maximum(dnw-.010,0)/.066)**2)*(body|sk)*ss(.04,-.02,z);nape=of('hood_out')*ss(1.485,1.405,y)*ss(.02,-.03,z)*.85;waist=np.exp(-((y-1.030)/.048)**2)*(body|sk)*ss(.0,-.05,z)*.80
# between the two halves of the skirt and along the inside of each fold the cloth falls away from the light: a broad soft shade that runs down from the waist
lap=np.exp(-(x/.115)**2)*sk*ss(.99,.90,y)*ss(.36,.62,y)*ss(.0,-.05,z)*.70
dimm=np.clip(np.maximum.reduce([furrow,hoodsh,nape,waist,lap]),0,1)*(part==COAT);c=c*(1-dimm[:,None])+c*np.array([.735,.765,.835])[None]*dimm[:,None]
VW=[(yw,0,1.80,(0,.84,0)) for yw in(0,40,90,140,180,220,270,320)];A1=sys.argv[1] if len(sys.argv)>1 else ''
if A1=='fin':C,E=finish(s,c,glow,rough,metal,least=np.where(part==COAT,.74,0.));s.show(C[s.m],VW,'/tmp/w/s/a.jpg',cols=4,W=430,H=640)
elif A1=='back':s.show(c,[(180,8,1.0,(0,1.15,-.05)),(180,55,1.0,(0,1.15,-.05)),(225,30,1.0,(0,1.15,0)),(135,30,1.0,(0,1.15,0)),(90,10,.9,(.1,1.15,0)),(0,5,.9,(0,1.15,0))],'/tmp/w/s/a.jpg',cols=3,W=600,H=620)
elif A1=='near':s.show(c,[(0,3,.24,(.0,1.49,.05)),(38,3,.26,(.0,1.49,.0)),(0,0,.52,(0,1.25,0)),(35,0,.52,(0,1.20,0)),(0,0,.40,(0,.88,0)),(50,0,.40,(.05,.84,0)),(80,0,.36,(.3,.84,0)),(20,5,.46,(0,.18,0)),(180,8,.62,(0,1.38,0)),(200,0,.8,(0,.75,0))],'/tmp/w/s/a.jpg',cols=5,W=400,H=480)
else:s.show(c,VW,'/tmp/w/s/a.jpg',cols=4,W=430,H=640)
