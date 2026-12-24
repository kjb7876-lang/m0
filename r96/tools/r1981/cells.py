import sys;sys.path.insert(0,'/tmp/w/wg/t')
from strip import *
P='r380/mobs/web-bound-guardian-v4.webp';c=lambda i:Strip(P,128,i,(-4,72,136))
C=[c(i) for i in range(11)]
save('/tmp/w/wg/c',walk_side6=C[:6],atk_side6=[C[6],C[6],C[7],C[8],C[9],C[10]],walk_down4=[C[0]]*4,walk_up4=[C[0]]*4)
