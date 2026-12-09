# R1452 전수 결과 정리: python3 census-report.py c0.jsonl c1.jsonl ... > report.md
# ① 새 표(wants) 몹이 옛·다른 몹 그림을 그린 칸 ② 표 없는 몹(옛 그림) ③ 상태별 정지(그 상태에서 서로 다른 칸 1개뿐) ④ 같은 그림을 다른 이름 몹이 같이 씀
import json,sys,re,collections
def norm(s):
    m=re.search(r'u:https?://[^/]+/(?:m0/)?([^:]+\.(?:webp|png|jpg))',s)
    if m:s=m.group(1)
    s=re.sub(r'^https?://[^/]+/(m0/)?','',s);return s.split('#')[0]
def stem(n):
    n=re.sub(r'^(중간보스|출현 둥지|지역 수호자)\s*·\s*','',n);n=re.sub(r'\s*·\s*짙은 형상$','',n)
    return re.sub(r'\s+(\d+|증원|후속 증원|우두머리|추격대)$','',n).strip()
NEW=re.compile(r'assets/r(1377|1390|1391|1392|1394|1395|1448|1451)/')
rows=[];byPath=collections.defaultdict(set)
for f in sys.argv[1:]:
    for l in open(f):
        d=json.loads(l)
        for k,o in d['seen'].items():
            st={}
            for s,v in o['st'].items():
                src=collections.Counter()
                for p,c in v['src'].items():src[norm(p)]+=c
                fr=set(v['fr'])
                st[s]=dict(n=v['n'],src=src,fr=len(fr),frs=fr)
                for p in src:byPath[p].add(stem(o['name']))
            rows.append(dict(z=d['id'],name=o['name'],nid=o['nid'],boss=o['boss'],mid=o['mid'],wants=o['wants'],n=o['n'],st=st))
print('# R1452 스토리 몹 그림·모션 전수 (헤드리스, 그래픽 검증 아님)\n')
print('측정 지역',len(set(r['z'] for r in rows)),'· 몹 줄',len(rows),'· 그린 몹',sum(1 for r in rows if r['st']),'\n')
print('## ① 새 그림 표 대상인데 옛·다른 그림이 섞인 몹')
for r in rows:
    if not r['wants']:continue
    old=collections.Counter()
    for s,v in r['st'].items():
        for p,c in v['src'].items():
            if not NEW.search(p):old[s+':'+p]+=c
    if old:print('-',r['z'],r['name'],'|',r['nid'],dict(old))
print('\n## ② 새 그림 표 없음(옛 그림) 몹 — 줄기 이름별')
seen=collections.OrderedDict()
for r in rows:
    if r['wants'] or not r['st']:continue
    k=(r['z'],stem(r['name']),r['nid'])
    paths=collections.Counter()
    for v in r['st'].values():paths.update(v['src'])
    seen.setdefault(k,collections.Counter()).update(paths)
for (z,n,nid),c in seen.items():print('-',z,n,'|',nid,'|',', '.join(p for p,_ in c.most_common(3)))
print('\n## ③ 상태별 정지(서로 다른 칸 1개, 그 상태 6회 이상 그림)')
for r in rows:
    bad=[s for s,v in r['st'].items() if s in('move','atk') and v['n']>=6 and v['fr']<=1]
    if bad:print('-',r['z'],r['name'],'|',r['nid'],'new' if r['wants'] else 'old',{s:list(r['st'][s]['src'])[:2] for s in bad})
print('\n## ③b 공격 상태를 한 번도 못 본 몹(측정 한계 — 미판정)')
print(', '.join(sorted(set(r['z']+':'+stem(r['name']) for r in rows if r['st'] and 'atk' not in r['st']))))
print('\n## ④ 한 그림 경로를 서로 다른 줄기 이름 몹이 같이 씀(옛 그림만)')
for p,ns in sorted(byPath.items()):
    if len(ns)>1 and not NEW.search(p):print('-',p,'←',' / '.join(sorted(ns)))
print('\n## ⑤ 모션 판정(줄기 이름별 합침): 이동 칸 2개 미만 / 공격 때 이동·대기와 다른 전용 칸 없음 / 공격 못 봄')
agg=collections.OrderedDict()
for r in rows:
    if not r['st']:continue
    k=(r['z'],stem(r['name']),r['nid'],'new' if r['wants'] else 'old')
    a=agg.setdefault(k,{s:set() for s in('idle','move','atk','hit')})
    for s,v in r['st'].items():a[s]|=v['frs']
cnt=collections.Counter()
for (z,n,nid,w),a in agg.items():
    bad=[]
    if len(a['move'])<2:bad.append('이동칸<2')
    if not a['atk']:bad.append('공격 못 봄')
    elif not (a['atk']-a['move']-a['idle']):bad.append('공격 전용칸 없음')
    if not a['hit'] or not (a['hit']-a['move']-a['idle']-a['atk']):pass
    if bad:
        cnt[w]+=1;src=collections.Counter(norm(x.split('#')[0]) for s in a.values() for x in s)
        print('-',z,n,'|',nid,w,'|',', '.join(bad),'|',', '.join(p for p,_ in src.most_common(2)))
print('\n합계',dict(cnt),'/ 줄기 몹',len(agg))
