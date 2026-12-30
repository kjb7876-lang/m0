import json,os,re,glob
P=json.load(open('/tmp/ws/za.json'));O={os.path.basename(p)[:-4] for p in glob.glob('/tmp/ws/out1/*.png')};D=json.load(open('/tmp/ws/packs.json'));D=D if isinstance(D,list) else list(D.values());art={}
for p in D:
    p=p[1] if isinstance(p,list) else p
    for k,a in p['art'].items():art.setdefault(a[0],[]).append(k)
miss=lambda a:[k for k in art.get(a,[]) if k not in O and not any(k.startswith(o+'_') for o in O) and not re.match(r's[45]_fire\d|s2_(chalkwall|guardshade)',k)]
import sys
A=sorted({a for z,al in P.items() if not sys.argv[1:] or re.match(sys.argv[1],z) for a in al});new={a for a in A if os.path.exists(f'/home/user/m0/r96/runtime-text/assets/r3616/{a}.webp')}
print('READY',' '.join(a for a in A if a not in new and not miss(a)));print('WAIT',{a:(len(miss(a)),miss(a)[:4]) for a in A if a not in new and miss(a)})
