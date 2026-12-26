# go.sh <hero> : refit, pack, photograph with the real renderer (old left, new right)
cd /tmp/w/r30; rm -f v.jpg; H=$1; python3 $H.py || exit 1; node reglb.mjs $H /tmp/wt-fix/r96/runtime-text/assets/r1600/$H-3d.glb /tmp/w/r30/$H.glb || exit 1
cp /tmp/w/r30/$H.glb /tmp/w/s29/out2/$H-3d.glb; cd /tmp/w/s29/new; node line.cjs r30n $H "${2:-180,135,-135,0}" ${3:-30} ${4:-2.15} ${5:-.88} ${6:-600} ${7:-760}
[ -n "$NOV" ] || python3 - $H "${2:-180,135,-135,0}" <<'P'
import sys;from PIL import Image
h,ys=sys.argv[1],sys.argv[2].split(',');L=[Image.open(f'/tmp/w/s29/new/r30n/{h}_{y}.jpg') for y in ys];w,H=L[0].size;im=Image.new('RGB',(w*len(L),H))
for i,a in enumerate(L):im.paste(a,(i*w,0))
im.save('/tmp/w/r30/v.jpg',quality=90)
P
