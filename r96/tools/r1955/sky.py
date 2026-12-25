"""조각 그림들을 한 장에 빈틈 적게 모은다(가장 낮은 자리부터 채우기)."""
import numpy as np
from scipy.ndimage import distance_transform_edt as edt, maximum_filter1d
from kit import Atlas
class Sky(Atlas):
    def pack(s):
        p=s.pad;best=None
        for key in (lambda i:-i[1].shape[0],lambda i:-i[1].shape[0]*i[1].shape[1],lambda i:-max(i[1].shape[:2]),lambda i:-i[1].shape[0]-.5*i[1].shape[1]):
            sky=np.zeros(s.W,int);pos={}
            for n,c,a,lo in sorted(s.items,key=key):
                h,w=a.shape[0]+2*p,a.shape[1]+2*p;m=np.array([sky[x:x+w].max() for x in range(0,s.W-w+1,2)]);waste=np.array([m[i]*w-sky[2*i:2*i+w].sum() for i in range(len(m))]);j=int(np.argmin(m+waste/w*.35));x=2*j;y=int(m[j]);pos[n]=(x,y);sky[x:x+w]=y+h
            if best is None or sky.max()<best[0]:best=(int(sky.max()),pos)
        s.used,pos=best;assert s.used<=s.H,s.used
        for n,c,a,lo in s.items:
            h,w=a.shape;x,y=pos[n]
            if (a<lo).any() and (a>=lo).any():i=edt(a<lo,return_distances=False,return_indices=True);c=c[i[0],i[1]]
            t=np.pad(np.dstack([c,a]),((p,p),(p,p),(0,0)),mode='edge');s.im[y:y+h+2*p,x:x+w+2*p]=t;s.box[n]=(x+p,y+p,w,h)
        return s
