# census.mjs 결과(json 여러 개)를 나쁜 것부터 늘어놓는다. 쓰기: python3 census-top.py 결과*.json
import json,sys
R=[r for f in sys.argv[1:] for r in json.load(open(f))];bad=[r for r in R if 'error' in r];ok=[r for r in R if 'levels' in r]
print('몸',len(ok),'못 읽음',len(bad),'줄일 것 없음',sum(not r['levels'] for r in ok))
L=[(l['near'],r['name'],r['tri'],l) for r in ok for l in r['levels']]
for e in sorted({l['err'] for *_,l in L}):
    q=sorted(x[0] for x in L if x[3]['err']==e);n=len(q);print('어긋남',e,'몸',n,'한 창에 모인 새 점 가운데 %d 90%% %d 99%% %d 최대 %d'%tuple(q[min(n-1,int(n*p))] for p in(.5,.9,.99,1)),'6점 넘음 %d'%sum(x>6 for x in q),'면 평균 %.0f%%'%(100*sum(x[3]['tri']/x[2] for x in L if x[3]['err']==e)/n))
for x in sorted(L,key=lambda x:-x[0])[:int(25)]:print(x[0],x[1],x[2],{k:v for k,v in x[3].items() if k!='near'})
