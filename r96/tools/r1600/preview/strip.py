# strip.py hero out.jpg "clip|t,t,..|yaw:el" ... : rows of clay poses from the pose source in v/ (yaw -90 = facing screen right)
import sys,importlib,os
os.environ.setdefault('OMP_NUM_THREADS','2');hero,out,*jobs=sys.argv[1:];sys.argv=[sys.argv[0]];sys.path[:0]=[os.environ.get('MV','/tmp/w/r23/v'),'/tmp/w/h']
M=importlib.import_module(hero+'_moves');from prevh import *;import numpy as np
f=getattr(M,'built',lambda m:m);C={};it=[];n=0
for j in jobs:
    k,ts,v=j.split('|');y,e=map(float,v.split(':'));ts=[float(x) for x in ts.split(',')];n=max(n,len(ts));m=C.get(k)
    if m is None:m=C[k]=M.ready(k)
    it+=[(m.sample(t%m.T if m.cyc else min(t,m.T)),y,e) for t in ts]
M.H.sheet(it,out,cols=n,W=int(1990/n),H=int(1990/n*1.12),h=1.95,c=(0,.80,.12))
