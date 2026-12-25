"""휘두르는 사슬추를 곧게 편 그림(W.png). 치는 원화(SB)의 휜 끈과 추를 가운데 줄을 따라 펴서 오른쪽으로 눕힌다."""
import sys;sys.path[:0]=['/tmp/b2/25']
from poly import *
from piece import curve
from scipy.ndimage import map_coordinates
a=load('/tmp/b2/25/art/SB.png');P=curve([(776,462),(798,464),(822,470),(845,477),(866,486),(886,500),(900,516),(908,536),(907,554),(898,569),(886,581),(878,587)],1.);e=np.array([(878,587),(789,641)],float);k=int(np.linalg.norm(e[1]-e[0]));Q=np.array([e[0]+(e[1]-e[0])*i/k for i in range(1,k+7)]);C=np.vstack([P,Q])
s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];S=np.arange(0,s[-1],1.);X=np.interp(S,s,C[:,0]);Y=np.interp(S,s,C[:,1]);X=gaussian_filter(X,3,mode='nearest');Y=gaussian_filter(Y,3,mode='nearest');tx=np.gradient(X);ty=np.gradient(Y);l=np.hypot(tx,ty);tx/=l;ty/=l
cl=np.interp(len(P)-1,np.arange(len(s)),s);n=np.arange(-30,31.);N=-n[:,None];U=X[None]+N*-ty[None];V=Y[None]+N*tx[None]
al=a[...,3:]/255;pm=np.dstack([a[...,:3]*al,a[...,3:]]);o=np.stack([map_coordinates(pm[...,i],[V,U],order=1) for i in range(4)],-1);A=o[...,3:]/255;o[...,:3]=np.where(A>.02,o[...,:3]/np.maximum(A,.02),0)
w=np.interp(S,[0,cl-16,cl-2,cl+6,cl+20,s[-1]],[8.5,9.,13,17,30,30]);o[...,3]*=np.clip(w[None]-np.abs(n)[:,None]+.5,0,1);o[...,3]*=np.clip(S/3,0,1)[None]
o[33:,:20,3]*=0
c=(o[...,3]*np.arange(61)[:,None]).sum(0)/np.maximum(o[...,3].sum(0),1);c[:22]=c[22];c[-24:]=c[-24];c=gaussian_filter(c,5,mode='nearest');yy,xx=np.mgrid[0:61,0:len(S)].astype(float);pm=np.dstack([o[...,:3]*o[...,3:]/255,o[...,3:]]);o=np.stack([map_coordinates(pm[...,i],[yy+(c-30)[None],xx],order=1) for i in range(4)],-1);A=o[...,3:]/255;o[...,:3]=np.where(A>.02,o[...,:3]/np.maximum(A,.02),0)
im=np.zeros((1024,1024,4),np.uint8);im[470:470+61,100:100+len(S)]=np.clip(o,0,255);Image.fromarray(im).save('/tmp/b2/25/art/W.png');print('끈',round(cl),'추',round(s[-1]-cl),'칸')
