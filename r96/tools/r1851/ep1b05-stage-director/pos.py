import sys;sys.path[:0]=['/tmp/b2/lib']
from eng import *
c=conf(23);D=pieces(c)
for n in sys.argv[1:]:print(n,D[n]['x0'],D[n]['y0'],D[n]['im'].shape)
