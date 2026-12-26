# four.sh <hero> yaws el H cy : one 1600x1600 sheet
cd /tmp/w/s29/new; rm -f /tmp/w/r30/v.jpg; node line.cjs r30n $1 "$2" $3 $4 $5 800 800; python3 -c "
from PIL import Image
L='$2'.split(',');im=Image.new('RGB',(1600,800*((len(L)+1)//2)))
for i,y in enumerate(L):im.paste(Image.open(f'/tmp/w/s29/new/r30n/$1_{y}.jpg'),(i%2*800,i//2*800))
im.save('/tmp/w/r30/v.jpg',quality=90)"
