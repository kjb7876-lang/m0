# reach.py hero clip t,t,.. : how far each hand misses its goal, wrist/forearm twist, elbow
import sys,importlib,os
sys.path[:0]=[os.environ.get('MV','/tmp/w/r23/v'),'/tmp/w/h'];h,k,ts=sys.argv[1:4];sys.argv=[sys.argv[0]]
M=importlib.import_module(h+'_moves');import numpy as np;m=M.ready(k)
for t in map(float,ts.split(',')):
    i=m.solve(t%m.T)[2];print('%.3f'%t,' '.join('%s miss %.3f tw %4d wr %4d el %3d'%(s,i['miss'+s],i['twist'+s],i['wrist'+s],i['elbow'+s]) for s in 'RL' if 'miss'+s in i))
