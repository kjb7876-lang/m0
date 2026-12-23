import json
from collections import deque
G=json.load(open('/tmp/w/geo/all.json'))
def info(id):
    g=G[id];C={tuple(c) for c in g['cells']};R=g['rooms'];at={}
    for i,r in enumerate(R):
        for x in range(r['x'],r['x']+r['w']):
            for y in range(r['y'],r['y']+r['h']): at[(x,y)]=i
    link={i:set() for i in range(len(R))}
    for i,r in enumerate(R):
        for j,q in enumerate(R):
            if i<j and abs(r['x']-q['x'])+abs(r['y']-q['y'])==9:
                mx=(r['x']+q['x'])//2+3;my=(r['y']+q['y'])//2+3
                if (mx,my) in C or (mx-1,my-1) in C: link[i].add(j);link[j].add(i)
    return g,C,R,at,link
def path(link,a,b):
    pre={a:None};q=deque([a])
    while q:
        u=q.popleft()
        for v in sorted(link[u]):
            if v not in pre: pre[v]=u;q.append(v)
    o=[];u=b
    while u is not None:o.append(u);u=pre.get(u)
    return o[::-1]
def room(at,p): return at.get((int(p[0]),int(p[1])))
if __name__=='__main__':
    for id in('sz115-RG-9','sz115-RG-7','sz115-RG-2'):
        g,C,R,at,L=info(id);e=g['entry'];x=g['exit'];E=room(at,(e['x'],e['y']) if isinstance(e,dict) else e);X=room(at,(x['x'],x['y']) if isinstance(x,dict) else x)
        P=path(L,E,X);print(id,'entry',E,'exit',X,'path',P)
        W=8
        print('dead',[i for i in L if len(L[i])==1]);H=(len(R)+W-1)//W
        for j in range(H):
            print(' '.join('%2d%s'%(j*W+i,'-' if j*W+i+1 in L[j*W+i] else ' ') for i in range(W) if j*W+i<len(R)));print(' '.join(' | ' if j*W+i+W in L.get(j*W+i,()) else '   ' for i in range(W)))
        r=R[0];print([[(''.join('#' if (x,y) in C else '.' for x in range(2,22))) for y in range(2,14)]][0])
