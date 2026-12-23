# painted sheet of the abyss spear: steel in the armour's tone, carved runes that glow, leather wrap
from neon_spear import *
from PIL import ImageFilter
rng=np.random.default_rng(11);G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
def noise(sx,sy,seed=0):r=np.random.default_rng(seed).normal(size=(H,W)).astype(np.float32);r=cv2.GaussianBlur(r,(0,0),sigmaX=sx,sigmaY=sy);return r/(r.std()+1e-9)
STEEL=np.array([.150,.180,.195]);LIT=np.array([.60,.69,.70]);DARK=np.array([.045,.055,.066]);GLOW=np.array([.13,.86,.58]);CORE=np.array([.78,1.,.90]);LEATHER=np.array([.165,.125,.080])
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);col=np.tile(STEEL.astype(np.float32),(H,W,1));rough=np.full((H,W),.42,np.float32);metal=np.ones((H,W),np.float32);SS=4
def lines(box,L,ss=SS):
    """anti-aliased strokes; L: (points in sheet px, width px)"""
    x0,y0,w,h=box;im=Image.new('L',(w*ss,h*ss));d=ImageDraw.Draw(im)
    for p,wd in L:
        q=[((x-x0)*ss,(y-y0)*ss) for x,y in p];wd=np.broadcast_to(np.asarray(wd,float),(len(q),))
        for i in range(len(q)-1):
            a,b=np.array(q[i]),np.array(q[i+1]);u=b-a;l=np.hypot(*u)+1e-6;v=np.array([-u[1],u[0]])/l;ra,rb=wd[i]*ss/2,wd[i+1]*ss/2;d.polygon([tuple(a+v*ra),tuple(b+v*rb),tuple(b-v*rb),tuple(a-v*ra)],fill=255)
        for a,r in zip(q,wd):r=r*ss/2;d.ellipse([a[0]-r,a[1]-r,a[0]+r,a[1]+r],fill=255)
    o=np.zeros((H,W),np.float32);o[y0:y0+h,x0:x0+w]=np.asarray(im.resize((w,h),Image.LANCZOS))/255.;return o
# --- lathe: tone from the profile (rims light, creases dark), rings, wrap
Y=Y0+(xx/W)*(Y1-Y0);r=np.interp(Y[0],prof[:,0],prof[:,1]);k=G(r[None].repeat(3,0),2.)[1]-G(r[None].repeat(3,0),13.)[1];lat=yy<LH;turn=(yy-2)/(LH-4)     # turn: 0..1 round the shaft
ring_=np.zeros(W,bool)
for c,h in((-.452,.012),(-.322,.010),(.302,.010),(.600,.011),(.648,.012),(.692,.014)):ring_|=np.abs(Y[0]-c)<h
grip=(Y[0]>-.309)&(Y[0]<.289);butt=Y[0]<-.466;coll=(Y[0]>.612)&~ring_
t=np.where(ring_,.36,np.where(butt,.20,np.where(coll,.13,.085)))[None]*np.ones((H,1));c=STEEL*(1-t[...,None])+LIT*t[...,None]
kk=np.clip(k/.0022,-1,1)[None,:,None];c=c+np.clip(kk,0,1)*LIT*.34;c=c*(1-.55*np.clip(-kk,0,1))
c=c*(1+.055*noise(46,1.2,1)+.035*noise(3,3,2)-.05*np.clip(noise(16,12,3),0,3))[...,None]
# butt and collar carry carved flutes
fl=np.abs(np.sin(turn*np.pi*8));c=np.where((butt|coll)[None,:,None],c*(.70+.38*fl**.6)[...,None],c)
# wrap: a leather strap wound round the grip, 26 turns, each strap domed with a lit upper lip and a worn middle
pitch=.0225;u=((Y+turn*pitch)/pitch)%1.;dome=np.sin(np.pi*u)**.55;wear=np.clip(.5+.35*noise(9,7,5),0,1);lea=LEATHER*(.38+.85*dome)[...,None]*(1+.22*noise(1.6,1.6,6)*.5)[...,None]+np.array([.20,.165,.115])*(np.exp(-((u-.30)/.11)**2)*(.35+.65*wear))[...,None]
lea*=(1-.6*np.exp(-((u-.02)/.05)**2)-.6*np.exp(-((u-.98)/.05)**2))[...,None]
g_=grip[None];c=np.where((g_&lat)[...,None],lea,c);rough=np.where(g_&lat,.82,rough);metal=np.where(g_&lat,0,metal)
col=np.where(lat[...,None],c,col)
# --- blade panel
box=(BX,BY,BW,BHH);inb=(xx>=BX)&(xx<BX+BW)&(yy>=BY)&(yy<BY+BHH);by=B0+(xx-BX-6)/(BW-12)*(B1-B0);bx=(yy-BY-BHH/2)/(BHH/2-6)*SX;f=np.load('/tmp/w/h/neon/spear-form.npz');lw=np.interp(by[0],f['ys'],f['L'])[None];rw=np.interp(by[0],f['ys'],f['R'])[None];wd=np.where(bx<0,lw,rw);q=np.abs(bx)/np.maximum(wd,1e-4);ed=np.maximum(wd,1e-4)-np.abs(bx)
# distance to the outline in sheet px, so that the notch walls get the same ground edge as the long sides
ins=(inb&(ed>0)).astype(np.uint8);dist=cv2.distanceTransform(ins,cv2.DIST_L2,5)*(B1-B0)/(BW-12)
bev=np.clip(1-dist/np.minimum(.0125,.42*np.maximum(lw,rw)),0,1)
flat=np.clip((q-.17)/.55,0,1);side=np.where(bx<0,1.,.80)
v=.115+.175*flat*side+.10*np.clip((by-.75)/.42,0,1);v=v*(1+.10*noise(70,1.4,7)+.06*noise(2.2,34,8)+.10*noise(30,18,9)*(1-bev))
c=STEEL*(1-v[...,None])+LIT*v[...,None];edge=np.where(bev>0,.50+.28*(1-bev),0.);c=np.where((bev>0)[...,None],STEEL*(1-edge[...,None])+LIT*edge[...,None],c)
c*=(1-.62*np.exp(-((dist-.0128)/.0011)**2)*(np.maximum(lw,rw)>.03))[...,None];c+=(np.exp(-(dist/.0013)**2)*.40)[...,None]*LIT;c+=(np.exp(-((np.abs(bx)-.17*wd)/.0010)**2)*.20*(by>.745))[...,None]*LIT
c*=(1-.55*np.exp(-(q/.10)**2))[...,None];c*=(1-.55*np.clip((.775-by)/.06,0,1))[...,None]
nick=np.clip(noise(5,3,12)-1.5,0,2)*(bev>.1);c*=(1-.25*np.clip(nick,0,1))[...,None]
col=np.where(inb[...,None],c,col);rough=np.where(inb,np.where(bev>0,.26,.40),rough)
# --- thorns: root dark, tip lit, a lit spine
tb=(xx>=TX)&(yy>=TY)&(yy<TY+TH);tu=(xx-TX)/TW;tv=(yy-TY)/TH;sp=np.maximum(np.exp(-((tv-.0)/.05)**2),np.maximum(np.exp(-((tv-1)/.05)**2),np.exp(-((tv-.5)/.05)**2)));v=.06+.42*tu**1.4+.34*sp*(.25+.75*tu)
c=(STEEL*(1-v[...,None])+LIT*v[...,None])*(1+.08*noise(40,2,13))[...,None]*(.50+.50*np.clip(tu/.25,0,1))[...,None];col=np.where(tb[...,None],c,col)
# --- carved light
mm=(BW-12)/(B1-B0)*1e-3;px=lambda y,x:(BX+6+(y-B0)/(B1-B0)*(BW-12),BY+BHH/2+x/SX*(BHH/2-6))
def jag(P,a,it,rg):
    P=[np.array(p,float) for p in P]
    for _ in range(it):
        o=[P[0]]
        for p,q_ in zip(P[:-1],P[1:]):d=q_-p;o+=[(p+q_)/2+np.array([-d[1],d[0]])*rg.uniform(-a,a),q_]
        P=o
    return P
rb=np.random.default_rng(5);L=[]
c0=[px(y,x) for y,x in((.752,0),(.80,.0012),(.86,-.0014),(.92,.0012),(.98,-.0010),(1.04,.0008),(1.100,0),(1.128,0))];L.append((c0,[5.2*mm,5.0*mm,4.8*mm,4.2*mm,3.6*mm,2.8*mm,1.8*mm,.7*mm]))
for P,w0 in(([(.795,-.001),(.818,-.020),(.826,-.019),(.840,-.044)],3.4),([(.865,-.001),(.884,-.018),(.892,-.017),(.902,-.032)],3.0),([(.935,-.001),(.951,-.014),(.957,-.013),(.970,-.025)],2.6),([(.815,.001),(.842,.020),(.850,.018),(.872,.040)],3.4),([(.890,.001),(.912,.016),(.919,.015),(.936,.032)],3.0),([(.965,.001),(.984,.012),(.990,.011),(1.004,.021)],2.4),([(.826,-.019),(.812,-.034)],2.2),([(.850,.018),(.832,.036)],2.2)):L.append(([px(a,b) for a,b in P],np.linspace(w0,.9,len(P))*mm))
carve=lines(box,L)*(inb&(ed>.004))
# shaft: two straight carved lines with rune stops, a lightning line down the lower shaft, dots in the collar rings
sx=lambda y:(y-Y0)/(Y1-Y0)*W;sy=lambda t:2+t*(LH-4);M_=[]
for t0 in(.25,.75):
    M_.append(([(sx(.328),sy(t0)),(sx(.580),sy(t0))],3.2))
    for k_,y in enumerate((.352,.392,.432,.472,.512,.552)):s=1 if k_%2 else -1;M_.append(([(sx(y),sy(t0)),(sx(y+.010),sy(t0+.055*s)),(sx(y+.022),sy(t0+.055*s))],[2.8,2.6,1.6]))
    z=[(sx(-.340-i*.0078),sy(t0+(.05 if i%2 else -.05))) for i in range(13)];M_.append((z,np.r_[1.4,np.full(11,3.2),1.2]))
for t0 in(.0,.25,.5,.75,1.):
    for y,h_ in((.670,.012),):M_.append(([(sx(y-h_*.6),sy(t0)),(sx(y+h_*.6),sy(t0))],4.4))
    M_.append(([(sx(-.505),sy(t0)),(sx(-.560),sy(t0))],[4.2,1.2]))
carve=np.maximum(carve,lines((0,0,W,LH),M_));wide=np.clip(G(carve,3.4)*1.7,0,1);glow=np.clip(G(carve,13)*1.9,0,1);rim=np.clip(G(carve,2.)*2.4,0,1)*(1-np.clip(carve*1.4,0,1))
col=col*(1-.62*rim[...,None]);col=col+glow[...,None]*GLOW*.20+wide[...,None]*GLOW*.10;core=np.clip(G(cv2.erode(carve,np.ones((3,3))),1.2),0,1)
col=col*(1-carve[...,None])+(GLOW*(1-.62*core[...,None])+CORE*.62*core[...,None])*carve[...,None];col=np.clip(col,0,1)
emi=np.clip((GLOW*(1-.55*core[...,None])+CORE*.55*core[...,None])*carve[...,None]*.95+GLOW*(wide*.16+glow*.09)[...,None],0,1);rough=np.where(carve>.4,.55,rough);metal=metal*(1-carve)
if __name__=='__main__':
    sv=lambda a,sz,p,q_:Image.fromarray((np.clip(cv2.resize(a.astype(np.float32),sz,interpolation=cv2.INTER_AREA),0,1)*255).astype(np.uint8)).save(p,quality=q_,method=6)
    sv(col,(W,H),'/tmp/w/tex/neon-spear-map.webp',90);sv(emi,(W//2,H//2),'/tmp/w/tex/neon-spear-emi.webp',86);h2=(512,152);R=cv2.resize(rough.astype(np.float32),h2,interpolation=cv2.INTER_AREA);Me=cv2.resize(metal.astype(np.float32),h2,interpolation=cv2.INTER_AREA);sv(np.stack([np.ones_like(R),R,Me],-1),h2,'/tmp/w/tex/neon-spear-orm.webp',86)
    import os
    print([os.path.getsize('/tmp/w/tex/neon-spear-'+k+'.webp') for k in('map','emi','orm')])
    from see import *
    z=np.load('/tmp/w/tex/neon-spear.npz');v=z['V'][z['F']].reshape(-1,3);f=np.arange(len(v)).reshape(-1,3)
    im=np.asarray(Image.open('/tmp/w/tex/neon-spear-map.webp').convert('RGB')).astype(np.float32)/255
    o=[]
    for y,e,h,c in((0,0,1.9,(0,.28,0)),(0,0,.62,(0,.93,0)),(45,0,.62,(0,.93,0)),(90,0,.62,(0,.93,0)),(180,20,.62,(0,.93,0)),(30,0,.62,(0,-.35,0))):
        i,b,zz,ax=view(v,f,y,e,h,c,330*2,900*2);m=i>=0;x=np.full(i.shape+(3,),.13,np.float32);g=i[m];uvp=(z['UV'][g]*b[m][...,None]).sum(1).astype(np.float32);nn=(z['CN'][g]*b[m][...,None]).sum(1);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;a_=np.radians(y);Ld=np.array([np.sin(a_-.7)*.7,.75,np.cos(a_-.7)*.7]);Ld/=np.linalg.norm(Ld);D=np.array([np.sin(a_),0,np.cos(a_)]);bad=(nn@D)<-.2;k=(.55+.60*np.clip(nn@Ld,0,1))[:,None];x[m]=tex(im,uvp)*k;t=x[m];t[bad]=[1,0,0];x[m]=t;o.append(x.reshape(900,2,330,2,3).mean((1,3)))
    a=np.concatenate(o,1);b=cv2.resize(col.astype(np.float32),(a.shape[1],int(a.shape[1]*H/W)),interpolation=cv2.INTER_AREA);Image.fromarray((np.clip(np.concatenate([a,b]),0,1)*255).astype(np.uint8)).save('/tmp/w/s/a.jpg',quality=90)
