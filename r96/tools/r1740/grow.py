# 이미 그린 조형물을 s 배 크게 세운다: 자료의 자(k)만 바꾼다. 쓰기: python3 grow.py 이름 배율
import json,sys
n,s=sys.argv[1],float(sys.argv[2]);p=f'/tmp/w/bl/fin/{n}.json';m=json.load(open(p))
if m.get('grow'):raise SystemExit('이미 키움')
m['k']=round(m['k']/s,4);m['lo']=[round(v*s,3) for v in m['lo']];m['hi']=[round(v*s,3) for v in m['hi']];m['grow']=s;json.dump(m,open(p,'w'));print(m)
