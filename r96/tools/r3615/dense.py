import json,sys
P=json.load(open('/tmp/packs.json'));o={}
for z in sys.argv[1:]:
    pr=next(p for p in P if z in p['zone'])['zone'][z]['props'];b=(0,)
    for q in pr:
        x,y=q[1],q[2];S={};
        for r in pr:
            u,v=(r[1]-x)-(r[2]-y),(r[1]-x)+(r[2]-y)
            if abs(u)<15 and abs(v)<16:S[r[0]]=S.get(r[0],0)+1
        s=len(S)*3+sum(min(3,v) for v in S.values())
        if s>b[0]:b=(s,x,y)
    o[z]=[round(b[1]+.6,1),round(b[2]+.6,1)]
print(json.dumps(o))
