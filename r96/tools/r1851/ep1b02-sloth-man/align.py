import numpy as np,cv2,sys
from PIL import Image
def g(f):
    a=np.asarray(Image.open(f'/tmp/b2/18/art/{f}.png').convert('RGBA')).astype(np.float32);k=a[...,3:]/255;return np.clip(a[...,:3]*k+110*(1-k),0,255).astype(np.uint8),a[...,3]
def al(a,b,mask=None):
    A,ma=g(a);B,mb=g(b);s=cv2.SIFT_create(6000,contrastThreshold=.015);ka,da=s.detectAndCompute(cv2.cvtColor(A,cv2.COLOR_RGB2GRAY),(ma>200).astype(np.uint8)*255);kb,db=s.detectAndCompute(cv2.cvtColor(B,cv2.COLOR_RGB2GRAY),(mb>200).astype(np.uint8)*255)
    m=cv2.BFMatcher().knnMatch(da,db,k=2);m=[x for x,y in m if x.distance<.78*y.distance];P=np.float32([ka[x.queryIdx].pt for x in m]);Q=np.float32([kb[x.trainIdx].pt for x in m])
    if mask is not None:z=mask(Q);P,Q=P[z],Q[z]
    M,i=cv2.estimateAffinePartial2D(P,Q,method=cv2.RANSAC,ransacReprojThreshold=4.);return M,int(i.sum()),len(m),P[i[:,0]>0],Q[i[:,0]>0]
if __name__=='__main__':
    for q in sys.argv[1:]:
        a,b=q.split(':');M,i,n,P,Q=al(a,b);s=np.hypot(M[0,0],M[1,0]);print(q,'scale %.4f rot %.2f t %.1f %.1f'%(s,np.degrees(np.arctan2(M[1,0],M[0,0])),M[0,2],M[1,2]),'in',i,'/',n)
