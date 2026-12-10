// R1466 CPU 검사: 날개 달린 2D 몹·보스가 '재 나방'처럼 대기·이동 중 날개를 파닥이는지(시트·표·덧씌우기).
//  사용자 2026-12-10 "날개있는애들은 재나방처럼 날개를 파닥여 좀더 역동성있게해". 헤드리스·그래픽 검증 아님(그림 픽셀·표만 본다).
//  실행: node r96/qa/r1466/r1466-cpu-check.cjs  (PIL 이 있는 python3 필요)
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const R=path.resolve(__dirname,'../..'),CS=path.join(R,'client-source'),AS=path.join(R,'runtime-text/assets');
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,600):'');if(!c)fail++;};
const W=JSON.parse(fs.readFileSync(path.join(__dirname,'wings.json'),'utf8')).mobs;const FOLDERS=Object.keys(W);
// ① 대상 전수: 날개 그림이 있는 몹 12종(맘몬 지역·날개 없는 그림 제외)
ok('① 날개 몹 목록 12종',FOLDERS.length===12,FOLDERS);
ok('① 맘몬 지역(014·015)·날개 없는 용·가고일(080·202·203)·기준 재 나방(048)은 목록에 없다',!FOLDERS.some(f=>/(014-vault|015-mammon|080-ep1b07|202-black|203-black|048-dist01)/.test(f)));
// ② 표와 시트
const DATA=path.join(CS,'mob-wingflap-r1466-data.js'),LOGIC=path.join(CS,'mob-wingflap-r1466.js');
ok('② 표 파일 mob-wingflap-r1466-data.js 가 있다',fs.existsSync(DATA));ok('② 덧씌우기 mob-wingflap-r1466.js 가 있다',fs.existsSync(LOGIC));
const sb={console,localStorage:{_:{},getItem(k){return this._[k]??null;},setItem(k,v){this._[k]=String(v);}},location:{search:''}};sb.window=sb;vm.createContext(sb);
const run=f=>vm.runInContext(fs.readFileSync(path.join(CS,f),'utf8'),sb,{filename:f});
let TAB=null;try{run('mob-wingflap-r1466-data.js');TAB=sb.__STORYWORLD_WINGFLAP_R1466_DATA__;}catch(e){}
ok('② 표가 12 폴더 모두를 담는다',!!TAB&&FOLDERS.every(f=>TAB.folders?.[f]),TAB?Object.keys(TAB.folders||{}):null);
const py=(code,arg)=>{try{return JSON.parse(cp.execFileSync('python3',['-c',code,...arg],{encoding:'utf8',maxBuffer:1<<26}));}catch(e){return {err:String(e.message).slice(0,300)};}};
// 시트 픽셀 검사(python): 원본과 같은 칸 크기·칸 수, 어깨 줄 아래(lo+fade 아래 = 몸·발)는 원본과 같음, 날개 쪽 칸 사이 변화가 충분함
const PY=String.raw`
import sys,json,math
from PIL import Image
import numpy as np
A,new,orig,P=sys.argv[1],sys.argv[2],sys.argv[3],json.loads(sys.argv[4])
def fr(p):
  im=np.asarray(Image.open(p).convert('RGBA')).astype(np.int16);h=im.shape[0];return [im[:,i*h:(i+1)*h] for i in range(im.shape[1]//h)],h
N,h=fr(A+'/'+new);O,ho=fr(A+'/'+orig)
if orig.split('/')[-1].startswith('walk_side') and 'idle_side' in new: O=[O[0]]*len(N)
cut=int(P['lo']+P.get('fade',90))+4
body=max(int(np.abs(n[cut:]-o[cut:])[...,3].max()) for n,o in zip(N,O)) if cut<h else 0
ys,xs=np.mgrid[0:h,0:h];cx,s=P['cx'],P['s'];side=P['side']
mL=(xs<cx-s-P.get('ramp',80)) if side in('both','L') else np.zeros((h,h),bool);mR=(xs>cx+s+P.get('ramp',80)) if side in('both','R') else np.zeros((h,h),bool);m=(mL|mR)&(ys<P['lo'])
def osc2(F):
  # 날개 끝 높이: 어깨 축 바깥 날개 쪽(lo 위)에서 모든 칸에 날개가 있는 열 가운데 축에서 먼 절반 열의 맨 위 알파 줄 평균. 칸 사이 폭(px)
  h=F[0].shape[0];cx,s=P['cx'],P['s'];side=P['side'];v=[]
  A=[(n[:P['lo'],:,3]>60) for n in F];cols=[]
  for sg,px in ((-1,cx-s),(1,cx+s)):
    if (sg<0 and side not in('both','L')) or (sg>0 and side not in('both','R')):continue
    xs=[x for x in range(h) if (x-px)*sg>0 and all(a[:,x].any() for a in A)]
    xs=sorted(xs,key=lambda x:abs(x-px))[len(xs)//2:];cols+=xs
  if len(cols)<8:return 0.
  for a in A:v.append(float(np.mean([np.argmax(a[:,x]) for x in cols])))
  return float(max(v)-min(v))
edge=lambda F:max(int((f[...,3]>24)[[0,-1],:].sum()+(f[...,3]>24)[:,[0,-1]].sum()) for f in F)
swing=osc2(N);sw0=osc2(O);area=int((N[0][...,3]>60)[m].sum())
print(json.dumps({'n':len(N),'no':len(O),'h':h,'ho':ho,'body':body,'swing':round(swing,2),'swing0':round(sw0,2),'area':area,'edge':edge(N),'edge0':edge(O)}))`;
const rows=[];
for(const f of FOLDERS){const T=TAB?.folders?.[f]||{};
 for(const v of ['walk_side','walk_up','walk_down','idle_side']){const t=T[v];const P=W[f][v]||W[f].walk_side;
  if(!t){ok(`② ${f} ${v} 시트가 표에 있다`,false);continue;}
  const exists=fs.existsSync(path.join(AS,t.path.replace(/^assets\//,'')));ok(`② ${f} ${v} 시트 파일이 있다(assets/r1466/ 아래, 원본 덮어쓰기 아님)`,exists&&/^assets\/r1466\//.test(t.path),t.path);if(!exists)continue;
  const origDir=path.join(AS,f);const cand=fs.readdirSync(origDir).filter(x=>x.startsWith(v)&&x.endsWith('.webp'));const orig=t.synth?(fs.readdirSync(origDir).find(x=>x.startsWith('walk_side'))):cand[0];
  const r=py(PY,[AS,t.path.replace(/^assets\//,''),f+'/'+orig,JSON.stringify(P)]);rows.push([f,v,r]);
  if(r.err){ok(`② ${f} ${v} 픽셀 검사 실행`,false,r);continue;}
  ok(`② ${f} ${v} 칸 크기·칸 수가 원본과 같다(발 자리·크기 그대로)`,r.h===r.ho&&(t.synth?r.n===4:r.n===r.no),r);
  ok(`② ${f} ${v} 어깨 줄 아래(몸통·다리·발)는 원본과 같다(알파 차 ≤ 3)`,r.body<=3,r);
  ok(`② ${f} ${v} 날개가 칸 밖으로 잘리지 않는다(칸 가장자리 알파 픽셀이 원본보다 늘지 않음 — QA 12-10 보라검천사 잘림)`,r.edge<=r.edge0+4,r);
  ok(`② ${f} ${v} 날개 쪽이 칸마다 몸에 대해 위아래로 파닥인다(날개 끝 윗선 오르내림 ≥ 6px, 원본보다 큼)`,r.swing>=6&&r.swing>r.swing0+1,r);}}
// ③ 덧씌우기: R1377 표에서 이 폴더 시트를 쓰는 몹의 걷기·대기 경로를 바꾸고, 공격 시트·다른 몹은 그대로
function load(off){const s={console,localStorage:{_:off?{'storyworld.r1466.wingflap':'off'}:{},getItem(k){return this._[k]??null;},setItem(k,v){this._[k]=String(v);}},location:{search:''}};s.window=s;vm.createContext(s);
 for(const f of ['mob-dir-art-r1377-data.js','samong-art-r1394-data.js','mob-2d-r1395-data.js','mob-2d-r1392-data.js','mob-2d-r1452-data.js','mob-2d-r1454-data.js','mob-wingflap-r1466-data.js','mob-wingflap-r1466.js'])if(fs.existsSync(path.join(CS,f)))vm.runInContext(fs.readFileSync(path.join(CS,f),'utf8'),s,{filename:f});return s;}
const S=load(false),E=S.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies;
const KEYS={'mb-dist01@dist01':'001-violet','l301-boss@last301':'029-fallen','dist00-boss@dist00':'455-root','dist06-boss@dist06':'balrog','dist06-boss@ep1a09b':'balrog','a11-boss@ep1a11':'003-lucifer','@samong:거짓천국 근위천사':'14-false','kair-elite-52@kair06':'136-kair06','kair-guardian-21@kair07':'147-kair07','dist06-c1@dist06':'206-summoning','a11-d1@ep1a11':'216-superego','mb-ep1a11@ep1a11':'461-archangel','@name:소독등 타락천사':'13-disinfection'};
for(const [k,frag] of Object.entries(KEYS)){const D=E[k];const sh=D?.sheets||{};
 ok(`③ ${k}(${D?.name}) 걷기 3방향·대기 시트가 R1466 날갯짓 시트`,['walk_side','walk_up','walk_down','idle_side'].every(v=>new RegExp('^assets/r1466/.*'+frag).test(sh[v]?.path||'')),Object.fromEntries(Object.entries(sh).map(([a,b])=>[a,b.path])));
 ok(`③ ${k} 공격·피격 시트는 원본 그대로`,Object.entries(sh).filter(([v])=>/^(atk|hit|death)_/.test(v)).every(([,s])=>!/r1466/.test(s.path)));
 ok(`③ ${k} 대기 시트 칸 수 ≥ 4`,(sh.idle_side?.n|0)>=4,sh.idle_side);}
const keep={'dist01-sp1@dist01':'재 나방(기준)','b06b-boss@ep1b06b':'맘몬(승인 대상)','mb-ep1b06@ep1b06':'금고 장부감시자(맘몬 지역)','dist05-s1@dist05':'가고일(날개 없음)','b07-s1@ep1b07':'불길 속의 용(날개 없음)','dist02-g1@dist00':'뿌리 추적자'};
for(const [k,why] of Object.entries(keep))ok(`③ 회귀: ${k} ${why} 시트는 바뀌지 않는다`,!!E[k]&&Object.values(E[k].sheets).every(s=>!/r1466/.test(s.path)));
const all=Object.values(E).flatMap(D=>Object.values(D.sheets||{}).map(s=>s.path)).filter(p=>/r1466/.test(p));
ok('③ R1466 시트를 쓰는 표 항목 경로는 모두 표에 있는 파일',all.every(p=>fs.existsSync(path.join(AS,p.replace(/^assets\//,'')))),all.length);
// 경계: 두 번 돌려도 같다·끄기
const before=JSON.stringify(E);try{vm.runInContext(fs.readFileSync(LOGIC,'utf8'),S);}catch(e){}ok('③ 덧씌우기를 두 번 돌려도 표가 같다',JSON.stringify(E)===before);
const O=load(true).__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies;ok('③ 끄기(storyworld.r1466.wingflap=off)면 원래 경로 그대로',Object.values(O).every(D=>Object.values(D.sheets||{}).every(s=>!/r1466/.test(s.path)))&&!O['mb-dist01@dist01'].sheets.idle_side);
ok('③ inspect() 가 바꾼 몹 수를 알려 준다',(S.__STORYWORLD_WINGFLAP_R1466__?.inspect?.().stats?.mobs|0)>=13,S.__STORYWORLD_WINGFLAP_R1466__?.inspect?.());
// ④ 빌드 연결
const html=fs.readFileSync(path.join(R,'runtime-text/index.html'),'utf8');const iA=html.indexOf('<script src="./mob-2d-r1454-data.js">'),iD=html.indexOf('<script src="./mob-wingflap-r1466-data.js">'),iL=html.indexOf('<script src="./mob-wingflap-r1466.js">');
ok('④ index.html: R1454 표 → R1466 표 → R1466 덧씌우기 순서',iA>0&&iD>iA&&iL>iD,{iA,iD,iL});
const ver=fs.readFileSync(path.join(R,'../scripts/verify-r96-public.py'),'utf8');ok('④ 공개 확인 기대 목록에 두 파일',/mob-wingflap-r1466-data\.js/.test(ver)&&/mob-wingflap-r1466\.js/.test(ver));
const man=fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8');ok('④ runtime-manifest 에 두 파일과 날갯짓 시트',/mob-wingflap-r1466\.js/.test(man)&&/assets\/r1466\//.test(man));
const yml=fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8');ok('④ pages.yml CPU 검사 줄',/r1466-cpu-check\.cjs/.test(yml));
console.log(fail?`R1466 cpu: ${fail} FAIL`:'R1466 cpu: all PASS');process.exit(fail?1:0);
