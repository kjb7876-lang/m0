cd /tmp/sp31; python3 rows.py >/dev/null && python3 msync2.py /tmp/wt11 boss3d-kinds-{a,b,c,d,e}.js boss3d-beat-r2655.js boss3d-atelier-r1590.js $(python3 -c "
import sys;sys.path.insert(0,'/tmp/sp31')
from rows import R
print(*['assets/r1590/'+v[1]+'.glb' for v in R.values()])")
