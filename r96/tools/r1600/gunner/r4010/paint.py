# skin, hair, eyes. Painted in the plane of the face: X, Y in half face widths
yy,xx=np.mgrid[0:R,0:1152].astype(np.float32);X=xx/PXW-1.8;Y=1.49-yy/PXW;AX=abs(X);C=lambda *c:np.array(c,np.float32)
def mix(a,c,k):return a*(1-k[...,None])+C(*c)*k[...,None]
def mul(a,c,k):return a*(1-k[...,None]*(1-C(*c)))
def seg(pts,w0,w1=None):
    """distance-like coverage of a tapering stroke through pts"""
    pts=np.array(pts,float);from scipy.interpolate import CubicSpline as CS;t=np.linspace(0,1,len(pts));q=CS(t,pts)(np.linspace(0,1,48));o=np.zeros_like(X);w=np.interp(np.linspace(0,1,48),np.linspace(0,1,len(w0)),w0);b=(X>q[:,0].min()-.15)&(X<q[:,0].max()+.15)&(Y>q[:,1].min()-.15)&(Y<q[:,1].max()+.15);xs,ys=X[b],Y[b];best=np.full(xs.shape,9.)
    for i in range(47):
        a,c_=q[i],q[i+1];d=c_-a;s=np.clip(((xs-a[0])*d[0]+(ys-a[1])*d[1])/(d@d+1e-9),0,1);r=np.hypot(xs-a[0]-s*d[0],ys-a[1]-s*d[1])-(w[i]*(1-s)+w[i+1]*s);best=np.minimum(best,r)
    o[b]=best;o[~b]=9.;return o
cov=lambda d,soft:np.clip(.5-d/soft,0,1)
sk=np.zeros((R,1152,3),np.float32)+C(.755,.665,.625)
rf_=cv2.imread('/tmp/w/fc/rf.png')[:,:,::-1].astype(np.float32)/255;rf_=cv2.GaussianBlur(rf_,(0,0),9)
rc=cv2.remap(rf_,(430+X*313).astype(np.float32),(557-Y*313).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
n1=gf(rng.normal(size=X.shape).astype(np.float32),22)*22;n2=gf(rng.normal(size=X.shape).astype(np.float32),5)*5
sk*=1+(.030*n1+.012*n2)[...,None]
sk=mul(sk,(.84,.83,.88),.75*ss(.62,1.0,AX))                                   # planes turning away
sk=mul(sk,(.84,.77,.80),.60*G(AX,.62,.17)*G(Y,-.92,.24))                    # hollow of the cheek
sk=mix(sk,(.80,.710,.660),.45*G(AX,.50,.17)*G(Y,-.40,.12))                  # cheekbone
sk=mul(sk,(.64,.53,.55),.46*np.exp(-((AX-.52)/.36)**4)*np.exp(-((Y-.125)/.095)**2))    # shade between lid and brow
sk=mul(sk,(.56,.42,.44),.75*np.exp(-((AX-.22)/.085)**2)*np.exp(-((Y-.07)/.13)**2))     # inner corner
sk=mul(sk,(.72,.64,.69),.52*np.exp(-((AX-.52)/.26)**4)*np.exp(-((Y+.225+.05*(AX-.5))/.062)**2))    # under the eye
sk=mul(sk,(.74,.62,.65),np.where(X>0,.62,.22)*np.exp(-((AX-(.125+.05*np.clip(-Y,0,.7)))/.055)**2)*ss(.04,-.12,Y)*ss(-.62,-.25,Y))   # side planes of the bridge
sk=mix(sk,(.90,.82,.765),.55*np.exp(-((X+.015)/.036)**2)*ss(.02,-.30,Y)*ss(-.66,-.56,Y))
sk=mul(sk,(.62,.44,.43),.80*np.exp(-(AX/.165)**4)*np.exp(-((Y+.735)/.034)**2))         # underside of the nose
for s in(-1,1):
    sk=mix(sk,(.25,.115,.115),.92*cov(seg([(s*.050,-.722),(s*.085,-.712),(s*.118,-.722)],[.006,.013,.006]),.018))    # nostril
    sk=mul(sk,(.60,.43,.42),(.62 if s>0 else .38)*cov(seg([(s*.188,-.635),(s*.200,-.675),(s*.182,-.722)],[.001,.006,.003]),.030))      # wing
sk=mul(sk,(.86,.76,.75),.45*np.exp(-(AX/.035)**2)*np.exp(-((Y+.84)/.06)**2))           # groove
# mouth, traced from the front picture (x widths kept to the narrower mouth of the portrait)
ML=-1.045;MW=.318;tx=np.clip(AX/MW,0,1);line=ML+.012*np.cos(tx*np.pi*1.5)*(1-tx)-.004*tx
upt=line+.088*(1-tx**1.7)*(1-.16*np.exp(-(AX/.035)**2))*ss(1,.82,tx)+.004;lot=line-.100*(1-tx**2.2)**.8*ss(1,.9,tx)
up=ss(-.012,.012,upt-Y)*ss(-.004,.004,Y-line)*(AX<MW);lo=ss(-.018,.018,Y-lot)*ss(-.004,.004,line-Y)*(AX<MW)
sk=mix(sk,(.585,.375,.345),.80*up);sk=mix(sk,(.755,.545,.500),.65*lo);sk=mix(sk,(.76,.64,.61),.35*lo*np.exp(-((Y-(line-.045))/.018)**2)*np.exp(-(AX/.16)**2))
sk=mix(sk,(.215,.085,.09),.95*cov(seg([(-MW-.01,ML-.008),(-.2,ML+.000),(-.06,ML+.012),(0,ML+.006),(.06,ML+.012),(.2,ML+.0),(MW+.01,ML-.008)],[.003,.009,.009,.011,.009,.009,.003]),.016))
sk=mul(sk,(.66,.52,.52),.70*np.exp(-(AX/.19)**4)*np.exp(-((Y+1.195)/.036)**2))          # under the lip
sk=mul(sk,(.80,.70,.71),.40*np.exp(-((AX-.345)/.05)**2)*np.exp(-((Y+1.065)/.05)**2))
sk=mix(sk,(.86,.735,.665),.30*np.exp(-(AX/.16)**2)*np.exp(-((Y+1.42)/.09)**2))
sk=mul(sk,(.49,.44,.50),.85*ss(-1.60,-1.74,Y+.10*AX**2*0))                              # under the chin
for s in(-1,1):                                                                        # brows: hairs laid along a heavy straight stroke
    bp=[(s*.170,.085),(s*.36,.150),(s*.58,.232),(s*.80,.262),(s*.97,.205)];d=seg(bp,[.036,.056,.050,.030,.004]);body=cov(d+.012,.05);hr=np.zeros_like(X)
    for q in range(170):
        t0=rng.uniform(0,.93);k_=np.linspace(0,1,5);bx=np.interp(t0,k_,[v[0] for v in bp]);by=np.interp(t0,k_,[v[1] for v in bp]);wd=np.interp(t0,k_,[.030,.050,.045,.028,.008]);y0=by+rng.uniform(-.95,.55)*wd;ln=rng.uniform(.07,.13);up_=np.interp(t0,[0,.3,.8,1],[1.1,.55,.05,-.35])
        hr=np.maximum(hr,cov(seg([(bx,y0),(bx+s*ln*.5,y0+ln*.5*up_+.004),(bx+s*ln,y0+ln*up_*.8)],[.006,.005,.001]),.010)*rng.uniform(.6,1))
    sk=mul(sk,(.66,.54,.56),.6*cov(d-.03,.07));sk=mix(sk,(.30,.245,.25),body*.66);sk=mix(sk,(.17,.14,.155),hr*.80)
rw=K.get('ref',.55)*ss(-.16,-.36,Y)*ss(-1.62,-1.50,Y)*ss(.86,.66,AX+.25*np.clip(-Y-.9,0,1));rw=rw*(1-.80*np.exp(-(AX/(MW+.03))**6)*np.exp(-((Y-ML)/.035)**2))*(1-.55*np.exp(-(AX/(MW+.02))**6)*np.exp(-((Y-ML)/.10)**4))*(1-.8*np.exp(-(AX/.20)**4)*np.exp(-((Y+.72)/.05)**2));sk=sk*(1-rw[...,None])+np.clip(rc**K.get('rg',1.),0,1)*rw[...,None]
for r in rims:                                                                         # lids: crease above, thin line and damp edge below
    s,u,upc,dn=lidcurves(r);k=np.linspace(4,57,8).astype(int);sk=mul(sk,(.42,.28,.29),.80*cov(seg([(s*u[i],upc[i,0]+.085+.012*np.sin(i/59*np.pi)) for i in k],[.002,.006,.007,.003]),.016))
    sk=mix(sk,(.30,.16,.16),.80*cov(seg([(s*u[i],dn[i,0]-.010) for i in k],[.003,.006,.008,.012]),.022));sk=mix(sk,(.22,.12,.13),.9*cov(seg([(s*u[i],upc[i,0]+.005) for i in k],[.012,.02,.024,.03]),.03))
# hair roots painted on the scalp
hl=.80+.10*np.sin(X*9)*.4-.25*ss(.55,.95,AX)-.9*ss(.93,1.1,AX);sk=mix(sk,(.36,.35,.42),ss(-.10,.06,Y-hl+.05*n2))
# what the fringe and the hood keep from the light, measured with rays from the skin
tr=np.zeros((len(SF),3,3),np.float32);tr[...,:2]=suv[SF];fi,ba,_=raster(tr,1152,R,.0);on=fi>=0;f=fi[on];b=ba[on];PP=(SV[SF[f]]*b[...,None]).sum(1);NN=unit((SN[SF[f]]*b[...,None]).sum(1))
hood=(P[I[L<2]]-[0,EY,Z0])/W0;hood=hood[(hood[:,:,1].max(1)>-1.2)&(abs(hood).max((1,2))<4)];occ=np.concatenate([V[F].reshape(-1,3,3) for V,F in hv]+[hood]);bvh(occ.reshape(-1,9));sh=np.zeros(len(PP),np.float32);dirs=[(-.35+a*.22,.75+b_*.16,.72) for a in(-1.5,-.5,.5,1.5) for b_ in(-1,0,1)]
for d in dirs:t,_=cast(PP+NN*.012,np.tile(unit(np.array(d,float)),(len(PP),1)),4.);sh+=(t<3.9)&(t>0)
sh/=len(dirs);S=np.zeros((R,1152),np.float32);S[on]=sh;wgt=gf(on.astype(np.float32),4.5);S=np.where(on,gf(S*on,4.5)/np.maximum(wgt,1e-3),0)
sk=mul(sk,K.get('sht',(.57,.555,.63)),K.get('shk',.92)*S)
# pen hatching where the paint is already dark: fine strokes that follow the form
hs=np.clip(.75*S+.55*np.exp(-((AX-.50)/.27)**4)*np.exp(-((Y+.25)/.10)**2)+.8*ss(.60,.92,X)*ss(.1,-.5,Y)+.6*np.exp(-(AX/.2)**4)*np.exp(-((Y+1.21)/.05)**2),0,1)*(1-up)*(1-lo)
wob=gf(rng.normal(size=X.shape).astype(np.float32),14)*14;brk=gf(rng.normal(size=X.shape).astype(np.float32),(9,3))*13;ph=(Y+.55*X*np.sign(X)*np.where(AX>.3,1,.3)+.012*wob)*R/3.2/6.2;ln=np.clip(1-abs((ph%1)-.5)/.21,0,1);ln=gf(ln*np.clip(.55+brk,0,1),.6);sk=mix(sk,(.20,.135,.165),K.get('hatch',.34)*ln*ss(.18,.75,hs))
sk=mul(sk,(.64,.65,.75),.62*ss(.30,.95,X+.10*np.sin(Y*3))*ss(.5,-.2,Y))
sk=mul(sk,(.70,.68,.74),.45*ss(-1.0,-1.62,Y)*ss(.25,.75,AX))
# bleed over the edge of the chart
idx=cv2.distanceTransformWithLabels((~on).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1];lut=np.zeros((idx.max()+1,2),int);oy,ox=np.where(on);lut[idx[oy,ox]]=np.stack([oy,ox],1);g=lut[idx];sk=sk[g[...,0],g[...,1]]
im[2048:,:1152]=sk
# hair: five 64 px strips, root at the top
vv=np.linspace(0,1,R,dtype=np.float32)[:,None]
for k in range(6):
    uu=np.linspace(-1,1,64,dtype=np.float32)[None];st=np.zeros((R,64),np.float32)
    for q in range(26):
        x0=rng.uniform(-1.1,1.1);w=rng.uniform(.02,.07);cx=x0+(rng.uniform(-.12,.12)+.06*np.sin(vv*rng.uniform(2,5)+q))*vv;st+=rng.uniform(-1,1)*np.exp(-((uu-cx)/w)**2)*ss(rng.uniform(-.3,.25),.4,vv)
    st=np.clip(st*.75,-1,1);base=np.stack([np.interp(vv[:,0],[0,.22,.42,.62,.85,1],c_) for c_ in((.17,.29,.55,.72,.58,.41),(.17,.29,.55,.72,.575,.405),(.22,.35,.605,.77,.645,.51))],1)[:,None,:]*[.92,1.0,.84,1.08,1.14,.42][k]
    c_=base*(1+.38*st[...,None]);dk=np.clip(-st-.35,0,1)[...,None];c_=c_*(1-dk*np.array([.72,.72,.58],np.float32));c_=c_*(1-.35*np.abs(uu)[...,None]**6);im[2048:,1152+k*64:1216+k*64]=c_
# neck, in the shade of the jaw
nx,ny=np.meshgrid(np.linspace(0,1,128),np.arange(R)/150.);nk=np.zeros((R,128,3),np.float32)+C(.70,.60,.555);nk=mul(nk,(.42,.42,.50),ss(-1.2,1.0,ny).astype(np.float32));fr=np.minimum(nx,1-nx);nk=mul(nk,(.72,.62,.62),(.5*np.exp(-((fr-.115+.02*ny)/.014)**2)).astype(np.float32));im[2048:,1152+384:1152+512]=nk
# eyes 
ey,ex=np.mgrid[0:256,0:256].astype(np.float32);Q=(ex+.5-128)/330+.55;Yy=(128-ey-.5)/330;s_,u,upc,dn=lidcurves(rims[1]);iv=O['Iris_L'][0];ic=(iv.max(0)+iv.min(0))/2;ir=(iv.max(0)-iv.min(0))/2;r=np.hypot((Q-ic[0])/ir[0],(Yy-ic[1])/ir[1]);an=np.arctan2(Yy-ic[1],Q-ic[0]);top=np.interp(Q,u,upc[:,0])-Yy
ray=gf(np.random.default_rng(3).normal(size=(256,)),1.2)[(an/(2*np.pi)*255).astype(int)%256];I0=np.zeros((256,256,3),np.float32)+C(.30,.62,.74);I0=mix(I0,(.66,.95,.98),ss(.15,-.9,(Yy-ic[1])/ir[1])*.85);I0*=(1+.22*ray)[...,None];I0=mix(I0,(.05,.13,.24),ss(.74,1.0,r));I0=mix(I0,(.02,.04,.10),ss(.34,.26,r));I0=mul(I0,(.22,.27,.42),ss(.14,.02,top));I0=mix(I0,(.95,.98,1.),cov(np.hypot((Q-ic[0]+.045)/.015,(Yy-ic[1]-.040)/.018)-1,.35))
Sx=np.zeros((256,256,3),np.float32)+C(.70,.70,.75);Sx=mul(Sx,(.36,.34,.44),ss(.15,.01,top));Sx=mul(Sx,(.72,.55,.56),ss(.10,.0,Q-u[0])+ss(.08,.0,u[-1]-Q))
# outside the disc the tile keeps the iris blue, so the eye does not go black when the picture shrinks to game size
I0=mix(I0,(.36,.72,.92),ss(1.02,1.10,r));im[2048:2304,EU:EU+256]=I0;im[2304:2560,EU:EU+256]=Sx;im[2048+400:2048+600,EU+200:EU+256]=C(.085,.060,.080)
im[2304+144:2560,EU:EU+200]=im[2304+143:2304+144,EU:EU+200]
em[2048:2304,EU:EU+256]=(I0*K.get('eg',1.38))*(.35+.65*np.maximum(ss(1.0,.85,r),ss(1.02,1.10,r)))[...,None]
