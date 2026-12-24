// R1677 CPU 검사: 꿈(사몽·역행·미카엘라 장) 전투 구역마다 다른 무리의 모양·방향·박자. 자료(정본 대조·짝이 다름)와 순수 함수(자리·걸음·나오는 빠르기)를 본다. 그림·GPU·손맛 검증은 아니다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const SRC=path.join(__dirname,'..','..','client-source'),read=f=>fs.readFileSync(path.join(SRC,f),'utf8');
let bad=0,n=0;const ok=(name,c,d='')=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+name+(c||d===''?'':' :: '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,400)));};
const has=f=>fs.existsSync(path.join(SRC,f));
const load=(files,extra={})=>{const w={};const sb={window:w,localStorage:{_:{},getItem(k){return this._[k]??null;},setItem(k,v){this._[k]=v;}},console,...extra};sb.globalThis=sb;vm.createContext(sb);for(const f of files)vm.runInContext(read(f),sb,{filename:f});return{w,sb};};
for(const f of ['dream-score-r1677-data.js','dream-press-r1677.js'])ok('파일이 있다: '+f,has(f));
if(!has('dream-score-r1677-data.js')||!has('dream-press-r1677.js')){console.log(`\n${n-bad}/${n}`);process.exit(1);}
const {w}=load(['samong-text-r103.js','samong-zones-r115-data.js','dream-score-r1677-data.js','dream-press-r1677.js']);
const D=w.__STORYWORLD_DREAM_SCORE_R1677__,P=w.__STORYWORLD_DREAM_PRESS_R1677__,p=P.pure;
// ── 자료 ──
const T=Object.values(w).find(v=>v&&v.sections&&v.sections['S-01'])||(()=>{const t=read('samong-text-r103.js');const i=t.indexOf('Object.freeze(')+14;let d=0,j=i,q=false;for(;j<t.length;j++){const c=t[j];if(q){if(c==='\\')j++;else if(c==='"')q=false;}else if(c==='"')q=true;else if(c==='{')d++;else if(c==='}'&&--d===0)break;}return JSON.parse(t.slice(i,j+1));})();
const bodyOf=k=>T.sections[k].blocks.flatMap(b=>b.paras).join('\n');
const KEYS={P:['prelude','threshold'],'S-01':['S-01'],'S-02':['S-02'],'S-03':['S-03'],'S-04':['S-04'],'S-05':['S-05'],'S-06':Object.keys(T.sections).filter(k=>/^(S-06|DYS-)/.test(k)),'S-07':['S-07'],RA:['R-00','R-01','R-02'],RB:['R-03','R-04'],RC:['R-05','R-06'],RD:['R-07','R-08','R-09'],RE:['R-10'],RF:['R-11','R-12'],RG:['R-13','R-14','R-15','R-16','R-17'],M:['M1','M2','M3','epilogue']};
const FORMS=['row','file','ring','face','stitch','desks','rank','steps','wedge','twin','cars','rays','spiral','mix'],FROM=['front','back','sides','gust','turn','ahead','all'],BEAT=['even','march','burst','freeze','turns','rise','gaze','hush','rewind'];
ok('에피소드 16개가 모두 있다',Object.keys(KEYS).every(k=>D.episodes[k])&&Object.keys(D.episodes).length===16,Object.keys(D.episodes));
const miss=[];for(const [k,e] of Object.entries(D.episodes))if(!KEYS[k].some(s=>bodyOf(s).includes(e.base.why)))miss.push(k+' '+e.base.why);
for(const [k,z] of Object.entries(D.zones)){const c=D.chapterOf('sz115-'+k);if(!c||!KEYS[c].some(s=>bodyOf(s).includes(z.why)))miss.push(k+' '+z.why);}
ok('근거 문장이 모두 그 에피소드 정본 글자 그대로다',!miss.length,miss);
const rows=[...Object.entries(D.zones),...Object.entries(D.episodes).map(([k,e])=>['*'+k,e.base])];
ok('모양·방향·박자가 정해 둔 말뿐이다',rows.every(([,z])=>FORMS.includes(z.form)&&FROM.includes(z.from)&&BEAT.includes(z.beat)),rows.filter(([,z])=>!(FORMS.includes(z.form)&&FROM.includes(z.from)&&BEAT.includes(z.beat))).map(r=>r[0]));
const seen={},dup=[];for(const [k,z] of rows){const key=z.form+'/'+z.from+'/'+z.beat;if(seen[key])dup.push(seen[key]+'='+k+' '+key);else seen[key]=k;}ok('구역과 에피소드 바탕의 짝(모양·방향·박자)이 모두 다르다',!dup.length,dup);
// 게임의 모든 전투 구역이 표나 에피소드 바탕을 얻는다(이름이 바뀌거나 빠진 구역 없이)
const ids=JSON.stringify(w.__STORYWORLD_SAMONG_ZONES_R115_DATA__||Object.values(w).find(v=>v&&v.chapters&&!v.pure)||{}).match(/sz115-[A-Z0-9-]+/g)||[],all=new Set([...ids,...(read('samong-zones-r115.js').match(/sz115-[A-Z0-9-]+/g)||[])].map(s=>s.replace(/-$/,'')));
ok('표의 구역 id 가 모두 게임에 있다',Object.keys(D.zones).every(k=>all.has('sz115-'+k)),Object.keys(D.zones).filter(k=>!all.has('sz115-'+k)));
ok('광장·정화의 코어·호위 구역은 에피소드 바탕을 쓴다',D.zoneOf('sz162-S-05-B')===D.episodes['S-05'].base&&D.zoneOf('sz162-RG-D')===D.episodes.RG.base&&D.zoneOf('sz173-M-G')===D.episodes.M.base&&D.zoneOf('sz162-P-D')===D.episodes.P.base);
ok('자기 표가 있는 구역은 그 표를, 꿈이 아닌 이름은 아무것도 얻지 않는다',D.zoneOf('sz115-S06-19')===D.zones['S06-19']&&D.zoneOf('dist00')===null&&D.zoneOf('')===null&&D.zoneOf(null)===null&&D.zoneOf('sz115-X9')===null);
{const L=D.finale||{},P=['trial','bond','mirror'].map(k=>L[k]);ok('마지막 꿈의 세 고비(시련·연결·거울)에 저마다의 결과 빛이 있다',P.every(p=>p&&p.id.startsWith('finale:')&&p.tone.key.length===3&&p.tone.edge.length===3&&p.tone.air.length===3&&p.pulse.period>=1)&&new Set(P.map(p=>JSON.stringify([p.hit,p.music,p.cam,p.tone,p.pulse,p.space]))).size===3,P);
 ok('거울 앞은 두 하늘이다: 왼쪽과 오른쪽의 빛이 다르다',!!L.mirror?.tone.edge2&&JSON.stringify(L.mirror.tone.edge2)!==JSON.stringify(L.mirror.tone.edge));
 ok('마지막 꿈의 결도 안전한 폭 안이다',P.every(p=>p&&Object.values(p.hit).every(v=>v>=.85&&v<=1.15)&&p.music.rally>=1&&p.music.rally<=1.15&&p.music.calm>=.4&&p.cam.rally>=.95&&p.cam.door<=1.05));
 const at=D.finaleOf||(()=>0);ok('고비를 방의 상태에서 읽는다',at({encounterStage:'trialReady'})===L.trial&&at({encounterStage:'active',activeEncounter:'trial',persona:{phase:null}})===L.trial&&at({encounterStage:'cosmicReady'})===L.bond&&at({encounterStage:'active',activeEncounter:'cosmic'})===L.bond&&at({encounterStage:'bossReady'})===L.bond&&at({encounterStage:'active',activeEncounter:'finalBoss'})===L.bond&&at({encounterStage:'personaReady',persona:{phase:'ready'}})===L.mirror&&at({encounterStage:'active',activeEncounter:'persona',persona:{phase:'fight'}})===L.mirror);
 ok('경계: 상태가 비었거나 이상해도 시련으로 읽는다',at({})===L.trial&&at(null)===null&&at({persona:null,encounterStage:7})===L.trial);}
const F=Object.values(D.episodes).map(e=>e.feel);ok('타격 결·음량·카메라는 안전한 폭 안이다(결 .85~1.15, 카메라 .95~1.05)',F.every(f=>Object.values(f.hit).every(v=>v>=.85&&v<=1.15)&&f.music.rally>=1&&f.music.rally<=1.15&&f.music.calm>=.45&&f.music.calm<=1&&f.cam.rally>=.95&&f.cam.rally<=1));
// ── 길 위의 장치 ── 보스 구역(보스전 스레드가 기믹을 두는 곳)에는 두지 않는다
const MINE='S01-2 S03-2 S03-3 S03-5 S04-3 S04-7 S04-10 S04-13 S05-2 S05-5 S06-1 S06-8 S06-9 S06-12 S06-19 RB-2 RB-4 RC-1 RC-5 RD-3 RD-5 RE-1 RE-2 RF-2 RG-1'.split(' '),NODES=D.nodes||{};
ok('장치는 맡은 25곳에 하나씩, 다른 구역에는 없다',MINE.every(k=>NODES[k])&&Object.keys(NODES).length===25&&D.nodeOf('sz115-RE-2')===NODES['RE-2']&&D.nodeOf('sz115-P-2')===null&&D.nodeOf('sz162-S-05-B')===null&&D.nodeOf(null)===null,MINE.filter(k=>!NODES[k]));
const nodeBad=[];for(const [k,q] of Object.entries(NODES)){const c=D.chapterOf('sz115-'+k);if(!KEYS[c].some(s=>bodyOf(s).includes(q.why)))nodeBad.push(k+' 근거 '+q.why);if(!['hold','lure'].includes(q.effect))nodeBad.push(k+' '+q.effect);if(!(q.act.length>=4&&q.act.length<=9&&/기$/.test(q.act)))nodeBad.push(k+' '+q.act);if(!(q.h>=44&&q.h<=160))nodeBad.push(k+' 키 '+q.h);if(q.before===q.after)nodeBad.push(k+' 같은 그림');}
ok('장치마다 근거가 정본 글자 그대로이고 할 일·일어나는 일·키가 맞다',!nodeBad.length,nodeBad);
{const M=new Set(JSON.parse(fs.readFileSync(path.join(SRC,'..','runtime-manifest.json'),'utf8')).files.map(f=>f.path)),lost=Object.entries(NODES).flatMap(([k,q])=>[q.before,q.after].filter(f=>!M.has(f)).map(f=>k+' '+f));ok('쓰기 전·쓴 뒤 그림이 모두 배포 목록에 있다',Object.keys(NODES).length===25&&!lost.length,lost);}
ok('할 일과 그림이 구역마다 다르다',new Set(Object.values(NODES).map(q=>q.act)).size===25&&new Set(Object.values(NODES).map(q=>q.before)).size===25);
// ── 맘몬 ── 역행의 '맘몬의 금고'는 사용자 승인(2026-12-24 "넣어") 뒤에 넣었다. 승인 전에는 비워 두었다
ok('맘몬의 금고(RC-5)는 제 무리와 금기둥을 얻는다: 마네킹처럼 줄지어 서고 멈칫멈칫 걷는다',D.zoneOf('sz115-RC-5')===D.zones['RC-5']&&D.zones['RC-5']?.form==='rank'&&D.zones['RC-5']?.beat==='freeze'&&D.nodeOf('sz115-RC-5')===NODES['RC-5']&&NODES['RC-5']?.act==='금기둥 베기'&&NODES['RC-5']?.effect==='hold',[D.zoneOf('sz115-RC-5'),D.nodeOf('sz115-RC-5')]);
ok('같은 에피소드의 다른 구역은 그대로다',D.zoneOf('sz115-RC-4')===D.zones['RC-4']&&D.zoneOf('sz162-RC-B')===D.episodes.RC.base&&D.nodeOf('sz115-RC-1')===NODES['RC-1']);
// ── 자리(순수) ── a 영웅에게서 앞으로, b 옆. 예전 자리(영웅에서 8~14칸, 물결은 6~11칸)를 벗어나지 않는다
const dist=q=>Math.hypot(q.a,q.b);
for(const f of FORMS){const errs=[];for(const N of [1,2,3,4,6,8,10,12,14])for(const r0 of [8.5,6.5]){const s=p.wave(f,N,{k:3,r0});if(s.length!==N){errs.push([N,r0,'n',s.length]);continue;}
  const lo=Math.min(...s.map(dist)),hi=Math.max(...s.map(dist));if(!(lo>=r0-.55&&hi<=r0+6))errs.push([N,r0,lo.toFixed(2),hi.toFixed(2)]);
  let g=9;for(let i=0;i<s.length;i++)for(let j=i+1;j<s.length;j++)g=Math.min(g,Math.hypot(s[i].a-s[j].a,s[i].b-s[j].b));if(N>1&&g<1.19)errs.push([N,r0,'gap',g.toFixed(2)]);}/* 몹 그림 하나가 가로 1.2칸쯤이다. 이보다 붙으면 한 덩어리로 보인다 */
 ok('모양 '+f+': 마릿수·거리·간격이 맞다',!errs.length,errs);}
const sig=f=>p.wave(f,12,{k:0,r0:8.5}).map(q=>q.a.toFixed(1)+','+q.b.toFixed(1)).sort().join(' ');ok('모양마다 실제 자리가 다르다',new Set(FORMS.filter(f=>f!=='mix').map(sig)).size===FORMS.length-1);
ok('번갈아(mix)는 무리마다 다른 모양이다',new Set([0,1,2,3].map(k=>JSON.stringify(p.wave('mix',12,{k,r0:8.5})))).size===4);
const S=(f,N=12)=>p.wave(f,N,{k:0,r0:8.5});
// R1679 심사 권고: 맘몬의 금고 몹은 몸이 커서 1.6칸으로는 한 덩어리로 읽힌다 → 그 구역의 행렬만 간격을 벌린다. 다른 행렬 구역은 그대로다
{const g=(N,gap)=>p.wave('rank',N,{k:0,r0:8.5,gap}),W=g(9,2.2),nearest=l=>Math.min(...l.flatMap((q,i)=>l.slice(i+1).map(v=>Math.hypot(q.a-v.a,q.b-v.b))));
 ok('행렬: 간격을 주면 앞뒤·좌우가 그만큼 벌어지고 세 줄 세 칸은 그대로다',Math.abs(nearest(W)-2.2)<1e-9&&new Set(W.map(q=>q.a.toFixed(2))).size===3&&new Set(W.map(q=>q.b.toFixed(2))).size===3,W);
 ok('행렬: 간격을 주지 않으면 예전 자리 그대로다',[1,3,8,12,14].every(N=>JSON.stringify(g(N))===JSON.stringify(S('rank',N))&&JSON.stringify(g(N,1.6))===JSON.stringify(S('rank',N)))&&(N=>Math.abs(nearest(S('rank',N))-1.6)<1e-9)(9));
 ok('행렬: 수가 많아도 앞뒤 깊이 6칸을 넘지 않고, 이상한 간격은 예전 값으로 본다',[10,12,14].every(N=>{const a=g(N,2.2).map(q=>q.a);return Math.max(...a)-Math.min(...a)<=6+1e-9;})&&[0,-1,NaN,'x',null].every(v=>JSON.stringify(g(8,v))===JSON.stringify(S('rank',8))));
 ok('행렬: 간격을 벌린 곳은 맘몬의 금고뿐이다',Object.entries(D.zones).filter(([,z])=>z.opt?.gap).map(([k,z])=>k+' '+z.opt.gap).join()==='RC-5 2.2');}
ok('가로줄은 옆으로 넓고, 한 줄은 앞뒤로 길다',(()=>{const w_=l=>Math.max(...l.map(q=>q.b))-Math.min(...l.map(q=>q.b)),d=l=>Math.max(...l.map(q=>q.a))-Math.min(...l.map(q=>q.a));return w_(S('row',8))>d(S('row',8))*3&&d(S('file',6))>w_(S('file',6))*3;})());
ok('마주 선 두 줄은 양쪽에 반반이다',S('face').filter(q=>q.b>5).length===6&&S('face').filter(q=>q.b<-5).length===6);
ok('둘레는 네 사분면에 모두 있다',new Set(S('ring').map(q=>(q.a>0?1:0)+(q.b>0?2:0))).size===4);
ok('칸칸이는 칸 사이가 칸 안보다 넓게 벌어져 있다',(()=>{const b=[...new Set(S('cars').map(q=>q.b.toFixed(2)))].map(Number).sort((x,y)=>x-y),gaps=b.slice(1).map((v,i)=>v-b[i]);return b.length===6&&Math.min(gaps[1],gaps[3])>Math.max(gaps[0],gaps[2],gaps[4])*1.4;})());
ok('여섯 갈래는 여섯 방향이다',new Set(S('rays').map(q=>Math.round(Math.atan2(q.b,q.a)/(Math.PI/3)))).size>=6);
{const rowsOf=N=>new Set(p.wave('row',N,{k:0,r0:8.5}).map(q=>q.a)).size;ok('가로줄: 일곱까지는 한 줄로 선다(여섯과 하나로 나뉘지 않는다). 여덟부터 두 줄',rowsOf(6)===1&&rowsOf(7)===1&&rowsOf(8)===2&&rowsOf(12)===2&&rowsOf(14)===3,[6,7,8,12,14].map(rowsOf));}
// ── 오는 쪽(순수) ──
const deg=(from,k,o={})=>p.axis(from,k,{way:0,move:null,t:0,...o})*180/Math.PI,norm=d=>((d%360)+540)%360-180;
ok('앞·뒤: 갈 길 쪽과 그 반대',Math.abs(norm(deg('front',0)))<1&&Math.abs(Math.abs(norm(deg('back',0)))-180)<1);
ok('좌우 번갈아: 무리마다 반대쪽',Math.abs(norm(deg('sides',0)-deg('sides',1)))>179&&Math.abs(Math.abs(norm(deg('sides',0)))-90)<1);
ok('한쪽 바람: 8초 안에는 같은 쪽, 그 뒤에는 바뀐다',deg('gust',0,{t:1})===deg('gust',3,{t:6})&&deg('gust',0,{t:1})!==deg('gust',0,{t:9}));
ok('도는 쪽: 여섯 무리면 한 바퀴',Math.abs(norm(deg('turn',6)-deg('turn',0)))<1&&Math.abs(norm(deg('turn',1)-deg('turn',0))-60)<1);
ok('가려는 쪽: 영웅이 걸으면 그 앞, 서 있으면 갈 길 쪽',Math.abs(norm(deg('ahead',0,{move:Math.PI/2})-90))<1&&Math.abs(norm(deg('ahead',0)))<1);
// ── 나오는 빠르기(순수) ── 예전 상한(보통 .45초에 넷, 광장·코어 .3초에 여섯)을 넘지 않고, 무리가 겹치지 않게 띄우되 처치가 기다리게 하지는 않는다
for(const [mode,rate,least] of [['',4/.45,5.4],['F',4/.45,5.4],['B',6/.3,9.9],['D',6/.3,9.9],['G',4/.45,5.4]])for(const pr of [0,.5,.9]){const N=p.size(mode,pr,{}),T_=p.period(mode,N);ok(`빠르기 '${mode||'보통'}' ${pr}: 예전보다 빠르지 않고 초당 ${least} 이상`,N>=4&&N<=14&&N/T_<=rate+1e-6&&N/T_>=least,[N,T_]);}
ok('상한이 찼을 때: 한 무리만큼 비면 부르고, 덜 비었으면 기다린다',p.refill(8,8,0)===8&&p.refill(8,12,0)===8&&p.refill(8,5,1)===0);
ok('너무 오래 비지 않는다: 3.5초를 기다리면 빈 만큼이라도 부르고, 빈 자리가 없으면 부르지 않는다',p.refill(8,5,3.6)===5&&p.refill(8,1,9)===1&&p.refill(8,0,9)===0);
ok('도입 < 전개 < 절정 순으로 무리가 커진다',p.size('',0,{})<p.size('',.5,{})&&p.size('',.5,{})<p.size('',.9,{}));
ok('표가 마릿수를 정한 구역(여섯 기·여섯 물건)은 그대로 따른다',p.size('',0,{n:6})===6&&p.size('',.9,{n:6})===6&&p.size('',.5,{n:7})===7);
// ── 걸음(순수) ── 평균은 예전과 비슷, 멎는 것은 짧게
const S0={t:0,i:0,faced:false,still:false,woke:99};
for(const b of BEAT){let sum=0,c=0,stop=0,run=0,top=0;const cond=b==='gaze'?[{faced:true},{faced:false}]:b==='hush'?[{still:true},{still:false}]:[{}];for(const q of cond){run=0;for(let i=0;i<4;i++)for(let t=0;t<13.2;t+=.05){const v=p.pace(b,{...S0,...q,t,i,woke:6+t});sum+=v;c++;top=Math.max(top,v);if(v<=0){run+=.05;stop=Math.max(stop,run);}else run=0;}}
 ok(`걸음 ${b}: 평균 .8~1.1, 최대 1.4, 멎음 .75초까지`,sum/c>=.8&&sum/c<=1.1&&top<=1.4&&stop<=.76,[+(sum/c).toFixed(3),top,+stop.toFixed(2)]);}
ok('차례로 일어섬: 뒤 차례일수록 늦게, 1.5초 안에 모두',p.pace('rise',{...S0,woke:.1,i:0})>0&&p.pace('rise',{...S0,woke:.1,i:8})<=0&&p.pace('rise',{...S0,woke:1.5,i:13})>0);
ok('보면 느려짐·가만히 있으면 느려짐',p.pace('gaze',{...S0,faced:true})<p.pace('gaze',S0)&&p.pace('hush',{...S0,still:true})<p.pace('hush',S0)&&p.pace('hush',{...S0,still:true})>=.5);
ok('되감김은 뒤로 물러나는 때가 있다',(()=>{for(let t=0;t<6;t+=.05)if(p.pace('rewind',{...S0,t})<0)return true;return false;})());
ok('모르는 박자·깨진 값은 보통 걸음',p.pace('없음',S0)===1&&p.pace('march',{t:NaN,i:NaN})>0);
// ── 구간(순수) ──
ok('구간: 도입 → 길 → 고조 → 문',p.segment({progress:.05})==='intro'&&p.segment({progress:.4})==='road'&&p.segment({progress:.8})==='rally'&&p.segment({progress:1,portal:true})==='door');
// ── 배선 ──
const html=fs.readFileSync(path.join(SRC,'..','runtime-text','index.html'),'utf8'),at=f=>html.indexOf('src="./'+f+'"');
ok('태그: 자료는 빛(R1671) 앞, 무리는 접근 방식(R1672) 뒤·장치(R1674) 앞',at('dream-score-r1677-data.js')>0&&at('dream-score-r1677-data.js')<at('story-tone-r1671.js')&&at('dream-press-r1677.js')>at('press-pattern-r1672.js')&&at('dream-press-r1677.js')<at('map-node-r1674.js'));
const X=read('dream-press-r1677.js');ok('체력·피해·방어·평균 속도 값을 쓰지 않는다',!/\.(?:hp|maxHp|damage|defScale|speed)\s*[-+*/]?=[^=]/.test(X));
ok('무한생존·협동·탑·보스를 비켜 간다',/survivalR600/.test(X)&&/COOP_SIM_R62/.test(X)&&/towerR193/.test(X)&&/samongMidR162/.test(X)&&/samongBossR170/.test(X));
ok('끄는 칸과 점검 창구가 있다',/addToggle/.test(X)&&typeof P.inspect==='function'&&typeof P.set==='function'&&P.set(false).on===false&&P.set(true).on===true);
console.log(`\n${n-bad}/${n}`);process.exit(bad?1:0);
