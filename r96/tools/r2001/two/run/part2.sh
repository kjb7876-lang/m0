# 통과한 몹을 떼어 둔 나무에 파일·검사 줄·목록을 채운다: bash part2.sh <나무> r2001 r2002 …
T=$1; shift; H=/home/user/m0; cd $T; A=""
for r in "$@"; do mkdir -p r96/qa/$r r96/runtime-text/assets/$r; cp $H/r96/qa/$r/$r-cpu-check.cjs r96/qa/$r/; cp $H/r96/runtime-text/assets/$r/*.glb r96/runtime-text/assets/$r/; A="$A $(cd r96/runtime-text; ls assets/$r/*.glb)"; grep -q "r96/qa/$r/$r-cpu" .github/workflows/pages.yml || L="$L $r"; done
python3 - $L <<'P'
import re,sys
p='.github/workflows/pages.yml';s=open(p,encoding='utf8').read()
for r in sys.argv[1:]:
    c='          node r96/qa/%s/%s-cpu-check.cjs\n'%(r,r);a=[m.end() for m in re.finditer(r'          node r96/qa/r(?:179\d|18\d\d|19\d\d|20\d\d)/r\d+-cpu-check\.cjs\n',s)];s=s[:a[-1]]+c+s[a[-1]:]
c='          node r96/qa/r2003/r2003-art-scale-cpu-check.cjs\n'
if c not in s:a=[m.end() for m in re.finditer(r'          node r96/qa/r20\d\d/r\d+-cpu-check\.cjs\n',s)];s=s[:a[-1]]+c+s[a[-1]:]
open(p,'w',encoding='utf8').write(s)
P
mkdir -p r96/qa/r2003; cp $H/r96/qa/r2003/r2003-art-scale-cpu-check.cjs r96/qa/r2003/
python3 scripts/sync-r99.py $A index.html | tail -1
