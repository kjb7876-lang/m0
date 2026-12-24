# cj.sh c모듈 이름... : 겹치기를 네 줄로 나눠 하고 한 장으로 본다(OUT=)
cd /tmp/r1640/sig; m=$1; shift; printf "%s\n" "$@" | xargs -P ${P:-3} -I{} bash -c "${PY:-/tmp/r1640/venv/bin/python} -W ignore $m.py {} 2>&1 | tail -4"
python3 - "${OUT:-/tmp/r1640/sig/view.jpg}" "$@" <<'P'
import sys,os; from PIL import Image
ns=sys.argv[2:]; fs=[int(x) for x in os.environ.get('F','4,8,9,10,11,12,13,14,15,16,18,20').split(',')]; S=int(os.environ.get('S','170')); w=Image.new('RGB',(S*len(fs),S*len(ns)),(58,54,51))
for r,n in enumerate(ns):
    im=Image.open('/tmp/r1640/sig/sheets/%s.webp'%n).convert('RGBA'); c=256; cols=im.width//c
    for k,f in enumerate(fs): t=im.crop(((f%cols)*c,(f//cols)*c,(f%cols+1)*c,(f//cols+1)*c)).resize((S,S),Image.LANCZOS); w.paste(t,(k*S,r*S),t)
w.save(sys.argv[1],quality=90)
P
# 그림 폭·키와 잘림은 python3 r96/qa/r1647/sheet-motion-check.py 시트.webp 로 잰다
