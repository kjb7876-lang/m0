from sword2 import *
from sides import cracks,jag
rng=np.random.default_rng(6);cov=mat>0
zz=G(Z,.0006);gy=cv2.Sobel(zz.astype(np.float32),cv2.CV_32F,1,0,ksize=3)*X/8;gx=cv2.Sobel(zz.astype(np.float32),cv2.CV_32F,0,1,ksize=3)*X/8
n=np.stack([-gx,-gy,np.ones_like(gx)],2);n/=np.linalg.norm(n,axis=2,keepdims=True)
A=np.array([[0,0,0],[.205,.212,.235],[.50,.52,.56],[.070,.072,.086],[.215,.220,.245],[.50,.425,.29],[.60,.035,.075],[.185,.088,.075],[.33,.33,.355]])
col=A[mat]
# broad painted tone: light from the guard side, darker toward the tip and the middle, cool
t=(yy-.3)/1.2;tone=np.where(np.isin(mat,[1,2,3]),1.10-.22*np.clip(t,0,1)+.10*np.sin(yy*7.5+xx*9),1.)
lit=.62+.55*np.clip(n@np.array([-.42,.30,.86]),0,1);col=col*(tone*lit)[...,None]
# ground edge: bright line at the very edge, fine lengthwise polish, dark step where the bevel starts
d=D['blade'];on=np.isin(mat,[1,2,3]);col+=(np.exp(-(d/.0022)**2)*(mat==2)*.34)[...,None];col*=(1-.55*np.exp(-((d-.0305)/.0012)**2)*on)[...,None];col+=(np.exp(-((d-.0280)/.0011)**2)*(mat==2)*.12)[...,None]
ns=rng.normal(size=(H,W)).astype(np.float32);br=cv2.GaussianBlur(ns,(0,0),sigmaX=60,sigmaY=.9)*9;sc=cv2.GaussianBlur(ns,(0,0),sigmaX=1.0,sigmaY=26)*4.5;col*=(1+np.where(mat==2,.10,.06)*np.where(on,br,0)+np.where(mat==2,.05,0)*sc)[...,None]
cl=cv2.resize(rng.normal(size=(26,80)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC);col*=(1+.035*cl*(mat==1)+.03*cl*(mat==4))[...,None]
# relief lines: high rims light, grooves dark
hp=np.clip((zz-G(zz,.0022))/.0011,-1,1)*cov;col+=(np.clip(hp,0,1)*np.where(np.isin(mat,[4,8]),.13,.05)*(mat!=2))[...,None]*np.array([.95,.98,1.05]);col*=(1-.42*np.clip(-hp,0,1)*(mat!=2))[...,None]
wr=np.sin(np.pi*wrap)**.6;col*=np.where(mat==7,.42+.72*wr,1.)[...,None]
# contact shade below the guard, on the handle next to the rings
gm=G((M['guard']>127)*1.,.010);col*=(1-.60*np.clip(gm*1.6,0,1)*(on))[...,None]
fe=np.abs(np.abs(xx)-fw);col+=(np.exp(-(fe/.0013)**2)*on*(fw>.003)*.12)[...,None]
# stones
s6=mat==6;gx0=np.where(yy>0,xx/.0235,xx/.014);gy0=np.where(yy>0,(yy-GEM[1])/.0315,(yy-PG[1])/.014);g=np.clip(1-np.hypot(gx0+.25,gy0-.30)*.72,0,1);col=np.where(s6[...,None],np.array([.34,.012,.035])+g[...,None]**1.5*np.array([.62,.10,.13]),col);sp=np.exp(-(((gx0+.36)/.20)**2+((gy0-.42)/.15)**2));col+=(sp*s6*.75)[...,None]
# the crack in the fuller, forking into the flats
L=[];mm=X*1e-3;J=lambda q,a=.10,it=4:jag([px(x,y) for x,y in q],rng,a,it)
L.append((J([(0,.300),(.007,.40),(-.009,.52),(.008,.66),(-.007,.80),(.006,.94),(-.005,1.08),(.0,1.215)],.075),9.5*mm,2.4*mm))
for (x,y),b,w in(((.004,.455),[(.036,.500),(.062,.488),(.074,.525)],5.2),((-.007,.545),[(-.034,.585),(-.060,.578),(-.074,.612)],5.4),((.007,.69),[(.030,.735),(.060,.728)],4.6),((-.006,.835),[(-.032,.875),(-.056,.868),(-.070,.900)],4.6),((.005,.965),[(.028,1.004),(.052,1.0)],3.8),((-.004,1.09),[(-.024,1.120),(-.044,1.115)],3.4),((.0,.345),[(-.036,.372),(-.066,.362)],4.6),((.0,.335),[(.030,.350),(.052,.392)],4.2),((.036,.500),[(.045,.540)],3.0),((-.034,.585),[(-.043,.628)],3.0)):L.append((J([(x,y)]+b,.10),w*mm,1.1*mm))
c=cracks((H,W),L)*np.isin(mat,[1,3]);wide=np.clip(G(c,.0026)*1.9,0,1);glow=np.clip(G(c,.013)*1.7,0,1)*on
col*=(1-.45*np.clip(G(c,.0042)*2.2,0,1)*on)[...,None];col+=glow[...,None]*np.array([.30,.012,.022])*.75;e=np.array([.86,.045,.055]);col=col*(1-wide[...,None]*.8)+e*wide[...,None]*.8*.70;core=np.clip(G(c,.0010)*1.15,0,1);ctr=np.clip(cv2.erode(c,np.ones((9,9)))*1.4,0,1);ctr=G(ctr,.0012);col=col*(1-core[...,None])+(e*(1-ctr[...,None])+np.array([1.,.40,.26])*ctr[...,None])*core[...,None]
col=np.clip(col,0,1);emi=np.clip(col*(np.clip(core*1.1+wide*.35+glow*.10,0,1)[...,None])+col*(s6*.55)[...,None],0,1)*cov[...,None]
metal=np.isin(mat,[1,2,3,4,5,8])*1.;rough=np.array([1,.46,.24,.62,.44,.40,.16,.80,.40])[mat]
# fill outside so that no edge ever samples emptiness
from scipy.ndimage import distance_transform_edt
ix=distance_transform_edt(~cov,return_distances=False,return_indices=True);col=col[ix[0],ix[1]];metal=metal[ix[0],ix[1]];rough=rough[ix[0],ix[1]]
if __name__=='__main__':
    out=lambda a,sz:cv2.resize(a.astype(np.float32),sz,interpolation=cv2.INTER_AREA);sz=(2048,int(round(2048*H/W/8)*8));np.savez('sword-tex.npz',col=out(col,sz),emi=out(emi,(1024,sz[1]//2)),metal=out(metal,(1024,sz[1]//2)),rough=out(rough,(1024,sz[1]//2)));print('sheet',sz,W,H)
    v=np.where(cov[...,None],col,.2);Image.fromarray((cv2.resize(v.astype(np.float32),(2000,int(2000*H/W)),interpolation=cv2.INTER_AREA)*255).astype(np.uint8)).save('/tmp/w/s/sword2.jpg',quality=92)
