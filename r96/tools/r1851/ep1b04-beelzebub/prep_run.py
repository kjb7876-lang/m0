import sys;sys.path[:0]=['/tmp/b2/lib']
from prep import run
run(22,dict(**{f'ws{i}':('walk_side6',i) for i in range(6)},**{f'wd{i}':('walk_down4',i) for i in range(4)},**{f'wu{i}':('walk_up4',i) for i in range(4)},**{f'as{i}':('atk_side6',i) for i in range(6)},**{f'ad{i}':('atk_down6',i) for i in range(6)},**{f'au{i}':('atk_up6',i) for i in range(6)}),concept=False)
