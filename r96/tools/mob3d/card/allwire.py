"""코디네이터가 준 R번호(119~131 = R1988~R2000, 132번부터 R2198~)로 부조 인형 몹을 모두 다시 붙인다: python3 allwire.py <저장소>. 표의 옛 줄을 지우고 새로 쓴다"""
import sys,re,os,csv,shutil,subprocess,glob
sys.path.insert(0,'/tmp/w/kit/card');from make4 import O;import make4
R=sys.argv[1];C=R+'/r96/client-source/';T=R+'/r96/runtime-text/'
S={int(r[0]):r for r in list(csv.reader(open('/mnt/project-files/r1590/순서표/몹-순서표.csv',encoding='utf-8-sig')))[1:]};X=eval(open('/tmp/w/mwire-x.txt').read())
LATE=sorted(n for n in O if n>=150);RN={**{n:1988+n-119 for n in range(119,132)},**{n:2198+n-132 for n in range(132,150)},**{n:2216+i for i,n in enumerate(LATE)}}
G=[('R1988',range(119,132)),('R2198',range(132,150)),('R2216',[n for n in LATE if n<=175]),('R2234',[n for n in LATE if n>175])]
isg=lambda n:120<=n<=149;kind=lambda n:'gate%d'%(n-101) if isg(n) else 'relief%d'%n
def ed(p,f):
    s=open(p,encoding='utf8').read();n=f(s)
    if n!=s:open(p,'w',encoding='utf8').write(n)
MINE='(?:gate(?:19|[234]\\d)|relief\\d+)'
ed(C+'mob-3d-hf-r1410.js',lambda s:re.sub(r'^ '+MINE+r':\{glb.*card:true.*\n','',s,flags=re.M));ed(C+'mob3d-master-r1396.js',lambda s:re.sub(r"^EXTRA\['r1410:"+MINE+r"'\].*\n",'',s,flags=re.M))
ed(R+'/.github/workflows/pages.yml',lambda s:re.sub(r'          node r96/qa/r(?:198[89]|199[0-5])/r\d+-cpu-check\.cjs\n','',s))
for r in range(1988,1996):shutil.rmtree(T+'assets/r%d'%r,ignore_errors=True);shutil.rmtree(R+'/r96/qa/r%d'%r,ignore_errors=True)
for rd,N in G:
    L=[]
    for n in N:
        if not isg(n) and n not in X:continue
        q=S[n];art=q[7].split('/')[1];slug=re.sub(r'^\d+-','',art);z=re.search(r'kair\d+',art).group(0) if isg(n) else X[n]['zone'];k=kind(n);g='assets/r%d/%s.glb'%(RN[n],slug);os.makedirs(T+os.path.dirname(g),exist_ok=True);shutil.copy('/tmp/w/g3/gate%d.glb'%(n-101 if isg(n) else n),T+g)
        subprocess.check_call([sys.executable,'/tmp/w/wire.py',R,'R%d'%RN[n],k,g,q[3],art,'12','0',z,*X.get(n,{}).get('old',[])],stdout=subprocess.DEVNULL)
        for f in (C,T):ed(f+'mob-3d-hf-r1410.js',lambda s:re.sub(r'^( '+k+r':\{glb.*?),eye:12\}',r'\1,eye:12,card:true'+(',samong:true' if X.get(n,{}).get('samong') else '')+'}',s,flags=re.M))
        x=X.get(n,{});oth=",others:['상위수문장 49','대수문장 01']" if isg(n) else '';L.append(f" {{kind:'{k}',name:'{q[3]}',zone:'{z}',glb:'{g}',art:'assets/{q[7]}/'{',steps:true' if n in O and O[n]['kind'] in('legs','quad') else ''}{oth}"+''.join(f',{a}:{b}' for a,b in x.items() if a not in('zone','old','ov'))+f"}},// R{RN[n]} 순서표 {n}")
    if not L:continue
    ed(R+'/.github/workflows/pages.yml',lambda s:re.sub(r'          node r96/qa/r(?!%s)(?:198[89]|199\d|2000)/r\d+-cpu-check\.cjs\n'%rd[1:],'',s))
    d=R+f'/r96/qa/{rd.lower()}';os.makedirs(d,exist_ok=True);open(d+f'/{rd.lower()}-cpu-check.cjs','w').write(f"// 순서표 {N[0]}~{N[-1]}번 가운데 부조 인형(표의 card:true)으로 만든 몹의 CPU 검사. 재는 것은 ../mob3d/card.cjs 에 있고, 여기에는 몹마다 다른 값만 적는다. 한 종만: node {rd.lower()}-cpu-check.cjs <종류>\nrequire('../mob3d/card.cjs')('{rd}',__filename,[\n"+'\n'.join(L)+"\n]);\n")
for rd,_ in G:# 검사 줄은 묶음마다 하나
    if os.path.exists(R+f'/r96/qa/{rd.lower()}'):
        ck=f'          node r96/qa/{rd.lower()}/{rd.lower()}-cpu-check.cjs\n'
        ed(R+'/.github/workflows/pages.yml',lambda s:s if ck in s else s[:(m:=[m.end() for m in re.finditer(r'          node r96/qa/r(?:179\d|1[89]\d\d|2\d\d\d)/r\d+-cpu-check\.cjs\n',s)])[-1]]+ck+s[m[-1]:])
ed(R+'/.github/workflows/pages.yml',lambda s:re.sub(r'          node r96/qa/r(\d+)/r\1-cpu-check\.cjs\n',lambda m:m.group(0) if os.path.exists(R+f'/r96/qa/r{m.group(1)}/r{m.group(1)}-cpu-check.cjs') else '',s))
for f in ('mob-3d-hf-r1410.js','mob3d-master-r1396.js'):shutil.copy(C+f,T+f)
