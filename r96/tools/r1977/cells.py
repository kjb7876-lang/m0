import sys;sys.path.insert(0,'/tmp/w/ss/t')
from strip import *
P='r380/mobs/swamp-root-stalker-darkgreen-v2.webp';c=lambda i,x,y,m=225:Strip(P,448,i,(x,y,m))
R=c(0,105,100);A=c(1,95,20,305);T=c(2,85,60,340);E=c(3,105,100)
save('/tmp/w/ss/c',walk_side6=[R,R,R,R,R,R],atk_side6=[R,A,A,T,T,E],walk_down4=[R]*4,walk_up4=[R]*4)
