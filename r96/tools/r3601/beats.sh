# beats.sh : 서른하나의 박자 줄만 표에 갈아 끼운다
export PATH=/tmp/n24/node_modules/node/bin:$PATH; unset NODE_OPTIONS; cd /tmp/wt11/r96/tools/r2655
F=$(python3 -c "
import sys;sys.path.insert(0,'/tmp/sp31')
from rows import R
print(*['/tmp/wt11/r96/runtime-text/assets/r1590/'+v[1]+'.glb' for v in R.values()])")
rm -f /tmp/sp31/beat*.jsonl; i=0; for f in $F; do i=$((i+1)); echo $f; done | xargs -P 4 -n 8 sh -c 'node beat.mjs "$@" > /tmp/sp31/beat$$.jsonl' _
cat /tmp/sp31/beat[0-9]*.jsonl > /tmp/sp31/beat.jsonl; python3 pick.py /tmp/sp31/beat.jsonl /tmp/sp31/beatN.js; python3 - <<'P'
import re
p='/tmp/wt11/r96/client-source/boss3d-beat-r2655.js';s=open(p).read();N=re.findall(r"^ '([^']+)':(\{.*\}),$",open('/tmp/sp31/beatN.js').read(),re.M);i=s.index('BEAT_R2655__=Object.freeze({\n')+len('BEAT_R2655__=Object.freeze({\n');j=s.index('\n});',i)
D=dict(re.findall(r"^ '([^']+)':(\{.*\}),$",s[i:j],re.M));n0=len(D);assert n0==s[i:j].count('\n')+1,(n0,s[i:j].count('\n'));D.update(N);s=s[:i]+'\n'.join(f" '{k}':{D[k]}," for k in sorted(D))+s[j:];open(p,'w').write(s);print('박자',n0,'→',len(D),'새',len(N))
P
