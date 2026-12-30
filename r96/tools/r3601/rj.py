import json,sys,glob;sys.path[:0]=['/tmp/sp31','/tmp/w']
from rfit import rows,pick
from rows import R
I={'spirit'+v[0]:k for k,v in R.items()};D={};SC={}
for f in sorted(glob.glob('/tmp/sp31/r1/*.jsonl'))+sorted(glob.glob('/tmp/sp31/reach_*.jsonl'))+sorted(glob.glob('/tmp/sp31/r3/*.jsonl')):
    for r,h,u in rows([f]):
        if u is None:continue
        SC[r['kid']]=h['sc'];D.setdefault(r['kid'],{})[u['clip']]=pick(u)
rc={};lw={}
for K,k in I.items():
    if K not in D:print('없음',K);continue
    s=SC[K];rc[k]={};l={}
    for c in('atk1','atk2'):
        v=D[K].get(c) or (9,.12,[.33,1.2],9);a,b=v[2]
        if b-a<.05*s:a=max(.2,b-.12)
        rc[k][c]=[round(a/s,2),round(min(b/s,2.6),2)]
        if v[1]>=.05:l[c]=v[1]
        if v[3]==9:print('못 닿음',K,c)
    if l:lw[k]=l
json.dump(rc,open('reach.json','w'));json.dump(lw,open('low.json','w'));print(len(rc),len(lw))
