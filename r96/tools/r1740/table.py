import re,json,subprocess,collections
R='/home/user/m0';t=open(R+'/r96/runtime-text/index.html').read()
d=json.loads(re.search(r'id="portable-data">(.*?)</script>',t,re.S).group(1));Z={z['id']:z for z in d['mainlineRosterExpectations']['zones']}
D=json.loads(subprocess.run(['node','-e',"const {engine}=require('./r96/qa/r1740/lib.cjs');const D=engine().A.data;process.stdout.write(JSON.stringify({zone:D.zone,look:D.look}))"],cwd=R,capture_output=True,text=True).stdout)
mot={}
for f in ['z_p8','z_p7','z_p6','z_p5','z_p4','z_p3','z_p2','z_mam','z_p1']:
    last=''
    for l in open('/tmp/w/r17/'+f+'.py'):
        m=re.match(r'\s*# ── (.*?)\s*─*\s*$',l)
        if m:last=m.group(1)
        m=re.match(r"\s*(?:s|z|q|a)\s*=\s*\w+\(\s*'([\w-]+)'",l)
        if m and last:mot.setdefault(m.group(1),last)
if __name__=='__main__':
    ids=list(D['zone']);print([i for i in ids if i not in mot]);print([i for i in ids if i not in Z]);print(json.dumps({i:(Z[i]['order'],Z[i]['name'],[a['name'] for a in Z[i]['sourceActors'] if a.get('boss')]) for i in ids if i in Z},ensure_ascii=False)[:3500])
    import os
    names={}
    P=[]
    M4=[('sz115-M-1','M-1'),('sz115-M-2','M-2'),('sz115-M-3','M-3'),('sz115-M-4','M-4')]
    order=sorted([i for i in ids if i in Z],key=lambda i:-Z[i]['order'])
    used=collections.Counter(q[0] for i in ids for q in D['zone'][i]['props'])
    files=collections.Counter(q[0] for i in ids for q in set(map(lambda q:(q[0],),D['zone'][i]['props'])))
    ba='/mnt/project-files/r1740/before-after'
    def pic(i):
        c=[os.path.join(r,f) for r,_,fs in os.walk(ba) for f in fs if f==i+'.jpg']
        return os.path.relpath(max(c,key=os.path.getmtime),'/mnt/project-files/r1740') if c else ''
    stat=collections.Counter();o=[]
    for i in order:
        z=D['zone'][i];ks={q[0] for q in z['props']};own=[k for k in ks if files[k]==1];boss=[a['name'] for a in Z[i]['sourceActors'] if a.get('boss')]
        stat['props']+=len(z['props']);h=z.get('hue');hx='#'+''.join('%02x'%min(255,int(150*v)) for v in h) if h else '원래 먹빛'
        ttl,_,why=mot.get(i,'').partition(': ');o.append('| %s | %s%s | %s | %s | %d종 중 %d종 | %s | %s | %s |'%(('%g'%Z[i]['order']),Z[i]['name'],'<br>보스: '+', '.join(boss) if boss else '',ttl,why or '(제목 그대로)',len(ks),len(own),D['look'].get(i,{}).get('file','—'),hx,'[보기](../%s)'%pic(i) if pic(i) else '—'))
    tiles=[D['look'][i]['file'] for i in ids if i in D['look']];doors=[D['zone'][i]['door'] for i in ids if D['zone'][i].get('door')]
    top=[tuple(sorted(k for k,_ in collections.Counter(q[0] for q in D['zone'][i]['props']).most_common(3))) for i in ids]
    head='''# 서사와 맵 대조표 (엔딩에서 처음으로)

기준: 정본 텍스트의 그 장 제목과 사건. 엔딩 네 구역(M-4~M-1)은 [그림](../before-after/ba-M4.jpg)으로 따로 있고, 아래는 본편 %d지역입니다. 게임 안 자료에서 바로 뽑았습니다.

**같은 맵을 돌려 쓰는지 확인한 값**
- 지역 %d곳의 벽·바닥 그림: 서로 다른 그림 %d장 (겹침 %d)
- 제 문 그림이 있는 지역 %d곳: 서로 다른 문 %d장 (겹침 %d)
- 가장 많이 선 조형물 세 가지가 똑같은 두 지역: %d쌍
- 놓인 조형물 %d점, 그 가운데 한 지역에만 있는 조형물 %d종 / 전체 %d종

| 차례 | 지역 | 서사 장 | 맵에 옮긴 장면 | 조형물(이 지역에만 있는 것) | 벽·바닥 그림 | 지역 빛깔 | 전후 |
|---|---|---|---|---|---|---|---|
'''%(len(order),len(tiles),len(set(tiles)),len(tiles)-len(set(tiles)),len(doors),len(set(doors)),len(doors)-len(set(doors)),len(top)-len(set(top)),stat['props'],sum(1 for k in files if files[k]==1),len(files))
    open('/mnt/project-files/r1740/docs/서사-맵-대조표.md','w').write(head+'\n'.join(o)+'\n')
