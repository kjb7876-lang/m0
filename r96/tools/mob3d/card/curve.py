import sys;from make4 import *
for n in map(int,sys.argv[1:]):
    o=O[n];w=o['kind'] in('legs','quad');c=Card(R[n][7],walk=w,step=16 if n in(249,33) else 13 if w else 9,keep=60,flip=n in(171,175),lk=looks(n),vs={});m=Mob(c,**{'headup':.8,**o});CL,sw=m.clips();t,D=CL['AttackS'];a,b=m.o['swap'];g=[]
    for ti,d in zip(t,D):M=c.M['S1' if a<=ti<b else 'S0'];P=(M['p']+M['W']@d)[M['solid']];g.append('%.2f:%.2f/%.2f'%(ti,P[:,0].max(),np.percentile(P[:,0],99.6)))
    print(n,' '.join(g[6:]))
