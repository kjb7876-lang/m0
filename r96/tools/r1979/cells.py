import sys;sys.path.insert(0,'/tmp/w/su/t')
from strip import *
P='r380/mobs/blackmarket-suspect-v1.webp';c=lambda i:Strip(P,256,i,(0,40,264))
C=[c(i) for i in range(8)]
save('/tmp/w/su/c',walk_side6=[C[0],C[1],C[2],C[3],C[0],C[1]],atk_side6=[C[4],C[4],C[4],C[5],C[6],C[7]],walk_down4=[C[4]]*4,walk_up4=[C[4]]*4)
