# re-record the pose tables of the earlier hero checks after a change that moves only feet and legs: python3 rerec15.py <worktree>
import sys,re,subprocess,json,os
R=sys.argv[1]+'/r96';Q=R+'/qa';env=dict(os.environ,PATH='/tmp/w/node24/node-v24.24.0-linux-x64/bin:'+os.environ['PATH'])
NOTE='/* 12-25 R1615: 디딘 발이 끌리지 않게 고쳐 다리 값이 달라져 이 표를 다시 적음. 골반·가슴·머리·팔·손이 그대로인지는 qa/r1615/r1615-upper-same-cpu-check 가 고치기 전 값과 견준다 */'
def run(c,**k): return subprocess.run(c,shell=True,capture_output=True,text=True,cwd=sys.argv[1],env=dict(env,**k)).stdout
for r in ('r1602','r1603','r1604','r1605'):
    p=f'{Q}/{r}/{r}-cpu-check.cjs';s=open(p).read();a='const d=max(...rows.map((x,i)=>max(abs(x[0]-want[i][0])';assert s.count(a)==1,r
    t=f'{Q}/{r}/zz-rec.cjs';open(t,'w').write(s.replace(a,"console.log('ROWS '+h+' '+JSON.stringify(rows.map(q=>q.map(v=>+v.toFixed(4)))));"+a));o=run(f'node {t}');os.remove(t);n=0
    for h,rows in re.findall(r'^ROWS (\w+) (.*)$',o,re.M):
        m=re.search(r'"'+h+r'":(\[\[[-\d.,\[\]]*\]\])',s);assert m,(r,h);w=json.loads(m[1]);g=json.loads(rows)
        if max(abs(x-y) for q,z in zip(w,g) for x,y in zip(q,z))>=2e-3:s=s[:m.start(1)]+rows+s[m.end(1):];n+=1
    if n and NOTE not in s:
        i=s.index('const WAS={"',s.index("who='먼저 만든 영웅 '"));j=s.index('};',i);s=s[:j]+NOTE+s[j:]
    open(p,'w').write(s);print(r,'rows',n)
print(run(f'node {Q}/r1607/r1607-cpu-check.cjs',R1607_KEEP='1').strip().split('\n')[-1][:90])
for h in 'slayer seoha neon michaela lauren hunter persona ego gunner'.split():run(f'node {Q}/r1611/r1611-rest-check.cjs {h}',R1611_KEEP='1')
js='''const fs=require('fs'),path=require('path'),vm=require('vm'),R=process.argv[2]+'/r96';const g={console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Promise,Error,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,Symbol,RegExp};g.window=g;for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(fs.readFileSync(path.join(R+'/client-source',f),'utf8'),g);
const {probe}=require(R+'/qa/r1609/probe.cjs'),P=R+'/qa/r1609/same-heroes.json',t=fs.readFileSync(P,'utf8'),K=JSON.parse(t),RIG=g.__STORYWORLD_HERO_RIG_R1600__;for(const id in K){const b=fs.readFileSync(R+'/runtime-text/assets/r1600/'+id+'-motion.bin'),M=RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),got=probe(RIG.create(M.def,M,g.__STORYWORLD_HERO_LOOK_R1600__.HEROES[id].body||{}),M);let n=0;got.forEach((v,i)=>{if(Math.abs(v-K[id][i])>=2e-3)n++;});console.log('r1609',id,n,'of',got.length);if(n)K[id]=got;}fs.writeFileSync(P,JSON.stringify(K)+(t.endsWith('\\n')?'\\n':''));'''
open('/tmp/w/r15/rec1609.cjs','w').write(js);print(run('node /tmp/w/r15/rec1609.cjs '+sys.argv[1]).strip())
p=f'{Q}/r2061/r2061-cpu-check.cjs';s=open(p).read();a="ok(d<2e-3,'뼈 값이 그대로 ('+h+')',+d.toExponential(1));}}";assert s.count(a)==1
t=f'{Q}/r2061/zz-rec.cjs';open(t,'w').write(s.replace(a,"console.log('ROWS '+h+' '+JSON.stringify(rows.map(q=>q.map(v=>+v.toFixed(4)))));"+a));o=run(f'node {t} 4');
if 'ROWS' not in o:o=run(f'node {t}')
os.remove(t);w=open(f'{Q}/r2061/was.json').read();K=json.loads(w);n=0
for h,rows in re.findall(r'^ROWS (\w+) (.*)$',o,re.M):
    g=json.loads(rows)
    if max(abs(x-y) for q,z in zip(K[h],g) for x,y in zip(q,z))>=2e-3:K[h]=g;n+=1
open(f'{Q}/r2061/was.json','w').write(json.dumps(K,separators=(',',':'))+('\n' if w.endswith('\n') else ''));print('r2061 rows',n)
TAIL=' 12-25 R1615: 디딘 발이 끌리지 않게 고쳐 다리 값이 달라져 다시 적음(윗몸과 손이 그대로인지는 qa/r1615/r1615-upper-same-cpu-check)'
for f,a in ((f'{Q}/r2061/r2061-cpu-check.cjs','고치기 전 그대로인지는 r1611-rest-check ⑨ 가 본다'),(f'{Q}/r1609/r1609-cpu-check.cjs','고치기 전 그대로인지는 r1611-rest-check ⑨ 가 본다'),(f'{Q}/r1611/r1611-rest-check.cjs','R1611_KEEP=1).')):
    s=open(f).read()
    if TAIL not in s:assert s.count(a)==1,(f,s.count(a));open(f,'w').write(s.replace(a,a+'.'*(a[-1]!='.')+TAIL))
