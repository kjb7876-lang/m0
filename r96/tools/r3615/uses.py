import json,re
P=json.load(open('/tmp/packs.json'));SEAT=json.load(open('/tmp/seats.json'));X=json.load(open('/tmp/extra.json'));F=set()
for p in P:
    for z,zn in p['zone'].items():
        for i,q in enumerate([*(zn.get('props') or []),*X.get(z,[])]):
            o=q[3] if len(q)>3 and q[3] else {};fl=bool(o.get('flip'));st=SEAT.get(z,{}).get(str(i))
            if st and len(st)>2:fl=bool(st[2])
            if fl and st!=0:F.add(q[0].split('/')[1])
        for v in (zn.get('swap') or {}).values():
            if isinstance(v,list) and len(v)>1 and v[1] and v[1].get('flip'):F.add(v[0].split('/')[1])
old=set(json.load(open('flip.json')));print(len(old),len(F),len(F-old));json.dump(sorted(F|old),open('flip.json','w'))
