import sys,os;sys.path[:0]=[os.getcwd(),'/tmp/w/kit']
import numpy as np,model
m=model.m
for i,p in enumerate(m.M.parts):
    if len(sys.argv)<2 or p['tag'] in sys.argv[1:]:
        P=np.asarray(p['P']).reshape(-1,3);b=P[P[:,1].argmax()];print(i,p['tag'],'y',P[:,1].min().round(2),P[:,1].max().round(2),'꼭대기',b.round(2),'가운데',P.mean(0).round(2))
