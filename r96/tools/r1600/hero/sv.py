# show an atlas on the body: sv(hero,colours or image,views,out)
import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/tex','/tmp/w/rig'];import os;os.chdir('/tmp/w/tex')
import shade,numpy as np
from PIL import Image
def sv(hero,T,views,out,W=620,H=620,cols=None,m=None,**k):
    if T.ndim==2:S=m.shape[0];X=np.zeros((S,S,3),np.float32);X[m]=T;T=X
    shade.sheet(hero,T,views,out,W_=W,H_=H,cols=cols,**k)
