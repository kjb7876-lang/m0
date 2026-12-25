"""새 몹 한 종을 게임에 붙인다(한 줄씩). python3 wire.py <저장소> <라운드 R1802> <종류> <glb> <이름> <크기 재는 원화 정규식> <눈높이> <돌려세우기 도, 없으면 0> <지역> [옛 표: 1317:extSignal ...]
 - mob-3d-hf-r1410.js 의 NEW3D 표, mob3d-master-r1396.js 의 EXTRA, 옛 오버레이의 OWN(비켜 주기), pages.yml 의 검사 줄, runtime-text 사본"""
import sys,re,shutil,os
R,rd,kind,glb,name,size,eye,turn,zone,*old=sys.argv[1:];C=R+'/r96/client-source/';T=R+'/r96/runtime-text/'
def ed(p,f):
    s=open(p,encoding='utf8').read();n=f(s);assert n!=s or kind in s or rd.lower()+'-cpu-check' in s,p;open(p,'w',encoding='utf8').write(n)
def tab(s):
    if re.search(r'^ '+kind+r':\{glb',s,re.M):return re.sub(r'^ '+kind+r':\{glb.*$',row,s,flags=re.M)
    return s.replace('\n};// NEW3D 끝','\n'+row+'\n};// NEW3D 끝')
row=" %s:{glb:'%s',name:'%s',size:/%s/,eye:%s%s},// %s %s"%(kind,glb,name,size.replace('/','\\/'),eye,((',turn:'+turn) if float(turn) else '')+os.environ.get('ROW',',rim:true'),rd,zone)
ed(C+'mob-3d-hf-r1410.js',tab)
ed(C+'mob3d-master-r1396.js',lambda s:s if "'r1410:%s'"%kind in s else s.replace("\nconst TABLE=Object.assign({},EXTRA","\nEXTRA['r1410:%s']='3d';// %s %s 새 3D\nconst TABLE=Object.assign({},EXTRA"%(kind,rd,name),1))
if zone in('u204','u205','last302','last303'):ed(C+'mob3d-master-r1396.js',lambda s:s if "OPEN2D['r1410:%s']"%kind in s else s.replace("\nconst TABLE=Object.assign({},EXTRA","\nOPEN2D['r1410:%s']='%s';// %s\nconst TABLE=Object.assign({},EXTRA"%(kind,zone,rd),1))
F=['mob-3d-hf-r1410.js','mob3d-master-r1396.js']
for o in old:
    f,k=o.split(':');p='mob-3d-r%s.js'%f;F.append(p)
    ed(C+p,lambda s:s if re.search(r'const OWN=\{[^}]*\b'+k+':',s) else re.sub(r'const OWN=\{([^}]*)\}',lambda m:"const OWN={%s%s:'%s'}"%(m.group(1)+(',' if m.group(1) else ''),k,kind),s,count=1))
ck='          node r96/qa/%s/%s-cpu-check.cjs\n'%(rd.lower(),rd.lower())
def yml(s):
    if ck in s:return s
    a=[m.end() for m in re.finditer(r'          node r96/qa/r(?:179\d|18\d\d|19\d\d|20\d\d)/r\d+-cpu-check\.cjs\n',s)];return s[:a[-1]]+ck+s[a[-1]:]
ed(R+'/.github/workflows/pages.yml',yml)
for f in F:shutil.copy(C+f,T+f)
print('wired',kind,F)
