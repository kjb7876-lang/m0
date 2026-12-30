import json,sys,os
P=json.load(open('/tmp/packs.json'));F=set(json.load(open('/tmp/w/flip.json')));O='/tmp/w/'+sys.argv[1]
A={}
for p in P:
    for k,a in p['art'].items():A.setdefault(a[0],{})[k.split('/')[1]]=a
want=sys.argv[2:]
m=set()
for z in want:
    pk=next(p for p in P if z in p['zone']);an=pk['zone'][z]['props'][0][0].split('/')[0]
    for n,a in A[an].items():
        if a[9] or n=='a_shoe':continue
        for t in([n,n+'~'] if n in F else [n]):
            if not os.path.exists(f'{O}/{t}.png'):m.add(n)
print(len(m),' '.join(sorted(m)))
