import sys,os;sys.path[:0]=[os.getcwd(),'/tmp/w/kit']
import numpy as np,model
from collections import Counter
c=Counter();n=Counter()
for p in model.m.M.parts:h,w=np.asarray(p['P']).shape[:2];c[p['tag']]+=2*(h-1)*(w-1);n[p['tag']]+=1
for k,v in c.most_common():print(k,v,n[k],end=' | ')
