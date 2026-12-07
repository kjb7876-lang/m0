import json,sys,re,collections
NEW=re.compile(r'assets/(r1377|r139[0-9]|r1392m|r1410|r1411|r1412|r1414|r1425|r1426|r1427|r1428)/')
PIX=re.compile(r'assets/(r248/|pxf-|r163/|r178/|r184/)|pixelfx|pvfx|mob-memory|r106fx:pixel')
rows=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
rows.sort(key=lambda d:d['i'])
print('stages',len(rows),'errs',sum(len(d['errs']) for d in rows),[ (d['stage'],d['errs'][:2]) for d in rows if d['errs'] or d.get('err')][:10])
oldMix=[];noNew=[];pix=collections.Counter();blank=collections.Counter();oob=collections.Counter();red=collections.Counter();deadOld=[];face=[]
allsrc=collections.Counter()
for d in rows:
  for k,v in d['en'].items():
    tot=v['n'];srcs=v['src']
    oldp={s:c for s,c in srcs.items() if not NEW.search(s)}
    if v['wants'] and oldp: oldMix.append((d['stage'],k,v['mid'] or v['boss'],tot,v['newN'],oldp))
    if not v['wants']: noNew.append((d['stage'],k,tot,srcs))
    a,b=v['atkFace']
  for k,v in d['rows'].items():
    if isinstance(v,int): red[k]+=v;continue
    kind,lab,s=k.split('|',2) if k.count('|')>=2 else (k,'','')
    allsrc[(kind,s)]+=v['n']
    if PIX.search(s): pix[(kind,lab.split('|')[0],s)]+=v['n']
    if v['blank']: blank[(kind,lab.split('|')[0],s)]+=v['blank']
    if v['oob']: oob[(kind,lab.split('|')[0],s)]+=v['oob']
  for id_,v in d['dead'].items():
    if v['dist']>6: continue
    body=[s for s in v['src'] if not re.search(r'assets/(r1359|r976|r108|vfx|r190|r411|r438|rc144|r1054|r777|r1059)/',s)]
    if v['wants'] and any(not NEW.search(s) for s in body): deadOld.append((d['stage'],v['name'],body))
print('\n## A. 새 그림 대상(wants)인데 옛 그림 칸이 섞인 몹',len(oldMix))
for r in oldMix: print(' ',r[0],r[1],'boss/mid' if r[2] else '','n=%d new=%d'%(r[3],r[4]),r[5])
print('\n## B. 새 그림 표 없음(wants=false) 몹',len(noNew))
for r in noNew: print(' ',r[0],r[1],r[2],sorted(r[3].items(),key=lambda x:-x[1])[:4])
print('\n## C. 픽셀(도트) 경로',len(pix))
for k,c in pix.most_common(): print(' ',k,c)
print('\n## D. 빈 그림(로드 안 됨)',len(blank))
for k,c in blank.most_common(30): print(' ',k,c)
print('\n## E. 칸 밖 sourceRect',len(oob))
for k,c in oob.most_common(30): print(' ',k,c)
print('\n## F. 빨간 선(적/영웅)',sum(red.values()));[print(' ',k,c) for k,c in red.most_common(20)]
print('\n## G. 죽을 때 옛 그림',len(deadOld));[print(' ',r) for r in deadOld[:40]]
