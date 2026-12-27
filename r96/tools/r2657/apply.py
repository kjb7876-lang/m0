"""apply.py <잰 jsonl …> : measure.mjs 가 잰 키를 boss3d-beat-r2655.js 의 TALL 표에 적는다(R2657).
마지막 .4초 동안 7.5% 넘게 움직인 값은 덜 잰 것으로 보고 빼며, 같은 보스를 여러 번 쟀으면 가운데 값을 쓴다."""
import json,re,sys
from pathlib import Path
H={}
for f in sys.argv[1:]:
    for l in open(f):
        r=json.loads(l);k=r.get('k9') or (r['kid'] if r['kid']!='*' else None)
        if not(k and r.get('h',0)>0):continue
        if not r.get('m') or abs(r['m']/r['h']-1)>.075:print('덜 잰 값이라 뺌',k,r['m'],r['h']);continue
        H.setdefault(k,[]).append(r['h'])
for k,v in H.items():
    if max(v)/min(v)>1.08:print('잴 때마다 다름',k,v)
T={k:sorted(v)[len(v)//2] for k,v in H.items()}
p=Path(__file__).resolve().parents[2]/'client-source/boss3d-beat-r2655.js';s=p.read_text()
s,n=re.subn(r"table=Object\.freeze\(\{.*?\}\);",lambda m:"table=Object.freeze({"+','.join(f"{k}:{T[k]:.2f}".rstrip('0').rstrip('.') for k in sorted(T))+"});",s,count=1,flags=re.S);assert n==1
p.write_text(s);print(len(T),'종')
